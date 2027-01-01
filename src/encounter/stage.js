// The meeting place in depth: the painting on floor and far wall, cards that stand at their own distances, and the live
// dragon among them. The view never turns; the eye only moves a little to the sides, so near things pass far ones.
import { artPath } from '../art.js';
import { LIGHTS } from '../data/light.js';
import { BEARS_BERRIES, FORMS, PAINTED_SUN, PLACES, REEDS, STAGE, STRAW } from '../data/meetings.js';
import { SCENES } from '../data/scenes.js';
import { VAULT_SKY } from '../data/vault.js';
import { fidelity } from '../fidelity.js';
import { watchSpeed } from '../speed.js';
import { project, windowCamera } from '../scene3d/maths.js';
import { formOfPicture } from '../scene3d/form.js';
import { fitted, stepDown, stepsSoon } from '../scene3d/fitted.js';
import { createPace, visit } from '../scene3d/pace.js';
import { tonedFor } from '../kit/grounded.js';
import { SUMMER } from '../map/three/seasons.js';
import { inSeason } from '../scene3d/season.js';
import { driedOn, snowOn } from '../kit/snow.js';
import { isWinter } from '../kit/winter.js';
import { createProps } from '../scene3d/props.js';
import { breathing, ownGlow, seenFrom } from '../scene3d/glows.js';
import { meanOf, rootedIn, tintTo } from '../scene3d/rooted.js';
import { shadowSheet } from '../scene3d/shadow.js';
import { slabMesh, standsAt } from '../scene3d/slab.js';
import { groundUnder, reachOn } from '../scene3d/under.js';
import { standApart } from '../scene3d/apart.js';
import { TURN_SECONDS } from '../dragons/canvas.js';
import { tintFor } from '../dragons/placed.js';
import { extentsOf } from '../dragons/extents.js';
import { EXTENTS } from '../data/extents.js';
import { createStage } from '../scene3d/stage.js';

import { shownMesh } from '../space/shown.js';
import { box, posed } from '../space/solids.js';
import { loadBackdrop } from './backdrop.js';
import { TALL, betweenFrames, mostSeen, seenBy } from './frame.js';
import { calm } from '../calm.js';
import { BEAT_MS } from '../ambient/timing.js';
import { livingAt } from '../scene3d/living.js';
import { lampsIn } from './lamps.js';
import { createLean } from './lean.js';
import { facingOn } from '../scene3d/facing.js';
import { createTurning } from '../scene3d/turning.js';
import { coversFeet, dragonBody, feetOf, lowestUnder, gapMiddle, growsThere, inSnow, pastBloom, rememberedRoom, roleOf, wayRound, wishedOf } from './room.js';
import { wishedRoom } from './wished.js';
import { goAlong, pieceOf, secondsAlong } from './way.js';
import { letGo, pointsOf, sizeOf, unpacked } from '../unpacked.js';

const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas, and how much of its height the dragon fills
const RESIZE_SECONDS = 0.4;
const REST = { wide: 1.15, behind: 0.15 }; // the stone on which it hides, where the ground carries nothing: how wide, and so far its front lies behind the hide
const PEEP = { seconds: 3.4, deep: 0.55, wider: 0.35 }; // how it ducks behind something and comes up again: so far its head goes down (world units), and so much of what it loses in height it gains in width

const GROUND = { left: -8, right: 8, near: 4, far: -13 }, LEVEL = 0.15; // where the painted ground is asked about (world units), and how far from level it may lie where the dragon meets the child
const WASHED = 0.07; // so high over the lowest edge of a flat stone the water stands in front of it, world units
const STANCE = 2; // how wide its shadow is, in widths of its rump: under its feet and a little round them
const SHOWS_BODIES = typeof location !== 'undefined' && new URLSearchParams(location.search).has('solids'); // for developing: the room every thing takes, over the picture
const WIDEST = 5; // a wider window does not make the eye move farther, world units
const HAZE = { from: -4, most: 0.35 }; // far things are paler
const REST_MS = 30; // while nothing of the place moves: as long as a dragon that only breathes waits for its next picture, so both wake the screen together
const turn = () => new Promise((next) => { setTimeout(next, 0); }); // the page gets its turn: the place is built in pieces, none of them long
const SOONER_MS = 4; // a picture of the screen that comes so little before its time is taken
const TURNS = { each: TURN_SECONDS, early: 0.12 }; // seconds a picture on its turn is shown (as long as the dragon needs to change it), and how long before a corner it begins
const STILL_LEAN = 0.002; // of the whole way to one side: less than that cannot be seen
const RISES = { up: 0.35, down: 0.2 }; // how far the eye goes up and down with the phone's tilt or the mouse, world units, before a painting with depth

const loadPicture = (name) => unpacked(artPath(name)).catch(() => null);
// What the painting has to cover (backdrop.js): the most this window will see, with the answers too, so that the painting is hung
// once. across: the width of the window that the eye's lean goes by.
const seesIn = ({ unit, window }) => {
    const most = mostSeen({ width: (window.right - window.left) * unit, height: (window.top - window.bottom) * unit });
    // an eye that went down sees the floor in front a little higher in the window: so much deeper the window counts
    return { wide: Math.max(seenBy({ window }), most.wide), across: Math.min(WIDEST, Math.max(window.right - window.left, most.across)), top: Math.max(window.top, most.top) + RISES.down, bottom: Math.min(window.bottom, most.bottom) - RISES.down * 1.5 };
};
const shapeOf = (picture) => { const [wide, tall] = sizeOf(picture); return wide / tall; };

/** The light of the hour on a thing that stands in the shade. */
const shaded = ([r, g, b, faded = 0], [red, green, blue]) => [r * red, g * green, b * blue, faded];

/**
 * canvas: where it is drawn. id: of data/scenes.js. vaulted: in the hollow world (data/vault.js). frame: of frame.js. light: of LIGHTS. wind: of the weather (map/weather.js), for what sways in the painting. lost(): the phone cannot show it any longer.
 * season: how much of each there is (seasonMix() of map/three/seasons.js), nothing where there is none: what grows in the place turns with it.
 * growth: of the dragon, 0 .. 1: a small one takes less room; pose: how it stands, for extentsOf().
 * -> null where there is no WebGL or no painting, else {
 *   show(dragon, floor)     dragon(): the live dragon's canvas now; floor: the floor in it (0 top .. 1 bottom)
 *   stand(spot, peeps)      puts the dragon there at once
 *   go(spot, { turn, views, heads })  it hops there; turn(facing) with every way it has to look, one after the other where it turns round (views: it has pictures from the front and from behind);
 *                           heads({ x, z } | null), if given: it is told where it goes instead and turns by itself. Resolves when it is there.
 *   fit(frame, { stays, seconds }) the place lies differently on the screen, e.g. because a task has come up; stays: all that stands in it keeps its spot, only the eye comes nearer, for a moment that says nothing about how fast the device is
 *   painted(now, glows)     to be called whenever the dragon has painted itself: draws the picture; glows: what shines on the dragon (dragons/canvas.js)
 *   lights()                what shines near the dragon right now, as dragons/canvas.js wants it
 *   moving()                it is on its way
 *   where()                 the dragon on the screen: { x, y of its feet, height }, px, and z: how far back it stands
 *   bushes()                the berry bushes of the place: [{ picture, z, left, top, width, height }] where each picture lies in the place at rest, px
 *   lay(buttons)            the things it wishes for stand in the place, each where its button lies
 *   leave()
 * }
 */
export async function createMeetingStage(canvas, { id, vaulted = false, frame, light = LIGHTS.day, season = SUMMER, wind = 0.2, bare, lost, growth = 1, pose = 'stand' }) {
    const scene = vaulted ? { ...SCENES[id], sky: VAULT_SKY } : SCENES[id], place = PLACES[id];
    if (!scene?.art || visit.tooSlow) return null;
    let stage = null;
    try { stage = createStage(canvas, { patient: true }); } catch (error) { console.warn(error); } // its programs are built while the pictures come
    if (!stage) return null;
    const orLeft = (coming) => coming.catch((error) => { stage.dispose(); throw error; });
    const backdrop = await orLeft(loadBackdrop(id, scene.art, seesIn(frame), Boolean(place.forms) || light !== LIGHTS.day, vaulted, light.sky, { light, season }));
    if (!backdrop) { stage.dispose(); return null; }
    // a painting with depth has its own trees; those that stand in front of a flat one would cover them
    const listed = (list) => place[list].filter((card) => growsThere(card, list, place.ground)).map((card) => ({ ...card, role: roleOf(card, list) })); // what each is there for decides who gives way (room.js)
    const winter = isWinter(light), dark = winter ? PLACES.ice.dark : place.dark, cards = [...listed('hides'), ...listed('cards'), ...(backdrop.deep ? [] : listed('flat'))].map((card) => (winter ? inSnow(card) : season[1] + season[2] >= 0.5 ? pastBloom(card, season[2] >= 0.5) : card)).filter(Boolean), stones = place.stones ?? [];
    const dry = winter ? 0 : season[2] + season[1] / 2; // so much of the reeds is straw
    const names = [...new Set([...cards.map((card) => card.art), ...stones.map((stone) => stone.art), place.drift?.art, light.lamps, light.lamps && `${light.lamps}-wide`].filter(Boolean))];
    const pictures = new Map(await orLeft(Promise.all(names.map(async (name) => [name, await loadPicture(name)]))));
    if (winter || dry) for (const art of new Set(cards.map((card) => card.art))) {
        const picture = pictures.get(art);
        if (!picture || art.includes('snow') || !(winter || REEDS.includes(art))) continue; // it was painted in snow, or does not dry
        pictures.set(art, dry ? driedOn(picture, dry) : snowOn(picture, Boolean(EXTENTS[art]?.grows), STRAW.includes(art), !place.footing)); // where the ground carries nothing no snow lies at a foot
        letGo(picture);
        await turn();
    }
    stage.light(light.place);
    const lit = fidelity() !== 'light', { direct = 1, white = 0 } = light, sight = light.air, own = place.forms ?? FORMS, formsNow = { ...own, deep: own.deep * direct };
    // what the stage knows of the painting itself: how far one sees into it in fog, whether its spots face somewhere, and the colours around what stands in it
    const ofPainting = () => {
        if (sight) stage.air(sight.color, sight.near, backdrop.broad ? sight.far : Math.max(sight.far, place.sees ?? 0));
        if (!lit) return;
        stage.forms({ sun: light.sun, painted: place.sun ?? PAINTED_SUN, ...formsNow, ...(backdrop.shaped ? {} : { sheen: 0 }) });
        stage.around(Object.fromEntries(Object.entries(backdrop.around(Boolean(place.glows))).map(([side, color]) => [side, inSeason(color, side === 'down' ? 1 : 0, season)])));
    };
    ofPainting();
    stage.season(season);
    if (lit) stage.snow(white);
    // what grows out of the ground takes on its colour: that of its own foot, asked while its picture is at hand
    const footOf = new Map([...pictures].filter(([name, picture]) => picture && rootedIn(name, 1).takes).map(([name, picture]) => [name, meanOf(pointsOf([picture], 12, 12), 0.5)]));
    const nowOf = (tone) => inSeason(tone.map((one) => one / 255), 1, season).map((one) => one * 255); // grass takes on the colour the ground has now
    const formOf = new Map(lit ? [...pictures].filter(([, picture]) => picture).map(([name, picture]) => [name, formOfPicture(picture, name)]) : []);
    await turn();
    const [, up, back] = STAGE.eye;
    // A stone to stand on lies there as what it is, its upper side level and its front upright: it covers what stands behind it, and what
    // stands on it stands as high as it is. (Before the painting is hung: what is painted near lies over the stone, as it is drawn later.)
    const slabs = stones.flatMap((stone, i) => {
        const picture = pictures.get(stone.art);
        if (!picture) return [];
        const { mesh, ...slab } = slabMesh({ eye: STAGE.eye, at: [stone.x, stone.z], wide: stone.wide, shape: shapeOf(picture), top: stone.top });
        stage.mesh(`stone${i}`, mesh, picture, { edges: true, front: true, shape: formOf.get(stone.art) }); // with its form it stays as it is painted, as a card does
        stage.sheet(`under${i}`, shadowSheet({ at: [stone.x, 0, slab.front], width: stone.wide, height: slab.high, sun: light.sun }));
        return [slab];
    });
    const [flat] = stones, footing = place.footing && pictures.get(flat.art) ? { picture: pictures.get(flat.art), form: formOf.get(flat.art), shape: shapeOf(pictures.get(flat.art)), top: flat.top, eye: STAGE.eye } : null;
    // The stones on which it hides already have their turn now, for the same reason; where they really lie is known later (restOn).
    const restAt = (x, z) => slabMesh({ eye: STAGE.eye, at: [x, z], wide: REST.wide, shape: footing.shape, top: footing.top });
    const layRest = (i, { mesh, ...slab }) => { stage.mesh(`rest${i}`, mesh, footing.picture, { edges: true, front: true, shape: footing.form }); return slab; };
    if (footing) place.hides.forEach(({ x, z }, i) => layRest(i, restAt(x, z)));
    // The phone was turned and the place's other painting has taken over (backdrop.js): what stands in the place stands by that one now.
    // Its pictures went to the graphics card at once: the next picture was waited for, and says nothing about how fast the device is.
    function repainted(now) {
        if (!stage) return;
        rehung(now);
        ofPainting();
        slabs.forEach((slab, i) => washed(`wash${i}`, slab));
        placeCards(framed);
        drawn = null;
        drawnAt = 0;
    }
    let { wide, things, floor, lean: leanMost } = backdrop.hang(stage, { floor: scene.floor, changed: repainted, lamps: Object.fromEntries([['upright', light.lamps], ['wide', `${light.lamps}-wide`]].map(([shape, name]) => [shape, lampsIn(pictures.get(name), light.air?.share)])) }); // leanMost: so far the eye goes without seeing past the painting
    /** The water round a flat stone (place.drift) before its front. */
    const washed = (key, { at: [x], front, across }) => {
        const { drift } = place, picture = drift?.at.includes(stones[0].art) && pictures.get(drift.art);
        if (!picture) return;
        const width = across * drift.wide, height = width / shapeOf(picture);
        stage.sheet(key, { ...rootedIn(drift.art, height).sheet, at: [x, WASHED, front + 0.02], width, height, picture, onTop: true, light: shaded(light.place, tintTo(backdrop.toneAt(x, front), footOf.get(drift.art))) });
    };
    slabs.forEach((slab, i) => washed(`wash${i}`, slab));
    // The painted ground is not level everywhere: what stands, stands on it (under.js). A painting whose ground does not lie where the
    // dragon meets the child, in the plane the page is laid out on, is taken as level.
    const groundOf = (triangles) => { const ground = triangles && groundUnder(triangles, GROUND); return ground && Math.abs(ground.heightAt(0, 0) ?? 1) <= LEVEL ? ground : null; };
    let ground = groundOf(floor);
    const leans = backdrop.deep ? STAGE.lean.deep : STAGE.lean.flat, beat = BEAT_MS[fidelity()] ?? BEAT_MS.light;
    await turn();

    const air = [1, 3, 5].map((i) => parseInt(scene.sky[1].slice(i, i + 2), 16) / 255);
    const seen = (card) => pictures.get(card.art); // a card whose picture is missing is simply not there
    // no rock of the painting goes through a card, least of all through what the dragon hides behind; what lies in the ground may be cut by it
    const standing = (card, x, width) => (card.below ? null : standApart(things, { x, z: card.z, width, height: card.height, whole: card.role === 'hide' })) ?? { x, z: card.z };
    let rests = []; // the stones where it hides (restOn)
    const onStone = (x, z) => standsAt([...slabs, ...rests], x, z) > 0; // a picture that reaches below its feet has to lie on the stone there, not in it
    const stood = ([x, y, z]) => [x, y + (standsAt([...slabs, ...rests], x, z) || (ground?.heightAt(x, z) ?? 0)), z]; // on a stone, else on the painted ground
    // Every thing takes room (room.js): none stands in another, in a stone or where the dragon stands. The most important find their
    // room first; what finds none is not there. (What is painted has no body yet: its ground rises towards the back, and a card is
    // kept out of its rocks by standing() above.) The things it wishes for come and go, and nothing may move for that: the room their
    // row takes is kept free from the start (wished.js).
    const stoneBodies = slabs.map((slab) => box([slab.at[0], 0, slab.at[1]], [slab.across, slab.high, slab.deep]));
    const blank = SHOWS_BODIES && Object.assign(document.createElement('canvas'), { width: 2, height: 2 });
    if (blank) { const ctx = blank.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 2, 2); }
    const body = dragonBody(extentsOf(growth, pose), TALL), stance = extentsOf(growth, pose).rump * TALL * STANCE, roomIn = rememberedRoom(body);
    let inWay = [], berried = []; // berried: the berry bushes as they stand: { at, width, height, below, picture }
    /** Where the ground carries nothing a flat stone lies under a hiding place, too. -> it, as slabMesh says */
    function restOn([x, , z], i) {
        const slab = layRest(i, restAt(x, z - Math.max(0, restAt(x, z).front - (place.hides[i].z - REST.behind))));
        stage.sheet(`under-rest${i}`, shadowSheet({ at: [x, 0, slab.front], width: REST.wide, height: slab.high, sun: light.sun }));
        washed(`wash-rest${i}`, slab);
        return slab;
    }
    function placeCards({ window, wished }) {
        // a hide whose picture is missing is still where the dragon hides
        const wishes = cards.map((card) => {
            const picture = seen(card);
            if (!picture && card.role !== 'hide') return null;
            const width = card.height * (picture ? shapeOf(picture) : 1), { x, z } = picture ? standing(card, wishedOf(card, width, window, wide, back), width) : card;
            return card.role === 'edge' && coversFeet(card.art, { x, z }, width, back) ? null : { art: card.art, role: card.role, x, z, wide: width, tall: card.height };
        });
        // the room is laid out on the level: the painted ground under a spot lifts what is drawn there, not its body
        const feet = [spots.front, spots.far].flatMap(([x, , z]) => posed(feetOf(TALL), [x, standsAt(slabs, x, z), z]));
        const kept = wished && wishedRoom(wished, wished.row, STAGE.eye), fixed = kept ? [...stoneBodies, box(kept.at, kept.size)] : stoneBodies;
        const wanted = wishes.filter(Boolean), room = roomIn(wanted, [...fixed, ...feet]), hides = wanted.flatMap(({ role, wide: own }, i) => (role === 'hide' ? [{ ...room.spots[i], wide: own }] : []));
        if (!stones.length && hides.length === 2) spots.far = farSpot(gapMiddle(hides, deep, back)); // its stone, where there is one, stays where it lies
        room.hiding.forEach((spot, i) => { spots[`hide${i}`] = spot; });
        if (footing) rests = room.hiding.map(restOn);
        inWay = room.around; // not the stones: it stands on them
        if (blank) stage.mesh('bodies', shownMesh([...fixed, ...feet, ...room.bodies, ...room.hiding.flatMap((spot) => posed(body, spot, spot[0] < 0 ? 0 : Math.PI))]), blank, { soft: true });
        let stands = 0;
        berried = [];
        for (const [index, card] of cards.entries()) {
            const picture = seen(card), wish = wishes[index], spot = wish && room.spots[stands++];
            if (!picture || !spot || (card.role === 'edge' && coversFeet(card.art, spot, wish.wide, back))) { for (const key of ['shadow', 'card', 'drift']) stage.remove(`${key}${index}`); continue; }
            const width = wish.wide, { x, z } = spot, pale = Math.max(z < HAZE.from ? Math.min(HAZE.most, (HAZE.from - z) * 0.08) : 0, sight ? Math.max(0, (back - z - sight.near) / (sight.far - sight.near)) : 0);
            const at = [x, standsAt([...slabs, ...rests], x, z) || lowestUnder(ground, card.art, spot, width), z], { shade, takes, sheet } = rootedIn(card.art, card.height), toned = card.shade ?? card.tone, shadow = shade && shadowSheet({ at, width, height: card.height, sun: light.sun, shade, tone: dark });
            if (BEARS_BERRIES.includes(card.art)) berried.push({ at, width, height: card.height, below: card.below ?? sheet.below ?? 0, picture });
            if (shadow) stage.sheet(`shadow${index}`, { ...shadow, at: [shadow.at[0], at[1], shadow.at[2]], lies: onStone(x, z) });
            stage.sheet(`card${index}`, { ...sheet, ...(card.below && { below: card.below }), at, width, height: card.height, picture, onTop: true, haze: [...(sight?.color ?? air), Math.min(1, pale)], tufts: place.tufts && !winter && !card.wet, form: formOf.get(card.art), outside: !winter, grown: EXTENTS[card.art]?.grows ? (STRAW.includes(card.art) ? 'grass' : 'leaves') : null, light: takes && !winter ? shaded(light.place, tintTo(nowOf(backdrop.toneAt(x, z)), nowOf(footOf.get(card.art)), takes)) : toned && shaded(light.place, toned) });
            // what the wind has blown up against its foot
            const { drift } = place, heap = drift && card.art !== drift.art && drift.at.includes(card.art) && pictures.get(drift.art);
            if (heap) stage.sheet(`drift${index}`, { ...rootedIn(drift.art, card.height * drift.high).sheet, at: [at[0] - width * drift.aside, at[1], at[2] + 0.04], width: width * drift.wide, height: card.height * drift.high, picture: heap, onTop: true, form: formOf.get(drift.art), light: shaded(light.place, tintTo(backdrop.toneAt(x, z), footOf.get(drift.art))) });
        }
    }

    // and hide0, hide1: behind the hides, where its feet have room (placeCards). It runs off only as far as there is ground to stand on.
    const deep = place.far ?? STAGE.far[2], farSpot = (x = STAGE.far[0]) => { const to = [x, 0, deep]; return ground ? reachOn(ground, [0, 0, 0], to) : to; };
    const spots = { front: [0, 0, 0], far: farSpot() };
    const props = createProps(stage, canvas, () => light.sun, () => tonedFor(id, light), footing, dark); // what is to be tapped is recognised by night, too
    const lean = createLean(), pace = createPace(), noteGap = watchSpeed('meet'), size = fitted(canvas);
    /** The painting hangs anew, or only lets the eye go farther (backdrop.js). */
    function rehung(now) {
        leanMost = now.lean;
        if (now.things) { ({ wide, things, floor } = now); ground = groundOf(floor); spots.far = farSpot(); }
    }
    let leant = 0, lamps = [], dragon = null, below = 0.09, facing = 'right', shows = null; // facing: where it is to look; shows(facing): gives the dragon its picture for it
    const turns = createTurning(TURNS.each);
    let at = spots.front, on = 'front', walk = null, peeps = false, peepsSince = 0, ducks = 0; // ducks: how much lower it is right now, as a share of its height
    let shown = frame, framed = frame, change = null, close = false, drawnAt = 0, rested = false, drawn = null; // drawn: how it stood in the last picture of the scene
    placeCards(frame);

    const settled = () => { const done = walk?.done; walk = null; done?.(); };
    // It looks another way: not at once as its own mirror image, but through the picture in between (scene3d/turning.js).
    function look(next, { turn, views, heads }, now, away = false) {
        facing = next;
        shows = turn;
        turns.to(next, now, { away, direct: calm() || !views || !!heads });
    }
    function moveDragon(now) {
        if (walk) {
            walk.since ??= now;
            const t = Math.min(1, (now - walk.since) / 1000 / walk.seconds);
            const before = at;
            at = goAlong(walk.way, t, walk.leaps);
            walk.went?.(Math.hypot(at[0] - before[0], at[2] - before[2]) / TALL, walk.leaps);
            // it looks where it goes, on every piece of its way anew; it begins to turn a little before the corner
            const piece = pieceOf(walk.way, Math.min(1, t + TURNS.early / walk.seconds));
            if (piece !== walk.piece) {
                const from = walk.way[walk.piece = piece], to = walk.way[piece + 1];
                if (walk.heads) walk.heads({ x: to[0] - from[0], z: to[2] - from[2] });
                else look(facingOn(from, to, facing), walk, now, to[2] < from[2]);
            }
            if (t === 1) settled();
        }
        const looks = turns.step(now);
        if (looks) shows(looks);
        // It ducks on its feet: its picture gets lower and a little wider. (Sunk into the ground, its feet showed under what it hides behind.)
        ducks = peeps && !walk && !calm() ? ((Math.cos(((now - peepsSince) / 1000 / PEEP.seconds) * Math.PI * 2) + 1) / 2) * (PEEP.deep / TALL) : 0;
        return stood(at);
    }

    function leave() {
        if (!stage) return;
        settled();
        lean.stop();
        size.leave();
        stage.dispose();
        stage = null;
        pictures.forEach(letGo);
        backdrop.letGo();
    }
    canvas.addEventListener('webglcontextlost', () => { if (stage) { leave(); lost(); } });

    // as it will be once the place has moved to its new frame, and with the eye in the middle
    if (!await stage.ready()) { leave(); return null; } // the graphics card has taken everything: the first picture makes nobody wait
    backdrop.handedOver(); // so the page need not hold the painting too
    const atRest = () => { const { window, back: near } = change?.to ?? shown; return windowCamera({ eye: [0, up, back * near], window, near: 0.1, far: 100 }); };
    /** Something that stands at `on` and is so high, in the place at rest: the middle of its foot and its height, px, and how far back it stands. */
    const seenAtRest = (on, high) => {
        const rest = atRest(), feet = project(rest, on), head = project(rest, [on[0], on[1] + high, on[2]]), y = (value) => ((1 - value) / 2) * canvas.clientHeight;
        return { x: ((feet.x + 1) / 2) * canvas.clientWidth, y: y(feet.y), height: y(feet.y) - y(head.y), z: on[2] };
    };

    return {
        show(canvasNow, floor) { dragon = canvasNow; below = 1 - floor; },
        stand(spot, waits = false) { settled(); at = spots[on = spot]; peeps = waits; peepsSince = performance.now(); turns.reset(facing = 'right'); }, // it is simply there, looking to the right
        go(spot, { turn, views = true, heads = null, went = null, peeps: waits = false }) {
            settled();
            const leaps = Boolean(place.footing) || [on, spot].some((one) => place.leaps?.includes(one)); // over water it does not walk
            on = spot;
            const to = spots[spot], from = [at[0], 0, at[2]], way = wayRound(from, to, inWay, body); // round what stands between, not through it
            peeps = false;
            return new Promise((done) => {
                // where little movement is wanted it is simply there
                walk = { way, turn, views, heads, went, leaps, piece: -1, seconds: calm() ? 0.01 : secondsAlong(way), done: () => {
                    // where it waits or talks it looks to the middle of the place
                    heads?.(null);
                    look(to[0] > 0.1 ? 'left' : 'right', { turn, views, heads }, performance.now());
                    peeps = waits;
                    peepsSince = performance.now();
                    done();
                } };
            });
        },
        fit(next, { stays = false, seconds = RESIZE_SECONDS } = {}) {
            const aim = change?.to ?? shown;
            if (stays && close && ['unit', 'x', 'y'].every((key) => aim[key] === next[key])) return; // it is on its way there already
            if (!stays && !close && JSON.stringify(framed) === JSON.stringify(next)) return; // and the place is laid out for it
            change = { from: shown, to: next, since: null, seconds };
            close = stays;
            if (stays) return;
            framed = next; // the frame the place was last laid out for
            const wider = backdrop.widen(seesIn(next));
            if (wider) rehung(wider);
            placeCards(next);
        },
        /**
         * fresh: the dragon has painted itself anew. -> for how many ms nothing new is wanted: while nothing of the place moves, the screen
         * need not be asked more often than the dragon is painted (asking alone costs a pass over the whole page).
         */
        painted(now = performance.now(), glows = [], fresh = true) {
            if (!stage || document.hidden) return 0;
            // the things in front hop no more often than the dragon is painted: asked in between, nothing is new
            if (rested && !fresh && !change && !walk && !turns.turning && now - drawnAt < REST_MS - SOONER_MS) return REST_MS - (now - drawnAt);
            const gap = now - drawnAt;
            // how fast the device is shows only between two pictures that were both wanted at once: after a rest the time says nothing
            if (drawnAt && !rested) {
                noteGap(gap);
                // step by step with fewer pixels; flat only where the last step did not help
                if (!close && pace.add(gap, stepsSoon()) && !stepDown()) { visit.tooSlow = true; leave(); lost(); return 0; }
            }
            drawnAt = now;
            let moves = Boolean(change) || Boolean(walk);
            if (change) {
                change.since ??= now;
                const t = Math.min(1, (now - change.since) / 1000 / change.seconds);
                shown = betweenFrames(change.from, change.to, t);
                if (t === 1) change = null;
            }
            size.fit();
            leant = lean.at(Math.min(0.1, gap / 1000));
            const spot = moveDragon(now), live = dragon?.(), plain = bare(); // the drawn dragon may have taken the painted one's place
            const was = drawn, stands = { leant, raised: lean.up(), wide: canvas.width, tall: canvas.height, plain, live, below, x: spot[0], y: spot[1], z: spot[2], ducks };
            if (!was || Math.abs(was.leant - leant) > STILL_LEAN || Math.abs(was.raised - stands.raised) > STILL_LEAN || ['wide', 'tall', 'plain', 'live', 'below', 'x', 'y', 'z', 'ducks'].some((key) => was[key] !== stands[key])) moves = true;
            const hops = props.draw(now);
            rested = !moves; // a picture that was waited for on purpose says nothing about how fast the device is
            if (!moves && !hops && !fresh) return REST_MS; // the picture on the screen is still right
            drawn = moves ? stands : { ...stands, leant: was.leant, raised: was.raised }; // a lean too small to be seen adds up until it is
            const aside = drawn.leant * Math.min(leanMost, leans * Math.min(WIDEST, shown.window.right - shown.window.left));
            const lifted = drawn.raised * (drawn.raised > 0 ? RISES.up : RISES.down) * (leans / STAGE.lean.deep);
            const view = windowCamera({ eye: plain ? [0, up, back] : [aside, up + lifted, back * shown.back], window: shown.window, near: 0.1, far: 100 });
            if (live?.width) {
                const tall = TALL / FIGURE;
                stage.sheet('dragon', { at: spot, width: tall * LIVE_ASPECT * (1 + ducks * PEEP.wider), height: tall * (1 - ducks), below, picture: live, onTop: true, always: true, lies: onStone(spot[0], spot[2]), light: (plain ? LIGHTS.day : light).dragon, form: tintFor(live) });
                if (fresh || was?.live !== live) stage.repaint('dragon'); // the picture goes to the graphics card only when it is a new one
                // Its shadow stays on the ground while it hops, smaller and paler the higher it is (its own picture has none: encounter.js).
                const on = spot[1] - at[1], shadow = shadowSheet({ at: [spot[0], on, spot[2]], width: stance, height: TALL, sun: (plain ? LIGHTS.day : light).sun, up: at[1], tone: dark });
                stage.sheet('dragon-shadow', { ...shadow, at: [shadow.at[0], on, shadow.at[2]], always: true, lies: onStone(spot[0], spot[2]) });
            }
            const embers = breathing(place.glows, now, calm());
            lamps = embers.lamps;
            stage.lamps([...ownGlow(glows, spot, TALL), ...lamps], 1.08 * embers.beat);
            // the small things that move in the painting: in their own slow beat, and only in the pictures that are drawn anyway
            const held = calm() ? null : (Math.floor(now / beat) * beat) / 1000;
            backdrop.ambient(held);
            stage.alive(held === null || white > 0 ? null : livingAt(held, { open: !vaulted, sun: direct, wind })); // water, wind and clouds of the painting itself, in the same beat; under snow it lies still
            stage.look(view);
            stage.draw(plain);
            props.follow(view); // the words and tap areas of the things in front go along with the eye
            return moves ? 0 : REST_MS;
        },
        lights: () => seenFrom(lamps, at, TALL),
        /** How far the eye is aside, -1 .. 1. */
        aside: () => leant,
        moving: () => !!walk,
        /** The things in front of it (scene3d/props.js). */
        lay(buttons) { props.lay(buttons, atRest()); },
        where: () => seenAtRest(stood(at), TALL),
        bushes: () => berried.map(({ at: foot, width, height, below: sunk, picture }) => { const { x, y, height: high, z } = seenAtRest(foot, height), wide = (high * width) / height; return { picture, z, left: x - wide / 2, top: y - high * (1 - sunk), width: wide, height: high }; }),
        leave,
    };
}
