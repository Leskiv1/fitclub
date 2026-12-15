"""Phone numbers in one canonical form, so the same number written differently is one value.

Ukrainian numbers are stored as +380XXXXXXXXX: "067 100-79-19", "0671007919", "380671007919" and
"+380671007919" are the same phone. Without this the UNIQUE constraint on clients.phone and the
search by phone would treat them as different numbers. Other international numbers keep their form.
"""

import re

SEPARATORS = re.compile(r"[\s\-()]")
PHONE_RE = re.compile(r"^\+?\d{10,15}$")
_LOCAL_UA = re.compile(r"^0\d{9}$")  # 0671234567
_NO_PLUS_UA = re.compile(r"^380\d{9}$")  # 380671234567


def canonical_phone(raw: str) -> str:
    """Strip separators and bring a Ukrainian number to +380…; raise ValueError for a non-phone."""
    phone = SEPARATORS.sub("", raw)
    if not PHONE_RE.fullmatch(phone):
        raise ValueError("телефон має містити 10–15 цифр, наприклад +380671234567")
    if _LOCAL_UA.fullmatch(phone):
        return f"+38{phone}"
    if _NO_PLUS_UA.fullmatch(phone):
        return f"+{phone}"
    return phone


def phone_search_variants(text: str) -> list[str]:
    """Part of a number as typed in a search box, plus how that part looks in the canonical form:
    "067100" also matches "+38067100…", "38067" matches "+38067…"."""
    digits = SEPARATORS.sub("", text)
    if not re.fullmatch(r"\+?\d{3,15}", digits):
        return []
    variants = {digits}
    if digits.startswith("0"):
        variants.add(f"+38{digits}")
    elif digits.startswith("38"):
        variants.add(f"+{digits}")
    return sorted(variants)
