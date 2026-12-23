// The names of the streets in the scene: they lie flat on their street and follow its bend. All of them are painted on one
// picture and drawn in one go. A name is painted once for as long as it is written, one in every picture of the map: letters take time.
import { BufferAttribute, CanvasTexture, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh } from 'three';
import { fittingSize } from '../../../letters.js';
import { canvasOf } from '../../drawn.js';
import { MOST_SIGNS, keepCells } from '../../three/signs.js';
import { signMaterial } from './materials.js';
import { LAYER } from './world.js';

/** The picture: rows of names, two beside each other. */
const CELL_W = 512, CELL_H = 64, COLS = 2, ROWS = MOST_SIGNS / COLS;
/** How high a cell lies on the street, in metres, and the letters on it, in points of the picture. */
const CELL_M = 7.6, LETTERS_PX = 42;
/** A name is laid down in so many pieces, so it follows a bend and the hills. */
const PIECES = 10;

const quad = () => {
    const geometry = new InstancedBufferGeometry();
    const at = Array.from({ length: PIECES + 1 }, (_, i) => i / PIECES - 0.5);
    geometry.setAttribute('position', new BufferAttribute(Float32Array.from(at.flatMap((x) => [x, 0, 0, x, 1, 0])), 3));
    geometry.setIndex(at.slice(1).flatMap((_, i) => [i * 2, i * 2 + 2, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 1]));
    return geometry;
};

/** -> { show([{ name, x, y, turn, bend, size }]): the names that are written from now on, step(): paints the next one, -> whether the new names are up now, material } */
export function createSigns(scene) {
    const [canvas, ctx] = canvasOf(CELL_W * COLS, CELL_H * ROWS), texture = new CanvasTexture(canvas);
    texture.premultiplyAlpha = true;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    const mesh = new Mesh(quad(), signMaterial(texture, [COLS, ROWS], [(CELL_M * CELL_W) / CELL_H, CELL_M]));
    mesh.renderOrder = LAYER.shadow + 0.5;
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);

    const cells = new Map();
    /** changed: the graphics card has not seen what was painted last. The names before stay up until all new ones are painted, so it gets the picture once. */
    let wanted = [], unpainted = [], changed = false;

    const corner = (name) => { const cell = cells.get(name); return [cell % COLS, Math.floor(cell / COLS)]; };
    function paint(name) {
        const [col, row] = corner(name), x = col * CELL_W, y = row * CELL_H;
        ctx.clearRect(x, y, CELL_W, CELL_H);
        const font = (size) => `700 ${size}px system-ui, sans-serif`;
        ctx.font = font(fittingSize(ctx, font, [name], { most: LETTERS_PX, least: 18, room: CELL_W - 24, step: 2 }));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        // dark brown around cream letters: to be read on stone, on grass and at night
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#5a3a1e';
        ctx.strokeText(name, x + CELL_W / 2, y + CELL_H / 2);
        ctx.fillStyle = '#fff6df';
        ctx.fillText(name, x + CELL_W / 2, y + CELL_H / 2);
    }

    function lay() {
        if (changed) texture.needsUpdate = true;
        changed = false;
        mesh.geometry.dispose();
        mesh.geometry = quad();
        mesh.geometry.setAttribute('spot', new InstancedBufferAttribute(Float32Array.from(wanted.flatMap(({ name, x, y }) => [x, y, ...corner(name)])), 4));
        mesh.geometry.setAttribute('lie', new InstancedBufferAttribute(Float32Array.from(wanted.flatMap((one) => [one.turn, one.bend, one.size])), 3));
        mesh.visible = wanted.length > 0;
    }

    return {
        material: mesh.material,
        show(signs) {
            wanted = signs;
            const fresh = keepCells(signs.map((one) => one.name), cells);
            unpainted = [...unpainted.filter((name) => cells.has(name) && !fresh.includes(name)), ...fresh];
            if (!unpainted.length) lay();
        },
        step() {
            if (!unpainted.length) return false;
            paint(unpainted.shift());
            changed = true;
            if (unpainted.length) return false;
            lay();
            return true;
        }
    };
}
