"""Isolated synthetic SQLite database; never load the production .env or DB."""
import io
from pathlib import Path
import sys

import pytest

# These tests are intended to run via "python -m pytest" from backend/.
BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))


@pytest.fixture(scope="session", autouse=True)
def application(tmp_path_factory):
    import dotenv
    from sqlalchemy import text

    work = tmp_path_factory.mktemp("thamthuoc-test")
    db_path = work / "catalog-test.db"
    with pytest.MonkeyPatch.context() as mp:
        settings = {
            "DATABASE_URL": f"sqlite:///{db_path.as_posix()}",
            "SQLITE_DB_PATH": str(db_path), "REQUIRE_EXISTING_DB": "0",
            "DRUG_DB_PATH": "", "DRUG_DB_COLUMNS": "", "CATALOG_CACHE_TTL": "0",
            "LLM_MODE": "groq", "CLOUD_DEPLOY": "1", "LLM_EXPLAIN": "0",
            "GROQ_API_KEY": "", "GROQ_API_BASE": "https://example.invalid/v1",
            "GROQ_VISION_MODEL": "test-only-model", "GROQ_MAX_COMPLETION_TOKENS": "4096",
            "OCR_INCLUDE_RAW_TEXT": "0", "SHOW_DEBUG_WARNINGS": "0",
            "OCR_VOCAB_REWRITE": "0", "DRUG_AUTO_CORRECT": "0",
            "OCR_LLM_BATCH_SIZE": "4", "GROQ_FALLBACK_CONFIDENCE": "0.78",
            "CROSS_CHECK_DAYS": "90", "OCR_CACHE_DIR": str(work / "cache"),
            "CORS_ORIGINS": "http://localhost:5173",
        }
        for key, value in settings.items():
            mp.setenv(key, value)
        mp.setattr(dotenv, "load_dotenv", lambda *a, **kw: False)
        # Prevent accidental real DB usage if another test/plugin imported the app too early.
        assert not any(m in sys.modules for m in ("main", "database.database")), (
            "Run the suite in a fresh pytest process; the application was already imported."
        )
        with pytest.MonkeyPatch.context() as cwd:
            cwd.chdir(work)  # api.ocr creates relative uploads/ during import
            import main
            from api import ocr
            from database.database import DB_PATH, engine
        assert DB_PATH.resolve() == db_path.resolve()
        mp.setattr(ocr, "UPLOAD_DIR", work / "uploads" / "image_history")
        # Extra tables are read using SQL in the application; not declared in ORM.
        with engine.begin() as conn:
            conn.execute(text("""CREATE TABLE drug_interactions (
                ingredient_a TEXT, ingredient_b TEXT, severity TEXT,
                description TEXT, recommendation TEXT, source TEXT)"""))
            conn.execute(text("""CREATE TABLE ingredient_interaction_notes (
                ingredient_key TEXT, ingredient_name TEXT, note TEXT)"""))
            conn.execute(text("""INSERT INTO active_ingredients (id,name) VALUES
                (1,'Alphatestin'),(2,'Betatestin'),(3,'Gammatestin'),(4,'Deltatestin')"""))
            conn.execute(text("""INSERT INTO medicines
                (id,name,strength,dosage_form,manufacturer,indication,active_ingredient_id)
                VALUES (1,'Alphamed','10mg','Viên nén','Demo Lab','Chỉ định giả lập A',1),
                       (2,'Betamed','20mg','Viên nén','Demo Lab','Chỉ định giả lập B',2),
                       (3,'Alphamed Plus','20mg','Viên nén','Demo Lab',NULL,1),
                       (4,'Gammamed','30mg','Viên nén','Demo Lab',NULL,3),
                       (5,'Combomed','10mg','Viên nén','Demo Lab',NULL,NULL),
                       (6,'Đậmtest','5mg','Viên nén','Demo Lab',NULL,NULL)"""))
            conn.execute(text("""INSERT INTO medicine_ingredients
                (medicine_id,active_ingredient_id,source,review_status) VALUES
                (1,1,'synthetic','verified'),(5,1,'synthetic','verified'),
                (5,2,'synthetic','verified'),(6,4,'synthetic','pending_review')"""))
            conn.execute(text("""INSERT INTO drug_interactions VALUES
                ('Alphatestin','Betatestin','contraindicated',
                 'Bản ghi kiểm thử giả lập','Không phải dữ liệu y khoa','SYNTHETIC_TEST_ONLY')"""))
        try:
            yield main.app
        finally:
            engine.dispose()


@pytest.fixture(autouse=True)
def isolate_test(application, monkeypatch, tmp_path):
    import requests
    from sqlalchemy import text
    from database.database import engine
    from api import ocr
    from services import image_cache_service, disease_hint_service

    def deny_network(*args, **kwargs):
        raise AssertionError("Network requests are forbidden in automated tests")

    monkeypatch.setattr(requests.sessions.Session, "request", deny_network)
    with engine.begin() as conn:
        for table in ("search_histories", "image_processing_histories", "profiles"):
            conn.execute(text(f"DELETE FROM {table}"))
    upload = tmp_path / "uploads"
    upload.mkdir()
    monkeypatch.setattr(ocr, "UPLOAD_DIR", upload)
    monkeypatch.setattr(image_cache_service, "DEFAULT_CACHE_DIR", tmp_path / "cache")
    disease_hint_service.suggest_indications.cache_clear()
    yield
    disease_hint_service.suggest_indications.cache_clear()


@pytest.fixture
def clients(application):
    from fastapi.testclient import TestClient
    with TestClient(application, headers={"X-Client-Token": "a" * 64}) as a:
        with TestClient(application, headers={"X-Client-Token": "b" * 64}) as b:
            yield a, b


@pytest.fixture
def client(clients):
    return clients[0]


@pytest.fixture
def png():
    from PIL import Image, ImageDraw
    image = Image.new("RGB", (600, 180), "white")
    ImageDraw.Draw(image).text((15, 15), "SYNTHETIC TEST IMAGE - NOT A PRESCRIPTION", fill="black")
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()


@pytest.fixture
def manual():
    def create(client, ids=(1,), **extra):
        response = client.post("/api/v1/prescriptions/manual", json={
            "medicines": [{"confirmed_medicine_id": i} for i in ids], **extra
        })
        assert response.status_code == 201, response.text
        return response.json()
    return create
