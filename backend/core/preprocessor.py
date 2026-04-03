from torchvision import transforms
from PIL import Image
import torch

class ImagePreprocessor:
    """
    Handles all image preprocessing tasks including resizing, normalization, and tensor conversion.
    Strictly follows Single Responsibility Principle (SRP).
    """
    
    def __init__(self, target_size: tuple = (224, 224)):
        self.target_size = target_size
        self._build_pipeline()

    def _build_pipeline(self):
        """Builds the transformation pipeline using torchvision."""
        self.pipeline = transforms.Compose([
            transforms.Resize(self.target_size),
            transforms.ToTensor(),
            transforms.Normalize(
                mean=[0.485, 0.456, 0.406],
                std=[0.229, 0.224, 0.225]
            )
        ])

    def preprocess(self, image: Image.Image) -> torch.Tensor:
        """
        Takes a PIL image and returns a preprocessed tensor ready for model inference.
        """
        # Ensure image is RGB (handle potential grayscale inputs)
        if image.mode != "RGB":
            image = image.convert("RGB")
            
        return self.pipeline(image)
