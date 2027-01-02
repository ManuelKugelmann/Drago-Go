// From how high a dragon is seen: as steeply as the place it stands in, or it would stand in another picture than its ground. Pure.
export const LEVEL = 0.16; // radians from above, where nothing else is said: the height of the eye in front of it
export const SOLES = 0.01; // of its height, seen from LEVEL: so much its near foot lies below the middle one, and in its picture that one stands on the line; from higher up `sinks` times as much
const UNSEEN = 0.03; // so little higher or lower nobody sees, and it is drawn as always
const STEEPEST = 0.95; // from higher up its face would be lost behind its horns
const LIFTS = 0.55; // of what the eye is higher than LEVEL: so far it lifts its head to who looks at it

/** above: radians. -> { towards: from it to the eye, up: what is up in the picture, both [x, y, z], sinks: how many times as far its near foot lies under the middle one,
 * further: how many times as far something has to be moved up to be seen so much higher, lifts: radians its head goes up } */
export function eyeFrom(above = LEVEL) {
    const at = Math.abs(above - LEVEL) < UNSEEN ? LEVEL : Math.min(STEEPEST, Math.max(0, above)), sin = Math.sin(at), cos = Math.cos(at);
    return { towards: [0, sin, cos], up: [0, cos, -sin], sinks: Math.tan(at) / Math.tan(LEVEL), further: Math.cos(LEVEL) / cos, lifts: LIFTS * Math.max(0, at - LEVEL) };
}
