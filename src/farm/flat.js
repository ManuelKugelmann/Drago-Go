// A bed drawn by code, for a device that cannot show the farm in depth.

const TALL = { sown: 0, sprout: 12, leaves: 24, tall: 40, ripe: 44 }, PLANTS = 5;
const COLOURS = { cress: '#6f9f4e', flowers: '#7c9a52', chili: '#5e8a45', currants: '#5c8748', flax: '#8aa06a', hazel: '#6a9148', cactus: '#7d9f7c', carrot: '#6f9a4c', potato: '#5f8a4a', tomato: '#5b8646', pumpkin: '#648c48', wheat: '#a9a05c', strawberry: '#5f8f4c' };
const STONES = { 'boulder-1': 'M0 0q-4-34 20-40t38 14 8 26z', 'boulder-3': 'M0 0q-2-22 14-26t24 10 4 16z', log: 'M0 0v-18h64v18z' }; // by the kinds of data/rubble.js, from the left end of the foot
const FRUIT = { cress: '#8dbb63', flowers: '#7f74b8', chili: '#b2302a', currants: '#b5313a', flax: '#b99a5a', hazel: '#a67a4c', cactus: '#8a3f5c', carrot: '#cf7a33', potato: '#d9d3e6', tomato: '#b5402f', pumpkin: '#c8762f', wheat: '#d8b565', strawberry: '#b8383a' };

function plant(x, high, colour, fruit, hangs) {
    const lean = hangs ? 6 : 2, leaves = [0.35, 0.6, 0.85].map((at, i) => {
        const side = i % 2 ? 1 : -1, y = 92 - high * at;
        return `<path d="M${x} ${y}q${side * 8} ${-lean + (hangs ? 10 : -4)} ${side * 13} ${hangs ? 8 : -3}q${-side * 5} ${hangs ? 2 : 8} ${-side * 13} ${hangs ? -8 : 3}z" fill="${colour}"/>`;
    }).join('');
    return `<path d="M${x} 92V${92 - high}" stroke="${colour}" stroke-width="2.6" stroke-linecap="round"/>${leaves}${fruit ? `<circle cx="${x - 5}" cy="${92 - high}" r="5" fill="${fruit}"/><circle cx="${x + 5}" cy="${97 - high}" r="4.4" fill="${fruit}"/>` : ''}`;
}

/** look: as for the bed of place.js. -> html */
export function flatBed({ crop, stage, dry, weeds, pieces = [] }) {
    const stones = pieces.filter(({ state }) => state !== 'gone').map(({ kind, at: [x, z], state }) => `<path transform="translate(${72 + x * 160} ${104 + z * 30})" d="${STONES[kind]}" fill="${kind === 'log' ? '#8d6a45' : '#a39c8e'}" stroke="#4d4a42" stroke-width="${state === 'cracked' ? 4 : 2}"/>`).join('');
    const high = TALL[stage] ?? 0, row = high ? Array.from({ length: PLANTS }, (_, i) => plant(28 + i * 36, high * (0.92 + 0.08 * Math.sin(i * 3)), COLOURS[crop], stage === 'ripe' ? FRUIT[crop] : null, dry)).join('') : '';
    const weed = weeds ? [46, 118, 160].map((x) => `<path d="M${x} 104l-9-15M${x} 104l-2-20M${x} 104l7-17" stroke="#4d7a35" stroke-width="3" stroke-linecap="round"/><circle cx="${x - 2}" cy="82" r="4.500" fill="#e2b93f"/>`).join('') : '';
    return `<svg viewBox="0 0 200 130" aria-hidden="true"><path d="M12 104c-4-22 20-26 88-26s94 4 90 26-24 20-90 20-86 2-88-20z" fill="${dry ? '#a97c52' : '#6f4c32'}"/><g fill="none" stroke="rgb(50 30 18 / .28)" stroke-width="3"><path d="M22 95c50-6 110-6 158 0M18 108c50-6 116-6 164 0"/></g>${stones}${row}${weed}</svg>`;
}
