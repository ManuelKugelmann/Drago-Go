// Where the bubble hangs on the farm: over the dragon, or beside it in a low window, where it would lie on the dragon and on the bed they are talking about. Pure, in px.
const EDGE = 8, TIP = 14, LEAST = 240; // free at the window's edge; so long is the tip beside the bubble; narrower no question can be read
const LOW = 480, HALF_DRAGON = 0.5, HEAD = 0.62; // a window as low as this has little height to give; how far a dragon reaches to each side, and where its mouth is, in shares of its height

export const MOUTH = [0.21, 0.58]; // the mouth of a dragon, from where it stands, to the right and up: shares of its height

const NEAR = 56, RISES = 48, STEP = 4; // so far over the mouth its lower edge hangs at most; so much higher where it would lie over a bed
/** What the dragon only says comes down to it, if it would hang far above: else its tip ends over another bed. top: where bubbles hang; mouth: px from the window's top; tall: of the bubble; beds: [{ y, height }] of those it may hide from a finger. -> its top */
export function loweredTo(top, mouth, tall, beds = []) {
    const lowest = Math.max(top, mouth - NEAR - tall), hides = (at) => beds.reduce((sum, { y, height }) => sum + Math.max(0, Math.min(at + tall, y + height) - Math.max(at, y)), 0);
    let best = lowest;
    for (let at = lowest - STEP; at >= Math.max(top, lowest - RISES); at -= STEP) if (hides(at) < hides(best)) best = at;
    return best;
}

/** wide, high: the window; bubble: how wide it would like to be; aside: it hangs as far from the middle as it can, where price signs stand at the back; dragon: { x, y: its feet, tall }; box: what they are talking about { x, width }.
 *  -> { left, width, tail: where the tip is, from the bubble's left, side: null }, or beside it { left, width, side: 'right' | 'left' of the dragon, mouth: how high the tip points, from the window's top } */
export function bubbleAt({ wide, high, bubble, dragon, box, aside = false }) {
    if (high <= LOW && wide > high) {
        const reach = dragon.tall * HALF_DRAGON, from = Math.min(box.x, dragon.x - reach) - TIP, to = Math.max(box.x + box.width, dragon.x + reach) + TIP;
        const right = wide - EDGE - to, left = from - EDGE, width = Math.min(bubble, Math.max(left, right)), side = right >= left ? 'right' : 'left';
        if (width >= LEAST) return { left: side === 'right' ? to : from - width, width, side, mouth: dragon.y - dragon.tall * HEAD };
    }
    const width = Math.min(bubble, wide - 2 * EDGE), at = dragon.x, wish = aside ? (at < wide / 2 ? 0 : wide) : (wide - width) / 2; // as near to there as its tip can still point at the dragon
    const left = Math.max(EDGE, Math.min(wide - width - EDGE, Math.max(at - width + 60, Math.min(wish, at - 60))));
    return { left, width, tail: Math.max(18, Math.min(width - 32, at - left - 7)), side: null };
}
