// Where in its head a dragon has its eyes, as animals have them: a hunter looks ahead with both, one that is hunted looks to its sides, and most are somewhere between. What they look like tells nothing about how friendly it is.

/** How far they look to the side, degrees from straight ahead. As painted: 38. */
export const EYE_SEATS = { hunter: 29, keen: 38, watchful: 50, grazer: 58 };

const KIND_SEATS = {
    frostling: 'keen', schneeflitz: 'watchful', glitzerfirn: 'grazer', zapfenzahn: 'hunter',
    duenenhuepfer: 'watchful', sandschnauz: 'keen', kaktuskralle: 'hunter', sonnenschuppe: 'watchful',
    farnfluegel: 'grazer', moosruecken: 'keen', blattwedel: 'watchful', pilzhuetchen: 'watchful',
    plitschling: 'grazer', wellenwusel: 'watchful', perlenauge: 'grazer', seerosenschweif: 'grazer',
    flackerschweif: 'hunter', glutnase: 'hunter', funkenfloh: 'watchful', kohlebauch: 'keen',
    kieselkopf: 'watchful', gipfelgucker: 'grazer', felsenpurzel: 'keen', echohorn: 'keen',
    skystorm: 'hunter', skymoon: 'keen',
};

/** How far they stand out of its head: a crocodile lies in the water and only its eyes look out. Halves of an eye: how much higher it lies on its skin, and from there up and out. */
export const EYE_DOMES = { flat: [0, 0, 0], raised: [0.15, 0.36, 0.12], domed: [0.6, 0.8, 0.22] };
const KIND_DOMES = { sandschnauz: 'raised', kaktuskralle: 'raised', wellenwusel: 'domed', plitschling: 'raised', felsenpurzel: 'domed', kohlebauch: 'raised' };

const oneOf = (all, name, plain) => (Object.hasOwn(all, name ?? '') ? all[name] : plain);
/** -> { side: degrees, dome: [higher, up, out] } */
export const eyeSeatOf = ({ species, look }) => ({ side: oneOf(EYE_SEATS, look?.eyeSeat ?? KIND_SEATS[species], EYE_SEATS.keen), dome: oneOf(EYE_DOMES, look?.eyeDome ?? KIND_DOMES[species], EYE_DOMES.flat) });
