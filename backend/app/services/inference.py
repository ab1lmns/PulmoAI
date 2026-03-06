"""
ML-сервис: загрузка модели, инференс и генерация тепловой карты (Grad-CAM).

Сейчас работает в MOCK_MODE=True — возвращает случайные данные.
Чтобы подключить реальную модель:
  1. Положи model.pt в backend/models/
  2. Установи MOCK_MODE=False в .env или config.py
  3. Расскомментируй блок _load_real_model()
"""

import random
import logging
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import cv2
from PIL import Image

from app.core.config import settings
from app.services.image_utils import (
    preprocess_for_model,
    image_to_base64,
    numpy_to_base64,
)

logger = logging.getLogger(__name__)


# ─── Структура результата ────────────────────────────────────────────────────

@dataclass
class DiagnosisResult:
    label: str           # "NORMAL" | "PNEUMONIA"
    confidence: float    # 0.0 – 1.0, вероятность предсказанного класса
    pneumonia_prob: float  # всегда вероятность именно пневмонии
    original_b64: str    # оригинальный снимок в base64
    heatmap_b64: str     # Grad-CAM тепловая карта в base64
    overlay_b64: str     # снимок + тепловая карта наложены


# ─── Сервис ──────────────────────────────────────────────────────────────────

class MLService:
    """
    Singleton-сервис. Загружает модель один раз при старте приложения.
    В mock-режиме модель не нужна.
    """

    def __init__(self):
        self.model = None
        self.device = "cpu"
        self._initialized = False

    def initialize(self):
        """Вызывается при старте FastAPI (lifespan event)."""
        if settings.MOCK_MODE:
            logger.info("🔧 ML-сервис запущен в MOCK-режиме (без реальной модели)")
            self._initialized = True
            return

        try:
            self._load_real_model()
            self._initialized = True
            logger.info("✅ Модель успешно загружена из %s", settings.MODEL_PATH)
        except Exception as e:
            logger.error("❌ Не удалось загрузить модель: %s", e)
            raise

    def _load_real_model(self):
        """
        Загружает реальную PyTorch-модель.
        Раскомментируй и адаптируй под свою архитектуру.
        """
        import torch
        import torchvision.models as models

        model_path = Path(settings.MODEL_PATH)
        if not model_path.exists():
            raise FileNotFoundError(f"Файл весов не найден: {model_path}")

        # Пример: ResNet18 с заменённым последним слоем под бинарную классификацию
        # Адаптируй под свою архитектуру из Colab!
        model = models.resnet18(weights=None)
        model.fc = torch.nn.Linear(model.fc.in_features, 2)

        state_dict = torch.load(model_path, map_location=self.device)
        model.load_state_dict(state_dict)
        model.eval()

        self.model = model

    # ─── Публичный метод ─────────────────────────────────────────────────────

    def predict(self, img: Image.Image) -> DiagnosisResult:
        """Основной метод: принимает PIL Image, возвращает DiagnosisResult."""
        if not self._initialized:
            raise RuntimeError("MLService не инициализирован. Вызови initialize() при старте.")

        if settings.MOCK_MODE:
            return self._mock_predict(img)
        return self._real_predict(img)

    # ─── Mock-режим ──────────────────────────────────────────────────────────

    def _mock_predict(self, img: Image.Image) -> DiagnosisResult:
        """
        Заглушка для разработки и тестирования API без реальной модели.
        Возвращает случайные значения и синтетическую тепловую карту.
        """
        pneumonia_prob = round(random.uniform(0.05, 0.95), 4)
        label = "PNEUMONIA" if pneumonia_prob >= 0.5 else "NORMAL"
        confidence = pneumonia_prob if label == "PNEUMONIA" else (1 - pneumonia_prob)

        original_b64 = image_to_base64(img)
        heatmap_b64, overlay_b64 = self._generate_mock_heatmap(img)

        logger.debug("Mock prediction: %s (%.2f%%)", label, confidence * 100)

        return DiagnosisResult(
            label=label,
            confidence=round(confidence, 4),
            pneumonia_prob=pneumonia_prob,
            original_b64=original_b64,
            heatmap_b64=heatmap_b64,
            overlay_b64=overlay_b64,
        )

    def _generate_mock_heatmap(self, img: Image.Image) -> tuple[str, str]:
        """
        Генерирует синтетическую тепловую карту (случайные гауссовы пятна).
        В реальной версии заменяется на Grad-CAM.
        """
        w, h = img.size
        # Создаём случайную карту активаций
        cam = np.zeros((h, w), dtype=np.float32)
        for _ in range(random.randint(2, 5)):
            cx, cy = random.randint(w // 4, 3 * w // 4), random.randint(h // 4, 3 * h // 4)
            sigma = random.randint(30, 80)
            y, x = np.ogrid[:h, :w]
            gauss = np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * sigma ** 2))
            cam += gauss * random.uniform(0.5, 1.0)

        cam = self._normalize_cam(cam)
        return self._cam_to_images(img, cam)

    # ─── Real-режим ──────────────────────────────────────────────────────────

    def _real_predict(self, img: Image.Image) -> DiagnosisResult:
        import torch
        import torch.nn.functional as F

        input_tensor = torch.tensor(
            preprocess_for_model(img, settings.MODEL_INPUT_SIZE)
        ).float()

        gradients = []
        activations = []

        def forward_hook(module, input, output):
            activations.append(output)

        def backward_hook(module, grad_input, grad_output):
            gradients.append(grad_output[0])

        target_layer = self.model.layer4[-1].conv2
        fwd_handle = target_layer.register_forward_hook(forward_hook)
        bwd_handle = target_layer.register_backward_hook(backward_hook)

        with torch.enable_grad():
            output = self.model(input_tensor)
            probs = F.softmax(output, dim=1)
            pneumonia_prob = probs[0, 1].item()

            self.model.zero_grad()
            output[0, 1].backward()

        fwd_handle.remove()
        bwd_handle.remove()

        grad = gradients[0].squeeze().cpu().numpy()
        act  = activations[0].squeeze().detach().cpu().numpy()
        weights = grad.mean(axis=(1, 2))
        cam = np.sum(weights[:, None, None] * act, axis=0)
        cam = np.maximum(cam, 0)
        cam = cv2.resize(cam, (img.width, img.height))
        cam = self._normalize_cam(cam)

        label = "PNEUMONIA" if pneumonia_prob >= 0.5 else "NORMAL"
        confidence = pneumonia_prob if label == "PNEUMONIA" else 1 - pneumonia_prob

        original_b64 = image_to_base64(img)
        heatmap_b64, overlay_b64 = self._cam_to_images(img, cam)

        return DiagnosisResult(
            label=label,
            confidence=round(confidence, 4),
            pneumonia_prob=round(pneumonia_prob, 4),
            original_b64=original_b64,
            heatmap_b64=heatmap_b64,
            overlay_b64=overlay_b64,
        )

    # ─── Вспомогательные методы ──────────────────────────────────────────────

    @staticmethod
    def _normalize_cam(cam: np.ndarray) -> np.ndarray:
        """Min-max нормализация CAM в диапазон [0, 1]."""
        cam_min, cam_max = cam.min(), cam.max()
        if cam_max - cam_min > 1e-8:
            return (cam - cam_min) / (cam_max - cam_min)
        return np.zeros_like(cam)

    @staticmethod
    def _cam_to_images(img: Image.Image, cam: np.ndarray) -> tuple[str, str]:
        """
        Конвертирует нормализованную CAM (0–1) в:
          - цветную тепловую карту (COLORMAP_JET)
          - наложение тепловой карты на оригинал
        Возвращает пару (heatmap_b64, overlay_b64).
        """
        cam_uint8 = (cam * 255).astype(np.uint8)
        heatmap_bgr = cv2.applyColorMap(cam_uint8, cv2.COLORMAP_JET)
        heatmap_rgb = cv2.cvtColor(heatmap_bgr, cv2.COLOR_BGR2RGB)

        # Совмещаем с оригиналом
        original_rgb = np.array(img.convert("RGB").resize((img.width, img.height)))
        overlay = cv2.addWeighted(original_rgb, 0.6, heatmap_rgb, 0.4, 0)

        return numpy_to_base64(heatmap_rgb), numpy_to_base64(overlay)


# Singleton — импортируется в FastAPI как зависимость
ml_service = MLService()