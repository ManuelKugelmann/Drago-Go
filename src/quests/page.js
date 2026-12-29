// How a goal's picture is laid out on the page: its corners, which piece of a painting it shows, and where the thing stands in it. Pure.

const LEAN = 0.055, MOST = 0.1; // so far the gap between two pictures leans, as a share of a picture's height, and at most of its width
/** The corners of one of `many` pictures in a row, clockwise from the upper left, in shares of its size width x height: upright at both ends of the row, the gaps between them lean to and fro. */
export function corners(which, many, width, height) {
    const odd = which % 2 === 1, lean = Math.min(MOST, (LEAN * height) / width);
    const [topLeft, footLeft] = which === 0 ? [0, 0] : odd ? [lean, 0] : [0, lean], [topRight, footRight] = which === many - 1 ? [1, 1] : odd ? [1 - lean, 1] : [1, 1 - lean];
    return [[topLeft, 0], [topRight, 0], [footRight, 1], [footLeft, 1]];
}

/** The piece of a painting [wide, high] that a picture of the size width x height shows. x, y: its middle, much: its height, all in shares of the painting. -> [left, top, width, height] px */
export function piece([wide, high], width, height, { x = 0.5, y = 0.5, much = 0.5 }) {
    const scale = Math.min((much * high) / height, wide / width, high / height), w = width * scale, h = height * scale;
    const within = (middle, size, whole) => Math.max(0, Math.min(whole - size, middle * whole - size / 2));
    return [within(x, w, wide), within(y, h, high), w, h];
}

/** Where a thing [wide, high] stands in a picture. stands: [x of its middle, y of its foot, its height], shares of the picture; in a low one it is measured by the width. -> [left, top, width, height] px */
const SLIM = 1.75;
export function standing([wide, high], width, height, [x, foot, tall]) {
    const h = tall * Math.min(height, width * SLIM), w = (h * wide) / high, fits = Math.min(1, (width * 0.86) / w);
    return [x * width - (w * fits) / 2, foot * height - h * fits, w * fits, h * fits];
}
