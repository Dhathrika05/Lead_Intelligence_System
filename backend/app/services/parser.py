import pandas as pd
from fastapi import UploadFile

def read_file(file: UploadFile):
    filename = file.filename.lower()

    if filename.endswith(".csv"):
        return pd.read_csv(file.file)

    elif filename.endswith((".xlsx", ".xls")):
        return pd.read_excel(file.file)

    else:
        raise ValueError("Unsupported file type")