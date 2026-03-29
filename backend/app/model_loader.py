import os
import torch
import torch.nn as nn
from torchvision import models
from dotenv import load_dotenv

load_dotenv()

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")


class ClinicalFusionModel(nn.Module):
    def __init__(self, num_lesion_classes: int):
        super().__init__()

        backbone = models.resnet18(weights=None)
        self.image_encoder = nn.Sequential(*list(backbone.children())[:-1])

        self.meta_mlp = nn.Sequential(
            nn.Linear(3, 32),
            nn.ReLU(),
            nn.Linear(32, 64),
            nn.ReLU()
        )

        self.fusion = nn.Sequential(
            nn.Linear(512 + 64, 256),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(256, 128),
            nn.ReLU()
        )

        self.lesion_head = nn.Linear(128, num_lesion_classes)
        self.binary_head = nn.Linear(128, 1)

    def forward(self, image, meta):
        img_feat = self.image_encoder(image).flatten(1)
        meta_feat = self.meta_mlp(meta)
        fused = torch.cat([img_feat, meta_feat], dim=1)
        fused = self.fusion(fused)

        lesion_logits = self.lesion_head(fused)
        binary_logits = self.binary_head(fused)
        return lesion_logits, binary_logits


class ModelService:
    def __init__(self):
        model_path = os.getenv("MODEL_PATH", "./models/best_clinical_fusion_model.pth")
        checkpoint = torch.load(model_path, map_location=device)

        self.lesion_classes = checkpoint["lesion_classes"]
        self.sex_classes = checkpoint["sex_classes"]
        self.location_classes = checkpoint["location_classes"]
        self.train_age_mean = checkpoint["train_age_mean"]
        self.train_age_std = checkpoint["train_age_std"]

        self.sex_to_idx = {name: i for i, name in enumerate(self.sex_classes)}
        self.location_to_idx = {name: i for i, name in enumerate(self.location_classes)}

        self.model = ClinicalFusionModel(len(self.lesion_classes)).to(device)
        self.model.load_state_dict(checkpoint["model_state_dict"])
        self.model.eval()


model_service = ModelService()