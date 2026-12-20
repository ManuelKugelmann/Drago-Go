// Generates the painted background pictures with Replicate into public/art/.
// Run by hand and always name the pictures: `node scripts/gen-art.mjs <name> [name …]` (every run is paid).
// Needs REPLICATE_API_TOKEN or a local replicate.txt (git-ignored).
// Prompts never contain names of the project, of people or of children.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'public/art');
const SCHNELL = 'black-forest-labs/flux-schnell'; // start, home and the six category encounter scenes
const KLEIN = 'black-forest-labs/flux-2-klein-4b'; // everything newer (weights Apache-2.0)
// One hand for every picture: the look of the klein pictures (anime background art, thin soft lines, flat calm colour areas).
// Backgrounds stay calm and low in detail; detail belongs to the sprites and dragons that lie on top.
const HAND = 'hand-painted anime background art, soft painterly brushwork, calm flat colour areas, low detail, '
    + 'cosy storybook mood for children, no characters, no animals, no text, no writing, no letters';
// Bright scenes: start, encounters, garden, book.
const STYLE = `rich colours, gentle warm light, wide open space in the middle, ${HAND}`;
// Game screens: light text and dark pieces lie on top, so the picture stays in mid to dark values.
const DUSK = `deep rich evening colours, mid to dark tones only, no white or bright areas, detail only at the edges and the bottom, `
    + `quiet empty middle, ${HAND}`;

// name -> { prompt, model?, aspect?, quality?, from? }. Defaults: KLEIN, 9:16, quality 82.
// `from` names an existing picture that the model repaints (same view, new light).
export const PICTURES = {
    start: { model: SCHNELL, prompt: `a green hill above a small Bavarian town at sunrise, winding path, distant blue mountains, big soft clouds, ${STYLE}` },
    'encounter-ice': { model: SCHNELL, prompt: `a sparkling ice cave opening onto a snowy valley, pale blue and white, glittering icicles, ${STYLE}` },
    'encounter-desert': { model: SCHNELL, prompt: `warm golden sand dunes with a few cacti and sandstone arches, evening sun, ${STYLE}` },
    'encounter-forest': { model: SCHNELL, prompt: `a sunlit forest glade with mossy stones, ferns and tall old trees, light rays, ${STYLE}` },
    'encounter-water': { model: SCHNELL, prompt: `a calm lake shore with water lilies and reeds, turquoise water, small waterfall behind, ${STYLE}` },
    'encounter-fire': { model: SCHNELL, prompt: `a friendly volcano landscape with glowing lava streams far away, warm orange rocks, embers in the air, ${STYLE}` },
    'encounter-mountain': { model: SCHNELL, prompt: `a high mountain meadow among grey rocky peaks, alpine flowers, clear sky, ${STYLE}` },
    'encounter-meadow': { prompt: `a wide flowering summer meadow, in the upper part of the picture a field path, a wooden fence, a few fruit trees and rolling green hills under a blue sky, the lower half only soft grass and flowers, ${STYLE}` },
    'encounter-town': { prompt: `a quiet old village square, in the upper part of the picture half-timbered farmhouses with red tiled roofs, garden walls with climbing roses, a round stone fountain and a church tower behind, the lower half only empty cobblestones, nobody there, no people, ${STYLE}` },
    home: { model: SCHNELL, prompt: `inside a cosy dragon cave home with straw nests, lanterns, a round window to a starry sky, ${STYLE}` },

    'start-dusk': { from: 'start', prompt: 'the same painted landscape at sunset: orange and pink sky, long warm shadows, the first lights glowing in the town windows, same hill, same path, same mountains, hand-painted anime background art, no characters, no text' },
    'start-night': { from: 'start', prompt: 'the same painted landscape at night: deep blue sky full of stars, a crescent moon, warm lit windows in the town, soft moonlight on the hill, friendly and calm, same hill, same path, same mountains, hand-painted anime background art, no characters, no text' },
    book: { prompt: `a cosy library nook inside a cave, shelves of old books carved into the rock, a big old open book with blank pages on a stone lectern at the bottom, warm lantern light, ${STYLE}` },
    garden: { aspect: '21:9', prompt: `a wide empty garden clearing seen slightly from above, soft plain grass ground filling the lower two thirds, a low old stone wall and tall trees along the back, a bit of sky at the top, gentle morning light, a few wild weeds at the edges only, no buildings, no pond, no paths, no furniture, ${STYLE}` },
    'game-pyramid': { prompt: `a stonemason's workshop in front of an old wall of big stone blocks, neatly stacked stone blocks at the sides, wooden tools, ${STYLE}` },
    'game-compare': { prompt: `a market stall on a quiet, empty, sunny village square with a big brass balance scale, baskets of fruit at the sides, a striped awning above, nobody there, no people, ${STYLE}` },
    'game-articles': { prompt: `a bright fairy-tale forest with wooden signposts whose boards are blank, a soft path, mushrooms and ferns at the sides, ${STYLE}` },
    'game-ride': { prompt: `a snowy mountain slope with a long smooth downhill run in the middle, snowy fir trees at the sides, blue sky, sparkling snow, ${STYLE}` },
    'game-gems': { prompt: `inside a deep crystal cavern at dusk, clusters of softly glowing blue, violet and green crystals along the left and right edges and at the bottom, the whole middle a calm dark blue-violet empty cave space, ${DUSK}` },
    'game-bridge': { prompt: `a deep misty gorge in the evening, on the left and right edges two rocky cliffs each with the wooden end posts of a rope bridge, between them only calm dark blue evening air and soft mist, a river far below at the very bottom, ${DUSK}` },
    'game-sentence': { prompt: `a builder's yard in the evening, at the left and right edges neat stacks of big blank stone blocks and wooden scaffolding, a few lanterns, the whole middle an empty dark blue evening sky over a plain yard floor, ${DUSK}` },
    icon: { aspect: '1:1', prompt: 'a single friendly dragon egg with big round colourful spots, centred, filling most of the picture, on a plain teal background, simple bold shapes, soft painterly brushwork, hand-painted, no text' }
};

function token() {
    if (process.env.REPLICATE_API_TOKEN) return process.env.REPLICATE_API_TOKEN.trim();
    const file = resolve(ROOT, 'replicate.txt');
    if (existsSync(file)) return readFileSync(file, 'utf8').trim();
    throw new Error('No Replicate token: set REPLICATE_API_TOKEN or put it in replicate.txt');
}

function modelInput({ prompt, model = KLEIN, aspect = '9:16', quality = 82, from }) {
    const input = { prompt, aspect_ratio: aspect, output_format: 'webp', output_quality: quality, seed: 7 };
    if (model === SCHNELL) return { ...input, num_outputs: 1 };
    if (!from) return { ...input, output_megapixels: '1' };
    const source = readFileSync(resolve(OUT, `${from}.webp`)).toString('base64');
    return { ...input, output_megapixels: '1', images: [`data:image/webp;base64,${source}`] };
}

async function generate(name, picture, auth) {
    const response = await fetch(`https://api.replicate.com/v1/models/${picture.model ?? KLEIN}/predictions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${auth}`, 'Content-Type': 'application/json', Prefer: 'wait' },
        body: JSON.stringify({ input: modelInput(picture) })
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

const names = process.argv.slice(2);
if (!names.length) throw new Error(`Name the pictures to generate: ${Object.keys(PICTURES).join(', ')}`);
mkdirSync(OUT, { recursive: true });
const auth = token();
for (const name of names) {
    if (!PICTURES[name]) throw new Error(`Unknown picture: ${name}`);
    await generate(name, PICTURES[name], auth);
}
