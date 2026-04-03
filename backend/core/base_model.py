from abc import ABC, abstractmethod
import torch
from PIL import Image
from typing import List, Dict, Any

class BaseModel(ABC):
    """
    Abstract Base Class for Deep Learning Models.
    Defines the contract for model loading, prediction, and explainability.
    """

    @abstractmethod
    def load_model(self, weights_path: str):
        """
        Load model weights from the specified path.
        """ 
        pass

    @abstractmethod
    def predict(self, tensor: torch.Tensor, original_image: Image.Image = None) -> List[Dict[str, Any]]:
        """
        Perform inference on the input tensor and return raw probabilities.
        """
        pass

    @abstractmethod
    def generate_explainability(self, tensor: torch.Tensor, target_label: str, original_image: Image.Image) -> bytes:
        """
        Generate explainability visualization (e.g., Grad-CAM) for a specific target label.
        """
        pass
