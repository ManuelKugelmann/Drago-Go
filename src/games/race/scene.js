// The picture of the flight: far land, ground, everything standing along the way, the gates with their boards, the
// other dragons and the child's own one in front. Reads the run (sim.js), never changes it.
import { RACE_LANDS } from '../../data/raceLands.js';
import { landInside } from '../../map/outdoors.js';
import { SPECIES } from '../../data/dragons.js';
import { shuffled } from '../../tasks/chance.js';
import { sharpnessOf } from '../zoom.js';
import { blend, blendLight } from '../../map/three/sunlit.js';
import { hourOfPlace, inHour, placeOfLand } from '../hour.js';
import { lightOf } from '../../encounter/light.js';
import { forQuickEyes, hexInHour } from '../hour-colour.js';
import { askFor, breather, dress, picture, preparePlants } from './art.js';
import { whiteLand } from './white.js';
import { prepareGround } from './ground.js';
import { createSurface } from './surface.js';
import { prepareDapples } from './dapples.js';
import { loadWood, prepareWood, drawWood } from './wood.js';
import { prepareBackdrop, drawBackdrop } from './backdrop.js';
import { prepareFar, drawFar, hazeOf } from './far.js';
import { prepareGate, prepareBoards, archTall, ARCH, GATE_WIDE, GATE_TALL } from './gates.js';
import { expectFlier, prepareFlier, drawFlier, paintOne, settled } from './flier.js';
import { prepareEffects, cheer, soften, catchSpark, drawWind, drawBits } from './effects.js';
import { createView, follow, layOut, project, farthest, drawGround, drawStanding, BEHIND } from './course.js';
import { cover } from './cover.js';
import { laneX, HALF } from './track.js';
import { board } from './sim.js';

const FOCUS = 0.585;         // how wide the eye sees, as a share of the width: at the dragon the way fills the screen
const HORIZON = 0.385, SPAN = 3.75; // where the horizon lies; metres from wing tip to wing tip
// css px; widest: of one board, on a wide screen; far: of their size, how large the boards are over a gate that is still far away; letters: px they keep at least
const BOARD = { tall: 50, widest: 170, above: 8, gap: 1, far: 0.75, letters: 14 };
/** How wide a board is where `many` hang side by side in a picture `width` px wide. */
export const boardWide = (width, many) => Math.min(BOARD.widest, width / many - BOARD.gap * 2);
/** The question's box above the boards: css px it is tall at most, and the gap around it. */
export const QUESTION = { tall: 80, gap: 6 };
/** css px the question may be high: less in a low, wide window (a phone held sideways), so there is slope left under it. */
export const questionTall = (width, height) => (width >= 560 && height <= 480 ? 56 : QUESTION.tall);
const GROWING = [70, 16];    // metres from the eye over which the boards grow to their full size
const NEAR_GATE = [6.2, 12]; // metres from the eye over which the boards settle on their arches
const CLIMB = 3;             // metres a second upwards that show as a full climb
const ROLL = 0.75;           // seconds of a roll of joy
const FLY_IN = 0.4; // seconds the child's own dragon takes to fly in from the lower edge
const OWN_MOST = 6;  // seconds at most that its painted pictures are waited for
const HAZY = 0.4;            // so much of the land's haze lies in a cloud at dusk and by night
const GATE_PIXELS = 768;     // px the picture of a gate is wide: there is one for every number of arches a flight has
export const LEAST = 0.5;    // of its pixels (a side), what the picture keeps at the very least
export const EASED = 0.75;   // of its pixels (a side), what the picture keeps when the phone cannot keep up
const RIM = [62, 36];        // metres from the eye as far as the banks beside the way are drawn, and on a phone that is slow: behind them the ground's own painting goes on
const DAPPLED = { day: 0.9, dusk: 0.6, night: 0.3 }; // how clearly the shade of trees lies on the ground
const SMOOTH = 0.6;          // from this quality on there is room for the shade and the long banks
const TAU = Math.PI * 2;

/** The dragons that fly along: of other species, friendly company. */
function company(friend, random) {
    const others = shuffled(random, SPECIES.filter((each) => each.id !== friend.species));
    return others.slice(0, 3).map((species, i) => ({ species: species.id, category: species.category, seed: 1000 + i, growth: 0.3 }));
}

// A painted sheet in the light of the hour; the one of the day is given back to the phone.
function lit(canvas, hour) {
    const sheet = inHour(canvas, hour);
    if (sheet !== canvas) canvas.width = 0;
    return sheet;
}

// Everything is painted as by day, haze and all, and then stands in the light of the hour: once, whatever was mixed into it.
function lightGround(levels, hour) { for (const level of levels) level.canvas = lit(level.canvas, hour); return levels; }

function lightPlants(plants, hour) {
    if (!hour) return plants;
    const done = new Map(); // one kind stands in several lists
    const one = (entry) => { if (!done.has(entry.sizes)) done.set(entry.sizes, entry.sizes.map((canvas) => lit(canvas, hour))); return { ...entry, sizes: done.get(entry.sizes) }; };
    return { plants: plants.plants.map(one), far: plants.far.map(one), row: one(plants.row), rim: plants.rim?.map(one) };
}

/** The cloud of a wrong gate, its leaves and the curls of the wind lie in the light on the child's dragon, the cloud in the haze of the land, too; stars and hearts shine by themselves. */
function lightEffects(effects, light, haze) {
    if (!light) return effects;
    for (const kind of ['puff', 'leaf', 'leaf2']) effects.kinds[kind] = lit(effects.kinds[kind], light);
    effects.curl = lit(effects.curl, light);
    const { puff } = effects.kinds, ctx = puff.getContext('2d');
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = HAZY;
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, puff.width, puff.height);
    return effects;
}

/**
 * Loads the pictures and paints what is painted once. quality: 1, or less where the flight was too slow before (EASED for every step it went down, LEAST at the least).
 * time: of the shell, between day, dusk and night: land and sky lie in the light this land has at that hour as a meeting place (snow, sand and lava have nights of their own);
 * gates and boards stay bright, the dragons lie half in that light, the child's own less than the others. counts: how many arches each gate of the flight has (the answers of its question).
 */
export async function createScene(friend, random, quality = 1, time = 'day', counts = [3]) {
    const own = friend.category, white = whiteLand(RACE_LANDS[own] ? own : 'forest'), at = landInside(own), kind = RACE_LANDS[at] ? at : 'forest', home = white?.land ?? RACE_LANDS[kind], place = home.place ?? kind, others = company(friend, random);
    const hour = forQuickEyes(hourOfPlace(place, time), time);
    dress(white?.pictures ?? null);
    const behind = (window.innerWidth > window.innerHeight && home.painting.wide) || home.painting;
    askFor([behind.art, ...(home.sheets ? [home.sheets.way, home.sheets.ground] : [home.ground.art, home.way.art]), home.row[0], ...[home.plants, home.far, home.rim ?? []].flat().map(([name]) => name), ...(home.wood ?? []).flatMap((row) => row.kinds.map(([name]) => name))]);
    // far ground and far things fade into the painting's own light; the near ground is painted while the painting still loads
    const far = picture(behind.art), light = far.then((image) => hazeOf(image, behind) ?? home.haze);
    const coming = Promise.all([prepareGround(home, light, quality <= SMOOTH), light.then((haze) => preparePlants({ ...home, haze })), home.wood && loadWood(home.wood)]);
    await breather();
    for (const dragon of [friend, ...others]) expectFlier(dragon);
    const [levels, grown, trees] = await coming, painting = await far, land = { ...home, haze: await light };
    await breather();
    const haze = hexInHour(land.haze, hour), plants = lightPlants(grown, hour); // haze: what the far ground fades into in every picture
    const surface = createSurface(lightGround(levels, hour), haze, home.leafy && home.sheets && quality > SMOOTH ? prepareDapples(blend(time, (name) => DAPPLED[name])) : null);
    if (surface) for (const { canvas } of levels) canvas.width = 0; // the graphics card has them now: 11 MB, 5 of the coarse ones
    await breather();
    const lightOn = (part) => blendLight(time, (name) => (name === 'day' ? null : lightOf(place, name)[part])), dragonLight = { own: lightOn('things'), others: lightOn('mates') };
    const veiled = { ...land, haze }, arches = new Map(); // a far gate fades into the haze of the hour
    for (const count of new Set(counts)) { arches.set(count, prepareGate(veiled, GATE_PIXELS, count)); await breather(); }
    return {
        land, hour, around: placeOfLand(place, time), dragonLight, haze, behind, painting, levels: surface ? null : levels, surface, plants, friend, company: others, view: createView(), effects: lightEffects(prepareEffects(), dragonLight.own, haze),
        arches, finish: prepareGate(veiled, GATE_PIXELS, 0),
        trees, wood: null, // the wood's edge before the painting: its pictures, and how it stands there
        backdrop: null, far: null, own: null, others: null, fliers: [], shown: null, arrive: 0, waited: 0, quality, top: 0, // shown: the own dragon as it flies; arrive: 0..1, how far it has flown in; waited: seconds for its pictures
        boards: null, seen: null, time: 0, roll: 0, rollWay: 1, wind: 0, beat: 0, height: null, climb: 0,
        ask: { tall: QUESTION.tall, x: 0, bottom: 0 }, // tall: set by the page, css px of the question as it stands; x, bottom: where it belongs
        actors: [],
    };
}

/** top: css px at the upper edge that the bar covers. */
export function resizeScene(scene, canvas, top) {
    const { view } = scene, width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height || (width === view.width && height === view.height && top === scene.top)) return;
    // over the horizon there is room for the question, the boards of a far gate and that gate
    const horizon = Math.round(Math.max(height * HORIZON, top + questionTall(width, height) + 2 * QUESTION.gap + BOARD.tall * BOARD.far + BOARD.above + 14));
    Object.assign(view, { width, height, horizon, focus: Math.min(width, height * 0.8) * FOCUS });
    scene.top = top;
    sharpen(scene, canvas);
    // painted once for this size; a lower quality later on only copies them smaller
    const { land, painting, hour } = scene, ratio = Math.min(1.5, view.ratio);
    if (painting) {
        scene.far = prepareFar(painting, scene.behind, land.haze, width, horizon, ratio);
        scene.far.canvas = lit(scene.far.canvas, hour);
        if (land.wood) { scene.wood = prepareWood(land.wood, scene.trees, land.haze, width, scene.far.room, ratio); scene.wood.canvas = lit(scene.wood.canvas, hour); }
    } else {
        scene.backdrop = prepareBackdrop(land, width, horizon, ratio);
        scene.backdrop.sky = lit(scene.backdrop.sky, hour);
        for (const layer of scene.backdrop.layers) layer.canvas = lit(layer.canvas, hour);
    }
    const span = ((SPAN * view.focus) / BEHIND) * view.ratio;
    // the dragons are baked for a span; a size that asks for the same span keeps them (a keyboard that opens, a bar that hides)
    const own = Math.min(360, span), other = Math.min(170, span * 0.5);
    if (scene.own?.span !== own) scene.own = prepareFlier(scene.friend, own, [-1, -0.5, 0, 0.5, 1], scene.dragonLight.own, scene.haze, scene.around);
    if (scene.others?.[0].span !== other) scene.others = scene.company.map((dragon) => prepareFlier(dragon, other, [0], scene.dragonLight.others, scene.haze, scene.around));
    scene.fliers = [scene.own, ...scene.others];
    scene.boards = null;
}

function sharpen(scene, canvas) { // how many pixels the picture has
    const { view, quality } = scene, ratio = sharpnessOf(canvas, 2) * quality;
    canvas.width = Math.round(view.width * ratio);
    canvas.height = Math.round(view.height * ratio);
    Object.assign(view, { ratio, row: quality < 1 ? 3 : 2 });
}

/** The ground without the graphics card, in rows: its pictures are painted once more, and until they are there the card goes on. */
function layInRows(scene) {
    scene.again ??= prepareGround(scene.land, scene.land.haze, true).then((levels) => { // only a flight with the fewest pixels comes here
        scene.levels = lightGround(levels, scene.hour);
        scene.surface?.drop();
        scene.surface = null;
    });
}

/** Slower phones get fewer pixels: call after a stretch of slow frames. With the fewest it tries the ground in rows, in case the graphics chip is what is slow. -> whether there was something left to give up */
export function easeQuality(scene, canvas) {
    if (scene.quality <= LEAST) {
        if (!scene.surface || scene.again) return false;
        layInRows(scene);
        return true;
    }
    scene.quality = Math.max(LEAST, scene.quality * EASED);
    sharpen(scene, canvas);
    return true;
}

/** Whether every dragon is painted; until then each drawScene paints one more picture. */
export const allPainted = (scene) => settled(scene.fliers);
/** Whether the child's own dragon has flown in: it comes once it is painted. */
export const ownHere = (scene) => scene.arrive >= 1;

/** What just happened, for the eye. */
export function react(scene, note, run) {
    const { effects } = scene, { x, y } = dragonAt(scene, run);
    if (note.kind === 'right') { cheer(effects, x, y); scene.roll = ROLL; scene.rollWay = run.x > 0 ? -1 : 1; }
    if (note.kind === 'wrong') { soften(effects, x, y); scene.roll = 0; }
    if (note.kind === 'spark' || note.kind === 'row') catchSpark(effects, x, y - 10);
    if (note.kind === 'finish') cheer(effects, x, y);
}

const where = { x: 0, y: 0, floor: 0, scale: 1 };
function dragonAt(scene, run) {
    const { view } = scene, spot = project(view, run.z, run.x);
    if (!spot) return Object.assign(where, { x: view.width / 2, y: view.height * 0.6, floor: view.height * 0.75, scale: 30 });
    return Object.assign(where, { x: spot.x, floor: spot.y, y: spot.y - run.lift * spot.scale, scale: spot.scale });
}

function drawOwn(ctx, scene, run, dt) {
    const { view, effects } = scene, { x, y, floor, scale } = dragonAt(scene, run);
    const span = SPAN * scale, shade = span * Math.max(0.55, 0.98 - (run.lift - 1.5) * 0.12);
    ctx.globalAlpha = Math.max(0.35, 0.95 - (run.lift - 1.5) * 0.16); // the shadow shows how high it flies
    ctx.drawImage(effects.shadow, x - shade / 2, floor - shade * 0.11, shade, shade * 0.22);
    ctx.globalAlpha = 1;
    scene.wind += ((run.boost > 0 ? 1 : 0) - scene.wind) * Math.min(1, (run.boost > 0 ? 9 : 2.2) * dt);
    drawWind(ctx, effects, view, scene.wind, dt);
    if (scene.wind > 0.05) {
        for (const side of [-1, 1]) {
            const push = (scene.time * 1.7 + (side > 0 ? 0.5 : 0)) % 1, size = 58 + 26 * push;
            ctx.globalAlpha = scene.wind * Math.sin(push * Math.PI);
            ctx.save();
            ctx.translate(x + side * (span * 0.42 + push * 22), y + 34 - push * 46);
            ctx.scale(side, 1);
            ctx.drawImage(effects.curl, -size / 2, -size / 2, size, size);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
    }
    // up a hill it climbs, behind it it dives, a little late
    const rise = dt && scene.height !== null ? (run.height - scene.height) / dt / CLIMB : 0;
    scene.height = run.height;
    scene.climb += (Math.max(-1, Math.min(1, rise)) - scene.climb) * Math.min(1, 5 * dt);
    // it beats its wings all the way, faster with the wind behind it and in a cloud
    scene.beat += dt * (1 + 1.1 * scene.wind + (run.cloud > 0 ? 0.6 : 0));
    scene.roll = Math.max(0, scene.roll - dt);
    const t = 1 - scene.roll / ROLL, turn = scene.roll > 0 ? scene.rollWay * TAU * t * t * (3 - 2 * t) : 0;
    // every beat lifts it a little, and it dips into a change of lanes
    const bob = Math.sin(scene.time * 2.1) * 1.6 - Math.sin(scene.beat * TAU) * 0.016 * span + Math.abs(run.lean) * 0.045 * span + (run.cloud > 0 ? Math.sin(scene.time * 17) * 1.4 : 0);
    drawBits(ctx, effects, dt, true);
    // Close up, the shape in the mist that stands for a dragon still being painted reads as a mistake: until the own one is painted only its
    // shadow lies on the ground, then it flies in from the lower edge. The others are far away and come out of the mist.
    // Pictures that never come (a fault, no network) hold nobody up: after OWN_MOST the drawn dragon flies. A window that changes its size
    // orders them anew; until they are there the dragon flies on as it was.
    const { own } = scene;
    if (!settled([own]) && !scene.shown && (scene.waited += dt) > OWN_MOST) own.awaited = false;
    if (settled([own])) scene.shown = own;
    const flier = scene.shown;
    if (!flier) return;
    if (flier.painted) flier.out = 1; // no mist to come out of
    scene.arrive = Math.min(1, scene.arrive + dt / FLY_IN);
    const still = 1 - scene.arrive, below = still * still * (view.height - y + span * 0.5);
    drawFlier(ctx, flier, x, y + bob + below, span * (1 + 0.05 * Math.abs(run.lean)), scene.beat, run.lean * 1.15, run.lean * 0.4 + turn, scene.climb);
}

function drawRival(ctx, scene, run, i) {
    const rival = run.rivals[i], { view } = scene;
    const beside = Math.sign(rival.x) * (Math.abs(rival.x) + rival.away * 2.4) + Math.sin(scene.time * 0.8 + i * 2) * 0.7;
    const spot = project(view, run.z + rival.lead, beside);
    if (!spot || spot.y > spot.clip + 60 * spot.scale / 30) return;
    const span = SPAN * 0.92 * spot.scale, up = 2.4 + Math.sin(scene.time * 1.3 + i) * 0.35;
    ctx.globalAlpha = Math.min(1, (spot.depth - 2) / 2, (130 - spot.depth) / 30) * 0.75;
    if (ctx.globalAlpha <= 0) return;
    ctx.drawImage(scene.effects.shadow, spot.x - span * 0.42, spot.y - span * 0.09, span * 0.84, span * 0.18);
    ctx.globalAlpha /= 0.75;
    drawFlier(ctx, scene.others[i], spot.x, spot.y - up * spot.scale, span, scene.time * (0.8 + 0.07 * i) + i * 0.37, 0, Math.sin(scene.time * 0.8 + i * 2 + 1.5) * 0.14);
    ctx.globalAlpha = 1;
}

function drawGate(ctx, view, pictures, z) {
    const spot = project(view, z, 0);
    if (!spot) return;
    const wide = GATE_WIDE * spot.scale, tall = GATE_TALL * spot.scale, top = spot.y - tall, seen = Math.min(1, (spot.clip - top) / tall);
    if (seen <= 0) return;
    const px = wide * view.ratio, image = px > 300 ? pictures[0] : px > 80 ? pictures[1] : pictures[2];
    ctx.globalAlpha = Math.max(0, Math.min(1, (spot.depth - 2.2) / 2.4, (200 - spot.depth) / 40));
    ctx.drawImage(image, 0, 0, image.width, image.height * seen, spot.x - wide / 2, top, wide, tall * seen);
    ctx.globalAlpha = 1;
}

// Everything that stands or flies along the way, far to near.
function drawAlong(ctx, scene, run, dt) {
    const { view, plants, actors, effects } = scene, { track } = run, { things } = track;
    actors.length = 0;
    const add = (z, draw, extra) => { if (z > view.eyeZ && z < view.eyeZ + 200) actors.push({ z, draw, extra }); };
    track.stops.forEach((stop, i) => add(stop, 'gate', scene.arches.get(run.gates[i].choices.length)));
    add(track.length, 'gate', scene.finish);
    run.rivals.forEach((rival, i) => add(run.z + rival.lead, 'rival', i));
    for (const spark of track.sparks) if (!spark.taken) add(spark.z, 'spark', spark);
    add(run.z, 'own', null);
    actors.sort((a, b) => b.z - a.z);
    let next = 0, last = things.length - 1;
    const rim = RIM[scene.quality > SMOOTH ? 0 : 1];
    const at = dragonAt(scene, run), own = { x: at.x, y: at.y, span: SPAN * at.scale }; // where the child's dragon is in the picture
    while (last >= 0 && things[last].z > view.eyeZ + 200) last--;
    const act = (actor) => {
        if (actor.draw === 'gate') drawGate(ctx, view, actor.extra, actor.z);
        else if (actor.draw === 'rival') drawRival(ctx, scene, run, actor.extra);
        else if (actor.draw === 'own') drawOwn(ctx, scene, run, dt);
        else {
            const spot = project(view, actor.z, actor.extra.x);
            if (!spot || spot.y > spot.clip + 2 || spot.depth > 120) return;
            const size = 1.15 * spot.scale * (1 + 0.1 * Math.sin(scene.time * 6 + actor.z)), up = 1.7 * spot.scale;
            ctx.drawImage(effects.kinds.star, spot.x - size / 2, spot.y - up - size / 2, size, size);
        }
    };
    for (let i = last; i >= 0 && things[i].z > view.eyeZ + 1; i--) {
        const thing = things[i];
        while (next < actors.length && actors[next].z >= thing.z) act(actors[next++]);
        if (thing.rim && (!plants.rim || thing.z > view.eyeZ + rim)) continue;
        const spot = project(view, thing.z, thing.x);
        if (!spot) continue;
        let plant = plants.row;
        if (!thing.row) { const list = thing.rim ? plants.rim : thing.near ? plants.plants : plants.far; plant = list[0]; for (const each of list) if (each.until >= thing.kind) { plant = each; break; } }
        const wide = plant.wide * thing.size, side = wide * spot.scale;
        // plants give way, dragons never: one that stands between the eye and the child's dragon turns pale over it
        const shown = thing.z < run.z ? cover({ x: spot.x, foot: spot.y + side * 0.03, side }, own, run.z - thing.z) : 1;
        drawStanding(ctx, view, spot, plant.sizes, wide, thing.flip, shown, thing.rim ? rim : undefined);
    }
    while (next < actors.length) act(actors[next++]);
}

const smooth = (t) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };

// The boards, one for each arch, hang over their gate from the moment the question is asked: small while the gate is far, with
// strings down to their arches, growing as it comes, and at the end they settle on the arches. The question stands
// right above them (the page shows it where scene.ask says), so the eye finds question, answers and gate in one place.
function drawBoards(ctx, scene, run) {
    const { view, ask } = scene, now = board(run);
    const many = now?.gate.choices.length ?? 3, wide = boardWide(view.width, many), highest = scene.top + QUESTION.gap + ask.tall + QUESTION.gap;
    if (scene.boards && scene.boards.index !== now?.index) {
        scene.boards = null;
        if (now) return; // the new question is written in this picture, its boards are painted in the next: both at once would make it late
    }
    if (now && !scene.boards) scene.boards = { index: now.index, made: prepareBoards(now.gate, wide, BOARD.tall, view.ratio), since: scene.time };
    ask.x = view.width / 2;
    ask.bottom = highest - QUESTION.gap;
    scene.seen = null; // where the boards are seen, for a finger (boards.js): only while they are answers to choose
    if (!scene.boards) return;
    const { made, since, index } = scene.boards, { right } = run.gates[index], result = now.result;
    const stop = run.track.stops[index], away = stop - view.eyeZ;
    const spot = result ? null : project(view, Math.min(stop, farthest(view)), 0); // a gate that is not in sight yet: where the way ends
    const near = spot ? smooth((NEAR_GATE[1] - away) / (NEAR_GATE[1] - NEAR_GATE[0])) : 0;
    const appear = smooth((scene.time - since) / 0.45);
    // far away they are smaller, but never so small that their letters are hard to read
    const least = Math.min(1, Math.max(BOARD.far, BOARD.letters / made[0].size));
    const size = spot ? least + (1 - least) * smooth((GROWING[0] - away) / (GROWING[0] - GROWING[1])) : 1;
    const spread = (made[0].wide - 8) * size;
    const aside = Math.min(view.width / 2, (many / 2) * spread + 4), arch = ((2 * HALF) / many); // aside: from the edge to the middle of the row; arch: metres one arch is wide
    const middle = spot ? Math.max(aside, Math.min(view.width - aside, spot.x)) : view.width / 2;
    const tall = archTall(many), over = spot ? Math.min(spot.y, spot.clip) - (tall + GATE_TALL - ARCH) * spot.scale - BOARD.above : 0; // tall: of these arches; over: where the gate ends above
    let top = view.height;
    if (!result) scene.seen = [];
    for (let lane = 0; lane < many; lane++) {
        const { canvas, wide: w, tall: h } = made[lane], off = lane - (many - 1) / 2; // off: boards from the middle of the row
        const sway = Math.sin(scene.time * 1.5 + lane * 1.9);
        let scale = size, x = middle + off * spread, y = spot ? over - (h * size) / 2 : highest + h / 2, alpha = appear;
        if (spot) {
            const archX = spot.x + laneX(lane, many) * spot.scale, archY = spot.y - tall * spot.scale;
            x += (archX - x) * near;
            y += (archY - h * 0.42 - y) * near;
            scale *= 1 + (Math.min(0.9, (arch * spot.scale) / w) - 1) * near;
            const step = (w - 8) * scale; // on the screen and side by side, never one over the other
            x = Math.max((lane + 0.5) * step, Math.min(view.width - (many - 0.5 - lane) * step, x));
            y = Math.max(highest + (h * scale) / 2, y); // the bar and the question stay free
            const open = Math.min(1, (100 - away) / 30);
            if (open > 0 && archY < spot.clip && archY > y) { // the strings
                ctx.globalAlpha = 0.65 * open * appear * (1 - near * 0.6);
                ctx.strokeStyle = '#6b4a3a';
                ctx.lineWidth = 1.3;
                ctx.beginPath();
                for (const s of [-1, 1]) { ctx.moveTo(x + s * w * scale * 0.3, y + h * scale * 0.36); ctx.quadraticCurveTo((x + archX) / 2 + s * w * scale * 0.12, (y + archY) / 2 + 4, archX + s * spot.scale * 0.7, archY + spot.scale * 0.5); }
                ctx.stroke();
            }
        }
        top = Math.min(top, y - (h * scale) / 2);
        scene.seen?.push({ x, y, wide: w * scale, tall: h * scale });
        ask.x = lane ? ask.x + x / many : x / many; // the question stands over the middle of the row
        x += sway * 1.6 * (1 - near);
        y += Math.cos(scene.time * 1.8 + lane) * 1.6 * (1 - near) + (1 - appear) * 16; // they come up from their gate, not down through the question
        scale *= 0.7 + 0.3 * appear;
        if (result) { // after the gate: the right board stays and grows a little, the others fly off
            const gone = (run.t - result.at) / 0.6;
            if (lane === right) { scale *= 1 + 0.13 * smooth(gone * 2); x = Math.max((w * scale) / 2 - 2, Math.min(view.width - (w * scale) / 2 + 2, x)); }
            else { y -= 60 * gone * gone + 10 * gone; x += off * 26 * gone; alpha = Math.max(0, 1 - gone); }
        }
        if (alpha <= 0) continue;
        if (result && lane === right) {
            ctx.globalAlpha = 0.9 * Math.min(1, (run.t - result.at) * 5);
            const glow = w * 1.5;
            ctx.drawImage(scene.effects.kinds.puff, x - glow / 2, y - glow * 0.42, glow, glow * 0.8);
        }
        ctx.globalAlpha = alpha;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(sway * 0.018 * (1 - near));
        ctx.scale(scale, scale);
        ctx.drawImage(canvas, -w / 2, -h / 2, w, h);
        ctx.restore();
        ctx.globalAlpha = 1;
    }
    ask.bottom = top - QUESTION.gap;
}

export function drawScene(ctx, scene, run, dt) {
    const { view, backdrop, far, land } = scene;
    if (!backdrop && !far) return;
    scene.time += dt;
    follow(view, run, dt);
    layOut(view, run.track);
    paintOne(scene.fliers);
    ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
    const drop = Math.max(0, Math.min(38, view.skyline - view.horizon));
    if (far) { drawFar(ctx, far, view.turned, drop, scene.time); if (scene.wood) drawWood(ctx, scene.wood, far, view.horizon + drop); }
    else drawBackdrop(ctx, backdrop, view.width, view.turned, drop, scene.time);
    if (scene.levels) drawGround(ctx, view, scene.levels, scene.haze);
    else if (!scene.surface.draw(ctx, view)) { // the graphics card was taken away: a moment of plain ground
        layInRows(scene);
        ctx.fillStyle = hexInHour(land.ground.color, scene.hour);
        ctx.fillRect(0, view.horizon, view.width, view.height - view.horizon);
    }
    drawAlong(ctx, scene, run, dt);
    drawBits(ctx, scene.effects, dt, false);
    drawBoards(ctx, scene, run);
}
