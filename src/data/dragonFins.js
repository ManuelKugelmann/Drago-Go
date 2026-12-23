// Fins a dragon can have beside its painted parts (dragon.look.fins).
// cheek: skin between soft rays behind the cheeks, like on a fish of the reef. The root runs from one place to another, seen from the end of the skull's line (data/dragonSkulls.js): [towards the face, down];
// turn: from .. to, where the rays point, degrees, 0 away from the face, more is down. long: how long they are. All lengths are chords of that line.
export const FINS = { cheek: { rays: [0.72, 0.95, 1, 0.86, 0.6] } };

/** Per picture; both: one on each side of the head, behind it. */
export const CHEEKS = {
    side: { from: [0.17, 0.02], to: [0.3, 0.36], turn: [-34, 52], long: 0.5 },
    quarter: { from: [0.13, 0.04], to: [0.22, 0.36], turn: [-30, 48], long: 0.44 },
    front: { both: true, from: [0.12, 0.02], to: [0.16, 0.34], turn: [-36, 40], long: 0.5 },
    halfBack: { both: true, from: [0.12, 0.02], to: [0.16, 0.34], turn: [-36, 40], long: 0.48 },
    back: { both: true, from: [0.12, 0.02], to: [0.16, 0.34], turn: [-36, 40], long: 0.48 },
};

/** They were painted with large ears, rays or spikes there. */
export const NO_CHEEKS = ['duenenhuepfer', 'plitschling', 'perlenauge', 'sonnenschuppe', 'schneeflitz'];
