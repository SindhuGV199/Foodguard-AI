import json
import pickle
import faiss
import numpy as np
from pathlib import Path
from sentence_transformers import SentenceTransformer

# Load paths
BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "ingredients.json"
VECTOR_DIR = BASE_DIR / "vector_store"
VECTOR_DIR.mkdir(parents=True, exist_ok=True)

FAISS_PATH = VECTOR_DIR / "ingredient_index.faiss"
METADATA_PATH = VECTOR_DIR / "metadata.pkl"

def build_vector_store():
    print(f"Loading ingredients from {DATA_PATH}...")
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Missing {DATA_PATH}. Ensure data/ingredients.json exists.")

    with open(DATA_PATH, "r", encoding="utf-8") as f:
        ingredients = json.load(f)

    print(f"Loaded {len(ingredients)} ingredient records.")

    # Convert each ingredient record to rich document string
    documents = []
    metadata = []

    for item in ingredients:
        aliases_str = ", ".join(item.get("aliases", []))
        doc_text = (
            f"Ingredient: {item.get('name')}. "
            f"Aliases: {aliases_str}. "
            f"Category: {item.get('category')}. "
            f"Allergen: {item.get('allergen')}. "
            f"Description: {item.get('description')}. "
            f"Common Use: {item.get('common_use')}. "
            f"Potential Concern: {item.get('potential_concern')}. "
            f"Dietary Info: {item.get('dietary_information')}. "
            f"Caution: {item.get('caution')}."
        )
        documents.append(doc_text)
        metadata.append(item)

    print("Loading SentenceTransformer model 'all-MiniLM-L6-v2'...")
    model = SentenceTransformer("all-MiniLM-L6-v2")

    print("Generating vector embeddings...")
    embeddings = model.encode(documents, convert_to_numpy=True, normalize_embeddings=True)
    embeddings = np.array(embeddings, dtype=np.float32)

    dimension = embeddings.shape[1] # 384 for all-MiniLM-L6-v2
    print(f"Embedding dimension: {dimension}")

    # Build FAISS Index (Inner Product for normalized vectors = Cosine Similarity)
    index = faiss.IndexFlatIP(dimension)
    index.add(embeddings)

    print(f"FAISS index built with {index.ntotal} vectors.")

    # Save FAISS Index
    faiss.write_index(index, str(FAISS_PATH))
    print(f"Saved FAISS index to {FAISS_PATH}")

    # Save Metadata Pickle
    with open(METADATA_PATH, "wb") as f:
        pickle.dump(metadata, f)
    print(f"Saved metadata pickle to {METADATA_PATH}")

    print("Vector database build complete!")

if __name__ == "__main__":
    build_vector_store()
