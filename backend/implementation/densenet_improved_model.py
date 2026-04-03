import torch
import torch.nn as nn
import torch.nn.functional as F

from torchvision import models
from PIL import Image
import cv2
import numpy as np
import os


from core.base_model import BaseModel

class SEBlock(nn.Module):
    def __init__(self, channels, reduction=16):
        super().__init__()
        self.pool = nn.AdaptiveAvgPool2d(1) # Global average pooling to get 1 value per channel
        # Bottleneck layers to learn which channels are most important
        self.fc = nn.Sequential(
            nn.Linear(channels, channels // reduction), # Reduce channels
            nn.ReLU(inplace=True), # Activation
            nn.Linear(channels // reduction, channels), # Expand back to original channels
            nn.Sigmoid() # Scale channel weights between 0 and 1
        )

    def forward(self, x):
        b, c, _, _ = x.size() # Get batch size and channels
        y = self.pool(x).view(b, c) # Squeeze spatial info into channel descriptor
        y = self.fc(y).view(b, c, 1, 1) # Excitation weights for each channel
        return x * y # Recalibrate spatial features with channel weights

class LabelCorrelationLayer(nn.Module):
    def __init__(self, num_classes):
        super().__init__()
        self.correlation = nn.Parameter(torch.zeros(num_classes, num_classes)) # Learnable correlation matrix for disease co-occurrence
        self.alpha = nn.Parameter(torch.tensor(0.1)) # Scaling factor for correlation impact

    def forward(self, logits):
        corr = torch.tanh(self.correlation) # Keep correlation values bounded
        corr = corr - torch.diag(torch.diag(corr)) # Remove self-correlation (diagonal)
        return logits + self.alpha * torch.matmul(logits, corr) # Adjust predictions based on co-occurring diseases

class DenseNetImprovedModel(BaseModel):
    """
    Improved implementation with DenseNet121, Label Correlation Layer,
    optimized thresholds, and clean co-existing detection.
    """

    def __init__(self, num_classes: int = 7):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

        self.classes = [
            "Pneumonia", "Effusion", "Infiltration", "Atelectasis",
            "Nodule", "Pneumothorax", "Mass"
        ]

        self.num_classes = num_classes
        self.model = None
        self.gradients = None
        self.activations = None

        # Default thresholds (overridden if checkpoint contains optimized ones)
        self.thresholds = [0.5] * self.num_classes

        self._build_architecture()
        self._register_hooks()

    def _build_architecture(self):
        backbone = models.densenet121(weights=None) # Load DenseNet121 base architecture
        in_features = backbone.classifier.in_features # Get input size for final classifier

        class DenseNetWithSE(nn.Module):
            def __init__(self, backbone_model, num_cls):
                super().__init__()
                self.features = backbone_model.features # Standard DenseNet feature extractor
                self.se = SEBlock(1024) # Inject Squeeze-and-Excitation block
                self.classifier = nn.Linear(in_features, num_cls) # Final linear layer for disease classes

            def forward(self, x):
                x = self.features(x) # Extract features
                x = self.se(x) # Apply SE block attention
                x = F.relu(x, inplace=True) # Activation
                x = F.adaptive_avg_pool2d(x, (1, 1)) # Global pooling
                x = torch.flatten(x, 1) # Flatten for linear layer
                x = self.classifier(x) # Multi-label classification output
                return x

        model_with_se = DenseNetWithSE(backbone, self.num_classes)

        self.model = nn.Sequential(model_with_se, LabelCorrelationLayer(self.num_classes))
        self.model.to(self.device)
        self.model.eval()

    def _register_hooks(self):
        if self.model:
            target_layer = self.model[0].features[-1] # Target last conv layer for Grad-CAM
            target_layer.register_forward_hook(self.save_activation) # Hook forward pass to save feature maps
            target_layer.register_full_backward_hook(self.save_gradient) # Hook backward pass to save gradients

    def save_activation(self, module, input, output):
        self.activations = output.detach()

    def save_gradient(self, module, grad_input, grad_output):
        self.gradients = grad_output[0].detach()

    def load_model(self, weights_path: str):
        if not os.path.exists(weights_path):
            print(f"Warning: Model weights not found at {weights_path}")
            return

        checkpoint = torch.load(weights_path, map_location=self.device)

        # Handle wrapper states properly
        state_dict_to_load = checkpoint.get("model_state_dict", checkpoint)
        self.model.load_state_dict(state_dict_to_load, strict=False)

        # Threshold tuning explicitly disabled per user request
        # self.thresholds defaults to [0.5] * self.num_classes from __init__

        self.model.eval()

    @torch.no_grad()
    def predict(self, tensor: torch.Tensor, original_image: Image.Image = None):
        if original_image is not None:
            img_np = np.array(original_image)
            is_invalid = False # Flag to detect invalid/non-radiology images
            
            if len(img_np.shape) == 3:
                # Use int to prevent underflow wrapping on uint8 calculations
                diff_rg = np.abs(img_np[:, :, 0].astype(int) - img_np[:, :, 1].astype(int))
                diff_rb = np.abs(img_np[:, :, 0].astype(int) - img_np[:, :, 2].astype(int))
                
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
                return {
                    "detected": ["Invalid Chest X-ray Image"],
                    "coexisting": False,
                    "predictions": [{
                        "label": "Invalid Chest X-ray Image",
                        "score": 1.0,
                        "threshold": 0.5
                    }]
                }

        tensor = tensor.unsqueeze(0).to(self.device) # Add batch dimension
        outputs = self.model(tensor) # Get model logits
        
        probs = torch.sigmoid(outputs)[0].cpu().numpy() # Sigmoid for independent 0-1 probabilities per class

        detected = []
        all_predictions = []

        for i, (label, score) in enumerate(zip(self.classes, probs)):

            threshold = self.thresholds[i] if isinstance(self.thresholds, list) else 0.5

            all_predictions.append({
                "label": label,
                "score": round(float(score), 4),
                "threshold": round(float(threshold), 4)
            })

    # Check if score is greater than threshold
            if score >= threshold:
                detected.append({
                    "label": label,
                    "score": round(float(score), 4)
                })

        all_predictions.sort(key=lambda x: x["score"], reverse=True) # Sort predictions by highest score

        if len(detected) == 0: # If no disease score passes its threshold

            all_predictions.insert(0, {
                "label": "No Finding",
                "score": 1.0,
                "threshold": 0.5
            })
            return {
                "detected": ["No Finding"],
                "coexisting": False,
                "predictions": all_predictions
            }

        detected.sort(key=lambda x: x["score"], reverse=True)

        return {
            "detected": [d["label"] for d in detected],
            "coexisting": len(detected) > 1,
            "predictions": all_predictions
        }

# This function generates the GRAD-CAM heatmaps

    def generate_explainability(self, tensor: torch.Tensor, target_label: str, original_image: Image.Image) -> bytes:
        try:
            if target_label not in self.classes:
                return b""

            idx = self.classes.index(target_label)
            input_tensor = tensor.unsqueeze(0).to(self.device)
            input_tensor.requires_grad = True

            output = self.model(input_tensor) # Forward pass with gradients enabled
            self.model.zero_grad() # Clear any existing gradients

            score = output[0, idx] # Get the specific logit for the target disease
            score.backward() # Backpropagate to calculate gradients

            if self.activations is None or self.gradients is None:
                return b""

            weights = torch.mean(self.gradients, dim=(2, 3))[0] # Global average pool gradients for feature map weights
            
            cam = torch.zeros(self.activations.shape[2:], device=self.device) # Initialize Grad-CAM heatmap

            for i, w in enumerate(weights):
                cam += w * self.activations[0, i] # Weighted sum of feature maps

            cam = torch.relu(cam)
            cam -= cam.min()
            cam_max = cam.max()
            if cam_max > 0:
                cam /= cam_max

            cam = cam.cpu().detach().numpy()
            cam = cv2.resize(cam, original_image.size)

            img_np = np.array(original_image)

            if len(img_np.shape) == 2:
                img_np = cv2.cvtColor(img_np, cv2.COLOR_GRAY2RGB)
            elif img_np.shape[2] == 4:
                img_np = cv2.cvtColor(img_np, cv2.COLOR_RGBA2RGB)

            img_bgr = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)
            heatmap = cv2.applyColorMap(np.uint8(255 * cam), cv2.COLORMAP_JET)

            if heatmap.shape != img_bgr.shape:
                heatmap = cv2.resize(heatmap, (img_bgr.shape[1], img_bgr.shape[0])) # Resize heatmap to match image size

            overlay = cv2.addWeighted(img_bgr, 0.6, heatmap, 0.4, 0) # Blend Original X-ray (60%) with Heatmap (40%)
            _, buffer = cv2.imencode(".png", overlay) # Encode back to PNG format

            return buffer.tobytes()

        except Exception as e:
            print(f"Grad-CAM Error: {str(e)}")
            return b""