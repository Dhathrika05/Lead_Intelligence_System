import math
from typing import Any


def has_value(value: Any) -> bool:
    if value is None:
        return False

    if isinstance(value, float) and math.isnan(value):
        return False

    return str(value).strip() != ""


def normalize_text(value: Any) -> str:
    if not has_value(value):
        return ""

    return str(value).strip().lower()


def calculate_icp_score(record: dict) -> tuple[int, str]:
    score = 0

    # Student strength: maximum 35 points
    student_count = record.get("student_count")

    try:
        student_count = int(float(student_count or 0))
    except (TypeError, ValueError):
        student_count = 0

    if student_count >= 2000:
        score += 35
    elif student_count >= 1000:
        score += 28
    elif student_count >= 500:
        score += 20
    elif student_count > 0:
        score += 10

    # Institution type: maximum 20 points
    institution_type = normalize_text(record.get("type"))

    type_scores = {
        "private": 20,
        "autonomous": 18,
        "deemed": 18,
        "government": 12,
        "public": 12,
    }

    score += type_scores.get(institution_type, 5)

    # Contact information
    if has_value(record.get("email")):
        score += 15

    if has_value(record.get("phone")):
        score += 10

    if has_value(record.get("website")):
        score += 10

    if has_value(record.get("principal_name")):
        score += 5

    # Company size category: maximum 5 points
    company_size = normalize_text(
        record.get("company_size_category")
    )

    size_scores = {
        "large": 5,
        "medium": 3,
        "small": 1,
    }

    score += size_scores.get(company_size, 0)

    score = min(score, 100)

    if score >= 75:
        tier = "Tier1"
    elif score >= 50:
        tier = "Tier2"
    else:
        tier = "Tier3"

    return score, tier