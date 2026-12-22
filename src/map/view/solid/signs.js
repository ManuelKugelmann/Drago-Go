// The street signs in the scene: small wooden boards on a post, turned to the eye like the trees. All of them are painted
// on one picture and drawn in one go.
import { BufferAttribute, CanvasTexture, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh } from 'three';
import { canvasOf } from '../../drawn.js';
import { MOST_SIGNS, nameLines } from '../../three/signs.js';
import { signMaterial } from './materials.js';
import { LAYER } from './world.js';

/** The picture: rows of signs, two beside each other. */
const CELL_W = 384, CELL_H = 96, COLS = 2, ROWS = MOST_SIGNS / COLS;
/** How high a cell stands in the scene, in metres, and the letters on it, in points of the picture. */
const CELL_M = 11, LETTERS_PX = 30;

const quad = () => {
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    return geometry;
};

/** -> { show([{ name, x, y }]): the signs that stand from now on, material } */
export function createSigns(scene) {
    const [canvas, ctx] = canvasOf(CELL_W * COLS, CELL_H * ROWS), texture = new CanvasTexture(canvas);
    texture.premultiplyAlpha = true;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    const mesh = new Mesh(quad(), signMaterial(texture, [COLS, ROWS], [(CELL_M * CELL_W) / CELL_H, CELL_M]));
    mesh.renderOrder = LAYER.plant;
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);

    function paint(name, x, y) {
        const lines = nameLines(name);
        let size = LETTERS_PX;
        const font = () => { ctx.font = `700 ${size}px system-ui, sans-serif`; };
        font();
        const widest = () => Math.max(...lines.map((line) => ctx.measureText(line).width));
        while (widest() > CELL_W - 36 && size > 16) { size -= 2; font(); }
        const row = size * 1.05, w = widest() + 26, h = row * lines.length + 12, left = x + (CELL_W - w) / 2, top = y + CELL_H - h - 18;
        // the post, then the board with its edge
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(x + CELL_W / 2 - 4, top + h - 4, 8, 22);
        ctx.beginPath();
        ctx.roundRect(left, top, w, h, 10);
        ctx.fillStyle = '#a8733f';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#6b4423';
        ctx.stroke();
        ctx.fillStyle = '#fff6df';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        lines.forEach((line, i) => ctx.fillText(line, x + CELL_W / 2, top + 7 + row * (i + 0.5)));
    }

    return {
        material: mesh.material,
        show(signs) {
            const spots = new Float32Array(signs.length * 4);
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
            mesh.visible = signs.length > 0;
        }
    };
}
