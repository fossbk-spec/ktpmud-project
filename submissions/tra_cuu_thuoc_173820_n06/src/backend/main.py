
import os
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from database.database import engine, Base, DB_PATH, SQLALCHEMY_DATABASE_URL
from api import drug, entry, ocr, profiles
from api.interactions import router as interaction_router
from services.processing_mode import llm_explain_enabled, resolve_llm_mode

# Đặt REQUIRE_EXISTING_DB=1 để không âm thầm tạo CSDL rỗng.
if (
    os.getenv("REQUIRE_EXISTING_DB", "0").strip() == "1"
    and SQLALCHEMY_DATABASE_URL.startswith("sqlite")
    and not DB_PATH.exists()
):
    raise RuntimeError(
        f"Không tìm thấy CSDL tại {DB_PATH}. Đặt file sql_app.db đúng vị trí "
        "(hoặc trỏ SQLITE_DB_PATH tới nó) rồi khởi động lại."
    )

Base.metadata.create_all(bind=engine)

# Thêm cột mới cho CSDL cũ (chỉ thêm, có sao lưu trước khi đổi).
if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    from database.migrations import run_migrations

    _migration = run_migrations(DB_PATH)

    if _migration["applied"]:
        print(
            f"[DB] Đã thêm cột: {', '.join(_migration['applied'])}. "
            f"Bản sao lưu trước khi đổi: {_migration['backup']}",
            flush=True,
        )

DESCRIPTION = """
Backend tra cứu thuốc, quét đơn thuốc bằng Groq Vision hoặc PaddleOCR
kết hợp Ollama/Qwen chạy local, và kiểm tra tương tác thuốc.

**Lưu ý quan trọng**
- Chỉ mang tính tham khảo, **không thay thế bác sĩ hoặc dược sĩ**.
- Kết quả OCR có thể sai: mọi mục `needs_review` / `warnings` phải được đối chiếu với đơn gốc.
- Danh mục tương tác hiện chỉ gồm các cặp **chống chỉ định** theo QĐ 5948/QĐ-BYT (xem `data_scope`).
  "Không thấy cặp nào" **không có nghĩa là an toàn**; thuốc nằm trong `not_analyzed_medicines` chưa được kiểm tra.
"""

app = FastAPI(
    title="Drug Prescription & AI Recognition API",
    version="2.1.0",
    description=DESCRIPTION,
)

_cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(drug.router)
app.include_router(ocr.router)
app.include_router(profiles.router)
app.include_router(entry.router)
app.include_router(interaction_router)


@app.get("/", include_in_schema=False)
def root():
    return {
        "message": "Drug Prescription backend",
        "docs": "/docs",
        "health": "/health",
    }


def _check_ollama():
    """Kiểm tra Ollama và model Qwen đã sẵn sàng chưa."""
    import requests

    base_url = os.getenv(
        "OLLAMA_BASE_URL", "http://127.0.0.1:11434"
    ).rstrip("/")

    model = os.getenv("OLLAMA_MODEL", "qwen2.5:3b")

    info = {
        "base_url": base_url,
        "model": model,
        "reachable": False,
        "model_available": False,
    }

    try:
        response = requests.get(f"{base_url}/api/tags", timeout=2)
        response.raise_for_status()

        names = [
            m.get("name", "")
            for m in response.json().get("models", [])
        ]

        info["reachable"] = True
        info["model_available"] = any(
            n == model or n.startswith(model + ":")
            for n in names
        )

    except Exception as exc:
        info["error"] = type(exc).__name__

    return info


@app.get("/health", tags=["System"])
def health():
    """Trạng thái hệ thống. Trả về 503 nếu CSDL chưa sẵn sàng."""
    import importlib.util

    database = {"ok": False}

    try:
        with engine.connect() as connection:

            def count(sql):
                return connection.execute(text(sql)).scalar() or 0

            database.update({
                "medicines": count(
                    "SELECT COUNT(*) FROM medicines"
                ),
                "medicines_with_ingredient": count(
                    "SELECT COUNT(*) FROM medicines "
                    "WHERE active_ingredient_id IS NOT NULL"
                ),
                "ingredient_links_verified": count(
                    "SELECT COUNT(*) FROM medicine_ingredients "
                    "WHERE review_status = 'verified'"
                ),
                "ingredient_links_pending": count(
                    "SELECT COUNT(*) FROM medicine_ingredients "
                    "WHERE review_status = 'pending_review'"
                ),
                "interaction_records": count(
                    "SELECT COUNT(*) FROM drug_interactions"
                ),
            })

            has_notes = connection.execute(text(
                "SELECT name FROM sqlite_master "
                "WHERE type = 'table' "
                "AND name = 'ingredient_interaction_notes'"
            )).fetchone()

            database["interaction_notes"] = (
                count("SELECT COUNT(*) FROM ingredient_interaction_notes")
                if has_notes else 0
            )

            database["ok"] = True

    except Exception as exc:
        database["ok"] = False
        database["error"] = type(exc).__name__

    # Xác định chế độ xử lý hiện tại.
    cloud_deploy = os.getenv("CLOUD_DEPLOY", "0").strip() == "1"

    llm_mode = resolve_llm_mode()
    llm_explain = llm_explain_enabled()

    # Kiểm tra cấu hình OCR.
    ocr_ready = importlib.util.find_spec("paddleocr") is not None

    groq_configured = bool(
        os.getenv("GROQ_API_KEY", "").strip()
    )

    groq_model = os.getenv(
        "GROQ_VISION_MODEL", "qwen/qwen3.8-27b"
    )

    # Chỉ kiểm tra Ollama khi thực sự cần sử dụng.
    ollama_required = (
        llm_mode in ("fallback", "on") or llm_explain
    )

    if ollama_required:
        ollama = _check_ollama()
        ollama["required"] = True
    else:
        ollama = {
            "required": False,
            "base_url": None,
            "model": None,
            "reachable": None,
            "model_available": None,
        }

    warnings = []

    # Cảnh báo database.
    if not database["ok"]:
        warnings.append("Không thể kiểm tra đầy đủ CSDL.")

    if database["ok"] and database.get("medicines", 0) == 0:
        warnings.append(
            "Bảng medicines rỗng: chưa nạp dữ liệu thuốc."
        )

    if database["ok"] and database.get("interaction_records", 0) == 0:
        warnings.append(
            "Bảng drug_interactions rỗng: "
            "kiểm tra tương tác sẽ không có dữ liệu."
        )

    if database["ok"] and database.get("interaction_notes", 0) == 0:
        warnings.append(
            "Chưa nạp ghi chú tương tác từ tờ hướng dẫn "
            "(tầng tham khảo)."
        )

    # Chỉ cảnh báo thiếu PaddleOCR khi chế độ hiện tại cần nó.
    if llm_mode != "groq" and not ocr_ready:
        warnings.append(
            "Chưa cài PaddleOCR: chức năng OCR local không hoạt động."
        )

    # Kiểm tra cấu hình Groq mà không gọi API, không tốn token.
    if llm_mode == "groq" and not groq_configured:
        warnings.append("Chưa cấu hình GROQ_API_KEY.")

    # Cảnh báo Ollama khi cần sử dụng.
    if ollama_required:
        if not ollama["reachable"]:
            warnings.append(
                "Không kết nối được Ollama: "
                "các bước dùng Ollama sẽ bị bỏ qua."
            )
        elif not ollama["model_available"]:
            warnings.append(
                f"Ollama chưa có model {ollama['model']}."
            )

    # Trạng thái sẵn sàng của backend và database.
    ready = bool(
        database["ok"] and database.get("medicines", 0) > 0
    )

    return JSONResponse(
        status_code=200 if ready else 503,
        content={
            "ready": ready,
            "version": app.version,
            "database": database,
            "ocr": {
                "provider": (
                    "groq" if llm_mode == "groq" else "paddleocr"
                ),
                "paddleocr_installed": ocr_ready,
                "groq_configured": groq_configured,
                "groq_model": groq_model,
            },
            "ollama": ollama,
            "processing": {
                "llm_mode": llm_mode,
                "llm_explain": llm_explain,
                "cloud_deploy": cloud_deploy,
            },
            "warnings": warnings,
        },
    )
