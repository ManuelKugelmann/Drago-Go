// Where the view of the map looks by itself. Who walks sees the way ahead: the eye stands behind the child. Where the phone
// knows which way it points, turning and tilting it looks around. A finger on the map goes before both for a while. Pure; the
// sensors are read in compass.js, and nothing of this is ever kept.

const rad = (degrees) => (degrees * Math.PI) / 180, deg = (radians) => (radians * 180) / Math.PI;
/** Degrees from one direction to another by the short way round, -180 to 180. */
export const between = (from, to) => ((((to - from) % 360) + 540) % 360) - 180;

/** So far the child must have come before its direction counts: a fix that trembles is no way. */
const AWAY_M = 8;
/** After a finger let go, the view stays for so many seconds. */
export const FINGER_SECONDS = 10;
/** A phone is held slantwise when one looks at a map: then the view is this much flatter than the phone. */
const HELD = 22, STEEPEST = 38;

/**
 * Where a phone looks, from its three angles (deviceorientation, degrees) and how the page is turned on it. Flat on the hand its
 * upper edge tells the direction, upright its back does. -> { bearing: 0 = north, 90 = east; pitch: 0 = straight down, 90 = level }
 */
export function phoneLook({ alpha, beta, gamma }, turned = 0) {
    const [a, b, g, t] = [alpha, beta, gamma, turned].map(rad), [ca, sa, cb, sb, cg, sg] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(g), Math.sin(g)];
    // the phone's own x (right), y (up its long side) and z (out of the screen) as east, north, up
    const earth = (x, y, z) => [
        x * (ca * cg - sa * sb * sg) - y * sa * cb + z * (ca * sg + sa * sb * cg),
        x * (sa * cg + ca * sb * sg) + y * ca * cb + z * (sa * sg - ca * sb * cg),
        -x * cb * sg + y * sb + z * cb * cg
    ];
    const [east, north] = earth(Math.sin(t), Math.cos(t), -1), back = earth(0, 0, -1);
    return { bearing: (deg(Math.atan2(east, north)) + 360) % 360, pitch: deg(Math.acos(Math.max(-1, Math.min(1, -back[2])))) };
}

/** flattest: the flattest view the map allows. Times in seconds. -> what the view asks before each picture */
export function createLook(flattest) {
    let from = null, course = null, phone = null, touched = -Infinity;
    return {
        /** The child is here now (metres). jump: it did not walk there. */
        at(x, y, jump = false) {
            if (jump || !from) { from = [x, y]; return; }
            const dx = x - from[0], dy = y - from[1];
            if (Math.hypot(dx, dy) < AWAY_M) return;
            course = (deg(Math.atan2(dx, dy)) + 360) % 360;
            from = [x, y];
        },
        /** look: phoneLook() */
        phone(look) { phone = look; },
        finger(seconds) { touched = seconds; course = null; },
        /** -> { bearing, pitch }, each null where the view is to stay as it is */
        wants(seconds) {
            if (seconds - touched < FINGER_SECONDS) return { bearing: null, pitch: null };
            if (phone) return { bearing: phone.bearing, pitch: Math.max(STEEPEST, Math.min(flattest, phone.pitch + HELD)) };
            return { bearing: course, pitch: null };
        }
    };
}

/** What is left of the way after so many seconds; trembling hands move nothing. -> degrees to turn now */
export const ease = (away, seconds, still = 0.6) => (Math.abs(away) < still ? 0 : away * (1 - Math.exp(-seconds / 0.35)));
