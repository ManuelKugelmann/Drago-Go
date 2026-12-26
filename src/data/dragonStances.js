// How a dragon stands by nature (natureOf), so that no group of them stands alike. Counted from the stance it was painted in, which is the calm one.
// lean: degrees its whole body bends back, chest, neck, head: degrees each of them is turned up against the one before; tail: degrees its root goes up; wings: radians they are held farther out;
// arms: where the upper arm, the lower one and the paw go, [ahead, up, aside], how: so much of that, 0..1
export const STANCES = {
    calm: null,
    proud: { lean: 5, chest: 4, neck: 5, head: -11, tail: -8, wings: 0.16, arms: [[-0.8, -0.6, 0.55], [0.75, -0.55, 0.15], [0.5, -0.7, -0.3]], how: 1 },
    happy: { lean: 2, chest: 2, neck: 0, head: 4, tail: -12, wings: 0.1, arms: [[0.2, -1, 0.45], [1, 0.45, 0.35], [0.6, 0.8, 0.25]], how: 1 },
    curious: { lean: -7, chest: -4, neck: -8, head: 17, tail: -10, wings: 0.05, arms: [[0.1, -1, 0.15], [1, -0.1, -0.1], [0.7, -0.6, -0.1]], how: 0.8 },
    shy: { lean: -2, chest: -5, neck: -9, head: 5, tail: 8, wings: -0.16, arms: [[0.3, -1, 0.1], [0.85, 0.1, -0.45], [0.5, 0.2, -0.75]], how: 0.9 },
};
