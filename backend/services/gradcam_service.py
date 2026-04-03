from core.base_model import BaseModel
from core.preprocessor import ImagePreprocessor
from PIL import Image
import io
import torch

class GradCAMService:
    """
    Service layer for handling Explainability/Grad-CAM requests.
    Coordinates between the Preprocessor and Model Grad-CAM functionality.
    """

    def __init__(self, model: BaseModel, preprocessor: ImagePreprocessor):
        self.model = model
        self.preprocessor = preprocessor

    def generate(self, image_data: bytes, target_label: str) -> bytes:
        """
        Generates Grad-CAM heatmap visualization for a target label.
        
        Args:
            image_data: Raw bytes of the image file.
            target_label: The class label to highlight.

        Returns:
            bytes: The PNG-encoded image data of the heatmap overlay.
        """
        # 1. Preprocess Image
        original_image = Image.open(io.BytesIO(image_data)).convert("RGB")
        input_tensor = self.preprocessor.preprocess(original_image)
        
        # 2. Call Model Explainability Method
        return self.model.generate_explainability(input_tensor, target_label, original_image)
