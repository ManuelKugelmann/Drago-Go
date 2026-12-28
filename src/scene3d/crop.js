// A camera that shows only a part of its picture: the eye stays where it is, the window is moved over the picture and brought nearer, so nothing painted is stretched
// and near things do not shift against far ones. A look is a camera of kit/pan.js, { x, y, zoom }: the point (px of the picture at rest) in the middle of the window. Pure.

/** The look that shows all of it, as at rest. span: as within() of kit/pan.js wants it. */
export const atRest = ({ middle: [x, y] }) => ({ x, y, zoom: 1 });

/** A camera (maths.js) that sees only what the look shows of its picture. */
export function cropped(view, { x, y, zoom }, width, height) {
    const matrix = Float32Array.from(view.matrix), aside = (2 * x) / width - 1, up = 1 - (2 * y) / height;
    for (let i = 0; i < 16; i += 4) {
        matrix[i] = zoom * (view.matrix[i] - aside * view.matrix[i + 3]);
        matrix[i + 1] = zoom * (view.matrix[i + 1] - up * view.matrix[i + 3]);
    }
    return { ...view, matrix };
}
