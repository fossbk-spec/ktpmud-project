import json
import pytest


def test_BE20_profile_crud(clients):
    a, b = clients
    response = a.post("/api/v1/profiles", json={"name": "  Demo A  "})
    assert response.status_code == 201
    pid = response.json()["id"]
    assert response.json()["name"] == "Demo A"
    assert b.get("/api/v1/profiles").json() == []
    assert b.get(f"/api/v1/profiles/{pid}").status_code == 404
    assert b.patch(f"/api/v1/profiles/{pid}", json={"name": "Other"}).status_code == 404
    assert b.delete(f"/api/v1/profiles/{pid}").status_code == 404
    assert a.patch(f"/api/v1/profiles/{pid}", json={"name": "Demo B"}).json()["name"] == "Demo B"
    assert a.delete(f"/api/v1/profiles/{pid}").status_code == 200
    assert a.get(f"/api/v1/profiles/{pid}").status_code == 404


@pytest.mark.parametrize("name", ["", "   ", "A"*121])
def test_BE21_profile_invalid_name(client, name):
    assert client.post("/api/v1/profiles", json={"name": name}).status_code == 422


def test_BE22_manual_history(clients, manual):
    a, b = clients
    result = manual(a, (1, 2), prescription_date="2026-12-01")
    hid = result["history_id"]
    assert result["ocr"]["source"] == "manual"
    assert result["interaction_analysis"]["risk_level"] == "contraindicated"
    row = a.get(f"/api/v1/history/{hid}").json()
    assert row["operation_type"] == "prescription_manual"
    assert json.loads(row["result_text"])["ocr"]["prescription_date"] == "2026-12-01"
    assert a.get(f"/api/v1/history/{hid}/image").status_code == 404
    assert b.get("/api/v1/history").json()["total"] == 0
    assert b.get(f"/api/v1/history/{hid}").status_code == 404
    assert b.delete(f"/api/v1/history/{hid}").status_code == 404
    assert a.delete(f"/api/v1/history/{hid}").status_code == 200
    assert a.get(f"/api/v1/history/{hid}").status_code == 404


@pytest.mark.parametrize("body,status", [
    ({"medicines":[]},422), ({"medicines":[{}]},422),
    ({"medicines":[{"confirmed_medicine_id":0}]},422),
    ({"medicines":[{"confirmed_medicine_id":1}],"prescription_date":"2026-02-30"},422),
    ({"medicines":[{"confirmed_medicine_id":1}],"profile_id":99999},404),
])
def test_BE23_manual_invalid(client, body, status):
    assert client.post("/api/v1/prescriptions/manual", json=body).status_code == status


def test_BE24_edit_append_reanalyze(client, manual):
    hid = manual(client, (1, 2))["history_id"]
    url = f"/api/v1/history/{hid}"
    r = client.put(url+"/medicines", json={"medicines":[{"confirmed_medicine_id":1}]})
    assert r.status_code == 200, r.text
    assert len(r.json()["ocr"]["medicines"]) == 1
    assert r.json()["interaction_analysis"]["checked_pairs"] == 0
    r = client.post(url+"/medicines/append", json={"confirmed_medicine_id":2})
    assert r.status_code == 200, r.text
    assert r.json()["interaction_analysis"]["risk_level"] == "contraindicated"
    r = client.post(url+"/reanalyze")
    assert r.status_code == 200
    assert len(r.json()["ocr"]["medicines"]) == 2
    assert len(json.loads(client.get(url).json()["result_text"])["ocr"]["medicines"]) == 2
    assert client.put(url+"/medicines", json={"medicines":[]}).status_code == 422


def test_BE25_assign_detach_profile(client, manual):
    pid = client.post("/api/v1/profiles", json={"name":"Demo"}).json()["id"]
    hid = manual(client)["history_id"]
    path = f"/api/v1/history/{hid}/profile"
    assert client.patch(path, json={"profile_id":pid}).json()["profile_id"] == pid
    assert client.get(f"/api/v1/profiles/{pid}").json()["prescription_count"] == 1
    assert client.patch(path, json={"profile_id":None}).json()["profile_id"] is None
    assert client.get(f"/api/v1/profiles/{pid}").json()["prescription_count"] == 0
    assert client.patch(path, json={"profile_id":pid}).status_code == 200
    assert client.delete(f"/api/v1/profiles/{pid}").status_code == 200
    assert client.get(f"/api/v1/history/{hid}").json()["profile_id"] is None


def test_BE26_profile_delete_histories(client, manual):
    pid = client.post("/api/v1/profiles", json={"name":"Demo"}).json()["id"]
    hid = manual(client, profile_id=pid)["history_id"]
    r = client.delete(f"/api/v1/profiles/{pid}", params={"delete_histories":True})
    assert r.status_code == 200
    assert r.json()["deleted_histories"] == 1
    assert client.get(f"/api/v1/history/{hid}").status_code == 404


def test_BE27_cross_prescription(clients, manual):
    a, b = clients
    h1 = manual(a, (1,))["history_id"]
    h2 = manual(a, (2,))["history_id"]
    url = "/api/v1/interactions/check-multiple-prescriptions"
    r = a.post(url, json={"history_ids":[h1,h2]})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["scope"] == "cross_prescription_only"
    assert body["prescription_count"] == 2
    assert body["interaction_analysis"]["risk_level"] == "contraindicated"
    assert b.post(url, json={"history_ids":[h1,h2]}).status_code == 404
    assert a.post(url, json={"history_ids":[h1,h1]}).status_code == 400
    assert a.post(url, json={"history_ids":[h1,99999]}).status_code == 404


def test_BE28_profile_cross_check(client, manual):
    pid = client.post("/api/v1/profiles", json={"name":"Demo"}).json()["id"]
    manual(client, (1,), profile_id=pid)
    manual(client, (2,), profile_id=pid)
    r = client.get(f"/api/v1/profiles/{pid}/interaction-check", params={"days":0})
    assert r.status_code == 200, r.text
    assert r.json()["interaction_analysis"]["risk_level"] == "contraindicated"
    assert client.get("/api/v1/profiles/99999/interaction-check").status_code == 404


def test_BE29_cross_owner_mutation(clients, manual):
    a,b = clients
    pid = a.post("/api/v1/profiles", json={"name":"Private demo"}).json()["id"]
    hid = manual(a, profile_id=pid)["history_id"]
    url = f"/api/v1/history/{hid}"
    assert b.patch(url+"/profile", json={"profile_id":None}).status_code == 404
    assert b.put(url+"/medicines", json={"medicines":[{"confirmed_medicine_id":2}]}).status_code == 404
    assert b.post(url+"/reanalyze").status_code in (400,404)
    assert b.post(url+"/medicines/append", json={"confirmed_medicine_id":2}).status_code in (400,404)
    assert b.post("/api/v1/prescriptions/manual", json={"medicines":[{"confirmed_medicine_id":1}],"profile_id":pid}).status_code == 404
    assert a.get(url).json()["profile_id"] == pid
