from fastapi import APIRouter, File, HTTPException, UploadFile

from app.database.supabase_client import supabase
from app.services.parser import read_file
from app.services.cleaner import clean_dataframe

router = APIRouter(prefix="/imports", tags=["Imports"])


@router.post("/confirm")
async def confirm_import(file: UploadFile = File(...)):
    try:
        df = read_file(file)
        df = clean_dataframe(df)

        records = df.to_dict(orient="records")

        upload_response = (
            supabase.table("uploads")
            .insert({
                "filename": file.filename,
                "file_type": file.filename.rsplit(".", 1)[-1].lower(),
                "total_records": len(records),
                "status": "Processing",
            })
            .execute()
        )

        upload_id = upload_response.data[0]["id"]

        for record in records:
            record["upload_id"] = upload_id

        # Insert in smaller batches
        batch_size = 100

        for index in range(0, len(records), batch_size):
            batch = records[index:index + batch_size]

            supabase.table("colleges").insert(batch).execute()

        supabase.table("uploads").update({
            "status": "Completed"
        }).eq("id", upload_id).execute()

        return {
            "message": "Import completed",
            "upload_id": upload_id,
            "inserted_records": len(records),
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))