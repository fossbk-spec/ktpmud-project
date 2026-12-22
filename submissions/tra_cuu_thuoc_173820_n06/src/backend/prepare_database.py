import gzip
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent
archive = root / "catalog.db.gz"
database = root / "sql_app.db"

if not database.exists():
    if not archive.exists():
        raise FileNotFoundError(archive)

    temp = root / "sql_app.db.tmp"

    with gzip.open(archive, "rb") as src:
        with temp.open("wb") as dst:
            shutil.copyfileobj(src, dst)

    temp.replace(database)
    print("Catalog database restored.", flush=True)
else:
    print("Existing database retained.", flush=True)
