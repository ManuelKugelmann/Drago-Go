// The programs nearly every dragon is drawn with, made while the child still looks at the start screen: each can take seconds the first time, and on the map many dragons wait for the same one.
import { PlaneGeometry, SkinnedMesh } from 'three';
import { compiledAhead } from './desk.js';
import { airOf } from './figure.js';
import { bodyMaterial } from './form.js';
import { PORTIONS } from './portions.js';

const SKINS = [{ OWN: 1, LAID: 1 }, { OWN: 1, LAID: 1, HIDED: 1 }]; // as it was painted, and with another skin over that (`defines` in form.js, in the same order)
const STILL_MS = 1500; // so long nobody has touched the screen before the next one is begun
const TOUCHES = ['pointerdown', 'pointermove', 'keydown'];

/** One after the other. may(): false as soon as there is something better to do. */
export async function programsAhead(may) {
    let touched = -STILL_MS;
    const note = () => { touched = performance.now(); };
    const calm = async () => {
        while (may() && performance.now() - touched < STILL_MS) await new Promise((go) => { setTimeout(go, STILL_MS); });
        return may();
    };
    const shape = new PlaneGeometry(), air = airOf(); // a program asks for no more of a body than points with normals, on bones
    const bodies = SKINS.flatMap((defines) => PORTIONS.map((part) => new SkinnedMesh(shape, bodyMaterial(part, { defines, uniforms: {}, air }))));
    for (const type of TOUCHES) window.addEventListener(type, note, { capture: true, passive: true });
    try {
        await compiledAhead(bodies, calm);
    } finally {
        for (const type of TOUCHES) window.removeEventListener(type, note, { capture: true });
    }
}
