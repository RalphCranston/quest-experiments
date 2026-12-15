import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const BASE_DIR = '/Users/christopherkeating/Documents/Quest Experiments/experiment-4';
const TEX_DIR = path.join(BASE_DIR, 'public', 'textures');
fs.mkdirSync(TEX_DIR, { recursive: true });

const PROJECT_ID = 'gen-lang-client-0414393502';
const MODEL_URL = `https://aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/locations/global/publishers/google/models/gemini-2.5-flash-image:generateContent`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function getToken() {
  return execSync('gcloud auth application-default print-access-token', { encoding: 'utf8' }).trim();
}

const JOBS = [
  {
    outPath: path.join(TEX_DIR, 'wood_ceiling_forest.jpg'),
    resizeW: 1536,
    resizeH: 768,
    aspectRatio: '16:9',
    prompt:
      'Vintage Americana shooting-gallery ceiling mural painted in rich realistic oil paint directly on wide weathered horizontal cedar wood planks with visible subtle wood grain and plank seams. The mural depicts a serene warm golden-hour temperate forest sky looking straight up: soft twilight-blue sky with drifting warm amber-lit cumulus clouds and tall dark pine treetops framing the outer edges only. Warm lantern-lit hall mood, zero text, zero borders.',
  },
  {
    outPath: path.join(TEX_DIR, 'wood_floor_forest.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Seamless tileable top-down flat overhead view of a temperate forest ground painted in vintage Americana oil style over subtle weathered wooden gallery plank seams: soft forest green moss, fallen russet brown pine needles, rich damp loam earth, tiny woodland fern leaves, and small scattered pebbles. Flat orthographic top-down game floor texture, zero 3D objects popping up, zero text.',
  },
  {
    outPath: path.join(TEX_DIR, 'wood_ceiling_mountain.jpg'),
    resizeW: 1536,
    resizeH: 768,
    aspectRatio: '16:9',
    prompt:
      'Vintage shooting-gallery ceiling mural painted in realistic oil paint on wide weathered timber planks with subtle wood grain and plank seams. Depicts a crisp high-alpine snowy mountain sky looking upward: deep clear cobalt-slate sky with bright wispy silver-white clouds catching alpine light. Clean edge-to-edge painted sky on wood, zero text, zero borders.',
  },
  {
    outPath: path.join(TEX_DIR, 'wood_floor_mountain.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Seamless tileable top-down flat overhead view of snowy high-mountain rocky ground painted in vintage Americana oil style over subtle weathered timber plank seams: windswept patches of crisp snow, cold blue-grey alpine granite scree, frost crystals, and pale rock lichen. Flat orthographic top-down game floor texture, zero 3D objects, zero text.',
  },
  {
    outPath: path.join(TEX_DIR, 'wood_ceiling_jungle.jpg'),
    resizeW: 1536,
    resizeH: 768,
    aspectRatio: '16:9',
    prompt:
      'Vintage shooting-gallery ceiling mural painted in realistic oil paint on weathered wood planks with subtle wood grain and plank seams. Depicts a luminous tropical rainforest sky looking up through an overhead emerald palm canopy opening, hanging jungle liana vines around the outer perimeter, and warm sun-dappled humid clouds. Zero text, zero borders.',
  },
  {
    outPath: path.join(TEX_DIR, 'wood_floor_jungle.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Seamless tileable top-down flat overhead view of a lush tropical rainforest floor painted in vintage Americana oil style over subtle dark timber plank seams: rich damp dark soil, vibrant emerald jungle moss, fallen broad tropical monstera leaves, and winding forest roots. Flat orthographic top-down game floor texture, zero 3D objects, zero text.',
  },
];

async function generateOne(job) {
  if (fs.existsSync(job.outPath) && fs.statSync(job.outPath).size > 20 * 1024) {
    console.log(`[Skip] Already exists: ${path.basename(job.outPath)}`);
    return;
  }

  const backoffs = [6000, 12000, 18000, 24000, 30000];
  let token = getToken();

  for (let attempt = 0; attempt <= backoffs.length; attempt++) {
    const res = await fetch(MODEL_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: job.prompt }] }],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: { aspectRatio: job.aspectRatio },
        },
      }),
    });

    if (res.status === 429 && attempt < backoffs.length) {
      const waitMs = backoffs[attempt];
      console.warn(`[429] Rate limited on ${path.basename(job.outPath)}; waiting ${waitMs / 1000}s...`);
      await sleep(waitMs);
      continue;
    }

    if (res.status === 401 && attempt === 0) {
      token = getToken();
      continue;
    }

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`HTTP ${res.status} on ${path.basename(job.outPath)}: ${body.slice(0, 400)}`);
    }

    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const imgPart = parts.find((p) => p.inlineData?.data);
    if (!imgPart) {
      throw new Error(`No inline image returned for ${path.basename(job.outPath)}`);
    }

    const tmpPath = `${job.outPath}.tmp.png`;
    fs.writeFileSync(tmpPath, Buffer.from(imgPart.inlineData.data, 'base64'));
    execSync(
      `sips -s format jpeg -s formatOptions 90 -z ${job.resizeH} ${job.resizeW} "${tmpPath}" --out "${job.outPath}" >/dev/null`,
      { stdio: 'inherit' }
    );
    fs.unlinkSync(tmpPath);
    const kb = (fs.statSync(job.outPath).size / 1024).toFixed(1);
    console.log(`[OK] ${path.basename(job.outPath)} (${kb} KB, ${job.resizeW}x${job.resizeH})`);
    return;
  }
}

async function main() {
  for (let i = 0; i < JOBS.length; i++) {
    await generateOne(JOBS[i]);
    if (i < JOBS.length - 1) await sleep(3000);
  }
  console.log('All 6 biome sky & ground textures ready!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
