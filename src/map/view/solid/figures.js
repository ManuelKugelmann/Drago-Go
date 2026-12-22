// The things of the game in the scene: dragons, berry bushes, signposts. Each stands on its real place among the
// trees and houses. A see-through button of the page follows it, so it can be tapped and read out like any button.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, Vector3 } from 'three';
import { dragonImage, dragonReady } from '../../../dragons/canvas.js';
import { figureMaterial } from './materials.js';
import { CELLS } from '../../three/sheet-cells.js';
import { sizesOn } from '../../three/scale.js';
import { LAYER } from './world.js';

const PORTRAIT_PX = 52;
/** Buttons are at least this large. */
const TAP_PX = 48;
/** The feet of a dragon stand this share above the lower edge of its picture (compact still and strip, dragons/canvas.js). */
const DRAGON_FOOT = 0.07;
const HOP_SECONDS = 1.1;

const upright = new PlaneGeometry(1, 1).translate(0, 0.5, 0);

function textureOf(canvas) {
    const texture = new CanvasTexture(canvas);
    texture.premultiplyAlpha = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    return texture;
}

/** hits: the element the buttons live in. world: createWorld(). relief: createRelief(). onChange(): something looks different now. */
export function createFigures(scene, { hits, world, relief, onChange }) {
    const all = new Set();
    const spot = new Vector3(), size = sizesOn(window.innerWidth, window.innerHeight);

    /** Bushes and signposts are drawn from the plant sheet, all in one go. */
    function replant() {
        world.plant('places', Float32Array.from([...all].filter((one) => one.kind !== 'dragon').flatMap((one) => [one.x, one.y, size[one.kind], one.kind === 'lure' ? CELLS.signpost : one.resting ? CELLS.eaten : CELLS.berries])));
        onChange();
    }

    return {
        replant,
        /** element: the button. x, y: its place in the frame. look: { kind: 'dragon', dragon, canvas } or { kind: 'bush' | 'lure' }. */
        add(element, x, y, look) {
            const one = { element, x, y, kind: look.kind, near: false, resting: false, start: Math.random() * 3 };
            hits.append(element);
            // the figure stands in the scene; the button itself is only there for the finger
            element.classList.toggle('map-hit', look.kind !== 'dragon' || Boolean(look.canvas));
            if (look.canvas) {
                one.name = look.dragon.name;
                one.portrait = () => (one.picture ??= dragonImage(look.dragon, PORTRAIT_PX, { compact: true, growth: 0 }));
                one.mesh = new Mesh(upright, figureMaterial(textureOf(look.canvas)));
                one.mesh.renderOrder = LAYER.figure;
                one.mesh.frustumCulled = false;
                one.mesh.material.uniforms.foot.value = DRAGON_FOOT;
                one.mesh.scale.setScalar(size.dragon);
                scene.add(one.mesh);
                // the still gets its painting a moment after it was made
                dragonReady(look.dragon).then(() => requestAnimationFrame(() => {
                    one.mesh.material.uniforms.picture.value.needsUpdate = true;
                    onChange();
                }));
            }
            all.add(one);
            if (!one.mesh) replant();
            return {
                set({ near = one.near, resting = one.resting }) {
                    const changed = resting !== one.resting;
                    one.near = near;
                    one.resting = resting;
                    if (changed && !one.mesh) replant();
                },
                animate({ canvas, frames, seconds }) {
                    const { uniforms } = one.mesh.material;
                    uniforms.picture.value.dispose();
                    uniforms.picture.value = textureOf(canvas);
                    uniforms.film.value.set(0, frames);
                    one.film = { frames, seconds };
                    onChange();
                },
                move(nx, ny) {
                    one.x = nx;
                    one.y = ny;
                },
                remove() {
                    all.delete(one);
                    element.remove();
                    if (!one.mesh) return replant();
                    scene.remove(one.mesh);
                    one.mesh.material.uniforms.picture.value.dispose();
                    one.mesh.material.dispose();
                    onChange();
                }
            };
        },
        /** The dragons in the scene: [{ x, y, name, seen: it is on the screen, portrait() }] */
        dragons: () => [...all].filter((one) => one.portrait),
        /** Before each picture: the dragons breathe and hop, and the buttons follow. pixels(distance) -> CSS px per metre. */
        update(seconds, camera, width, height, pixels) {
            for (const one of all) {
                spot.set(one.x, one.y, relief.at(one.x, one.y));
                const away = camera.position.distanceTo(spot);
                if (one.mesh) {
                    one.mesh.position.copy(spot);
                    const { film, bounce, glow } = one.mesh.material.uniforms, t = seconds + one.start;
                    if (one.film) film.value.x = Math.floor((t / one.film.seconds) * one.film.frames) % one.film.frames;
                    const hop = one.near ? Math.max(0, Math.sin((t / HOP_SECONDS) * Math.PI * 2)) : 0;
                    bounce.value.set(1 + 0.05 * hop + 0.015 * Math.sin(t * 1.85), 0.1 * hop);
                    glow.value = one.near ? 1 : 0;
                    // farther dragons first, so that nearer ones cover them softly
                    one.mesh.renderOrder = LAYER.figure + 1 - Math.min(0.999, away / 10000);
                }
                const box = Math.max(TAP_PX, size[one.kind] * pixels(away) * (one.mesh ? 0.72 : 1));
                spot.project(camera);
                const seen = spot.z < 1 && Math.abs(spot.x) < 1.3 && Math.abs(spot.y) < 1.4;
                one.seen = spot.z < 1 && Math.abs(spot.x) < 0.95 && Math.abs(spot.y) < 0.98;
                one.element.style.display = seen ? '' : 'none';
                if (!seen) continue;
                one.element.style.width = one.element.style.height = `${box.toFixed(1)}px`;
                one.element.style.transform = `translate(${((spot.x + 1) / 2 * width - box / 2).toFixed(1)}px, ${((1 - spot.y) / 2 * height - box).toFixed(1)}px)`;
                one.element.style.zIndex = String(9999 - Math.min(9998, Math.round(away)));
            }
        }
    };
}
