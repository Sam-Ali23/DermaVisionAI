def safe_map(value: str, mapping: dict) -> int:
    value = str(value).strip().lower()
    return mapping.get(value, mapping.get("unknown", 0))


def lesion_to_binary(lesion: str) -> str:
    malignant = {"AK", "BCC", "MEL", "SCC"}
    return "Malignant" if lesion.upper() in malignant else "Benign"