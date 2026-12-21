// The encounter places as small 3D stages (trial, behind ?scene3d). Lengths are world units: the dragon is about
// two units long, the ground is y = 0, the viewer looks along -z, the back wall stands at STAGE.wall.

export const STAGE = {
    eye: [0, 1.5, 7], // where the camera rests
    pitch: 17.2, // degrees it looks down
    fov: 40, // degrees from top to bottom
    wall: -3, // z of the upright sheet that carries the far part of the picture
    near: 6.9, // z where the ground ends, just in front of the camera
    halfWidth: 14,
    wallHeight: 14,
    sway: 0.45, // how far the camera drifts to each side
    driftSeconds: 6, // the camera drifts for this long after the screen was touched, then it comes to rest
    hazeFrom: -1.5, // things that stand farther back than this z fade into the air of the place …
    haze: 0.3, // … by this much: far things are pale and soft, only near things keep their strong line
};

// Things that stand in a place: picture in public/art/, x and z of the foot, height. The phone is held upright, so
// at the dragon's depth the stage is only about three units wide, and the task card covers what is nearer than
// about z = 1. Behind the dragon (z below about -1) or in front of it; the nearer thing covers the farther one.
export const STAGE_THINGS = {
    forest: [
        { art: 'sprites/tree-oak', x: -1.75, z: -2.5, height: 3.2 },
        { art: 'sprites/tree-fir', x: 1.7, z: -2.2, height: 3.6 },
        { art: 'sprites/bush', x: -1.4, z: -0.9, height: 0.7 },
        { art: 'sprites/grass', x: 1.05, z: 0, height: 0.45 },
        { art: 'sprites/flowers', x: 0.35, z: 0.5, height: 0.4 },
    ],
    meadow: [
        { art: 'sprites/tree-apple', x: 1.45, z: -2.3, height: 3.4 },
        { art: 'sprites/haystack', x: -1.3, z: -1.9, height: 1.4 },
        { art: 'sprites/flowers', x: -1.1, z: -0.2, height: 0.4 },
        { art: 'sprites/grass', x: 1.0, z: 0.2, height: 0.45 },
    ],
};
