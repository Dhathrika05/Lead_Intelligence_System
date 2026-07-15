from fastapi import APIRouter, UploadFile, File
from app.services.parser import read_file
from app.services.cleaner import clean_dataframe

router = APIRouter()

@router.post("/upload")
async def upload(file: UploadFile = File(...)):
    df = read_file(file)
    df = clean_dataframe(df)
    print(df.columns.tolist())

    return {
        "rows": len(df),
        "columns": list(df.columns),
        "preview": df.head(10).fillna("").to_dict(orient="records")
    }