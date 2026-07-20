from collections import defaultdict
from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from app.database.supabase_client import supabase

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_dashboard_stats(
    state: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    institution_type: Optional[str] = Query(default=None),
    tier: Optional[str] = Query(default=None),
    has_email: bool = Query(default=False),
):
    try:
        response = (
            supabase.table("colleges")
            .select(
                "id,name,state,district,type,student_count,"
                "email,icp_score,icp_tier"
            )
            .execute()
        )

        all_records = response.data or []
        filtered_records = all_records.copy()

        if state:
            filtered_records = [
                record
                for record in filtered_records
                if str(record.get("state") or "").strip().lower()
                == state.strip().lower()
            ]

        if district:
            filtered_records = [
                record
                for record in filtered_records
                if str(record.get("district") or "").strip().lower()
                == district.strip().lower()
            ]

        if institution_type:
            filtered_records = [
                record
                for record in filtered_records
                if str(record.get("type") or "").strip().lower()
                == institution_type.strip().lower()
            ]

        if tier:
            filtered_records = [
                record
                for record in filtered_records
                if str(record.get("icp_tier") or "").strip().lower()
                == tier.strip().lower()
            ]

        if has_email:
            filtered_records = [
                record
                for record in filtered_records
                if record.get("email")
                and str(record.get("email")).strip()
            ]

        total_colleges = len(filtered_records)

        with_email = sum(
            1
            for record in filtered_records
            if record.get("email")
            and str(record.get("email")).strip()
        )

        student_counts = []

        for record in filtered_records:
            student_count = record.get("student_count")

            if student_count is None:
                continue

            try:
                student_counts.append(float(student_count))
            except (TypeError, ValueError):
                continue

        average_students = (
            round(sum(student_counts) / len(student_counts))
            if student_counts
            else 0
        )

        states_count = len(
            {
                str(record.get("state")).strip()
                for record in filtered_records
                if record.get("state")
            }
        )

        districts_by_state = defaultdict(set)

        for record in all_records:
            record_state = record.get("state")
            record_district = record.get("district")

            if record_state and record_district:
                districts_by_state[
                    str(record_state).strip()
                ].add(str(record_district).strip())

        filter_options = {
            "states": sorted(
                {
                    str(record.get("state")).strip()
                    for record in all_records
                    if record.get("state")
                }
            ),
            "districts_by_state": {
                state_name: sorted(list(districts))
                for state_name, districts in sorted(
                    districts_by_state.items()
                )
            },
            "types": sorted(
                {
                    str(record.get("type")).strip()
                    for record in all_records
                    if record.get("type")
                }
            ),
            "tiers": sorted(
                {
                    str(record.get("icp_tier")).strip()
                    for record in all_records
                    if record.get("icp_tier")
                }
            ),
        }

        colleges = [
            {
                "id": record.get("id"),
                "name": record.get("name"),
                "state": record.get("state"),
                "district": record.get("district"),
                "type": record.get("type"),
                "student_count": record.get("student_count"),
                "email": record.get("email"),
                "icp_score": record.get("icp_score"),
                "icp_tier": record.get("icp_tier"),
            }
            for record in filtered_records
        ]

        return {
            "summary": {
                "total_colleges": total_colleges,
                "with_email": with_email,
                "average_students": average_students,
                "states_count": states_count,
            },
            "filter_options": filter_options,
            "filtered_count": total_colleges,
            "database_count": len(all_records),
            "colleges": colleges,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        ) from error