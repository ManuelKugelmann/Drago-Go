// Nothing of a dragon is cut off at the upper edge of its picture: with tall horns it is drawn a little smaller, and it leaps only as high as there is room. Pure.

const STRETCH = 1.04; // in a leap it is drawn a little longer than it stands

/**
 * make: (height) -> figure of createFigure. height: px it would stand tall, room: px from its feet to the upper edge.
 * -> { figure, spare: how much room is left for a leap, a share of the height }
 */
export function fitted(make, height, room) {
    const figure = make(height), reach = figure.reach() * STRETCH;
    return reach > room ? { figure: make((height * room) / reach), spare: 0 } : { figure, spare: (room - reach) / height };
}

/** How high it leaps where there is so much room (shares of its height): small hops stay as they are, high ones come close to the edge and never reach it. */
export const leapIn = (hop, spare) => (spare > 0 ? spare * (1 - Math.exp(-hop / spare)) : 0);
