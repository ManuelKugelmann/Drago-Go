// Generates the painted background pictures with Replicate into public/art/.
// Run by hand and always name the pictures: `node scripts/gen-art.mjs <name> [name …]` (every run is paid).
// Needs REPLICATE_API_TOKEN or a local replicate.txt (git-ignored).
// Prompts never contain names of the project, of people or of children.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'public/art');
const KLEIN = 'black-forest-labs/flux-2-klein-4b'; // weights Apache-2.0
// One hand for every picture: the look of the klein pictures (anime background art, thin soft lines, flat calm colour areas).
// Backgrounds stay calm and low in detail; detail belongs to the sprites and dragons that lie on top.
// Lines tell near from far: none on soft things (clouds, mist, glow, water, snow) and on far things, thin ones on what is near.
// Strong outlines are kept for the sprites and dragons in front.
const HAND = 'hand-painted anime background art, soft painterly brushwork, calm flat colour areas, low detail, '
    + 'clouds, mist, light, water and everything far away painted soft without any outlines, thin soft lines only on near things, '
    + 'cosy storybook mood for children, no characters, no animals, no text, no writing, no letters';
// Bright scenes: start, encounters, garden, book.
const STYLE = `rich colours, gentle warm light, wide open space in the middle, ${HAND}`;
// Game screens: light text and dark pieces lie on top, so the picture stays in mid to dark values.
const DUSK = `deep rich evening colours, mid to dark tones only, no white or bright areas, detail only at the left and right edges and the bottom, `
    + `the upper part and the whole middle dark, calm and empty, ${HAND}`;

// The first eight pictures came from another model; they are repainted from themselves into the shared hand.
const REPAINT = 'Repaint this picture as anime background art with calm flat colour areas and less detail, thin soft dark lines only on near things, '
    + 'clouds, mist, light, water and everything far away soft without any outlines, '
    + 'the same view, the same composition, the same colours and the same light, nothing added, no characters, no text';

// Ground of the 3D map, seen from straight above; scripts/cut-ground.py makes it seamless and takes its colour out.
const FLOOR = 'seen exactly from straight above like a floor texture, filling the whole picture evenly from edge to edge, no horizon, no border, no large single things, even flat light without shadows, '
    + 'hand-painted anime background art, loose painterly brush strokes in two or three clear tones, calm, no outlines, no characters, no text';

// name -> { prompt, model?, aspect?, quality?, from? }. Defaults: KLEIN, 9:16, quality 82.
// `from` names an existing picture that the model repaints (same view, new light).
export const PICTURES = {
    start: { from: 'start', prompt: `${REPAINT}. The picture shows a green hill above a small Bavarian town at sunrise, winding path, distant blue mountains, big soft clouds.` },
    'encounter-ice': { from: 'encounter-ice', prompt: `${REPAINT}. The picture shows a sparkling ice cave opening onto a snowy valley, pale blue and white, glittering icicles.` },
    'encounter-desert': { from: 'encounter-desert', prompt: `${REPAINT}. The picture shows warm golden sand dunes with a few cacti and sandstone arches, evening sun.` },
    'encounter-forest': { from: 'encounter-forest', prompt: `${REPAINT}. The picture shows a sunlit forest glade with mossy stones, ferns and tall old trees, light rays.` },
    'encounter-water': { from: 'encounter-water', prompt: `${REPAINT}. The picture shows a calm lake shore with water lilies and reeds, turquoise water, small waterfall behind.` },
    'encounter-fire': { from: 'encounter-fire', prompt: `${REPAINT}. The picture shows a friendly volcano landscape with glowing lava streams far away, warm orange rocks, embers in the air.` },
    'encounter-mountain': { from: 'encounter-mountain', prompt: `${REPAINT}. The picture shows a high mountain meadow among grey rocky peaks, alpine flowers, clear sky.` },
    'encounter-meadow': { prompt: `a wide flowering summer meadow, in the upper part of the picture a field path, a wooden fence, a few fruit trees and rolling green hills under a blue sky, the lower half only soft grass and flowers, ${STYLE}` },
    'encounter-town': { prompt: `a quiet old village square, in the upper part of the picture half-timbered farmhouses with red tiled roofs, garden walls with climbing roses, a round stone fountain and a church tower behind, the lower half only empty cobblestones, nobody there, no people, ${STYLE}` },
    home: { from: 'home', prompt: `${REPAINT}. The picture shows inside a cosy dragon cave home with straw nests, lanterns, a round window to a starry sky.` },

    'start-dusk': { from: 'start', prompt: 'the same painted landscape at sunset: orange and pink sky, long warm shadows, the first lights glowing in the town windows, same hill, same path, same mountains, hand-painted anime background art, no characters, no text, clouds soft without outlines' },
    'start-night': { from: 'start', prompt: 'the same painted landscape at night: deep blue sky full of stars, a crescent moon, warm lit windows in the town, soft moonlight on the hill, friendly and calm, same hill, same path, same mountains, hand-painted anime background art, no characters, no text, clouds soft without outlines' },
    book: { prompt: `a cosy library nook inside a cave, shelves of old books carved into the rock, a big old open book with blank pages on a stone lectern at the bottom, warm lantern light, ${STYLE}` },
    'game-pyramid': { prompt: `a stonemason's yard in the evening, at the left and right edges neat stacks of big stone blocks and wooden tools, at the bottom the first row of a stone wall, a lantern, ${DUSK}` },
    'game-compare': { prompt: `an empty market square at dusk, at the left edge a market stall with baskets of fruit under a striped awning, at the right edge a big brass balance scale on a table, lanterns, nobody there, no people, ${DUSK}` },
    'game-articles': { prompt: `a fairy-tale forest in the evening, at the left and right edges dark tree trunks, ferns, softly glowing mushrooms and two wooden signposts whose boards are blank, a soft path at the bottom, ${DUSK}` },
    'game-ride': { prompt: `a snowy mountain slope at dusk under a deep blue evening sky, dark snowy fir trees at the left and right edges, a long smooth blue-grey downhill run in the middle, ${DUSK}` },
    'game-gems': { prompt: `inside a deep crystal cavern at dusk, clusters of softly glowing blue, violet and green crystals along the left and right edges and at the bottom, the whole middle a calm dark blue-violet empty cave space, ${DUSK}` },
    'game-bridge': { prompt: `a deep misty gorge in the evening, on the left and right edges two rocky cliffs each with the wooden end posts of a rope bridge, between them only calm dark blue evening air and soft mist, a river far below at the very bottom, ${DUSK}` },
    'game-sentence': { prompt: `a builder's yard in the evening, at the left and right edges neat stacks of big blank stone blocks and wooden scaffolding, a few lanterns, the whole middle an empty dark blue evening sky over a plain yard floor, ${DUSK}` },
    'game-clock': { prompt: `inside an old clock tower in the evening, big brass gears and cogwheels at the left and right edges, a pendulum at the bottom, warm lantern glow at the sides, dark wooden beams, ${DUSK}` },
    'game-pairs': { prompt: `a cosy dragon den inside a cave in the evening seen from above, at the edges soft cushions, a straw nest, a lantern and a few toys, the whole middle an empty dark wooden floor, ${DUSK}` },
    'game-path': { prompt: `a meadow at dusk seen from above, round flat stepping stones only along the left and right edges and at the bottom, dark blue-green grass with a few closed flowers, fireflies at the edges, ${DUSK}` },
    'game-lovers': { prompt: `a quiet garden terrace in the evening, at the left and right edges lanterns hanging in pairs, two small trees whose crowns lean together at the very top, pairs of round stones at the bottom edge, a few soft pink blossoms, ${DUSK}` },
    // The worlds behind the caverns' openings (src/data/worlds.js): thrown onto a floor, slopes and a far end, so the view has
    // to be straight on, the floor empty and the light without its sun, which hangs in the scene as a thing of its own.
    'world-nests': { prompt: `a hidden world inside a gigantic hollow mountain: a secluded green valley completely closed in by rock, seen straight down its middle, symmetrical one-point perspective, `
        + `a wide empty path of bare earth and short grass runs along the flat valley floor from the bottom edge to the far end, on both sides grassy terraces rise outwards with shallow round bird-like nests of woven twigs lying flat on the grass, mossy boulders and small trees, `
        + `the far end is closed by huge misty blue-green rock walls with a thin waterfall that curve up and meet high overhead as one vast dome of rock with hanging plants, deep teal and violet shade in the dome, `
        + `soft golden light falls from the upper middle onto the terraces and the path, twilight mood, mid tones, no opening in the rock, no daylight, no white areas, `
        + `no sun, no moon, no sky, no clouds, no buildings, no barrels, the lowest fifth only plain ground, ${HAND}` },
    'base-rock': { aspect: '1:1', prompt: `a warm brown layered rock face seen from the side, filling the whole picture edge to edge, soft horizontal strata, a few small roots and pebbles, mid tones, even light, no single eye-catching stone, no sky, no ground, ${HAND}` },
    'base-cavern': { aspect: '3:2', prompt: `the empty inside of a rounded warm brown cave hollow seen from the front, filling the whole picture, darkest in the top corners, a lighter warm back wall in the middle as if lit by a lantern that is not in the picture, a flat earth floor along the bottom edge, nothing standing in it, no lantern, no objects, ${HAND}` },
    // raw pictures, not part of the game: move them away and cut them (scripts/cut-icons.py, scripts/cut-ground.py)
    'icon-sheet': { aspect: '1:1', prompt: 'nine separate small game icons in a tidy 3 by 3 grid with wide empty gaps, each one compact chunky object seen slightly from above, on a plain flat white background, no ground, no shadows on the ground. '
        + 'First row: a mossy round rock cave with a warm orange glowing entrance; a small arched wooden garden gate covered with pink and yellow flowers; a wooden notice board with a little red roof, three blank paper notes and one golden star on it. '
        + 'Second row: a dark rocky cave mouth with big glowing blue and violet crystals; an empty woven wicker basket with a handle; a thick closed old book with a green leather cover and a golden dragon scale on it. '
        + 'Third row: a red and white round target on a wooden stand with one arrow; a rolled treasure map with a red ribbon; a brass compass with a red needle. '
        + 'Hand-painted anime style for children, clean strong dark outline, soft painterly cel shading, rich saturated colours, warm light from the upper left, cool blue-green shadows, simple shapes that read well when very small, no text, no letters, no numbers' },
    'ground-meadow': { aspect: '1:1', prompt: `soft short meadow grass with small tufts, a few clover patches and a few tiny white and yellow flowers, ${FLOOR}` },
    'ground-wood': { aspect: '1:1', prompt: `forest floor of dark soft earth, green moss cushions, fallen brown leaves and a few small ferns, ${FLOOR}` },
    'ground-gravel': { aspect: '1:1', prompt: `a trodden light earth path surface with small rounded pebbles of different sizes and a few tiny grass blades, ${FLOOR}` },
    'ground-rock': { aspect: '1:1', prompt: `bare mountain rock slab with broad flat facets, soft cracks and a few patches of moss, ${FLOOR}` },
    'ground-paving': { aspect: '1:1', prompt: `old cobblestone paving of small uneven rounded stones in light grey and warm beige, thin mossy joints, ${FLOOR}` },
};

function token() {
    if (process.env.REPLICATE_API_TOKEN) return process.env.REPLICATE_API_TOKEN.trim();
    // the main tree keeps the file; a worktree has none
    const main = resolve(ROOT, execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: ROOT, encoding: 'utf8' }).trim(), '..');
    const file = resolve(main, 'replicate.txt');
    if (existsSync(file)) return readFileSync(file, 'utf8').trim();
    throw new Error('No Replicate token: set REPLICATE_API_TOKEN or put it in replicate.txt');
}

function modelInput({ prompt, model = KLEIN, aspect = '9:16', quality = 82, from }) {
    const input = { prompt, aspect_ratio: aspect, output_format: 'webp', output_quality: quality, seed: 7 };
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
