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
  // 1. Overwrite female boar coat to match the dark brown-charcoal male wild boar (differentiated only by NO TUSKS)
  {
    outPath: path.join(RAW_DIR, 'cutout_boar_female_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: true,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in vintage Americana wildlife oil painting style showing subtle wood grain. Full-body right-facing side profile of a wild rainforest female sow pig with the SAME dark charcoal-brown and deep umber brindled bristle coat color as a male wild boar, sturdy dark snout and hooves aligned cleanly at bottom, heavy shoulders, and COMPLETELY NO TUSKS AT ALL (smooth closed snout and lip with zero ivory tusks). Isolated cleanly on a completely pure solid uniform #FFFFFF white background, sharp silhouette, zero drop shadow, zero floor, zero text.',
  },
  // 2. Underwater Reef Gallery Architecture (4 JPGs)
  {
    outPath: path.join(TEX_DIR, 'wood_backdrop_underwater.jpg'),
    resizeW: 1536,
    resizeH: 768,
    aspectRatio: '16:9',
    overwrite: false,
    prompt:
      'Vintage Americana shooting-gallery backdrop mural painted in rich realistic oil paint directly on wide horizontal weathered cedar wood planks with visible subtle wood grain and plank seams. The mural depicts a breathtaking deep underwater coral reef canyon in luminous cerulean blues, sea-greens, and turquoise shafts of sunlight filtering down from above, towering sunken kelp silhouettes and distant coral arches fading into clear deep teal-blue abyss. Calm underwater aquarium glow, realistic painted look, zero text, zero borders.',
  },
  {
    outPath: path.join(TEX_DIR, 'wood_side_wall_underwater.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Vintage shooting-gallery interior side-wall mural painted in realistic oil paint directly on vertical weathered timber planks with subtle wood grain and plank seams. Depicts swaying deep turquoise-emerald giant kelp stalks, sunlit blue ocean water column, and mossy reef rock ledges receding cleanly edge-to-edge. Seamless horizontally, rich oceanic blues and greens, zero text, zero borders.',
  },
  {
    outPath: path.join(TEX_DIR, 'wood_ceiling_underwater.jpg'),
    resizeW: 1536,
    resizeH: 768,
    aspectRatio: '16:9',
    overwrite: false,
    prompt:
      'Vintage shooting-gallery ceiling mural painted in realistic oil paint on weathered horizontal timber planks with subtle wood grain and plank seams. Depicts looking straight up from underwater toward the shimmering sunlit ocean surface: rippling aquamarine-turquoise water waves, glowing radial cyan sunbeams, rising silvery air bubbles, and crisp blue-green ocean depth. Clean edge-to-edge mural, zero text, zero borders.',
  },
  {
    outPath: path.join(TEX_DIR, 'wood_floor_underwater.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Seamless tileable top-down flat overhead view of an underwater sandy ocean reef floor painted in vintage Americana oil style over subtle weathered wooden gallery plank seams: warm golden-beige rippled sea sand dappled with luminous cyan-turquoise underwater caustic light ribbons, scattered smooth pebbles, and tiny shell fragments. Flat orthographic top-down game floor texture, zero 3D objects, zero text.',
  },
  // 3. Underwater Marine Cutout Targets & Scenery (11 raw JPGs)
  {
    outPath: path.join(RAW_DIR, 'cutout_shark_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in rich vintage Americana wildlife oil painting style showing subtle wood grain. Full-body right-facing side profile of a sleek muscular great white / reef shark gliding horizontally: slate-blue-grey upper body, crisp white underbelly, prominent tall dorsal fin, five gill slits, sharp fierce eye, jagged open-toothed snout, and sweeping crescent tail fin. Single contiguous bold silhouette, isolated cleanly on a pure solid bright uniform #00FF00 chroma-key neon lime-green background, zero green reflection on body, zero drop shadow, zero floor, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_dolphin_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in rich vintage Americana wildlife oil painting style showing subtle wood grain. Full-body right-facing side profile of a graceful friendly bottlenose dolphin leaping gently: smooth sky-blue-grey back, soft pearl-white belly, curved bottle snout with smiling expression, soft eye, curved dorsal fin, and horizontal tail flukes. Single contiguous clean silhouette, isolated cleanly on a pure solid bright uniform #00FF00 chroma-key neon lime-green background, zero green reflection, zero drop shadow, zero water splash, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_crab_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in vintage Americana wildlife oil style showing subtle wood grain. Front-facing symmetrical painted wooden cutout of a bold fiery scarlet-red and burnt-orange king crab scuttling across the seabed: broad domed shell, two raised chunky pincer claws, stalked dark eyes, and six sturdy legs resting neatly along a flat bottom alignment. Single contiguous bold silhouette isolated cleanly on a pure solid uniform #FFFFFF white background, zero drop shadow, zero sand, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_eel_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in vintage Americana wildlife oil style showing subtle wood grain. Full-body right-facing side profile of a undulating spotted emerald-olive and golden-ochre moray eel in a clean compact S-wave swimming posture with fierce toothy snout facing right and continuous dorsal fin ridge. Single contiguous bold silhouette isolated cleanly on a pure solid uniform #FFFFFF white background, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_barracuda_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in vintage Americana wildlife oil style showing subtle wood grain. Full-body right-facing side profile of a fast sleek torpedo-shaped Great Barracuda: gleaming silvery-steel flanks with dark vertical chevron bars, metallic blue-green spine, long pointed jaw with needle teeth facing right, two crisp dorsal fins, and forked tail fin. Single contiguous bold silhouette isolated cleanly on a pure solid bright uniform #00FF00 chroma-key neon lime-green background, zero green reflection, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_kraken_charge_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in dramatic vintage Americana wildlife oil style showing subtle wood grain. Intimidating front-facing view of a colossal monstrous deep-sea Kraken sea monster charging forward: huge ridged deep-burgundy and dark copper octopus mantle dome head at top, glaring fierce golden-amber eyes, roaring beaked maw in center torso, and massive curled sucker-lined tentacles splayed cleanly left and right forming a compact upright boss silhouette. Single contiguous bold shape isolated cleanly on pure solid #FFFFFF white background, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_kraken_maul_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Terrifying dramatic close-up front-facing painted wooden carnival shooting-gallery cutout of a giant deep-sea Kraken lunging straight at the viewer: colossal crimson-bronze tentacled head, huge glaring eyes, gaping circular toothed beak-mouth open wide in the center, and thick monstrous tentacles reaching straight out toward both upper and lower corners. Hyper-detailed vintage oil paint on wood grain, single contiguous silhouette isolated cleanly on pure solid #FFFFFF white background, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'scenery_kelp_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '3:4',
    overwrite: false,
    prompt:
      'Flat 2D shooting-gallery painted wooden scenery prop: tall dense underwater giant kelp forest cluster with sinuous dark olive-brown and deep forest-green kelp stalks covered in thick lush translucent emerald-green leafy blades rising cleanly from a compact rocky holdfast base resting flat at the bottom. Compact cohesive jigsaw-cut silhouette painted in rich vintage oil style on wood grain, NO hair-thin stray strands, isolated cleanly on pure solid #FFFFFF white background, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'scenery_coral_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '4:3',
    overwrite: false,
    prompt:
      'Flat 2D shooting-gallery painted wooden scenery prop: low wide vibrant reef coral cluster combining branching crimson-red staghorn coral, warm tangerine brain coral, and deep magenta-plum fan coral growing on a dark volcanic reef rock base with a flat horizontal resting bottom edge. Compact sturdy wooden cutout silhouette painted in rich vintage oil style on wood grain, isolated cleanly on pure solid #FFFFFF white background, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_jellyfish_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in vintage Americana oil style with subtle wood grain. Graceful upright bioluminescent glowing deep-sea moon jellyfish: luminous electric cyan-aqua and iridescent violet-magenta domed bell at top, glowing neon-blue scalloped rim, and compact thick luminous trailing oral arms gathered cleanly beneath without ultra-thin hair-like threads. Single contiguous sturdy silhouette isolated cleanly on a pure solid bright uniform #00FF00 chroma-key neon lime-green background, zero drop shadow, zero text.',
  },
  {
    outPath: path.join(RAW_DIR, 'cutout_anglerfish_raw.jpg'),
    resizeW: 1024,
    resizeH: 1024,
    aspectRatio: '1:1',
    overwrite: false,
    prompt:
      'Flat orthogonal 2D shooting-gallery wooden cutout target painted in vintage Americana oil style with subtle wood grain. Full-body right-facing side profile of a fierce deep-sea abyssal Anglerfish: dark indigo-charcoal bulbous body, huge gaping jaw lined with sharp gleaming pearl-white needle teeth, glowing electric-cyan fierce eye, and a thick curved dorsal stalk (illicium) arcing forward over its snout ending in a bright glowing cyan-amber bioluminescent bulb. Single contiguous sturdy silhouette isolated cleanly on a pure solid bright uniform #00FF00 chroma-key neon lime-green background, zero drop shadow, zero text.',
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
  console.log('All 16 Underwater + Boar Female textures & cutouts ready!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
