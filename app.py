import io
import base64
import random
import numpy as np
from PIL import Image
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers

app = FastAPI(title="Multi-Disease ML Diagnosis System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def create_chest_xray_model():
    model = keras.Sequential([
        layers.Input(shape=(224, 224, 3)),
        layers.Conv2D(32, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(64, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(64, (3, 3), activation='relu'),
        layers.Flatten(),
        layers.Dense(64, activation='relu'),
        layers.Dense(2, activation='softmax')
    ])
    return model

def create_fundus_model():
    model = keras.Sequential([
        layers.Input(shape=(224, 224, 3)),
        layers.Conv2D(32, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(64, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(128, (3, 3), activation='relu'),
        layers.Flatten(),
        layers.Dense(128, activation='relu'),
        layers.Dense(5, activation='softmax')
    ])
    return model

def create_skin_model():
    model = keras.Sequential([
        layers.Input(shape=(224, 224, 3)),
        layers.Conv2D(32, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(64, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(128, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Flatten(),
        layers.Dense(128, activation='relu'),
        layers.Dense(3, activation='softmax')
    ])
    return model

def generate_simulated_heatmap(width=224, height=224):
    heatmap = np.random.rand(height, width)

    center_x, center_y = random.randint(50, width-50), random.randint(50, height-50)
    y_coords, x_coords = np.ogrid[:height, :width]
    mask = (x_coords - center_x)**2 + (y_coords - center_y)**2 <= 40**2
    heatmap[mask] += 0.5

    heatmap = np.clip(heatmap, 0, 1)

    heatmap_colored = np.zeros((height, width, 3), dtype=np.uint8)
    heatmap_colored[:, :, 0] = (heatmap * 255).astype(np.uint8)
    heatmap_colored[:, :, 2] = ((1 - heatmap) * 100).astype(np.uint8)

    heatmap_img = Image.fromarray(heatmap_colored, mode='RGB')

    buffered = io.BytesIO()
    heatmap_img.save(buffered, format="PNG")
    img_base64 = base64.b64encode(buffered.getvalue()).decode('utf-8')

    return f"data:image/png;base64,{img_base64}"

def get_mock_prediction(image_data: bytes, diagnosis_type: str):

    try:
        image = Image.open(io.BytesIO(image_data))
        image = image.convert('RGB')
        image = image.resize((224, 224))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image format: {str(e)}")

    if diagnosis_type == 'chest_xray':
        model = create_chest_xray_model()

        outcomes = [
            "Normal - No Pneumonia Detected",
            "Pneumonia Detected - Mild",
            "Pneumonia Detected - Moderate",
            "Pneumonia Detected - Severe"
        ]
        diagnosis = random.choice(outcomes)

    elif diagnosis_type == 'fundus':
        model = create_fundus_model()

        outcomes = [
            "No Diabetic Retinopathy",
            "Mild Diabetic Retinopathy",
            "Moderate Diabetic Retinopathy",
            "Severe Diabetic Retinopathy",
            "Proliferative Diabetic Retinopathy"
        ]
        diagnosis = random.choice(outcomes)

    elif diagnosis_type == 'skin':
        model = create_skin_model()

        outcomes = [
            "Benign Lesion - No Melanoma",
            "Suspicious Lesion - Biopsy Recommended",
            "Melanoma Detected - Immediate Consultation Required"
        ]
        diagnosis = random.choice(outcomes)

    else:
        raise HTTPException(status_code=400, detail="Invalid diagnosis type")

    confidence = round(random.uniform(0.70, 0.99), 2)

    heatmap_base64 = generate_simulated_heatmap()

    return {
        "diagnosis": diagnosis,
        "confidence": confidence,
        "heatmap": heatmap_base64,
        "model_type": diagnosis_type
    }

class PredictionResponse(BaseModel):
    diagnosis: str
    confidence: float
    heatmap: str
    model_type: str

@app.post("/predict/image", response_model=PredictionResponse)
async def predict_image(
    file: UploadFile = File(...),
    diagnosis_type: str = Form(...)
):

    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")

    valid_types = ['chest_xray', 'fundus', 'skin']
    if diagnosis_type not in valid_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid diagnosis_type. Must be one of: {', '.join(valid_types)}"
        )

    image_data = await file.read()

    if len(image_data) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 10MB limit")

    result = get_mock_prediction(image_data, diagnosis_type)

    return result

@app.get("/")
async def root():
    return {
        "message": "Multi-Disease ML Diagnosis System API",
        "version": "1.0.0",
        "endpoints": {
            "predict": "/predict/image (POST)"
        },
        "supported_diagnoses": [
            "chest_xray - Pneumonia Detection",
            "fundus - Diabetic Retinopathy Detection",
            "skin - Melanoma Detection"
        ]
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
