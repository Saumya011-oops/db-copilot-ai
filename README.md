# DB Copilot AI

DB Copilot AI is a premium, enterprise-grade "Database Operating System" designed to simplify database exploration and querying using Natural Language to SQL generation.

Built with a high-performance **React + Vite** frontend and a robust **FastAPI + SQLAlchemy** backend, it allows developers and analysts to instantly connect to PostgreSQL databases, ask questions in plain English, and view rich data grids and charts with AI-powered reasoning and schema insights.

## Features

- **Natural Language to SQL:** Ask complex questions about your data in plain English. The AI generates accurate, optimized SQL queries and explains its reasoning.
- **Smart Data Visualization:** Automatically generates the most appropriate chart (Bar, Line, Pie) using Recharts based on the query results.
- **Interactive Query Workspace:** A 3-panel intelligent IDE featuring:
  - Smart natural language input with `Cmd+Enter` execution
  - CodeMirror-based SQL editor for manual query refinement
  - AI reasoning panel displaying insights, joined tables, and optimization tips
- **Data Grid:** A robust results table supporting column sorting, filtering, row-count virtualization, and CSV export.
- **Prisma-style Schema Explorer:** Expandable tree detailing schema relationships, data types, and primary/foreign keys.
- **Connection Management:** Supabase-style connection interface, handling both URI and manual host/port entries with real-time testing and local storage.
- **Premium Design System:** Dark-mode first design utilizing Tailwind CSS, Framer Motion for micro-animations, and glassmorphism elements.

## Tech Stack

**Frontend:**
- React 18 & Vite
- TypeScript
- Tailwind CSS & shadcn/ui inspired design system
- Framer Motion (Animations)
- Zustand (State Management with Persistence)
- Axios (API Client)
- CodeMirror (SQL Editing)
- Recharts (Dynamic Charting)

**Backend:**
- Python 3.10+
- FastAPI (REST API)
- SQLAlchemy (Database connection and schema introspection)
- Google Gemini AI (Natural language to SQL generation)
- PyJWT & Passlib (Authentication)
- Uvicorn (ASGI server)

## Getting Started

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- PostgreSQL server (local or remote)
- Google Gemini API Key

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows use: .venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment variables:
   Create a `.env` file in the `backend` directory based on the following template:
   ```env
   SECRET_KEY=your_secret_jwt_key
   DATABASE_URL=postgresql://user@localhost:5432/yourdb  # Default connection
   GEMINI_API_KEY=your_google_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   ENCRYPTION_KEY=your_fernet_encryption_key_for_saved_connections
   CORS_ORIGINS=["http://localhost:5173", "http://127.0.0.1:5173"]
   ```
5. Start the FastAPI server:
   ```bash
   python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

### 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Usage
1. Open `http://localhost:5173` in your browser.
2. Sign up or log in.
3. Add a new database connection either manually or using a PostgreSQL URI.
4. Navigate to the Query Workspace and ask a question!
