// The worlds behind the caverns' openings. Lengths are the world's own units: a grown dragon is about 2 high,
// the floor is y = 0, the child looks along -z.
//
// picture: painted once with depth in it; it is thrown onto the floor, the back wall and the side walls from where
//   its painter "stood" (eye), so the camera can move through it. horizon: the height of the eye in the picture
//   (0 top .. 1 bottom), fov: how wide it sees, in degrees (a narrower eye makes a deeper world). sides: how the ground rises
//   to the right (and mirrored to the left), as points [out, up] from the edge of the flat path; wall: where the far end stands,
//   deep: its name in public/art/deep/, where the painting has depth of its own and goes on to both sides (<deep>-wide): the child moves the view over it (base/world/looking.js); wide: how wide all of that is, width / height, where it has wings (scripts/shape-wings.py), as far as both reach; `sides` and `wall` are only used without it.
// sideLamps: { left, right } what shines on the things that stand aside.
// ends: so much of the wide painting's width is not shown at either side, where nothing was painted that is worth seeing.
// things: upright pictures that stand on the floor, or hang so high over it (y: their lower end); light: their own instead of that of the hour; close: only seen close up, they grow while the camera comes near.
// light: { day, dusk, night } where it has another one than the hour outside (data/light.js): a fire of its own, sand, snow, and what shines inside the earth when it gets dark outside; there: { dusk } for the dragons and the
//   things in it, as in data/meetings.js. glows, forms: as there, too: what shines near by, and how the light falls on the painted things. A fire is a list and shines at every hour; { dusk, night } comes up with the dark, steadily.
// air: the colour of the mist at the far end of its painting, by day; far things melt into it, and it takes the light of the hour like they do. Without it they sink into the dark.
// stands: where the things of its room (ROOMS in data/base.js) have their places: the foot of each, as shares of the painting; they are as large as data/sizes.js says and as far away as what is
//   painted there. hangs: it hangs before what is painted there, and throws no shadow on a floor; 'flat': it lies against that, with its shade close behind it;
//   ledge: it stands on a step behind the dragons; aside: on a phone it is found by looking round, x may be left of 0 or right of 1; keeps: it is painted dark there, so much of the light reaches it. Without a place a thing lies in the row before the child.
// walks: a dragon walks where the child taps the floor (base/world/stroll.js).
// homes: where the dragons live in it, as many as have room, seen in the painting, as shares of its width and height (base/world/room.js):
//   { x, tall } stands on the flat floor where a grown dragon is seen so tall; { x, lip, half } lies in a nest: the middle of its opening, its front edge, half its width. flight: the camera inside with all of the cavern in sight, and close up (how it comes in: framing.js); front: where the dragon stops that comes to the child.

import { DUSK_THINGS, NIGHTS } from './light.js';

// what stands a step nearer to the child than the toes of the dragon close up, and covers them a little
const byFeet = (x, art, height) => ({ art, x, z: -3.68, height, close: true });
// what grows there at every time, at the edges of the ground: every cavern has plants of its own (scripts/cave-plants.py)
const grows = (art, x, z, height) => ({ art, x, z, height });
// what hangs down from the rock: its upper end is out of sight, above the edge of the painting
const hangs = (art, x, z, height) => ({ art, x, y: HOLLOWS[1] + (HOLLOWS[2] - z) * ABOVE - height, z, height });
// a lantern that was set down: it is seen in its own light, at every hour
const lantern = (x, z, height) => ({ art: 'things/lantern', x, z, height, light: [1, 0.97, 0.92] });

const FRONT = [-0.06, 0, -3.9];
const CLOSE = { eye: [0, 2.1, 1.2], target: [0, 1.35, -4], fov: 50 };
// Inside the camera stands where the painter stood and sees nearly all that was painted, but not its edges.
const LOOKS = 10;
const flight = ({ eye, fov, horizon }) => ({
    close: CLOSE, front: FRONT,
    inside: { eye, target: [eye[0], eye[1] - (0.5 - horizon) * 2 * Math.tan((fov * Math.PI) / 360) * LOOKS, eye[2] - LOOKS], fov: fov - 5 },
});
// The cavern of one kind of dragons (KIN in data/base.js). HOLLOWS: the eye of a painting with hollows to lie in at both sides of the way.
const HOLLOWS = [0, 2.6, 4.4], ABOVE = 0.58; // and how steeply it looks up to the painting's upper edge
// two nests in front, two far off, and two dragons on the way between them; nests: [x, lip, half] of the front left, front right, far right and far left one; way: x of the nearer and of the farther one on it
const homesBy = (nests, [near, far] = [0.465, 0.56]) => {
    const [left, right, farRight, farLeft] = nests.map(([x, lip, half]) => ({ x, lip, half }));
    return [left, right, { x: near, tall: 0.11 }, farRight, farLeft, { x: far, tall: 0.075 }];
};
const lamp = (at, color, strength, reach) => ({ at, color, strength, reach });
// the colours of what shines by itself inside the earth, and of the last sun and the moon that fall in from above
const POOL = [0.3, 0.85, 0.82], MUSHROOM = [0.34, 0.92, 0.76], CRYSTAL = [0.68, 0.56, 1], ICE = [0.42, 0.66, 0.92], SUNK = [1, 0.62, 0.36], ROSE = [1, 0.58, 0.56], MOON = [0.55, 0.67, 1], LANTERN = [1, 0.7, 0.38], STORE = [1, 0.82, 0.6];
// what is to be tapped there by night: still brighter than the rock, but not as if the sun shone on it
const DEEP_NIGHT = { things: [0.6, 0.68, 0.84, 0.12] };
// the evening at the pool, in both rooms that have this painting
const POOLSIDE = { dusk: [0.72, 0.82, 0.86, 0.24], there: { dusk: DUSK_THINGS.cool, night: DEEP_NIGHT } }, POOL_LAMPS = { dusk: [lamp([2, 5, -25], POOL, 0.5, 7), lamp([-6, 11, -26], SUNK, 0.7, 12)], night: [lamp([0.6, 7, -20], POOL, 0.45, 6)] };
const hollow = (art, deep, horizon) => ({ art, deep, eye: HOLLOWS, fov: 58, horizon, sides: [[12, 0], [18, 1], [24, 40]], wall: -34 });
const cave = ({ art, deep, horizon, nests, way, ...own }) => ({
    picture: hollow(art, deep, horizon),
    flight: flight(hollow(art, deep, horizon)),
    homes: homesBy(nests, way),
    ...own,
});

export const WORLDS = {
    'cave-fire': cave({
        art: 'cave-fire', deep: 'cave-fire', horizon: 0.461, light: { day: [1.1, 1.05, 1], dusk: [1, 0.93, 0.94], night: NIGHTS.lava },
        nests: [[0.236, 0.714, 0.106], [0.8, 0.722, 0.1], [0.705, 0.563, 0.056], [0.268, 0.567, 0.064]],
        stands: { 'toy-ember': { x: 1.3, y: 0.78, size: 'toy', ledge: true, aside: true }, 'nature-light': { x: -0.35, y: 0.685, size: 'toy', ledge: true, aside: true } }, sideLamps: { left: lamp([-3, 1.7, -1], [1, 0.45, 0.14], 1, 4), right: lamp([3.2, 1, -1.5], [1, 0.45, 0.14], 1, 5) },
        glows: [{ at: [0, 1.6, -12], color: [1, 0.42, 0.1], strength: 1.2, reach: 7 }, { at: [-2.2, 0.6, -4.4], color: [1, 0.32, 0.08], strength: 0.6, reach: 2.4 }, { at: [2.3, 0.6, -4.4], color: [1, 0.32, 0.08], strength: 0.6, reach: 2.4 }],
        things: [byFeet(-0.52, 'encounter/rock-fire', 0.22), byFeet(0.12, 'encounter/rock-fire-2', 0.13)],
    }),
    'cave-ice': cave({
        art: 'cave-ice', deep: 'cave-ice', horizon: 0.503, air: [0.74, 0.83, 0.88], light: { dusk: [0.84, 0.84, 0.92, 0.36], night: NIGHTS.white, there: { dusk: DUSK_THINGS.ice } },
        glows: { dusk: [lamp([1, 3, -18], ICE, 0.3, 8), lamp([-4, 9, -26], ROSE, 0.6, 11)], night: [lamp([0, 6, -22], ICE, 0.8, 9)] },
        forms: { deep: 0.8, sheen: 0.4, gloss: 9 },
        nests: [[0.233, 0.702, 0.098], [0.803, 0.717, 0.098], [0.713, 0.581, 0.056], [0.327, 0.58, 0.052]],
        stands: { 'toy-double': { x: 1.15, y: 0.84, size: 'toy', ledge: true, aside: true }, 'nature-weather': { x: -0.12, y: 0.8, size: 'toy', ledge: true, aside: true } },
        things: [
            byFeet(-0.52, 'adventure/snow-rock', 0.24), byFeet(0.12, 'adventure/snow-rock-2', 0.13),
            grows('plants/frost-grass', -1.7, -12.5, 0.6), grows('adventure/snow-bush-empty-2', 1.6, -13, 0.85), grows('plants/frost-grass', 1.3, -2.6, 0.42),
        ],
    }),
    'cave-water': cave({
        art: 'cave-water', deep: 'cave-water', horizon: 0.477, air: [0.76, 0.77, 0.65], light: POOLSIDE,
        glows: POOL_LAMPS,
        nests: [[0.235, 0.71, 0.1], [0.802, 0.724, 0.098], [0.717, 0.564, 0.046], [0.325, 0.569, 0.046]],
        stands: { 'toy-pairs': { x: 1.55, y: 0.802, size: 'toy', ledge: true, aside: true }, 'nature-pond': { x: -0.2, y: 0.8, size: 'toys', ledge: true, aside: true } }, sideLamps: { left: lamp([-2, 1.7, 0], POOL, 0.5, 5), right: lamp([2.4, 1.6, 0.2], POOL, 0.5, 5) },
        things: [
            byFeet(-0.52, 'plants/iris', 0.38), byFeet(0.12, 'encounter/rock', 0.16),
            grows('encounter/reeds', -1.25, -17.5, 1.25), grows('plants/iris', 1.55, -13, 0.95), grows('encounter/reeds-2', -1.3, -2.6, 0.75),
        ],
    }),
    'cave-desert': cave({
        art: 'cave-desert', deep: 'cave-desert', horizon: 0.509, air: [0.82, 0.73, 0.6], light: { dusk: [0.87, 0.78, 0.76, 0.36], night: [0.44, 0.45, 0.6, 0.55], there: { night: DEEP_NIGHT } },
        glows: { dusk: [lamp([2, 8, -20], SUNK, 0.5, 11), lamp([2.8, 1, -26], POOL, 0.35, 6)], night: [lamp([2, 8, -20], MOON, 0.5, 11)] },
        nests: [[0.215, 0.711, 0.11], [0.786, 0.728, 0.103], [0.835, 0.561, 0.047], [0.443, 0.567, 0.048]], way: [0.55, 0.679], // it winds (scripts/bend-canyon.py)
        stands: { 'toy-dig': { x: 1.2, y: 0.8, size: 'toy', aside: true }, 'nature-seeds': { x: -0.18, y: 0.79, size: 'toys', aside: true } }, sideLamps: { right: lamp([4.4, 0.9, -3.4], LANTERN, 0.9, 6) }, ends: 0.05,
        things: [
            byFeet(-0.52, 'encounter/rock-sand-2', 0.13), byFeet(0.12, 'encounter/rock-sand', 0.2),
            grows('plants/dry-shrub', -1.6, -12, 0.95), grows('adventure/desert-bush-empty-2', 2.75, -10.5, 0.8), grows('plants/dry-shrub-2', -1.35, -2.6, 0.55), lantern(4.45, -3.95, 0.6),
        ],
    }),
    'cave-forest': cave({
        art: 'cave-forest', deep: 'cave-forest', horizon: 0.521, air: [0.75, 0.72, 0.57], light: { dusk: [0.7, 0.77, 0.76, 0.24], there: { dusk: DUSK_THINGS.cool, night: DEEP_NIGHT } },
        glows: {
            dusk: [lamp([3.4, 4.2, -10], MUSHROOM, 0.95, 4), lamp([-4, 3.6, -11.5], MUSHROOM, 0.85, 4), lamp([-6, 12, -28], SUNK, 0.8, 11)],
            night: [lamp([3.4, 4.2, -10], MUSHROOM, 0.95, 4.5), lamp([-4, 3.6, -11.5], MUSHROOM, 0.85, 4.5)],
        },
        nests: [[0.233, 0.71, 0.097], [0.803, 0.726, 0.097], [0.708, 0.566, 0.045], [0.332, 0.578, 0.048]],
        stands: { 'toy-maze': { x: 1.25, y: 0.8, size: 'toy', ledge: true, aside: true }, 'nature-soil': { x: -0.35, y: 0.675, size: 'toy', ledge: true, aside: true } }, sideLamps: { left: lamp([-2, 2.5, 0.3], MUSHROOM, 0.7, 4), right: lamp([2.6, 1.9, 0.2], MUSHROOM, 0.7, 4) },
        things: [
            byFeet(-0.52, 'plants/fern', 0.32), byFeet(0.12, 'encounter/rock', 0.18),
            grows('plants/fern-2', -1.75, -12, 0.75), grows('adventure/berry-bush-empty-2', 1.8, -13, 0.8), grows('plants/fern', 1.3, -2.6, 0.55),
        ],
    }),
    'cave-mountain': cave({
        art: 'cave-mountain', deep: 'cave-mountain', horizon: 0.505, air: [0.83, 0.79, 0.72], light: { dusk: [0.84, 0.8, 0.86, 0.34], night: [0.4, 0.41, 0.6, 0.3], there: { dusk: DUSK_THINGS.snow } },
        glows: {
            dusk: [lamp([4, 3.4, -8], CRYSTAL, 0.5, 4.5), lamp([-4.6, 4, -11], CRYSTAL, 0.45, 4.5), lamp([-5, 11, -26], SUNK, 0.7, 12)],
            night: [lamp([4, 3.4, -8], CRYSTAL, 0.9, 5), lamp([-4.6, 4, -11], CRYSTAL, 0.8, 5)],
        },
        nests: [[0.228, 0.712, 0.11], [0.802, 0.73, 0.101], [0.712, 0.56, 0.048], [0.326, 0.569, 0.048]],
        stands: { 'toy-treasure': { x: 1.25, y: 0.77, size: 'toy', ledge: true, aside: true }, 'nature-stones': { x: -0.35, y: 0.7, size: 'toy', ledge: true, aside: true } }, sideLamps: { left: lamp([-2.4, 2.4, 0], CRYSTAL, 0.8, 4), right: lamp([2.6, 1.7, -0.9], CRYSTAL, 0.8, 5) },
        things: [
            byFeet(-0.52, 'encounter/rock', 0.18), byFeet(0.12, 'plants/heather-2', 0.24),
            grows('plants/dwarf-pine', -1.75, -12, 0.85), grows('plants/heather', 1.9, -10, 0.55), grows('plants/dwarf-pine', 1.35, -2.6, 0.55),
        ],
    }),
    nests: {
        picture: hollow('world-nests', 'nests', 0.51),
        air: [0.77, 0.72, 0.56],
        // the magic sun: where it hangs, how large it is, its colour, and the one it has at dusk
        sun: { at: [-7.5, 21, -40], size: 7, colour: '#ffd873', dusk: '#ff9d52', sparks: 18 },
        light: { dusk: [0.9, 0.81, 0.8, 0.16], there: { night: DEEP_NIGHT } },
        glows: { dusk: [lamp([-6, 11, -26], SUNK, 0.6, 12)], night: [lamp([-6, 11, -26], SUNK, 0.45, 11)] },
        things: [
            byFeet(-0.52, 'plants/anemones', 0.24), byFeet(0.12, 'encounter/rock', 0.18),
            grows('plants/fern', -1.75, -12.5, 0.7), grows('plants/anemones', 1.45, -13, 0.5), grows('plants/anemones', -1.3, -2.6, 0.36),
        ],
        homes: homesBy([[0.224, 0.702, 0.094], [0.8, 0.717, 0.1], [0.702, 0.561, 0.053], [0.33, 0.564, 0.051]]),
        stands: { tunnel: { x: 0.535, y: 0.56, size: 'gate', behind: true }, 'toy-story': { x: 1.43, y: 0.775, size: 'toy', ledge: true, aside: true }, 'nature-eggs': { x: -0.2, y: 0.84, size: 'toy', ledge: true, aside: true, keeps: 0.8 } }, sideLamps: { left: lamp([-1.4, 1.9, 1.2], LANTERN, 0.6, 4), right: lamp([2.2, 2.2, 1], LANTERN, 0.6, 4) },
        flight: flight(hollow('world-nests', 'nests', 0.51)),
    },
    // the kitchen: an oven at the far end, stores on both sides
    pantry: {
        picture: { ...hollow('cave-pantry', 'cave-pantry', 0.53), wide: 3358 / 1344 }, walks: true,
        light: { day: [1.05, 1.02, 1], dusk: [0.94, 0.9, 0.93], night: [0.85, 0.8, 0.87] }, // the fire goes on in the night
        glows: [{ at: [0, 1.5, -10], color: [1, 0.55, 0.2], strength: 1, reach: 8 }, lamp([4, 0.9, -4.4], STORE, 0.7, 7), lamp([-3.8, 0.9, -3.9], STORE, 0.8, 7)], // and a lantern in the stores to either side
        things: [lantern(4, -4.7, 0.6), lantern(-3.8, -4.2, 0.6)],
        homes: [{ x: 0.263, tall: 0.147 }, { x: 0.739, tall: 0.155 }, { x: 0.409, tall: 0.123 }, { x: 0.593, tall: 0.113 }],
        stands: { basket: { x: 0.28, y: 0.86 }, pot: { x: 0.64, y: 0.875, size: 'potHearth' }, well: { x: 0.9, y: 0.81, aside: true }, 'toy-slice': { x: -0.39, y: 0.665, size: 'toy', ledge: true, aside: true }, 'toy-compare': { x: -1.074, y: 0.598, size: 'toy', ledge: true, aside: true }, 'toy-tidy': { x: 2.32, y: 0.875, keeps: 0.82, size: 'toys', aside: true }, list: { x: 0.792, y: 0.43, hangs: 'flat' }, crystals: { x: 0.5, y: 0.636, ledge: true }, emberlamp: { x: 0.37, y: 0.295, hangs: true } },
        flight: flight(hollow('', '', 0.53)),
    },
    // moss to romp about on, under a crystal that shines like a sun
    play: {
        picture: hollow('cave-play', 'cave-play', 0.51),
        light: { night: [0.44, 0.54, 0.72, 0.25] },
        glows: [{ at: [0, 5.6, -8], color: [1, 0.8, 0.4], strength: 0.8, reach: 10 }],
        things: [byFeet(-0.5, 'encounter/flowers', 0.32), byFeet(0.12, 'encounter/grass', 0.28)],
        homes: [{ x: 0.397, tall: 0.105 }, { x: 0.68, tall: 0.105 }, { x: 0.484, tall: 0.065 }, { x: 0.571, tall: 0.054 }], // no more than four have grass under their feet and are seen
        stands: { chest: { x: 0.35, y: 0.83, size: 'toys' }, lantern: { x: 0.655, y: 0.79, size: 'toy' }, 'toy-ride': { x: 1.5, y: 0.765, size: 'toys', ledge: true, aside: true }, 'nature-bees': { x: -0.36, y: 0.61, size: 'toys', ledge: true, aside: true } }, sideLamps: { left: lamp([-2.2, 2, -0.6], LANTERN, 0.5, 5), right: lamp([2.8, 2.2, 0.6], LANTERN, 0.6, 5) },
        flight: flight(hollow('', '', 0.51)),
    },
    // the way down to the sea, as long as it is blocked: nobody lives here; seen: places that are to be in sight, as homes
    sea: {
        picture: hollow('cave-water', 'cave-water', 0.477),
        light: { day: [0.92, 0.96, 1.02], ...POOLSIDE },
        glows: POOL_LAMPS,
        things: [],
        homes: [],
        seen: [{ x: 0.26, tall: 0.12 }, { x: 0.74, tall: 0.12 }],
        flight: flight(hollow('', '', 0.477)),
    },
    // the library in the rock: a hearth at its far end, cushions, a rug, a ladder
    nook: {
        picture: { art: 'deep/library-behind', deep: 'library', eye: HOLLOWS, fov: 58, horizon: 0.6, sides: [[12, 0], [18, 1], [24, 40]], wall: -34, wide: 3152 / 1344 }, walks: true,
        light: { day: [1.1, 1.05, 1], dusk: [0.96, 0.9, 0.9], night: [0.84, 0.78, 0.8], there: { night: { things: [0.94, 0.85, 0.8] } } }, // the fire goes on in the night
        glows: [{ at: [0, 1.1, -9], color: [1, 0.55, 0.2], strength: 0.8, reach: 7 }, lamp([-1.6, 3.2, -4.5], LANTERN, 0.5, 6), lamp([-5.1, 2.3, -4.6], LANTERN, 0.6, 5)], // the hearth, and the painted lamps on the shelf and in the niche
        things: [],
        homes: [{ x: 0.32, tall: 0.14 }, { x: 0.67, tall: 0.14 }],
        stands: { lectern: { x: 0.5, y: 0.935 }, slate: { x: 0.745, y: 0.85, size: 'easel' },
            'toy-story': { x: -0.34, y: 0.778, size: 'toy', ledge: true, aside: true }, 'toy-hike': { x: 1.645, y: 0.69, size: 'slate', hangs: 'flat', aside: true },
            'toy-sudoku': { x: -1.262, y: 0.797, size: 'slate', ledge: true, aside: true }, 'toy-trio': { x: 2.1, y: 0.968, size: 'toy', aside: true } },
        flight: flight(hollow('', '', 0.6)),
    },
};

// The ways a dragon leads the child to (`shown` in DISCOVERIES, data/base.js), as long as they are blocked: like the one to the sea each is a cavern with nothing and nobody in it, in the painting of another one.
const blocked = ({ picture, light, air, flight }) => ({ picture, light, air, flight, things: [], homes: [], seen: WORLDS.sea.seen });
Object.assign(WORLDS, { garden: blocked(WORLDS['cave-forest']), station: blocked(WORLDS['cave-mountain']), world: blocked(WORLDS.nests) });

// The further caverns of the nests (`inside` of a room in data/base.js): the same rock and nests, but each has plants, air and a sun of its own.
const nests = ({ light, sun, ...own }) => ({ ...WORLDS.nests, ...own, light: { ...WORLDS.nests.light, ...light }, sun: { ...WORLDS.nests.sun, ...sun } });
Object.assign(WORLDS, {
    'nests-fern': nests({
        air: [0.7, 0.75, 0.55], light: { day: [0.94, 0.99, 0.87] }, sun: { colour: '#fbdf7c' },
        things: [
            byFeet(-0.52, 'plants/fern', 0.3), byFeet(0.12, 'encounter/rock', 0.18),
            grows('sprites/fern', -1.85, -12.3, 1.35), grows('plants/fern-2', 1.5, -12, 1.15), grows('plants/fern-2', -1.3, -2.6, 0.62),
        ],
    }),
    'nests-moss': nests({
        air: [0.7, 0.66, 0.74], light: { day: [0.96, 0.92, 1] }, sun: { colour: '#ffdcae' },
        things: [
            byFeet(-0.52, 'sprites/clover', 0.38), byFeet(0.12, 'encounter/rock', 0.18),
            grows('sprites/valley-mushrooms', -1.85, -12.3, 1.5), grows('sprites/valley-mushroom', 1.5, -12, 1.2), grows('sprites/clover', -1.25, -2.6, 0.95),
        ],
    }),
    'nests-ivy': nests({
        air: [0.8, 0.66, 0.46], light: { day: [1.04, 0.95, 0.8] }, sun: { colour: '#ffc45e' },
        things: [
            byFeet(-0.52, 'adventure/spot-leaf-tangle', 0.26), byFeet(0.12, 'encounter/rock', 0.18),
            hangs('base/hang-1', 0.25, -16, 7.4), hangs('base/hang-1', -2.15, -11, 6), grows('adventure/spot-leaf-tangle', 1.5, -12, 1.1),
        ],
    }),
    'nests-wind': nests({
        air: [0.76, 0.82, 0.84], light: { day: [0.93, 1, 1.1] }, sun: { colour: '#fff3cf' },
        things: [
            byFeet(-0.52, 'encounter/grass', 0.3), byFeet(0.12, 'encounter/rock', 0.18),
            grows('sprites/grass-seed', -1.85, -12.3, 1.45), grows('sprites/grass-seed', 1.5, -12, 1.3), grows('sprites/grass-tall', -1.3, -2.6, 0.8),
        ],
    }),
});
