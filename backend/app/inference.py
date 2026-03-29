import torch
from torchvision import transforms
from PIL import Image, ImageFile

from .model_loader import model_service, device
from .utils import safe_map, lesion_to_binary

ImageFile.LOAD_TRUNCATED_IMAGES = True

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406],
                         [0.229, 0.224, 0.225])
])


def predict_case(image_path: str, age: int, sex: str, location: str):
    img = Image.open(image_path).convert("RGB")
    x = transform(img).unsqueeze(0).to(device)

    age_norm = (float(age) - model_service.train_age_mean) / model_service.train_age_std
    sex_idx = safe_map(sex, model_service.sex_to_idx)
    loc_idx = safe_map(location, model_service.location_to_idx)

    meta = torch.tensor([[age_norm, float(sex_idx), float(loc_idx)]], dtype=torch.float32).to(device)

    with torch.no_grad():
        lesion_logits, binary_logits = model_service.model(x, meta)

        lesion_probs = torch.softmax(lesion_logits, dim=1)
        lesion_idx = torch.argmax(lesion_probs, dim=1).item()
        lesion_conf = lesion_probs[0, lesion_idx].item()

        binary_prob = torch.sigmoid(binary_logits).item()

    lesion_name = model_service.lesion_classes[lesion_idx]

    return {
        "lesion_type": lesion_name,
        "lesion_confidence": round(lesion_conf, 4),
        "binary_prediction": lesion_to_binary(lesion_name),
        "binary_confidence": round(binary_prob, 4),
    }