// The hollow world the dragons live in as a scene in real depth: the painted rock on its own relief, behind each opening a piece of the cavern, before it the dragons that
// live there or the stones that shut it, and the light of the painted lanterns. Every thing has its place in space; which covers which follows from that.
import { hangInDepth } from '../../ambient/deep.js';
import { artPath, numbersPath } from '../../art.js';
import { HEAPS } from '../../data/heaps.js';
import { HOLLOW } from '../../data/hollow.js';
import { SHADES, SIGN_LIGHT } from '../../data/hollowShade.js';
import { LIGHTS } from '../../data/light.js';
import { netMesh, unpackFar } from '../../kit/net.js';
import { eyeOn, pixelsAcross } from '../../kit/pan.js';
import { shadow, shineOf } from '../../kit/soft.js';
import { fitted, sceneRatio } from '../../scene3d/fitted.js';
import { windowCamera } from '../../scene3d/maths.js';
import { createStage } from '../../scene3d/stage.js';
import { letGo, sizeOf, unpacked } from '../../unpacked.js';
import { heapInside, shadeInside, vistaBehind } from './relief.js';
import { shadePicture } from './shade.js';
import { signPicture, signSpot } from './signs.js';
import { idling } from './idle.js';
import { placeBefore } from './window.js';

const STILL = { floor: 0.86, figure: 0.8 }; // where a dragon stands in its still picture, and how much of the picture it fills
const LAMPS = { day: { size: 130, bright: 0.3 }, dusk: { size: 250, bright: 0.75 }, night: { size: 330, bright: 1 } }; // the shine of a lantern: units, and how much of it
const DARK = '#1a1213';
const LOOKED_INTO = 0.3; // so much of an opening's shade lies on what is seen through it: one shall see where it leads
const AIR = { color: [0.74, 0.74, 0.7], from: 60, over: 1500, most: 0.42 }; // what stands far back pales as the rock there does: from where on (units behind the plane z = 0), how slowly, how much at most
const airAt = (z) => [...AIR.color, Math.min(AIR.most, Math.max(0, -z - AIR.from) / AIR.over)];
const SHARP = 1.6; // so many times nearer than the whole of it the painting stays sharp
const TURNED_AWAY = 0.14; // the light comes from the left: a sign that faces it is brighter, one that faces the other way darker, by so much at most
const SWINGS = { seconds: 1.8, far: 2.2 }; // the sign of a cavern where work can go on moves to and fro, units
const loadPicture = (name, most) => unpacked(artPath(name), most).catch(() => null);

function plain(colour) {
    const canvas = Object.assign(document.createElement('canvas'), { width: 2, height: 2 }), ctx = canvas.getContext('2d');
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 2, 2);
    return canvas;
}

/**
 * canvas: fills the window. -> null where it cannot be shown, else {
 *   seen(numbers)      the window has another size (hollowOn of window.js); resolves when the picture hangs
 *   doors(list)        [{ id, view, marks (data/base.js), state: 'open' | 'work' | 'rock', left: share of the stones that still lie there, light: colour or null }]
 *   signs(list)        [{ id, text, cost: in stars or 0, size: signSize() of signs.js, ready: it moves }]: the names of the caverns, on wood
 *   live(list)         [{ id, room, place: 0.., picture: canvas of dragonImage, asleep }]
 *   travel(ways)       who is on the way or on a visit: friend id -> { at, tall, left, grounded, picture: canvas or null (the still one), changed: there is something else on it }
 *   relief()           how far away the rock is (kit/net.js), or null as long as that is not known
 *   hour(time)         'day' | 'dusk' | 'night'
 *   draw({ camera (kit/pan.js), aside: [x, y] units, seconds, still })
 *   leave() }
 */
export async function createHollowScene(canvas) {
    const onScreen = fitted(canvas);
    onScreen.fit();
    let stage = null;
    try { stage = createStage(canvas); } catch (error) { console.warn(error); }
    if (!stage) { onScreen.leave(); return null; }
    const pictures = new Map(), shines = new Map(), dark = plain(DARK), shade = shadow();
    // name -> { shape: width by height, on: the picture itself, by which the stage knows what it has shown }, or null
    async function picture(name) {
        if (!pictures.has(name)) {
            const found = await loadPicture(name), size = found && sizeOf(found);
            pictures.set(name, found && { shape: size[0] / size[1], on: found });
        }
        return pictures.get(name);
    }
    /** Shows it, or a part of it; then the graphics card has it, and the page needs it no longer. */
    const show = (key, corners, one, uv) => { stage.panel(key, corners, one.on, uv); letGo(one.on); };
    let ambient = null, numbers = null, world = null, coming = null, relief = null, openings = [], living = [], ways = new Map(), named = [], lamps = LAMPS.day, light = LIGHTS.day;

    function hang(next) {
        numbers = next;
        return (coming ??= fetchRock());
    }
    async function fetchRock() {
        const one = HOLLOW, most = pixelsAcross(one.unit, canvas.clientWidth, canvas.clientHeight, sceneRatio(), SHARP), [rock, net] = await Promise.all([loadPicture(`deep/${one.picture}`, most), fetch(numbersPath(`deep/${one.picture}`)).then((answer) => answer.json()).catch(() => null)]);
        if (!stage) { letGo(rock); return; }
        if (!rock || !net) throw new Error('the picture of the home is missing');
        const far = unpackFar(net);
        stage.mesh('rock', netMesh(one, net, far), rock, { edges: true });
        letGo(rock); // the graphics card has it now
        world = one;
        relief = { ...net, far };
        const [wide, tall] = one.unit, { away: eye } = one;
        ambient = hangInDepth(stage, `deep/${one.picture}`, { pointAt: (x, y, away) => [((x - 0.5) * wide * away) / eye, ((0.5 - y) * tall * away) / eye, eye - away], across: wide / eye });
        await furnish();
        await hangSigns();
    }

    const boards = new Map(); // room id -> { key: what is written on it, at, width, height, sign, shadow }
    /** Their names on wood; made anew only where another word stands on them or the window has another size. */
    async function hangSigns() {
        if (!world) return;
        const wood = await unpacked(artPath('school/name-sign')).catch(() => null);
        if (!stage) return;
        for (const id of boards.keys()) if (!named.some((one) => one.id === id)) { stage.remove(`sign-${id}`); stage.remove(`sign-shadow-${id}`); boards.delete(id); }
        for (const { id, text, cost, size } of named) {
            const key = `${text}/${cost}/${numbers.letters}`;
            if (boards.get(id)?.key !== key) boards.set(id, { key, ...signSpot(relief, id, size, numbers.letters), ...signPicture(id, text, { cost, wood, size }) });
        }
        letGo(wood);
        light && lightSigns();
    }
    /** They hang in the light that falls on the rock there, and pale with it; never so dark that nobody can read them. */
    function lightSigns(seconds = 0, still = true) {
        for (const { id, ready } of named) {
            const one = boards.get(id);
            if (!one) continue;
            const { at: [x, y, z], width, height, turn, sign, shadow: thrown } = one, falls = height * 0.055, swing = ready && !still ? Math.sin((seconds / SWINGS.seconds) * Math.PI * 2) * SWINGS.far : 0;
            const falling = light.things.map((part, i) => (i < 3 ? part * (0.4 + 0.6 * SIGN_LIGHT[id][i]) * (1 - TURNED_AWAY * Math.sin(turn)) : part));
            stage.sheet(`sign-shadow-${id}`, { at: [x + falls * 0.8 + swing * 0.6, y - falls, z - 0.5], width, height, turn, picture: thrown, shared: true });
            stage.sheet(`sign-${id}`, { at: [x + swing, y, z], width, height, turn, picture: sign, haze: airAt(z), light: falling, shared: true });
        }
    }

    const shades = new Map(); // room id and how it is -> picture
    /** The shade of an opening, darker while stones shut it. */
    function shadeIn(id, open) {
        const key = `${id}/${open}`;
        if (!shades.has(key)) shades.set(key, shadePicture(SHADES[id], open ? LOOKED_INTO : 1));
        stage.sheet(`shade-${id}`, { ...shadeInside(world, relief, id), picture: shades.get(key), shared: true });
    }
    /** What stands beside an opening, so that one knows from afar what is in there. */
    async function mark(id, marks) {
        const { at: [x, y, z], half, high } = world.doors[id];
        for (const [index, { art, side, tall, up = 0, back = 0 }] of marks.entries()) {
            const key = `mark-${id}-${index}`, one = await picture(art);
            if (!stage) return;
            if (!one) continue;
            const height = tall * high, spot = [x + side * half, y + up * high, z + 3 - back + index * 0.5];
            stage.sheet(key, { at: spot, width: height * one.shape, height, picture: one.on, haze: airAt(z), light: light.things, shared: true });
            if (!up) shadeUnder(`under-${key}`, spot, height * one.shape * 0.9);
        }
    }

    const shadeUnder = (key, [x, y, z], wide) => stage.sheet(key, { at: [x, y, z - 1], width: wide, height: wide * 0.2, below: 0.5, picture: shade, shared: true });
    // what lies behind the openings and before them
    async function furnish() {
        if (!world) return;
        for (const { id, view, marks, state, left, light } of openings) {
            const door = world.doors[id], vista = state === 'rock' ? null : await picture(`base/view-${view}`);
            const stones = state === 'open' ? null : (HEAPS[id] && await picture(`base/heap-${HEAPS[id]}`)) || await picture('base/heap');
            if (!stage) return;
            const { corners, uv } = vistaBehind(world, id, vista?.shape ?? 2);
            if (vista) show(`vista-${id}`, corners, vista, uv);
            else stage.panel(`vista-${id}`, corners, dark, [0, 0, 1, 1]);
            const [x, y, z] = door.at;
            if (!stones) stage.remove(`heap-${id}`);
            else { const heap = heapInside(world, relief, id, left, stones.shape); show(`heap-${id}`, heap.corners, stones, heap.uv); }
            shadeIn(id, !stones);
            if (state !== 'rock') await mark(id, marks);
            if (!light) { stage.remove(`lamp-${id}`); continue; }
            if (!shines.has(light)) shines.set(light, shineOf(light));
            const size = door.high * 1.5;
            stage.sheet(`lamp-${id}`, { at: [x, y + door.high * 0.45 - size / 2, z - door.half * 0.5 - 12], width: size, height: size, picture: shines.get(light), glow: 1, shared: true });
        }
    }

    function stand(seconds, still) {
        for (const [index, { id, room, place, picture: drawn, asleep }] of living.entries()) {
            const way = ways.get(id), { at: [x, y, z], tall } = way ?? placeBefore(room, place), moves = still || asleep || way?.picture ? null : idling(seconds, index), size = tall / STILL.figure;
            const breath = still || way?.picture ? 1 : 1 + Math.sin(seconds * (asleep ? 1.2 : 2.1) + index * 1.7) * (asleep ? 0.03 : 0.016), left = way ? way.left : (place === 2) !== Boolean(moves?.turned), up = way ? 0 : (moves?.up ?? 0) * tall;
            stage.sheet(`dragon-${id}`, { at: [x, y + up, z], width: left ? -size : size, height: size * breath, below: 1 - STILL.floor, picture: way?.picture ?? drawn, haze: airAt(z), light: asleep ? light.things : light.dragon }); // one that sleeps lies in the shade, not in the light that falls on who is awake
            if (way?.changed) stage.repaint(`dragon-${id}`);
            if (way && !way.grounded) stage.remove(`under-${id}`); else shadeUnder(`under-${id}`, [x, y, z], size * 0.62);
        }
        const glow = shines.get('#ffc65a') ?? shines.set('#ffc65a', shineOf('#ffc65a')).get('#ffc65a');
        for (const [index, [x, y, z]] of world.lanterns.entries()) { // it flickers on twos, as drawn
            const beat = still ? 1 : 0.86 + 0.14 * Math.sin(Math.floor(seconds * 6) * 1.9 + index * 2.3), size = lamps.size * beat;
            stage.sheet(`light${index}`, { at: [x, y - size / 2, z + 12], width: size, height: size, picture: glow, glow: lamps.bright, shared: true });
        }
    }

    return {
        seen: hang,
        async doors(list) { openings = list; await furnish(); },
        async signs(list) { named = list; await hangSigns(); },
        live(list) {
            for (const { id } of living) if (!list.some((one) => one.id === id)) { stage?.remove(`dragon-${id}`); stage?.remove(`under-${id}`); }
            living = list;
        },
        travel(next) { ways = next; },
        relief: () => relief,
        hour(time) { light = LIGHTS[time]; stage?.light(light.place); lamps = LAMPS[time] ?? LAMPS.day; },
        draw({ camera, aside = [0, 0], seconds = 0, still = false }) {
            if (!stage || !world) return;
            onScreen.fit();
            const { eye, window } = eyeOn(numbers, camera, aside, ...onScreen.size());
            stand(seconds, still);
            lightSigns(seconds, still);
            ambient(still ? null : seconds);
            stage.look(windowCamera({ eye, window, near: 200, far: 5000 }));
            stage.draw();
        },
        leave() {
            onScreen.leave();
            stage?.dispose();
            stage = null;
            pictures.forEach((one) => letGo(one?.on));
        },
    };
}
