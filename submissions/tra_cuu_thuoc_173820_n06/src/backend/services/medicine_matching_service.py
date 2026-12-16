from decimal import Decimal
import os
import re
import threading
import time
import unicodedata

from sqlalchemy import text

try:
    from .ingredient_names import skeleton, alias_key, explicit_aliases
    from .medicine_postprocess import _OCR_CONFUSABLE, max_name_distance, ocr_distance, clean_medicine_names
    from .suggest_service import suggest
except ImportError:  # chạy trực tiếp ngoài package
    from ingredient_names import skeleton, alias_key, explicit_aliases
    from medicine_postprocess import _OCR_CONFUSABLE, max_name_distance, ocr_distance, clean_medicine_names
    from suggest_service import suggest


def normalize(value):
    if not value:
        return ""

    value = str(value).strip().lower()
    value = unicodedata.normalize("NFKD", value)
    value = "".join(
        char for char in value
        if not unicodedata.combining(char)
    )
    value = value.replace("đ", "d")
    value = re.sub(r"[^a-z0-9]+", " ", value)

    return re.sub(r"\s+", " ", value).strip()


def normalize_strength(value):
    """Chuẩn hóa khoảng trắng trong hàm lượng."""
    value = str(value or "").casefold().replace("μ", "u").replace("µ", "u")
    value = re.sub(r"(?<=\d),\s*(?=\d)", ".", value)
    value = re.sub(r"(?<=\d)\s+(?=\d{3}\b)", "", value)
    value = re.sub(r"\bui\b", "iu", value)
    value = re.sub(r"\s+", "", value)
    # Only convert simple mass doses; never rewrite ratios or combinations.
    m = re.fullmatch(r"(\d+(?:\.\d+)?)(mcg|ug|mg|g)", value)
    if m:
        factor = {"mcg": Decimal("0.001"), "ug": Decimal("0.001"), "mg": Decimal(1), "g": Decimal(1000)}[m[2]]
        return format((Decimal(m[1]) * factor).normalize(), "f") + "mg"
    return value


def _contains_name(name, text_value):
    name = normalize(name)
    text_value = normalize(text_value)

    if not name or not text_value:
        return False

    return (
        name == text_value
        or f" {name} " in f" {text_value} "
    )


def _ingredient_list(value):
    """Chuyển hoạt chất đầu vào thành danh sách tên."""
    if not value:
        return []

    if isinstance(value, (list, tuple, set)):
        values = value
    else:
        values = re.split(r"[+;]", str(value))

    result = []
    seen = set()

    for item in values:
        if isinstance(item, dict):
            item = (
                item.get("name")
                or item.get("active_ingredient")
                or item.get("ingredient")
            )

        name = str(item or "").strip()
        normalized = normalize(name)

        if normalized and normalized not in seen:
            result.append(name)
            seen.add(normalized)

    return result


_UNIT_TOKENS = {"mg", "g", "mcg", "ml", "iu", "ui"}


def _name_base(value):
    """Phần tên thuốc trước hàm lượng: 'Mericine 500mg film' -> 'mericine'."""
    normalized = normalize(value)
    # Strip explicit descriptive suffixes, not arbitrary brand words.
    normalized = re.split(r"\b(?:dang bao che|dang vien|dang bot|dang dung dich|thuoc dieu tri|ho tro dieu tri|tablets?|capsules?)\b", normalized, maxsplit=1)[0].strip() or normalized
    words = []

    for word in normalized.split():
        # Giữ mã/tên có chữ số như B5, M30, D3; chỉ dừng ở token hàm lượng
        # hoặc số lượng thuần để không cắt cụt tên thuốc/nhóm vitamin.
        if re.fullmatch(r"\d+(?:[.,]\d+)?(?:mg|mcg|g|ml|iu|ui|%)?", word) or word in _UNIT_TOKENS:
            break
        words.append(word)

    return " ".join(words) or normalized


def _search_names(medicine):
    # Preserve original OCR; extract independent search keys only.
    result = []
    for value in [medicine.get("brand_name"), medicine.get("prescription_name"), *(medicine.get("name_alternatives") or [])]:
        if not isinstance(value, str):
            continue
        for part in [value, re.split(r"\(", value, 1)[0], *re.findall(r"\(([^()]*)\)", value)]:
            base = _name_base(part)
            if base and len(base) >= 3 and len(base.split()) <= 8:
                result.append(base)
    return list(dict.fromkeys(result))


def _fuzzy_name_distance(query_base, db_base):
    """Khoảng cách chính tả (có tính nhầm lẫn OCR) hoặc None nếu không đủ gần."""
    if not query_base or not db_base:
        return None

    limit = max_name_distance(len(query_base))

    if limit <= 0:
        return None

    candidate = " ".join(db_base.split()[: len(query_base.split())])

    if abs(len(candidate) - len(query_base)) > limit:
        return None

    distance = ocr_distance(query_base, candidate, cap=limit)

    return distance if distance <= limit else None


def _confusable_first():
    mapping = {}

    for pair in _OCR_CONFUSABLE:
        a, b = tuple(pair) if len(pair) == 2 else (None, None)

        if a is not None:
            mapping.setdefault(a, set()).add(b)
            mapping.setdefault(b, set()).add(a)

    return mapping


_CONFUSABLE_FIRST = _confusable_first()


def _prefix_index(catalog, k):
    """Chỉ mục theo k từ đầu của tên gốc sản phẩm: (khóa -> sản phẩm, độ dài -> các khóa). Dựng lười, dùng lại."""
    cached = catalog["prefix_indexes"].get(k)

    if cached is None:
        by_prefix = {}

        for entry in catalog["entries"]:
            words = entry["base"].split()
            key = " ".join(words[:k]) if len(words) >= k else entry["base"]

            if key:
                by_prefix.setdefault(key, []).append(entry)

        by_length = {}

        for key in by_prefix:
            by_length.setdefault((len(key), key[:1]), []).append(key)

        cached = (by_prefix, by_length)
        catalog["prefix_indexes"][k] = cached

    return cached


def _fuzzy_entries(catalog, query_base):
    """{id(sản phẩm): (sản phẩm, khoảng cách)} cho các sản phẩm có tên gần giống (cùng ngưỡng như _fuzzy_name_distance)."""
    limit = max_name_distance(len(query_base))

    if not query_base or limit <= 0:
        return {}

    by_prefix, by_length = _prefix_index(catalog, len(query_base.split()))
    found = {}
    span = int(limit)

    # Lỗi chính tả/OCR hiếm khi rơi vào chữ cái đầu; chỉ cho phép nhầm kiểu OCR (c/e, l/1...).
    first_chars = {query_base[0]} | _CONFUSABLE_FIRST.get(query_base[0], set())

    for length in range(len(query_base) - span, len(query_base) + span + 1):
        for first in first_chars:
            for key in by_length.get((length, first), ()):
                distance = ocr_distance(query_base, key, cap=limit)

                if distance <= limit:
                    for entry in by_prefix[key]:
                        previous = found.get(id(entry))

                        if previous is None or distance < previous[1]:
                            found[id(entry)] = (entry, distance)

    return found


def _unused_fuzzy_loop(by_length, query_base, limit, by_prefix, found, span):
    for length in range(len(query_base) - span, len(query_base) + span + 1):
        for key in by_length.get(length, ()):
            distance = ocr_distance(query_base, key, cap=limit)

            if distance <= limit:
                for entry in by_prefix[key]:
                    previous = found.get(id(entry))

                    if previous is None or distance < previous[1]:
                        found[id(entry)] = (entry, distance)

    return found


def _prefix_group(catalog, base):
    """Sản phẩm có tên gốc đúng bằng `base` hoặc bắt đầu bằng `base` + khoảng trắng."""
    if catalog["first_token_index"] is None:
        index = {}

        for entry in catalog["entries"]:
            if entry["base"]:
                index.setdefault(entry["base"].split()[0], []).append(entry)

        catalog["first_token_index"] = index

    first = base.split()[0] if base else ""

    return [
        e for e in catalog["first_token_index"].get(first, ())
        if e["base"] == base or e["base"].startswith(base + " ")
    ]


def _resolve_ingredient(normalized_name, known_ingredients, skeleton_index=None):
    """Đưa tên hoạt chất về tên có trong CSDL: cách viết khác (phiên âm INN) hoặc sai chính tả nhẹ."""
    if normalized_name in known_ingredients:
        return normalized_name, None

    aliases = [k for k in known_ingredients if k in explicit_aliases(normalized_name)]
    if aliases:
        key = sorted(aliases)[0]
        return key, f"Tên đồng nghĩa: {normalized_name} → {known_ingredients[key]}"

    if skeleton_index:
        keys = skeleton_index.get(skeleton(normalized_name))

        if keys and len(keys) == 1:
            key = sorted(keys)[0]
            return key, (
                f"Tên '{normalized_name}' là cách viết khác của hoạt chất "
                f"'{known_ingredients[key]}'."
            )

    limit = max_name_distance(len(normalized_name))

    if limit <= 0:
        return normalized_name, None

    scored = []

    for key in known_ingredients:
        if abs(len(key) - len(normalized_name)) > limit:
            continue

        distance = ocr_distance(normalized_name, key, cap=limit)

        if distance <= limit:
            scored.append((distance, key))

    scored.sort()

    if scored and (len(scored) == 1 or scored[1][0] > scored[0][0]):
        key = scored[0][1]
        return key, (
            f"Hoạt chất '{normalized_name}' trên đơn gần giống "
            f"'{known_ingredients[key]}' trong CSDL (sai khác chính tả); cần xác nhận."
        )

    return normalized_name, None


_CATALOG_CACHE = {"signature": None, "loaded_at": 0.0, "catalog": None}
_CATALOG_LOCK = threading.Lock()


def _catalog_signature(db):
    """Chữ ký rẻ của dữ liệu danh mục: đổi khi thêm/sửa thuốc, hoạt chất hoặc duyệt liên kết."""
    row = db.execute(text("""
        SELECT
            (SELECT COUNT(*) FROM medicines),
            (SELECT COALESCE(MAX(id), 0) FROM medicines),
            (SELECT COUNT(*) FROM medicines WHERE active_ingredient_id IS NOT NULL),
            (SELECT COUNT(*) FROM medicine_ingredients),
            (SELECT COUNT(*) FROM medicine_ingredients WHERE review_status = 'verified'),
            (SELECT COUNT(*) FROM active_ingredients)
    """)).fetchone()
    # Cache không được dùng chung giữa hai Session/Engine khác nhau chỉ vì
    # các bảng tình cờ có cùng số dòng (điều này gây gợi ý/hoạt chất sai trong test,
    # multi-tenant và khi đổi kết nối DB).
    return (id(db.get_bind()), *tuple(row))


def load_catalog(db, use_cache=True):
    """Danh mục thuốc/hoạt chất đã tiền xử lý (đọc MỘT lần, dùng lại cho cả đơn và các lần quét sau).

    Bộ nhớ đệm tự làm mới khi dữ liệu đổi (chữ ký) hoặc quá CATALOG_CACHE_TTL giây (mặc định 300);
    đặt CATALOG_CACHE_TTL=0 để tắt.
    """
    ttl = float(os.getenv("CATALOG_CACHE_TTL", "300") or 0)

    if not use_cache or ttl <= 0:
        return _build_catalog(db)

    try:
        signature = _catalog_signature(db)
    except Exception:  # noqa: BLE001 - không lấy được chữ ký thì đọc trực tiếp
        return _build_catalog(db)

    with _CATALOG_LOCK:
        cached = _CATALOG_CACHE
        fresh = (
            cached["catalog"] is not None
            and cached["signature"] == signature
            and time.monotonic() - cached["loaded_at"] < ttl
        )

        if not fresh:
            cached.update(
                catalog=_build_catalog(db),
                signature=signature,
                loaded_at=time.monotonic(),
            )

        return cached["catalog"]


def _build_catalog(db):
    medicine_rows = db.execute(text("""
        SELECT
            m.id,
            m.name,
            m.sdk_code,
            m.strength,
            m.dosage_form,
            m.manufacturer,
            m.indication,
            m.contraindication,
            m.side_effect,
            m.warning,
            m.active_ingredient_id,
            a.name AS active_ingredient
        FROM medicines AS m
        LEFT JOIN active_ingredients AS a
            ON a.id = m.active_ingredient_id
    """)).mappings().all()

    # Hoạt chất từ khóa ngoại cũ và liên kết mới đã xác minh.
    ingredient_rows = db.execute(text("""
        SELECT
            m.id AS medicine_id,
            a.id AS ingredient_id,
            a.name AS ingredient_name
        FROM medicines AS m
        JOIN active_ingredients AS a
            ON a.id = m.active_ingredient_id

        UNION

        SELECT
            mi.medicine_id,
            a.id AS ingredient_id,
            a.name AS ingredient_name
        FROM medicine_ingredients AS mi
        JOIN active_ingredients AS a
            ON a.id = mi.active_ingredient_id
        WHERE mi.review_status = 'verified'
    """)).mappings().all()

    ingredients_by_medicine = {}

    for row in ingredient_rows:
        ingredients_by_medicine.setdefault(
            row["medicine_id"], {}
        )[row["ingredient_id"]] = row["ingredient_name"]

    # Liên kết nhập từ dữ liệu crawl nhưng CHƯA duyệt: chỉ dùng để gợi ý hoạt chất ở mức
    # "provisional", không bao giờ dùng như đã xác minh.
    provisional_by_medicine = {}

    for row in db.execute(text("""
        SELECT mi.medicine_id AS medicine_id, a.id AS ingredient_id, a.name AS ingredient_name
        FROM medicine_ingredients AS mi
        JOIN active_ingredients AS a ON a.id = mi.active_ingredient_id
        WHERE mi.review_status = 'pending_review'
    """)).mappings().all():
        provisional_by_medicine.setdefault(
            row["medicine_id"], {}
        )[row["ingredient_id"]] = row["ingredient_name"]

    known_ingredients = {}

    for row in db.execute(
        text("SELECT name FROM active_ingredients")
    ).mappings().all():
        key = normalize(row["name"])

        if key:
            known_ingredients.setdefault(key, row["name"])

    skeleton_index = {}
    skeleton_display = {}

    for key, display in known_ingredients.items():
        sk = skeleton(display)
        skeleton_index.setdefault(sk, set()).add(key)
        skeleton_display.setdefault(sk, display)

    entries = []

    for row in medicine_rows:
        medicine = dict(row)
        name = medicine.get("name") or ""
        entries.append({
            "ingredient_aliases": frozenset(alias_key(n) for n in ingredients_by_medicine.get(medicine["id"], {}).values()),
            "ingredient_skeletons": frozenset(
                skeleton(n) for n in ingredients_by_medicine.get(medicine["id"], {}).values()
            ),
            "medicine": medicine,
            "norm_name": normalize(name),
            "padded": f" {normalize(name)} ",
            "base": _name_base(name),
            "norm_strength": normalize_strength(
                medicine.get("strength") or ""
            ),
            "norm_form": normalize(medicine.get("dosage_form") or ""),
        })

    return {
        "entries": entries,
        "ingredients_by_medicine": ingredients_by_medicine,
        "provisional_by_medicine": provisional_by_medicine,
        "known_ingredients": known_ingredients,
        "skeleton_index": skeleton_index,
        "skeleton_display": skeleton_display,
        "prefix_indexes": {},
        "first_token_index": None,
    }


_SLIM_KEYS = (
    "id", "name", "sdk_code", "strength", "dosage_form", "manufacturer",
    "active_ingredient_id", "active_ingredient", "active_ingredients",
)


def _slim_medicine(medicine):
    """Chỉ giữ trường nhận diện; bỏ chỉ định/tác dụng phụ dài khỏi danh sách ứng viên."""
    return {key: medicine.get(key) for key in _SLIM_KEYS}


def _match_core(db, prescription_medicine, catalog=None, trust_unique_name=False):
    """
    Đối chiếu thuốc theo tên, hoạt chất, hàm lượng và dạng bào chế.

    Tên thuốc cho phép sai khác chính tả nhỏ (ví dụ OCR đọc "Mericin" thay vì "Mericine"):
    khớp gần đúng chỉ được tự xác nhận khi hoạt chất (đủ tập) VÀ hàm lượng cũng khớp
    và chỉ có một ứng viên tốt nhất; ngược lại trả needs_review kèm danh sách ứng viên.

    `trust_unique_name=True` (chỉ dùng cho ảnh bao bì): nếu CSDL chỉ có đúng MỘT ứng viên, tên khớp chính xác/chứa
    tên in trên hộp, hàm lượng khớp và (nếu hộp có ghi) dạng bào chế khớp, thì xác nhận `matched` dù CSDL chưa có
    hoạt chất đã duyệt để đối chiếu; kết quả kèm `match_notes` nói rõ hoạt chất chưa được kiểm chứng.

    Các liên kết trong medicine_ingredients chỉ được sử dụng khi review_status = 'verified'.
    Không tự động xác nhận thuốc phối hợp nếu chưa khớp đủ các hoạt chất đơn thuốc nêu.
    """
    catalog = catalog or load_catalog(db)
    ingredients_by_medicine = catalog["ingredients_by_medicine"]
    known_ingredients = catalog["known_ingredients"]

    notes = []

    prescription_name = prescription_medicine.get("prescription_name")
    brand_name = prescription_medicine.get("brand_name")

    wanted_ingredient_set = set()
    query_bases = _search_names(prescription_medicine)
    unknown_ingredient = False

    declared_names = _ingredient_list(prescription_medicine.get("active_ingredient"))
    # Split comma-separated lists only if every component is a known ingredient.
    expanded = []
    for name in declared_names:
        parts = [part.strip() for part in name.split(",")]
        if len(parts) > 1 and all(normalize(part) in known_ingredients for part in parts):
            expanded.extend(parts)
        else:
            expanded.append(name)
    for name in expanded:
        resolved, note = _resolve_ingredient(
            normalize(name), known_ingredients, catalog["skeleton_index"]
        )
        if resolved not in known_ingredients or (note and "gần giống" in note):
            # OCR often copies a brand into the ingredient field. Never treat it as verified.
            if normalize(name) not in query_bases:
                unknown_ingredient = True
            continue
        wanted_ingredient_set.add(resolved)

        if note:
            notes.append(note)

    # So sánh hoạt chất theo "khóa phiên âm": Carbamazepin ~ Carbamazepine, Omeprazol ~ Omeprazole.
    # Generic names printed on the prescription are identity evidence even without a separate ingredient field.
    for base in query_bases:
        if not prescription_medicine.get("active_ingredient") and (base in known_ingredients or explicit_aliases(base)):
            wanted_ingredient_set.add(base)
    wanted_skeletons = {skeleton(name) for name in wanted_ingredient_set}
    wanted_aliases = {alias_key(name) for name in wanted_ingredient_set}

    strength = prescription_medicine.get("strength")
    dosage_form = prescription_medicine.get("dosage_form")

    name_to_match = brand_name or prescription_name

    # Mọi tên in trên đơn đều là bằng chứng: biệt dược, tên chính, tên khác trong ngoặc.
    names_to_match = []

    for candidate in (
        [brand_name, prescription_name]
        + list(prescription_medicine.get("name_alternatives") or [])
    ):
        if candidate and candidate not in names_to_match:
            names_to_match.append(candidate)

    query_bases = _search_names(prescription_medicine)
    names_normalized = list(dict.fromkeys([normalize(n) for n in names_to_match] + query_bases))
    names_padded = [f" {n} " for n in names_normalized if n]
    fuzzy_map = {}
    # Each alias gets its own search, even if another alias has exact hits.
    for base in query_bases:
        for key, (_entry, distance) in _fuzzy_entries(catalog, base).items():
            if key not in fuzzy_map or distance < fuzzy_map[key]:
                fuzzy_map[key] = distance
    wanted_strength = normalize_strength(strength)
    wanted_form = normalize(dosage_form)

    # Generic aliases in parentheses must not compete with a printed brand.
    primary_bases = _search_names({"brand_name": brand_name, "prescription_name": prescription_name})
    brand_bases = [b for b in primary_bases if b not in known_ingredients and not explicit_aliases(b)]
    identity_bases = brand_bases or primary_bases or query_bases
    candidates = []

    for entry in catalog["entries"]:
        if not (entry["base"] in query_bases or entry["norm_name"] in names_normalized or id(entry) in fuzzy_map or any(p in entry["padded"] for p in names_padded) or (wanted_skeletons and wanted_skeletons.issubset(entry["ingredient_skeletons"])) or (wanted_aliases and wanted_aliases.issubset(entry.get("ingredient_aliases", ()))) or (explicit_aliases(entry["base"]) and any(alias_key(b) == alias_key(entry["base"]) for b in query_bases))):
            continue
        medicine = dict(entry["medicine"])
        ingredient_map = ingredients_by_medicine.get(medicine["id"], {})
        ingredient_names = list(ingredient_map.values())
        db_ingredient_set = entry["ingredient_skeletons"]

        # Giữ trường cũ để không làm hỏng frontend đang sử dụng.
        medicine["active_ingredients"] = ingredient_names

        db_name = medicine.get("name") or ""
        db_strength = medicine.get("strength") or ""
        invalid_strength = len(db_strength) > 100
        if invalid_strength:
            medicine["strength"] = None
            db_strength = ""

        name_exact = entry["norm_name"] in names_normalized
        alias_match = bool(explicit_aliases(entry["base"]) and any(alias_key(b) == alias_key(entry["base"]) for b in query_bases))
        base_exact = bool(entry["base"] in query_bases or alias_match)
        name_contained = any(p in entry["padded"] for p in names_padded)

        name_distance = None

        if names_to_match and not (name_exact or base_exact or name_contained):
            name_distance = fuzzy_map.get(id(entry))

        name_fuzzy = name_distance is not None

        # Khớp hoạt chất chỉ khi tất cả hoạt chất đầu vào đều có.
        ingredient_match = bool(
            wanted_skeletons
            and (wanted_skeletons.issubset(db_ingredient_set) or wanted_aliases.issubset({alias_key(n) for n in ingredient_names}))
        )

        # Với thuốc phối hợp, yêu cầu tập hoạt chất bằng nhau
        # để tránh kết luận khớp hoàn toàn khi thiếu/thừa hoạt chất.
        ingredient_set_exact = bool(
            wanted_skeletons
            and (wanted_skeletons == db_ingredient_set or wanted_aliases == {alias_key(n) for n in ingredient_names})
        )

        # Explicitly documented total-strength convention, never sum arbitrary combinations.
        total_equivalent = (
            entry["base"] == "daflon" and "daflon" in query_bases
            and wanted_strength == "500mg"
            and {normalize_strength(x) for x in db_strength.split(";")} == {"450mg", "50mg"}
            and {normalize(x) for x in ingredient_names} == {"diosmin", "hesperidin"}
        )
        strength_match = bool(wanted_strength and (wanted_strength == entry["norm_strength"] or total_equivalent))
        form_match = bool(
            wanted_form
            and (wanted_form == entry["norm_form"] or
                 (wanted_form == "vien nen" and entry["norm_form"] == "vien nen bao phim"))
        )

        # Nếu dữ liệu hai bên có thông tin mâu thuẫn thì loại.
        if (
            wanted_skeletons
            and db_ingredient_set
            and not ingredient_match
        ):
            if not (name_exact or base_exact or name_contained or name_fuzzy):
                continue
            # Retain exact-name conflicts as review-only candidates.

        if (
            wanted_strength
            and db_strength
            and not strength_match
        ):
            if not (name_exact or base_exact or name_fuzzy or name_contained):
                continue

        score = 0
        reasons = []

        if name_exact or base_exact:
            score += 85 if name_exact else 75
            reasons.append("Khớp chính xác tên thuốc")
        elif name_contained:
            score += 40
            reasons.append("Khớp một phần tên thuốc")
        elif name_fuzzy:
            score += 65 if name_distance <= 1 else 45
            reasons.append(
                "Tên gần giống (sai khác chính tả/OCR): "
                f"'{name_to_match}' ~ '{db_name}'"
            )

        if wanted_strength and db_strength and not strength_match:
            score -= 35
            reasons.append("Hàm lượng khác hoặc chưa chuẩn hóa; cần kiểm tra")

        ingredient_conflict = bool(wanted_skeletons and db_ingredient_set and not ingredient_set_exact)
        if ingredient_conflict:
            score -= 40
            reasons.append("Hoạt chất không khớp đầy đủ; cần xác nhận")
        if invalid_strength:
            reasons.append("Hàm lượng trong CSDL không hợp lệ")
        if ingredient_match:
            score += 25
            reasons.append("Khớp các hoạt chất được cung cấp")

        if strength_match:
            score += 25
            reasons.append("Khớp hàm lượng")

        if form_match:
            score += 10
            reasons.append("Khớp dạng bào chế")

        # Hàm lượng/dạng bào chế chỉ củng cố ứng viên, không tự tạo ứng viên
        # (tránh "Omez 20mg" trở thành ứng viên của "Gastroprazol 20mg" chỉ vì cùng 20mg).
        has_identity_evidence = (
            name_exact or base_exact or name_contained or name_fuzzy or ingredient_match
        )

        if score > 0 and has_identity_evidence:
            candidates.append({
                "medicine": medicine,
                "score": score,
                "reasons": reasons,
                "name_exact": name_exact,
                "base_exact": base_exact,
                "name_contained": name_contained,
                "name_fuzzy": name_fuzzy,
                "name_distance": name_distance,
                "ingredient_match": ingredient_match,
                "ingredient_set_exact": ingredient_set_exact,
                "strength_match": strength_match,
                "form_match": form_match,
                "ingredient_conflict": ingredient_conflict,
                "total_equivalent": total_equivalent,
                "form_conflict": bool(wanted_form and entry["norm_form"] and not form_match),
                "direct_name": entry["base"] in identity_bases,
            })

    candidates.sort(
        key=lambda item: (
            bool(item["direct_name"] and item["strength_match"] and not item["ingredient_conflict"] and not item["form_conflict"]),
            item["direct_name"],
            item["score"],
            item["name_exact"],
            item["ingredient_match"],
            item["strength_match"],
            item["form_match"],
            -(item["name_distance"] or 0),
        ),
        reverse=True,
    )

    if not candidates:
        return {
            "prescription_medicine": prescription_medicine,
            "match_status": "not_found",
            "matched_medicine": None,
            "match_reasons": [],
            "match_notes": notes,
            "candidates": [],
        }

    best = candidates[0]

    tied = [
        candidate for candidate in candidates
        if candidate["score"] == best["score"]
    ]

    # Ảnh bao bì: nhiều sản phẩm cùng tên + hàm lượng (khác hãng) -> dùng tên hãng đọc được trên hộp để chọn.
    unique_pick = len(candidates) == 1
    hint = prescription_medicine.get("manufacturer_hint")

    if trust_unique_name and hint and not unique_pick:
        hint_padded = f" {normalize(hint)} "
        narrowed = [
            c for c in candidates
            if hint_padded in f" {normalize(c['medicine'].get('name'))} "
        ]

        if len(narrowed) == 1:
            best = narrowed[0]
            candidates = [best] + [c for c in candidates if c is not best]
            tied = [best]
            unique_pick = True
            notes.append(f"Chọn sản phẩm theo tên hãng '{hint}' đọc được trên bao bì.")

    # Chỉ tự xác nhận khi có tên (kể cả gần đúng), hàm lượng và hoạt chất phù hợp.
    # Với thuốc phối hợp, cần khớp chính xác toàn bộ tập hoạt chất.
    ingredient_confident = (
        best["ingredient_set_exact"]
        if wanted_ingredient_set
        else False
    )

    confident = (
        ingredient_confident
        and best["strength_match"]
        and (best["form_match"] or not wanted_form)
        and not best["name_fuzzy"]
        and not best["ingredient_conflict"]
        and (
            best["name_exact"]
            or best["name_contained"]
            or best["base_exact"]
        )
    )

    name_strength_confirmed = bool(
        trust_unique_name
        and not confident
        and not wanted_skeletons
        and unique_pick
        and (best["name_exact"] or best["name_contained"])
        and best["strength_match"]
        and (best["form_match"] or not wanted_form)
        # Hoạt chất mâu thuẫn với CSDL đã bị loại ở vòng lọc phía trên, nên ở đây chỉ còn trường hợp CSDL chưa có dữ liệu.
    )

    # Count distinct products with direct identity evidence, not ingredient alternatives.
    direct = [c for c in candidates if c["direct_name"]]
    exact_strength_products = [c for c in direct if c["strength_match"] and not c["ingredient_conflict"] and not c["form_conflict"]]
    exact_unique = (not unknown_ingredient and len(exact_strength_products) == 1
        and exact_strength_products[0] is best
        and (best["form_match"] or not wanted_form)
        and bool(best["medicine"].get("active_ingredients"))
        and not any(c is not best and not c["medicine"].get("strength") and not c["ingredient_conflict"] and not c["form_conflict"] for c in direct))
    primary = _name_base(brand_name or prescription_name)
    generic_only = bool(primary and (primary in known_ingredients or explicit_aliases(primary)))
    if not generic_only and (name_strength_confirmed or exact_unique):
        status = "matched"
        if name_strength_confirmed:
            notes.append(
                "Xác nhận theo tên thuốc + hàm lượng"
                + (" + dạng bào chế" if best["form_match"] else "")
                + " (chỉ một sản phẩm phù hợp trong CSDL); hoạt chất chưa được kiểm chứng trong CSDL."
            )
    else:
        status = "needs_review"

    if best["name_fuzzy"]:
        notes.append(
            f"Tên thuốc trên đơn '{name_to_match}' gần giống "
            f"'{best['medicine'].get('name')}' trong CSDL (sai khác chính tả); "
            "cần xác nhận với ảnh gốc."
        )

    return {
        "prescription_medicine": prescription_medicine,
        "match_status": status,
        "matched_medicine": (
            best["medicine"] if status == "matched" else None
        ),
        "match_reasons": best["reasons"],
        "identity_strength_verified": bool(status == "matched" and exact_unique),
        "strength_review": bool(wanted_strength and direct and not any(c["strength_match"] for c in direct)),
        "match_notes": notes,
        "product_choice_required": (
            status != "matched"
            and len({c["medicine"]["id"] for c in exact_strength_products}) > 1
        ),
        "candidates": [
            {
                "medicine": _slim_medicine(candidate["medicine"]),
                "score": candidate["score"],
                "reasons": candidate["reasons"],
                "name_fuzzy": candidate["name_fuzzy"],
                "candidate_kind": "direct_name" if candidate["direct_name"] else "similar_name" if candidate["name_fuzzy"] or candidate["name_contained"] else "same_ingredient",
            }
            for candidate in candidates[:5]
        ],
    }


def _group_ingredients(entries, wanted_strength, ingredients_by, provisional_by):
    """Hoạt chất chung của một nhóm sản phẩm cùng tên: (tập tên đã chuẩn hóa, độ tin cậy, số sản phẩm).

    Không lọc theo hàm lượng: các sản phẩm cùng tên phải có cùng hoạt chất, nên nếu chúng khác nhau
    (ví dụ dữ liệu crawl ghi nhầm "Viartril-S 1500mg" là Lidocaine) thì coi là xung đột và KHÔNG dùng.
    """
    verified, provisional = set(), set()

    for entry in entries:
        medicine_id = entry["medicine"]["id"]
        linked = frozenset(
            skeleton(n) for n in ingredients_by.get(medicine_id, {}).values()
        )

        if linked:
            verified.add(linked)

        pending = frozenset(
            skeleton(n) for n in provisional_by.get(medicine_id, {}).values()
        )

        if pending:
            provisional.add(pending)

    if len(verified) == 1 and not (provisional - verified):
        return next(iter(verified)), "verified", len(entries)
    if len(verified) + len(provisional - verified) > 1:
        return None, "conflict", len(entries)
    if len(verified) == 1:
        return next(iter(verified)), "verified", len(entries)
    if len(provisional) == 1:
        return next(iter(provisional)), "provisional", len(entries)

    return None, "none", len(entries)


def _candidate_names(prescription_medicine):
    """Các tên có thể là hoạt chất (tên chính + tên khác trong ngoặc) và tên biệt dược."""
    # Hoạt chất đã in trên đơn hoặc do người dùng nhập là bằng chứng mạnh nhất: xét trước tên thuốc.
    generic = [prescription_medicine.get("active_ingredient")]
    generic += [prescription_medicine.get("prescription_name")]
    generic += list(prescription_medicine.get("name_alternatives") or [])
    generic = [n for n in generic if n]
    brand = prescription_medicine.get("brand_name")
    return generic, brand


def resolve_ingredients(prescription_medicine, match_result, catalog):
    """Xác định HOẠT CHẤT của thuốc trên đơn, độc lập với việc chọn đúng sản phẩm/hãng.

    Kiểm tra tương tác chỉ cần hoạt chất; đơn thường chỉ ghi tên chung hoặc biệt dược, không ghi
    hãng, nên không thể (và không cần) chọn một sản phẩm duy nhất. Thứ tự tin cậy:
      1. đã ghép được sản phẩm                                   -> verified
      2. một tên trên đơn chính là một hoạt chất                 -> verified
      3. mọi sản phẩm cùng tên có chung hoạt chất                -> verified (liên kết đã duyệt) / provisional
      4. tên gần giống một hoạt chất                             -> near; nâng lên verified nếu chính đơn
         có ghi đúng tên hoạt chất đó ở chỗ khác (ví dụ "dưới dạng ... Glucosamine sulfate")
      5. tên gần giống một sản phẩm                              -> near (cần người dùng xác nhận)
    Nguồn xung đột hoặc không có dữ liệu thì trả unresolved/conflict, không đoán.
    """
    known = catalog["known_ingredients"]
    ingredients_by = catalog["ingredients_by_medicine"]
    provisional_by = catalog["provisional_by_medicine"]
    notes = []

    def done(items, status="resolved"):
        return {"status": status, "ingredients": items, "notes": notes}

    skeleton_display = catalog["skeleton_display"]
    skeleton_index = catalog["skeleton_index"]

    def named(keys, source, confidence):
        return [
            {
                "name": known.get(key) or skeleton_display.get(key, key),
                "source": source,
                "confidence": confidence,
            }
            for key in sorted(keys)
        ]

    matched = match_result.get("matched_medicine")

    if matched and matched.get("active_ingredients"):
        return done([
            {"name": n, "source": "matched_product", "confidence": "verified"}
            for n in matched["active_ingredients"]
        ])

    generic_names, brand = _candidate_names(prescription_medicine)

    # Một số đơn in hoạt chất phối hợp trong ngoặc: "Amoxicillin + Acid Clavulanic",
    # "Dextromethorphan+guaifenesin+Loratadin". Tách và chỉ xác nhận khi TẤT CẢ
    # thành phần đều ánh xạ được tới hoạt chất trong danh mục; không phân tích một
    # phần rồi bỏ sót thành phần còn lại.
    combo_parts = []
    for candidate_name in generic_names:
        if not isinstance(candidate_name, str) or not re.search(r"[+;]", candidate_name):
            continue
        parts = [
            re.sub(r"\([^)]*\)", " ", part).strip(" ()")
            for part in re.split(r"[+;]", candidate_name)
            if part.strip(" ()")
        ]
        if len(parts) >= 2 and all(len(normalize(part)) >= 3 for part in parts):
            combo_parts = parts
            break
    if combo_parts:
        resolved_combo = []
        for part in combo_parts:
            base = _name_base(part)
            key = base if base in known else None
            if key is None:
                keys = skeleton_index.get(skeleton(base))
                key = sorted(keys)[0] if keys and len(keys) == 1 else None
            if key is None:
                resolved_combo = []
                break
            resolved_combo.append(key)
        if resolved_combo and len(set(resolved_combo)) == len(resolved_combo):
            return done(named(set(resolved_combo), "printed_combination", "verified"))

    generic_bases = [b for b in (_name_base(n) for n in generic_names) if b]
    # Một số đơn ghi tên muối/dạng hóa học, trong khi danh mục lưu hoạt chất gốc
    # (ví dụ "Moxifloxacin hydrochloride" -> "Moxifloxacin"). Chỉ bỏ hậu tố khi
    # phần tên còn lại khớp chính xác với hoạt chất đã có; không áp dụng cho phối hợp.
    salt_suffixes = (
        " hydrochloride", " hydrobromide", " hcl", " sodium", " potassium",
        " sulfate", " sulphate", " fumarate", " maleate", " besylate",
        " mesylate", " succinate", " tartrate", " acetate", " phosphate", " tromethamine", " trometamol",
    )
    for base in list(generic_bases):
        for suffix in salt_suffixes:
            if base.endswith(suffix):
                root = base[:-len(suffix)].strip()
                if root in known or skeleton(root) in skeleton_index:
                    generic_bases.append(root)
                break
    generic_bases = list(dict.fromkeys(generic_bases))
    brand_base = _name_base(brand) if brand else ""

    if not generic_bases and not brand_base:
        return done([], "unresolved")

    wanted_strength = normalize_strength(prescription_medicine.get("strength"))
    entries = catalog["entries"]
    name_text = normalize(prescription_medicine.get("name_text") or "")

    if combo_parts:
        return done([], "unresolved")

    # 2. tên trên đơn chính là hoạt chất
    for base in generic_bases:
        if base in known:
            declared = _name_base(prescription_medicine.get("active_ingredient")) == base
            source = (
                ("user_entered" if prescription_medicine.get("user_verified") else "printed_ingredient")
                if declared else "name_is_ingredient"
            )
            return done(named({base}, source, "verified"))

    for base in generic_bases:
        aliases = sorted(set(explicit_aliases(base)) & known.keys())
        if aliases:
            return done(named({aliases[0]}, "explicit_alias", "verified"))

    # 2b. cách viết khác của một hoạt chất đã có (phiên âm INN: Omeprazol ~ Omeprazole, đuôi muối)
    for base in generic_bases:
        keys = skeleton_index.get(skeleton(base))

        if keys and len(keys) == 1:
            key = sorted(keys)[0]
            notes.append(f"Tên '{base}' là cách viết khác của hoạt chất '{known[key]}'.")
            return done(named({key}, "name_inn_variant", "verified"))

    # Khi đơn ghi rõ hoạt chất (kiểu "Hoạt chất (Biệt dược ...)" hoặc có tên khác trong ngoặc),
    # tên in trên đơn đáng tin hơn liên kết sản phẩm trong CSDL (có thể sai/chưa duyệt).
    explicit_generic = bool(
        prescription_medicine.get("active_ingredient")
        or prescription_medicine.get("name_alternatives")
    )

    def try_near_ingredient():
        for base in generic_bases:
            near_key, near_note = _resolve_ingredient(base, known, skeleton_index)

            if near_key in known and near_key != base:
                corroborated = bool(
                    name_text
                    and re.search(rf"(?<!\w){re.escape(near_key)}(?!\w)", name_text)
                )

                if corroborated:
                    notes.append(
                        f"Tên '{base}' gần giống hoạt chất '{known[near_key]}', và đơn cũng ghi "
                        f"đúng tên này trong cùng dòng thuốc."
                    )
                    return done(named({near_key}, "name_in_text", "verified"))

                notes.append(near_note)
                return done(named({near_key}, "name_near_ingredient", "near"))

        return None

    def try_products():
        conflict = False

        for base in ([brand_base] if brand_base else []) + generic_bases:
            group = _prefix_group(catalog, base)

            if not group:
                continue

            keys, confidence, _count = _group_ingredients(
                group, wanted_strength, ingredients_by, provisional_by
            )

            if keys:
                if confidence == "provisional":
                    notes.append(
                        "Hoạt chất lấy từ liên kết thuốc - hoạt chất nhập từ dữ liệu crawl "
                        "và chưa được duyệt."
                    )
                return done(named(keys, "product_consensus", confidence))

            conflict = conflict or confidence == "conflict"

        if conflict:
            notes.append(
                "Các sản phẩm cùng tên có hoạt chất khác nhau trong CSDL (dữ liệu có thể sai); "
                "không dùng để xác định hoạt chất."
            )

        return None

    steps = (
        (try_near_ingredient, try_products)
        if explicit_generic
        else (try_products, try_near_ingredient)
    )

    for step in steps:
        result = step()

        if result is not None:
            return result

    # 5. tên gần giống sản phẩm
    for base in ([brand_base] if brand_base else []) + generic_bases:
        fuzzy_group = [entry for entry, _d in _fuzzy_entries(catalog, base).values()]

        if not fuzzy_group:
            continue

        keys, confidence, _count = _group_ingredients(
            fuzzy_group, wanted_strength, ingredients_by, provisional_by
        )

        if keys:
            notes.append(
                f"Tên '{base}' gần giống tên sản phẩm trong CSDL (sai khác chính tả); "
                "hoạt chất lấy theo sản phẩm đó, cần xác nhận."
            )
            if confidence == "provisional":
                notes.append("Liên kết hoạt chất này chưa được duyệt.")
            return done(named(keys, "product_near_name", "near"))

    return done([], "unresolved")


def _confirmed_result(prescription_medicine, catalog):
    """Người dùng đã chọn đúng sản phẩm (confirmed_medicine_id): ghi nhận, không đoán lại."""
    wanted = prescription_medicine.get("confirmed_medicine_id")

    for entry in catalog["entries"]:
        if entry["medicine"]["id"] == wanted:
            medicine = dict(entry["medicine"])
            medicine["active_ingredients"] = list(
                catalog["ingredients_by_medicine"].get(wanted, {}).values()
            )
            return {
                "prescription_medicine": prescription_medicine,
                "match_status": "matched",
                "matched_medicine": medicine,
                "match_reasons": ["Người dùng xác nhận sản phẩm"],
                "match_notes": [],
                "product_choice_required": False,
                "user_confirmed": True,
                "candidates": [],
            }

    return None


_CONFIDENCE_RANK = {"verified": 0, "provisional": 1, "near": 2}


def _status_summary(prescription_medicine, result):
    """Trạng thái gọn cho giao diện: tách rõ OCR, tên, sản phẩm, hoạt chất và việc người dùng cần làm.

    (Trước đây `name_status: verified` cạnh `match_status: needs_review` dễ gây hiểu nhầm: tên có trong CSDL
    nhưng đơn không ghi hãng nên cần chọn sản phẩm, không phải do OCR sai.)
    """
    resolution = result.get("ingredient_resolution") or {}
    levels = [i.get("confidence") for i in resolution.get("ingredients", [])]

    if resolution.get("status") == "resolved" and levels:
        ingredient = max(levels, key=lambda lv: _CONFIDENCE_RANK.get(lv, 2))
    else:
        ingredient = resolution.get("status") or "unresolved"

    if result.get("match_status") == "skipped":
        product = "skipped"
    elif result.get("match_status") == "matched":
        product = "matched"
    elif result.get("product_choice_required"):
        product = "choose_product"
    elif result.get("candidates"):
        product = "confirm_product"
    else:
        product = "not_found"

    actions = []
    if ingredient == "verified" and product in ("choose_product", "confirm_product"):
        product = "optional_product"

    name_verified = ingredient == "verified" and (result.get("identity_strength_verified") or (bool(levels) and all(i.get("source") in ("name_is_ingredient", "explicit_alias", "name_inn_variant", "product_consensus", "printed_combination") for i in resolution.get("ingredients", [])) and not prescription_medicine.get("brand_name")))
    reasons = prescription_medicine.get("review_reasons") or []
    remaining = []
    for reason in reasons:
        normalized = normalize(reason)
        if name_verified and normalized.startswith("ten thuoc ") and ("khong khop chinh xac" in normalized or "chua co trong csdl" in normalized):
            continue
        if result.get("identity_strength_verified") and normalized.startswith("ham luong ") and "khong co trong csdl" in normalized:
            continue
        # Informational cleanup is not a request to verify a field that was discarded.
        if ingredient == "verified" and ("hoat chat do he thong de xuat khong xuat hien" in normalized or "da bo ten hoat chat ten thay the khong co bang chung" in normalized):
            continue
        if "don khong ghi dang bao che" in normalized and "nen de trong" in normalized:
            continue
        if (prescription_medicine.get("extraction_method") == "groq_rows" and name_verified
                and normalized == "doi chieu thong tin voi anh goc"):
            continue
        remaining.append(reason)
    ocr_review = bool(not prescription_medicine.get("user_verified") and prescription_medicine.get("needs_review") and (remaining or not reasons))
    if ocr_review:
        for reason in dict.fromkeys(remaining or ["Đối chiếu kết quả đọc với ảnh đơn gốc."]):
            actions.append(("check_ocr", reason))
    if not prescription_medicine.get("strength") and not prescription_medicine.get("user_verified") and not any("ham luong" in normalize(message) or "strength" in message for _, message in actions):
        actions.append(("check_strength", "Chưa rõ hàm lượng; kiểm tra đơn gốc nếu có ghi."))
    if prescription_medicine.get("name_status") in ("suggested", "unverified") and not name_verified:
        actions.append(("confirm_name", "Tên thuốc chưa khớp chính xác với CSDL; xác nhận tên đúng."))
    if result.get("strength_review"):
        actions.append(("check_strength", "Hàm lượng chưa khớp danh mục; cần kiểm tra."))
    if product == "choose_product":
        actions.append(("choose_product", "Đơn không ghi hãng sản xuất: chọn sản phẩm cụ thể trong danh sách ứng viên."))
    elif product == "confirm_product":
        actions.append(("confirm_product", "Xác nhận sản phẩm được gợi ý."))
    if ingredient in ("provisional", "near"):
        actions.append(("confirm_ingredient", "Hoạt chất được suy ra, chưa chắc chắn; xác nhận trước khi dựa vào kết quả tương tác."))
    if ingredient in ("unresolved", "conflict"):
        actions.append(("resolve_ingredient", "Chưa xác định được hoạt chất nên thuốc chưa được kiểm tra tương tác."))

    return {
        "ocr": "review" if ocr_review else "ok",
        "name": prescription_medicine.get("name_status"),
        "product": product,
        "ingredient": ingredient,
        "interaction_checked": ingredient == "verified",
        "action_required": [{"code": code, "message": message} for code, message in actions],
    }


def match_medicine(db, prescription_medicine, catalog=None, trust_unique_name=False):
    catalog = catalog or load_catalog(db)
    keys = catalog.get("ocr_exact_names")
    if keys is None:
        keys = set(catalog["known_ingredients"])
        for entry in catalog["entries"]:
            keys.update((entry["norm_name"], entry["base"]))
        catalog["ocr_exact_names"] = keys
    clean_medicine_names(prescription_medicine, lambda name: normalize(name) in keys)
    result = _match_medicine(db, prescription_medicine, catalog, trust_unique_name=trust_unique_name)
    summary = _status_summary(prescription_medicine, result)

    # Chưa xác định được hoạt chất/sản phẩm: gợi ý tên gần giống trong CSDL để người dùng chọn nhanh.
    if summary["ingredient"] in ("unresolved", "conflict") or summary["product"] == "not_found":
        name = prescription_medicine.get("brand_name") or prescription_medicine.get("prescription_name") or ""
        summary["suggestions"] = suggest(catalog, _name_base(name) or name, limit=5)

    if summary["product"] == "optional_product":
        result["product_choice_required"] = False
    result["status_summary"] = summary
    return result


def _match_medicine(db, prescription_medicine, catalog=None, trust_unique_name=False):
    catalog = catalog or load_catalog(db)

    if prescription_medicine.get("skip_product_matching"):
        result = {"prescription_medicine": prescription_medicine, "match_status": "skipped", "matched_medicine": None, "candidates": [], "match_reasons": [], "match_notes": ["Người dùng chưa chọn sản phẩm."]}
        result["ingredient_resolution"] = resolve_ingredients(prescription_medicine, result, catalog)
        return result

    if prescription_medicine.get("confirmed_medicine_id"):
        confirmed = _confirmed_result(prescription_medicine, catalog)

        if confirmed is not None:
            confirmed["ingredient_resolution"] = resolve_ingredients(
                prescription_medicine, confirmed, catalog
            )
            return confirmed

    result = _match_core(db, prescription_medicine, catalog, trust_unique_name=trust_unique_name)
    result["ingredient_resolution"] = resolve_ingredients(
        prescription_medicine, result, catalog
    )
    return result


def match_prescription_medicines(db, medicines, catalog=None, trust_unique_name=False):
    # Đọc danh mục một lần cho cả đơn thuốc (hoặc dùng lại catalog do người gọi truyền vào).
    catalog = catalog or load_catalog(db)

    return [
        match_medicine(db, medicine, catalog, trust_unique_name=trust_unique_name)
        for medicine in medicines
    ]