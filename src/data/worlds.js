// The worlds behind the caverns' openings. Lengths are the world's own units: a grown dragon is about 2 high,
// the floor is y = 0, the child looks along -z.
//
// picture: painted once with depth in it; it is thrown onto the floor, the back wall and the side walls from where
//   its painter "stood" (eye), so the camera can move through it. horizon: the height of the eye in the picture
//   (0 top .. 1 bottom), fov: how wide it sees, in degrees (a narrower eye makes a deeper world). sides: how the ground rises
//   to the right (and mirrored to the left), as points [out, up] from the edge of the flat path; wall: where the far end stands,
//   shade: the colour of what the painting leaves open.
// frame: the opening the camera flies through. things: upright pictures; hang: from the top instead of the floor.
// others: where the dragons lie that live here, too. flight: the camera outside and close up, and where the dragon
//   gets up and where it stops.
export const WORLDS = {
    nests: {
        picture: { art: 'world-nests', eye: [0, 2.6, 6], fov: 58, horizon: 0.575, sides: [[1.6, 0], [2.2, 1.1], [6, 2.4], [9, 40]], wall: -45, shade: '#263a30' },
        // the magic sun: where it hangs, how large it is, its colour, and the light it gives when it is full and when it sleeps
        sun: { at: [0, 17, -40], size: 9, colour: '#ffd873', full: [1.22, 1.14, 1], asleep: [0.6, 0.68, 0.9], sparks: 18 },
        frame: { art: 'base/arch', z: 4, width: 11.5, height: 9, y: -0.5 },
        things: [
            { art: 'base/hang-5', x: 2.7, z: -6, height: 4.4, hang: 9.4 },
            { art: 'base/hang-1', x: -1.7, z: -2.5, height: 3, hang: 6.4 },
            { art: 'garden/plant-4', x: 1.9, z: -4.2, height: 1.1 },
            { art: 'garden/plant-3', x: -1.8, z: -2.6, height: 1 },
        ],
        others: [[-2.95, 1.35, -5.9], [2.95, 1.35, -5.9]],
        flight: {
            outside: { eye: [0, 3.4, 14], target: [0, 3.3, -5] },
            close: { eye: [0, 2.1, 1.2], target: [0, 1.35, -4] },
            nest: [1.4, 0, -14],
            front: [-0.06, 0, -3.9],
        },
    },
};
