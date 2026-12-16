"""Package-only recognition; do not reuse prescription name correction."""
import os
import importlib.util
import io
import re
import unicodedata

from services.local_ocr_service import extract_text_from_bytes
from services.groq_vision_service import transcribe_prescription_image
from services.prescription_parser import get_drug_index
from services.line_parser import identify_package_traditional, _PACKAGE_GENERIC

_GENERIC = _PACKAGE_GENERIC | set('men tieu hoa nhiet doc dieu tri giam dau bo sung ho tro biet duoc export india unknown khong ro'.split())


def fold(value):
    return ''.join(c for c in unicodedata.normalize('NFKD', value.lower().replace('đ','d')) if not unicodedata.combining(c))


def valid_name(value):
    words = re.findall(r'[a-z0-9]+', fold(value or ''))
    return bool(words and any(len(w) >= 4 and w not in _GENERIC and not w.isdigit() for w in words))


def result_for(name, text, engine):
    # Extract visible strength/form only; never infer an ingredient from a brand.
    result = identify_package_traditional(text, None)
    result.update(prescription_name=name, full_name=name, brand_name=name, active_ingredient=None,
                  candidates=[], manufacturer_hint=None, name_source='ocr_unverified' if name else None,
                  needs_review=True, engine=engine, warnings=[] if name else ['Không xác định được tên sản phẩm; hãy nhập tên trên bao bì.'])
    return result


def parse_vision_text(text):
    fields = {}
    raw = []
    in_raw = False
    for line in text.splitlines():
        if in_raw:
            raw.append(line)
            continue
        if line.strip().startswith('VAN_BAN_GOC:'):
            in_raw = True
            raw.append(line.split(':', 1)[1])
            continue
        match = re.match(r'^\s*([A-Z_]+):\s*(.*)$', line)
        if match:
            key, value = match.groups()
            value = value.strip()
            fields[key] = value if value and fold(value) not in ('unknown', 'khong ro', '[khong ro]', 'null', 'n/a') and '[khong ro]' not in fold(value) else None
        else:
            raw.append(line)
    name = fields.get('TEN_SAN_PHAM')
    ingredient = fields.get('HOAT_CHAT')
    # Remove a separately labelled ingredient suffix, never a generic substring.
    brand = fields.get('TEN_THUONG_MAI')
    if name and ingredient and brand and fold(name) != fold(brand):
        suffix = re.search(r"[\s,;:–-]+" + re.escape(ingredient) + r"\s*$", name, re.I)
        if suffix and fold(name[:suffix.start()]).startswith(fold(brand)):
            name = name[:suffix.start()].strip()
    form = fields.get('DANG_BAO_CHE')
    forms = {'chewable tablets':'Viên nhai', 'film-coated tablets':'Viên nén bao phim', 'film coated tablets':'Viên nén bao phim', 'tablets':'Viên nén', 'capsules':'Viên nang', 'hard capsules':'Viên nang cứng', 'soft capsules':'Viên nang mềm'}
    normalized_form = forms.get(fold(form or ''), form)
    packaging = fields.get('QUY_CACH')
    if packaging:
        for en, vi in forms.items():
            packaging = re.sub(r'\b'+re.escape(en)+r'\b', vi.lower(), packaging, flags=re.I)
    result = result_for(name if valid_name(name) else None, '\n'.join(raw), 'groq-vision+drug-db')
    result.update(full_name=result['prescription_name'], brand_name=fields.get('TEN_THUONG_MAI') if result['prescription_name'] else None,
                  strength=fields.get('HAM_LUONG'), strength_raw=fields.get('HAM_LUONG'),
                  dosage_form=normalized_form, dosage_form_raw=form, packaging=packaging, packaging_raw=fields.get('QUY_CACH'), full_name_raw=fields.get('TEN_SAN_PHAM'),
                  registration_number=fields.get('SO_DANG_KY'), manufacturer_hint=fields.get('NHA_SAN_XUAT'),
                  active_ingredient_raw=fields.get('HOAT_CHAT'), raw_ocr_text='\n'.join(raw))
    return result


def vision(image):
    text, metadata = transcribe_prescription_image(image, document_type='medicine_package')
    result = parse_vision_text(text)
    result['vision_metadata'] = metadata
    return result


def local(image):
    from PIL import Image, ImageOps
    index = get_drug_index()
    texts = []
    for angle in (0, 90, 270):
        data = image
        if angle:
            with Image.open(io.BytesIO(image)) as source:
                out = io.BytesIO()
                ImageOps.exif_transpose(source).convert('RGB').rotate(angle, expand=True).save(out, format='PNG')
                data = out.getvalue()
        try:
            text = extract_text_from_bytes(data)
        except Exception:
            continue
        texts.append(text)
        candidate = identify_package_traditional(text, index)
        name = candidate.get('prescription_name')
        key = fold(name or '').strip()
        # Only exact catalog names, not fuzzy matches or generic fragments.
        if valid_name(name) and index is not None and (key in getattr(index,'brand_exact',{}) or key in getattr(index,'active_exact',{})):
            return result_for(name, text, 'paddleocr+rules')
    return result_for(None, '\n'.join(texts), 'paddleocr+rules')


def recognize_package(image, mode):
    if mode == "groq":
        if os.getenv("CLOUD_DEPLOY", "0") == "1":
            return vision(image)

        if importlib.util.find_spec("paddleocr") is None:
            return vision(image)

        try:
            result = vision(image)
            if result["prescription_name"]:
                return result
        except Exception:
            pass

        return local(image)

    result = local(image)

    if not result["prescription_name"] and mode in ("fallback", "on"):
        try:
            return vision(image)
        except Exception:
            pass

    return result