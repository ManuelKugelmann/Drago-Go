// The worlds behind the caverns' openings. Lengths are the world's own units: a grown dragon is about 2 high,
// the floor is y = 0, the child looks along -z.
//
// picture: painted once with depth in it; it is thrown onto the floor, the back wall and the side walls from where
//   its painter "stood" (eye), so the camera can move through it. horizon: the height of the eye in the picture
//   (0 top .. 1 bottom), fov: how wide it sees, in degrees (a narrower eye makes a deeper world). sides: how the ground rises
//   to the right (and mirrored to the left), as points [out, up] from the edge of the flat path; wall: where the far end stands,
//   shade: the colour of what the painting leaves open, under a sky; over a cavern there is none, but the dark rock of the home.
//   deep: its name in public/art/deep/, where the painting has depth of its own; `sides` and `wall` are only used without it.
// frame: the opening the camera flies through. things: upright pictures that stand on the floor; close: only seen close up, they grow while the camera comes near.
// light: { full, asleep } by day and by night, for a world without such a sun. glows, forms: as in data/meetings.js: what shines near by, and how the light falls on the painted things.
// homes: where the dragons live in it, as many as have room, seen in the painting: [x, y of the feet, how tall a grown one is there], as shares of its width and height
//   (base/world/spots.js). flight: the camera outside, inside with all of the cavern in sight, and close up; front: where the dragon stops that comes to the child.

// what stands a step nearer to the child than the toes of the dragon close up, and covers them a little
const byFeet = (x, art, height) => ({ art, x, z: -3.68, height, close: true });

const FRONT = [-0.06, 0, -3.9];
const CLOSE = { eye: [0, 2.1, 1.2], target: [0, 1.35, -4], fov: 50 };
// Inside the camera stands where the painter stood and sees nearly all that was painted, but not its edges.
const LOOKS = 10, UNDER = 0;
const flight = ({ eye, fov, horizon }, outside = { eye: [0, 3.4, 14], target: [0, 3.3, -5], fov: 50 }) => ({
    outside, close: CLOSE, front: FRONT,
    inside: { eye, target: [eye[0], eye[1] - (0.5 + UNDER - horizon) * 2 * Math.tan((fov * Math.PI) / 360) * LOOKS, eye[2] - LOOKS], fov: fov - 5 },
});
// The cavern of one kind of dragons (KIN in data/base.js). HOLLOWS: the eye of a painting with hollows to lie in at both sides of the way.
const HOLLOWS = [0, 2.6, 4.4];
// where the feet are of one who stands on the flat floor and is seen so tall: a grown one is 2 high, the horizon is at the height of the eye
const onFloor = ({ eye, horizon }, x, tall) => [x, horizon + (eye[1] / 2) * tall, tall];
// on open ground: two in front, one between them farther back, two far off in the gaps
const ground = (picture) => [[0.215, 0.15], [0.775, 0.145], [0.49, 0.092], [0.335, 0.08], [0.66, 0.074]].map(([x, tall]) => onFloor(picture, x, tall));
const nests = (picture) => [[0.22, 0.715, 0.17], [0.785, 0.722, 0.17], onFloor(picture, 0.465, 0.11), [0.715, 0.566, 0.1], [0.32, 0.572, 0.1], onFloor(picture, 0.575, 0.075)];
const hollow = (art, deep, horizon) => ({ art, deep, eye: HOLLOWS, fov: 58, horizon, sides: [[12, 0], [18, 1], [24, 40]], wall: -34 });
const cave = ({ art, deep, horizon, ...own }) => ({
    light: { full: [1.03, 1.02, 1], asleep: [0.5, 0.58, 0.86] },
    picture: hollow(art, deep, horizon),
    frame: { art: 'base/arch', z: 4, width: 11.5, height: 9, y: -0.5 },
    flight: flight(hollow(art, deep, horizon)),
    homes: nests(hollow(art, deep, horizon)),
    ...own,
});

export const WORLDS = {
    'cave-fire': cave({
        art: 'cave-fire', deep: 'cave-fire', horizon: 0.461, light: { full: [1.1, 1.05, 1], asleep: [0.84, 0.7, 0.84] }, // the lava glows by itself
        glows: [{ at: [0, 1.6, -12], color: [1, 0.42, 0.1], strength: 1.2, reach: 7 }, { at: [-2.2, 0.6, -4.4], color: [1, 0.32, 0.08], strength: 0.6, reach: 2.4 }, { at: [2.3, 0.6, -4.4], color: [1, 0.32, 0.08], strength: 0.6, reach: 2.4 }],
        things: [byFeet(-0.52, 'encounter/rock-fire', 0.22), byFeet(0.12, 'encounter/rock-fire', 0.16)],
    }),
    'cave-ice': cave({
        art: 'cave-ice', deep: 'cave-ice', horizon: 0.503, forms: { deep: 0.8, sheen: 0.4, gloss: 9 },
        things: [byFeet(-0.52, 'adventure/snow-rock', 0.24), byFeet(0.12, 'adventure/snow-rock', 0.16)],
    }),
    'cave-water': cave({
        art: 'cave-water', deep: 'cave-water', horizon: 0.477,
        things: [byFeet(-0.52, 'encounter/grass', 0.3), byFeet(0.12, 'encounter/rock', 0.16)],
    }),
    'cave-desert': cave({
        art: 'cave-desert', deep: 'cave-desert', horizon: 0.509,
        things: [byFeet(-0.52, 'encounter/rock-sand', 0.16), byFeet(0.12, 'encounter/rock-sand', 0.2)],
    }),
    'cave-forest': cave({
        art: 'cave-forest', deep: 'cave-forest', horizon: 0.521,
        things: [byFeet(-0.52, 'encounter/grass', 0.34), byFeet(0.12, 'encounter/rock', 0.18)],
    }),
    'cave-mountain': cave({
        art: 'cave-mountain', deep: 'cave-mountain', horizon: 0.505,
        things: [byFeet(-0.52, 'encounter/rock', 0.18), byFeet(0.12, 'encounter/grass', 0.3)],
    }),
    nests: {
        picture: hollow('world-nests', 'nests', 0.51),
        // the magic sun: where it hangs, how large it is, its colour, and the light it gives when it is full and when it sleeps
        sun: { at: [-7.5, 21, -40], size: 7, colour: '#ffd873', full: [1.04, 1.02, 0.98], asleep: [0.62, 0.68, 0.9], sparks: 18 },
        frame: { art: 'base/arch', z: 4, width: 11.5, height: 9, y: -0.5 },
        things: [byFeet(-0.52, 'encounter/grass', 0.3), byFeet(0.12, 'encounter/rock', 0.18)],
        homes: nests(hollow('world-nests', 'nests', 0.51)),
        flight: flight(hollow('world-nests', 'nests', 0.51)),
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
            { art: 'encounter/berry-bush', x: 3.1, z: -8, height: 1.4 },
            { art: 'encounter/berry-bush', x: -3.6, z: -8.6, height: 1.4 },
            { art: 'encounter/flowers', x: -2.6, z: -3.4, height: 0.7 },
            byFeet(-0.52, 'encounter/rock', 0.2), byFeet(0.12, 'encounter/grass', 0.3),
        ],
        homes: ground({ eye: [0, 2.4, 6], horizon: 0.5 }),
        flight: flight({ eye: [0, 2.4, 6], fov: 58, horizon: 0.5 }),
    },
    // a sunny meadow to romp about
    play: {
        picture: { art: 'encounter-meadow', deep: 'meadow', eye: [0, 2.4, 6], fov: 58, horizon: 0.44, sides: [[12, 0], [18, 1], [24, 40]], wall: -34, shade: '#7f9a4a' },
        sun: { at: [0, 13, -33], size: 8, colour: '#ffd873', full: [1.04, 1.02, 0.98], asleep: [0.52, 0.58, 0.86], sparks: 10 },
        frame: { art: 'base/arch', z: 4, width: 11.5, height: 9, y: -0.5 },
        things: [
            { art: 'encounter/haystack', x: 3.9, z: -9.4, height: 2.1 },
            { art: 'sprites/tree-blossom', x: -3.9, z: -10.5, height: 4.8 },
            { art: 'encounter/bush', x: -3, z: -7, height: 1.4 },
            { art: 'garden/plant-3', x: -2.7, z: -3.4, height: 1 },
            { art: 'encounter/flowers', x: 2.7, z: -3.4, height: 0.7 },
            byFeet(-0.5, 'encounter/flowers', 0.32), byFeet(0.12, 'encounter/grass', 0.28),
        ],
        homes: ground({ eye: [0, 2.4, 6], horizon: 0.44 }),
        flight: flight({ eye: [0, 2.4, 6], fov: 58, horizon: 0.44 }),
    },
    // the library in the rock
    nook: {
        picture: { art: 'deep/library-behind', deep: 'library', eye: HOLLOWS, fov: 58, horizon: 0.6, sides: [[12, 0], [18, 1], [24, 40]], wall: -34 },
        light: { full: [1.1, 1.05, 1], asleep: [0.8, 0.76, 0.86] },
        frame: { art: 'base/arch', z: 1.6, width: 8, height: 6.2, y: -0.5 },
        things: [],
        homes: [[0.36, 0.17], [0.6, 0.115]].map(([x, tall]) => onFloor(hollow('', '', 0.6), x, tall)), // no more than two have room between the shelves
        flight: flight(hollow('', '', 0.6), { eye: [0, 2.7, 7], target: [0, 2.6, -5], fov: 50 }),
    },
};
