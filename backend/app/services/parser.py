import pandas as pd
from fastapi import HTTPException, UploadFile


def read_file(file: UploadFile) -> pd.DataFrame:
    filename = (file.filename or "").lower()

    if filename.endswith(".csv"):
        return pd.read_csv(file.file)

    if filename.endswith((".xlsx", ".xls")):
        return pd.read_excel(file.file)

    raise HTTPException(
        status_code=400,
        detail="Only CSV, XLSX and XLS files are supported",
    )