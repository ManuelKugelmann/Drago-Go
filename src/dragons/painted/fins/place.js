// Where fins sit on a head, in one of its paintings. Pure. Places in px of that painting.
import { CHEEKS, FINS, NO_CHEEKS } from '../../../data/dragonFins.js';
import { SKULLS } from '../../../data/dragonSkulls.js';

/** The fins a dragon of this species can have. */
export const finsFor = (species) => (SKULLS[species] && !NO_CHEEKS.includes(species) ? Object.keys(FINS) : []);

/** The fins this dragon has, null: none but the painted ones. */
export const finsOf = ({ species, look }) => (finsFor(species).includes(look?.fins) ? look.fins : null);

/** head: headOf in heads/place.js. picture: as there. -> { behind, fins: [{ rays: [{ root, tip }], from the uppermost to the lowest }] } */
export function cheeksAt(head, picture) {
    const { both = false, from, to, turn, long } = CHEEKS[picture] ?? CHEEKS.side, { line, wide } = head, ends = both ? [[line.at(-1), line[0]], [line[0], line.at(-1)]] : [[line.at(-1), line[0]]], share = FINS.cheek.rays;
    return { behind: both, fins: ends.map(([[x, y], [faceX, faceY]]) => {
        const ahead = [(faceX - x) / wide, (faceY - y) / wide], down = ahead[0] > 0 ? [-ahead[1], ahead[0]] : [ahead[1], -ahead[0]];
        return { rays: share.map((far, k) => {
            const t = k / (share.length - 1), [forward, below] = [0, 1].map((i) => from[i] + (to[i] - from[i]) * t), at = ((turn[0] + (turn[1] - turn[0]) * t) * Math.PI) / 180;
            const root = [0, 1].map((i) => [x, y][i] + (ahead[i] * forward + down[i] * below) * wide);
            return { root, tip: root.map((v, i) => v + (down[i] * Math.sin(at) - ahead[i] * Math.cos(at)) * far * long * wide) };
        }) };
    }) };
}
