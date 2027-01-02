// Where the things a dragon wishes for stand (basket, task, game, chest): the row of the page under its feet, or beside it in a low
// window, and the room that row takes on the ground of the place. Both follow from the frame alone: the room is kept free from the
// start, and nothing moves when the things come, when the chest shows other games or when a word takes one line more. Pure.
import { isLow } from './frame.js';

// How base/world/bubbles.css lays the row and its things, px (tests/encounter-wished.test.mjs reads that file and tells when they part).
// least: how high a thing with its word is at least; lines: of words under a thing at most.
const PLAIN = { picture: 84, least: 112, basis: 112, other: 72, gap: 8, letters: 16, lines: 3 };
const SHORT = { ...PLAIN, picture: 60, least: 88, letters: 15, below: 600 };
const ROOMY = { picture: 116, least: 156, basis: 156, other: 156, gap: 14, letters: 21, lines: 2, width: 700, height: 700 };
const INSET = 10, LINE = 1.1; // px the row keeps to the sides; a line of words, in letters
// A word whose plank is wider than its thing and OVER px at each side is written smaller (fitWords in bubbles.js). How wide the plank of the
// longest word of a label of three lines is, in letters: under any thing ("Beere,"), and under the task ("Aufgabe,").
const OVER = 1, WORD = { any: 3.4, task: 4.9 };
const BESIDE = 0.6; // in a low window the row begins here, share of the width (frameFor leaves that side to it)
const UNDER = 16, EDGE = 8; // px between the dragon's feet and the row; px that stay free under the words
const FOOT = [0.919, 0.949]; // where in its drawing a thing's foot is, from the top, share of its height: the highest and the lowest of them
const BEYOND = 0.2, DEEP = 0.25; // a drawing reaches over its button by this share of its height; half as deep as this a thing is

const SMALLEST = 10; // px: letters are never written smaller for the row's sake (a single long word still is, by fitWords)
const LOW = { ...SHORT, other: 56, gap: 4 }; // beside the dragon (encounter.css): the chest and the gaps are smaller, so that every thing stays wide enough for a finger
// From this width on (the smallest phone on its side is 780 px wide) the words have room to stand apart: the chest is as wide as its word at 14 px
// ("Anderes", 60 px), and the gaps are so wide that the longest word of a game beside it ("Geschichte", 80 px) stays 5 px away.
const LOW_WIDE = { ...LOW, other: 60, gap: 9, width: 740 };
const NARROW = { ...LOW, gap: 2, inset: 3, width: 300 }; // up to this width, as encounter.css lays them there
const sizesFor = (width, height) => (isLow(width, height) ? (width >= LOW_WIDE.width ? LOW_WIDE : LOW) : width <= NARROW.width && height <= SHORT.below ? NARROW : width >= ROOMY.width && height >= ROOMY.height ? ROOMY : height <= SHORT.below ? SHORT : PLAIN);

/**
 * width, height: of the screen; feet: where the dragon's feet are (frame.y of frameFor). All px.
 * -> { left, right, top: of the row; picture: how high a thing is drawn; span: how wide the things are together at most;
 *      words: px at the top of the row that are kept for the words over the things (a low window; else they stand under them);
 *      letters: px, how large the words are written in a low window (else as bubbles.css says) }
 */
export function wishedRow({ width, height, feet }) {
    const { picture, least, basis, other, gap, letters, lines, inset = INSET } = sizesFor(width, height), low = isLow(width, height);
    const left = low ? width * BESIDE : inset, right = width - inset;
    // how high the row can become, whatever stands in it: three things share what the chest leaves of its width
    const room = Math.min(basis, (right - left - other - 3 * gap) / 3) + 2 * OVER;
    const tall = (word) => Math.max(least, picture + lines * Math.min(letters, room / word) * LINE);
    const span = Math.min(right - left, 3 * basis + other + 3 * gap);
    if (low) { // beside the dragon the things stand on its own line, their feet where its feet are; their words are written over them
        // one size of letters for all of them: so small that the longest word of the task fills its line, and three lines have room
        const size = Math.min(letters, Math.max(SMALLEST, room / WORD.task)), words = Math.ceil(lines * size * LINE) + 2;
        const stands = Math.min(feet - picture * FOOT[1], height - EDGE - picture);
        return { left, right, top: Math.max(EDGE, stands - words), picture, span, words, letters: size };
    }
    const lowest = height - Math.max(tall(WORD.any), tall(WORD.task)) - EDGE;
    return { left, right, top: Math.min(feet + UNDER, lowest), picture, span, words: 0 };
}

/**
 * The room the things take on the ground of the place, wherever in the row they stand.
 * frame: of frameFor, the screen being a window in the plane z = 0; row: of wishedRow; eye: where the camera stands.
 * -> { at: [x, 0, z], size: [across, high, deep] }, or null where the row lies over the sky.
 */
export function wishedRoom({ unit, window }, row, eye) {
    const middle = (row.left + row.right) / 2, reach = row.span / 2 + row.picture * BEYOND;
    const onGround = (px, py) => {
        const x = window.left + px / unit, y = window.top - py / unit, t = eye[1] / (eye[1] - y);
        return y < eye[1] ? { x: eye[0] + t * (x - eye[0]), z: eye[2] * (1 - t), high: (row.picture * t) / unit } : null;
    };
    const feet = [row.top + row.words + row.picture * FOOT[0], row.top + row.words + row.picture * FOOT[1]];
    const corners = feet.flatMap((py) => [onGround(middle - reach, py), onGround(middle + reach, py)]);
    if (corners.includes(null)) return null;
    const most = (of) => Math.max(...corners.map(of)), least = (of) => Math.min(...corners.map(of));
    const high = most((corner) => corner.high), left = least((corner) => corner.x), right = most((corner) => corner.x);
    const far = least((corner) => corner.z) - high * DEEP, near = most((corner) => corner.z) + high * DEEP;
    return { at: [(left + right) / 2, 0, (far + near) / 2], size: [right - left, high, near - far] };
}