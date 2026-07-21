from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from app.database.supabase_client import supabase

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)

class CollegeUpdate(BaseModel):
    name: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    type: Optional[str] = None
    student_count: Optional[int] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    icp_score: Optional[float] = None
    icp_tier: Optional[str] = None

@router.patch("/colleges/{college_id}")
def update_college(
    college_id: str,
    college: CollegeUpdate,
):
    try:
        update_data = college.model_dump(
            exclude_unset=True
        )

        if not update_data:
            raise HTTPException(
                status_code=400,
                detail="No fields provided",
            )

        result = (
            supabase.table("colleges")
            .update(update_data)
            .eq("id", college_id)
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="College not found",
            )

        return {
            "message": "College updated successfully",
            "college": result.data[0],
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )



@router.delete("/colleges/{college_id}")
def delete_college(college_id: str):
    try:
        result = (
            supabase.table("colleges")
            .delete()
            .eq("id", college_id)
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="College not found",
            )

        return {
            "message": "College deleted successfully",
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )

@router.get("/stats")
def get_dashboard_stats(
    search: str | None = None,
    state: str | None = None,
    district: str | None = None,
    institution_type: str | None = None,
    tier: str | None = None,
    has_email: bool | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
):
    try:
        query = supabase.table("colleges").select("*")

        if search:
            query = query.or_(
                f"name.ilike.%{search}%,"
                f"state.ilike.%{search}%,"
                f"district.ilike.%{search}%"
            )

        if state:
            query = query.eq("state", state)

        if district:
            query = query.eq("district", district)

        if institution_type:
            query = query.eq("type", institution_type)

        if tier:
            query = query.eq("icp_tier", tier)

        if has_email is True:
            query = query.not_.is_("email", "null")

        rows = query.execute().data or []

        if has_email is False:
            rows = [
                row
                for row in rows
                if not row.get("email")
            ]

        total = len(rows)

        total_students = sum(
            int(row.get("student_count") or 0)
            for row in rows
        )

        scores = [
            float(row["icp_score"])
            for row in rows
            if row.get("icp_score") is not None
        ]

        average_icp_score = (
            round(sum(scores) / len(scores), 2)
            if scores
            else 0
        )

        email_count = sum(
            1 for row in rows
            if row.get("email")
        )

        email_coverage = (
            round((email_count / total) * 100, 2)
            if total
            else 0
        )

        start = (page - 1) * page_size
        end = start + page_size

        colleges = rows[start:end]

        all_rows = (
            supabase.table("colleges")
            .select("state,district,type,icp_tier")
            .execute()
            .data
            or []
        )

        return {
            "summary": {
                "total_colleges": total,
                "total_students": total_students,
                "average_icp_score": average_icp_score,
                "email_coverage": email_coverage,
            },
            "filter_options": {
                "states": sorted({
                    row["state"]
                    for row in all_rows
                    if row.get("state")
                }),
                "districts": sorted({
                    row["district"]
                    for row in all_rows
                    if row.get("district")
                }),
                "institution_types": sorted({
                    row["type"]
                    for row in all_rows
                    if row.get("type")
                }),
                "tiers": sorted({
                    row["icp_tier"]
                    for row in all_rows
                    if row.get("icp_tier")
                }),
            },
            "colleges": colleges,
            "pagination": {
                "page": page,
                "page_size": page_size,
                "total": total,
                "total_pages": (
                    total + page_size - 1
                ) // page_size,
            },
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )    
