# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


## Tech Stack
- **Frontend:** React (Vite), React Router
- **Backend:** FastAPI (Python)
- **Database:** MongoDB
- **AI:** Google Gemini API
- **Auth:** JWT-based login/register with bcrypt password hashing                         

## Features
- Upload a requirement document (PDF, Word, or plain text)
- AI-generated analysis: summary, acceptance criteria, APIs, DB schema, tasks, missing requirements/edge cases
- Auto-generated sequence diagram (Mermaid.js) and complexity estimate
- Analysis history saved and viewable ("My Analyses")
- User authentication (register/login) with protected routes

## Project Structure

AI-Development-Assistant/
├── frontend/ # React app (Vite)
│ └── src/
│ ├── components/
│ └── pages/
├── backend/ # FastAPI app
│ └── main.py
└── README.md

## Setup

### Backend

cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

Create a `.env` file in `backend/` with:

GEMINI_API_KEY=your_key_here
MONGODB_URI=mongodb://localhost:27017
JWT_SECRET_KEY=your_secret_here

Run:

uvicorn main:app --reload


### Frontend

cd frontend
npm install
npm run dev


## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Create a new user account |
| POST | `/login` | Log in, returns JWT token |
| POST | `/upload` | Upload a document, get AI analysis |
| GET | `/analyses` | List all saved analyses |

## Status
Module 1 (Requirement Analyzer) — core features complete: file upload/parsing, AI analysis, database storage, authentication, protected routes. Modules 2 (Tester) and 3 (Sprint Dashboard) planned next, reusing the same auth/AI/database patterns built here.

Save it, then commit and push:

git add .
git commit -m "Add README and requirements.txt"
git push
