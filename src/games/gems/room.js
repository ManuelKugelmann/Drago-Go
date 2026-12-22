// How large the stones of a board of "Drachensteine" are on this screen. Pure.
// The board takes the room it gets, up to a width a thumb reaches across; the gaps give way before a stone
// gets smaller than a finger needs.

export const FINGER = 48;   // px a stone should have at least
export const EDGE = 4;      // px that stay free between the board and the side of the screen
const WIDEST = 372;         // px: wider than this a thumb does not reach from one side
const GAPS = [4, 3, 2];     // px between the stones, the roomy one first

/**
 * size: stones along one side. width: px of the screen. height: px that are free for the board under the lines
 * above it. -> { stone, gap, board } in whole px. `stone` is at least FINGER whenever the room allows it.
 */
export function boardRoom(size, width, height) {
    const room = Math.min(width - 2 * EDGE, height, WIDEST);
    const stoneAt = (gap) => Math.max(1, Math.floor((room - gap * (size - 1)) / size));
    const gap = GAPS.find((each) => stoneAt(each) >= FINGER) ?? GAPS.at(-1);
    const stone = stoneAt(gap);
    return { stone, gap, board: stone * size + gap * (size - 1) };
}
