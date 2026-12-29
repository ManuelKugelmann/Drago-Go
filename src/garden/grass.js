// Grass over the feet of what stands in the garden: the painted lawn itself once more, seen only through the outline of blades. So it is the same grass, wherever a thing stands. Pure.
const chance = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // 0..1, the same for the same n
const round = (value) => Math.round(value * 10) / 10;
const APART = 2.1, UNDER = 3; // units between two blades; so far below the feet the outline ends

/** The outline of the blades along [from, to, y], in units of the scene. They stand together in clumps and lean a little to the right, as the light of the lawn has them. tall: the highest of them. */
export function blades([from, to, y], tall) {
    const many = Math.max(3, Math.round((to - from) / APART)), wide = (to - from) / many;
    let out = `M${round(from)} ${round(y + UNDER)}`;
    for (let i = 0; i < many; i++) {
        const seed = from + i * 1.7 + y, x = from + (i + 0.5) * wide, clump = 0.35 + 0.65 * Math.abs(Math.sin(x * 0.11 + y)), rim = Math.min(1, (i + 1) / 3, (many - i) / 3); // lower towards both ends
        const high = tall * clump * (0.35 + 0.65 * chance(seed)) * (0.4 + 0.6 * rim), lean = high * (0.12 + 0.5 * (chance(seed + 9) - 0.5));
        out += `L${round(x - wide * 0.62)} ${round(y)}Q${round(x - wide * 0.3 + lean * 0.3)} ${round(y - high * 0.6)} ${round(x + lean)} ${round(y - high)}Q${round(x + wide * 0.35 + lean * 0.3)} ${round(y - high * 0.5)} ${round(x + wide * 0.62)} ${round(y)}`;
    }
    return `${out}L${round(to)} ${round(y + UNDER)}z`;
}

/**
 * id: of the thing; feet: [[from, to, y]] where it touches the ground; lawn: the address of its painting, which is as large as the scene ({ width, height }); shadows: what darkens the lawn there,
 * as it lies under the thing: with the same shade on it the grass begins nowhere.
 */
export function grassOver(id, feet, lawn, { width, height }, shadows = '') {
    if (!lawn || !feet.length) return '';
    const outline = feet.map((foot) => blades(foot, 5 + 9 * (foot[2] - 380) / (height - 380))).join(''); // near grass is higher
    return `<path d="${outline}" transform="translate(-1.4 -1.6)" fill="rgb(var(--shade, 20 50 30))" opacity="0.4"/><clipPath id="grass-${id}"><path d="${outline}"/></clipPath>`
        + `<g clip-path="url(#grass-${id})"><image href="${lawn}" width="${width}" height="${height}" preserveAspectRatio="none"/>${shadows}</g>`;
}
