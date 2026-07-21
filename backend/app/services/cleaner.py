import re
import pandas as pd


SCHEMA_COLUMNS = [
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


COLUMN_ALIASES = {
    "college name": "name",
    "institution name": "name",
    "institute name": "name",
    "name of college": "name",
    "name": "name",

    "state name": "state",
    "state": "state",

    "district name": "district",
    "district": "district",

    "institution type": "type",
    "college type": "type",
    "management type": "type",
    "type": "type",

    "board name": "board",
    "affiliated board": "board",
    "university name": "board",
    "affiliating university": "board",
    "board": "board",

    "student count": "student_count",
    "number of students": "student_count",
    "total students": "student_count",
    "students": "student_count",
    "enrollment": "student_count",
    "student strength": "student_count",

    "company size category": "company_size_category",
    "size category": "company_size_category",
    "college size": "company_size_category",

    "website url": "website",
    "web site": "website",
    "website": "website",

    "principal name": "principal_name",
    "principal": "principal_name",
    "head name": "principal_name",

    "email address": "email",
    "email id": "email",
    "e mail": "email",
    "email": "email",

    "phone number": "phone",
    "mobile number": "phone",
    "contact number": "phone",
    "telephone": "phone",
    "mobile": "phone",
    "phone": "phone",

    "icp score": "icp_score",
    "icp_score": "icp_score",

    "icp tier": "icp_tier",
    "icp_tier": "icp_tier",
}


def normalize_column(column) -> str:
    column = str(column).strip().lower()

    column = re.sub(r"[_\-]+", " ", column)
    column = re.sub(r"\s+", " ", column)

    return column.strip()


def detect_header_row(df: pd.DataFrame) -> int:
    header_keywords = {
        "name",
        "college name",
        "institution name",
        "institute name",
        "aishe code",
        "state",
        "district",
    }

    for index in range(min(15, len(df))):
        values = {
            normalize_column(value)
            for value in df.iloc[index].tolist()
            if pd.notna(value)
        }

        if values.intersection(header_keywords):
            return index

    return 0


def clean_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    # Handle sheets containing title rows before the actual header.
    if any(str(column).startswith("Unnamed") for column in df.columns):
        raw_df = df.copy()
        raw_df.columns = range(len(raw_df.columns))

        header_row = detect_header_row(raw_df)

        raw_df.columns = raw_df.iloc[header_row]
        df = raw_df.iloc[header_row + 1:].reset_index(drop=True)

    renamed_columns = {}

    for column in df.columns:
        normalized = normalize_column(column)

        if normalized in COLUMN_ALIASES:
            renamed_columns[column] = COLUMN_ALIASES[normalized]

    df = df.rename(columns=renamed_columns)

    # Remove duplicate mapped columns.
    df = df.loc[:, ~df.columns.duplicated()]

    # Create missing schema columns.
    for column in SCHEMA_COLUMNS:
        if column not in df.columns:
            df[column] = None

    # Keep only columns supported by the colleges table.
    df = df[SCHEMA_COLUMNS].copy()

    text_columns = [
        "name",
        "state",
        "district",
        "type",
        "board",
        "company_size_category",
        "website",
        "principal_name",
        "email",
        "phone",
        "icp_tier",
    ]

    for column in text_columns:
        df[column] = (
            df[column]
            .astype("string")
            .str.strip()
            .replace({
                "": pd.NA,
                "nan": pd.NA,
                "None": pd.NA,
                "null": pd.NA,
                "N/A": pd.NA,
                "NA": pd.NA,
            })
        )

    # Convert invalid numeric values and empty strings to null.
    df["student_count"] = pd.to_numeric(
        df["student_count"],
        errors="coerce",
    )

    df["icp_score"] = pd.to_numeric(
        df["icp_score"],
        errors="coerce",
    )

    # Remove rows without a college name.
    df = df[df["name"].notna()].reset_index(drop=True)

    # Convert pandas NaN/NA to Python None for Supabase.
    df = df.astype(object).where(pd.notna(df), None)

    return df