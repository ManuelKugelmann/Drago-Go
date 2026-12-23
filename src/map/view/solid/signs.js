// The names of the streets in the scene: they lie flat on their street and follow its bend. All of them are painted on one
// picture and drawn in one go.
import { BufferAttribute, CanvasTexture, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh } from 'three';
import { fittingSize } from '../../../letters.js';
import { canvasOf } from '../../drawn.js';
import { MOST_SIGNS } from '../../three/signs.js';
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

/** -> { show([{ name, x, y, turn, bend, size }]): the names that are written from now on, material } */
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

    function paint(name, x, y) {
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

    return {
        material: mesh.material,
        show(signs) {
            const spots = new Float32Array(signs.length * 4), lies = Float32Array.from(signs.flatMap((one) => [one.turn, one.bend, one.size]));
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            signs.forEach(({ name, x, y }, i) => {
                const col = i % COLS, row = Math.floor(i / COLS);
                paint(name, col * CELL_W, row * CELL_H);
                spots.set([x, y, col, row], i * 4);
            });
            texture.needsUpdate = true;
            mesh.geometry.dispose();
            mesh.geometry = quad();
            mesh.geometry.setAttribute('spot', new InstancedBufferAttribute(spots, 4));
            mesh.geometry.setAttribute('lie', new InstancedBufferAttribute(lies, 3));
            mesh.visible = signs.length > 0;
        }
    };
}
