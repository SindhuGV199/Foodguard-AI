import re
from typing import List

def clean_ocr_text(text: str) -> str:
    """
    Cleans raw OCR text by removing non-printable characters, 
    excess whitespace, and unnecessary packaging labels.
    """
    if not text:
        return ""
    
    # Remove unwanted special symbols except common punctuation
    cleaned = re.sub(r'[^\w\s,;\.\(\)%/:\-–•\u2022]', ' ', text)
    
    # Replace multiple spaces or newlines with a single space
    cleaned = re.sub(r'\s+', ' ', cleaned).strip()
    
    # Common OCR prefix removals like "INGREDIENTS:"
    cleaned = re.sub(r'^(ingredients|contains|may contain|ingredients list)[:\s]*', '', cleaned, flags=i)
    
    return cleaned

def parse_ingredients_list(text: str) -> List[str]:
    """
    Splits cleaned text into individual ingredients, handling commas,
    semicolons, percentages, and parentheses.
    """
    if not text:
        return []

    # Strip prefixes like "INGREDIENTS:"
    cleaned = re.sub(r'(?i)^(ingredients|contains|may contain)[:\s]*', '', text)
    
    # Split by commas, semicolons, or bullets
    items = re.split(r'[,;\u2022•]+', cleaned)
    
    result = []
    for item in items:
        # Strip extraneous whitespace
        token = item.strip()
        
        # Remove standalone percentages e.g., "(72%)" or "10%"
        token = re.sub(r'\(\s*\d+%\s*\)', '', token)
        token = re.sub(r'\b\d+%\b', '', token)
        token = token.strip(' .()-')
        
        if len(token) > 1 and not token.isdigit():
            # Avoid duplicating
            if token.lower() not in [r.lower() for r in result]:
                result.append(token)
                
    return result
