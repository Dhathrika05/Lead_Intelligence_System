from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.database.supabase_client import supabase
from app.services.embedding import generate_embeddings

router = APIRouter(prefix="/search", tags=["Search"])


class SearchRequest(BaseModel):
    query: str
    limit: int = 5


@router.post("")
def semantic_search(request: SearchRequest):
    try:
        query_embedding = generate_embeddings([request.query])[0]

        response = supabase.rpc(
            "match_colleges",
            {
                "query_embedding": query_embedding,
                "match_count": request.limit,
            },
        ).execute()

        return {
            "query": request.query,
            "results": response.data,
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))