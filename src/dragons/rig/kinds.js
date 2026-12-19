// One rig per dragon category: palette, proportions, motion and the type-specific extras.
// `kind` picks the horn style, the back (spikes or sail) and the head extras drawn in draw.js;
// `p` multiplies the proportions, `m` the motion profile, `build` is [muscle, fat], `ease` the pose easing.
export const CATEGORY_RIGS = {
    fire: { kind: 'fire', tip: 'spade', ease: 'back', build: [0.6, 0.3], flicker: 1,
        c: { body: '#c53a2c', belly: '#ffc766', wing: '#ff9a2e', accent: '#ffe14d', line: '#3d0f1c', iris: '#ffb300' },
        p: { chestR: 1.15, hipR: 1.1, neckLen: 0.85, horn: 1.3, spike: 1.4 },
        m: { fidget: 1.7, cadence: 1.1 } },
    desert: { kind: 'storm', tip: 'tuft', ease: 'expo', build: [0.5, 0.05],
        c: { body: '#d88a38', belly: '#fff0cc', wing: '#b9523a', accent: '#fff07a', line: '#4f2a10', iris: '#c2571a' },
        p: { legU: 1.25, legL: 1.25, wing: 1.3, bodyLen: 0.9, chestR: 0.88, hipR: 0.85, tailR: 0.8, horn: 1.2 },
        m: { cadence: 1.35, holdMin: 0.5, holdMax: 0.6, accel: 1.4 } },
    water: { kind: 'tide', tip: 'fan', ease: 'sine', build: [0.3, 0.3], wave: 1,
        c: { body: '#1c9cc2', belly: '#dcfbff', wing: '#5fe0c4', accent: '#f2ffff', line: '#0b3a52', iris: '#1565c0' },
        p: { bodyLen: 1.25, tailLen: 1.4, legU: 0.7, legL: 0.7, wing: 0.55, neckLen: 1.1, horn: 0.7, spike: 1.1 },
        m: { holdMin: 0.3, holdMax: 0.35, sway: 2.4, tailK: 0.6, wag: 2 } },
    ice: { kind: 'crystal', tip: 'gem', ease: 'steps', build: [0.9, 0.45], stepFps: 9,
        c: { body: '#5fa9e6', belly: '#f4fbff', wing: '#b6a6ff', accent: '#f4ffff', line: '#1b3a66', iris: '#1e88e5' },
        p: { chestR: 1.3, hipR: 1.3, legR: 1.45, neckLen: 0.8, tailLen: 0.8, tailR: 1.3, horn: 1.5, spike: 1.7, wing: 0.85 },
        m: { headZ: 1.5, accel: 4, swingPow: 0.6, wag: 0.4 } },
    forest: { kind: 'rune', tip: 'orb', ease: 'quad', build: [0.1, 0.15], hover: 0.45,
        c: { body: '#3f9c46', belly: '#f3ffcf', wing: '#b4dc48', accent: '#ffe66b', line: '#173f1d', iris: '#2e7d32' },
        p: { neckLen: 1.25, headR: 1.1, eyeR: 1.15, wing: 1.15, chestR: 0.9, legR: 0.85, tailLen: 1.15 },
        m: { cadence: 0.75, headK: 0.45, accel: 0.5, holdMin: 1.2, holdMax: 1.2 } },
    mountain: { kind: 'fire', tip: 'orb', ease: 'quad', build: [0.9, 0.5],
        c: { body: '#9a7350', belly: '#f1e7d5', wing: '#6c8ea8', accent: '#f0e2c0', line: '#33291f', iris: '#6d4c41' },
        p: { chestR: 1.3, hipR: 1.3, legR: 1.4, neckLen: 0.85, horn: 1.2, spike: 1.5, wing: 0.8, tailR: 1.2 },
        m: { cadence: 0.85, accel: 0.7, wag: 0.6 } },
};

export const FALLBACK_CATEGORY = 'forest';
