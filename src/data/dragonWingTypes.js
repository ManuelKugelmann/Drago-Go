// Other kinds of wings than the painted ones (dragon.look.wingType), for a dragon as a 3D form (src/dragons/form/wings.js).
// Places are [out along the wing, back], angles in degrees from straight out to straight back; 1 is the length of the painted wing.
// bends: it has a wrist and folds there; the others beat stiff, as an insect's do.
// arm: [out, back, how thick] from the shoulder on. fans: skin between rays that begin at one place: rays [angle, long], sag: how far its edge is drawn in between two rays, bones: how thick the rays are, 0 for none, rim: from here on its edge has the colour of the horns, 1 for none.
// blades: [out, back, angle, long, wide] each, flat: how thick against their width, sharp: they are cut like a crystal; grain: what is drawn on them, pale: how much lighter they are than the wing; of: which colour they have.
export const WING_TYPES = {
    fingers: { // as a bat has them, five long fingers and a deep edge
        bends: true,
        arm: [[0, 0, 0.03], [0.2, -0.1, 0.022], [0.44, -0.02, 0.018]],
        fans: [{ from: [0.44, -0.02], rays: [[2, 0.62], [24, 0.66], [48, 0.64], [74, 0.58], [104, 0.5]], sag: 0.24, bones: 0.011, rim: 1 }, { from: [0.02, 0.02], rays: [[-5, 0.42], [16, 0.5], [40, 0.5], [66, 0.4], [94, 0.28]], sag: 0.12, bones: 0, rim: 1 }],
        over: { of: 'claws', flat: 0.8, sharp: true, list: [[0.43, -0.03, -64, 0.11, 0.017]] }, // its thumb
    },
    feathers: {
        bends: true,
        arm: [[0, 0, 0.04], [0.2, -0.09, 0.034], [0.46, -0.05, 0.028], [0.6, 0.02, 0.012]],
        blades: { of: 'wing', flat: 0.16, list: [
            [0.56, 0, 4, 0.52, 0.045], [0.55, 0.01, 15, 0.54, 0.047], [0.52, 0.01, 27, 0.52, 0.048], [0.48, 0.01, 40, 0.48, 0.05], [0.42, 0, 53, 0.44, 0.05], [0.34, -0.02, 65, 0.4, 0.05], [0.25, -0.03, 76, 0.36, 0.05], [0.16, -0.03, 87, 0.32, 0.05], [0.07, 0, 98, 0.26, 0.046],
        ] },
        over: { of: 'hide', flat: 0.22, list: [[0.52, -0.02, 16, 0.26, 0.048], [0.44, -0.04, 38, 0.24, 0.05], [0.33, -0.06, 58, 0.22, 0.05], [0.21, -0.06, 77, 0.19, 0.048], [0.08, -0.03, 96, 0.16, 0.044]] },
    },
    butterfly: {
        arm: [[0, 0, 0.018], [0.16, 0, 0.01]],
        fans: [{ from: [0.02, 0], rays: [[-16, 0.6], [-6, 0.86], [4, 0.97], [15, 0.96], [27, 0.86], [39, 0.7], [50, 0.56]], sag: 0.015, bones: 0, rim: 0.86 }, { from: [0, 0.02], rays: [[46, 0.44], [58, 0.56], [71, 0.59], [84, 0.54], [98, 0.44], [112, 0.32]], sag: 0.03, bones: 0, rim: 0.82 }],
    },
    dragonfly: { // two pairs, long and narrow
        blades: { of: 'wing', flat: 0.05, round: true, grain: 'net', pale: 0.45, list: [[0, 0, 6, 1.02, 0.085], [-0.02, 0.05, 38, 0.86, 0.095]] },
    },
    fins: {
        arm: [[0, 0, 0.026], [0.14, -0.02, 0.014]],
        fans: [{ from: [0.03, 0], rays: [[-6, 0.84], [8, 0.9], [22, 0.86], [37, 0.78], [53, 0.68], [70, 0.56], [88, 0.42]], sag: 0.1, bones: 0.007, rim: 0.86 }],
    },
    leaves: {
        arm: [[0, 0, 0.022], [0.16, -0.01, 0.014]],
        blades: { of: 'wing', flat: 0.07, round: true, veined: true, list: [[0.06, 0, 6, 0.86, 0.16], [0.04, 0.02, 46, 0.62, 0.13], [0, 0.03, 84, 0.42, 0.1]] },
    },
    crystal: {
        arm: [[0, 0, 0.036], [0.14, -0.01, 0.03]],
        blades: { of: 'horns', flat: 0.42, sharp: true, list: [[0.08, -0.02, -4, 0.84, 0.052], [0.08, 0, 15, 0.72, 0.056], [0.06, 0.02, 36, 0.6, 0.054], [0.04, 0.03, 58, 0.46, 0.05], [0, 0.03, 82, 0.32, 0.044]] },
    },
    stubs: { // too small to fly with, it seems
        arm: [[0, 0, 0.026], [0.1, -0.05, 0.02], [0.2, -0.02, 0.014]],
        fans: [{ from: [0.2, -0.02], rays: [[6, 0.2], [44, 0.24], [86, 0.22]], sag: 0.18, bones: 0.01, rim: 1 }, { from: [0.01, 0.02], rays: [[-12, 0.19], [20, 0.25], [52, 0.24], [90, 0.15]], sag: 0.1, bones: 0, rim: 1 }],
    },
};
