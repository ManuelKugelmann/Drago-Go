// The worlds behind the caverns' openings. Lengths are the world's own units: a grown dragon is about 2 high,
// the floor is y = 0, the child looks along -z.
//
// picture: painted once with depth in it; it is thrown onto the floor, the back wall and the side walls from where
//   its painter "stood" (eye), so the camera can move through it. horizon: the height of the eye in the picture
//   (0 top .. 1 bottom), fov: how wide it sees, in degrees (a narrower eye makes a deeper world). half: how far the floor reaches to each side; wall: where the back wall stands.
// frame: the opening the camera flies through. things: upright pictures; hang: from the top instead of the floor.
// others: where the dragons lie that live here, too. flight: the camera outside and close up, and where the dragon
//   gets up and where it stops.
export const WORLDS = {
    nests: {
        picture: { art: 'home', eye: [0, 4, 6], fov: 58, horizon: 0.57, half: 3.9, wall: -27, height: 26 },
        frame: { art: 'base/arch', z: 4, width: 11.5, height: 7.9, y: -0.5 },
        things: [
            { art: 'base/hang-2', x: -2.5, z: -13, height: 5, hang: 12 },
            { art: 'base/hang-5', x: 2.6, z: -8, height: 4.4, hang: 9.4 },
            { art: 'base/hang-1', x: -1.5, z: -3.5, height: 3, hang: 6.2 },
            { art: 'garden/plant-4', x: 2.6, z: -7, height: 1.7 },
            { art: 'garden/plant-3', x: -2.1, z: -5, height: 1.5 },
            { art: 'garden/plant-2', x: 1.5, z: -0.6, height: 1.1 },
        ],
        others: [[-2.7, 0.1, -10.6], [2.7, 0.1, -12.4], [-2.5, 0.1, -15]],
        flight: {
            outside: { eye: [0, 3.4, 14], target: [0, 3.3, -5] },
            close: { eye: [0, 2.1, 1.2], target: [0, 1.35, -4] },
            nest: [1.4, 0, -14],
            front: [-0.06, 0, -3.9],
        },
    },
};
