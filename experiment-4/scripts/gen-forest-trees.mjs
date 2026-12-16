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
    outPath: path.join(RAW_DIR, 'scenery_pine_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '3:4',
    overwrite: true,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden scenery cutout painted in rich vintage Americana wildlife oil painting style. A lush, full-bodied Pacific Northwest Douglas Fir evergreen pine tree with dense, sweeping, smoothly-contoured rounded foliage bough clusters (compact solid cohesive silhouette, smooth hand-painted oil brushstrokes, NO thin stray needles, NO vertical wood scratch lines), warm sunlit emerald highlights, sturdy gnarled reddish-brown bark trunk with a mossy root base resting flat at the bottom. Single contiguous bold shape isolated cleanly on a pure solid uniform #FFFFFF white background, zero drop shadow, zero floor, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'scenery_cedar_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '3:4',
    overwrite: false,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden scenery cutout painted in rich vintage Americana wildlife oil painting style. A majestic broad Western Red Cedar & mossy woodland tree cluster with lush layered full rounded boughs, rich deep forest greens with warm subtle amber highlights, smooth cohesive jigsaw-cut outer edge (NO wispy loose needles or vertical scratch lines), sturdy furrowed dark cedar trunk with ferns along a flat horizontal base. Single contiguous silhouette isolated cleanly on a pure solid uniform #FFFFFF white background, zero drop shadow, zero text.',
  },
];

async function generateOne(job) {
  if (!job.overwrite && fs.existsSync(job.outPath) && fs.statSync(job.outPath).size > 20 * 1024) {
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
  console.log('Both lush Temperate forest trees ready!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
