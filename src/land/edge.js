// A finger that drags a piece to the rim of the window pulls the land along. Pure.

/** at: [x, y] px; room: { left, top, right, bottom } px, the free part of the window; edge: px from a rim where the pull begins. -> [-1..1, -1..1]: how hard, and to which side */
export function edgePull([x, y], { left, top, right, bottom }, edge) {
    const one = (at, least, most) => (at < least + edge ? -Math.min(1, (least + edge - at) / edge) : at > most - edge ? Math.min(1, (at - (most - edge)) / edge) : 0);
    return [one(x, left, right), one(y, top, bottom)];
}
