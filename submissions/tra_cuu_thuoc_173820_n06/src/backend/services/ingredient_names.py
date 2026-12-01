"""Chuẩn hóa tên hoạt chất dùng chung cho backfill dữ liệu và khớp thuốc lúc quét đơn.

Tên hoạt chất trên đơn tiếng Việt thường là dạng phiên âm INN ("Hydrochlorothiazid", "Amoxicilin", "Omeprazol",
"Cefalexin") trong khi CSDL có thể giữ dạng tiếng Anh ("Hydrochlorothiazide", "Amoxicillin", "Omeprazole",
"Cephalexin"). `skeleton` đưa các dạng này về cùng một khóa để nhận ra đó là CÙNG một hoạt chất.
"""
from __future__ import annotations

import re
import unicodedata
from functools import lru_cache

# Đuôi muối/hydrat thường gắn sau tên hoạt chất; chỉ bị bỏ khi đứng ở CUỐI tên và còn lại ít nhất một từ.
SALT_WORDS = {
    "hydrochloride", "dihydrochloride", "hcl", "hydrobromide", "sulfate", "sulphate", "maleate", "tartrate",
    "besylate", "besilate", "mesylate", "succinate", "fumarate", "phosphate", "acetate", "citrate", "nitrate",
    "bromide", "tosylate", "hydrate", "monohydrate", "dihydrate", "trihydrate", "sesquihydrate", "hemihydrate",
    "anhydrous", "sodium", "potassium", "calcium", "trometamol", "tromethamine", "hemifumarate",
}


@lru_cache(maxsize=131072)
def fold(value) -> str:
    text = str(value or "").replace("đ", "d").replace("Đ", "D")
    text = unicodedata.normalize("NFD", text.casefold())
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^0-9a-z]+", " ", text).strip()


@lru_cache(maxsize=131072)
def fold_without_parentheses(value) -> str:
    return fold(re.sub(r"\([^)]*\)", " ", str(value or "")))


@lru_cache(maxsize=131072)
def strip_salts(value) -> str:
    tokens = fold_without_parentheses(value).split()
    while len(tokens) > 1 and tokens[-1] in SALT_WORDS:
        tokens.pop()
    return " ".join(tokens)


@lru_cache(maxsize=131072)
def skeleton(value) -> str:
    """Khóa so sánh bỏ qua khác biệt phiên âm: ph/f, y/i, chữ đôi, đuôi 'e', muối, thứ tự từ."""
    out = []
    for token in strip_salts(value).split():
        if token in {"mecobalamin", "mecobalamine", "methylcobalamin", "methylcobalamine"}:
            token = "methylcobalamin"
        token = re.sub(r"(.)\1+", r"\1", token)
        token = token.replace("ph", "f").replace("y", "i")
        if len(token) > 3 and token.endswith("e"):
            token = token[:-1]
        out.append(token)
    return " ".join(sorted(out))


# Explicit equivalences only; never apply spelling heuristics to brand names.
_ALIAS_GROUPS = (
    ("mecobalamin", "mecobalamine", "methylcobalamin", "methylcobalamine"),
    ("paracetamol", "acetaminophen"),
    ("adrenaline", "epinephrine"),
    ("noradrenaline", "norepinephrine"),
)
_ALIAS_KEYS = {name: group[0] for group in _ALIAS_GROUPS for name in group}

def alias_key(value):
    key = fold(value)
    return _ALIAS_KEYS.get(key, key)

def explicit_aliases(value):
    key = alias_key(value)
    return next((group for group in _ALIAS_GROUPS if group[0] == key), ())
