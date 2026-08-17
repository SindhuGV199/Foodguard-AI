from sentence_transformers import SentenceTransformer
import numpy as np
from app.config import EMBEDDING_MODEL_NAME

class EmbeddingService:
    def __init__(self):
        print(f"[EmbeddingService] Loading sentence transformer model: {EMBEDDING_MODEL_NAME}...")
        self.model = SentenceTransformer(EMBEDDING_MODEL_NAME)
        print("[EmbeddingService] Model loaded successfully.")

    def get_embedding(self, text: str) -> np.ndarray:
        """
        Generates 384-dimensional normalized dense float32 vector embedding for a text.
        """
        embedding = self.model.encode(text, convert_to_numpy=True, normalize_embeddings=True)
        return np.array([embedding], dtype=np.float32)

    def get_embeddings_batch(self, texts: list) -> np.ndarray:
        embeddings = self.model.encode(texts, convert_to_numpy=True, normalize_embeddings=True)
        return np.array(embeddings, dtype=np.float32)

# Global singleton instance
embedding_service = EmbeddingService()
