// The form of the eyeballs of the dragons as 3D forms (dragon.look.eyeball, or by their kind).

/** [how deep, how high against its width]: a ball, one that stands upright, one that lies, one that is squashed from ahead */
export const EYEBALLS = { ball: [1, 1], tall: [0.95, 1.14], wide: [0.95, 0.9], squashed: [0.75, 1.02] };

export const KIND_EYEBALLS = {
    zapfenzahn: 'wide', glitzerfirn: 'squashed', schneeflitz: 'tall',
    sandschnauz: 'wide', sonnenschuppe: 'squashed', duenenhuepfer: 'tall',
    farnfluegel: 'squashed', pilzhuetchen: 'tall',
    wellenwusel: 'squashed', perlenauge: 'squashed', seerosenschweif: 'squashed',
    flackerschweif: 'tall', glutnase: 'wide',
    felsenpurzel: 'wide', gipfelgucker: 'tall',
};

export const eyeballOf = ({ species, look } = {}) => EYEBALLS[look?.eyeball] ?? EYEBALLS[KIND_EYEBALLS[species]] ?? EYEBALLS.ball;
