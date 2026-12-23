// How large something can be written on a canvas. Each new size of a font costs a slow phone milliseconds, so a line is
// not tried in one size after another: it is measured once, for its width grows evenly with the size.
const PROBE = 20; // px

/**
 * The largest size (px) out of most, most - step, ... at which every line fits into `room`, but never less than `least`.
 * fontOf(size) -> the css font. Leaves ctx.font at another size.
 */
export function fittingSize(ctx, fontOf, lines, { most, least, room, step = 1 }) {
    ctx.font = fontOf(PROBE);
    const widest = Math.max(0, ...lines.map((line) => ctx.measureText(line).width));
    if (!widest) return most;
    const steps = Math.ceil((most - (room * PROBE) / widest) / step - 1e-6); // the last digits of a measured width do not count
    return Math.max(least, most - Math.max(0, steps) * step);
}
