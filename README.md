# YumRush

Online food ordering platform. This repository contains the **Spring Boot** backend (`backend/`) with JWT authentication, MySQL persistence, and REST APIs.

## Backend (Spring Boot)

See **[backend/README.md](backend/README.md)** for setup, API overview, default admin account, and how to publish the project to GitHub.

## Frontend (React + TypeScript)

The SPA lives in **`frontend/`** (Vite, React Router, Axios, Tailwind). With the API on port **8081**, run `npm install` and `npm run dev` inside `frontend/` — Vite proxies `/api` to the backend. Optional: set `VITE_API_BASE_URL` in a `.env` file to call the API without the proxy. CORS for browser requests is configured in the backend (`yumrush.cors.allowed-origins` / `YUMRUSH_CORS_ORIGINS`).

## Submitting your assignment

1. Create a new repository on [GitHub](https://github.com/new).
2. From the repository root:

   ```powershell
   git init
   git add .
   git commit -m "Initial commit: YumRush Spring Boot backend"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

3. Submit the **HTTPS clone URL** of that repository (for example `https://github.com/your-username/yumrush.git`).
