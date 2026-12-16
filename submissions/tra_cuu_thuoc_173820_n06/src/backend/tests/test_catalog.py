import pytest


def test_BE01_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["ready"] is True
    assert body["database"]["medicines"] == 6
    assert body["database"]["interaction_records"] == 1


def test_BE02_openapi(client):
    response = client.get("/openapi.json")
    assert response.status_code == 200
    assert "/api/v1/ocr/scan" in response.json()["paths"]
    assert client.get("/").json()["docs"] == "/docs"


@pytest.mark.parametrize("token", ["", "bad", "A" * 64, "a" * 63])
def test_BE03_invalid_session(client, token):
    assert client.get("/medicines", headers={"X-Client-Token": token}).status_code == 401


def test_BE04_pagination(client):
    first = client.get("/medicines", params={"limit": 2}).json()
    second = client.get("/medicines", params={"limit": 2, "skip": 2}).json()
    assert len(first) == len(second) == 2
    assert {x["id"] for x in first}.isdisjoint(x["id"] for x in second)


@pytest.mark.parametrize("query,expected", [
    ("ALPHAMED", {1, 3}), ("alphatestin", {1, 3, 5}),
    ("damtest", {6}), ("nonesuchxyz", set()), ("Deltatestin", set()),
])
def test_BE05_search(client, query, expected):
    response = client.get("/medicines", params={"name": query})
    assert response.status_code == 200
    assert {x["id"] for x in response.json()} == expected


@pytest.mark.parametrize("params", [{"limit": 0}, {"limit": 1001}, {"skip": -1}])
def test_BE06_invalid_pagination(client, params):
    assert client.get("/medicines", params=params).status_code == 422


def test_BE07_medicine_detail(client):
    response = client.get("/medicines/5")
    assert response.status_code == 200
    assert {x["name"] for x in response.json()["active_ingredients"]} == {"Alphatestin", "Betatestin"}
    assert client.get("/medicines/99999").status_code == 404


def test_BE08_alternatives_exact_set(client):
    response = client.get("/medicines/1/detail-with-alternatives")
    assert response.status_code == 200
    assert response.json()["medicine"]["id"] == 1
    assert {x["id"] for x in response.json()["alternatives"]} == {3}
    assert client.get("/medicines/99999/detail-with-alternatives").status_code == 404


def test_BE09_suggest(client):
    response = client.get("/api/v1/drugs/suggest", params={"q": "Alpha", "limit": 3})
    assert response.status_code == 200
    suggestions = response.json()["suggestions"]
    assert 0 < len(suggestions) <= 3
    assert any("alpha" in x["text"].lower() for x in suggestions)
    assert client.get("/api/v1/drugs/suggest", params={"q": ""}).status_code == 422


def test_BE10_search_history_isolation(clients):
    a, b = clients
    a.get("/medicines")  # browsing without a search does not create history
    assert a.get("/medicines/history/list").json() == []
    a.get("/medicines", params={"name": "Alphamed"})
    history = a.get("/medicines/history/list").json()
    assert len(history) == 1 and history[0]["keyword"] == "Alphamed"
    hid = history[0]["id"]
    assert b.get("/medicines/history/list").json() == []
    assert b.delete(f"/medicines/history/{hid}").status_code == 404
    assert a.delete(f"/medicines/history/{hid}").status_code == 200
    assert a.get("/medicines/history/list").json() == []


def test_BE11_sql_input_is_literal(client):
    response = client.get("/medicines", params={"name": "' OR 1=1 --"})
    assert response.status_code == 200
    assert response.json() == []
