"""OCR/LLM modes for prescription processing.

  off       PaddleOCR + deterministic rules only.
  fallback  PaddleOCR first; use Ollama on weak text, then Groq Vision when
            PaddleOCR confidence is low or no medicine was extracted.
  on        legacy Ollama text correction/extraction.
  groq      Groq Vision reads the original image directly; deterministic
            parser and medicine database validation process its transcription.

  CLOUD_DEPLOY=1 forces Groq Vision and disables Ollama explanations.
"""
from __future__ import annotations

import os

VALID_MODES = ("off", "fallback", "on", "groq")


def resolve_llm_mode(value: str | None = None) -> str:
    if os.getenv("CLOUD_DEPLOY", "0").strip() == "1":
        return "groq"

    mode = (value or os.getenv("LLM_MODE", "off")).strip().lower()
    return mode if mode in VALID_MODES else "off"


def llm_explain_enabled(value: bool | None = None) -> bool:
    if os.getenv("CLOUD_DEPLOY", "0").strip() == "1":
        return False

    if value is not None:
        return bool(value)

    return os.getenv("LLM_EXPLAIN", "0").strip() == "1"