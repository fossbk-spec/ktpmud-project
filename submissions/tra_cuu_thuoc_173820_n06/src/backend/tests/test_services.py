"""Deterministic service-level regression tests."""
from datetime import date
from types import SimpleNamespace
import sqlite3

import pytest


@pytest.mark.parametrize("value,expected", [
    ("ĐẬM test", "dam test"), ("Thuốc", "thuoc"), (None, ""),
])
def test_UT01_vn_fold(value, expected):
    from database.database import vn_fold
    assert vn_fold(value) == expected


@pytest.mark.parametrize("value,expected", [
    ("5,00 mg","5mg"), ("250 µg","250mcg"), ("4200 UI","4200iu"), ("không rõ",None),
])
def test_UT02_strength(value, expected):
    from services.medicine_postprocess import norm_strength
    assert norm_strength(value) == expected


@pytest.mark.parametrize("raw,expected", [
    ("10 mg", "10mg"), ("325 + 37.5", None), ("10", None), ("2mg + 5mg", "2mg+5mg"),
])
def test_UT03_strength_missing_units(raw, expected):
    from services.table_parser import find_strength
    assert find_strength(raw)[0] == expected


@pytest.mark.parametrize("raw,expected", [
    ("Ngày 17 tháng 12 năm 2026", "2026-12-17"),
    ("29/02/2024", "2024-02-29"), ("01-12-2026", "2026-12-01"), ("30/02/2026", None), ("Không rõ", None),
])
def test_UT04_date(raw, expected):
    from services.table_parser import extract_prescription_date
    assert extract_prescription_date(raw) == expected


def test_UT05_schedule():
    from services.medicine_postprocess import parse_schedule, format_schedule
    parsed = parse_schedule("Tối: 2 Sáng: 1 Trưa: 0")
    assert parsed == {"Tối":"2", "Sáng":"1", "Trưa":"0"}
    assert format_schedule(parsed) == "Sáng 1, Tối 2"


def test_UT06_package_strength_signatures():
    from services.package_matching import signature
    assert signature("0.5g") == signature("500 mg")
    assert signature("10mg/1ml") != signature("10mg/5ml")
    assert signature("10mg") != signature("10mg/ml")


def test_UT07_processing_mode(monkeypatch):
    from services.processing_mode import resolve_llm_mode, llm_explain_enabled
    assert resolve_llm_mode("off") == "groq"
    assert llm_explain_enabled(True) is False
    monkeypatch.setenv("CLOUD_DEPLOY", "0")
    assert resolve_llm_mode("fallback") == "fallback"
    assert resolve_llm_mode("unknown") == "off"
    assert llm_explain_enabled(True) is True


def test_UT08_profile_window_and_duplicate():
    from services.profile_service import select_for_cross_check
    def record(i, when, digest=None, operation="prescription_ocr", status="success", data='{"ocr":{}}'):
        return SimpleNamespace(id=i, prescription_date=when, created_at=None,
            image_sha256=digest, operation_type=operation, status=status, result_text=data)
    records = [
        record(1,"2026-12-01","same"), record(2,"2026-12-01","same"),
        record(3,"2026-01-01"), record(4,"2026-12-03",status="failed"),
        record(5,"2026-12-03",operation="medicine_image_identification"),
        record(6,"2026-12-03",data="not JSON"), record(7,"2026-12-02",operation="prescription_manual"),
    ]
    selected, excluded = select_for_cross_check(records, days=30, today=date(2026,12,16))
    assert [r.id for r in selected] == [2,7]
    assert {r["history_id"]:r["reason"] for r in excluded} == {
        1:"duplicate_image",3:"outside_window",4:"failed_scan",5:"not_prescription_ocr",6:"legacy_format",
    }


def test_UT09_cross_pairs_only():
    from services.cross_prescription_pairs import prepare_cross_pairs
    groups = [(1,[{"match_status":"matched","matched_medicine":{"id":1}}, {}]),(2,[{}])]
    items, sources, products, pairs = prepare_cross_pairs(groups)
    assert len(items) == 3
    assert len(pairs) == 2
    assert all(sources[x] != sources[y] for x,y in pairs)


@pytest.mark.parametrize("data,expected", [
    ({"interactions":[{"severity":"contraindicated"}]}, "contraindicated"),
    ({"duplicate_ingredients":[{}]}, "caution"),
    ({"checked_pairs":1,"coverage":{"complete":False,"medicines_analyzed":2}}, "incomplete"),
    ({"checked_pairs":1,"coverage":{"complete":True},"status":"no_records_found"}, "none_found"),
    ({"checked_pairs":0}, "unavailable"),
])
def test_UT10_risk_summary(data, expected):
    from services.interaction_summary import risk_level
    assert risk_level(data) == expected


def test_UT11_migration_preserves_old_data(tmp_path):
    from database.migrations import run_migrations
    db_path = tmp_path / "legacy.db"
    with sqlite3.connect(db_path) as conn:
        conn.execute("CREATE TABLE profiles(id INTEGER PRIMARY KEY, name TEXT)")
        conn.execute("INSERT INTO profiles VALUES(1, 'Demo old')")
    migration = run_migrations(db_path)
    assert set(migration["applied"]) == {"profiles.owner_id","profiles.client_ip"}
    with sqlite3.connect(db_path) as conn:
        assert conn.execute("SELECT id,name,owner_id FROM profiles").fetchone() == (1,"Demo old",None)
    with sqlite3.connect(migration["backup"]) as conn:
        assert conn.execute("SELECT id,name FROM profiles").fetchone() == (1,"Demo old")
    assert run_migrations(db_path)["applied"] == []


def test_UT12_missing_db_migration(tmp_path):
    from services.ocr_service import _groq_fallback_reason
    from database.migrations import run_migrations
    assert run_migrations(tmp_path / "missing.db")["applied"] == []
    assert _groq_fallback_reason({"medicines":[{}]}, {"mean_confidence":0.1})
    assert _groq_fallback_reason({"medicines":[{}]}, {"mean_confidence":0.99}) is None
    assert _groq_fallback_reason({"medicines":[]}, {"mean_confidence":0.99}) == "no_medicines_extracted"


def test_UT13_cache_recovery():
    from services.image_cache_service import get_or_create_cached_result, DEFAULT_CACHE_DIR
    key = b"synthetic"
    result, hit = get_or_create_cached_result(key,"unit-test",lambda: {"version":1})
    assert (result,hit) == ({"version":1},False)
    result, hit = get_or_create_cached_result(key,"unit-test",lambda: {"version":2})
    assert (result,hit) == ({"version":1},True)
    entry = next(DEFAULT_CACHE_DIR.glob("*.json"))
    entry.write_text("invalid JSON",encoding="utf-8")
    result, hit = get_or_create_cached_result(key,"unit-test",lambda: {"version":3})
    assert (result,hit) == ({"version":3},False)


def test_UT14_leaflet_mention():
    from services.leaflet_service import find_mentions
    note = [("Alphatestin", "Thận trọng: Betatestin được nhắc trong văn bản giả lập.")]
    hits = find_mentions(note, "Betatestin")
    assert hits[0]["level"] == "caution"
    assert find_mentions(note, "Gammatestin") == []


def test_UT15_groq_mime():
    from services.groq_vision_service import _image_mime, GroqVisionError
    assert _image_mime(b"\xff\xd8\xff") == "image/jpeg"
    assert _image_mime(b"RIFFabcdWEBP") == "image/webp"
    with pytest.raises(GroqVisionError):
        _image_mime(b"invalid")


def test_UT16_unknown_package_fields():
    from services.package_recognition import parse_vision_text
    result = parse_vision_text("TEN_SAN_PHAM: UNKNOWN\nHAM_LUONG: UNKNOWN\nHOAT_CHAT: UNKNOWN")
    assert result["prescription_name"] is None
    assert result["strength"] is None
    assert result["needs_review"] is True
