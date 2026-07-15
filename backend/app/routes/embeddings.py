from fastapi import APIRouter, HTTPException

from app.database.supabase_client import supabase
from app.services.embedding import (
    build_searchable_text,
    generate_embeddings,
)

router = APIRouter(
    prefix="/embeddings",
    tags=["Embeddings"],
)


@router.post("/generate")
def generate_college_embeddings():
    try:
        response = (
            supabase.table("colleges")
            .select("*")
            .is_("embedding", "null")
            .execute()
        )

        records = response.data or []

        if not records:
            return {
                "message": "No records require embeddings",
                "updated_records": 0,
            }

        searchable_texts = [
            build_searchable_text(record)
            for record in records
        ]

        embeddings = generate_embeddings(searchable_texts)

        for record, searchable_text, embedding in zip(
            records,
            searchable_texts,
            embeddings,
        ):
            (
                supabase.table("colleges")
                .update({
                    "searchable_text": searchable_text,
                    "embedding": embedding,
                })
                .eq("id", record["id"])
                .execute()
            )

        return {
            "message": "Embeddings generated",
            "updated_records": len(records),
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )