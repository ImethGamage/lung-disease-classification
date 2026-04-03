from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi import APIRouter
import os
import io
import sqlite3
import json
from datetime import datetime

# Import Core Components
from core.preprocessor import ImagePreprocessor

# Import Concrete Models
from implementation.densenet_raw_model import DenseNetRawModel
from implementation.densenet_improved_model import DenseNetImprovedModel

# Import Services
from services.prediction_service import PredictionService
from services.gradcam_service import GradCAMService

# FastAPI application setup
app = FastAPI(
    title="Lung Disease Detection API",
    description="Backend for Multi-Label Lung Disease Detection (Refactored OOP Architecture with Multiple Models)",
    version="2.0.0"
)

# CORS configuration (frontend-backend communication)
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Service Initialization (Singleton Pattern Application)
# Initialize components once at startup
try:
    print("Initializing Deep Learning Models...")
    
    # 1. Image Preprocessor
    preprocessor = ImagePreprocessor()
    
    # 2. Raw DenseNet Model
    raw_model = DenseNetRawModel()
    RAW_MODEL_PATH = os.path.join(
        os.path.dirname(__file__),
        "models",
        "densenet_raw.pth"
    )
    if os.path.exists(RAW_MODEL_PATH):
        print(f"Loading raw model weights from {RAW_MODEL_PATH}")
        raw_model.load_model(RAW_MODEL_PATH)
    else:
        print(f"Warning: Raw model weights not found at {RAW_MODEL_PATH}. Using untrained model (fallback).")

    # 3. Improved DenseNet Model
    improved_model = DenseNetImprovedModel()
    IMPROVED_MODEL_PATH = os.path.join(
        os.path.dirname(__file__),
        "models",
        "densenet_improved.pth"
    )
    if os.path.exists(IMPROVED_MODEL_PATH):
        print(f"Loading improved model weights from {IMPROVED_MODEL_PATH}")
        improved_model.load_model(IMPROVED_MODEL_PATH)
    else:
        print(f"Warning: Improved model weights not found at {IMPROVED_MODEL_PATH}. Using untrained model (fallback).")

    # 4. Application Services (Inject Dependencies for both models)
    raw_prediction_service = PredictionService(raw_model, preprocessor, thresholds=0.5)
    improved_prediction_service = PredictionService(improved_model, preprocessor, thresholds=improved_model.thresholds)
    
    gradcam_service = GradCAMService(improved_model, preprocessor)
    
    print("System Initialized Successfully")
    
except Exception as e:
    print(f"Initialization Error: {e}")
    raise e

# Database Setup (NFR01 - Scalability & Persistence)
DB_FILE = "history.db"

def init_db():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS history
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  date TEXT,
                  filename TEXT,
                  model_type TEXT,
                  predictions TEXT)''')
    conn.commit()
    conn.close()

init_db()

def save_history(filename: str, model_type: str, result: dict):
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    date_str = datetime.now().isoformat()
    c.execute("INSERT INTO history (date, filename, model_type, predictions) VALUES (?, ?, ?, ?)",
              (date_str, filename, model_type, json.dumps(result.get("predictions", []))))
    conn.commit()
    conn.close()

def fetch_history():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute("SELECT date, filename, model_type, predictions FROM history ORDER BY id DESC LIMIT 10")
    rows = c.fetchall()
    conn.close()
    
    history_list = []
    for row in rows:
        history_list.append({
            "date": row[0],
            "filename": row[1],
            "model_type": row[2],
            "predictions": json.loads(row[3])
        })
    return history_list
api_router = APIRouter()

@api_router.get("/")
def read_root():
    return {"message": "Lung Disease Detection API is running (Dual Models)"}

# Endpoint 1: Raw Model Prediction
@api_router.post("/predict-raw")
def predict_raw(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image (NFR02 - Security)")

    # File size limit (10MB) to prevent DoS (NFR02 - Security)
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)
    if file_size > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 10MB limit")

    try:
        contents = file.file.read()
        
        # Delegate to RAW PredictionService
        result = raw_prediction_service.predict(contents)
        
        # (NFR01 - Only saving Improved Model data down below; Baseline omitted intentionally per requirement)
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Endpoint 2: Improved Model Prediction
@api_router.post("/predict-improved")
def predict_improved(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image (NFR02 - Security)")

    # File size limit (10MB) to prevent DoS (NFR02 - Security)
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)
    if file_size > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 10MB limit")

    try:
        contents = file.file.read()
        
        # Delegate to IMPROVED PredictionService
        result = improved_prediction_service.predict(contents)
        
        # Save to DB
        save_history(file.filename, "improved", result)
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Endpoint 3: Grad-CAM (Improved Model Only)
@api_router.post("/gradcam-improved")
def get_gradcam_improved(file: UploadFile = File(...), label: str = ""):
    if not label:
        raise HTTPException(status_code=400, detail="Label is required for Grad-CAM")

    try:
        contents = file.file.read()
        
        # Delegate to GradCAMService (which maps to Improved Model)
        heatmap_bytes = gradcam_service.generate(contents, label)
        
        return Response(content=heatmap_bytes, media_type="image/png")
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/history")
def get_history():
    return fetch_history()

@api_router.get("/dashboard-stats")
def get_dashboard_stats():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute("SELECT id, date, predictions FROM history ORDER BY id DESC")
    rows = c.fetchall()
    conn.close()
    
    total_scans = len(rows)
    total_confidence = 0
    recent_activity = []
    
    for idx, row in enumerate(rows):
        scan_id = row[0]
        date_str = row[1]
        try:
            preds = json.loads(row[2])
        except:
            preds = []
            
        top_pred = preds[0] if preds else {"label": "N/A", "score": 0}
        total_confidence += top_pred.get("score", 0)
        
        if idx < 5:
            label = top_pred.get("label", "N/A")
            score = top_pred.get("score", 0)
            status = "Normal" if label == "No Finding" else ("High Risk" if score > 0.8 else "Medium Risk")
            
            try:
                dt = datetime.fromisoformat(date_str).strftime("%Y-%m-%d")
            except:
                dt = date_str
                
            recent_activity.append({
                "id": str(scan_id),
                "date": dt,
                "result": f"{label} ({(score * 100):.1f}%)",
                "status": status
            })
            
    avg_confidence = f"{(total_confidence / total_scans * 100):.1f}%" if total_scans > 0 else "0.0%"
    
    return {
        "stats": [
            { "label": "Total Scans", "value": str(total_scans), "icon": "FileText", "color": "bg-blue-500" },
            { "label": "Diseases Supported", "value": "07", "icon": "Activity", "color": "bg-purple-500" },
            { "label": "Model Status", "value": "Active", "icon": "CheckCircle", "color": "bg-green-500" },
        ],
        "recentActivity": recent_activity
    }

# Mount API routes
app.include_router(api_router, prefix="/api")

# Serve frontend (React) for deployed application
STATIC_DIR = os.path.join("frontend", "dist")

if os.path.exists(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

    # SPA fallback for React routing
    @app.get("/{full_path:path}")
    async def serve_react_app(full_path: str):
        if full_path.startswith("api"):
            raise HTTPException(status_code=404, detail="Not Found")

        file_path = os.path.join(STATIC_DIR, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)

        return FileResponse(os.path.join(STATIC_DIR, "index.html"))
