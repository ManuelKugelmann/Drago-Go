// Generates the painted background pictures with Replicate (FLUX schnell) into public/art/.
// Run by hand: `node scripts/gen-art.mjs [name …]`. Needs REPLICATE_API_TOKEN or a local replicate.txt
// (git-ignored). Prompts never contain names of the project, of people or of children.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'public/art');
const MODEL = 'black-forest-labs/flux-schnell';
const STYLE = 'hand-painted anime background art, soft painterly brushwork, rich colours, gentle warm light, '
    + 'cosy storybook mood for children, wide open space in the middle, no characters, no animals, no text, no writing';

export const PICTURES = {
    start: `a green hill above a small Bavarian town at sunrise, winding path, distant blue mountains, big soft clouds, ${STYLE}`,
    'encounter-ice': `a sparkling ice cave opening onto a snowy valley, pale blue and white, glittering icicles, ${STYLE}`,
    'encounter-desert': `warm golden sand dunes with a few cacti and sandstone arches, evening sun, ${STYLE}`,
    'encounter-forest': `a sunlit forest glade with mossy stones, ferns and tall old trees, light rays, ${STYLE}`,
    'encounter-water': `a calm lake shore with water lilies and reeds, turquoise water, small waterfall behind, ${STYLE}`,
    'encounter-fire': `a friendly volcano landscape with glowing lava streams far away, warm orange rocks, embers in the air, ${STYLE}`,
    'encounter-mountain': `a high mountain meadow among grey rocky peaks, alpine flowers, clear sky, ${STYLE}`,
    'encounter-meadow': `a wide flowering summer meadow with a field path, a wooden fence and a few fruit trees, rolling green hills behind, blue sky, ${STYLE}`,
    'encounter-town': `a quiet old village lane between half-timbered farmhouses with red tiled roofs, garden walls with climbing roses, a round stone fountain, cobblestones, a church tower far behind, ${STYLE}`,
    home: `inside a cosy dragon cave home with straw nests, lanterns, a round window to a starry sky, ${STYLE}`
};

function token() {
    if (process.env.REPLICATE_API_TOKEN) return process.env.REPLICATE_API_TOKEN.trim();
    const file = resolve(ROOT, 'replicate.txt');
    if (existsSync(file)) return readFileSync(file, 'utf8').trim();
    throw new Error('No Replicate token: set REPLICATE_API_TOKEN or put it in replicate.txt');
}

async function generate(name, prompt, auth) {
    const response = await fetch(`https://api.replicate.com/v1/models/${MODEL}/predictions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${auth}`, 'Content-Type': 'application/json', Prefer: 'wait' },
        body: JSON.stringify({ input: { prompt, aspect_ratio: '9:16', output_format: 'webp', output_quality: 82, num_outputs: 1, seed: 7 } })
    });
    let prediction = await response.json();
    if (!response.ok) throw new Error(`${name}: ${response.status} ${prediction.detail ?? ''}`);
    while (prediction.status === 'starting' || prediction.status === 'processing') {
        await new Promise((done) => setTimeout(done, 1500));
        prediction = await (await fetch(prediction.urls.get, { headers: { Authorization: `Bearer ${auth}` } })).json();
    }
    if (prediction.status !== 'succeeded') throw new Error(`${name}: ${prediction.status} ${prediction.error ?? ''}`);
    const url = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
    const image = Buffer.from(await (await fetch(url)).arrayBuffer());
    writeFileSync(resolve(OUT, `${name}.webp`), image);
    console.log(`${name}.webp  ${Math.round(image.length / 1024)} kB`);
}

const wanted = process.argv.slice(2);
const names = wanted.length ? wanted : Object.keys(PICTURES);
mkdirSync(OUT, { recursive: true });
const auth = token();
for (const name of names) {
    if (!PICTURES[name]) throw new Error(`Unknown picture: ${name}`);
    await generate(name, PICTURES[name], auth);
}
