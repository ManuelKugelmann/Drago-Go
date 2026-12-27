// How a dragon stands by nature (natureOf), so that no group of them stands alike. Counted from the stance it was painted in.
// lean: degrees its whole body bends back, chest, neck, head: degrees each of them is turned up against the one before; tail: degrees its root goes up; wings: radians they are held farther out;
// arms: where the upper arm, the lower one and the paw go, [ahead, up, aside]: the elbow behind the shoulder and off the breast, the lower arm ahead and down, near to how it was modelled, or its shoulder is wrung
export const STANCES = {
    calm: { lean: 0, chest: 0, neck: 0, head: 0, tail: 0, wings: 0, arms: [[-0.1, -0.82, 0.5], [0.88, -0.36, -0.16], [0.72, -0.66, -0.14]] },
    proud: { lean: 5, chest: 4, neck: 5, head: -11, tail: -8, wings: 0.16, arms: [[-0.25, -0.85, 0.5], [0.9, -0.25, -0.14], [0.7, -0.7, -0.1]] },
    happy: { lean: 2, chest: 2, neck: 0, head: 4, tail: -12, wings: 0.1, arms: [[0.1, -0.8, 0.5], [0.9, 0.05, -0.15], [0.85, -0.45, -0.05]] },
    curious: { lean: -7, chest: -4, neck: -8, head: 17, tail: -10, wings: 0.05, arms: [[0.15, -0.85, 0.46], [0.85, -0.3, -0.22], [0.6, -0.75, -0.14]] },
    shy: { lean: -2, chest: -5, neck: -9, head: 5, tail: 8, wings: -0.16, arms: [[-0.05, -0.86, 0.5], [0.8, -0.32, -0.3], [0.5, -0.78, -0.24]] },
};
