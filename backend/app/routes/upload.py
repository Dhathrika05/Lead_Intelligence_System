import pandas as pd
from fastapi import APIRouter, File, HTTPException, UploadFile

from app.database.supabase_client import supabase
from app.services.cleaner import clean_dataframe
from app.services.icp_service import calculate_icp_score
from app.services.parser import read_file

router = APIRouter()

COLLEGE_COLUMNS = [
    "name",
    "state",
    "district",
    "type",
    "board",
    "student_count",
    "company_size_category",
    "website",
    "principal_name",
    "email",
    "phone",
    "icp_score",
    "icp_tier",
]


@router.post("/upload")
async def upload(file: UploadFile = File(...)):
    try:
        df = read_file(file)
        df = clean_dataframe(df)

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="No valid college records found",
            )

        # Add missing columns
        for column in COLLEGE_COLUMNS:
            if column not in df.columns:
                df[column] = None

        # Keep only database columns
        df = df[COLLEGE_COLUMNS]

        # Convert NaN values to None
        df = df.astype(object).where(pd.notna(df), None)

        records = df.to_dict(orient="records")

        valid_records = []
        skipped_records = 0

        for record in records:
            college_name = record.get("name")

            if not college_name or not str(college_name).strip():
                skipped_records += 1
                continue

            # Generate ICP score and tier
            icp_score, icp_tier = calculate_icp_score(record)

            record["icp_score"] = icp_score
            record["icp_tier"] = icp_tier

            valid_records.append(record)

        if not valid_records:
            raise HTTPException(
                status_code=400,
                detail="No valid college records available for upload",
            )

        # Insert or update existing college
        result = (
            supabase.table("colleges")
            .upsert(
                valid_records,
                on_conflict="name,state,district",
            )
            .execute()
        )

        return {
            "message": "Data uploaded and ICP scores generated successfully",
            "uploaded_rows": len(valid_records),
            "skipped_rows": skipped_records,
            "columns": COLLEGE_COLUMNS,
            "preview": valid_records[:10],
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Upload failed: {str(error)}",
        )