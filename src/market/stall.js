// The stall with fruit as a thing on the painted square: what stands behind its counter, the dragon that sells, the counter with its crates. Every crate is tapped itself. Where what stands: layout.js.
import { hangAmbient } from '../ambient/hang.js';
import { artPath } from '../art.js';
import { element } from '../base/dom.js';
import { GOODS } from '../data/market.js';
import { mountDragon } from '../dragons/canvas.js';
import { CRATES, STALL } from './layout.js';

const FINE = 1.6, PIECES = [[4, 3], [3, 2]], SMALL = 32; // px of the canvas per px of the picture; how many lie beside and behind each other, small ones and large ones; how wide a small one is
const WIDE = { berry: 25, chili: 24, nut: 31, fig: 22, cress: 40 }; // px in the picture
const LAMP = [{ kind: 'lamp', size: 0.62, hangs: true, at: [[STALL.lantern.x / STALL.wide, (STALL.lantern.y + STALL.lantern.high * 0.6) / STALL.high]] }];

const layer = (art, className) => Object.assign(element('img', className), { src: artPath(art), alt: '', draggable: false });

/** Fills the crates as far as the pictures are there; a crate without them keeps the name of what is in it. */
async function fill(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = STALL.wide * FINE;
    canvas.height = STALL.high * FINE;
    ctx.scale(FINE, FINE);
    await Promise.all(Object.keys(GOODS).map(async (id, at) => {
        const picture = Object.assign(new Image(), { src: artPath(GOODS[id].art) });
        try { await picture.decode(); } catch { return; }
        const { x, back, front, wide } = CRATES[at], one = WIDE[id], high = (one * picture.naturalHeight) / picture.naturalWidth, [many, rows] = PIECES[one < SMALL ? 0 : 1];
        for (let row = 0; row < rows; row++) for (let i = 0; i < many; i++) {
            const aside = (i - (many - 1) / 2 + (row % 2 ? 0.18 : -0.18)) * ((wide - one) / (many - 0.6)), turn = 0.24 * Math.sin(at * 7 + row * 5 + i * 3);
            ctx.save();
            ctx.translate(x + aside, back + ((front - back) * row) / (rows - 1) - high / 2);
            ctx.rotate(turn);
            ctx.drawImage(picture, -one / 2, -high / 2, one, high);
            ctx.restore();
        }
    }));
}

/** seller: { dragon, growth }; onCrate(good). -> { node, live: the dragon behind the counter, price(text or null), crate(good): its button, ready, stop() } */
export function createStall({ seller, onCrate }) {
    const node = element('div', 'market-stall'), stands = element('div', 'market-seller'), goods = element('canvas', 'market-fruit'), board = element('div', 'market-price'), says = element('span', ''), crates = new Map();
    const back = layer('market/fruit-back', 'market-layer'), front = layer('market/fruit', 'market-layer'), rims = layer('market/fruit-rims', 'market-rims'), lantern = layer('things/lantern', 'market-lantern');
    board.append(layer('market/price', 'market-layer'), says);
    board.setAttribute('role', 'status');
    node.append(back, lantern, stands, front, goods, rims, board);
    Object.keys(GOODS).forEach((id, at) => {
        const { x, wide } = CRATES[at], button = Object.assign(element('button', 'market-crate'), { type: 'button' });
        button.dataset.good = id;
        button.setAttribute('aria-label', GOODS[id].many);
        button.style.left = `${((x - wide * 0.62) / STALL.wide) * 100}%`;
        button.addEventListener('click', () => onCrate(id));
        crates.set(id, button);
        node.append(button);
    });
    const live = mountDragon(stands, seller.dragon, { mood: 'happy', growth: seller.growth, ground: true, shadow: false, facing: 'right', look: 'child' }), dark = hangAmbient(node, LAMP, { size: [STALL.wide, STALL.high] });
    return {
        node, live,
        price(text) { says.textContent = text ?? ''; },
        crate: (id) => crates.get(id),
        ready: Promise.allSettled([...[back, front, rims].map((picture) => picture.decode()), fill(goods)]),
        stop() { live.destroy(); dark(); },
    };
}
