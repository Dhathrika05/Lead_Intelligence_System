from fastapi import APIRouter, HTTPException, Query

from app.database.supabase_client import supabase

router = APIRouter(prefix="/colleges", tags=["Colleges"])


@router.get("")
def get_colleges(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    try:
        start = (page - 1) * page_size
        end = start + page_size - 1

        response = (
            supabase.table("colleges")
            .select(
                "id,name,state,district,type,student_count,"
                "company_size_category,website,principal_name,"
                "email,phone,icp_score,icp_tier",
                count="exact",
            )
            .order("created_at", desc=True)
            .range(start, end)
            .execute()
        )

        return {
            "records": response.data or [],
            "total": response.count or 0,
            "page": page,
            "page_size": page_size,
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))