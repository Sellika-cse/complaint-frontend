# WasteWatch AI — deployment guide

## Frontend (Vercel / Netlify)

1. **Build**

   ```bash
   npm install
   npm run build
   ```

2. **Environment variable**

   Set in the hosting dashboard:

   | Name | Example |
   |------|---------|
   | `REACT_APP_API_URL` | `https://your-api.onrender.com` |

   Do **not** use a trailing slash. If unset, the app uses `http://127.0.0.1:8000` (local only).

3. **Vercel**

   - Import the Git repo.
   - Framework: Create React App (or “Other”, build command `npm run build`, output `build`).
   - Add env var `REACT_APP_API_URL`.

4. **Netlify**

   - Build command: `npm run build`
   - Publish directory: `build`
   - Site settings → Environment → add `REACT_APP_API_URL`.

5. **SPA routing**

   - Netlify: add `_redirects` in `public/` with `/* /index.html 200` if needed.
   - Vercel: add `vercel.json` rewrite to `index.html` for client routes.

---

## Backend (Render / Railway / Fly.io)

1. Deploy the FastAPI app (e.g. `uvicorn main:app --host 0.0.0.0 --port $PORT`).
2. **CORS** — allow your frontend origin, for example:

   ```python
   allow_origins=[
       "https://your-app.vercel.app",
       "http://localhost:3000",
   ]
   ```

   Avoid `["*"]` with `allow_credentials=True` in production.

3. Use **HTTPS** for the public API URL and set that URL as `REACT_APP_API_URL`.

---

## End-to-end check

- Open the deployed site on a phone (mobile network).
- Submit a complaint → should call `POST /complaints` or fallback `POST /analyze`.
- Dashboard should load `GET /complaints` after submit (refresh is triggered from the submit page).

---

## Voice input

- Works best in **Chrome** or **Edge** (Web Speech API).
- Requires **HTTPS** in production (and microphone permission).
