from typing import List, Dict, Any
from PIL import Image
import io
import torch

from core.base_model import BaseModel
from core.preprocessor import ImagePreprocessor

class PredictionService:
    """
    Service layer for handling prediction logic.
    Coordinates between the Preprocessor, Model, and Thresholding logic.
    """
    
    def __init__(self, model: BaseModel, preprocessor: ImagePreprocessor, thresholds=None):
        self.model = model
        self.preprocessor = preprocessor
        self.thresholds = thresholds if thresholds is not None else 0.5

    def _preprocess_image(self, image_data: bytes) -> Image.Image:
        """Converts raw bytes to PIL Image (RGB)."""
        image = Image.open(io.BytesIO(image_data)).convert("RGB")
        return image

    def predict(self, image_data: bytes) -> Dict[str, Any]:
        """
        Full prediction pipeline:
        1. Preprocess Image
        2. Run Model Inference
        3. Apply Threshold Logic
        4. Return Structured Response
        """
        # 1. Preprocess
        original_image = self._preprocess_image(image_data)
        input_tensor = self.preprocessor.preprocess(original_image)
        
        # 2. Run Model
        predictions = self.model.predict(input_tensor, original_image=original_image)
        
        # If the model itself handles thresholding and structuring (like DenseNetImprovedModel)
        if hasattr(predictions, "keys") and "predictions" in predictions:
            return predictions

        # 3. Apply Threshold Logic (Fallback for legacy lists)
        detected = []
        for p in predictions:
            if isinstance(self.thresholds, dict):
                thr = self.thresholds.get(p["label"], 0.5)
            else:
                thr = self.thresholds
            if p["score"] >= thr:
                detected.append(p)
        
        if not detected:
            predictions.insert(0, {
                "label": "No Finding",
                "score": 1.0
            })
            detected_labels = ["No Finding"]
        else:
            detected_labels = [d["label"] for d in detected]
            
        # 4. Return Structured Response
        return {
            "predictions": predictions,
            "detected": detected_labels
        }
