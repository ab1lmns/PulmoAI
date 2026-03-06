"""
Утилиты для препроцессинга рентгеновских снимков.
Нормализация, ресайз и конвертация для подачи в модель.
"""

import io
import base64
import numpy as np
from PIL import Image, ImageOps


def load_image_from_bytes(data: bytes) -> Image.Image:
    """Загружает PIL Image из байт. Конвертирует в RGB (граyscale X-ray -> 3 канала)."""
    img = Image.open(io.BytesIO(data))
    img = ImageOps.exif_transpose(img)  # учитываем EXIF-ориентацию
    return img.convert("RGB")


def preprocess_for_model(img: Image.Image, input_size: tuple[int, int] = (224, 224)) -> np.ndarray:
    """
    Препроцессинг под стандартную ImageNet-нормализацию.
    Возвращает numpy array shape (1, 3, H, W) — батч из одного снимка.
    """
    img = img.resize(input_size, Image.LANCZOS)
    arr = np.array(img, dtype=np.float32) / 255.0

    # ImageNet mean/std
    mean = np.array([0.485, 0.456, 0.406])
    std  = np.array([0.229, 0.224, 0.225])
    arr = (arr - mean) / std

    # HWC -> CHW -> NCHW
    arr = arr.transpose(2, 0, 1)
    return arr[np.newaxis, ...]  # (1, 3, H, W)


def image_to_base64(img: Image.Image, fmt: str = "PNG") -> str:
    """Конвертирует PIL Image в base64-строку для передачи во фронтенд."""
    buffer = io.BytesIO()
    img.save(buffer, format=fmt)
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


def numpy_to_base64(arr: np.ndarray, fmt: str = "PNG") -> str:
    """Конвертирует numpy array (H, W, 3) uint8 в base64."""
    img = Image.fromarray(arr.astype(np.uint8))
    return image_to_base64(img, fmt)