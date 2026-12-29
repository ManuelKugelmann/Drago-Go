// Where a paw is while a painted dragon walks. Pure.
const eased = (t) => t * t * (3 - 2 * t);

/** phase: rounds of its step, rest: share of a round it stands. -> { x: -0.5..0.5 of the step ahead, up: 0..1 in the air } */
export function pawAt(phase, rest) {
    const p = ((phase % 1) + 1) % 1;
    if (p < rest) return { x: 0.5 - p / rest, up: 0 };
    const swing = (p - rest) / (1 - rest);
    return { x: eased(swing) - 0.5, up: Math.sin(Math.PI * swing) };
}
