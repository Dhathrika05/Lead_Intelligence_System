from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.database.supabase_client import supabase
from app.services.embedding import generate_embeddings

router = APIRouter(prefix="/search", tags=["Search"])


class SearchRequest(BaseModel):
    query: str
    limit: int = Field(default=10, ge=1, le=50)
    district: Optional[str] = None
    minimum_icp: Optional[float] = None
    maximum_icp: Optional[float] = None


@router.post("")
def semantic_search(request: SearchRequest):
    try:
        query_embedding = generate_embeddings([request.query])[0]

        response = supabase.rpc(
            "match_colleges",
            {
                "query_embedding": query_embedding,
                "match_count": request.limit,
                "filter_district": request.district,
                "minimum_icp": request.minimum_icp,
                "maximum_icp": request.maximum_icp,
            },
        ).execute()

        return {
            "query": request.query,
            "count": len(response.data or []),
            "results": response.data or [],
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))