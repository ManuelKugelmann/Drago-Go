// Nothing of a dragon is cut off at the upper edge of its picture: with tall horns it is drawn a little smaller, and it leaps only as high as there is room. Pure.

const STRETCH = 1.04; // in a leap it is drawn a little longer than it stands

/**
 * In pieces, for one after the other: looking how high it reaches means to draw it several times, too much for one picture of a slow phone.
 * make: (height) -> figure of createFigure. height: px it would stand tall, room: px from its feet to the upper edge.
 * -> at the end { figure, spare: how much room is left for a leap, a share of the height }
 */
export function* fitting(make, height, room) {
    const figure = make(height);
    let reach = 0;
    for (const look of figure.reaches) { yield; reach = Math.max(reach, look() * STRETCH); }
    if (reach <= room) return { figure, spare: (room - reach) / height };
    yield;
    return { figure: make((height * room) / reach), spare: 0 };
}

/** The same at once. */
export function fitted(...all) {
    const steps = fitting(...all);
    for (;;) { const { done, value } = steps.next(); if (done) return value; }
}

const STEPS_ASIDE = 0.09; // of its height: much more, and it would stand beside its place

/** How far it reaches to the left, the right and up from its feet, half, top: how far it is from there to the edges, all in its heights. -> { size: how much smaller it is drawn, aside: how far it stands beside the middle } so that a long tail is not cut off: first it steps ahead, then it gets smaller */
export function besideIn([left, right, up], [half, top]) {
    const least = left - half, most = half - right, wanted = least > most ? (least + most) / 2 : Math.max(least, Math.min(most, 0)), aside = Math.max(-STEPS_ASIDE, Math.min(STEPS_ASIDE, wanted));
    return { aside, size: Math.min(1, (half + aside) / left, (half - aside) / right, top / up) };
}

/** How high it leaps where there is so much room (shares of its height): small hops stay as they are, high ones come close to the edge and never reach it. */
export const leapIn = (hop, spare) => (spare > 0 ? spare * (1 - Math.exp(-hop / spare)) : 0);
