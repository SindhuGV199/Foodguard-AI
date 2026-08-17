import pytesseract
from PIL import Image
import os
import cv2
import numpy as np
from app.config import TESSERACT_CMD
from app.services.image_service import preprocess_image_bytes

# Set tesseract binary path if exists
if os.path.exists(TESSERACT_CMD):
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_CMD

def extract_text_from_image(image_bytes: bytes) -> str:
    """
    Runs Tesseract OCR on preprocessed image bytes to extract raw text.
    """
    try:
        # Preprocess image with OpenCV
        processed_img = preprocess_image_bytes(image_bytes)
        
        # Convert processed numpy array back to PIL Image
        pil_img = Image.fromarray(processed_img)
        
        # Run Tesseract OCR with PSM 6 (Assume uniform block of text)
        custom_config = r'--oem 3 --psm 6'
        text = pytesseract.image_to_string(pil_img, config=custom_config)
        
        if not text.strip():
            # Fallback to standard PSM 3 if PSM 6 returns empty
            text = pytesseract.image_to_string(pil_img, config=r'--oem 3 --psm 3')
            
        return text.strip()
    except Exception as e:
        print(f"[OCR Error] Tesseract failed: {e}")
        # Try raw PIL image without OpenCV preprocessing as fallback
        try:
            pil_raw = Image.open(io.BytesIO(image_bytes))
            return pytesseract.image_to_string(pil_raw).strip()
        except Exception as e2:
            print(f"[OCR Fallback Error] Raw PIL failed: {e2}")
            return ""
