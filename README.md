# 🛡️ DRISHTI: Disaster Risk Intelligence & Tactical Decision Support System

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19.0-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC.svg)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Backend-Express.js-black.svg)](https://expressjs.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red.svg)]()

> **National Disaster Management Authority (NDMA) & NER-EOC Shillong Hub**  
> SIH Emergency Decision Support System for Real-Time Multi-Hazard Warning, Inundation Intelligence, and Citizen Safe Routing across the 8 North Eastern States.

---

## ⚡ Quick Start: 1-Click Launch

| Platform | One-Click Command |
|---|---|
| **Linux / macOS** | `./run.sh` |
| **Windows** | Double-click `run.bat` or run `run.bat` in Command Prompt |
| **VS Code** | Press <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>B</kbd> (Runs configured *"Run Project"* task) |

---

## 🌐 Ports & Access URLs

Once launched, the system runs on:

| Service | Port | URL | Description |
|---|---|---|---|
| **DRISHTI Web App & API** | **`3000`** | **[http://localhost:3000](http://localhost:3000)** | **Main Full-Stack Command Center (React 19 + Express API + Spatial DB)** |
| *Python FastAPI (Optional)* | `8000` | `http://localhost:8000` | Optional Python Geospatial Microservice (`backend/main.py`) |
| *Streamlit Console (Optional)* | `8501` | `http://localhost:8501` | Optional Python Streamlit Console (`app.py`) |

---

## 🛠️ Project Architecture & Tech Stack

### 1. Main Full-Stack Application (Node.js & TypeScript)
* **Main Entry File**: `server.ts` (Dev/API) & `index.js` (Root launcher shim)
* **Client Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion (Framer), Lucide-react, Leaflet GIS mapping
* **Server Backend**: Express.js REST API with Vite middleware integration in development mode
* **Database & Geospatial Engine**: Embedded relational SQLite with `sql.js`, spatial indexing, PostGIS coordinate transformations
* **AI & Machine Learning**: Google Gemini Generative AI SDK (`@google/genai`) for multi-lingual CAP 1.2 emergency bulletins and tactical situation reports

### 2. Analytical Microservice (Python - Optional)
* **FastAPI Service**: `backend/main.py`
* **Streamlit Console**: `app.py`
* **Dependencies**: `requirements.txt` (FastAPI, Uvicorn, Shapely, GeoPandas, PyProj, Scikit-learn, NetworkX, Streamlit)

---

## 📦 Manual Installation & Execution

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher

### Step-by-Step

1. **Clone or Navigate to the Project Root**:
   ```bash
   cd /path/to/project
   ```

2. **Install Node Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   ```bash
   cp .env.example .env
   ```
   *(Optional: configure `GEMINI_API_KEY` for server-side AI situation synthesis).*

4. **Launch Development Server**:
   ```bash
   npm run dev
   ```
   Open your browser at **`http://localhost:3000`**.

5. **Build for Production**:
   ```bash
   npm run build
   ```

6. **Start Production Server**:
   ```bash
   npm start
   ```

---

## 📋 Available NPM Scripts

| Script | Command | Action |
|---|---|---|
| `npm run dev` | `tsx server.ts` | Starts full-stack Express server with Vite middleware on port 3000 |
| `npm start` | `node index.js` | Runs production server or boots tsx launcher |
| `npm run build` | `vite build && esbuild ...` | Compiles client assets and bundles server to `dist/server.cjs` |
| `npm run lint` | `tsc --noEmit` | Runs TypeScript static type checking |
| `npm run preview` | `vite preview` | Previews static Vite bundle |

---

## 🐍 Optional Python Microservice (FastAPI & Streamlit)

If you wish to run the auxiliary Python analytics microservices:

1. **Create and activate a virtual environment**:
   ```bash
   python3 -m venv venv
   source venv/bin/activate    # On Windows: venv\Scripts\activate
   ```

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run FastAPI Backend (Port 8000)**:
   ```bash
   uvicorn backend.main:app --reload --port 8000
   ```

4. **Run Streamlit Dashboard (Port 8501)**:
   ```bash
   streamlit run app.py --server.port 8501
   ```

---

## ⚙️ Environment Configuration (`.env.example`)

```ini
# Server Port & Mode
PORT=3000
ENVIRONMENT=development
LOG_LEVEL=INFO

# API Base URL
VITE_API_BASE_URL=/api

# Database Configuration (Optional PostGIS / PostgreSQL)
DATABASE_URL=postgresql://drishti_admin:secure_password@localhost:5432/drishti_spatial_db
POSTGIS_ENABLED=true

# Google Gemini API Key (Server-Side)
GEMINI_API_KEY=
```

---

## 🚀 Key DRISHTI Features

- 🛰️ **Synthetic Aperture Radar (SAR) Inundation Mapping**: Sentinel-1 dual-polarization water extent identification
- ⚠️ **OASIS-CAP v1.2 Multi-Lingual Warning Engine**: Real-time broadcasts in English, Hindi, Assamese, Bengali, Manipuri, and Bodo
- 🛡️ **Nearest Safe Refuge & Shelter Guidance**: Topographical safety score ranking, bed capacity, and real-time clearance routing
- 🌊 **IoT River Telemetry Monitoring**: Real-time sensor alerts (Discharge, Stage, Anomaly isolation)
- 🗺️ **Interactive Leaflet Geospatial View**: Multi-layer vector polygons, corridor clearances, and population-at-risk heatmaps
- 🤖 **AI Situation Reports**: Automated DEOC briefing synthesis via Google Gemini
