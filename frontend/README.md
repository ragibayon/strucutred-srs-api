# SRSGen Frontend

React + Vite + TypeScript + Tailwind UI for the SRSGen FastAPI backend.

## Prerequisites

- Node.js 18.18+ (or 20.x)
- The FastAPI backend running on `http://127.0.0.1:8000`
- Ollama running locally with the `gpt-oss:latest` model pulled

## Setup

From the repo root:

```bash
cd frontend
npm install
```

## Development

```bash
npm run dev
```

The app starts on `http://localhost:5173`. Vite proxies every request to
`/api/*` through to `http://127.0.0.1:8000/*`, so **no CORS configuration on
the FastAPI side is required during development**.

If your backend port is different, edit `vite.config.ts`:

```ts
proxy: {
  '/api': { target: 'http://127.0.0.1:<your-port>', ... },
}
```

## Production build

```bash
npm run build
npm run preview   # serves dist/ on http://localhost:5173
```

When you serve the built `dist/` from a host that is **not** the same origin
as the FastAPI backend, the proxy is no longer in effect. Two options:

### Option A — point the frontend at the backend directly

Set an env var when building:

```bash
VITE_API_BASE_URL=https://api.example.com npm run build
```

Then enable CORS on the backend by adding this to `app/main.py`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend.example.com"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
```

### Option B — serve `dist/` from FastAPI

Mount the built assets as a static directory in `app/main.py`:

```python
from fastapi.staticfiles import StaticFiles
app.mount("/", StaticFiles(directory="frontend/dist", html=True), name="frontend")
```

In this case keep `VITE_API_BASE_URL=/api` (or change `api.ts` to use `''`)
and adjust the FastAPI route prefix accordingly.

## Project layout

```
frontend/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── tsconfig.node.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── api.ts              # generateSrs(), checkHealth(), SrsApiError
    ├── types.ts            # mirrors output.py + schemas.py
    ├── samples.ts          # canned input prompts
    └── components/
        ├── PromptForm.tsx
        ├── StructuredSrsView.tsx
        ├── RationaleList.tsx
        ├── MetricsBar.tsx
        └── ErrorBanner.tsx
```

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Header shows "API unreachable" | FastAPI not running, or running on a port other than 8000 |
| 504 / "request timed out" | Ollama is slow or the model is not loaded — try a smaller prompt first |
| 502 / "invalid structured response" | The model returned non-conforming JSON; rerun, or lower prompt complexity |
| 400 / "prompt must not be empty" | Prompt was whitespace only after trimming |
| `npm install` fails with EACCES | Don't run as root; check Node version with `node -v` |
