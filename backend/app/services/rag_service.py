import faiss
import pickle
import numpy as np
from typing import List, Dict, Any, Tuple
from app.config import FAISS_INDEX_PATH, METADATA_PKL_PATH
from app.services.embedding_service import embedding_service

class RAGService:
    def __init__(self):
        self.index = None
        self.metadata = []
        self.load_index()

    def load_index(self):
        if FAISS_INDEX_PATH.exists() and METADATA_PKL_PATH.exists():
            print("[RAGService] Loading FAISS index and metadata...")
            self.index = faiss.read_index(str(FAISS_INDEX_PATH))
            with open(METADATA_PKL_PATH, "rb") as f:
                self.metadata = pickle.load(f)
            print(f"[RAGService] Index loaded with {self.index.ntotal} vectors.")
        else:
            print("[RAGService Warning] FAISS index or metadata pickle not found. Please run build_vector_store.py.")

    def search_ingredient(self, query: str, k: int = 3) -> List[Tuple[Dict[str, Any], float]]:
        """
        Generates query embedding and searches FAISS vector index for top K matches.
        """
        if not self.index or self.index.ntotal == 0:
            return []

        # Generate dense query embedding
        query_vector = embedding_service.get_embedding(query)
        
        # Search FAISS index (Inner Product / Cosine Similarity)
        distances, indices = self.index.search(query_vector, k)
        
        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx >= 0 and idx < len(self.metadata):
                item = self.metadata[idx]
                results.append((item, float(dist)))
                
        return results

    def format_retrieved_context(self, matches: List[Tuple[Dict[str, Any], float]]) -> str:
        """
        Formats retrieved metadata into readable RAG text block for LLM prompt.
        """
        if not matches:
            return "No specific match found in ingredient knowledge base."

        context_lines = []
        for item, score in matches:
            line = (
                f"Ingredient: {item.get('name')}. "
                f"Category: {item.get('category')}. "
                f"Allergen: {item.get('allergen')}. "
                f"Description: {item.get('description')}. "
                f"Common Use: {item.get('common_use')}. "
                f"Potential Concern: {item.get('potential_concern')}. "
                f"Dietary Info: {item.get('dietary_information')}. "
                f"Caution: {item.get('caution')}."
            )
            context_lines.append(line)

        return "\n".join(context_lines)

rag_service = RAGService()
