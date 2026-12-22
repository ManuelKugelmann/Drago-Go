// The names of the streets in the scene: they float over their street and run along it. All of them are painted on one
// picture and drawn in one go.
import { BufferAttribute, CanvasTexture, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh } from 'three';
import { canvasOf } from '../../drawn.js';
import { MOST_SIGNS } from '../../three/signs.js';
import { signMaterial } from './materials.js';
import { LAYER } from './world.js';

/** The picture: rows of names, two beside each other. */
const CELL_W = 512, CELL_H = 64, COLS = 2, ROWS = MOST_SIGNS / COLS;
/** How high a cell stands in the scene, in metres, and the letters on it, in points of the picture. */
const CELL_M = 6, LETTERS_PX = 42;

const quad = () => {
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    return geometry;
};

/** -> { show([{ name, x, y, turn }]): the names that are written from now on, material } */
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
        let size = LETTERS_PX;
        const font = () => { ctx.font = `700 ${size}px system-ui, sans-serif`; };
        font();
        while (ctx.measureText(name).width > CELL_W - 24 && size > 18) { size -= 2; font(); }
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
            const spots = new Float32Array(signs.length * 4), turns = Float32Array.from(signs, (one) => one.turn);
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
            mesh.geometry.setAttribute('turn', new InstancedBufferAttribute(turns, 1));
            mesh.visible = signs.length > 0;
        }
    };
}
