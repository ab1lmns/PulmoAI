"""
Базовые тесты для FastAPI.
Запуск: pytest tests/ -v
"""

import io
import pytest
from httpx import AsyncClient, ASGITransport
from PIL import Image

# Импортируем приложение
import sys
sys.path.insert(0, "..")
from main import app


def make_test_image_bytes(size: tuple = (256, 256)) -> bytes:
    """Создаёт тестовое PNG-изображение в памяти."""
    img = Image.new("RGB", size, color=(128, 128, 128))
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    return buffer.getvalue()


@pytest.mark.asyncio
async def test_health():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        resp = await client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert "version" in data


@pytest.mark.asyncio
async def test_diagnose_returns_valid_response():
    img_bytes = make_test_image_bytes()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        resp = await client.post(
            "/api/diagnose",
            files={"file": ("test.png", img_bytes, "image/png")},
        )
    assert resp.status_code == 200
    data = resp.json()
    assert data["label"] in ("NORMAL", "PNEUMONIA")
    assert 0.0 <= data["confidence"] <= 1.0
    assert 0.0 <= data["pneumonia_prob"] <= 1.0
    assert len(data["original_b64"]) > 0
    assert len(data["heatmap_b64"]) > 0
    assert len(data["overlay_b64"]) > 0


@pytest.mark.asyncio
async def test_diagnose_rejects_non_image():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        resp = await client.post(
            "/api/diagnose",
            files={"file": ("doc.pdf", b"fake pdf content", "application/pdf")},
        )
    assert resp.status_code == 415


@pytest.mark.asyncio
async def test_root():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        resp = await client.get("/")
    assert resp.status_code == 200
    assert "docs" in resp.json()