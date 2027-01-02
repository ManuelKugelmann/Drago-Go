// Dragons near by as bodies in the scene (dragons/form/): they turn, walk on their own feet, look round and do what dragons do (form/afoot.js), and the map needs no strips of pictures for them.
// Farther away, on slow phones and while a kind has no form yet they stay pictures (figures.js), which show the same dragon.
import { Group, SkinnedMesh, Vector3 } from 'three';
import { calm } from '../../../calm.js';
import { createAfoot } from '../../../dragons/form/afoot.js';
import { eyeFrom } from '../../../dragons/form/eye.js';
import { createForm, loadForm } from '../../../dragons/form/form.js';
import { headingOf } from '../../../dragons/form/moves.js';
import { netReady } from '../../../dragons/form/nets.js';
import { coloursReady } from '../../../dragons/form/tint.js';
import { inTurn, takePlace } from '../../../dragons/form/turns.js';
import { formFor } from '../../../dragons/form/which.js';
import { wingsInPicture } from '../../../dragons/form/wing-room.js';
import { COMPACT } from '../../../dragons/painted/canvas.js';
import { WINGBEAT_SECONDS } from '../../../dragons/painted/motion.js';
import { PLAIN_FROM, detail } from '../../../fidelity.js';
import { closer, glance } from '../../three/stance.js';
import { LIGHT } from '../../three/light.js';
import { CUT, VEIL, bodyShadowMaterial, shared } from './materials.js';
import { LAYER } from './world.js';

/** px a side its painting is large at the most: on the map a dragon is a few hundred points high. */
const SKIN_PX = 512;
const FADE_SECONDS = 0.4;
/** So large it is beside a painted one, which was painted without its long horns (dragons/form/figure.js). */
const SIZE = 0.86;
/** Radians a second it turns, on the spot and on its way. */
const TURNS = 2.6;
/** So high, of its own height, no hop of joy goes: there it flies. And seconds until its wings carry it. */
const FLIES = 0.15, TAKES_OFF = 0.2;
/** In its picture its wings are only as wide as there is room: it comes with them like that, and they open in so many seconds. */
const OPENS = 1.2;
/** Its contour, points of the screen, on one that is so many points high or more; thinner on smaller ones. */
const LINE = 0.6, LINED = 120;
/** The air before it, as before its picture, and the points of it that are there already while it comes. */
const AIR = `${VEIL} uniform vec3 light; uniform float shown, away;
    vec3 airOver(vec3 c) {
        if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > shown) discard;
        return airy(c * mix(vec3(1.0), light, 0.4), 0.6 * away * (1.0 - weather.z));
    }`;

/** ready(object) -> Promise: the graphics card has the shaders of what is in it (solid.js). -> { embody(dragon, above: from how high its picture shows it, radians) -> Promise of a body or null, drop(body) } */
export function createBodies(scene, ready) {
    const files = new Map(), beside = new Set(); // form -> { asked: Promise, used: by so many }; what they do just now (form/alive.js)
    const view = new Vector3();

    async function filesOf(wanted) {
        const key = JSON.stringify(wanted), held = files.get(key) ?? { key, used: 0, asked: loadForm(wanted, SKIN_PX, { coarse: true }) };
        files.set(key, held);
        held.used += 1;
        try { return { held, form: await held.asked }; } catch (error) { console.warn(error); release(held); return null; }
    }
    function release(held) {
        held.used -= 1;
        if (held.used) return;
        files.delete(held.key);
        held.asked.then((form) => form.dispose(), () => {});
    }

    return {
        async embody(dragon, above) {
            const place = takePlace(), wanted = formFor(dragon), got = wanted && await filesOf(wanted);
            if (!got) return null;
            await coloursReady(dragon, place);
            const net = await netReady(got.form, dragon, { growth: dragon.growth });
            const air = { uniforms: { ...shared, shown: { value: 0 }, away: { value: 0 } }, code: AIR }, form = await inTurn(() => createForm(got.form, { air, dragon, growth: dragon.growth, net }), place), root = new Group(), thrown = bodyShadowMaterial(form.cuts);
            form.shadow(false); // here it throws its own
            form.group.traverse((mesh) => { if (!mesh.isSkinnedMesh) return; mesh.renderOrder = LAYER.figure; for (const material of [mesh.material].flat()) if (material.alphaToCoverage) Object.assign(material, CUT); });
            const { geometry, skeleton, bindMatrix } = form.mesh, shadow = new SkinnedMesh(geometry, thrown);
            shadow.bind(skeleton, bindMatrix);
            shadow.renderOrder = LAYER.shadow - 0.1; // before the soft edges of those of the trees, or they would show in it as lines
            shadow.frustumCulled = false;
            form.group.add(shadow);
            root.rotation.x = Math.PI / 2; // it was modelled with y up, on the map that is z
            root.visible = false;
            root.add(form.group);
            scene.add(root);
            await ready(root); // its picture stands there meanwhile: drawn at once, the whole map would stand still for it
            const afoot = createAfoot(dragon, form, beside);
            let head = 0, was = 0, wings = 0, moves = null, pictured = 0, folded = 0; // so many times as large its wings are in its picture, and so much smaller than they are just now
            return {
                /** Where it points, radians from the east, to the left. */
                heading: 0,
                /** 0: not there yet, 1: all of it is seen. */
                get shown() { return air.uniforms.shown.value; },
                /**
                 * spot: where it stands; deck: how high over the land that is; size: the height of its picture, metres; dt: seconds since the last picture; goes: the direction it walks in, or null; gone: metres since it set off; faces: whom it turns to while it stands, or null; watches: whom it looks at;
                 * hidden: it is not to be seen now; screen: { width, height, ratio }
                 */
                update({ spot, deck, camera, size: tall, seconds, dt, goes, gone, faces, watches, hop, hidden, screen }) {
                    const { shown, away } = air.uniforms, to = goes ?? faces, own = SIZE * form.drawn, size = tall * COMPACT.height * own;
                    const comes = !shown.value;
                    shown.value = closer(shown.value, hidden ? 0 : 1, dt / FADE_SECONDS);
                    root.visible = shown.value > 0;
                    if (!root.visible) return;
                    const before = this.heading;
                    if (to) this.heading = closer(this.heading, this.heading + glance(this.heading, to[0], to[1], Math.PI), TURNS * dt);
                    head = closer(head, watches ? glance(this.heading, watches[0], watches[1]) : 0, comes ? Infinity : TURNS * dt);
                    root.position.copy(spot);
                    root.position.z += hop * size;
                    form.group.scale.setScalar(size);
                    form.group.rotation.y = this.heading;
                    const next = afoot.step(dt, { far: goes ? Math.max(0, gone - was) / size : 0, way: goes ? glance(this.heading, goes[0], goes[1], Math.PI) : 0, turned: this.heading - before, head, still: calm(), spared: detail('map') >= PLAIN_FROM });
                    was = goes ? gone : 0;
                    const flew = wings > 0;
                    wings = closer(wings, hop > FLIES ? 1 : 0, dt / TAKES_OFF);
                    moves = next ?? moves;
                    if (comes) folded = 1 - (pictured ||= wingsInPicture(form, moves, headingOf({ flip: 1 }), eyeFrom(above).up, own));
                    const opens = folded > 0;
                    folded = closer(folded, 0, dt / OPENS);
                    if (next || wings || flew || opens) form.pose({ ...moves, pose: { ...moves.pose, wide: moves.pose.wide * (1 - folded) }, air: wings, flaps: seconds / WINGBEAT_SECONDS });
                    thrown.uniforms.foot.value = spot.z;
                    thrown.uniforms.deck.value = deck;
                    thrown.uniforms.there.value = shown.value;
                    away.value = view.copy(camera.position).sub(spot).length();
                    const high = camera.projectionMatrix.elements[5] * screen.height / 2 * size / away.value;
                    root.updateMatrixWorld(true);
                    form.light({ width: screen.width * screen.ratio, height: screen.height * screen.ratio, line: LINE * Math.min(1, high / LINED) * screen.ratio, view: view.normalize(), sun: LIGHT });
                },
                drop() { afoot.leave(); scene.remove(root); form.dispose(); thrown.dispose(); release(got.held); },
            };
        },
    };
}
