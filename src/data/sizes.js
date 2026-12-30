// How high things are, in metres: one measure for every scene, map and game. A young dragon as it comes to the child is one metre tall (docs/one-look.md).
// A thing is drawn as high as SIZES[id] says times what a metre is where it stands.
export const DRAGON = 1;
export const SIZES = {
    // what lies in a hand or a paw
    berry: 0.05, fruit: 0.09, nut: 0.06, chili: 0.1, icicle: 0.14, cress: 0.12, salt: 0.09, fig: 0.09, comb: 0.1, carrot: 0.13, potato: 0.08, tomato: 0.07, pumpkin: 0.15, bread: 0.14, coin: 0.04, crystal: 0.16,
    // what stands about at home
    book: 0.08, bowl: 0.22, ball: 0.25, slate: 0.3, lantern: 0.34, chest: 0.34, pot: 0.4, basket: 0.45, kite: 0.5,
    // what a dragon stands beside, sits on or lies in
    nest: 0.4, egg: 0.72, stool: 0.35, bench: 0.5, toy: 0.42, flowers: 0.35, fence: 0.7, berrybush: 0.9, hearth: 0.5, potHearth: 1, notice: 1.3, lectern: 0.95, toys: 0.55, easel: 0.8, crystals: 0.34, emberlamp: 0.9, list: 0.72, sign: 0.35, signpost: 1.4, wagon: 0.9, sluice: 1.1, well: 0.78,
    // what lies on the ground, across: a stone to step on, a plank of a bridge (its length is the task's); plankThick: how thick such a plank is, seen from the side
    step: 0.55, plank: 0.3, plankThick: 0.125,
    // what is taller than a dragon
    bush: 0.8, reeds: 1.1, fountain: 1.4, flag: 2.2, arch: 2.2, gate: 2.4, slide: 1.8, tree: 5, house: 3.2,
};
