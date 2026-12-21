// The dragons' home as a real 3D scene (trial, behind ?scene3d): the rock face is a sheet with holes where the
// caverns are, each cavern is a box behind it with the painted picture on its back wall and floor, and the camera
// moves with the page as the child pans – so the caverns have depth. Dragons and things stay the page's own
// elements: they stand in the plane of the rock face, which is drawn exactly where the page puts them (view3d.js).
import { artPath } from '../art.js';
import { SCENE } from '../data/base.js';
import { visit } from '../scene3d/pace.js';
import { createStage } from '../scene3d/stage.js';
import { rockOpenings, rockOutline } from './scene.js';
import { homeCamera } from './view3d.js';

const LADDER_BACK = 30; // the ladders stand a little inside the rock
const DEPTH = 150; // how far back a cavern goes, in scene units
const WALL_IN_PICTURE = 0.8; // the cavern picture: its upper part is the back wall, the rest the floor
const TILE = 230; // the rock picture repeats every so many units, mirrored
const FACE_MAX_PX = 2048, MAX_RATIO = 2;
const H = SCENE.height;

const loadPicture = (name) => new Promise((done) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => done(null);
    image.src = artPath(name);
});

const flat = (colour) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 2;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 2, 2);
    return canvas;
};

// The rock picture as a fill without a seam: four copies, mirrored against each other.
function rockFill(ctx, picture) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = TILE * 2;
    const paint = tile.getContext('2d');
    for (const [flipX, flipY] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        paint.setTransform(flipX, 0, 0, flipY, flipX < 0 ? TILE * 2 : 0, flipY < 0 ? TILE * 2 : 0);
        paint.drawImage(picture, 0, 0, TILE, TILE);
    }
    return ctx.createPattern(tile, 'repeat');
}

const hollowOf = (room) => {
    const left = room.id === 'mouth' ? -60 : room.x;
    return { x: left, y: room.floor - SCENE.roomHeight, width: room.x + room.width - left, height: SCENE.roomHeight, round: 44 };
};

/** A ladder as the drawn rock has it: two rails and rungs. -> canvas, `height` units high and 48 wide */
function ladderPicture(height) {
    const canvas = document.createElement('canvas'), scale = 3;
    canvas.width = 48 * scale;
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#c1894f';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const x of [11, 37]) { ctx.moveTo(x, 3); ctx.lineTo(x, height - 3); }
    for (let y = 14; y < height - 6; y += 15) { ctx.moveTo(11, y); ctx.lineTo(37, y); }
    ctx.stroke();
    return canvas;
}

/** The rock seen from the front, with holes where caverns, passages and ladder shafts are. -> canvas */
function rockFace(layout, picture) {
    const W = layout.width, scale = Math.min(MAX_RATIO, FACE_MAX_PX / W);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    const outline = new Path2D(rockOutline(W));
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#8d6f58';
    ctx.fill(outline);
    if (picture) { ctx.fillStyle = rockFill(ctx, picture); ctx.fill(outline); }
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 4;
    ctx.stroke(outline);
    const grass = new Path2D(`M20 70 Q${W / 2} 30 ${W - 20} 70 L${W - 20} 86 Q${W / 2} 52 20 86 Z`);
    ctx.fillStyle = '#8cc36c';
    ctx.fill(grass);
    ctx.lineWidth = 3;
    ctx.stroke(grass);
    const hollows = layout.rooms.map(hollowOf), holes = [...hollows, ...rockOpenings(layout)];
    const box = (hole) => { ctx.beginPath(); ctx.roundRect(hole.x, hole.y, hole.width, hole.height, hole.round); };
    ctx.globalCompositeOperation = 'destination-out';
    for (const hole of holes) { box(hole); ctx.fill(); }
    // a dark rim round every cavern, only where rock is left: the thickness of the rock
    ctx.globalCompositeOperation = 'source-atop';
    ctx.lineWidth = 8;
    for (const hole of hollows) { box(hole); ctx.stroke(); }
    return canvas;
}

/**
 * canvas: lies behind the scrolling page and is as large as it. -> null where the stage cannot be built, else
 *   show(layout, { unit, viewWidth, viewHeight })   builds the scene for a layout (again after every change)
 *   look(scrollLeft)                                 draws it as seen from where the page has been panned to
 *   leave()                                          gives the stage back
 */
export function createHomeStage(canvas) {
    let stage = null;
    try { stage = visit.tooSlow ? null : createStage(canvas); } catch (error) { console.warn(error); }
    if (!stage) return null;
    const pictures = Promise.all(['base-rock', 'base-cavern', 'base-cavern-closed'].map(loadPicture));
    const dark = flat('#2c2124'), shade = flat('#4a352f');
    let size = null, world = 0, built = 0, scroll = 0;
    const faces = new Map(), ladders = new Map(); // painted once per shape: the home is laid out again after every tap

    async function show(layout, { unit, viewWidth, viewHeight }) {
        const turn = ++built;
        const [rock, cavern, closed] = await pictures;
        if (!stage || turn !== built) return;
        const W = layout.width, ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
        canvas.width = Math.round(viewWidth * ratio);
        canvas.height = Math.round(viewHeight * ratio);
        size = { unit, viewWidth };
        world = W;
        // what shows through passages and shafts: the dark inside of the rock, kept small enough to hide behind the face
        stage.panel('inside', [[30, 12, -DEPTH - 1], [W - 30, 12, -DEPTH - 1], [30, H - 60, -DEPTH - 1], [W - 30, H - 60, -DEPTH - 1]], dark);
        for (const room of layout.rooms) {
            const hollow = hollowOf(room), x0 = hollow.x, x1 = hollow.x + hollow.width, low = H - room.floor, high = low + SCENE.roomHeight;
            const picture = (room.closed ? closed : cavern) ?? shade;
            stage.panel(`${room.id}/wall`, [[x0, low, -DEPTH], [x1, low, -DEPTH], [x0, high, -DEPTH], [x1, high, -DEPTH]], picture, [0, 0, 1, WALL_IN_PICTURE]);
            stage.panel(`${room.id}/floor`, [[x0, low, 0], [x1, low, 0], [x0, low, -DEPTH], [x1, low, -DEPTH]], picture, [0, WALL_IN_PICTURE, 1, 1]);
            stage.panel(`${room.id}/roof`, [[x0, high, -DEPTH], [x1, high, -DEPTH], [x0, high, 0], [x1, high, 0]], dark);
            stage.panel(`${room.id}/left`, [[x0, low, 0], [x0, low, -DEPTH], [x0, high, 0], [x0, high, -DEPTH]], shade);
            stage.panel(`${room.id}/right`, [[x1, low, -DEPTH], [x1, low, 0], [x1, high, -DEPTH], [x1, high, 0]], shade);
        }
        for (const [index, shaft] of rockOpenings(layout).filter((one) => one.ladder).entries()) {
            const low = H - shaft.y - shaft.height - 40, high = H - shaft.y;
            stage.panel(`ladder${index}`, [[shaft.x, low, -LADDER_BACK], [shaft.x + 48, low, -LADDER_BACK], [shaft.x, high, -LADDER_BACK], [shaft.x + 48, high, -LADDER_BACK]], ladders.get(high - low) ?? ladders.set(high - low, ladderPicture(high - low)).get(high - low));
        }
        const shape = layout.rooms.map((room) => `${room.id}@${room.x}`).join();
        if (!faces.has(shape)) faces.set(shape, rockFace(layout, rock));
        stage.panel('face', [[0, 0, 0], [W, 0, 0], [0, H, 0], [W, H, 0]], faces.get(shape));
        canvas.hidden = false;
        look(scroll);
    }

    function look(scrollLeft) {
        scroll = scrollLeft;
        if (!stage || !size) return;
        stage.look(homeCamera({ scrollLeft, viewWidth: size.viewWidth, unit: size.unit, worldWidth: world }));
        stage.draw();
    }

    function leave() {
        stage?.dispose();
        stage = null;
        canvas.hidden = true;
    }
    canvas.addEventListener('webglcontextlost', leave);
    return { show, look, leave, get on() { return !!stage; } };
}
