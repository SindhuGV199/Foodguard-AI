import json
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from app.config import LLM_MODEL_NAME, OPENROUTER_API_KEY
from typing import Dict, Any, List

class LLMService:
    def __init__(self):
        self.use_flan = True
        try:
            print(f"[LLMService] Loading local HuggingFace model: {LLM_MODEL_NAME}...")
            self.tokenizer = AutoTokenizer.from_pretrained(LLM_MODEL_NAME)
            self.model = AutoModelForSeq2SeqLM.from_pretrained(LLM_MODEL_NAME)
            print("[LLMService] Local HuggingFace model loaded.")
        except Exception as e:
            print(f"[LLMService Warning] Could not load local model: {e}. Will fallback to rule engine or API.")
            self.use_flan = False

    def generate_explanation(self, ingredient: str, context: str) -> Dict[str, Any]:
        """
        Uses controlled prompt structure to analyze an ingredient using retrieved RAG context.
        """
        prompt = f"""You are a food ingredient information assistant.

Analyze the ingredient using ONLY the provided retrieved context.

Do not invent medical facts. Do not diagnose allergies or diseases.

Classify the ingredient into one of:
- Allergen
- Potential Concern
- Dietary Restriction
- Ingredient Information
- No Specific Concern Identified

Explain:
1. What the ingredient is.
2. Why it is used.
3. Any relevant allergen or dietary information.
4. What type of caution may apply.

Use simple language.

If the retrieved information does not establish a concern, say:
'No specific concern identified from the available information.'

Retrieved context:
{context}

Ingredient:
{ingredient}"""

        if self.use_flan:
            try:
                inputs = self.tokenizer(prompt, return_tensors="pt", max_length=512, truncation=True)
                outputs = self.model.generate(**inputs, max_length=256, temperature=0.3, num_beams=2)
                response_text = self.tokenizer.decode(outputs[0], skip_special_tokens=True)
                return {
                    "explanation": response_text,
                    "status": self._determine_status(context, response_text)
                }
            except Exception as e:
                print(f"[LLM Error] Generation failed: {e}")

        # Rule-based structured fallback
        status = self._determine_status(context, "")
        return {
            "explanation": f"Ingredient '{ingredient}' analyzed against local knowledge base. {context}",
            "status": status
        }

    def _determine_status(self, context: str, response_text: str) -> str:
        ctx_lower = context.lower()
        if "allergen" in ctx_lower and "none" not in ctx_lower and "no allergen" not in ctx_lower:
            return "Allergen"
        if "concern" in ctx_lower and "no specific concern" not in ctx_lower:
            return "Potential Concern"
        if "dietary" in ctx_lower or "celiac" in ctx_lower or "vegan" in ctx_lower:
            return "Dietary Restriction"
        if "preservative" in ctx_lower or "sweetener" in ctx_lower or "color" in ctx_lower:
            return "Potential Concern"
        return "Ingredient Information"

llm_service = LLMService()
