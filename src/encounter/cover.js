// Which painting of a place is hung, and how large, so that the window never sees past its edges: a painting ends at its edge, it is
// never shown again beside itself as a mirror image. Pure.
// A painting may hang larger as far as its floor was drawn longer for the hang (`low` of hangRelief): up to there every painted thing
// keeps its distance and only stands farther to the side. Larger than that the painted floor would come nearer.

const FOLLOWS = 0.9; // what is far away goes along with the eye by this share of the eye's way

/**
 * How far what is seen at a side edge of the painting moves in the window when the eye goes one unit to the side, at most.
 * edges: [{ y, shift }] of edgeShifts() (scene3d/relief.js); eye: [x, y, z] with the window in the plane z = 0; bottom: the window's
 * lower edge, lowest: where the painting's floor ends: down to there the floor in front goes against the eye.
 */
export const shiftAtEdge = (edges, eye, bottom, lowest) => Math.max(FOLLOWS, -Math.max(bottom, lowest) / eye[1], ...edges.filter(({ y }) => y >= bottom).map(({ shift }) => shift));

/**
 * paintings: [{ wide, low, shift }]: wide and low as hangRelief has them at their least size, shift of shiftAtEdge; the one for upright
 * windows first. seen: how wide the window sees in the plane of the dragon. lean: how far the eye would like to go to a side.
 * -> { index: which painting, grows: how much larger it hangs (1 and more), covers: the window never sees past it while the eye rests,
 *      lean: how far the eye may go to a side without seeing past it }
 */
export function coverWith(paintings, seen, lean) {
    const hung = paintings.map(({ wide, low, shift = FOLLOWS }, index) => {
        const grows = Math.min(Math.max(1, low), Math.max(1, (seen + 2 * lean * shift) / wide)), room = (wide * grows - seen) / 2;
        return { index, grows, covers: room >= -1e-9, lean: Math.max(0, Math.min(lean, room / shift)) };
    });
    // the first that leaves the eye all its way; else the one that leaves it the most; where none covers the window, the widest
    return hung.find((one) => one.covers && one.lean >= lean - 1e-9)
        ?? hung.filter((one) => one.covers).sort((a, b) => b.lean - a.lean)[0]
        ?? hung.sort((a, b) => paintings[b.index].wide * b.grows - paintings[a.index].wide * a.grows)[0];
}
