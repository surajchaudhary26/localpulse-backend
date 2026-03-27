## Herbal Recognition Platform

Full-stack AI web app for identifying herbs from images, exploring herbal details, and chatting with an AI herbal assistant.

### Tech stack

- **Frontend**: Vite, React, Tailwind CSS, React Router, Context API, Axios
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT auth, Multer
- **AI / APIs**: PlantNet (image recognition), Trefle (herb details), Google Gemini (chatbot)

### Project structure

- `frontend/` – Vite + React SPA
- `backend/` – Express API + MongoDB

### Local development

1. **Install dependencies**
   - `cd backend && npm install`
   - `cd ../frontend && npm install`

2. **Configure environment**
   - Backend: copy `backend/.env.example` to `backend/.env` and fill:
     - `MONGODB_URI` (local or Atlas)
     - `JWT_ACCESS_TOKEN_SECRET`
     - `PLANTNET_API_KEY`, `TREFLE_API_KEY`, `GEMINI_API_KEY`
     - `ALLOWED_ORIGINS=http://localhost:5173`
   - Frontend: create `frontend/.env` with:
     - `VITE_API_BASE_URL=http://localhost:5001/api`

3. **Run**
   - Backend: `cd backend && npm run dev` (port `5000` by default)
   - Frontend: `cd frontend && npm run dev` (port `5173` by default)

### Production deployment

#### Backend → Render

1. Push this repository to GitHub.
2. In Render:
   - Create a **Web Service** from the `backend` directory.
   - Build command: `npm install && npm run build` (or just `npm install` if no build step).
   - Start command: `node src/server.js`.
3. Set environment variables in Render:
   - `NODE_ENV=production`
   - `PORT=10000` (Render sets `PORT`; just ensure the app uses `process.env.PORT`, already wired via `env.PORT`).
   - `MONGODB_URI` (Atlas connection string)
   - `JWT_ACCESS_TOKEN_SECRET`, `JWT_ACCESS_TOKEN_EXPIRES_IN`
   - `PLANTNET_API_KEY`, `TREFLE_API_KEY`, `GEMINI_API_KEY`
   - `ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app`
4. Ensure the health endpoint `GET /health` returns `200` (Render can use it for health checks).

#### MongoDB → Atlas

1. Create a free/shared cluster in MongoDB Atlas.
2. Add a database user and whitelist Render’s IP or allow access from anywhere (for testing).
3. Copy the **connection string** and paste it into `MONGODB_URI` on Render.
4. Recommended database name: `herbal_recognition`.

#### Frontend → Vercel

1. In Vercel:
   - Create a **New Project** and import the GitHub repo.
   - Set **Root Directory** to `frontend`.
   - Framework preset: `Vite`.
2. Environment variables in Vercel:
   - `VITE_API_BASE_URL=https://your-backend-service.onrender.com/api`
3. Vercel will build and deploy automatically:
   - Build command: `npm run build`
   - Output directory: `dist`

### Production considerations

- **CORS**: backend uses `ALLOWED_ORIGINS` to restrict origins; set to your Vercel URL in production.
- **Secrets**: never commit `.env`; keep all API keys and JWT secrets in Render / Vercel / Atlas dashboards.
- **Logging**: `morgan` runs in `combined` mode in production for better request logging.
- **Security**: Helmet is enabled; JWT middleware protects private routes; Multer is configured to accept images only.

