# Krishi Mitra

## Project Overview
Krishi Mitra is a multilingual smart-farming platform that pairs a React/Vite frontend with a FastAPI backend to deliver crop recommendations, fertilizer advice, weather-driven alerts, and disease diagnostics powered by machine-learning models.

## Features
- **Crop Recommendation**: Collects soil and climate inputs in `CropRecommendation.tsx` and calls the `/crop_predict/predict` endpoint powered by `NBClassifier.pkl`.
- **Fertilizer Advisor**: Sends crop and soil attributes from `FertilizerRecommendation.tsx` to `/fertilizer_predict/predict`, returning mapped fertilizer names from `fertname_dict.joblib`.
- **Disease Detection**: Uploads images via `DiseaseDetection.tsx` to `/crop_disease/detect-disease`, which runs `services/crop_disease_detection.py` with the `trained_model.keras` classifier.
- **Weather & Risk Dashboard**: Fetches localized weather intelligence through `/weather` endpoints and surfaces alerts in `RiskDashboard.tsx`.
- **Localized Advisory Hub**: Presents region-specific farming guidance, seasonal alerts, and crop insights in `LocalizedAdvisory.tsx`.
- **AI Knowledge Assistant**: `Chatbot.tsx` integrates the `/api/v1/rag` LangGraph pipeline (embeddings, Pinecone retrieval, Gemini generation) for multilingual, source-cited agricultural answers.
- **Secure Access**: Uses JWT auth middleware from `core/security.py`, enforced across protected routers.

## Architecture
```mermaid
flowchart LR
    subgraph Frontend [Frontend (Vite + React)]
        UI[Feature Components\nCropRecommendation.tsx\nFertilizerRecommendation.tsx\nDiseaseDetection.tsx\nRiskDashboard.tsx]
        i18n[i18next\nlocales/en|hi|te]
    end

    subgraph Backend [Backend (FastAPI)]
        Auth[routers/auth.py\nJWT issuance]
        CropRec[routers/crop_predict.py\nNBClassifier.pkl]
        FertRec[routers/fertilizer_predict.py\nxgb_pipeline.joblib\nfertname_dict.joblib]
        Disease[routers/crop_disease.py\nservices/crop_disease_detection.py]
        Weather[routers/weather.py\nservices/weather.py]
        RAG[routers/rag.py\nLangGraph pipeline]
    end

    subgraph Data[Persistence & External]
        Mongo[(MongoDB\nusers_collection)]
        WeatherAPI[Weather APIs]
        Pinecone[(Pinecone Vector DB)]
        LLM[(Gemini/GPT LLM)]
    end

    UI -->|REST fetch| Auth
    UI --> CropRec
    UI --> FertRec
    UI --> Disease
    UI --> Weather
    UI -->|Query| RAG
    i18n --> UI

    Auth --> Mongo
    CropRec --> Mongo
    FertRec --> Mongo
    Disease --> Mongo
    Weather --> WeatherAPI
    RAG --> Pinecone
    RAG --> LLM
    Pinecone -.-> Mongo
```

## Multilingual Support
- **Locale Files**: Strings reside under `frontend/src/locales/{lang}/common.json`.
- **Dynamic Copy**: Components call `useTranslation()` and keys such as `crop_recommendation.farming_tips` to retrieve localized arrays and strings.
- **Extensibility**: Add new languages by creating a folder in `frontend/src/locales/`, registering it in the i18n config, and translating the shared keys.

## Getting Started
- **Install dependencies**: `npm install`
- **Run development server**: `npm run dev`
- **Environment variables**: Create `.env` with `VITE_API_BASE` pointing to the FastAPI host (defaults to `http://127.0.0.1:8000`).

## Backend Setup
- **Install dependencies**:
  ```bash
  pip install -r backend/requirements.txt
  ```
- **Environment**: Copy `backend/.env.example` to `.env` and fill MongoDB, JWT, Pinecone, and Gemini credentials (see `backend/core/config.py`).
- **Run server**:
  ```bash
  uvicorn backend.main:app --reload
  ```

## Key API Endpoints
- **Authentication** (`/auth`): Register, login, and manage JWT tokens used by protected routes.
- **Crop Recommendation** (`/crop_predict/predict`): Accepts `N`, `P`, `K`, `temperature`, `humidity`, `ph`, `rainfall`; returns `predicted_crop` and authenticated farmer email.
- **Fertilizer Advisor** (`/fertilizer_predict/predict`): Accepts soil/crop telemetry; responds with fertilizer name via the XGBoost pipeline.
- **Disease Detection** (`/crop_disease/detect-disease`): Multipart image upload returning prediction metadata and confidence scores.
- **Weather Intelligence** (`/weather/**`): Provides user-specific and query-based forecasts plus generated farm alerts.
- **RAG Assistant** (`/api/v1/rag/query`): Processes natural-language agronomy questions via LangGraph, Pinecone, and Gemini/GPT.

## Testing & Verification
- **Frontend linting**: `npm run lint`
- **Frontend tests** (if configured): `npm run test`
- **Backend lint/tests**: Add `pytest` or `ruff` scripts as needed; run manually once configured.
- **API docs**: Visit `http://127.0.0.1:8000/docs` for interactive Swagger testing of FastAPI endpoints.
