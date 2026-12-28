// Where a dragon in flight has its place in its picture: a long neck or tail and large wings are not cut off there.

/** Its wings need room above, its tail behind; from behind it is seen from so far above, radians, and stands so much higher: its back, not only its rump. */
export const FLYING = { size: 0.71, lower: 0.24, ahead: 0.26, above: 0.5, higher: 0.36 };

/**
 * room: { left, right, top } it takes from where it stands, seen from the side, its head to the right and its wings high up, heights; there: { aside, up } a picture has, in the same heights
 * -> { fit: how much smaller it is drawn, 1 for nearly all, ahead: how far it goes ahead of the middle, in heights of what is drawn }
 */
export function placeInFlight({ left, right, top }, { aside, up }) {
    const fit = Math.min(1, (2 * aside) / (left + right), up / (top - FLYING.lower)), half = aside / fit;
    return { fit, ahead: Math.min(Math.max(FLYING.ahead, left - half), half - right) };
}
