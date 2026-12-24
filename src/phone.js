// How the phone lies in the child's hand, from its three angles (deviceorientation, degrees). Pure; nothing of this is ever kept.
const rad = (degrees) => (degrees * Math.PI) / 180, clamp = (n) => Math.max(-1, Math.min(1, n));

/** -> (x, y, z): the phone's own x (right), y (up its long side) and z (out of the screen) as [east, north, up] */
export function onEarth({ alpha, beta, gamma }) {
    const [a, b, g] = [alpha ?? 0, beta, gamma].map(rad), [ca, sa, cb, sb, cg, sg] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(g), Math.sin(g)];
    return (x, y, z) => [
        x * (ca * cg - sa * sb * sg) - y * sa * cb + z * (ca * sg + sa * sb * cg),
        x * (sa * cg + ca * sb * sg) + y * ca * cb + z * (sa * sg - ca * sb * cg),
        -x * cb * sg + y * sb + z * cb * cg,
    ];
}

/** So far the phone is turned for all the way, degrees; small movements of the hand (this share) do nothing. What it is measured against follows in about so many seconds. */
const FULL = 18, REST = 0.08, FOLLOWS = 8;
const firm = (turn) => Math.sign(turn) * clamp(Math.max(0, Math.abs(turn) - REST) / (1 - REST));

/**
 * How far the phone is tilted away from how it is usually held, however that is: flat, upright or on its side. Where the screen faces is compared with where it faced on
 * average. -> (angles, seconds since the last time, how the page is turned on the phone, degrees) -> [aside, up], -1 .. 1: 1 when the right (the upper) edge goes away from the child
 */
export function createTilt() {
    let usual = null;
    return (angles, seconds, turned = 0) => {
        const earth = onEarth(angles), t = rad(turned), right = earth(Math.cos(t), -Math.sin(t), 0), up = earth(Math.sin(t), Math.cos(t), 0), out = earth(0, 0, 1);
        usual = usual?.map((part, i) => part + (out[i] - part) * Math.min(1, seconds / FOLLOWS)) ?? out;
        const long = Math.hypot(...usual) || 1;
        return [right, up].map((edge) => firm((Math.asin(clamp(-edge.reduce((sum, part, i) => sum + (part * usual[i]) / long, 0))) * 180) / Math.PI / FULL));
    };
}
