import pandas as pd

EXPECTED_COLUMNS = [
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

COLUMN_MAPPING = {
    "Name": "name",
    "State": "state",
    "District": "district",
    "College Type": "type",
    "Website": "website",
}

def clean_dataframe(df: pd.DataFrame):

    # Detect AISHE export
    if str(df.columns[0]).strip() == "ALL COLLEGE":

        # Second row contains actual headers
        df.columns = df.iloc[1]

        # Remove metadata + header rows
        df = df.iloc[2:].reset_index(drop=True)

    # Rename columns
    df.rename(columns=COLUMN_MAPPING, inplace=True)

    # Add missing columns
    for col in EXPECTED_COLUMNS:
        if col not in df.columns:
            df[col] = ""

    # Keep only required columns
    df = df[EXPECTED_COLUMNS]

    return df.fillna("")