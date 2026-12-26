// The shadow at the foot of what stands on the ground: dark and narrow where it touches, soft and wide around that. It lies a little to the side
// the light does not come from.
const DARK = '20 24 30', FLAT = 0.3; // how high its picture is, as a share of its width: the ground seen from a child's height

const kept = new Map();
/** shade: how strong, 0 to 1. tone: 'r g b', its colour; on golden sand the usual one looks green. The same one for all of a kind. */
export function shadowPicture(shade = 1, tone = DARK) {
    const kind = `${shade} ${tone}`;
    if (kept.has(kind)) return kept.get(kind);
    const made = document.createElement('canvas');
    kept.set(kind, made);
    made.width = made.height = 96;
    const ctx = made.getContext('2d');
    for (const [reach, dark] of [[48, 0.42 * shade], [34, 0.6 * shade]]) {
        const soft = ctx.createRadialGradient(48, 48, 0, 48, 48, reach);
        soft.addColorStop(0, `rgb(${tone} / ${dark})`);
        soft.addColorStop(0.45, `rgb(${tone} / ${dark * 0.7})`);
        soft.addColorStop(1, `rgb(${tone} / 0)`);
        ctx.fillStyle = soft;
        ctx.fillRect(0, 0, 96, 96);
    }
    return made;
}

/** at: the foot. width: of what stands there. height: how high it is. sun: [right, up, towards the child]. up: how far it is above the ground right now. shade, tone: as for shadowPicture. -> for stage.sheet */
export function shadowSheet({ at: [x, , z], width, height, sun, up = 0, shade = 1, tone }) {
    const long = Math.min(0.5, 0.16 * height * (Math.abs(sun[0]) / Math.max(0.35, sun[1]))), away = 1 / (1 + 1.5 * up), wide = (Math.abs(width) * 1.12 + long) * away;
    return { at: [x - Math.sign(sun[0]) * (long / 2), 0, z - 0.02], width: wide, height: Math.min(0.7, wide * FLAT) * away, below: 0.5, picture: shadowPicture(shade, tone), onTop: true, shared: true };
}
