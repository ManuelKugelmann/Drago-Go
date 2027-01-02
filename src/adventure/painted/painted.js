// A level as a painted landscape: one painting on its own relief (data/landscapes.js, kit/net.js), larger than the window. Things and the
// dragon stand in it at their depth, so the land hides what is behind it and the far side is smaller. The camera goes with the dragon and
// is moved and brought nearer by hand (kit/pan.js, kit/grip.js). A tap means a thing or a place on the ground, never a square (place.js).
// A device that cannot do that in depth shows the same painting without its relief on a plain canvas (still.js); all else stays as it is.
// Light and the end of the story go over it as over the other views (deep/deep.js, scene.js), which stay where this one cannot be shown.
import { artPath, numbersPath } from '../../art.js';
import { calm } from '../../calm.js';
import { CATEGORIES } from '../../data/dragons.js';
import { LANDSCAPES } from '../../data/landscapes.js';
import { ADVENTURE_LIGHTS } from '../../data/light.js';
import { LIVING_LANDS } from '../../data/living.js';
import { covered } from '../../dragons/painted/canvas.js';
import { createLean } from '../../encounter/lean.js';
import { SIGHTS } from '../../data/sights.js';
import { LAST_DETAIL, PLAIN_FROM, detail, fidelity } from '../../fidelity.js';
import { gripPicture } from '../../kit/grip.js';
import { createLoop } from '../../loop.js';
import { farAt, netMesh, placeOf, unpackFar } from '../../kit/net.js';
import { cameraBetween, eyeOn, gripped, pixelsAcross, within } from '../../kit/pan.js';
import { shineOf } from '../../kit/soft.js';
import { sceneRatio } from '../../scene3d/fitted.js';
import { livingAt } from '../../scene3d/living.js';
import { windowCamera } from '../../scene3d/maths.js';
import { createStage } from '../../scene3d/stage.js';
import { letGo, unpacked } from '../../unpacked.js';
import { FLAT, UPRIGHT, canvasOf, flatPicture, ringPicture, shadowPicture, uprightPicture } from '../deep/pictures.js';
import { drawStars } from '../deep/sky.js';
import { asideFrom } from '../deep/eye.js';
import { LIVING } from '../deep/walker.js';
import { drawEnding } from '../ending.js';
import { drawFound } from '../drawFound.js';
import { SEAT, WAVES, asideAt, dragonAside, gazeAt } from '../farewell.js';
import { KEPT, drawLight, fadeOf, lightTowards } from '../light.js';
import { lookOf } from '../look.js';
import { approach, passable, thingAt } from '../rules.js';
import { sightAt } from '../sights.js';
import { drawThing, shownOf } from '../things.js';
import { createDusk } from './dusk.js';
import { NEARER as LOW, RESTS, aboveWords, cameraOver, cameraUp, crossingAt, fliesAside, freeMiddle, fromPainting, groundAt, gapAt, inPainting, inWindow, lyingAt, meantAt, openSky, opensAt, placeOn, restsOver, rowsCloser, seenFrom, seenAt, spotSeen, wordsFrom } from './place.js';
import { createStill } from './still.js';
import { createStirs } from './stirred.js';
import { STIR } from './stir.js';

const PIECE_PX = { full: 320, light: 128 }; // a thing's own picture
const LYING = (thing) => thing.kind === 'bridge' || (thing.kind === 'power' && (thing.needs === 'ice' || thing.needs === 'water' || thing.needs === 'sky')); // on the water, or a gap in the ground
const CLOSES = { kinds: ['gate', 'void'], fills: 0.75, least: 0.6, most: 1.3, look: 2 }; // what closes a gap in the rock is as wide as its gap: so much of it, in squares; at most so many squares the gap is looked for
const FOOT = 0.1; // share of a thing's picture that lies under its foot
const ROOTS = 0.12; // squares over which a thing's lower edge runs out into the ground: its picture ends in a straight line; a bush in tufts, as into grass, where the place is not of rock
const NEARER = { thing: 1, dragon: 1.6, across: 3.5 }; // metres before its place on the ground: nothing stands in the ground, nor lies what leads to a higher bank in its rock
const LIFT = 0.25; // metres what lies on the ground is above it
const SHADE = { wide: 1.1, deep: 0.62, dragon: 1.25 }; // squares: the shade on the ground under what stands there, darkest at its foot
const TONE = { share: 0.12, px: 64 }; // so much of the colour of the painted ground under it a thing takes on; the painting made so small, on its shorter side, to ask it
const KIND = { wide: 1.7, lift: 0.6, strong: [[0, 0.62], [0.5, 0.5], [0.78, 0.2], [1, 0]], up: [[0, 0.58], [0.05, 0.34], [0.12, 0.12], [0.22, 0]] }; // squares: the light on the ground at a spot that waits for a kind of dragon, in its colour; so much of LIFT nearer the ground than a shade; how strong from its middle to its rim; up: and on the thing itself, from its foot upwards, shares of its picture
const DRAGON = 1.7; // squares, the still picture
const HOP = 0.14; // squares one that is a still picture hops from one to the next
const WORDS_MS = 250; // ms between two looks at where the words begin, at the end of a place
const OWN = [1, 1, 1, 0]; // the light on the dragon: it keeps all of its colours
const SIDESTEP = { speed: 4.5, gap: 0.05 }; // when it makes room for what is behind it: squares a second; a longer gap between two pictures counts as this many seconds
const FOLLOWS = 3.5; // how fast the camera goes after the dragon, a second
const STILL = { gap: 28, ratio: 1.5 }; // the still view: ms between two pictures at least, so about 30 a second while somebody walks; pixels per px at least where the screen has them: it is drawn so seldom that it can be sharp
const ARRIVES = { seconds: 2, back: 0.3, lifted: 150 }; // the way down to the dragon when a place opens; and what is left of it when a touch ends it; ms after the finger is lifted until its tap is through
const FLOW = { held: 100, looks: 1000 }; // ms: the water of a place stands so long between two pictures of it; while it lies still it is looked so often whether it may move again
const SWAY = { aside: 0.012, up: 0.008 }; // shares of how far away it is, the eye goes with the phone's tilt or the mouse: near land passes far land
const GLINT = { every: 4200, lasts: 900, colour: '#ffe9a8', wide: 0.9, high: 0.75 }; // ms; what can be used glints in turn; squares
const FUNKEL = { up: 0.72, right: 1.7, at: 0.45 }; // as in deep.js: how far up Funkel flies at the end; here: so far down from the name of the place to where the sky ends
const STARRY = { many: 160, around: [[0, 0], [-7, 0], [7, 0], [0, -7], [0, 7]] }; // stars over a painted sky, before those before a peak are left out; px around a star where the sky is open too
const HINT = { least: 12000, most: 20000, edge: 24, before: 0.95, joy: 0.9, bright: 0.78 }; // ms between two glints of what is not discovered yet, while nobody walks; px it keeps from the edges; what answers is so much of the way to what is painted there; squares over its feet the stars of the dragon's joy begin; from so bright on the painting counts as bright
const ROOM = { near: 60, far: 2400 }; // metres from the eye between which everything lies

const arrived = new Set(); // the places that have opened with a look at them from above, in this visit

/** scene: of createScene in scene.js; still: without 3D. -> null where this place has no painting or there is no 3D, else as createDeep: { resize, draw, tileAt, spotOf, useArt, leave }, and still */
export function createPainted(scene, { lost, ready, inSight, still = false }) {
    const { island } = scene, place = LANDSCAPES[island.id], glass = document.createElement('canvas');
    if (!place) return null;
    let stage = null;
    try { stage = still ? createStill(place.unit) : createStage(glass, { patient: true }); } catch (error) { console.warn(error); }
    if (!stage) return null;
    const { cell, up } = place, { air, closed, dark } = lookOf(island), shade = shadowPicture(dark), glint = shineOf(GLINT.colour), ringMark = ringPicture(), lean = createLean();
    const shown = new Map(), upright = new Map(), lain = new Map(), lights = new Map(), nightly = fadeOf(island.theme, 'night');
    const flatter = rowsCloser(place), small = place.unit.map((side) => Math.round((TONE.px * side) / Math.min(...place.unit)));
    const widths = new Map(), stirs = createStirs(stage), sights = SIGHTS[island.id] ?? [], tall = place.unit[1] / place.unit[0];
    let tones = null, net = null, farthest = null, dusk = null, flies = null;
    let hung = false, size = null, seen = null, look = null, view = null, free = 0, named = 0, under = 0, drawn = null, last = null, dressed = null;
    let wordsAt = null, wordsSeen = -1e9; // where the last words of a finished place begin, px from the window's top, and when that was looked up
    let byHand = false, rests = RESTS, chosen = 1, stoodAt = '', drawnAt = 0, aside = 0, footing = null, stepped = 0, pale = -1, waved = false, made = 0, sighted = false;
    let glides = null, touched = 0; // glides: { from, began, seconds } while the camera comes down to the dragon; touched: a finger has ended that, and its tap means what it saw
    let held = null, release = null, pressed = 0, dragged = false, hintAt = 0, waits = 0, flows = false;

    const ratioNow = () => (still ? Math.max(sceneRatio(), Math.min(STILL.ratio, window.devicePixelRatio || 1)) : sceneRatio());

    function fail() {
        if (!stage) return;
        const gone = stage;
        stage = null;
        gone.dispose();
        tide.stop();
        letHold();
        lost();
    }
    glass.addEventListener('webglcontextlost', fail);

    async function hang() {
        const name = `deep/place-${island.id}`, most = pixelsAcross(place.unit, window.innerWidth, window.innerHeight, ratioNow(), RESTS);
        const moves = !still && fidelity() === 'full' && LIVING_LANDS.includes(island.id) ? unpacked(artPath(`${name}-living`)).catch(() => null) : null; // what of it moves by itself (scene3d/living.js)
        const [painting, relief, living] = await Promise.all([unpacked(artPath(name), most), fetch(numbersPath(name)).then((answer) => answer.json()).then((one) => ({ ...one, far: unpackFar(one) })), moves]);
        if (!stage) return [painting, living].forEach(letGo);
        net = relief;
        if (still) stage.painting(painting);
        else stage.mesh('place', netMesh(place, relief), painting, { living }); // solid: what lies on the ground is laid over it
        try { tones = canvasOf(...small, (ctx) => ctx.drawImage(painting, 0, 0, ...small)).getContext('2d').getImageData(0, 0, ...small).data; } catch { /* things keep their own colours */ }
        const fine = await stage.ready();
        if (!still) [painting, living].forEach(letGo); // the graphics card has them now
        if (!stage) return;
        if (!fine) throw new Error('the place cannot be drawn in depth');
        hung = true;
        flows = Boolean(living);
        if (flows) tide.start();
        ready();
    }
    hang().catch((error) => { console.warn(error); fail(); });

    const before = ([x, y, z], nearer) => [x, y, z + nearer];
    const above = ([x, y, z], metres) => [x + up[0] * metres, y + up[1] * metres, z + up[2] * metres];
    const groundOf = ({ x, y }) => groundAt(place, x, y) ?? groundAt(place, Math.round(x), Math.round(y));
    const sees = (point) => seenAt(seen, view.camera, view.aside, size.width, size.height, point);

    // By night the place loses some of its own colour before the dark is laid over it; the dragon none, the things to tap less.
    function fade(share) {
        if (share === pale) return;
        pale = share;
        stage.light([1, 1, 1, share]);
        shown.clear(); // the things are stood again, with their own light
    }

    // Something soft that lies on the ground, so many squares wide and deep: made once, then only moved. at: null takes it out of sight.
    function lie(key, at, wide, deep, picture, lift = 1) {
        const made = `${wide} ${deep}`;
        if (lain.get(key) !== made) { lain.set(key, made); stage.mesh(key, lyingAt([0, 0, 0], up, wide * cell, deep * cell), picture, { soft: true }); }
        stage.move(key, at && above(at, LIFT * lift));
    }

    // The colour of the painted ground at a place, as the air a thing stands in: it takes on a little of it.
    const paintedAt = ([across, down]) => { const [wide, high] = small; return (Math.min(high - 1, Math.max(0, Math.floor(down * high))) * wide + Math.min(wide - 1, Math.max(0, Math.floor(across * wide)))) * 4; };
    function toneAt(at) {
        const from = paintedAt(inPainting(place, at));
        return tones ? [tones[from] / 255, tones[from + 1] / 255, tones[from + 2] / 255, TONE.share] : [0, 0, 0, 0];
    }
    // Is the painting bright at a spot (shares of it)? Snow, pale sand, a pale sky: light adds nothing there.
    function brightAt(spot) {
        const from = paintedAt(spot);
        return Boolean(tones) && 0.2126 * tones[from] + 0.7152 * tones[from + 1] + 0.0722 * tones[from + 2] > HINT.bright * 255;
    }

    // How much larger or smaller than usual a thing is: a gate or the void fits the gap in the rock it stands in, measured on the relief.
    function grownOf(thing) {
        if (!CLOSES.kinds.includes(thing.kind) || !net) return 1;
        if (!widths.has(thing.id)) widths.set(thing.id, Math.min(CLOSES.most, Math.max(CLOSES.least, (CLOSES.fills * gapAt(place, net, groundOf(thing), CLOSES.look * cell)) / cell)));
        return widths.get(thing.id);
    }

    function stand(thing, at, picture) {
        const grown = grownOf(thing);
        upright.set(thing.id, picture);
        stage.sheet(thing.id, { at: before(at, NEARER.thing), width: UPRIGHT.wide * cell * grown, height: UPRIGHT.tall * cell * grown, below: FOOT, foot: ROOTS * cell, tufts: thing.kind === 'bush' && !closed, picture, light: [1, 1, 1, pale * KEPT], haze: toneAt(at) });
        if (thing.kind !== 'void') lie(`${thing.id} shade`, at, SHADE.wide * grown, SHADE.deep * grown, shade); // the void throws no shadow
    }

    // A spot that waits for a kind of dragon shines on the ground in the colour of that kind, until it is done.
    const kindOf = (thing) => CATEGORIES[thing.needs]?.color ?? '#ffffff';
    const fading = (tone, colour, stops) => { for (const [from, share] of stops) tone.addColorStop(from, `${colour}${Math.round(share * 255).toString(16).padStart(2, '0')}`); return tone; };
    function shine(thing, at, done) {
        const colour = kindOf(thing);
        if (!lights.has(colour)) lights.set(colour, canvasOf(64, 64, (ctx) => {
            const tone = fading(ctx.createRadialGradient(32, 32, 0, 32, 32, 32), colour, KIND.strong);
            ctx.fillStyle = tone;
            ctx.fillRect(0, 0, 64, 64);
        }));
        lie(`${thing.id} kind`, done ? null : LYING(thing) ? before(at, NEARER.across) : at, KIND.wide, KIND.wide, lights.get(colour), KIND.lift);
        stage.lightOn(`${thing.id} kind`, OWN); // it shines by night as by day
    }

    // That light falls on the thing, too: from its foot upwards, or its lower edge would cut the light off in a line.
    function litFromBelow(picture, colour) {
        const ctx = picture.getContext('2d'), { width, height } = picture, foot = height * (1 - FOOT);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = fading(ctx.createLinearGradient(0, foot, 0, foot - height), colour, KIND.up);
        ctx.fillRect(0, 0, width, height);
        return picture;
    }

    // A thing is painted again only when something about it has changed.
    function dressThings(state) {
        if (dressed !== scene.art) { dressed = scene.art; shown.clear(); }
        for (const thing of island.things) {
            const now = `${shownOf(island, state, thing)},${Boolean(scene.ending || scene.found)}`;
            if (shown.get(thing.id) === now) continue;
            shown.set(thing.id, now);
            const at = groundOf(thing), px = PIECE_PX[fidelity()];
            if (!at) continue;
            if (thing.kind === 'void' && state.done[thing.id]) { stage.remove(thing.id); upright.delete(thing.id); continue; } // nothing of it is left
            const paint = (ctx, T) => { ctx.translate(-thing.x * T, -thing.y * T); drawThing(ctx, island, state, thing, T, scene.art, Boolean(scene.ending || scene.found), false); };
            // a bridge and a cloud over a gap reach from bank to bank; ice and stones lie level on the water, before the rock of a higher bank
            if (LYING(thing)) {
                const floats = thing.needs === 'ice' || thing.needs === 'water';
                stage.mesh(thing.id, floats ? lyingAt(above(at, LIFT), up, FLAT * cell) : crossingAt(place, thing.x, thing.y, FLAT, LIFT), flatPicture(px, paint), { soft: true });
                if (thing.kind === 'power') stage.move(thing.id, before([0, 0, 0], NEARER.across));
            } else stand(thing, at, thing.kind === 'power' && !state.done[thing.id] ? litFromBelow(uprightPicture(px, paint), kindOf(thing)) : uprightPicture(px, paint));
            if (thing.kind === 'power') shine(thing, at, state.done[thing.id]);
        }
    }

    // At the end of the story all who stand before the shrine make room, and watch Funkel go. -> where the dragon is
    function makeRoom(dragon) {
        const shrine = island.things.find(({ kind }) => kind === 'shrine'), way = asideAt(scene.ending.seconds);
        const moved = (who, { x, y }) => ({ x: who.x + x * way, y: who.y + y * way }), goes = dragonAside(dragon, shrine);
        if (way === 1) scene.walker?.stay('right');
        else if (way && goes.x) {
            scene.walker?.go(dragon, { x: dragon.x + goes.x, y: dragon.y });
            scene.walker?.went((way - made) * Math.abs(goes.x));
        }
        made = way;
        if (!waved && scene.ending.seconds > WAVES) { waved = true; scene.walker?.wave(); }
        return { ...dragon, ...moved(dragon, goes), facing: 1, hop: goes.x ? Math.sin(way * Math.PI) : 0 };
    }

    // Where it stops it takes half a step to the side of what is behind it, so that is not hidden. Little by little, so it does not jump;
    // a still dragon is not drawn again once it stands, so then it has to be there.
    function stepAside(state, target, now) {
        const behind = thingAt(island, state.x, state.y - 1), stops = !target || behind === thingAt(island, target.x, target.y);
        const goal = behind && stops && !scene.ending && upright.has(behind.id) ? asideFrom(island, state, state) : 0;
        const most = !scene.walker && !target ? Infinity : SIDESTEP.speed * Math.min(SIDESTEP.gap, (now - stepped) / 1000);
        stepped = now;
        aside += Math.max(-most, Math.min(most, goal - aside));
    }
    // beside its square: on the next one's ground where there is one, else as far over the water as its feet stay on its own
    function footOf(dragon) {
        const next = aside && place.spots[Math.round(dragon.y)]?.[Math.round(dragon.x) + Math.sign(aside)], at = groundOf(next ? { ...dragon, x: dragon.x + aside } : dragon);
        return at && !next && aside ? [at[0] + aside * cell, at[1], at[2]] : at;
    }

    function dressDragon(dragon) {
        const foot = footOf(dragon);
        if (!foot) return;
        footing = foot;
        const at = before(foot, NEARER.dragon), living = scene.walker?.picture();
        lie('dragon shade', foot, SHADE.dragon, SHADE.deep, shade, 1.5);
        if (living?.width) {
            stage.sheet('dragon', { at, width: LIVING.wide * cell, height: LIVING.tall * cell, below: 1 - LIVING.floor - 0.04, picture: living, light: OWN });
            stage.repaint('dragon');
            return;
        }
        const { picture } = scene, wide = picture.width || picture.naturalWidth, high = picture.height || picture.naturalHeight;
        if (!wide || !high) return; // the fallback picture is still loading
        stage.sheet('dragon', { at: above(at, dragon.hop * HOP * cell), width: DRAGON * cell * dragon.facing, height: (DRAGON * cell * high) / wide, below: 0.06, picture, light: OWN });
        stage.repaint('dragon'); // it may have painted itself since
    }

    // The camera goes with the dragon, softly where the place is drawn again and again anyway; what was moved by hand stays until the dragon goes on.
    function follow(dragon, up, now) {
        const stands = `${dragon.x} ${dragon.look ?? dragon.y}`, { width, height } = size;
        if (stands !== stoodAt) { stoodAt = stands; byHand = false; }
        const foot = groundOf({ x: dragon.x, y: dragon.look ?? dragon.y });
        if (!foot || (byHand && !up)) return;
        if (up && !under) under = wordsBegin();
        // so near that the columns beside it are in sight, and as much nearer or farther as the hand chose; at the end it looks up after Funkel
        rests = restsOver(place, seen, dragon.x, dragon.look ?? dragon.y, width);
        const near = rests * chosen, over = cameraOver(place, seen, foot, free, up && !place.sky ? near - (near - 1) * up : near, width, height, place.sky ? 0 : up * 4);
        // at the end the story's last words lie over the lower part of the window: who stands in the lowest rows is seen over them (looked up now and then: they change)
        const ended = drawn?.finished && !scene.ending; // the finale looks up after Funkel instead (cameraUp)
        // upright they lie over the whole lower edge while one plays, too, and with a button under them they begin higher than a few lines do
        const upright = height > width, begin = wordsFrom(width, height);
        if ((ended || upright) && (!wordsAt || now - wordsSeen > WORDS_MS)) { wordsAt = wordsBox(); wordsSeen = now; }
        const own = ended && wordsAt ? aboveWords(seen, over, foot, wordsAt, DRAGON * cell, width, height) : up || chosen !== 1 ? over : aboveWords(seen, over, foot, { left: 0, right: width, top: upright && wordsAt ? Math.min(begin, wordsAt.top) : begin }, DRAGON * cell, width, height, LOW);
        // there the painting is seen up to its very top, where the sky is
        const shrine = up && groundOf(island.things.find(({ kind }) => kind === 'shrine')), high = shrine && cameraUp(place, seen, shrine, near, width, height, under), hangs = high ? { ...seen, above: seen.above * (1 - up) } : seen;
        if (high && flies === null) flies = fliesTo(high, shrine);
        const wish = high ? within(hangs, { x: own.x + (high.x - own.x) * up, y: own.y + (high.y - own.y) * up, zoom: own.zoom + (high.zoom - own.zoom) * up }, width, height) : own;
        if (!look && tones && !up && !ended && !calm() && !arrived.has(island.id)) opens(wish);
        if (glides || touched) { look = within(hangs, glide(wish, now), width, height); return; }
        const share = look && scene.walker && !up ? 1 - Math.exp((-FOLLOWS * Math.min(250, now - drawnAt)) / 1000) : 1;
        look = look ? within(hangs, { x: look.x + (wish.x - look.x) * share, y: look.y + (wish.y - look.y) * share, zoom: look.zoom + (wish.zoom - look.zoom) * share }, width, height) : wish;
    }

    // A place opens with a look at it from above, where it is brightest; then the camera comes down to the dragon. Once in a visit, and any touch, key or wheel ends it.
    let endsGlide = null;
    function opens(wish) {
        const listens = ['pointerdown', 'keydown', 'wheel'], lifts = ['pointerup', 'pointercancel'];
        arrived.add(island.id);
        glides = { from: opensAt(seen, tones, small, wish, size.width, size.height), began: null, seconds: ARRIVES.seconds };
        look = glides.from;
        const lifted = () => { clearTimeout(touched); touched = setTimeout(() => rest(), ARRIVES.lifted); };
        const rest = () => { endsGlide(); touched = 0; if (!byHand && look) glides = { from: look, began: null, seconds: ARRIVES.back }; if (last && stage) again(); };
        const ends = (event) => {
            for (const kind of listens) window.removeEventListener(kind, ends, true);
            if (!glides) return endsGlide();
            glides = null;
            if (event.type !== 'pointerdown') return rest();
            touched = -1; // the picture stands still under the finger, until its tap is through
            for (const kind of lifts) window.addEventListener(kind, lifted, true);
        };
        endsGlide = () => { for (const kind of listens) window.removeEventListener(kind, ends, true); for (const kind of lifts) window.removeEventListener(kind, lifted, true); clearTimeout(touched); };
        for (const kind of listens) window.addEventListener(kind, ends, true);
    }
    function glide(wish, now) {
        if (!glides) return look;
        if (!held?.closest('.arriving')) glides.began ??= now; // not before the screen is there
        const share = glides.began === null ? 0 : (now - glides.began) / 1000 / glides.seconds, from = glides.from;
        if (share >= 1) glides = null;
        return cameraBetween(from, wish, share);
    }

    // How high Funkel ends, px from the window's top: between the name of the place and where the sky ends.
    const endsAt = (horizon) => (horizon > named ? named + (horizon - named) * FUNKEL.at : horizon * FUNKEL.at);
    // Funkel ends where the sky is open: looked for once, as the camera will see it when all have looked up, so that its whole way leads there.
    function fliesTo(camera, shrine) {
        const { width, height } = size, at = (point) => seenAt(seen, camera, [0, 0], width, height, point), seat = at(shrine), horizon = Math.max(0, at([0, place.unit[1] * (0.5 - place.sky), 0]).y);
        farthest ??= net.far.reduce((most, far) => Math.max(most, far), 0);
        return fliesAside((x, y) => openSky(net, farthest, ...inWindow(seen, camera, x, y, width, height)), seat.x, FUNKEL.right * seat.unit * cell, endsAt(horizon), seat.unit * cell, width);
    }

    // What can be used right now and is in sight glints, one after the other. (A spot for a kind of dragon has its own light.)
    function glints(state, now) {
        const onGlass = (thing) => { const at = groundOf(thing), spot = at && sees(at); return spot && spot.x > 0 && spot.x < size.width && spot.y > 0 && spot.y < size.height; };
        const open = scene.walker && !calm() && detail('scene') < PLAIN_FROM && !scene.ending ? island.things.filter((thing) => approach(island, state, thing, null).can && onGlass(thing)) : [];
        const turn = Math.floor(now / GLINT.every), part = (now % GLINT.every) / GLINT.lasts, at = open.length && part < 1 ? groundOf(open[turn % open.length]) : null;
        if (!at) return stage.remove('glint');
        const strong = Math.sin(part * Math.PI);
        stage.sheet('glint', { at: before(above(at, GLINT.high * cell), NEARER.dragon), width: GLINT.wide * cell * (0.6 + 0.4 * strong), height: GLINT.wide * cell * (0.6 + 0.4 * strong), below: 0.5, picture: glint, shared: true, glow: 1, onTop: true, haze: [0, 0, 0, 1 - strong] });
    }

    // Where a spot of the painting (shares) is in the place, a little before what is painted there, how large a square looks there, and whether it is bright there: [point, metres, bright]
    const inside = (share) => Math.min(1, Math.max(0, share));
    function stirsAt(u, v) {
        const far = farAt(net, inside(u), inside(v)) * HINT.before;
        return [placeOf(place, u, v, far), (cell * far) / place.away, brightAt([u, v])];
    }
    const lively = () => Boolean(net) && detail('scene') < LAST_DETAIL && !calm();
    // Its water moves by itself. For that the place is drawn again a few times a second, not for every picture of the screen, never under another screen,
    // and not at all where it was drawn a moment ago for a new picture of the dragon: the water went along with that.
    const flowing = () => flows && !calm() && detail('scene') < PLAIN_FROM;
    const tide = createLoop(() => {
        if (!flowing() || !last) return FLOW.looks;
        const soon = drawnAt + FLOW.held - performance.now();
        if (soon > 0) return soon;
        if (!waits && !last[3]) redraw(); // on the way it is drawn anyway
        return FLOW.held;
    }, () => !last || covered(last[0]));

    // Now and then, while nobody walks, something in the window that was not discovered yet glints: only where the place is drawn again and again anyway.
    function hints(now, target) {
        if (!sights.length || !net || target || scene.ending || !scene.walker || calm() || detail('scene') >= PLAIN_FROM) { hintAt = 0; return; }
        hintAt ||= now + HINT.least + Math.random() * (HINT.most - HINT.least);
        if (now < hintAt) return;
        hintAt = 0;
        const found = scene.sights?.found() ?? [], { width, height } = size;
        const open = sights.filter(({ id }) => !found.includes(id)).flatMap(({ at }) => at.map(([u, v]) => stirsAt(u, v))).filter(([at]) => {
            const { x, y } = sees(at);
            return x > HINT.edge && x < width - HINT.edge && y > named + HINT.edge && y < (under || height * 0.8) - HINT.edge;
        });
        if (open.length) stirs.begin('hint', 'hint', ...open[Math.floor(Math.random() * open.length)]);
    }

    const redraw = () => { if (scene.redraw) scene.redraw(); else if (last) api.draw(...last); };
    // While something small moves and nobody else draws the place, it asks for its next picture itself.
    function again() {
        if (waits || last?.[3]) return; // on the way it is drawn anyway
        waits = requestAnimationFrame(() => {
            waits = 0;
            if (!stage || !last) return;
            if (performance.now() - drawnAt > 12) redraw(); else again();
        });
    }

    // Where the words that are said begin, px from the top of the picture, if they lie over its middle; else its lower edge. Looked up once for a window, when all look up.
    // Where the last words lie at the lower edge, px: { left, right, top }; null while there are none and while they still hang at the dragon.
    function wordsBox() {
        const box = held?.getBoundingClientRect(), words = held?.parentElement?.querySelector('.adventure-talk:not(.at-dragon)')?.getBoundingClientRect();
        return words?.height ? { left: words.left - box.left, right: words.right - box.left, top: words.top - box.top } : null;
    }
    function wordsBegin() {
        const box = held?.getBoundingClientRect(), words = held?.parentElement?.querySelector('.adventure-talk')?.getBoundingClientRect(), middle = box && box.left + box.width / 2;
        return words?.height && words.left < middle && words.right > middle ? words.top - box.top : size.height;
    }

    // The picture is gripped on the level's own canvas; a drag that ends there is no tap on a place.
    function hold(canvas) {
        if (held === canvas) return;
        letHold();
        held = canvas;
        const was = canvas.style.touchAction, down = () => { if (!pressed++) dragged = false; }, lifted = () => { pressed = Math.max(0, pressed - 1); };
        const tapped = (event) => { if (!dragged) return; dragged = false; event.stopImmediatePropagation(); event.preventDefault(); };
        canvas.style.touchAction = 'none';
        canvas.addEventListener('pointerdown', down);
        for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, lifted);
        canvas.addEventListener('click', tapped, true);
        const letGrip = gripPicture(canvas, {
            may: () => Boolean(look && size) && !scene.ending && !(pressed && scene.walker?.felt()), // a finger on the dragon strokes it
            move(from, to, times) {
                look = gripped(seen, look, from, to, times, size.width, size.height);
                byHand = true;
                glides = null;
                chosen = look.zoom / rests; // it stays so much nearer or farther when the camera goes with the dragon again
                if (pressed) dragged = true;
                redraw();
            },
        });
        release = () => {
            letGrip();
            canvas.style.touchAction = was;
            canvas.removeEventListener('pointerdown', down);
            for (const end of ['pointerup', 'pointercancel']) canvas.removeEventListener(end, lifted);
            canvas.removeEventListener('click', tapped, true);
        };
    }
    function letHold() { release?.(); release = held = null; }

    const api = {
        useArt() { dressed = null; },
        resize(canvas) {
            const box = canvas.getBoundingClientRect(), ratio = ratioNow(), root = canvas.parentElement;
            size = { width: box.width || 328, height: box.height || 400, ratio };
            seen = placeOn(place, size.width, size.height);
            if (look) look = within(seen, look, size.width, size.height);
            byHand = false; // in a window of another shape the camera finds the dragon again
            under = 0;
            flies = null;
            // the dragon stands in the middle of what the name above and the words below leave free (in a wide window they hang at the dragon)
            named = Math.max(0, (root?.querySelector('.adventure-header')?.getBoundingClientRect().bottom ?? box.top) - box.top);
            free = freeMiddle(named, size.width, size.height);
            scene.walker?.fit(seen.unit * RESTS * cell);
            canvas.width = Math.round(size.width * ratio);
            canvas.height = Math.round(size.height * ratio);
            if (!still) Object.assign(glass, { width: canvas.width, height: canvas.height });
            drawnAt = 0; // the canvas is empty now
            hold(canvas);
        },
        draw(canvas, state, dragon, target) {
            if (!stage || !size) return;
            const ctx = canvas.getContext('2d'), { ratio, width, height } = size, now = performance.now();
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            last = [canvas, state, dragon, target];
            if (still && now - drawnAt < STILL.gap) return again(); // the last one is drawn in any case
            if (!hung) { ctx.fillStyle = air; ctx.fillRect(0, 0, width, height); return; }
            drawn = state;
            const gaze = scene.ending ? gazeAt(scene.ending.seconds) : 0;
            fade(scene.fade[0] + (nightly - scene.fade[0]) * gaze);
            dressThings(state);
            if (scene.ending) dragon = makeRoom(dragon);
            follow(dragon, gaze, now);
            if (!look) return;
            // the eye goes with the phone's tilt only where the place is drawn again and again anyway: for a dragon that lives
            const sways = scene.walker && !still && !calm() && detail('scene') < LAST_DETAIL ? 1 - gaze : 0, leant = sways ? lean.at(Math.min(0.25, (now - drawnAt) / 1000)) : 0;
            drawnAt = now;
            view = { camera: look, aside: [leant * SWAY.aside * place.away * sways, sways ? lean.up() * SWAY.up * place.away * sways : 0] };
            stepAside(state, target, now);
            dressDragon(dragon);
            glints(state, now);
            hints(now, target);
            const moving = stirs.draw(now);
            lie('ring', target && groundOf(target), 0.72, 0.72, ringMark, 2); // where it goes; gone when it is there
            stage.look(windowCamera({ ...eyeOn(seen, view.camera, view.aside, width, height), ...ROOM }));
            if (flows) stage.alive(flowing() ? livingAt(now / 1000, { open: false }) : null);
            if (still) stage.draw(ctx, width, height);
            else { stage.draw(); ctx.drawImage(glass, 0, 0, width, height); }
            if (!sighted) { sighted = true; inSight(); }
            if (moving || glides) again();
            const horizon = gaze && place.sky ? Math.max(0, sees([0, place.unit[1] * (0.5 - place.sky), 0]).y) : 0; // where the painting's sky ends; in a cave there is none
            if (horizon) {
                farthest ??= net.far.reduce((most, far) => Math.max(most, far), 0);
                dusk ??= createDusk(net, farthest, place.sky);
                const corner = fromPainting(seen, view.camera, 0, 0, width, height), end = fromPainting(seen, view.camera, 1, 1, width, height);
                dusk(ctx, size, corner, [end[0] - corner[0], end[1] - corner[1]], horizon, gaze); // the sky gets deeper towards its top
            }
            const at = (tile) => { const { x, y, unit } = sees(groundOf(tile) ?? [0, 0, 0]); return { x, y, unit: unit * cell }; };
            const usual = island.theme === 'cave' ? ADVENTURE_LIGHTS.hall : scene.light, light = gaze ? lightTowards(usual, ADVENTURE_LIGHTS.night, gaze) : usual;
            drawLight({ ...size, light, glows: scene.glows, shade: scene.shade ??= document.createElement('canvas') }, canvas, dragon, (pool) => {
                const { x, y, unit } = at(pool);
                return { x, y: y - unit * 0.3, reach: pool.reach * unit, flat: 0.6 };
            });
            if (!scene.ending && !scene.found) return;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            const shrine = island.things.find((thing) => thing.kind === 'shrine'), seat = at(shrine);
            if (scene.found) return drawFound(ctx, size, scene.found, { x: seat.x, y: seat.y - seat.unit * (1 - SEAT), unit: seat.unit });
            const open = (x, y) => openSky(net, farthest, ...inWindow(seen, view.camera, x, y, width, height));
            drawStars(ctx, size, horizon, gaze, (x, y) => STARRY.around.every(([dx, dy]) => open(x + dx, y + dy)), STARRY.many); // no star stands before a peak, or at its rim
            // the end of the story is told in the plane the shrine stands in
            const plane = { island, width, height, tile: seat.unit, cameraX: (shrine.x + 0.5) * seat.unit - seat.x, cameraY: (shrine.y + 1) * seat.unit - seat.y };
            plane.lift = 1 + gaze * Math.max(0, ((shrine.y + SEAT) * seat.unit - plane.cameraY - endsAt(horizon)) / (FUNKEL.up * seat.unit) - 1);
            plane.aside = flies ?? 1;
            ctx.setTransform(ratio, 0, 0, ratio, -plane.cameraX * ratio, -plane.cameraY * ratio);
            drawEnding(ctx, plane, scene.ending, { ...dragon, x: (at(dragon).x + plane.cameraX) / seat.unit - 0.5 });
        },
        /** From how high the dragon is seen where it stands, radians; undefined before the first picture. */
        seenFrom: () => (footing ? seenFrom(place, footing) : undefined),
        /** Where the middle of a square is in the picture: { x, y, unit }; null before the first picture. */
        spotOf(tile) {
            const at = view && groundOf(tile);
            if (!at) return null;
            const { x, y, unit } = sees(at);
            return { x, y: y - unit * cell * 0.15, unit: unit * cell };
        },
        tileAt(x, y) {
            if (!view) return { x: -1, y: -1 };
            const things = island.things.map((thing) => {
                const at = groundOf(thing), spot = at && sees(at), wide = spot && spot.unit * cell * grownOf(thing);
                if (!spot) return null;
                const flat = LYING(thing) || (drawn && passable(island, drawn, thing.x, thing.y)); // what is walked over is as flat as the ground
                return { tile: { x: thing.x, y: thing.y }, left: spot.x - wide / 2, right: spot.x + wide / 2, top: spot.y - (flat ? wide / 4 : wide * 0.9), bottom: spot.y + (flat ? wide / 4 : wide * 0.1) };
            }).filter(Boolean);
            const squares = place.spots.flatMap((row, r) => row.map((at, c) => at && { tile: { x: c, y: r }, ...sees(at) })).filter(Boolean).map((one) => ({ ...one, unit: one.unit * cell }));
            // what is painted there, as the eye sees it now: it may have gone aside
            const sight = () => {
                if (!net || !sights.length) return null;
                const spot = spotSeen(seen, view.camera, view.aside, x, y, size.width, size.height, (u, v) => farAt(net, inside(u), inside(v))), one = sightAt(sights, ...spot, tall);
                return one && { ...one, spot };
            };
            const meant = meantAt(things, squares, x, y, flatter, sight);
            return meant.sight ? { x: -1, y: -1, sight: meant.sight } : meant.tile ?? { x: -1, y: -1 };
        },
        /** The scenery answers where it was tapped (sight: of tileAt). Nothing at the lowest step of detail, or where nothing shall move. */
        stir(sight) {
            if (!lively()) return;
            stirs.begin('tap', sight.stirs, ...stirsAt(...sight.spot), detail('scene') >= PLAIN_FROM ? STIR.few : STIR.most);
            again();
        },
        /** Embers rise over the dragon, which stands on this square. */
        joy(tile) {
            const foot = groundOf(tile), over = foot && before(above(foot, HINT.joy * cell), NEARER.dragon * 2);
            if (!lively() || !foot) return;
            stirs.begin('joy', 'embers', over, cell, brightAt(inPainting(place, above(over, cell))));
            again();
        },
        still,
        leave() { lean.stop(); tide.stop(); letHold(); endsGlide?.(); cancelAnimationFrame(waits); const gone = stage; stage = null; gone?.dispose(); },
    };
    return api;
}
