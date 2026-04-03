# Multi-Label Lung Disease Detection System

This project is a Final Year Project (FYP) that detects lung diseases from Chest X-ray images using Deep Learning and provides Explainable AI (Grad-CAM) visualizations.

## Project Structure
- `frontend/`: React + Vite + Tailwind CSS application.
- `backend/`: FastAPI + PyTorch application.

## Prerequisites
- Node.js (v16+)
- Python (v3.8+)

## Setup

### 1. Backend
Navigate to the `backend` folder and install dependencies:
```bash
cd backend
pip install -r requirements.txt
```

### 2. Frontend
Navigate to the `frontend` folder and install dependencies:
```bash
cd frontend
npm install
```

## Running the Application

### Start Backend
In a terminal, run:
```bash
cd backend
uvicorn main:app --reload
```
The API will be available at `http://localhost:8000`.

### Start Frontend
In a new terminal, run:
```bash
cd frontend
npm run dev
```
The UI will be available at `http://localhost:5173` (or port 3000 if configured).

## Features
- **Dashboard**: System overview and stats.
- **Prediction**: Drag & drop X-ray images for multi-label disease detection.
- **Explainability**: Visualize Grad-CAM heatmaps for model focus areas.
- **History**: View past predictions.

## Notes for Evaluator
- The current model is a **placeholder** for demonstration purposes. It returns simulated probabilities.
- To integrate the real model, update `backend/model.py` with your trained PyTorch `.pth` file loading logic.
