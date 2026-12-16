"""Run with backend Python environment; only touches a new temporary SQLite DB.
Usage from backend: python <path>/inspect_schema.py --backend .
"""
import argparse, os, sys, tempfile, sqlite3
from pathlib import Path

p=argparse.ArgumentParser()
p.add_argument("--backend",type=Path,required=True)
args=p.parse_args()
sys.path.insert(0,str(args.backend.resolve()))
with tempfile.TemporaryDirectory(prefix="thamthuoc_schema_demo_") as tmp:
    db=Path(tmp)/"synthetic.sqlite"
    os.environ["DATABASE_URL"]="sqlite:///"+db.as_posix()
    os.environ["SQLITE_DB_PATH"]=str(db)
    from database.database import Base, engine
    import database.models
    from database.migrations import run_migrations
    Base.metadata.create_all(engine)
    print("Scope: ORM schema + run_migrations; temporary database, not the production catalog.")
    print("Migration summary:",run_migrations(db))
    engine.dispose()
    conn=sqlite3.connect(db)
    conn.execute("INSERT INTO profiles (id, name, owner_id) VALUES (1,'Demo A','synthetic-owner')")
    conn.execute("INSERT INTO image_processing_histories (id, owner_id, profile_id, operation_type, status, created_at) VALUES (1,'synthetic-owner',1,'prescription_manual','success','2026-12-16')")
    conn.commit()
    for table in ("active_ingredients","medicines","medicine_ingredients","profiles","search_histories","image_processing_histories"):
        print("\nTABLE",table)
        print("COLUMNS",conn.execute(f"PRAGMA table_info({table})").fetchall())
        print("FK",conn.execute(f"PRAGMA foreign_key_list({table})").fetchall())
        print("INDEX",conn.execute(f"PRAGMA index_list({table})").fetchall())
    sql="SELECT id FROM image_processing_histories WHERE owner_id = ? AND operation_type IN (?, ?) ORDER BY created_at DESC LIMIT ? OFFSET ?"
    params=("synthetic-owner","prescription_manual","prescription_ocr",20,0)
    print("\nEXPLAIN QUERY PLAN (projection simplified from GET /api/v1/history)")
    print(sql)
    for row in conn.execute("EXPLAIN QUERY PLAN "+sql,params): print(row[3])
    print("Returned IDs:",conn.execute(sql,params).fetchall())
    print("Integrity:",conn.execute("PRAGMA integrity_check").fetchone()[0])
    print("Foreign keys enabled in sqlite3 connection:",conn.execute("PRAGMA foreign_keys").fetchone()[0])
    print("Note: no execution-time claim; schema from synthetic ORM DB, no raw catalog-only tables.")
    conn.close()
