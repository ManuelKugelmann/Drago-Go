// The names of the streets in the scene: they lie flat on their street and follow its bend. All of them are painted on one
// picture and drawn in one go, as worn paint on the stones. A name is painted once for as long as it is written, one in every picture of the map: letters take time.
import { BufferAttribute, CanvasTexture, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh } from 'three';
import { fittingSize } from '../../../letters.js';
import { canvasOf } from '../../drawn.js';
import { MOST_SIGNS, keepCells } from '../../three/signs.js';
import { signMaterial } from './materials.js';
import { LAYER } from './world.js';

/** The picture: rows of names, two beside each other. */
const CELL_W = 512, CELL_H = 64, COLS = 2, ROWS = MOST_SIGNS / COLS;
/** How high a cell lies on the street, in metres, and the letters on it, in points of the picture. */
const CELL_M = 7.2, LETTERS_PX = 42;
/** Painted by hand: no letter stands quite straight or on the line, none is quite as large as the next. Turn, points up or down, share. */
const BY_HAND = { turn: 0.045, off: 1.3, grown: 0.05 };
const LETTERS = "Georgia, 'Noto Serif', 'Droid Serif', serif";
/** A number between -1 and 1 that is always the same for the same letter of a name. */
const chance = (name, i, n) => { const v = Math.sin(name.charCodeAt(i) * 12.99 + i * 78.23 + n * 37.7) * 4375.85; return 2 * (v - Math.floor(v)) - 1; };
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
export function createSigns(scene, skins) {
    const [canvas, ctx] = canvasOf(CELL_W * COLS, CELL_H * ROWS), texture = new CanvasTexture(canvas);
    texture.premultiplyAlpha = true;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    const mesh = new Mesh(quad(), signMaterial(texture, skins, [COLS, ROWS], [(CELL_M * CELL_W) / CELL_H, CELL_M]));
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
        const font = (size) => `700 ${size}px ${LETTERS}`;
        ctx.font = font(fittingSize(ctx, font, [name], { most: LETTERS_PX, least: 18, room: CELL_W - 40, step: 2 }));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.lineJoin = 'round';
        const start = x + (CELL_W - ctx.measureText(name).width) / 2, letters = [...name].map((letter, i) => ({ letter, i, at: start + ctx.measureText(name.slice(0, i)).width + ctx.measureText(letter).width / 2 }));
        // white is paint, black the paler stone around it (signMaterial)
        const write = (how) => {
            for (const { letter, i, at } of letters) {
                const grown = 1 + BY_HAND.grown * chance(name, i, 1);
                ctx.save();
                ctx.translate(at, y + CELL_H * 0.69 + BY_HAND.off * chance(name, i, 2));
                ctx.rotate(BY_HAND.turn * chance(name, i, 3));
                ctx.scale(grown, grown);
                how(letter);
                ctx.restore();
            }
        };
        for (const [wide, dark] of [[11, 0.22], [6, 0.45]]) {
            ctx.lineWidth = wide;
            ctx.strokeStyle = `rgb(0 0 0 / ${dark})`;
            write((letter) => ctx.strokeText(letter, 0, 0));
        }
        ctx.fillStyle = '#fff';
        write((letter) => ctx.fillText(letter, 0, 0));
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
