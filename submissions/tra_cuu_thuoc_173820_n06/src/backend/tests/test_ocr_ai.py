"""Integration tests with fake provider HTTP responses, not fake backend outputs."""
import json
from unittest.mock import Mock

import pytest

SCAN = "/api/v1/ocr/scan"
PACKAGE = "/api/v1/medicines/identify-by-image"

OCR_TEXT = """ĐƠN THUỐC MẪU KIỂM THỬ
Họ tên: SYNTHETIC-PATIENT-MARKER
1. Alphamed 10mg\t10 viên
Uống sáng 1 viên
2. Betamed 20mg\t20 viên
Uống tối 1 viên
Ngày 01 tháng 12 năm 2026
"""
PACKAGE_TEXT = """TEN_SAN_PHAM: Alphamed
TEN_THUONG_MAI: Alphamed
HAM_LUONG: 10mg
HOAT_CHAT: Alphatestin
DANG_BAO_CHE: tablets
QUY_CACH: 10 tablets
SO_DANG_KY: UNKNOWN
NHA_SAN_XUAT: Demo Lab
VAN_BAN_GOC:
Alphamed
10mg
"""


def fake_groq(monkeypatch, content, *, finish="stop", status=200):
    import requests
    monkeypatch.setenv("GROQ_API_KEY", "synthetic-key-not-a-secret")
    response = Mock(status_code=status, text="synthetic upstream response")
    response.json.return_value = {
        "choices": [{"message":{"content":content}, "finish_reason":finish}],
        "usage": {"prompt_tokens": 10, "completion_tokens": 20},
    }
    post = Mock(return_value=response)
    monkeypatch.setattr(requests, "post", post)
    return post


def upload(client, endpoint, content, mime="image/png", name="synthetic.png", **kwargs):
    return client.post(endpoint, files={"file": (name, content, mime)}, **kwargs)


def test_BE30_ocr_workflow(clients, png, monkeypatch):
    a,b = clients
    post = fake_groq(monkeypatch, OCR_TEXT)
    r = upload(a, SCAN, png)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["success"] is True
    rows = data["ocr"]["medicines"]
    assert [m["prescription_name"] for m in rows] == ["Alphamed","Betamed"]
    assert [m["strength"].lower().replace(" ","") for m in rows] == ["10mg","20mg"]
    assert [str(m["quantity"]) for m in rows] == ["10","20"]
    assert data["ocr"]["prescription_date"] == "2026-12-01"
    assert data["ocr"]["engine"] == "groq-vision+rules+drug-db"
    assert data["interaction_analysis"]["risk_level"] == "contraindicated"
    assert "raw_ocr_text" not in data["ocr"]
    assert "SYNTHETIC-PATIENT-MARKER" not in r.text
    hid = data["history_id"]
    assert a.get(f"/api/v1/history/{hid}/image").content == png
    assert b.get(f"/api/v1/history/{hid}/image").status_code == 404
    assert "SYNTHETIC-PATIENT-MARKER" not in a.get(f"/api/v1/history/{hid}").text
    assert post.call_count == 1
    assert post.call_args.kwargs["json"]["messages"][0]["content"][1]["image_url"]["url"].startswith("data:image/png;base64,")
    assert a.delete(f"/api/v1/history/{hid}").status_code == 200
    from api import ocr
    assert not list(ocr.UPLOAD_DIR.iterdir())


def test_BE31_ocr_cache(client, png, monkeypatch):
    post = fake_groq(monkeypatch, OCR_TEXT)
    first = upload(client, SCAN, png).json()
    second = upload(client, SCAN, png).json()
    assert first["ocr"]["cache"]["hit"] is False
    assert second["ocr"]["cache"]["hit"] is True
    assert post.call_count == 1
    assert first["history_id"] != second["history_id"]


def test_BE32_package_and_history_filters(client, png, monkeypatch, manual):
    post = fake_groq(monkeypatch, PACKAGE_TEXT)
    r = upload(client, PACKAGE, png)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["detected_medicine"]["prescription_name"] == "Alphamed"
    assert body["detected_medicine"]["dosage_form"] == "Viên nén"
    assert body["medicine_matching"][0]["matched_medicine"]["id"] == 1
    assert post.call_count == 1
    package_id = body["history_id"]
    manual_id = manual(client)["history_id"]
    rx = client.get("/api/v1/history", params={"operation_type":"prescriptions"}).json()
    package = client.get("/api/v1/history", params={"operation_type":"medicine_image_identification"}).json()
    assert {i["id"] for i in rx["items"]} == {manual_id}
    assert {i["id"] for i in package["items"]} == {package_id}
    response = client.post("/api/v1/interactions/check-multiple-prescriptions", json={"history_ids":[manual_id,package_id]})
    assert response.status_code == 400


@pytest.mark.parametrize("endpoint", [SCAN, PACKAGE])
@pytest.mark.parametrize("content,mime,status", [
    (b"test", "text/plain",400), (b"", "image/png",400),
])
def test_BE33_bad_upload(client, endpoint, content, mime, status):
    assert upload(client, endpoint, content, mime).status_code == status
    assert client.get("/api/v1/history").json()["total"] == 0


@pytest.mark.parametrize("endpoint", [SCAN, PACKAGE])
def test_BE34_upload_size_limit(client, endpoint, png, monkeypatch):
    from api import ocr
    monkeypatch.setattr(ocr, "MAX_IMAGE_BYTES", len(png)-1)
    assert upload(client, endpoint, png).status_code == 413
    assert client.get("/api/v1/history").json()["total"] == 0


@pytest.mark.parametrize("status,finish,content", [(429,"stop",""),(200,"length",OCR_TEXT),(200,"stop","")])
def test_BE35_provider_failure(client, png, monkeypatch, status, finish, content):
    fake_groq(monkeypatch, content, status=status, finish=finish)
    r = upload(client, SCAN, png)
    assert r.status_code == 500
    history = client.get("/api/v1/history").json()
    assert history["total"] == 1
    assert history["items"][0]["status"] == "failed"
    assert history["items"][0]["error_message"]


def test_BE36_timeout(client, png, monkeypatch):
    import requests
    monkeypatch.setenv("GROQ_API_KEY", "synthetic-key-not-a-secret")
    monkeypatch.setattr(requests,"post",Mock(side_effect=requests.Timeout("fake timeout")))
    response = upload(client, SCAN, png)
    assert response.status_code == 500
    assert "giây" in response.json()["detail"]
    assert client.get("/api/v1/history").json()["items"][0]["status"] == "failed"


def test_BE37_no_key(client, png):
    response = upload(client, SCAN, png)
    assert response.status_code == 500
    assert "GROQ_API_KEY" in response.json()["detail"]


def test_BE38_disease_hint_evidence(clients, manual, monkeypatch):
    a,b = clients
    hid = manual(a, (1,2))["history_id"]
    post = fake_groq(monkeypatch, "Tóm tắt chỉ định giả lập, không phải chẩn đoán.")
    url = f"/api/v1/history/{hid}/disease-hint"
    assert b.post(url).status_code == 404
    r = a.post(url)
    assert r.status_code == 200, r.text
    assert "chỉ định giả lập" in r.json()["hint"]
    payload = post.call_args.kwargs["json"]
    evidence = json.loads(payload["messages"][1]["content"])
    assert evidence == [["Alphatestin","Chỉ định giả lập A"],["Betatestin","Chỉ định giả lập B"]]
    assert payload["max_completion_tokens"] == 256
    assert a.post(url).json() == r.json()
    assert post.call_count == 1


def test_BE39_disease_hint_no_evidence(client, manual):
    hid = manual(client, (4,))["history_id"]
    r = client.post(f"/api/v1/history/{hid}/disease-hint")
    assert r.status_code == 200
    assert "Chưa đủ dữ liệu" in r.json()["hint"]


def test_BE40_disease_hint_failure(client, manual):
    hid = manual(client, (1,))["history_id"]
    assert client.post(f"/api/v1/history/{hid}/disease-hint").status_code == 503
