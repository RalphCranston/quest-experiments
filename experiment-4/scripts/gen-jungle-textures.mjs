import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const BASE_DIR = '/Users/christopherkeating/Documents/Quest Experiments/experiment-4';
const RAW_DIR = path.join(BASE_DIR, 'assets_raw');
const TEX_DIR = path.join(BASE_DIR, 'public', 'textures');

fs.mkdirSync(RAW_DIR, { recursive: true });
fs.mkdirSync(TEX_DIR, { recursive: true });

const PROJECT_ID = 'gen-lang-client-0414393502';
const MODEL_URL = `https://aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/locations/global/publishers/google/models/gemini-2.5-flash-image:generateContent`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function getToken() {
  return execSync('gcloud auth application-default print-access-token', { encoding: 'utf8' }).trim();
}

const JOBS = [
  {
    outPath: path.join(TEX_DIR, 'wood_backdrop_jungle.jpg'),
    resizeW: 1536,
    resizeH: 768,
    aspectRatio: '16:9',
    prompt:
      'Vintage Americana shooting gallery backdrop mural painted in rich realistic oil paint on wide horizontal weathered cedar wood planks with visible subtle wood grain and seams. The mural depicts a deep misty tropical rainforest canyon, towering vine-draped emerald canopy trees, hanging liana vines, giant monstera leaves, and a soft sunlit tropical waterfall in the distance. Warm amber lantern-lit hall mood, realistic colors, no text, no watermarks, no frames, no borders.',
  },
  {
    outPath: path.join(TEX_DIR, 'wood_side_wall_jungle.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Vintage shooting gallery interior side-wall mural painted in realistic oil paint directly on vertical weathered timber planks with subtle wood grain and plank seams. Depicts dense lush tropical jungle vines, broad monstera and banana palm leaves, and mossy rainforest tree trunks receding cleanly edge-to-edge. Warm lantern-lit hall tones, seamless horizontally, no text, no borders.',
  },
  {
    outPath: path.join(TEX_DIR, 'wood_stage_floor_jungle.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Seamless tileable top-down flat overhead view of weathered dark tropical hardwood shooting gallery floorboards with rich wood grain, narrow plank seams, subtle patches of soft emerald moss in crevices, and a warm aged amber lantern patina. Flat orthographic top-down game floor texture, no 3D objects, no text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_boar_male_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in rich vintage Americana wildlife oil painting style showing visible wood grain. Full-body right-facing side profile of a massive muscular dark brown-black wild rainforest boar (male wild pig) with a heavy brindled bristle mane and VERY LARGE, obvious, menacing curved ivory-white tusks curving upward from its snout, sturdy hooves standing cleanly aligned at bottom. Isolated cleanly on a completely pure solid uniform #FFFFFF white background, sharp outer edge, zero drop shadow, zero floor, zero frame, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_boar_female_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in vintage Americana wildlife oil painting style with subtle wood grain. Full-body right-facing side profile of a leaner sleek reddish-tan female wild rainforest pig (sow) with gentle snout and NO TUSKS AT ALL, four slender hooves aligned cleanly at bottom. Isolated cleanly on a completely pure solid uniform #FFFFFF white background, sharp silhouette, zero drop shadow, zero floor, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_monkey_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in vintage Americana wildlife oil style showing subtle wood grain. Full-body right-facing tropical spider monkey / capuchin jungle monkey with dark brown and tan fur, reaching up with front arms in a playful swinging pose and long curled tail arcing behind it. Isolated cleanly on a completely pure solid uniform #FFFFFF white background, zero drop shadow, zero tree branch, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_snake_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in vintage Americana wildlife oil style with subtle wood grain. Upright coiled tropical emerald-green and golden-amber tree viper / python snake with a neat flat coiled base at the bottom and raised S-curved neck and head facing right. Single contiguous silhouette, isolated cleanly on a completely pure solid uniform #FFFFFF white background, zero drop shadow, zero branch, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_gorilla_charge_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in dramatic vintage Americana wildlife oil style showing subtle wood grain. Intimidating front-facing view of a massive charging Silverback Gorilla lunging straight forward, huge broad silver-grey shoulders and muscular dark charcoal-black arms bracing on the ground, open roaring mouth with bared canine teeth in center chest-head stack. Single contiguous bold silhouette, isolated cleanly on pure solid #FFFFFF white background, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_gorilla_maul_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    prompt:
      'Terrifying dramatic close-up front-facing painted wooden carnival shooting-gallery cutout of an enraged giant Silverback Gorilla rearing upward to attack straight into the camera, both massive muscular fists and arms raised high and wide, jaws stretched wide open roaring with sharp fangs filling the center, painted in hyper-detailed dramatic vintage oil style on wood grain. Isolated cleanly on pure solid #FFFFFF white background, single contiguous silhouette, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'scenery_jungle_tree_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '3:4',
    prompt:
      'Flat 2D shooting-gallery painted wooden scenery prop: tall tropical rainforest broad-leaf palm and silk-cotton tree trunk draped with emerald hanging liana vines, lush monstera leaves, and small warm amber orchids, painted in rich realistic vintage oil style on wood grain. Flat level base at bottom, isolated cleanly on pure solid #FFFFFF white background, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'scenery_jungle_bush_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '4:3',
    prompt:
      'Flat 2D shooting-gallery painted wooden scenery prop: low wide lush cluster of giant tropical monstera leaves, broad rainforest ferns, and a mossy fallen jungle log painted in realistic vintage Americana oil style on wood grain. Completely flat horizontal resting bottom edge, single contiguous silhouette, isolated cleanly on pure solid #FFFFFF white background, zero drop shadow, zero text.',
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
  console.log('All 11 Jungle textures & cutouts ready!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
