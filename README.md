# FoodGuard AI – AI Food Ingredient Risk Checker 🥗

FoodGuard AI is a full-stack AI-powered food product ingredient label analyzer using Optical Character Recognition (OCR), Retrieval-Augmented Generation (RAG) vector search with FAISS, and LLM risk classification.

---

## 🌟 Features

- **OCR Text Extraction**: Converts food package label photos into structured text using OpenCV + Tesseract OCR / OpenRouter Vision.
- **RAG Vector Search**: Queries local dense embeddings (`sentence-transformers/all-MiniLM-L6-v2`) against a local FAISS vector index of 40+ structured ingredient profiles.
- **Risk & Allergen Categorization**: Classifies detected ingredients into:
  - 🔴 **Allergen** (Wheat, Milk, Soy, Peanut, Tree Nuts, Egg, Fish, Shellfish, Sesame, Gluten)
  - 🟠 **Potential Concern** (Chemical preservatives, artificial colors, trans fats, high fructose corn syrup)
  - 🟡 **Dietary Restriction** (Vegan, Vegetarian, Gluten-Free, Diabetic, Keto)
  - 🔵 **Ingredient Information** (Acidity regulators, emulsifiers, natural thickeners)
  - 🟢 **No Specific Concern Identified**
- **Interactive Modern Dashboard**:
  - Statistics breakdown cards
  - Allergen alert banner
  - Executive AI summary
  - Individual ingredient cards with RAG context snippets
  - Complete searchable and filterable ingredient table
  - Raw OCR text accordion
  - Preset 1-click sample label testing
- **Medical Disclaimer**: Clear non-diagnostic informational notice.

---

## 🏗️ Architecture & RAG Pipeline

```
IMAGE FILE / CAPTURE
      ↓
IMAGE PREPROCESSING (OpenCV Grayscale & Adaptive Thresholding)
      ↓
OCR (Tesseract OCR / OpenRouter Vision)
      ↓
TEXT CLEANING & INGREDIENT PARSING
      ↓
DENSE VECTOR EMBEDDINGS (Sentence Transformers: all-MiniLM-L6-v2)
      ↓
FAISS VECTOR SEARCH (Top K Cosine Similarity Matches)
      ↓
RETRIEVED INGREDIENT KNOWLEDGE
      ↓
LLM ANALYSIS & CLASSIFICATION (Flan-T5 / OpenRouter LLMs)
      ↓
REACT SAAS DASHBOARD
```

---

## 📂 Project Folder Structure

```
foodguard-ai/
│
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI entry point & CORS
│   │   ├── config.py              # Configuration & file paths
│   │   ├── routes/
│   │   │   ├── analyze.py         # POST /api/analyze endpoint
│   │   │   └── health.py          # GET /api/health endpoint
│   │   ├── services/
│   │   │   ├── ocr_service.py     # Tesseract OCR processing
│   │   │   ├── image_service.py   # OpenCV image preprocessing
│   │   │   ├── ingredient_service.py # Ingredient JSON database
│   │   │   ├── embedding_service.py  # SentenceTransformers (all-MiniLM-L6-v2)
│   │   │   ├── rag_service.py        # FAISS vector similarity search
│   │   │   └── llm_service.py        # LLM analysis & classification
│   │   ├── models/
│   │   │   └── schemas.py         # Pydantic API response schemas
│   │   └── utils/
│   │       └── text_cleaner.py    # Regex cleaning & ingredient parsing
│   ├── data/
│   │   └── ingredients.json       # 40+ structured food ingredient records
│   ├── vector_store/
│   │   ├── ingredient_index.faiss # Generated FAISS vector index
│   │   └── metadata.pkl           # Pickled metadata records
│   ├── uploads/
│   ├── requirements.txt           # Python dependencies
│   └── build_vector_store.py      # FAISS index builder script
│
├── src/ (or frontend/src)
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Hero.tsx
│   │   ├── HowItWorks.tsx
│   │   ├── UploadCard.tsx
│   │   ├── ImagePreview.tsx
│   │   ├── LoadingOverlay.tsx
│   │   ├── StatisticsCard.tsx
│   │   ├── IngredientCard.tsx
│   │   ├── RiskBadge.tsx
│   │   ├── AllergenCard.tsx
│   │   ├── IngredientTable.tsx
│   │   ├── SummaryCard.tsx
│   │   ├── Disclaimer.tsx
│   │   └── ExtractedTextAccordion.tsx
│   ├── pages/
│   │   └── Home.tsx
│   ├── services/
│   │   └── api.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── server.ts                       # Express + Vite Full-Stack Server
├── package.json
├── metadata.json
└── README.md
```

---

## 🛠️ Installation & Setup Guide

### 1. Prerequisites
- Node.js (v18+)
- Python (v3.10 or higher)
- Tesseract OCR (for Python local backend)

#### Windows Tesseract OCR Installation:
1. Download installer from: `https://github.com/UB-Mannheim/tesseract/wiki`
2. Install to default path: `C:\Program Files\Tesseract-OCR`
3. Add `C:\Program Files\Tesseract-OCR` to your System Environment Variables PATH.

#### macOS Tesseract Installation:
```bash
brew install tesseract
```

#### Ubuntu/Linux Tesseract Installation:
```bash
sudo apt update
sudo apt install tesseract-ocr
```

---

### 2. Python Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Python requirements
pip install -r requirements.txt

# Build the FAISS Vector Database
python build_vector_store.py

# Run FastAPI backend server
uvicorn app.main:app --reload --port 8000
```
FastAPI backend will run at: `http://localhost:8000`

---

### 3. Frontend & Full-Stack Node Application Setup

```bash
# From project root directory
npm install

# Run full-stack dev server
npm run dev
```
Application web preview will be available at: `http://localhost:3000`

---

## 🔌 API Endpoints

### `GET /api/health`
Returns system status.
```json
{
  "status": "healthy"
}
```

### `POST /api/analyze`
Analyzes uploaded label image or sample text.

**Payload:**
```json
{
  "image": "data:image/png;base64,...",
  "sampleLabelText": "Enriched Wheat Flour, Sugar, Palm Oil, Soy Lecithin, Sodium Benzoate."
}
```

**Response:**
```json
{
  "success": true,
  "extracted_text": "Enriched Wheat Flour, Sugar, Palm Oil, Soy Lecithin, Sodium Benzoate.",
  "ingredients": ["Enriched Wheat Flour", "Sugar", "Palm Oil", "Soy Lecithin", "Sodium Benzoate"],
  "statistics": {
    "total": 5,
    "allergens": 2,
    "potential_concerns": 1,
    "dietary_restrictions": 0,
    "informational": 2
  },
  "summary": "Product contains Wheat and Soy major allergens.",
  "analysis": [
    {
      "ingredient": "Soy Lecithin",
      "matched_ingredient": "Soy Lecithin",
      "category": "Emulsifiers",
      "status": "Allergen",
      "description": "Phospholipid derived from soybeans...",
      "common_use": "Emulsifier preventing cocoa butter separation.",
      "potential_concern": "Contains trace soy proteins.",
      "dietary_information": "Suitable for vegetarian/vegan, trace allergen risk.",
      "ai_explanation": "Emulsifier derived from soy oil.",
      "retrieved_context": ["Ingredient: Soy Lecithin..."]
    }
  ]
}
```

---

## ⚠️ Disclaimer

This tool is for **informational and educational purposes only** and is not medical advice. Always check the physical product packaging and consult a qualified healthcare professional or allergist for health, allergy, or dietary decisions.
