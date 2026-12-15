import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(rootDir, 'docs');
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const experiments = pkg.workspaces || [];

// Clean docs/ and rebuild every experiment into docs/<name>/
fs.rmSync(docsDir, { recursive: true, force: true });
fs.mkdirSync(docsDir, { recursive: true });

for (const name of experiments) {
  const outDir = path.join(docsDir, name);
  console.log(`\nBuilding ${name} -> docs/${name}/`);
  execSync(`npx vite build --outDir "${outDir}"`, {
    cwd: path.join(rootDir, name),
    stdio: 'inherit',
  });
}

// Create .nojekyll so GitHub Pages serves everything as-is
fs.writeFileSync(path.join(docsDir, '.nojekyll'), '');

const TITLES = {
  'experiment-1': 'Balloon Buck Gallery',
  'experiment-2': 'Tabletop Kart AR',
  'experiment-3': 'Fretboard Theory Studio VR',
  'experiment-4': 'Timberline Shooting Gallery',
};

// Create a Quest-friendly launcher index.html at docs/index.html
const cards = experiments
  .map(
    (name) => `      <a class="card" href="./${name}/">
        <h2>${TITLES[name] || name}</h2>
        <span>Open WebXR Experiment &rarr;</span>
      </a>`
  )
  .join('\n');

const launcherHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Quest Experiments</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        min-height: 100vh;
        background: #0d1117;
        color: #f0f6fc;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 32px 20px;
      }
      h1 { font-size: 28px; margin-bottom: 8px; }
      p { color: #8b949e; margin-bottom: 28px; text-align: center; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
        width: 100%;
        max-width: 560px;
      }
      .card {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 22px;
        border-radius: 14px;
        background: #161b22;
        border: 1px solid #30363d;
        color: inherit;
        text-decoration: none;
        transition: border-color 0.15s, transform 0.15s;
      }
      .card:hover { border-color: #58a6ff; transform: translateY(-2px); }
      .card h2 { font-size: 18px; }
      .card span { font-size: 13px; color: #58a6ff; }
    </style>
  </head>
  <body>
    <h1>Quest Experiments</h1>
    <p>Pick an experiment to launch in VR or AR passthrough.</p>
    <div class="grid">
${cards}
    </div>
  </body>
</html>
`;

fs.writeFileSync(path.join(docsDir, 'index.html'), launcherHtml);
console.log('\nDone! Built launcher and all experiments into docs/.');
