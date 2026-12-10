# Quest Experiments

Four minimal **Meta Quest 3 WebXR (VR & AR) + Gemini** starter shells built with **Three.js + Vite**, deployed through **GitHub Pages (`docs/`)**—just like `RoboWarMR` and `PianoAR`.

## Workflow: Build & Push to GitHub Pages

1. Edit any experiment (`experiment-1` through `experiment-4`).
2. Build all experiments into `docs/` (with a launcher menu at `docs/index.html`):
   ```bash
   npm run build:pages
   ```
3. Commit and push to GitHub:
   ```bash
   git add -A && git commit -m "Update experiments" && git push
   ```
4. Open your GitHub Pages URL on Meta Quest 3 (real HTTPS, no self-signed certificate warnings):
   `https://ralphcranston.github.io/quest-experiments/`

## Local Desktop Preview (with live `/api/gemini`)

```bash
npm run dev:1   # http://localhost:5171 (or dev:2, dev:3, dev:4)
```

Local dev includes a built-in `/api/gemini` middleware (`shared/gemini-vite-plugin.js`) backed by your Google Cloud Vertex AI / Gemini Platform project (`gen-lang-client-0414393502`).

> **Note on live Gemini in GitHub Pages:** GitHub Pages serves static files only. If you want an experiment hosted on GitHub Pages to call Gemini live from the Quest 3 headset, we can deploy a tiny **Cloud Run** API (covered by your \$300 Google Cloud credit) and set `VITE_GEMINI_API_URL=https://<your-cloud-run-url>/api/gemini` before running `npm run build:pages`.

## Renaming an Experiment

If you rename a folder (e.g., `experiment-1` → `LaserTagAR`), update its name in the root `package.json` under `"workspaces"` and `"scripts"`, then re-run `npm run build:pages`.
