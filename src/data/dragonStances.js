// How a dragon stands by nature (natureOf), so that no group of them stands alike. Counted from the stance it was painted in.
// lean: degrees its whole body bends back, chest, neck, head: degrees each of them is turned up against the one before; tail: degrees its root goes up; wings: radians they are held farther out;
// arms: where the upper arm, the lower one and the paw go, [ahead, up, aside]: before its chest, its hands hanging from the wrist, as those who run on two legs carry them, never beside its body like a strong man
export const STANCES = {
    calm: { lean: 0, chest: 0, neck: 0, head: 0, tail: 0, wings: 0, arms: [[0.5, -0.65, 0.55], [0.9, 0.2, -0.4], [0.5, -0.8, -0.2]] },
    proud: { lean: 5, chest: 4, neck: 5, head: -11, tail: -8, wings: 0.16, arms: [[0.25, -0.75, 0.58], [0.95, 0.3, -0.3], [0.5, -0.85, -0.1]] },
    happy: { lean: 2, chest: 2, neck: 0, head: 4, tail: -12, wings: 0.1, arms: [[0.6, -0.5, 0.55], [0.8, 0.5, -0.3], [0.7, -0.5, -0.1]] },
    curious: { lean: -7, chest: -4, neck: -8, head: 17, tail: -10, wings: 0.05, arms: [[0.7, -0.55, 0.5], [0.85, 0, -0.45], [0.4, -0.9, -0.2]] },
    shy: { lean: -2, chest: -5, neck: -9, head: 5, tail: 8, wings: -0.16, arms: [[0.55, -0.65, 0.45], [0.7, 0.25, -0.75], [0.35, -0.8, -0.5]] },
};
