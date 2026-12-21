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

const LANTERN_BACK = 50; // the lanterns hang inside the caverns
const LADDER_BACK = 30; // the ladders stand a little inside the rock
const DEPTH = 150; // how far back a cavern goes, in scene units
const WALL_IN_PICTURE = 0.8; // the cavern picture: its upper part is the back wall, the rest the floor
const TILE = 230; // the rock picture repeats every so many units, mirrored
const FACE_MAX_PX = 2048, MAX_RATIO = 2;
const OVERSCAN = 0.35; // the picture is this share of the view wider on each side, for the way a swipe goes before the next drawing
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

/** The climbing rope that hangs down the rock's left side. -> canvas, 40 units wide and 290 high */
function ropePicture() {
    const canvas = document.createElement('canvas'), scale = 3;
    canvas.width = 40 * scale;
    canvas.height = 290 * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#b98a4a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.setLineDash([2, 9]);
    ctx.stroke(new Path2D('M10 4 q26 60 6 150 q-14 60 8 130'));
    return canvas;
}

/** A cavern's lantern on its cord, shining in `colour`. -> canvas, 22 units wide and 50 high */
function lanternPicture(colour) {
    const canvas = document.createElement('canvas'), scale = 4;
    canvas.width = 22 * scale;
    canvas.height = 50 * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 26);
    ctx.stroke();
    ctx.fillStyle = colour;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(2, 26, 18, 22.5, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6e4726';
    ctx.fillRect(0, 22, 22, 6);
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
    // tufts of grass along the top, and the seam of the rock under the upper caverns, as the drawn rock has them
    ctx.strokeStyle = '#5c9a4a';
    ctx.lineCap = 'round';
    for (let x = 26; x < W - 20; x += 46) ctx.stroke(new Path2D(`M${x} 64 l5 -14 l4 14 l6 -10 l3 10`));
    ctx.strokeStyle = 'rgb(109 83 67 / 0.6)';
    ctx.lineWidth = 5;
    ctx.stroke(new Path2D(`M30 ${SCENE.upperFloor + 28} Q${W / 2} ${SCENE.upperFloor + 44} ${W - 30} ${SCENE.upperFloor + 26}`));
    ctx.strokeStyle = '#3a2418';
    const hollows = layout.rooms.map(hollowOf), holes = [...hollows, ...rockOpenings(layout)];
    const box = (hole) => { ctx.beginPath(); ctx.roundRect(hole.x, hole.y, hole.width, hole.height, hole.round); };
    ctx.globalCompositeOperation = 'destination-out';
    for (const hole of holes) { box(hole); ctx.fill(); }
    // a dark rim round every cavern, only where rock is left: the thickness of the rock
    ctx.globalCompositeOperation = 'source-atop';
    ctx.lineWidth = 5;
    for (const hole of hollows) { box(hole); ctx.stroke(); }
    return canvas;
}

/**
 * canvas: lies in the scrolling world, behind its things; it is a little wider than the view and is moved to where
 * the page has been panned to with every drawing, so it scrolls with the dragons in between. -> null where the stage cannot be built, else
 *   show(layout, { unit, viewWidth, viewHeight, lights })   builds the scene for a layout (again after every change);
 *                                                    lights: { [roomId]: lantern colour } where the child chose one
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
    const faces = new Map(), ladders = new Map(), lanterns = new Map();
    let rope; // painted once per shape: the home is laid out again after every tap

    async function show(layout, { unit, viewWidth, viewHeight, lights = {} }) {
        const turn = ++built;
        const [rock, cavern, closed] = await pictures;
        if (!stage || turn !== built) return;
        const W = layout.width, ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
        const overscan = Math.round(viewWidth * OVERSCAN);
        const { width } = homeCamera({ scrollLeft: 0, viewWidth, unit, worldWidth: W, overscan });
        canvas.style.width = `${width}px`;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(viewHeight * ratio);
        size = { unit, viewWidth, overscan };
        world = W;
        // what shows through passages and shafts: the dark inside of the rock, kept small enough to hide behind the face
        stage.panel('inside', [[30, 12, -DEPTH - 1], [W - 30, 12, -DEPTH - 1], [30, H - 60, -DEPTH - 1], [W - 30, H - 60, -DEPTH - 1]], dark);
        for (const room of layout.rooms) {
            // the cave mouth is open to the left: its box begins at the rock's edge and has no wall there
            const open = room.id === 'mouth', hollow = hollowOf(room), x0 = open ? 0 : hollow.x, x1 = hollow.x + hollow.width, low = H - room.floor, high = low + SCENE.roomHeight;
            const picture = (room.closed ? closed : cavern) ?? shade;
            stage.panel(`${room.id}/wall`, [[x0, low, -DEPTH], [x1, low, -DEPTH], [x0, high, -DEPTH], [x1, high, -DEPTH]], picture, [0, 0, 1, WALL_IN_PICTURE]);
            stage.panel(`${room.id}/floor`, [[x0, low, 0], [x1, low, 0], [x0, low, -DEPTH], [x1, low, -DEPTH]], picture, [0, WALL_IN_PICTURE, 1, 1]);
            stage.panel(`${room.id}/roof`, [[x0, high, -DEPTH], [x1, high, -DEPTH], [x0, high, 0], [x1, high, 0]], dark);
            if (!open) stage.panel(`${room.id}/left`, [[x0, low, 0], [x0, low, -DEPTH], [x0, high, 0], [x0, high, -DEPTH]], shade);
            stage.panel(`${room.id}/right`, [[x1, low, -DEPTH], [x1, low, 0], [x1, high, -DEPTH], [x1, high, 0]], shade);
            if (room.closed) continue; // nobody has hung a lantern in there yet
            const colour = lights[room.id] ?? '#ffd66b', middle = room.x + room.width / 2;
            if (!lanterns.has(colour)) lanterns.set(colour, lanternPicture(colour));
            stage.panel(`${room.id}/lantern`, [[middle - 11, high - 50, -LANTERN_BACK], [middle + 11, high - 50, -LANTERN_BACK], [middle - 11, high, -LANTERN_BACK], [middle + 11, high, -LANTERN_BACK]], lanterns.get(colour));
        }
        for (const [index, shaft] of rockOpenings(layout).filter((one) => one.ladder).entries()) {
            const low = H - shaft.y - shaft.height, high = H - shaft.y;
            stage.panel(`ladder${index}`, [[shaft.x, low, -LADDER_BACK], [shaft.x + 48, low, -LADDER_BACK], [shaft.x, high, -LADDER_BACK], [shaft.x + 48, high, -LADDER_BACK]], ladders.get(high - low) ?? ladders.set(high - low, ladderPicture(high - low)).get(high - low));
        }
        const shape = layout.rooms.map((room) => `${room.id}@${room.x}`).join();
        if (!faces.has(shape)) faces.set(shape, rockFace(layout, rock));
        const ropeTop = H - SCENE.upperFloor;
        stage.panel('rope', [[-20, ropeTop - 290, 0], [20, ropeTop - 290, 0], [-20, ropeTop, 0], [20, ropeTop, 0]], rope ??= ropePicture());
        stage.panel('face', [[0, 0, 0], [W, 0, 0], [0, H, 0], [W, H, 0]], faces.get(shape));
        canvas.hidden = false;
        look(scroll);
    }

    function look(scrollLeft) {
        scroll = scrollLeft;
        if (!stage || !size) return;
        const view = homeCamera({ scrollLeft, viewWidth: size.viewWidth, unit: size.unit, worldWidth: world, overscan: size.overscan });
        // the world itself is centred in a wider view, so the picture's place is counted from the world's edge
        canvas.style.left = `${view.left}px`;
        stage.look(view);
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
