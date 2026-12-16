import pytest


def check(client, ids):
    response = client.post("/api/v1/interactions/check", json={"medicine_ids": ids})
    assert response.status_code == 200, response.text
    return response.json()


def test_BE12_found_pair(client):
    result = check(client, [2, 1, 2])
    assert result["requested_medicine_ids"] == [2, 1]
    assert result["checked_pairs"] == 1
    assert result["pairs_with_interaction_records"] == 1
    item = result["interactions"][0]
    assert {item["ingredient_a"], item["ingredient_b"]} == {"Alphatestin", "Betatestin"}
    assert item["source"] == "SYNTHETIC_TEST_ONLY"
    assert item["severity"] == "contraindicated"


def test_BE13_no_record_not_safe(client):
    result = check(client, [1, 4])
    assert result["status"] == "no_records_found"
    assert result["checked_pairs"] == 1
    assert result["interactions"] == []
    assert len(result["unverified_pairs"]) == 1
    assert "an toàn" in result["safety_note"]


def test_BE14_duplicate_ingredient(client):
    result = check(client, [1, 3])
    assert result["duplicate_ingredients"]
    assert result["duplicate_ingredients"][0]["ingredient"] == "Alphatestin"


def test_BE15_pending_not_verified(client):
    result = check(client, [1, 6])
    assert result["coverage"]["complete"] is False
    assert any(x["medicine_id"] == 6 and x["status"] == "missing_ingredient"
               for x in result["skipped_medicines"])
    assert "Deltatestin" not in result["ingredients"]
    assert result["checked_pairs"] == 0


@pytest.mark.parametrize("ids,status", [([],422), ([0],422), ([-1],422), ([99999],404), (list(range(1,102)),422)])
def test_BE16_invalid_interaction_ids(client, ids, status):
    assert client.post("/api/v1/interactions/check", json={"medicine_ids": ids}).status_code == status


def test_BE17_quick_analysis_no_history(client):
    response = client.post("/api/v1/interactions/analyze", json={
        "medicines": [{"confirmed_medicine_id": 1}, {"confirmed_medicine_id": 2}]
    })
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["success"] is True
    assert body["interaction_analysis"]["risk_level"] == "contraindicated"
    assert client.get("/api/v1/history").json()["total"] == 0


def test_BE18_unmatched_manual(client):
    response = client.post("/api/v1/interactions/analyze", json={
        "medicines": [{"confirmed_medicine_id": 1}, {"prescription_name": "ZZZQWVVX"}]
    })
    assert response.status_code == 200, response.text
    result = response.json()["interaction_analysis"]
    assert result["coverage"]["complete"] is False
    assert result["not_analyzed_medicines"]
    assert result["risk_level"] != "none_found"


@pytest.mark.parametrize("meds", [[], [{}], [{"confirmed_medicine_id": 1}]])
def test_BE19_quick_analysis_validation(client, meds):
    assert client.post("/api/v1/interactions/analyze", json={"medicines": meds}).status_code == 422
