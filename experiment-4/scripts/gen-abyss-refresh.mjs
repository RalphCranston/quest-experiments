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
    outPath: path.join(RAW_DIR, 'scenery_coral_raw.jpg'),
    refPath:
      '/Users/christopherkeating/.gemini/antigravity/brain/939800c6-9910-4214-b1ac-2b2ce75ea4ff/.user_uploaded/media_1797460568371_98fa210b.jpg',
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '4:3',
    prompt:
      'Use this reference coral reef photo as your direct visual style and color palette guide. Create a flat orthogonal 2D shooting-gallery painted wooden scenery prop of a dense multi-colored glowing reef coral cluster closely matching the reference photo: a bright fluorescent neon-green brain coral dome, blazing electric-orange branching staghorn coral, cobalt-blue branching coral tips, bright yellow-green polyp colonies, and deep crimson-magenta ruffled plating coral growing across a dark volcanic reef rock base with a flat horizontal resting bottom edge. Compact sturdy silhouette painted cleanly, isolated on a completely pure solid uniform #FFFFFF white background, zero drop shadow, zero text, zero watermark.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_jellyfish_raw.jpg'),
    refPath:
      '/Users/christopherkeating/.gemini/antigravity/brain/939800c6-9910-4214-b1ac-2b2ce75ea4ff/.user_uploaded/media_1797460568348_69ae4849.jpg',
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Use ONLY the single center jellyfish from this reference image as your direct visual guide (NO purple, NO watermark, NO text, NO other jellyfish). Create a flat orthogonal 2D shooting-gallery wooden cutout target of a single upright ethereal bioluminescent translucent ice-blue and electric sky-blue jellyfish: luminous glowing pale-cyan bell dome with bright glowing inner core, scalloped translucent blue rim, and graceful flowing ruffled silky blue oral ribbons streaming downward cleanly (compact sturdy silhouette with NO ultra-thin disconnected hair strands). Isolated cleanly on a completely pure solid bright uniform #FF00FF hot magenta chroma-key background, zero magenta reflection on the blue jellyfish, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_anglerfish_raw.jpg'),
    refPath:
      '/Users/christopherkeating/.gemini/antigravity/brain/939800c6-9910-4214-b1ac-2b2ce75ea4ff/.user_uploaded/media_1797460568361_9bbd4245.jpg',
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Use this reference deep-sea anglerfish photo as your direct visual guide. Create a flat orthogonal 2D shooting-gallery wooden cutout target in a full-body right-facing side profile of this electric cobalt-blue humpback anglerfish: rounded cobalt-blue sculpted body, large upward-tilted gaping jaw lined with sharp translucent glowing ice-white needle fangs, crisp small glowing white-ringed eye, translucent blue fan-shaped pectoral, dorsal, and tail fins, and a sturdy angled dorsal stalk pointing up-and-forward over the snout ending in a bright glowing white-cyan lure tip. Single contiguous bold silhouette isolated cleanly on a completely pure solid bright uniform #FF00FF hot magenta chroma-key background, zero magenta reflection, zero drop shadow, zero text.',
  },
];

async function generateOne(job) {
  const refB64 = fs.readFileSync(job.refPath).toString('base64');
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
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType: 'image/jpeg', data: refB64 } },
              { text: job.prompt },
            ],
          },
        ],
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
  console.log('All 3 Abyss reference cutouts refreshed!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
