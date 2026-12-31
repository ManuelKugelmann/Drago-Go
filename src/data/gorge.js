// The gorge of "Buchstaben-Brücke" (public/art/bridge/, scripts/build-gorge.py): the rocks stand at the sides of the window, in front of far.webp.
// high: of both rocks in px, deck: the height in them where the dragon stands; wide: of the picture, end: how much of it the rock and its end of the bridge take, seen from the side of the window.
// shore: where the lake begins, as a share of far.webp. sun: the magic sun over the valley behind its mountains (parallax/valleySun.js), in shares of far.webp: between the riddle and the ropes in every window.
// far: px of far.webp; aside: which part of it stays in sight where a window is narrower.
export const GORGE = { high: 1344, deck: 692, left: { wide: 300, end: 226 }, right: { wide: 318, end: 230 }, shore: 0.655, sun: { at: [833 / 1600, 408 / 1050], reach: [0.13, 0.2] }, far: [1600, 1050], aside: 0.53 };
