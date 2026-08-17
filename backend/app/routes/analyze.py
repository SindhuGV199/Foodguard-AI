from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from typing import Optional
from app.models.schemas import AnalyzeResponse, Statistics, IngredientAnalysisItem
from app.services.ocr_service import extract_text_from_image
from app.utils.text_cleaner import clean_ocr_text, parse_ingredients_list
from app.services.rag_service import rag_service
from app.services.llm_service import llm_service

router = APIRouter()

@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_label(
    file: Optional[UploadFile] = File(None),
    sample_text: Optional[str] = Form(None)
):
    try:
        extracted_text = ""
        
        if file:
            # Check file size limit (10MB)
            file_bytes = await file.read()
            if len(file_bytes) > 10 * 1024 * 1024:
                raise HTTPException(status_code=400, detail="File size exceeds maximum 10 MB limit.")
                
            # Perform OCR
            raw_text = extract_text_from_image(file_bytes)
            extracted_text = clean_ocr_text(raw_text)
        elif sample_text:
            extracted_text = clean_ocr_text(sample_text)
        else:
            raise HTTPException(status_code=400, detail="No image file or sample text provided.")

        if not extracted_text:
            return AnalyzeResponse(
                success=False,
                extracted_text="",
                ingredients=[],
                statistics=Statistics(total=0, allergens=0, potential_concerns=0, dietary_restrictions=0, informational=0),
                summary="No readable text detected in the image. Please upload a clearer photo of the ingredient list.",
                analysis=[],
                error="No readable ingredient text was detected. Please upload a clearer image of the ingredient list."
            )

        # Parse ingredients list
        parsed_ingredients = parse_ingredients_list(extracted_text)
        
        if not parsed_ingredients:
            parsed_ingredients = [extracted_text]

        analysis_items = []
        
        # RAG Search and LLM Analysis
        for ing in parsed_ingredients:
            # RAG Search FAISS vector database
            matches = rag_service.search_ingredient(ing, k=3)
            context = rag_service.format_retrieved_context(matches)
            
            # Generate LLM explanation & risk classification
            llm_res = llm_service.generate_explanation(ing, context)
            
            best_match_name = matches[0][0].get("name") if matches else ing
            category = matches[0][0].get("category") if matches else "General Ingredient"
            desc = matches[0][0].get("description") if matches else "Food ingredient."
            use = matches[0][0].get("common_use") if matches else "Food manufacturing component."
            concern = matches[0][0].get("potential_concern") if matches else "No specific concern identified."
            dietary = matches[0][0].get("dietary_information") if matches else "Standard food item."

            item = IngredientAnalysisItem(
                ingredient=ing,
                matched_ingredient=best_match_name,
                category=category,
                status=llm_res["status"],
                description=desc,
                common_use=use,
                potential_concern=concern,
                dietary_information=dietary,
                ai_explanation=llm_res["explanation"],
                retrieved_context=[context]
            )
            analysis_items.append(item)

        # Calculate statistics
        stats = Statistics(
            total=len(analysis_items),
            allergens=sum(1 for a in analysis_items if a.status == "Allergen"),
            potential_concerns=sum(1 for a in analysis_items if a.status == "Potential Concern"),
            dietary_restrictions=sum(1 for a in analysis_items if a.status == "Dietary Restriction"),
            informational=sum(1 for a in analysis_items if a.status in ["Ingredient Information", "No Specific Concern Identified"])
        )

        allergens_found = [a.ingredient for a in analysis_items if a.status == "Allergen"]
        concerns_found = [a.ingredient for a in analysis_items if a.status == "Potential Concern"]

        summary = f"Detected {stats.total} ingredients in total. "
        if allergens_found:
            summary += f"Contains major allergen(s): {', '.join(allergens_found)}. "
        if concerns_found:
            summary += f"Identified potential concern(s): {', '.join(concerns_found)}. "
        if not allergens_found and not concerns_found:
            summary += "No high-risk allergens or major chemical concerns identified from the available database context."

        return AnalyzeResponse(
            success=True,
            extracted_text=extracted_text,
            ingredients=parsed_ingredients,
            statistics=stats,
            summary=summary,
            analysis=analysis_items
        )

    except HTTPException as he:
        raise he
    except Exception as e:
        return AnalyzeResponse(
            success=False,
            extracted_text="",
            ingredients=[],
            statistics=Statistics(total=0, allergens=0, potential_concerns=0, dietary_restrictions=0, informational=0),
            summary="An error occurred while processing the label.",
            analysis=[],
            error=str(e)
        )
