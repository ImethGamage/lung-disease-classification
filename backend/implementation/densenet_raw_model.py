import torch
import torch.nn as nn
from torchvision import models
from PIL import Image
import os
from typing import List, Dict, Any

from core.base_model import BaseModel

class DenseNetRawModel(BaseModel):
    """
    Concrete implementation of a basic DenseNet121 model for multi-label lung disease classification.
    Baseline model without correlation layers or optimized thresholds.
    """

    def __init__(self, num_classes: int = 7):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.classes = [
            "Pneumonia", "Effusion", "Infiltration", "Atelectasis", 
            "Nodule", "Pneumothorax", "Mass"
        ]
        self.num_classes = num_classes
        self.model = None
        
        self._build_architecture()

    def _build_architecture(self):
        """Builds the raw DenseNet architecture."""
        self.model = models.densenet121(weights=None)
        
        # Replace the classifier for multi-label output
        self.model.classifier = nn.Linear(
            self.model.classifier.in_features,
            self.num_classes
        )
        self.model.to(self.device)
        self.model.eval()

    def load_model(self, weights_path: str):
        """Loads model weights from the specified file."""
        if not os.path.exists(weights_path):
            print(f"Warning: Model weights not found at {weights_path}")
            return
            
        checkpoint = torch.load(weights_path, map_location=self.device)
        
        # Handle if user passes the wrapper dict or raw dict
        state_dict_to_load = checkpoint.get("model_state_dict", checkpoint)
        
        # Adapter to map Kaggle wrappers `backbone.` prefix back to plain architecture
        new_state_dict = {}
        for k, v in state_dict_to_load.items():
            if k.startswith("backbone."):
                new_state_dict[k.replace("backbone.", "")] = v
            else:
                new_state_dict[k] = v
                
        self.model.load_state_dict(new_state_dict, strict=False)
        self.model.eval()

    @torch.no_grad()
    def predict(self, tensor: torch.Tensor, original_image: Image.Image = None) -> List[Dict[str, Any]]:
        """
        Runs inference on the provided tensor and returns raw probabilities for each class.
        Includes modality validation to reject non-grayscale inputs.
        """
        import numpy as np
        if original_image is not None:
            img_np = np.array(original_image)
            is_invalid = False
            
            if len(img_np.shape) == 3:
                diff_rg = np.abs(img_np[:,:,0].astype(int) - img_np[:,:,1].astype(int))
                diff_rb = np.abs(img_np[:,:,0].astype(int) - img_np[:,:,2].astype(int))
                if np.mean(diff_rg) > 10 or np.mean(diff_rb) > 10:
                    is_invalid = True
                else:
                    gray = np.mean(img_np, axis=2)
            else:
                gray = img_np
                
            if not is_invalid:
                if np.std(gray) < 15 or np.mean(gray) < 5 or np.mean(gray) > 250:
                    is_invalid = True

            if is_invalid:
                return [{
                    "label": "Invalid Chest X-ray Image",
                    "score": 1.0,
                    "threshold": 0.5
                }]
        tensor = tensor.unsqueeze(0).to(self.device)
        outputs = self.model(tensor)
        
        probs = torch.sigmoid(outputs)[0].cpu().numpy()

        results = []
        for label, score in zip(self.classes, probs):
            results.append({
                "label": label,
                "score": round(float(score), 4)
            })
            
        results.sort(key=lambda x: x["score"], reverse=True)
        return results

    def generate_explainability(self, tensor: torch.Tensor, target_label: str, original_image: Image.Image) -> bytes:
        """
        Grad-CAM is not enabled for the raw model.
        """
        return b""
