from sentence_transformers import SentenceTransformer

MODEL_NAME = "BAAI/bge-small-en-v1.5"

model = SentenceTransformer(MODEL_NAME)


def build_searchable_text(record: dict) -> str:
    parts = [
        record.get("name"),
        f"Located in {record.get('district')}, {record.get('state')}"
        if record.get("district") or record.get("state")
        else None,
        f"College type: {record.get('type')}" if record.get("type") else None,
        f"Board: {record.get('board')}" if record.get("board") else None,
        f"Student count: {record.get('student_count')}"
        if record.get("student_count")
        else None,
        f"Company size: {record.get('company_size_category')}"
        if record.get("company_size_category")
        else None,
        f"ICP score: {record.get('icp_score')}"
        if record.get("icp_score") is not None
        else None,
        f"ICP tier: {record.get('icp_tier')}"
        if record.get("icp_tier")
        else None,
    ]

    return ". ".join(str(part).strip() for part in parts if part)


def generate_embeddings(texts: list[str]) -> list[list[float]]:
    embeddings = model.encode(
        texts,
        normalize_embeddings=True,
        show_progress_bar=False,
    )

    return embeddings.tolist()