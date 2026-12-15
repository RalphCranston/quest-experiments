import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const BASE_DIR = '/Users/christopherkeating/Documents/Quest Experiments/experiment-4';
const RAW_DIR = path.join(BASE_DIR, 'assets_raw');
fs.mkdirSync(RAW_DIR, { recursive: true });

const PROJECT_ID = 'gen-lang-client-0414393502';
const MODEL_URL = `https://aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/locations/global/publishers/google/models/gemini-2.5-flash-image:generateContent`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function getToken() {
  return execSync('gcloud auth application-default print-access-token', { encoding: 'utf8' }).trim();
}

const JOBS = [
  {
    outPath: path.join(RAW_DIR, 'cutout_frog_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in rich vintage Americana wildlife oil painting style showing subtle wood grain. Full-body right-facing side profile of a vibrant emerald-green and mossy-olive American bullfrog crouched low on muscular hind legs poised mid-hop, golden throat, bright dark eye. Single contiguous crisp silhouette, isolated cleanly on a completely pure solid uniform #FFFFFF white background, zero drop shadow, zero water, zero lilypad, zero frame, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_snow_hare_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in rich vintage Americana wildlife oil painting style showing subtle wood grain. Upright peeking snow-white Arctic snowshoe hare (head, tall perked ears with tiny crisp black tips, dark glossy eyes, upper fluffy snow-white chest and two front paws tucked neatly) facing slightly three-quarter right as if popping its head up above snow, flat horizontal cut bottom edge. Isolated cleanly on a completely pure solid bright uniform #00FF00 chroma-key neon lime-green background, zero green reflection on fur, zero drop shadow, zero ground, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_morpho_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in rich vintage Americana wildlife oil painting style showing subtle wood grain. Symmetrical top-front view of a dazzling iridescent electric-blue Blue Morpho butterfly with both wide wings spread cleanly left and right, velvet-black outer wing margins dotted with tiny white spots, slender central thorax body between the wings. Single contiguous bold silhouette, isolated cleanly on a completely pure solid uniform #FFFFFF white background, zero drop shadow, zero flower, zero text.',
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
  console.log('All 3 bonus weather cutouts ready!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
