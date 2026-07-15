from fastapi import APIRouter, UploadFile, File, HTTPException
import pandas as pd

router = APIRouter()

@router.post("/clean")
async def clean_file(file: UploadFile = File(...)):
    try:
        if file.filename.endswith(".csv"):
            df = pd.read_csv(file.file)

        elif file.filename.endswith((".xlsx", ".xls")):
            df = pd.read_excel(file.file)

        else:
            raise HTTPException(status_code=400, detail="Unsupported file")

        # Remove empty rows
        df = df.dropna(how="all")

        # Remove extra spaces from column names
        df.columns = [str(col).strip() for col in df.columns]

        return {
            "rows": len(df),
            "columns": list(df.columns),
            "preview": df.head(10).fillna("").to_dict(orient="records")
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))