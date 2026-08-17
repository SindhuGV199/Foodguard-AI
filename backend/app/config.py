import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent

# Paths
DATA_DIR = BASE_DIR / "data"
VECTOR_STORE_DIR = BASE_DIR / "vector_store"
UPLOADS_DIR = BASE_DIR / "uploads"

# Ensure directories exist
DATA_DIR.mkdir(parents=True, exist_ok=True)
VECTOR_STORE_DIR.mkdir(parents=True, exist_ok=True)
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

INGREDIENTS_JSON_PATH = DATA_DIR / "ingredients.json"
FAISS_INDEX_PATH = VECTOR_STORE_DIR / "ingredient_index.faiss"
METADATA_PKL_PATH = VECTOR_STORE_DIR / "metadata.pkl"

# Model Configs
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"
LLM_MODEL_NAME = "google/flan-t5-base"

# Tesseract Config (Windows default fallback if installed)
TESSERACT_CMD = os.getenv("TESSERACT_CMD", r"C:\Program Files\Tesseract-OCR\tesseract.exe")

# OpenRouter / Optional API key
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")

