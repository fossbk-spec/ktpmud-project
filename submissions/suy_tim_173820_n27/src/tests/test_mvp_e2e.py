"""HFCARE HTTP integration tests on disposable copies of a PostgreSQL v2 template.

Initialize the template with database/init.sql as documented
in the submission README. Configure it using the MVP_TEST_PG_* variables.
"""
from __future__ import annotations

import json
import os
from pathlib import Path
import secrets
import sys
from typing import Any, Iterator
from uuid import uuid4

from fastapi.testclient import TestClient
import psycopg
import pytest
from httpx import Response
from psycopg import sql


SUBMISSION_ROOT = Path(__file__).resolve().parents[1]
if str(SUBMISSION_ROOT) not in sys.path:
    sys.path.insert(0, str(SUBMISSION_ROOT))

from src.mvp.app import create_app  # noqa: E402


PG_HOST = os.environ.get("MVP_TEST_PG_HOST", "127.0.0.1")
PG_PORT = os.environ.get("MVP_TEST_PG_PORT", "5439")
PG_USER = os.environ.get("MVP_TEST_PG_USER", "postgres")
PG_TEMPLATE = os.environ.get("MVP_TEST_PG_TEMPLATE", "suytim_tpl")
AUTH_SECRET = "test-secret-for-mvp-e2e-restart-check"


def _admin_dsn(db_name: str = "postgres") -> str:
    return f"postgresql://{PG_USER}@{PG_HOST}:{PG_PORT}/{db_name}"


@pytest.fixture()
def temp_pg_dsn(monkeypatch: pytest.MonkeyPatch) -> Iterator[str]:
    monkeypatch.setenv("MVP_CREDENTIAL_KEY", secrets.token_hex(32))
    monkeypatch.setenv("HF_AI_HMAC_SECRET", secrets.token_hex(32))
    monkeypatch.setenv("HF_AI_KEY_VERSION", "synthetic-e2e")
    db_name = f"suytim_e2e_{uuid4().hex[:10]}"
    with psycopg.connect(_admin_dsn("postgres"), autocommit=True) as admin_conn:
        admin_conn.execute(sql.SQL("CREATE DATABASE {} TEMPLATE {}").format(
            sql.Identifier(db_name), sql.Identifier(PG_TEMPLATE),
        ))
    try:
        yield _admin_dsn(db_name)
    finally:
        with psycopg.connect(_admin_dsn("postgres"), autocommit=True) as admin_conn:
            admin_conn.execute(
                """
                SELECT pg_terminate_backend(pid)
                FROM pg_stat_activity
                WHERE datname = %s AND pid <> pg_backend_pid()
                """,
                (db_name,),
            )
            admin_conn.execute(f'DROP DATABASE IF EXISTS "{db_name}"')


@pytest.fixture()
def client(temp_pg_dsn: str) -> Iterator[TestClient]:
    app = create_app(database_url=temp_pg_dsn, auth_secret=AUTH_SECRET, mount_web=True)
    with TestClient(app) as tc:
        yield tc


def _login(tc: TestClient, username: str, password: str) -> dict[str, Any]:
    res = tc.post("/api/v1/auth/login", json={"username": username, "password": password})
    assert res.status_code == 200, res.text
    return res.json()


def _auth_headers(token: str, if_match: int | str | None = None) -> dict[str, str]:
    headers = {"Authorization": f"Bearer {token}"}
    if if_match is not None:
        headers["If-Match"] = f'"{if_match}"'
    return headers


# ---------------------------------------------------------------------------
# D1: Auth, ProblemDetails RFC 9457, Session Revocation, Web & OpenAPI Mounts
# ---------------------------------------------------------------------------
def test_d1_auth_lifecycle_problem_details_and_web_mount(
    client: TestClient, temp_pg_dsn: str
) -> None:
    health = client.get("/api/v1/health")
    assert health.status_code == 200
    assert health.json() == {"status": "ok", "persistence": "postgres"}

    # Web UI is public; backend documentation is disabled by default.
    idx = client.get("/")
    assert idx.status_code == 200
    assert "api-client.js" in idx.text
    assert client.get("/config.js").status_code == 200
    assert client.get("/app.js").status_code == 200
    assert client.get("/api/openapi.yaml").status_code == 404
    assert client.app.openapi()["openapi"] == "3.1.0"

    # Seed password hashes upgraded to real scrypt on startup
    with psycopg.connect(temp_pg_dsn) as conn:
        hashes = conn.execute(
            "SELECT username, password_hash FROM app_user ORDER BY username"
        ).fetchall()
        for uname, pwh in hashes:
            assert pwh.startswith("scrypt$"), f"{uname} hash not upgraded: {pwh}"

    # Wrong password -> 401 RFC 9457 application/problem+json
    bad = client.post(
        "/api/v1/auth/login",
        json={"username": "doctor_demo", "password": "WrongPassword!"},
    )
    assert bad.status_code == 401
    assert bad.headers["content-type"].startswith("application/problem+json")
    prob = bad.json()
    for key in ("type", "title", "status", "detail", "errors"):
        assert key in prob
    assert prob["status"] == 401

    # Valid doctor login
    doc_auth = _login(client, "doctor_demo", "Doctor@2026!")
    assert doc_auth["user"]["role"] == "doctor"
    assert "passwordHash" not in doc_auth["user"]
    assert "password_hash" not in doc_auth["user"]

    me = client.get("/api/v1/auth/me", headers=_auth_headers(doc_auth["accessToken"]))
    assert me.status_code == 200
    assert me.json()["username"] == "doctor_demo"

    # Refresh token rotation
    ref = client.post("/api/v1/auth/refresh", json={"refreshToken": doc_auth["refreshToken"]})
    assert ref.status_code == 200
    ref_data = ref.json()
    assert ref_data["refreshToken"] != doc_auth["refreshToken"]

    # Old refresh token must no longer work
    old_ref = client.post("/api/v1/auth/refresh", json={"refreshToken": doc_auth["refreshToken"]})
    assert old_ref.status_code == 401

    # Logout revokes session immediately
    out = client.post(
        "/api/v1/auth/logout",
        headers=_auth_headers(ref_data["accessToken"]),
        json={"refreshToken": ref_data["refreshToken"]},
    )
    assert out.status_code == 204
    after_logout = client.get("/api/v1/auth/me", headers=_auth_headers(ref_data["accessToken"]))
    assert after_logout.status_code == 401


# ---------------------------------------------------------------------------
# Current account password changes
# ---------------------------------------------------------------------------
@pytest.mark.parametrize(
    ("username", "password", "role"),
    [("admin_demo", "Admin@2026!", "admin"), ("doctor_demo", "Doctor@2026!", "doctor")],
)
def test_change_own_password_keeps_current_session(
    client: TestClient, username: str, password: str, role: str
) -> None:
    current = _login(client, username, password)
    other = _login(client, username, password)
    headers = _auth_headers(current["accessToken"])
    other_headers = _auth_headers(other["accessToken"])
    new_password = f"T3st-update-{uuid4().hex}"
    endpoint = "/api/v1/auth/change-password"
    me = "/api/v1/auth/me"

    wrong = client.post(
        endpoint, headers=headers,
        json={"currentPassword": "WrongPassword!", "newPassword": new_password},
    )
    assert wrong.status_code == 422
    assert wrong.json()["code"] == "CURRENT_PASSWORD_INCORRECT"
    assert client.get(me, headers=other_headers).status_code == 200

    changed = client.post(
        endpoint, headers=headers,
        json={"currentPassword": password, "newPassword": new_password},
    )
    assert changed.status_code == 200, changed.text
    assert changed.json()["role"] == role
    assert "passwordHash" not in changed.json()
    assert client.get(me, headers=headers).status_code == 200
    assert client.get(me, headers=other_headers).status_code == 401
    assert client.post(
        "/api/v1/auth/refresh", json={"refreshToken": other["refreshToken"]}
    ).status_code == 401
    assert client.post(
        "/api/v1/auth/login", json={"username": username, "password": password}
    ).status_code == 401
    assert _login(client, username, new_password)["user"]["username"] == username


def _expect(response: Response, status: int = 200) -> dict[str, Any]:
    assert response.status_code == status, response.text
    return response.json()


def _create_user(client: TestClient, admin: str, username: str, role: str) -> dict[str, Any]:
    payload = {
        "username": username,
        "fullName": f"SYNTHETIC {username}",
        "role": role,
        "reason": "Synthetic E2E account",
    }
    created = _expect(client.post("/api/v1/admin/users", headers=_auth_headers(admin), json=payload), 201)
    assert set(created) == {"user"}
    return created["user"]


def _temporary_password(client: TestClient, token: str, user_id: str) -> str:
    response = client.get(f"/api/v1/admin/users/{user_id}/temporary-password", headers=_auth_headers(token))
    credential = _expect(response)["temporaryPassword"]
    assert response.headers["cache-control"] == "no-store"
    assert credential
    return credential


def _nurse_login(client: TestClient) -> str:
    admin = _login(client, "admin_demo", "Admin@2026!")["accessToken"]
    nurse = _create_user(client, admin, "synthetic.intake", "nurse")
    credential = _temporary_password(client, admin, nurse["id"])
    return _login(client, nurse["username"], credential)["accessToken"]


@pytest.fixture()
def doctor(client: TestClient) -> str:
    return _login(client, "doctor_demo", "Doctor@2026!")["accessToken"]


@pytest.fixture()
def nurse(client: TestClient) -> str:
    return _nurse_login(client)


def _create_patient(client: TestClient, token: str, name: str = "SYNTHETIC E2E patient") -> dict[str, Any]:
    response = client.post(
        "/api/v1/patients", headers=_auth_headers(token),
        json={"fullName": name, "sex": "female", "birthDate": "1955-06-15"},
    )
    return _expect(response, 201)


def _create_visit(
    client: TestClient, nurse_token: str, patient_id: str, date: str = "2026-11-20T18:00:00Z",
) -> dict[str, Any]:
    return _expect(client.post(
        f"/api/v1/patients/{patient_id}/visits",
        headers=_auth_headers(nurse_token), json={"visitDate": date},
    ), 201)


def test_doctor_can_open_only_their_new_patient_before_intake(
    client: TestClient, doctor: str, nurse: str,
) -> None:
    admin = _login(client, "admin_demo", "Admin@2026!")["accessToken"]
    other_user = _create_user(client, admin, "synthetic.other.doctor", "doctor")
    other_password = _temporary_password(client, admin, other_user["id"])
    other = _login(client, other_user["username"], other_password)["accessToken"]
    patient = _create_patient(client, doctor, "SYNTHETIC doctor-created patient")
    path = f"/api/v1/patients/{patient['id']}"
    params = {"q": patient["patientCode"]}
    creator_headers = _auth_headers(doctor)
    other_headers = _auth_headers(other)

    detail = _expect(client.get(path, headers=creator_headers))
    assert detail["hasVisits"] is False
    listed = _expect(client.get("/api/v1/patients", headers=creator_headers, params=params))
    assert [item["patient"]["id"] for item in listed["items"]] == [patient["id"]]
    _expect(client.get(f"{path}/visits", headers=creator_headers))
    assert client.get(path, headers=other_headers).status_code == 404
    assert _expect(client.get("/api/v1/patients", headers=other_headers, params=params))["items"] == []

    _create_visit(client, nurse, patient["id"])
    assert client.get(path, headers=creator_headers).status_code == 404
    assert _expect(client.get("/api/v1/patients", headers=creator_headers, params=params))["items"] == []


INTAKE_VITALS = {
    "chieu_cao_cm": 160,
    "can_nang_kg": 64,
    "huyet_ap_tam_thu": 120,
    "huyet_ap_tam_truong": 80,
    "mach": 75,
}


def _draft(
    client: TestClient, token: str, visit: dict[str, Any], *,
    values: list[dict[str, Any]], **sections: Any,
) -> Response:
    return client.put(
        f"/api/v1/visits/{visit['id']}/draft",
        headers=_auth_headers(token, if_match=visit["rowVersion"]),
        json={"values": values, **sections},
    )


def _submit_and_claim(
    client: TestClient, nurse_token: str, doctor_token: str, visit: dict[str, Any],
) -> dict[str, Any]:
    path = f"/api/v1/visits/{visit['id']}"
    intake = [{"fieldCode": code, "valueNum": value} for code, value in INTAKE_VITALS.items()]
    _expect(_draft(client, nurse_token, visit, values=intake))
    submitted = _expect(client.post(f"{path}/submit", headers=_auth_headers(nurse_token)))
    assert submitted["status"] == "waiting"
    claimed = _expect(client.post(f"{path}/claim", headers=_auth_headers(doctor_token)))
    assert claimed["status"] == "in_progress"
    return claimed


@pytest.fixture()
def claimed_visit(client: TestClient, nurse: str, doctor: str) -> dict[str, Any]:
    patient = _create_patient(client, nurse)
    visit = _create_visit(client, nurse, patient["id"])
    return _submit_and_claim(client, nurse, doctor, visit)


def _visit_detail(client: TestClient, token: str, visit_id: str) -> dict[str, Any]:
    return _expect(client.get(f"/api/v1/visits/{visit_id}", headers=_auth_headers(token)))


def test_tc01_patients_and_two_isolated_visits(client: TestClient, nurse: str, doctor: str) -> None:
    legacy = client.post(
        "/api/v1/patients", headers=_auth_headers(nurse),
        json={"fullName": "SYNTHETIC invalid date", "sex": "female", "birthYear": 1955},
    )
    errors = _expect(legacy, 422)["errors"]
    assert {error["fieldCode"] for error in errors} == {"birthDate", "birthYear"}
    patient = _create_patient(client, nurse)
    second_patient = _create_patient(client, nurse, "SYNTHETIC separate identity")
    assert patient["birthDate"] == "1955-06-15"
    assert patient["patientCode"].startswith("BN-")
    assert patient["patientCode"] != second_patient["patientCode"]

    patient_path = f"/api/v1/patients/{patient['id']}"
    attempted_code = client.patch(
        patient_path, headers=_auth_headers(nurse, patient["rowVersion"]),
        json={"birthDate": patient["birthDate"], "patientCode": "BN-99999"},
    )
    assert any(error["fieldCode"] == "patientCode" for error in _expect(attempted_code, 422)["errors"])
    patch_headers = _auth_headers(nurse, patient["rowVersion"])
    corrected = {"birthDate": patient["birthDate"], "fullName": "SYNTHETIC corrected identity"}
    updated = _expect(client.patch(patient_path, headers=patch_headers, json=corrected))
    assert updated["patientCode"] == patient["patientCode"]
    assert updated["rowVersion"] > patient["rowVersion"]
    stale = client.patch(patient_path, headers=patch_headers, json=corrected)
    assert _expect(stale, 409)["code"] == "CONCURRENCY_ROW_VERSION_MISMATCH"

    first = _create_visit(client, nurse, patient["id"])
    assert first["status"] == "intake"
    assert first["visitType"] == "outpatient_new"
    assert first["visitCode"].startswith("LK-20261121-")
    incomplete = client.post(f"/api/v1/visits/{first['id']}/submit", headers=_auth_headers(nurse))
    assert _expect(incomplete, 422)["code"] == "INTAKE_REQUIREMENTS_UNMET"

    first = _submit_and_claim(client, nurse, doctor, first)
    second = _create_visit(client, nurse, patient["id"], "2026-11-21T18:00:00Z")
    assert second["visitType"] == "follow_up"
    assert second["visitCode"] != first["visitCode"]
    second_values = {row["fieldCode"]: row for row in _visit_detail(client, nurse, second["id"])["values"]}
    assert INTAKE_VITALS.keys().isdisjoint(second_values)
    assert second_values.get("bmi", {}).get("valueNum") is None
    saved = _visit_detail(client, doctor, first["id"])
    assert {x["fieldCode"]: x["valueNum"] for x in saved["values"] if x["fieldCode"] in INTAKE_VITALS} == INTAKE_VITALS
    visits = f"{patient_path}/visits"
    intake_visits = _expect(client.get(visits, headers=_auth_headers(nurse), params={"status": "intake"}))
    assert {item["id"] for item in intake_visits["items"]} == {second["id"]}
    visible = _expect(client.get(visits, headers=_auth_headers(doctor)))
    assert {item["id"] for item in visible["items"]} == {first["id"]}


def test_tc02_three_state_draft_validation_and_concurrency(
    client: TestClient, doctor: str, claimed_visit: dict[str, Any], temp_pg_dsn: str,
) -> None:
    visit = claimed_visit
    path = f"/api/v1/visits/{visit['id']}"
    form = _expect(client.get(f"{path}/form", headers=_auth_headers(doctor)))
    choice = next(field for field in form["fieldDefinitions"] if field["code"] == "bat_thuong_cau_truc_chi_tiet")
    options = [
        {"fieldOptionId": option["id"]} for option in choice["options"]
        if option["optionCode"] in {"day_that_trai", "gian_buong"}
    ]
    assert len(options) == 2
    values = [
        {"fieldCode": "bien_thien_can_nang_7ngay", "valueNum": 0},
        {"fieldCode": "kho_tho_khi_gang_suc", "valueBool": False},
        {"fieldCode": "ts_hoa_tri_thuoc_doc_tim", "valueState": "unknown", "unknownReason": "Synthetic history missing"},
        {"fieldCode": choice["code"], "selectedOptions": options},
    ]
    saved = _expect(_draft(client, doctor, visit, values=values))
    current = saved["visit"]
    assert current["rowVersion"] == visit["rowVersion"] + 1
    fields = {field["fieldCode"]: field for field in saved["values"]}
    assert "kho_tho_khi_nam" not in fields
    assert fields["bien_thien_can_nang_7ngay"]["valueNum"] == 0
    assert fields["kho_tho_khi_gang_suc"]["valueBool"] is False
    assert fields["ts_hoa_tri_thuoc_doc_tim"]["unknownReason"] == "Synthetic history missing"
    assert {option["fieldOptionId"] for option in fields[choice["code"]]["selectedOptions"]} == {
        option["fieldOptionId"] for option in options
    }

    with psycopg.connect(temp_pg_dsn) as connection:
        rows = connection.execute(
            """
            SELECT fd.code, vv.value_state::text, vv.value_num, vv.value_bool
            FROM visit_value vv JOIN field_definition fd ON fd.id = vv.field_definition_id
            WHERE vv.visit_id = %s
            """,
            (visit["id"],),
        ).fetchall()
    stored = {code: (state, number, flag) for code, state, number, flag in rows}
    assert "kho_tho_khi_nam" not in stored
    assert stored["bien_thien_can_nang_7ngay"] == ("answered", 0, None)
    assert stored["kho_tho_khi_gang_suc"] == ("answered", None, False)
    assert stored["ts_hoa_tri_thuoc_doc_tim"] == ("unknown", None, None)

    invalid = [
        {"fieldCode": "spo2", "valueNum": 150},
        {"fieldCode": "chieu_cao_cm", "valueNum": 0},
        {"fieldCode": "ts_hoa_tri_thuoc_doc_tim", "valueState": "unknown", "valueBool": False},
    ]
    rejected = _expect(_draft(client, doctor, current, values=invalid), 422)
    assert {item["fieldCode"] for item in rejected["errors"]} >= {"spo2", "chieu_cao_cm", "ts_hoa_tri_thuoc_doc_tim"}
    conflict = _expect(_draft(client, doctor, visit, values=values), 409)
    assert conflict["code"] == "CONCURRENCY_ROW_VERSION_MISMATCH"
    assert conflict["currentRowVersion"] == current["rowVersion"]
    assert _visit_detail(client, doctor, visit["id"])["values"] == saved["values"]


def test_tc03_repeating_records_units_and_role_separation(
    client: TestClient, nurse: str, doctor: str, claimed_visit: dict[str, Any],
) -> None:
    visit = claimed_visit
    measurements = [
        {"position": "supine", "minuteAfter": 0, "systolic": 132, "diastolic": 78,
         "heartRate": 74, "measuredAt": "2026-11-20T18:02:00Z"},
        {"position": "standing", "minuteAfter": 3, "systolic": 110, "diastolic": 68,
         "heartRate": 88, "measuredAt": "2026-11-20T18:05:00Z"},
    ]
    medications = [
        {"medicationGroup": "prescribed", "drugName": "SYNTHETIC prescription", "status": "active"},
        {"medicationGroup": "otc_supplement_tcm", "drugName": "SYNTHETIC supplement", "status": "stopped"},
    ]
    allergies = [
        {"kind": "allergy", "agentCategory": "contrast_media", "allergen": "SYNTHETIC contrast", "severity": "moderate"},
        {"kind": "adr", "agentCategory": "therapeutic_drug", "allergen": "SYNTHETIC drug", "severity": "mild"},
    ]
    labs = {
        "cls_bnp": (380, "pg/mL", "2026-11-20T18:01:00Z"),
        "cls_creatinin": (124, "umol/L", "2026-11-20T18:04:00Z"),
    }
    values = [
        {"fieldCode": code, "answer": {"value_state": "answered", "value": value, "unit": unit, "measuredAt": time}}
        for code, (value, unit, time) in labs.items()
    ]
    _expect(_draft(
        client, doctor, visit, values=values, orthostaticBp=measurements, medications=medications,
        allergies=allergies, medicationListState="known", allergyListState="known",
    ))
    saved = _visit_detail(client, doctor, visit["id"])
    assert {(row["position"], row["minuteAfter"]) for row in saved["orthostaticBp"]} == {
        ("supine", 0), ("standing", 3)
    }
    assert {row["drugName"]: row["medicationGroup"] for row in saved["medications"]} == {
        row["drugName"]: row["medicationGroup"] for row in medications
    }
    assert {row["allergen"]: row["kind"] for row in saved["allergies"]} == {
        row["allergen"]: row["kind"] for row in allergies
    }
    measured = {row["fieldCode"]: row["answer"] for row in saved["values"] if row["fieldCode"] in labs}
    assert {code: (answer["value"], answer["unit"], answer["measuredAt"]) for code, answer in measured.items()} == labs
    nurse_read = client.get(f"/api/v1/visits/{visit['id']}", headers=_auth_headers(nurse))
    assert _expect(nurse_read, 403)["code"] == "VISIT_LOCKED_BY_OTHER_DOCTOR"


def test_tc04_review_confirm_lock_revision_and_v2_export(
    client: TestClient, doctor: str, claimed_visit: dict[str, Any], temp_pg_dsn: str,
) -> None:
    visit = claimed_visit
    path = f"/api/v1/visits/{visit['id']}"
    headers = _auth_headers(doctor)
    export = f"{path}/ai-input/hf/2.0"
    review = _expect(client.get(f"{path}/review", headers=headers))
    assert review["canConfirm"] is True
    assert any(not module["ready"] for module in review["tier4AiModules"])
    assert _expect(client.get(export, headers=headers), 409)["code"] == "VISIT_NOT_CONFIRMED"

    confirm = client.post(
        f"{path}/confirm", headers=_auth_headers(doctor, visit["rowVersion"]),
        json={"confirmNote": "Synthetic confirmation"},
    )
    confirmed = _expect(confirm)
    assert confirmed["status"] == "confirmed"
    assert _expect(_draft(client, doctor, confirmed, values=[]), 409)["code"] == "VISIT_ALREADY_CONFIRMED"

    with psycopg.connect(temp_pg_dsn) as connection:
        with pytest.raises(psycopg.errors.CheckViolation):
            connection.execute(
                "UPDATE visit SET clinical_note = %s WHERE id = %s",
                ("Synthetic attempted change after confirmation", visit["id"]),
            )
        connection.rollback()
        with pytest.raises(psycopg.errors.CheckViolation):
            connection.execute(
                """
                UPDATE visit_value SET value_num = 70
                WHERE visit_id = %s AND field_definition_id = (
                    SELECT id FROM field_definition WHERE code = 'can_nang_kg'
                )
                """,
                (visit["id"],),
            )
        connection.rollback()

    assert _expect(client.get(export, headers=headers), 422)["code"] == "AI_INPUT_NOT_READY"
    diagnostic = _expect(client.get(export, headers=headers, params={"diagnostic": True}))
    assert diagnostic["contractVersion"] == "hf-ai-input/2.0"
    assert diagnostic["quality"]["status"] == "blocked"
    assert visit["id"] not in json.dumps(diagnostic)

    amendment_headers = _auth_headers(doctor, confirmed["rowVersion"])
    invalid_reason = client.post(f"{path}/revisions", headers=amendment_headers, json={"changeReason": "no"})
    assert invalid_reason.status_code == 422
    revision = _expect(client.post(
        f"{path}/revisions", headers=amendment_headers,
        json={"changeReason": "Synthetic amendment after confirmation"},
    ), 201)
    assert revision["revisionType"] == "post_confirm_amendment"
    assert _expect(client.get(export, headers=headers), 409)["code"] == "VISIT_NOT_CONFIRMED"
    detail = _visit_detail(client, doctor, visit["id"])
    assert any(row["revisionType"] == "confirmed_snapshot" for row in detail["revisions"])
    saved = _expect(_draft(
        client, doctor, detail["visit"], values=[{"fieldCode": "kho_tho_khi_gang_suc", "valueBool": False}],
    ))
    renewed = _expect(client.post(
        f"{path}/confirm", headers=_auth_headers(doctor, saved["visit"]["rowVersion"]),
        json={"confirmNote": "Synthetic re-confirmation"},
    ))
    assert renewed["status"] == "confirmed"
    assert renewed["currentRevisionNo"] > confirmed["currentRevisionNo"]


def test_tc05_role_boundaries_temporary_password_and_audit(client: TestClient, doctor: str) -> None:
    admin_login = _login(client, "admin_demo", "Admin@2026!")
    admin = admin_login["accessToken"]
    admin_headers = _auth_headers(admin)
    doctor_headers = _auth_headers(doctor)
    assert client.get("/api/v1/patients", headers=admin_headers).status_code == 403
    assert client.get("/api/v1/admin/users", headers=doctor_headers).status_code == 403
    assert client.get("/api/v1/admin/audit-logs", headers=doctor_headers).status_code == 403

    account = _create_user(client, admin, "synthetic.doctor", "doctor")
    user_path = f"/api/v1/admin/users/{account['id']}"
    assert client.get(f"{user_path}/temporary-password", headers=doctor_headers).status_code == 403
    first_code = _temporary_password(client, admin, account["id"])
    session = _login(client, account["username"], first_code)
    assert client.get("/api/v1/auth/me", headers=_auth_headers(session["accessToken"])).status_code == 200

    changed = _expect(client.patch(
        user_path, headers=_auth_headers(admin, account["rowVersion"]),
        json={"resetPassword": True, "reason": "Synthetic credential reset"},
    ))
    assert set(changed) == {"user"}
    second_code = _temporary_password(client, admin, account["id"])
    assert first_code != second_code
    revoked = client.get("/api/v1/auth/me", headers=_auth_headers(session["accessToken"]))
    assert _expect(revoked, 401)["code"] == "AUTH_SESSION_REVOKED"
    assert client.post("/api/v1/auth/login", json={"username": account["username"], "password": first_code}).status_code == 401
    assert _login(client, account["username"], second_code)["accessToken"]

    admin_user = admin_login["user"]
    last_admin = client.patch(
        f"/api/v1/admin/users/{admin_user['id']}", headers=_auth_headers(admin, admin_user["rowVersion"]),
        json={"isActive": False, "reason": "Synthetic last-admin lock attempt"},
    )
    assert _expect(last_admin, 409)["code"] == "LAST_ACTIVE_ADMIN"

    audit_path = "/api/v1/admin/audit-logs"
    logs = _expect(client.get(audit_path, headers=admin_headers, params={"entityType": "app_user"}))["items"]
    assert any(item["action"] == "user_create" for item in logs)
    assert any(item["action"] == "user_update" for item in logs)
    serialized = json.dumps(logs)
    assert first_code not in serialized and second_code not in serialized
    assert "password_hash" not in serialized
    invalid_range = client.get(
        audit_path, headers=admin_headers,
        params={"from": "2026-11-25T00:00:00Z", "to": "2026-11-20T00:00:00Z"},
    )
    assert invalid_range.status_code == 422


def test_tc06_form_publish_keeps_existing_visit_bound(
    client: TestClient, nurse: str, doctor: str, temp_pg_dsn: str,
) -> None:
    admin = _login(client, "admin_demo", "Admin@2026!")["accessToken"]
    admin_headers = _auth_headers(admin)
    patient = _create_patient(client, nurse)
    first = _create_visit(client, nurse, patient["id"])
    old_path = f"/api/v1/admin/form-versions/{first['formVersionId']}"
    parent = _expect(client.get(old_path, headers=admin_headers))
    baseline = parent["formVersion"]
    assert baseline["versionLabel"] == "v2.1"
    locked = client.patch(
        old_path, headers=_auth_headers(admin, baseline["rowVersion"]),
        json={"sections": parent["sections"]},
    )
    assert _expect(locked, 409)["code"] == "FORM_VERSION_IMMUTABLE"

    with psycopg.connect(temp_pg_dsn) as connection:
        with pytest.raises(psycopg.errors.CheckViolation):
            connection.execute(
                "UPDATE form_version SET change_note = %s WHERE id = %s",
                ("Synthetic attempted edit of published form", baseline["id"]),
            )
        connection.rollback()

    versions = f"/api/v1/admin/forms/{baseline['formTemplateId']}/versions"
    draft_body = {"basedOnVersionId": baseline["id"], "changeNote": "Synthetic draft"}
    draft = _expect(client.post(versions, headers=admin_headers, json=draft_body), 201)
    assert draft["status"] == "draft"
    assert draft["versionLabel"] == "v2.2"
    assert client.post(versions, headers=admin_headers, json=draft_body).status_code == 409
    draft_path = f"/api/v1/admin/form-versions/{draft['id']}"
    sections = _expect(client.get(draft_path, headers=admin_headers))["sections"]
    required_code = "kho_tho_khi_gang_suc"
    field = next(field for section in sections for field in section["fields"] if field["fieldCode"] == required_code)
    field["requiredForConfirm"] = True
    changed = _expect(client.patch(
        draft_path, headers=_auth_headers(admin, draft["rowVersion"]), json={"sections": sections},
    ))["formVersion"]
    assert _expect(client.get(f"{draft_path}/preview", headers=admin_headers))["isPreviewOnly"] is True
    difference = _expect(client.get(
        f"{draft_path}/diff", headers=admin_headers, params={"baseVersionId": baseline["id"]},
    ))
    assert any(item["fieldCode"] == required_code for item in difference["modifiedFields"])

    published = _expect(client.post(
        f"{draft_path}/publish", headers=_auth_headers(admin, changed["rowVersion"]),
        json={"changeNote": "Synthetic publication"},
    ))
    assert published["status"] == "published"
    assert published["versionLabel"] == draft["versionLabel"]
    assert _expect(client.get(old_path, headers=admin_headers))["formVersion"]["status"] == "retired"
    assert _visit_detail(client, nurse, first["id"])["visit"]["formVersionId"] == baseline["id"]

    second = _create_visit(client, nurse, patient["id"], "2026-11-21T18:00:00Z")
    assert second["formVersionId"] == published["id"]
    intake_values = [
        {"fieldCode": code, "valueNum": value} for code, value in INTAKE_VITALS.items()
    ]
    intake_values.append({"fieldCode": "ha_tam_thu_dung", "valueNum": 112})
    _expect(_draft(client, nurse, second, values=intake_values))
    detail = _visit_detail(client, nurse, second["id"])
    assert detail["visit"]["formVersionLabel"] == "v2.2"
    values = {item["fieldCode"]: item["valueNum"] for item in detail["values"]}
    assert values["huyet_ap_tam_thu"] == 120
    assert values["huyet_ap_tam_truong"] == 80
    assert values["ha_tam_thu_dung"] == 112
    second_path = f"/api/v1/visits/{second['id']}"
    _expect(client.post(f"{second_path}/submit", headers=_auth_headers(nurse)))
    second = _expect(client.post(f"{second_path}/claim", headers=_auth_headers(doctor)))
    _expect(client.get(f"{second_path}/workflow", headers=_auth_headers(doctor)))
    refused = client.post(
        f"/api/v1/visits/{second['id']}/confirm", headers=_auth_headers(doctor, second["rowVersion"]),
        json={"confirmNote": "Synthetic visit with a missing required field"},
    )
    problem = _expect(refused, 422)
    assert problem["code"] == "TIER3_CONFIRM_REQUIREMENTS_UNMET"
    assert any(item["fieldCode"] == required_code for item in problem["errors"])

    answered = _expect(_draft(
        client, doctor, second, values=[{"fieldCode": required_code, "valueBool": False}],
    ))["visit"]
    _expect(client.post(
        f"{second_path}/confirm", headers=_auth_headers(doctor, answered["rowVersion"]),
        json={"confirmNote": "Synthetic confirmation on form v2.2"},
    ))
    export = _expect(client.get(
        f"{second_path}/ai-input/hf/2.0",
        headers=_auth_headers(doctor), params={"diagnostic": True},
    ))
    assert export["contractVersion"] == "hf-ai-input/2.0"

    next_draft = _expect(client.post(
        versions, headers=admin_headers, json={"basedOnVersionId": published["id"]},
    ), 201)
    assert next_draft["versionLabel"] == "v2.3"


def test_custom_form_label_keeps_v2_data_contract(client: TestClient, nurse: str, doctor: str) -> None:
    admin = _login(client, "admin_demo", "Admin@2026!")["accessToken"]
    patient = _create_patient(client, nurse)
    baseline = _create_visit(client, nurse, patient["id"])
    source = _expect(client.get(
        f"/api/v1/admin/form-versions/{baseline['formVersionId']}", headers=_auth_headers(admin),
    ))["formVersion"]
    versions = f"/api/v1/admin/forms/{source['formTemplateId']}/versions"
    draft_body = {"basedOnVersionId": source["id"]}

    conflict = client.post(versions, headers=_auth_headers(admin), json={**draft_body, "versionLabel": "v2.1"})
    assert _expect(conflict, 409)["code"] == "FORM_VERSION_LABEL_EXISTS"
    invalid = client.post(versions, headers=_auth_headers(admin), json={**draft_body, "versionLabel": "v0.-1"})
    assert invalid.status_code == 422

    response = client.post(versions, headers=_auth_headers(admin), json={**draft_body, "versionLabel": "v7.4"})
    draft = _expect(response, 201)
    assert (draft["versionLabel"], draft["formContract"]) == ("v7.4", "v2")
    _expect(client.post(
        f"/api/v1/admin/form-versions/{draft['id']}/publish",
        headers=_auth_headers(admin, draft["rowVersion"]), json={},
    ))
    visit = _create_visit(client, nurse, patient["id"], "2026-11-21T18:00:00Z")
    assert visit["formVersionId"] == draft["id"]
    visit = _submit_and_claim(client, nurse, doctor, visit)
    detail = _visit_detail(client, doctor, visit["id"])
    assert detail["visit"]["formVersionLabel"] == "v7.4"
    pressure = {"huyet_ap_tam_thu", "huyet_ap_tam_truong"}
    assert {row["fieldCode"]: row["valueNum"] for row in detail["values"] if row["fieldCode"] in pressure} == {
        code: INTAKE_VITALS[code] for code in pressure
    }
    assert detail["workflow"] is not None
    response = client.post(versions, headers=_auth_headers(admin), json={"basedOnVersionId": draft["id"]})
    successor = _expect(response, 201)
    assert (successor["versionLabel"], successor["formContract"]) == ("v7.5", "v2")


def test_tc07_refresh_and_visit_persist_across_app_restart(temp_pg_dsn: str) -> None:
    with TestClient(create_app(database_url=temp_pg_dsn, auth_secret=AUTH_SECRET)) as first:
        nurse = _nurse_login(first)
        login = _login(first, "doctor_demo", "Doctor@2026!")
        doctor = login["accessToken"]
        patient = _create_patient(first, nurse)
        visit = _create_visit(first, nurse, patient["id"])
        visit = _submit_and_claim(first, nurse, doctor, visit)
        updated = _expect(_draft(
            first, doctor, visit, values=[{"fieldCode": "bien_thien_can_nang_7ngay", "valueNum": 0}],
        ))["visit"]

    with TestClient(create_app(database_url=temp_pg_dsn, auth_secret=AUTH_SECRET)) as restarted:
        auth = _expect(restarted.post("/api/v1/auth/refresh", json={"refreshToken": login["refreshToken"]}))
        doctor = auth["accessToken"]
        retrieved = _expect(restarted.get(f"/api/v1/patients/{patient['id']}", headers=_auth_headers(doctor)))
        assert retrieved["patient"]["patientCode"] == patient["patientCode"]
        detail = _visit_detail(restarted, doctor, visit["id"])
        assert detail["visit"]["rowVersion"] == updated["rowVersion"]
        values = {item["fieldCode"]: item for item in detail["values"]}
        assert values["bien_thien_can_nang_7ngay"]["valueNum"] == 0
