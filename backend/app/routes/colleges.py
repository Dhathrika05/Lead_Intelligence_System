from fastapi import APIRouter, HTTPException, Query

from app.database.supabase_client import supabase

router = APIRouter(prefix="/colleges", tags=["Colleges"])


@router.get("")
def get_colleges(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: str | None = None,
):
    try:
        start = (page - 1) * page_size
        end = start + page_size - 1

        query = (
            supabase.table("colleges")
            .select(
                "id,name,state,district,type,board,student_count,"
                "company_size_category,website,principal_name,"
                "email,phone,icp_score,icp_tier",
                count="exact",
            )
        )

        if search:
            query = query.or_(
                f"name.ilike.%{search}%,"
                f"state.ilike.%{search}%,"
                f"district.ilike.%{search}%"
            )

        response = (
            query
            .order("name")
            .range(start, end)
            .execute()
        )

        total = response.count or 0

        return {
            "records": response.data or [],
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": (
                (total + page_size - 1) // page_size
                if total > 0
                else 0
            ),
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))