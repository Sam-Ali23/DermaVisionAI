import os
import uuid
import numpy as np
from PIL import Image

import torch
from torchvision import transforms

from .segmentation_loader import segmentation_service, device


seg_transform = transforms.Compose([
    transforms.Resize((256, 256)),
    transforms.ToTensor(),
])


def create_overlay(image_np, mask_np):
    image_np = image_np.copy()
    red_mask = np.zeros_like(image_np)
    red_mask[:, :, 0] = 255

    alpha = 0.35
    mask_3ch = np.stack([mask_np, mask_np, mask_np], axis=-1)

    overlay = np.where(
        mask_3ch > 0,
        (image_np * (1 - alpha) + red_mask * alpha).astype(np.uint8),
        image_np
    )
    return overlay


def run_segmentation(image_path: str, output_dir: str):
    image = Image.open(image_path).convert("RGB")
    original_size = image.size

    x = seg_transform(image).unsqueeze(0).to(device)

    with torch.no_grad():
        logits = segmentation_service.model(x)
        probs = torch.sigmoid(logits)
        pred_mask = (probs > 0.5).float()

    mask_np = pred_mask.squeeze().cpu().numpy().astype(np.uint8) * 255

    mask_img = Image.fromarray(mask_np).resize(original_size, Image.NEAREST)

    original_np = np.array(image)
    resized_mask_np = np.array(mask_img)
    binary_mask = (resized_mask_np > 0).astype(np.uint8) * 255

    overlay_np = create_overlay(original_np, binary_mask)
    overlay_img = Image.fromarray(overlay_np)

    unique_id = uuid.uuid4().hex
    mask_filename = f"{unique_id}_mask.png"
    overlay_filename = f"{unique_id}_overlay.png"

    mask_path = os.path.join(output_dir, mask_filename)
    overlay_path = os.path.join(output_dir, overlay_filename)

    mask_img.save(mask_path)
    overlay_img.save(overlay_path)

    return {
        "mask_filename": mask_filename,
        "overlay_filename": overlay_filename,
    }





