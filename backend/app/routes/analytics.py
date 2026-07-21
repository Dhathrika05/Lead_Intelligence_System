from collections import Counter, defaultdict
from fastapi import APIRouter
from app.database.supabase_client import supabase

router = APIRouter()


@router.get("/stats")
async def get_analytics_stats():
    colleges = (
        supabase
        .table("colleges")
        .select("state,type,student_count,email,icp_score,icp_tier")
        .execute()
        .data
    )

    total_colleges = len(colleges)
    total_students = 0
    total_icp = 0
    email_count = 0

    state_counter = Counter()
    type_counter = Counter()
    tier_counter = Counter()

    students_by_state = defaultdict(list)

    for college in colleges:
        state = college.get("state")
        ctype = college.get("type")
        tier = college.get("icp_tier")

        students = int(college.get("student_count") or 0)
        icp = float(college.get("icp_score") or 0)

        total_students += students
        total_icp += icp

        if college.get("email"):
            email_count += 1

        if state:
            state_counter[state] += 1
            students_by_state[state].append(students)

        if ctype:
            type_counter[ctype] += 1

        if tier:
            tier_counter[tier] += 1

    return {
        "summary": {
            "total_colleges": total_colleges,
            "total_students": total_students,
            "average_icp_score": round(total_icp / total_colleges, 2),
            "email_coverage": round(email_count * 100 / total_colleges, 2),
        },
        "colleges_by_state": [
            {"name": k, "value": v}
            for k, v in state_counter.items()
        ],
        "type_distribution": [
            {"name": k, "value": v}
            for k, v in type_counter.items()
        ],
        "tier_distribution": [
            {"name": k, "value": v}
            for k, v in tier_counter.items()
        ],
        "average_students_by_state": [
            {
                "name": state,
                "value": round(sum(values) / len(values), 2),
            }
            for state, values in students_by_state.items()
        ],
    }