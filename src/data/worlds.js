// The worlds behind the caverns' openings. Lengths are the world's own units: a grown dragon is about 2 high,
// the floor is y = 0, the child looks along -z.
//
// picture: painted once with depth in it; it is thrown onto the floor, the back wall and the side walls from where
//   its painter "stood" (eye), so the camera can move through it. horizon: the height of the eye in the picture
//   (0 top .. 1 bottom), fov: how wide it sees, in degrees (a narrower eye makes a deeper world). sides: how the ground rises
//   to the right (and mirrored to the left), as points [out, up] from the edge of the flat path; wall: where the far end stands,
//   shade: the colour of what the painting leaves open.
//   deep: its name in public/art/deep/, where the painting has depth of its own; `sides` and `wall` are only used without it.
// room: instead of `picture`, a painting without a way into the depth: it stands upright as the back wall (wall: its z,
//   height: how high it is there) and goes on as its own mirror image at both sides. floor: { art, shade }, a picture
//   laid out on the floor, darkened to that colour.
// frame: the opening the camera flies through. things: upright pictures; hang: from the top instead of the floor.
// others: where the dragons lie that live here, too. flight: the camera outside and close up, and where the dragon
//   gets up and where it stops.
// what stands a step nearer to the child than the toes of the dragon close up, and covers them a little
const byFeet = (x, art, height) => ({ art, x, z: -3.68, height });

export const WORLDS = {
    nests: {
        picture: { art: 'world-nests', deep: 'nests', eye: [0, 2.6, 6], fov: 58, horizon: 0.575, sides: [[1.6, 0], [2.2, 1.1], [6, 2.4], [9, 40]], wall: -45, shade: '#263a30' },
        // the magic sun: where it hangs, how large it is, its colour, and the light it gives when it is full and when it sleeps
        sun: { at: [0, 17, -40], size: 9, colour: '#ffd873', full: [1.22, 1.14, 1], asleep: [0.6, 0.68, 0.9], sparks: 18 },
        frame: { art: 'base/arch', z: 4, width: 11.5, height: 9, y: -0.5 },
        things: [
            { art: 'base/hang-5', x: 2.7, z: -6, height: 4.4, hang: 9.4 },
            { art: 'base/hang-1', x: -1.7, z: -2.5, height: 3, hang: 6.4 },
            { art: 'garden/plant-4', x: 1.9, z: -4.2, height: 1.1 },
            { art: 'garden/plant-3', x: -1.8, z: -2.6, height: 1 },
            byFeet(-0.52, 'encounter/grass', 0.34), byFeet(0.12, 'encounter/rock', 0.18),
        ],
        others: [[-2.95, 1.35, -5.9], [2.95, 1.35, -5.9]],
        flight: {
            outside: { eye: [0, 3.4, 14], target: [0, 3.3, -5] },
            close: { eye: [0, 2.1, 1.2], target: [0, 1.35, -4] },
            nest: [1.4, 0, -14],
            front: [-0.06, 0, -3.9],
        },
    },
    // a hill in the evening sun where the fruit trees grow
    pantry: {
        picture: { art: 'start-dusk', deep: 'start-dusk', eye: [0, 2.4, 6], fov: 58, horizon: 0.5, sides: [[12, 0], [18, 1], [24, 40]], wall: -40, shade: '#4c5a3c' },
        sun: { at: [2.4, 4.4, -39], size: 8, colour: '#ffb35c', full: [1.02, 1.04, 1.04], asleep: [0.58, 0.63, 0.9], sparks: 14 },
        frame: { art: 'base/arch', z: 4, width: 11.5, height: 9, y: -0.5 },
        things: [
            { art: 'sprites/tree-apple', x: -3.4, z: -9.5, height: 4.6 },
            { art: 'sprites/tree-apple', x: 3.7, z: -12, height: 4.8 },
            { art: 'sprites/tree-blossom', x: -5.4, z: -17, height: 5 },
            { art: 'encounter/berry-bush', x: 1.95, z: -5.6, height: 1.3 },
            { art: 'encounter/berry-bush', x: -2.1, z: -7, height: 1.2 },
            { art: 'encounter/flowers', x: -1.7, z: -3, height: 0.7 },
            byFeet(-0.52, 'encounter/rock', 0.2), byFeet(0.12, 'encounter/grass', 0.3),
        ],
        others: [[-2.6, 0, -8.4], [2.7, 0, -8.8]],
        flight: {
            outside: { eye: [0, 3.4, 14], target: [0, 3.3, -5] },
            close: { eye: [0, 2.1, 1.2], target: [0, 1.35, -4] },
            nest: [0.9, 0, -15],
            front: [-0.06, 0, -3.9],
        },
    },
    // a sunny meadow to romp about
    play: {
        picture: { art: 'encounter-meadow', deep: 'meadow', eye: [0, 2.4, 6], fov: 58, horizon: 0.44, sides: [[12, 0], [18, 1], [24, 40]], wall: -34, shade: '#7f9a4a' },
        sun: { at: [0, 13, -33], size: 8, colour: '#ffd873', full: [1.04, 1.02, 0.98], asleep: [0.52, 0.58, 0.86], sparks: 10 },
        frame: { art: 'base/arch', z: 4, width: 11.5, height: 9, y: -0.5 },
        things: [
            { art: 'encounter/haystack', x: 2.5, z: -7.2, height: 1.9 },
            { art: 'sprites/tree-blossom', x: -3.9, z: -10.5, height: 4.8 },
            { art: 'encounter/bush', x: -3, z: -7, height: 1.4 },
            { art: 'garden/plant-3', x: -1.75, z: -2.8, height: 1 },
            { art: 'encounter/flowers', x: 1.7, z: -3, height: 0.7 },
            byFeet(-0.5, 'encounter/flowers', 0.32), byFeet(0.12, 'encounter/grass', 0.28),
        ],
        others: [[-2.5, 0, -8.8], [2.9, 0, -9.6]],
        flight: {
            outside: { eye: [0, 3.4, 14], target: [0, 3.3, -5] },
            close: { eye: [0, 2.1, 1.2], target: [0, 1.35, -4] },
            nest: [-0.6, 0, -14],
            front: [-0.06, 0, -3.9],
        },
    },
    // the library in the rock
    nook: {
        room: { art: 'book', wall: -10, height: 11.5, floor: { art: 'base-rock', shade: '#c79a76' }, shade: '#2a1c18' },
        sun: { at: [-2.55, 4.9, -9.8], size: 2.1, colour: '#ffc46b', full: [1.12, 1.06, 1], asleep: [0.8, 0.76, 0.86], sparks: 8 },
        frame: { art: 'base/arch', z: 2, width: 9.5, height: 7.6, y: -0.5 },
        things: [],
        others: [[-2.4, 0, -7.8], [2.6, 0, -8]],
        flight: {
            outside: { eye: [0, 3.2, 8], target: [0, 3.1, -5] },
            close: { eye: [0, 2.1, 1.2], target: [0, 1.5, -4] },
            nest: [1.3, 0, -8.6],
            front: [-0.06, 0, -3.9],
        },
    },
};
