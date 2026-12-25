// Shared rig data: two proportion sets, two motion profiles, the authored head views and the moods.
/* ---------- shared rig data: two proportion sets, two motion profiles ---------- */
export const YOUNG = { bodyLen: 26, chestR: 13, hipR: 11.5, neckLen: 15, headR: 13, snout: 8, legU: 9, legL: 9, legR: 4.8,
                tailLen: 32, tailR: 6.5, wing: 20, horn: 5.5, eyeR: 5.2, spike: 2.8 };
export const ADULT = { bodyLen: 64, chestR: 17, hipR: 14, neckLen: 46, headR: 12.5, snout: 17, legU: 23, legL: 23, legR: 6.4,
                tailLen: 84, tailR: 8.5, wing: 70, horn: 15, eyeR: 4, spike: 5.2 };
export const M_YOUNG = { cadence: 3.0, duty: 0.55, swingPow: 2.6, lift: 0.5, bob: 0.14, headK: 240, headZ: 0.3, tailK: 70, tailDrag: 5,
                  squash: 0.10, holdMin: 0.6, holdMax: 1.8, fidget: 1.1, accel: 700, sway: 0.5, turn: 14, wag: 0.4, wagSp: 6.5 };
export const M_ADULT = { cadence: 1.2, duty: 0.68, swingPow: 1.25, lift: 0.26, bob: 0.045, headK: 34, headZ: 0.85, tailK: 16, tailDrag: 1.6,
                  squash: 0.02, holdMin: 2.2, holdMax: 5, fidget: 0.22, accel: 90, sway: 1, turn: 4, wag: 0.14, wagSp: 1.3 };

// The head is a 2.5D rig: five views drawn by hand as numbers (in head radii; x points to the side the head faces, y is up).
// Any angle in between is a blend of the two nearest views; the other side is the mirror image.
// m = muzzle, j = jaw, eA = the eye on the camera side, eB = the eye on the far side, n = nostrils (relative to the muzzle tip), p = mouth curve.
// Fields ending in L are multiplied by the snout length, so short-snouted hatchlings and long-snouted elders share the views.
export const HEAD_VIEWS = [
  { skRx: 1.08, skRy: 0.95, skX: 0,     m0x: 0,    m0y: -0.3,  m1x0: 0,    m1xL: 0,    m1y0: -0.4,  m1yL: -0.1, mr0: 0.52, mr1: 0.47,     // 0: front
    j0x: 0,    j0y: -0.55, j1x0: 0,    j1xL: 0,    j1y: -0.7,  jr0: 0.36, jr1: 0.32,
    eAx: -0.45, eAy: 0.2,  eAs: 1,    eAa: 1, eBx: 0.45, eBy: 0.2,  eBs: 1,    eBa: 1,
    nAx: -0.34, nAy: 0.3,  nAa: 1,    nBx: 0.34, nBy: 0.3,  nBa: 1,
    p0x: -0.3, p0y: -0.52, p1x: 0,    p1xL: 0,    p1y: -0.78, p2x: 0.3,  p2xL: 0,    p2y: -0.52, ma: 1 },
  { skRx: 1.04, skRy: 0.95, skX: -0.03, m0x: 0.22, m0y: -0.18, m1x0: 0.5,  m1xL: 0.42, m1y0: -0.32, m1yL: -0.08, mr0: 0.62, mr1: 0.47,    // 1: three-quarter front
    j0x: 0.12, j0y: -0.52, j1x0: 0.42, j1xL: 0.36, j1y: -0.64, jr0: 0.4,  jr1: 0.3,
    eAx: -0.1, eAy: 0.21, eAs: 1,    eAa: 1, eBx: 0.62, eBy: 0.23, eBs: 0.58, eBa: 1,
    nAx: 0.05, nAy: 0.32, nAa: 1,    nBx: 0.6,  nBy: 0.32, nBa: 0.9,
    p0x: -0.22, p0y: -0.42, p1x: 0.2, p1xL: 0.2,  p1y: -0.66, p2x: 0.5,  p2xL: 0.4,  p2y: -0.5,  ma: 1 },
  { skRx: 1.0,  skRy: 0.95, skX: 0,     m0x: 0.35, m0y: -0.12, m1x0: 0.7,  m1xL: 1.0,  m1y0: -0.2,  m1yL: 0,     mr0: 0.7,  mr1: 0.46,    // 2: side
    j0x: 0.2,  j0y: -0.5,  j1x0: 0.5,  j1xL: 0.8,  j1y: -0.55, jr0: 0.42, jr1: 0.28,
    eAx: 0.3,  eAy: 0.2,  eAs: 1,    eAa: 1, eBx: 0.78, eBy: 0.22, eBs: 0.3,  eBa: 0,
    nAx: 0.35, nAy: 0.38, nAa: 1,    nBx: 0.7,  nBy: 0.38, nBa: 0,
    p0x: 0.22, p0y: -0.34, p1x: 0.5,  p1xL: 0.45, p1y: -0.42, p2x: 0.7,  p2xL: 0.9,  p2y: -0.3,  ma: 1 },
  { skRx: 1.03, skRy: 0.95, skX: 0.02,  m0x: 0.3,  m0y: -0.1,  m1x0: 0.52, m1xL: 0.5,  m1y0: -0.1,  m1yL: 0.03,  mr0: 0.6,  mr1: 0.42,    // 3: three-quarter back
    j0x: 0.2,  j0y: -0.45, j1x0: 0.42, j1xL: 0.4,  j1y: -0.45, jr0: 0.38, jr1: 0.26,
    eAx: 0.7,  eAy: 0.22, eAs: 0.35, eAa: 0, eBx: 0.8,  eBy: 0.22, eBs: 0.2,  eBa: 0,
    nAx: 0.4,  nAy: 0.38, nAa: 0,    nBx: 0.7,  nBy: 0.38, nBa: 0,
    p0x: 0.3,  p0y: -0.3,  p1x: 0.5,  p1xL: 0.25, p1y: -0.36, p2x: 0.6,  p2xL: 0.45, p2y: -0.28, ma: 0 },
  { skRx: 1.08, skRy: 0.95, skX: 0,     m0x: 0,    m0y: -0.05, m1x0: 0,    m1xL: 0,    m1y0: -0.02, m1yL: 0.05,  mr0: 0.5,  mr1: 0.4,     // 4: back
    j0x: 0,    j0y: -0.4,  j1x0: 0,    j1xL: 0,    j1y: -0.38, jr0: 0.34, jr1: 0.26,
    eAx: 0.8,  eAy: 0.22, eAs: 0.2,  eAa: 0, eBx: 0.8,  eBy: 0.22, eBs: 0.2,  eBa: 0,
    nAx: 0,    nAy: 0.38, nAa: 0,    nBx: 0,    nBy: 0.38, nBa: 0,
    p0x: 0,    p0y: -0.3,  p1x: 0,    p1xL: 0,    p1y: -0.3,  p2x: 0,    p2xL: 0,    p2y: -0.3,  ma: 0 }
];

// Mood changes rhythm, posture and step style on top of size and type.
export const MOODS = {
  calm:    { tempo: 1,    fidget: 1,   wag: 1,   wagSp: 1,   head: 0,     wing: 0,     lid: 0,    brow: 0, bounce: 0, lift: 1,    swing: 1,   bob: 1,   hold: 1 },
  happy:   { tempo: 1.25, fidget: 1.3, wag: 2.2, wagSp: 1.5, head: 0.1,   wing: 0.14,  lid: 0,    brow: 0, bounce: 1, lift: 1.25, swing: 1.2, bob: 1.4, hold: 0.7 },
  curious: { tempo: 1.1,  fidget: 2.8, wag: 1.2, wagSp: 1.1, head: 0.14,  wing: 0.04,  lid: 0,    brow: 0, bounce: 0, lift: 1,    swing: 1,   bob: 1,   hold: 0.9 },
  tired:   { tempo: 0.75, fidget: 0.6, wag: 0.6, wagSp: 0.7, head: -0.14, wing: 0,     lid: 0.38, brow: 0, bounce: 0, lift: 0.8,  swing: 0.9, bob: 0.9, hold: 1.3 },
  sleepy:  { tempo: 0.6,  fidget: 0.4, wag: 0.5, wagSp: 0.6, head: -0.22, wing: 0,     lid: 0.5,  brow: 0, bounce: 0, lift: 0.7,  swing: 0.8, bob: 0.8, hold: 1.6 },
  grumpy:  { tempo: 0.9,  fidget: 0.7, wag: 0.3, wagSp: 2.6, head: -0.08, wing: -0.05, lid: 0.18, brow: 1, bounce: 0, lift: 0.6,  swing: 1.7, bob: 1.6, hold: 1 }
};
