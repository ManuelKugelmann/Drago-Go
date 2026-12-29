// Where in its head a dragon has its eyes, as animals have them: a hunter looks ahead with both, one that is hunted looks to its sides. Most look half ahead, so that a child is looked at with both: that is the friendliest.
import { headShapeOf } from './dragonHeadShapes.js';

/** How far they look to the side, degrees from straight ahead. As painted: 38. */
export const EYE_SEATS = { hunter: 27, keen: 33, watchful: 41, grazer: 52 };

const KIND_SEATS = {
    glitzerfirn: 'watchful', zapfenzahn: 'hunter', duenenhuepfer: 'watchful', kaktuskralle: 'hunter', farnfluegel: 'watchful',
    plitschling: 'watchful', perlenauge: 'watchful', seerosenschweif: 'watchful', flackerschweif: 'hunter', glutnase: 'hunter',
    kieselkopf: 'watchful', gipfelgucker: 'grazer', skystorm: 'hunter',
};

/** The room between them, in widths of an eye, at least and at most: about one eye would fit there, as in every face that is well liked. */
export const EYES_APART = [0.95, 1.35];

/** How far they stand out of its head: a crocodile lies in the water and only its eyes look out. Halves of an eye: how much higher it lies on its skin, and from there up and out. */
export const EYE_DOMES = { flat: [0, 0, 0], raised: [0.15, 0.36, 0.12], domed: [0.6, 0.8, 0.22] };
const KIND_DOMES = { sandschnauz: 'raised', kaktuskralle: 'raised', wellenwusel: 'domed', plitschling: 'raised', felsenpurzel: 'domed', kohlebauch: 'raised' };

const oneOf = (all, name, plain) => (Object.hasOwn(all, name ?? '') ? all[name] : plain);
/** -> { side: degrees, dome: [higher, up, out] } */
export function eyeSeatOf({ species, look }) {
    const shape = headShapeOf(look), side = oneOf(EYE_SEATS, look?.eyeSeat ?? KIND_SEATS[species], EYE_SEATS.keen), dome = oneOf(EYE_DOMES, look?.eyeDome ?? KIND_DOMES[species], EYE_DOMES.flat);
    if (!shape) return { side, dome };
    const nearer = (own, animal) => own + (animal - own) * shape.much; // the rest is that of its kind
    return { side: look.eyeSeat ? side : nearer(side, EYE_SEATS[shape.seat]), dome: look.eyeDome ? dome : dome.map((own, i) => nearer(own, EYE_DOMES[shape.dome][i])) };
}
