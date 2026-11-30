"""Checks for the HFCARE web entry point and assets shipped with it."""

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from src.mvp.app import create_app


def test_shared_web_entry_point():
    client = TestClient(create_app())
    response = client.get("/")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/html")
    assert "HFCARE" in response.text
    assert 'id="app-root"' in response.text


@pytest.mark.parametrize("filename", ("config.js", "api-client.js", "app.js", "styles.css"))
def test_web_entry_point_loads_the_shipped_assets(filename):
    root = Path(__file__).resolve().parents[1] / "web"
    client = TestClient(create_app())
    page = client.get("/")
    assert f"./{filename}" in page.text
    response = client.get(f"/{filename}")
    assert response.status_code == 200
    assert response.content == (root / filename).read_bytes()
