import cv2
import numpy as np
from PIL import Image
import io

def preprocess_image_bytes(image_bytes: bytes) -> np.ndarray:
    """
    Applies image preprocessing using OpenCV (grayscale, noise reduction, thresholding)
    to enhance text legibility for Tesseract OCR.
    """
    # Load image from bytes
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img is None:
        raise ValueError("Failed to decode image file.")

    # Convert to grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Resize if too small for better OCR accuracy
    height, width = gray.shape[:2]
    if width < 1000 or height < 1000:
        gray = cv2.resize(gray, (width * 2, height * 2), interpolation=cv2.INTER_CUBIC)

    # Apply noise reduction (Gaussian Blur)
    denoised = cv2.GaussianBlur(gray, (3, 3), 0)

    # Adaptive Thresholding for sharp text contrast
    thresholded = cv2.adaptiveThreshold(
        denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2
    )

    return thresholded
