// The shade of what lies on the ground in several pieces (stones, planks): each piece has its own, close at its lower edge. One spot under all of
// them, as shadow.js lays it under what stands, would lie where nothing is.
const DARK = '30 24 20', STRONG = 0.62;
const SOFT = 0.012; // of the picture's height
export const LOWER = 0.026; // of its height: so much lower than the pieces their shade lies

const kept = new WeakMap(); // picture -> tone -> its shade

/** picture: of the pieces, with nothing between them. tone: 'r g b'. -> the same outlines, dark and soft */
export function shadeOf(picture, tone = DARK) {
    if (!kept.has(picture)) kept.set(picture, new Map());
    const known = kept.get(picture);
    if (known.has(tone)) return known.get(tone);
    const made = document.createElement('canvas'), ctx = made.getContext('2d');
    known.set(tone, made);
    made.width = picture.width;
    made.height = picture.height;
    ctx.filter = `blur(${SOFT * picture.height}px)`;
    ctx.globalAlpha = STRONG;
    ctx.drawImage(picture, 0, 0);
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = `rgb(${tone})`;
    ctx.fillRect(0, 0, made.width, made.height);
    return made;
}
