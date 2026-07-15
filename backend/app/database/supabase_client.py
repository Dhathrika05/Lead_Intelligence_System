import os
from pathlib import Path

from dotenv import load_dotenv
from supabase import create_client

env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(env_path, override=True)

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_KEY")

if not url:
    raise RuntimeError("SUPABASE_URL missing")

if not key:
    raise RuntimeError("SUPABASE_KEY missing")


supabase = create_client(url, key)