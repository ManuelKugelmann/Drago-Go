// The hollow world the dragons live in as a scene in real depth: the painted rock on its own relief, behind each opening a piece of the cavern, before it the dragons that
// live there or the stones that shut it, what grows beside it, and small lights at the walkways. Every thing has its place in space; which covers which follows from that.
import { hangInDepth } from '../../ambient/deep.js';
import { artPath, numbersPath } from '../../art.js';
import { HOLLOW } from '../../data/hollow.js';
import { GROWS, HEAPS, PLANTS } from '../../data/ledges.js';
import { fitted } from '../../scene3d/fitted.js';
import { windowCamera } from '../../scene3d/maths.js';
import { createStage } from '../../scene3d/stage.js';
import { letGo, sizeOf, unpacked } from '../../unpacked.js';
import { heapInside, rockMesh, unpackFar, vistaBehind } from './relief.js';
import { dragonHigh, eyeOn, plantWide } from './window.js';

const HOURS = { day: [1, 1, 1, 0], dusk: [0.98, 0.82, 0.8, 0.05], night: [0.5, 0.58, 0.84, 0.18] }; // the light on everything
const STILL = { floor: 0.86, figure: 0.8 }; // where a dragon stands in its still picture, and how much of the picture it fills
const LIGHT = { size: 15, tall: 9, most: 16 }; // of a lantern's shine, units; so many of them
const DARK = '#1a1213';
const AIR = { color: [0.74, 0.74, 0.7], from: 60, over: 1500, most: 0.42 }; // what stands far back pales as the rock there does: from where on (units behind the plane z = 0), how slowly, how much at most
const airAt = (z) => [...AIR.color, Math.min(AIR.most, Math.max(0, -z - AIR.from) / AIR.over)];
const loadPicture = (name) => unpacked(artPath(name)).catch(() => null);

// a round soft light in a colour
function shineOf(colour) {
    const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), ctx = canvas.getContext('2d'), tone = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [at, value] of [[0, '#fffbe8'], [0.13, `${colour}e0`], [0.32, `${colour}5a`], [1, `${colour}00`]]) tone.addColorStop(at, value);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 64, 64);
    return canvas;
}
// the shadow under whatever stands on a ledge
function shadow() {
    const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 16 }), ctx = canvas.getContext('2d');
    ctx.scale(1, 0.25);
    const tone = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
    for (const [at, value] of [[0, 0.62], [0.55, 0.4], [1, 0]]) tone.addColorStop(at, `rgba(22,15,18,${value})`);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 64, 64);
    return canvas;
}
function plain(colour) {
    const canvas = Object.assign(document.createElement('canvas'), { width: 2, height: 2 }), ctx = canvas.getContext('2d');
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 2, 2);
    return canvas;
}

/**
 * canvas: fills the window. -> null where it cannot be shown, else {
 *   seen(numbers)      the window has another size (hollowOn of window.js); resolves when the picture hangs
 *   doors(list)        [{ id, view, state: 'open' | 'work' | 'rock', left: share of the stones that still lie there, light: colour or null }]
 *   live(list)         [{ id, room, place: 0.., picture: canvas of dragonImage, asleep }]
 *   hour(time)         'day' | 'dusk' | 'night'
 *   draw({ camera (window.js), aside: [x, y] units, seconds, still })
 *   leave() }
 */
export async function createHollowScene(canvas) {
    const onScreen = fitted(canvas);
    onScreen.fit();
    let stage = null;
    try { stage = createStage(canvas); } catch (error) { console.warn(error); }
    if (!stage) { onScreen.leave(); return null; }
    const pictures = new Map(), shines = new Map(), dark = plain(DARK), shade = shadow();
    const picture = async (name) => { if (!pictures.has(name)) pictures.set(name, await loadPicture(name)); return pictures.get(name); };
    let ambient = null, numbers = null, world = null, hung = null, coming = null, relief = null, openings = [], living = [], lights = [];

    function hang(next) {
        numbers = next;
        return (coming ??= fetchRock());
    }
    async function fetchRock() {
        const one = HOLLOW, [rock, net] = await Promise.all([loadPicture(`deep/${one.picture}`), fetch(numbersPath(`deep/${one.picture}`)).then((answer) => answer.json()).catch(() => null)]);
        if (!stage) { letGo(rock); return; }
        if (!rock || !net) throw new Error('the picture of the home is missing');
        const far = unpackFar(net);
        stage.mesh('rock', rockMesh(one, net, far), rock, { edges: true });
        hung = rock;
        world = one;
        relief = { ...net, far };
        const [wide, tall] = one.unit, { away: eye } = one;
        ambient = hangInDepth(stage, `deep/${one.picture}`, { pointAt: (x, y, away) => [((x - 0.5) * wide * away) / eye, ((0.5 - y) * tall * away) / eye, eye - away], across: wide / eye });
        const every = Math.max(1, one.lanterns.length / LIGHT.most);
        lights = Array.from({ length: Math.min(LIGHT.most, one.lanterns.length) }, (_, i) => one.lanterns[Math.floor(i * every)]);
        await Promise.all([furnish(), plant()]);
    }

    const shadeUnder = (key, [x, y, z], wide) => stage.sheet(key, { at: [x, y, z - 1], width: wide, height: wide * 0.2, below: 0.5, picture: shade, shared: true });
    // what grows on the ledges
    async function plant() {
        for (const [id, names] of Object.entries(GROWS)) {
            const door = HOLLOW.doors[id];
            for (const [index, name] of names.entries()) {
                const spot = door.stand[index], drawn = name && spot ? await picture(`base/ledge-${name}`) : null;
                if (!stage) return;
                if (!drawn) continue;
                const { size, sunk } = PLANTS[name], [w, h] = sizeOf(drawn), wide = plantWide(door) * size, high = (wide * h) / w, [x, y, z] = spot;
                stage.sheet(`plant-${id}-${index}`, { at: [x, y - high * sunk, z + 3], width: index ? -wide : wide, height: high, picture: drawn, haze: airAt(z), shared: true });
                shadeUnder(`plant-${id}-${index}-shade`, spot, wide * 0.9);
            }
        }
    }

    // what lies behind the openings and before them
    async function furnish() {
        if (!world) return;
        for (const { id, view, state, left, light } of openings) {
            const door = world.doors[id], vista = state === 'rock' ? null : await picture(`base/view-${view}`);
            const stones = state === 'open' ? null : (HEAPS[id] && await picture(`base/heap-${HEAPS[id]}`)) || await picture('base/heap');
            if (!stage) return;
            const { corners, uv } = vistaBehind(world, id, vista ? sizeOf(vista)[0] / sizeOf(vista)[1] : 2);
            stage.panel(`vista-${id}`, corners, vista ?? dark, vista ? uv : [0, 0, 1, 1]);
            const [x, y, z] = door.at;
            if (!stones) stage.remove(`heap-${id}`);
            else { const heap = heapInside(world, relief, id, left, sizeOf(stones)[0] / sizeOf(stones)[1]); stage.panel(`heap-${id}`, heap.corners, stones, heap.uv); }
            if (!light) { stage.remove(`lamp-${id}`); continue; }
            if (!shines.has(light)) shines.set(light, shineOf(light));
            const size = door.high * 1.5;
            stage.sheet(`lamp-${id}`, { at: [x, y + door.high * 0.45 - size / 2, z - door.half * 0.5 - 12], width: size, height: size, picture: shines.get(light), glow: 1, shared: true });
        }
    }

    const ASIDE = [0, -0.62, 0.62], NEARER = [6, 2, -1], SMALL = [0.82, 0.7, 0.64]; // where they stand before the opening (shares of half its width, or of a dragon's height), and how high they are
    function stand(seconds, still) {
        for (const [index, { id, room, place, picture: drawn, asleep }] of living.entries()) {
            const { at: [x, y, z] } = world.doors[room], high = dragonHigh(world.doors[room]), half = Math.min(world.doors[room].half, high), size = (high * SMALL[place]) / STILL.figure;
            const breath = still ? 1 : 1 + Math.sin(seconds * (asleep ? 1.2 : 2.1) + index * 1.7) * (asleep ? 0.03 : 0.016);
            stage.sheet(`dragon-${id}`, { at: [x + ASIDE[place] * half, y, z + NEARER[place]], width: place === 2 ? -size : size, height: size * breath, below: 1 - STILL.floor, picture: drawn, haze: airAt(z) });
            shadeUnder(`under-${id}`, [x + ASIDE[place] * half, y, z + NEARER[place]], size * 0.62);
        }
        const glow = shines.get('#ffc65a') ?? shines.set('#ffc65a', shineOf('#ffc65a')).get('#ffc65a');
        for (const [index, [x, y, z]] of lights.entries()) { // it flickers on twos, as drawn
            const beat = still ? 1 : 0.86 + 0.14 * Math.sin(Math.floor(seconds * 6) * 1.9 + index * 2.3), size = LIGHT.size * beat;
            stage.sheet(`light${index}`, { at: [x, y + LIGHT.tall - size / 2, z + 3], width: size, height: size, picture: glow, glow: 1, shared: true });
        }
    }

    return {
        seen: hang,
        async doors(list) { openings = list; await furnish(); },
        live(list) {
            for (const { id } of living) if (!list.some((one) => one.id === id)) { stage?.remove(`dragon-${id}`); stage?.remove(`under-${id}`); }
            living = list;
        },
        hour(time) { stage?.light(HOURS[time] ?? HOURS.day); },
        draw({ camera, aside = [0, 0], seconds = 0, still = false }) {
            if (!stage || !world) return;
            onScreen.fit();
            const { eye, window } = eyeOn(numbers, camera, aside, canvas.clientWidth, canvas.clientHeight);
            stand(seconds, still);
            ambient(still ? null : seconds);
            stage.look(windowCamera({ eye, window, near: 200, far: 5000 }));
            stage.draw();
        },
        leave() {
            onScreen.leave();
            stage?.dispose();
            stage = null;
            letGo(hung);
            pictures.forEach(letGo);
        },
    };
}
