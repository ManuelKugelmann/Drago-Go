// The hollow world the dragons live in as a scene in real depth: the painted rock on its own relief, behind each opening a piece of the cavern, before it the dragons that
// live there or the stones that shut it, and the light of the painted lanterns. Every thing has its place in space; which covers which follows from that.
import { hangInDepth } from '../../ambient/deep.js';
import { pictureOf } from '../../ambient/kinds.js';
import { ROOM, shineOf as lampLight } from '../../ambient/shine.js';
import { artPath, numbersPath } from '../../art.js';
import { SUNS_BEHIND } from '../../data/backdrops.js';
import { EGG_PLACE } from '../../data/egg.js';
import { GLIMPSES } from '../../data/glimpse.js';
import { FEET } from '../../data/heaps.js';
import { HOLLOW } from '../../data/hollow.js';
import { SHADES } from '../../data/hollowShade.js';
import { FLOORS } from '../../data/hollowFloors.js';
import { SPILLS } from '../../data/hollowSpills.js';
import { LIGHTS } from '../../data/light.js';
import { WORLDS } from '../../data/worlds.js';
import { LIVELY } from '../../dragons/lively.js';
import { PLAIN_FROM, detail } from '../../fidelity.js';
import { VIEW } from '../../hatch/shell.js';
import { farAt, netMesh, placeOf, unpackFar } from '../../kit/net.js';
import { eyeOn, pixelsAcross } from '../../kit/pan.js';
import { shadow, shineOf } from '../../kit/soft.js';
import { blend, blendLight, nameOf } from '../../map/three/sunlit.js';
import { pieceOf, sunlight } from '../../parallax/valleySun.js';
import { fitted, sceneRatio } from '../../scene3d/fitted.js';
import { windowCamera } from '../../scene3d/maths.js';
import { createStage } from '../../scene3d/stage.js';
import { letGo, sizeOf, unpacked } from '../../unpacked.js';
import { hourIn } from '../world/hours.js';
import { airBeside, fireIn, lampsNear, lanternAt, seenInside } from './lamps.js';
import { groupPictures, heapPictures, lying } from './heap.js';
import { heapBefore, heapBox, heapInside, lampInside, pieceBehind, shadeInside, stonesAt, vistaBehind } from './relief.js';
import { shadePicture } from './shade.js';
import { boardShape, pieceMesh, spotOn, THINGS, wordsMesh, wordsPicture } from './signs.js';
import { idling } from './idle.js';
import { eggIn, placeBefore } from './window.js';

const STILL = { floor: 0.86, figure: 0.8 }; // where a dragon stands in its still picture, and how much of the picture it fills
const LAMP = 150, CORE = { day: 0.25, dusk: 0.42, night: 0.5 }; // a lantern: how wide its own light is, units, and how much of it; the wide light round it: ambient/shine.js
const SET_DOWN = { nook: { at: [0.4047, 0.6413], size: 62 } }; // a lantern that is there with the things beside an opening: where in the painting, how wide its light is
const LAMP_IN = { size: 1.5, much: { day: 0.25, dusk: 0.5, night: 0.75 } }; // the light a child has chosen for a cavern: how large it is seen in the opening, shares of its height, and how bright beside the light of the hour
const FIRES = { pantry: '#ffb458', 'cave-fire': '#ff8a3e' }; // these caverns shine by themselves, at every hour
const POOL = { wide: 4.4, high: 1.15, room: 2, up: 0.4, before: 30, hides: 0.75, much: { day: 0.15, dusk: 0.55, night: 0.9 } }; // the light of a fire on the rock before it, where no slopes are lit: in shares of its opening, units before it, how much of the blue of the night it hides, how much there is of it
const DARK = '#1a1213';
const FORMS = { sun: LIGHTS.day.sun, deep: 1, sheen: 0.04, gloss: 14 }; // the rock keeps the light it was painted in, at every hour: no sun comes in; what its slopes take on is the light of the lamps
const LOOKED_INTO = 0.3; // so much of an opening's shade lies on what is seen through it: one shall see where it leads
const AIR = { color: [0.74, 0.74, 0.7], from: 60, over: 1500, most: 0.42 }; // what stands far back pales as the rock there does: from where on (units behind the plane z = 0), how slowly, how much at most
const airAt = (z) => [...AIR.color, Math.min(AIR.most, Math.max(0, -z - AIR.from) / AIR.over)];
const VISTA = 640; // px across at most of what is seen through an opening, where it is a field of a larger painting
const SHARP = 1.6; // so many times nearer than the whole of it the painting stays sharp
const SOON = 420, OVERLAP = 1.5; // units before a wing comes into sight it is fetched; it lies so far before the painting it goes on from, where both are seen
const GLEAMS = { seconds: 1.8, size: 62, bright: 0.55 }; // the star on the board of a cavern where work can go on: how often, how large (units) and how much
const loadPicture = (name, most, part) => unpacked(artPath(name), most, part).catch(() => null);

function plain(colour) {
    const canvas = Object.assign(document.createElement('canvas'), { width: 2, height: 2 }), ctx = canvas.getContext('2d');
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 2, 2);
    return canvas;
}

/**
 * canvas: fills the window. -> null where it cannot be shown, else {
 *   seen(numbers)      the window has another size (hollowOn of window.js); resolves when the picture hangs
 *   doors(list)        [{ id, view: of its room (data/base.js), vista: { art, part } (vista.js), state: 'open' | 'work' | 'rock', left: share of the stones that still lie there, light: colour or null }]
 *   signs(list)        [{ id, text, cost: in stars or 0, ready: its star gleams }]: the caverns whose board and things are seen, and what is written there
 *   live(list)         [{ id, room, place: 0.., picture: canvas of dragonImage, asleep, lies: it lies there, asleep or not, and turns to no side }]
 *   travel(ways)       who is on the way or on a visit: friend id -> { at, tall, left, grounded, picture: canvas or null (the still one), changed: there is something else on it }
 *   relief()           how far away the rock is (kit/net.js), or null as long as that is not known
 *   news()             how often something new has come to hang here: a picture arrives when it likes, and who draws only what has changed has to know
 *   hour(dark)         of darkNow() in sunset.js, or 'day' | 'dusk' | 'night'
 *   draw({ camera (kit/pan.js), walk (walkIn in window.js), aside: [x, y] units, seconds, still })
 *   leave() }
 */
export async function createHollowScene(canvas) {
    const onScreen = fitted(canvas);
    onScreen.fit();
    let stage = null;
    try { stage = createStage(canvas); } catch (error) { console.warn(error); }
    if (!stage) { onScreen.leave(); return null; }
    const pictures = new Map(), shines = new Map(), dark = plain(DARK), shade = shadow();
    // name -> a promise of { shape: width by height, on: the picture itself, by which the stage knows what it has shown }, or of null
    function picture(name, part) {
        if (!pictures.has(name)) pictures.set(name, loadPicture(name, part && VISTA, part).then((found) => { const size = found && sizeOf(found); return found && { shape: size[0] / size[1], on: found }; }));
        return pictures.get(name);
    }
    const ahead = new Map(); // what has been sent for before its turn has come: name -> its picture
    const sendFor = (name) => { if (!ahead.has(name)) ahead.set(name, loadPicture(name)); };
    /** What has been sent for, or is now. */
    function sent(name) {
        sendFor(name);
        const painted = ahead.get(name);
        ahead.delete(name);
        return painted;
    }
    /** Shows it, or a part of it; then the graphics card has it, and the page needs it no longer. */
    const show = (key, corners, one, uv, to) => { stage.panel(key, corners, one.on, uv, to); letGo(one.on); };
    let news = 0, ambient = null, numbers = null, world = null, coming = null, relief = null, openings = [], living = [], ways = new Map(), named = [], lamps = 'day', light = LIGHTS.day, egg = null, shaped = false;

    function hang(next) {
        numbers = next;
        return (coming ??= fetchRock());
    }
    /** Which way every spot of a painting faces (scripts/shape-hollow.py), half as large; null: not known, or not for this device. */
    const shapeOf = async (name, most) => (rich() ? loadPicture(`deep/${name}-shape`, most / 2) : null);
    const nothing = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
    /** Meshes are drawn in the order they were made: what is still on its way keeps its place under what comes sooner and lies on it. */
    const keepPlace = (key) => stage.mesh(key, { positions: new Float32Array(), uvs: new Float32Array() }, nothing, { edges: true });
    async function fetchRock() {
        const one = HOLLOW, most = pixelsAcross(one.unit, canvas.clientWidth, canvas.clientHeight, sceneRatio(), SHARP), [rock, shape, net] = await Promise.all([loadPicture(`deep/${one.picture}`, most), shapeOf(one.picture, most), fetch(numbersPath(`deep/${one.picture}`)).then((answer) => answer.json()).catch(() => null)]);
        if (!stage) { letGo(rock); letGo(shape); return; }
        if (!rock || !net) throw new Error('the picture of the home is missing');
        relief = { ...net, far: unpackFar(net) };
        shaped = Boolean(shape);
        if (shaped) stage.forms(FORMS);
        stage.mesh('rock', netMesh(one, relief), rock, { edges: true, shape });
        letGo(shape);
        for (const { picture } of one.wings ?? []) keepPlace(picture); // between the rock and the boards that lie on it
        letGo(rock); // the graphics card has it now
        world = one;
        for (const wing of one.wings ?? []) glimpsed.set(wing.picture, glimpse(wing).catch(() => null)); // without it the painting hangs all the same
        const [wide, tall] = one.unit, { away: eye } = one;
        ambient = hangInDepth(stage, `deep/${one.picture}`, { pointAt: (x, y, away) => [((x - 0.5) * wide * away) / eye, ((0.5 - y) * tall * away) / eye, eye - away], across: wide / eye });
        await furnish();
        await hangSigns();
    }

    const wings = new Set(), glimpsed = new Map(); // the pictures of those that hang, or are on their way; picture -> when its glimpse hangs
    const wingMesh = ({ across }) => netMesh(world, relief, across.map((share) => Math.round(share * relief.columns)), OVERLAP);
    /** Who is at the side sooner than its painting sees a soft glimpse of it there. */
    async function glimpse(wing) {
        const soft = await unpacked(GLIMPSES[`deep/${wing.picture}`]);
        if (stage) stage.mesh(wing.picture, wingMesh(wing), soft, { edges: true });
        letGo(soft);
    }
    /** The cavern goes on to both sides: what lies there is fetched when it nearly comes into sight. window: what is seen of the plane z = 0, units */
    function hangWings({ left, right }) {
        for (const wing of world.wings ?? []) {
            const { picture: name, across: [from, to] } = wing;
            const [first, last] = [from, to].map((share) => (share - 0.5) * world.unit[0]);
            if (wings.has(name) || right + SOON < first || left - SOON > last) continue;
            wings.add(name);
            const most = pixelsAcross(world.unit, canvas.clientWidth, canvas.clientHeight, sceneRatio(), SHARP) * (to - from);
            Promise.all([loadPicture(`deep/${name}`, most), shapeOf(name, most), glimpsed.get(name)]).then(([painting, shape]) => {
                if (stage && painting) stage.mesh(name, wingMesh(wing), painting, { edges: true, shape });
                news += 1;
                letGo(painting);
                letGo(shape);
            });
        }
    }

    const pieces = new Set(), boards = new Map(); // ids of the rooms whose painted piece hangs; room id -> { key: what is written on it, star: where its star is, or null }
    const nightly = () => nameOf(lamps) === 'night';
    /** Their boards and what stands beside their openings, and on the boards their names; written anew only where the words or the hour are others. */
    async function hangSigns() {
        if (!world) return;
        for (const id of [...pieces]) if (!named.some((one) => one.id === id)) { for (const kind of ['piece', 'words', 'gleam']) stage.remove(`${kind}-${id}`); pieces.delete(id); boards.delete(id); }
        await Promise.all(named.map(async ({ id }) => {
            if (pieces.has(id)) return;
            pieces.add(id);
            const painted = await loadPicture(`deep/things/${id}`);
            if (!stage || !painted || !pieces.has(id)) { letGo(painted); return; }
            stage.mesh(`piece-${id}`, pieceMesh(world, relief, THINGS[id].box), painted, { edges: true });
            letGo(painted);
        }));
        if (!stage) return;
        for (const { id, text, cost } of named) {
            const key = `${text}/${cost}/${nightly()}`;
            if (boards.get(id)?.key === key) continue;
            const { picture, star } = wordsPicture(text, { cost, shape: boardShape(id), night: nightly(), ratio: sceneRatio() });
            stage.remove(`words-${id}`);
            stage.mesh(`words-${id}`, wordsMesh(world, relief, id), picture, { edges: true });
            if (nightly()) stage.lightOn(`words-${id}`, [1, 1, 1]);
            boards.set(id, { key, star: cost ? spotOn(world, relief, id, star, 0.5) : null });
        }
        news += 1;
    }
    /** Where work can go on the star on the board gleams. */
    function gleam(seconds, still) {
        for (const { id, ready } of named) {
            const star = ready && boards.get(id)?.star;
            if (!star) { stage.remove(`gleam-${id}`); continue; }
            const [x, y, z] = star, size = GLEAMS.size, much = still ? GLEAMS.bright / 2 : GLEAMS.bright * (0.5 + 0.5 * Math.sin((seconds / GLEAMS.seconds) * Math.PI * 2));
            stage.sheet(`gleam-${id}`, { at: [x, y - size / 2, z], width: size, height: size, picture: goldShine(), glow: much, shared: true });
        }
    }
    const rich = () => detail('scene') < PLAIN_FROM; // asked anew for every picture: a phone may take a step down in a cavern, and this scene is still there when it comes back
    const thrown = () => shines.get('thrown') ?? shines.set('thrown', pictureOf({ kind: 'shine', hangs: true }, 160)).get('thrown');
    const poolOf = (tint) => shines.get(`pool ${tint}`) ?? shines.set(`pool ${tint}`, pictureOf({ kind: 'shine', tint, hangs: true, room: POOL.room }, 128)).get(`pool ${tint}`);
    const goldShine = () => shines.get('#ffc65a') ?? shines.set('#ffc65a', shineOf('#ffc65a')).get('#ffc65a');

    const shades = new Map(); // room id and how it is -> picture
    /** The shade of an opening, darker while stones shut it. */
    function shadeIn(id, open) {
        const key = `${id}/${open}`;
        if (!shades.has(key)) shades.set(key, shadePicture(SHADES[id], open ? LOOKED_INTO : 1));
        stage.sheet(`shade-${id}`, { ...shadeInside(world, relief, id), picture: shades.get(key), shared: true });
    }
    const spilt = new Set(); // ids of the caverns whose ground lies on their sill
    /** What has run out of a cavern over its sill; it stays, whether stones shut the way behind it or not. */
    async function spill(id) {
        if (!SPILLS[id] || spilt.has(id)) return;
        spilt.add(id);
        const painted = await sent(`deep/things/spill-${id}`);
        if (stage && painted) stage.mesh(`spill-${id}`, pieceMesh(world, relief, SPILLS[id]), painted, { edges: true });
        letGo(painted);
    }
    const joined = new Set(); // ids of the caverns one can walk into: the ledge goes on into them
    /** What joins an open cavern to the rock: the thickness of the wall round its opening and the ground of the ledge that runs on in there. Under the rock, over the view. */
    async function join(id) {
        if (!FLOORS[id] || joined.has(id)) return;
        joined.add(id);
        const painted = await sent(`deep/things/way-in-${id}`);
        if (stage && painted && joined.has(id)) stage.mesh(`way-in-${id}`, pieceMesh(world, relief, FLOORS[id]), painted, { soft: true });
        letGo(painted);
    }
    const heaped = new Map(), hungAt = new Map(); // room id -> how much of its heap lies there; the pictures of its stones, by the key of what they hang on
    const piles = new Map(); // room id -> the painting of its stones, only as long as openings are being furnished
    function pile(id) {
        if (!piles.has(id)) piles.set(id, loadPicture(`base/shut-${id}`).then((painted) => painted ?? loadPicture('base/heap')));
        return piles.get(id);
    }
    /** Stones lie there (hung: [how to hang them, their picture]) or are gone; what hung there before is given back. */
    function lie(id, key, hung) {
        const at = `${key}-${id}`, before = hungAt.get(at);
        if (hung) { hung[0](at, hung[1]); hung[1].width = 0; } else stage.remove(at); // the graphics card has it now
        if (before) stage.forget(before);
        hungAt.set(at, hung?.[1]);
    }
    /** The stones of an opening: while they shut it the far ones lie behind its arch, the near ones on the ledge before it, over what has run out there; when the way is free a few stay at the feet of the arch. */
    async function heap(id, left) {
        if (heaped.get(id) === left) return;
        heaped.set(id, left);
        const feet = left ? [] : FEET[id] ?? [], painted = (left || feet.length) && await pile(id);
        if (!stage || heaped.get(id) !== left) return;
        const hung = {}, size = painted && sizeOf(painted), aspect = painted && size[0] / size[1];
        const lay = (name, { shadow: under, near }, mesh) => { // the stones lie before their shadow, and that before the rock
            for (const [kind, one, before, thin] of [['shadow', under, 1, 3], ['near', near, 3, 1]]) hung[`${name}-${kind}`] = [(key, picture) => stage.mesh(key, mesh(before, thin), picture, { edges: true }), one];
        };
        if (painted && left) {
            const { corners, uv } = heapInside(world, relief, id, aspect), all = heapPictures(painted, size, lying(id, left, heapBox(world, id, aspect).within));
            hung['heap-far'] = [(key, picture) => stage.panel(key, corners, picture, uv), all.far];
            if (all.near) lay('heap', all, (before, thin) => heapBefore(world, relief, id, aspect, before, thin));
        }
        if (painted) for (const [group, ...where] of feet) { const one = groupPictures(painted, size, id, group); lay(`foot-${group}`, one, (before, thin) => stonesAt(world, relief, id, where, one, before, thin)); }
        for (const key of ['heap-far', 'heap-shadow', 'heap-near', 'foot-left-shadow', 'foot-left-near', 'foot-right-shadow', 'foot-right-near']) lie(id, key, hung[key]);
    }
    const shadeUnder = (key, [x, y, z], wide) => stage.sheet(key, { at: [x, y, z - 1], width: wide, height: wide * 0.2, below: 0.5, picture: shade, shared: true });
    let furnishing = 0;
    // what lies behind the openings and before them
    async function furnish() {
        if (!world) return;
        furnishing += 1;
        for (const { id, vista: { art, part }, state, left } of openings) { // all their pictures are on their way at once: one after the other, a phone would wait for each of them
            if (state !== 'rock') picture(art, part);
            if (state === 'open' && FLOORS[id] && !joined.has(id)) sendFor(`deep/things/way-in-${id}`);
            if (state !== 'rock' && SPILLS[id] && !spilt.has(id)) { sendFor(`deep/things/spill-${id}`); keepPlace(`spill-${id}`); }
            const lies = state === 'open' ? (FEET[id] ?? []).map(([group]) => `foot-${group}`) : ['heap'];
            if (!lies.length || heaped.get(id) === (state === 'open' ? 0 : left)) continue;
            pile(id);
            for (const name of lies) for (const kind of ['shadow', 'near']) if (!hungAt.get(`${name}-${kind}-${id}`)) keepPlace(`${name}-${kind}-${id}`);
        }
        try { for (const one of openings) await furnishOne(one); } finally {
            furnishing -= 1;
            if (!furnishing) { for (const painted of piles.values()) painted.then(letGo); piles.clear(); }
        }
        shineSuns();
        lightCaverns();
        news += 1;
    }
    async function furnishOne({ id, vista: { art, part }, state, left }) {
        const vista = state === 'rock' ? null : await picture(art, part);
        const stones = state !== 'open';
        if (!stage) return;
        const { corners, uv, to } = vistaBehind(world, id, vista?.shape ?? 2);
        if (vista && SUNS_BEHIND[id] && !suns.has(id)) suns.set(id, { shape: vista.shape, picture: sunlight(vista.on, SUNS_BEHIND[id], 1) }); // while the page still has the painting
        if (vista) show(`vista-${id}`, corners, vista, uv, to);
        else stage.panel(`vista-${id}`, corners, dark, [0, 0, 1, 1], to);
        shadeIn(id, !stones);
        if (vista) await spill(id);
        if (stage) await heap(id, stones ? left : 0);
        if (!stage) return; // left meanwhile
        if (vista && !stones) await join(id); else if (joined.delete(id)) stage.remove(`way-in-${id}`); // stones lie on the sill, over all of it
        if (stage) burn(id, state);
    }
    const suns = new Map(); // id -> the magic sun in what is seen through that opening: it shines by itself, the more the darker it is
    function shineSuns() {
        for (const { id, state } of openings) {
            const sun = suns.get(id);
            if (!stage || !world || !sun) continue;
            if (!light.magic || state === 'rock') { stage.remove(`sun-${id}`); continue; }
            stage.mesh(`sun-${id}`, pieceBehind(world, id, sun.shape, pieceOf(SUNS_BEHIND[id]), light.magic), sun.picture, { soft: true });
            stage.lightOn(`sun-${id}`, [1, 1, 1]);
        }
    }
    /** What is seen through an opening is warm by night where a fire burns in there. The light a child has chosen for a cavern shines in it. */
    function lightCaverns() {
        if (!stage || !world) return;
        for (const { id, view, inside, light: chosen } of openings) {
            const seen = WORLDS[view] && seenInside(light.place, hourIn(WORLDS[view], lamps).place), air = inside ? airBeside(WORLDS[inside], WORLDS[view]) : [1, 1, 1];
            stage.lightOn(`vista-${id}`, seen ? seen.map((part, i) => part * (air[i] ?? 1)) : null);
            if (!chosen) { stage.remove(`lamp-${id}`); continue; }
            if (!shines.has(chosen)) shines.set(chosen, shineOf(chosen));
            stage.mesh(`lamp-${id}`, lampInside(world, id, world.doors[id].high * LAMP_IN.size, blend(lamps, (name) => LAMP_IN.much[name])), shines.get(chosen), { soft: true, glow: true });
        }
    }
    /** What burns in a cavern shines out of its opening. A hearth is only seen when no stones shut it; embers glow between them, too. */
    function burn(id, state) {
        if (!FIRES[id] || (state === 'rock' && id !== 'cave-fire')) { stage.remove(`fire-${id}`); return; }
        const { at: [x, y, z], high } = world.doors[id], size = high * 2.2, tint = FIRES[id];
        if (!shines.has(tint)) shines.set(tint, pictureOf({ kind: 'shine', tint }, 128));
        stage.sheet(`fire-${id}`, { at: [x, y + high * 0.42 - size / 2, z], width: size, height: size, picture: shines.get(tint), glow: 1, shared: true });
    }

    let lives = () => null; // friend id -> the picture of one that is alive (dragons/lively.js), or null
    const fresh = new Set(); // whose picture is another one than in the last drawing
    const lanternBeat = (seconds, index, still) => (still ? 1 : 0.96 + 0.04 * Math.sin(seconds * (0.8 + 0.07 * (index % 5)) + index * 2.3)); // it swells and sinks, slowly, each in its own time
    const glows = ({ id, state }) => Boolean(FIRES[id]) && (state !== 'rock' || id === 'cave-fire');
    /** All that throws light on the rock. */
    function burning(seconds, still) {
        const fires = openings.filter(glows), lit = openings.filter(({ id, light: chosen }) => chosen && !FIRES[id]);
        return [
            ...world.lanterns.map((at, index) => lanternAt(at, lamps, lanternBeat(seconds, index, still))),
            ...Object.entries(SET_DOWN).filter(([id]) => pieces.has(id)).map(([, { at: [u, v] }]) => lanternAt(placeOf(world, u, v, farAt(relief, u, v)), lamps)),
            ...fires.map(({ id }, index) => fireIn(world.doors[id], FIRES[id], lamps, lanternBeat(seconds, index + 2, still))),
            ...lit.map(({ id, light: chosen }) => fireIn(world.doors[id], chosen, lamps)),
        ];
    }

    function stand(seconds, still) {
        if (egg) {
            const { at, tall } = eggIn(EGG_PLACE.room), size = (tall * VIEW.high) / VIEW.egg;
            stage.sheet('egg', { at, width: (size * VIEW.wide) / VIEW.high, height: size, below: 1 - VIEW.foot[1] / VIEW.high, picture: egg, haze: airAt(at[2]), light: light.mates });
        }
        for (const [index, { id, room, place, picture: drawn, asleep, lies }] of living.entries()) {
            const way = ways.get(id), alive = way?.picture ? null : lives(id), picture = way?.picture ?? alive ?? drawn, { floor, figure, aspect = 1 } = picture.width > picture.height ? LIVELY : STILL;
            const { at: [x, y, z], tall } = way ?? placeBefore(room, place), moves = still || lies || way?.picture || alive ? null : idling(seconds, index), size = tall / figure, wide = size * aspect;
            const breath = still || way?.picture ? 1 : 1 + Math.sin(seconds * (asleep ? 1.2 : 2.1) + index * 1.7) * (asleep ? 0.03 : 0.016), left = way ? way.left : (place === 2) !== Boolean(moves?.turned), up = way ? 0 : (moves?.up ?? 0) * tall;
            stage.sheet(`dragon-${id}`, { at: [x, y + up, z], width: left ? -wide : wide, height: size * breath, below: 1 - floor, picture, haze: airAt(z), light: asleep ? light.mates : light.dragon }); // one that sleeps lies in the shade, not in the light that falls on who is awake
            if (way?.changed || (alive && fresh.has(id))) stage.repaint(`dragon-${id}`);
            if (way && !way.grounded) stage.remove(`under-${id}`); else shadeUnder(`under-${id}`, [x, y, z], (tall / STILL.figure) * 0.62);
        }
        fresh.clear();
        const lights = rich();
        for (const one of openings) {
            if (lights || !glows(one)) { stage.remove(`pool-${one.id}`); continue; }
            const { at: [x, y, z], high } = world.doors[one.id], tall = high * POOL.high, warm = blend(lamps, (name) => POOL.much[name]);
            stage.sheet(`pool-${one.id}`, { at: [x, y + high * POOL.up - tall / 2, z + POOL.before], width: high * POOL.wide, height: tall, picture: poolOf(FIRES[one.id]), glow: 1 - POOL.hides * warm, haze: [0, 0, 0, 1 - warm], shared: true });
        }
        const wide = LAMP * ROOM, { much } = lampLight(lamps);
        for (const [index, [x, y, z]] of world.lanterns.entries()) { // what it throws down the wall through the air is calm
            const size = LAMP * lanternBeat(seconds, index, still);
            if (!lights) stage.remove(`thrown${index}`);
            else stage.sheet(`thrown${index}`, { at: [x, y - wide / 2, z + 12], width: wide, height: wide, picture: thrown(), glow: 1, haze: [0, 0, 0, 1 - much], shared: true });
            stage.sheet(`light${index}`, { at: [x, y - size / 2, z + 13], width: size, height: size, picture: goldShine(), glow: 1, haze: [0, 0, 0, 1 - blend(lamps, (name) => CORE[name])], shared: true });
        }
        for (const [id, { at: [u, v], size }] of Object.entries(SET_DOWN)) {
            if (!pieces.has(id)) { stage.remove(`set-${id}`); continue; }
            const [x, y, z] = placeOf(world, u, v, farAt(relief, u, v) - 4);
            stage.sheet(`set-${id}`, { at: [x, y - size / 2, z], width: size, height: size, picture: goldShine(), glow: 1, haze: [0, 0, 0, 1 - blend(lamps, (name) => CORE[name])], shared: true });
        }
    }

    return {
        seen: hang,
        async doors(list) { openings = list; await furnish(); },
        async signs(list) { named = list; await hangSigns(); },
        live(list) {
            for (const { id } of living) if (!list.some((one) => one.id === id)) { stage?.remove(`dragon-${id}`); stage?.remove(`under-${id}`); }
            living = list;
            news += 1;
        },
        travel(next) { ways = next; },
        /** pictureOf(id), and the ids of those whose picture has changed since the last drawing */
        alive(pictureOf, changed) { lives = pictureOf; for (const id of changed) fresh.add(id); },
        /** picture: of hatch/far.js, or null: none lies in the nests. */
        egg(picture) { if (egg) stage?.remove('egg'); egg = picture; news += 1; },
        relief: () => relief,
        news: () => news,
        hour(dark) { light = blendLight(dark, (name) => LIGHTS[name]); stage?.light(light.place); lamps = dark; shineSuns(); lightCaverns(); hangSigns(); },
        draw({ camera, walk = undefined, aside = [0, 0], seconds = 0, still = false }) {
            if (!stage || !world) return;
            onScreen.fit();
            const { eye, window } = eyeOn(numbers, camera, aside, ...onScreen.size());
            hangWings(window);
            stand(seconds, still);
            if (shaped) stage.lamps(lampsNear(burning(seconds, still), window));
            gleam(seconds, still);
            ambient(still ? null : seconds);
            stage.look({ ...windowCamera({ eye, window, near: 200, far: 5000 }), walk });
            stage.draw();
        },
        leave() {
            onScreen.leave();
            stage?.dispose();
            stage = null;
            pictures.forEach((coming) => coming.then((one) => letGo(one?.on)));
            ahead.forEach((coming) => coming.then(letGo));
        },
    };
}
