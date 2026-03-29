from pydantic import BaseModel


class PredictionResponse(BaseModel):
    lesion_type: str
    lesion_confidence: float
    binary_prediction: str
    binary_confidence: float
    input_age: int
    input_sex: str
    input_location: str
    filename: str