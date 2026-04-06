# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Local AI Development with Ollama

This project now runs the assistant locally using Ollama only. The frontend communicates with the backend at `http://localhost:3001/api/assistant`, which forwards requests to your local Ollama server.

1. Install Ollama locally.
   - Windows: download and install from https://ollama.com/docs/installation.
   - macOS/Linux: follow the official install instructions on the Ollama website.
2. Make sure Ollama is reachable at `http://localhost:11434`.
3. If you want to verify available models with `ollama list`, make sure the Ollama CLI is installed and on your PATH.
4. In `dayflow-backend/.env`, set:
   - `OLLAMA_URL=http://localhost:11434`
   - `OLLAMA_MODEL=llama2:latest` (or the name of an installed local Ollama model)
   - Use `ollama list` to verify the available local models.
5. Start the backend:
   - `cd dayflow-backend`
   - `npm start`
6. Start the frontend as usual:
   - `cd dayflow-frontend`
   - `npm run dev`

## GitHub Launch (Frontend)

GitHub Pages can host the frontend only. The backend must be deployed separately on a Node host (for example: Render, Railway, Fly.io, or an Ubuntu VPS).

### 1) Deploy backend first

Deploy `dayflow-backend` to a public URL and set backend env values from `dayflow-backend/.env.example`.

Important:
- Set `CORS_ORIGIN` to your GitHub Pages URL (for example `https://YOUR_USERNAME.github.io`).
- If your repo is private or has a custom domain, set the exact origin you will use.

### 2) Configure frontend repo variable

In GitHub repository settings:
- Go to `Settings` -> `Secrets and variables` -> `Actions` -> `Variables`.
- Add `VITE_API_BASE_URL` with your backend URL, for example:
   - `https://your-backend.onrender.com`

### 3) Enable GitHub Pages

In GitHub repository settings:
- Open `Pages`.
- Set `Source` to `GitHub Actions`.

### 4) Deploy workflow

A workflow file is included at `.github/workflows/deploy-frontend.yml`.

Deploy triggers:
- Push to `main`
- Manual run via Actions tab

After deployment, your frontend URL will be:
- `https://YOUR_USERNAME.github.io/REPO_NAME/`

## Notes

- Local development still works with Vite proxy: frontend requests to `/api` are proxied to `http://localhost:3001`.
- Production frontend uses `VITE_API_BASE_URL` from GitHub Actions variables.
