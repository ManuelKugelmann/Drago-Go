// A larger or smaller head in a picture without bones: the head keeps its proportions, all of it grows alike and goes up with a longer neck; only the neck gives way. Pure.

const REACH = 0.45, SOFT = 0.18; // shares of a cell of the sheet: how far round the head all goes along, and how far down its neck gives way

/**
 * at: the middle of the head, neck: where it ends, still: what stays where it is while it grows, all [x, y]. share: how much larger it is, lift: how far it goes up. cell: how long a cell of the sheet is here.
 * round: (point) => where the build of the body takes it; the head does not take part in that.
 * -> (point) => where it goes
 */
export function headSize({ at, neck, share, lift = 0, cell = 1, still = at, round = null }) {
    const [ux, uy] = [at[0] - neck[0], at[1] - neck[1]], long = Math.hypot(ux, uy) || 1, reach = REACH * cell, soft = SOFT * cell;
    return (point) => {
        const [x, y] = point, dx = x - at[0], dy = y - at[1], below = Math.min(0, ((x - neck[0]) * ux + (y - neck[1]) * uy) / long);
        const much = Math.exp(-((Math.hypot(dx, dy) / reach) ** 3) - (below / soft) ** 2);
        const goes = [x + (x - still[0]) * share * much, y + (y - still[1]) * share * much + lift * much];
        if (!round || much > 0.999) return goes;
        const [u, v] = round(point);
        return [goes[0] + (u - x) * (1 - much), goes[1] + (v - y) * (1 - much)];
    };
}
