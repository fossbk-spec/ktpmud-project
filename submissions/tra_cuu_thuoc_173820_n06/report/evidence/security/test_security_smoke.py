"""Supplementary tests: run with the existing isolated backend tests/conftest.py."""
import pytest

@pytest.mark.parametrize("origin,expected",[
    ("http://localhost:5173",200),
    ("https://untrusted.example.invalid",400),
])
def test_SEC01_cors_preflight(client,origin,expected):
    r=client.options("/medicines",headers={
        "Origin":origin,
        "Access-Control-Request-Method":"GET",
        "Access-Control-Request-Headers":"X-Client-Token",
    })
    assert r.status_code==expected
    if expected==200:
        assert r.headers.get("access-control-allow-origin")==origin
    else:
        assert "access-control-allow-origin" not in r.headers

@pytest.mark.parametrize("path",["/api/v1/ocr/scan","/api/v1/medicines/identify-by-image"])
def test_SEC02_disguised_nonimage(client,monkeypatch,path):
    # A tiny invalid image payload and a dummy key; never contact real Groq.
    monkeypatch.setenv("GROQ_API_KEY","synthetic-key-not-a-secret")
    result=client.post(path,files={"file":("synthetic.png",b"not an image","image/png")})
    # Requirement: reject non-image content as a client error before creating history.
    # Current code may only validate declared MIME/size at upload, then fail in OCR.
    history=client.get("/api/v1/history").json()
    assert result.status_code in (400,415) and history["total"]==0, (
        f"expected 400/415 and no history; got HTTP {result.status_code}, "
        f"history total={history['total']}"
    )
