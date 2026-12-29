// A stall as a thing on the painted square: what stands behind its counter, the dragon that sells, the counter with what lies on it, and the arrow to the stall beside it. What is bought is tapped itself.
// Where what stands: layout.js; what it deals in: data/market.js.
import { hangAmbient } from '../ambient/hang.js';
import { artPath } from '../art.js';
import { hangUp } from '../kit/snowy.js';
import { element } from '../base/dom.js';
import { thingPicture } from '../clear/material.js';
import { GOODS, MARKET, STALLS, WEIGHED } from '../data/market.js';
import { mountDragon } from '../dragons/canvas.js';
import { ROW, STALL } from './layout.js';

const FINE = 1.6; // px of the canvas per px of the picture
const HEAPS = [[32, 4, 3], [50, 3, 2], [Infinity, 2, 2]]; // up to so wide: how many lie beside and behind each other
const WIDE = { berry: 25, chili: 24, nut: 31, fig: 22, cress: 40, wood: 92, fibre: 74, stone: 84, flour: 74, cheese: 98, pumpkin: 92, honey: 64, apples: 88 }; // px in the picture
const thing = (id) => GOODS[id] ?? WEIGHED[id];
const LAMP = [{ kind: 'lamp', size: 0.4, hangs: true, at: [[STALL.lantern.x / STALL.wide, (STALL.lantern.y + STALL.lantern.high * 0.6) / STALL.high]] }]; // its light ends within the stall's box, which would cut it off
const RIMS = { fruit: 'market/fruit-rims' }; // what stands before the goods
const part = (of, all) => `${(of / all) * 100}%`;

const layer = (art, className) => Object.assign(element('img', className), { src: artPath(art), alt: '', draggable: false });

/** Lays out the goods as far as the pictures are there. */
async function fill(canvas, goods, places) {
    const ctx = canvas.getContext('2d');
    canvas.width = STALL.wide * FINE;
    canvas.height = STALL.high * FINE;
    ctx.scale(FINE, FINE);
    await Promise.all(goods.map(async (id, at) => {
        const picture = Object.assign(new Image(), { src: artPath(thing(id).art) });
        try { await picture.decode(); } catch { return; }
        const { x, back, front, wide } = places[at], one = WIDE[id], high = (one * picture.naturalHeight) / picture.naturalWidth, [, many, rows] = WEIGHED[id] ? [0, 1, 1] : HEAPS.find(([most]) => one < most); // what is weighed lies there once
        for (let row = 0; row < rows; row++) for (let i = 0; i < many; i++) {
            const aside = many > 1 ? (i - (many - 1) / 2 + (row % 2 ? 0.18 : -0.18)) * ((wide - one) / (many - 0.6)) : 0, turn = (WEIGHED[id] ? 0 : GOODS[id].material ? 0.05 : 0.24) * Math.sin(at * 7 + row * 5 + i * 3);
            ctx.save();
            ctx.translate(x + aside, back + ((front - back) * row) / Math.max(1, rows - 1) - high / 2);
            ctx.rotate(turn);
            ctx.drawImage(picture, -one / 2, -high / 2, one, high);
            ctx.restore();
        }
    }));
}

/** The pictures of a stall, to be fetched before the child comes to it. */
export const artOf = (name) => [`market/${name}`, `market/${name}-back`, ...STALLS[name].goods.map((id) => thing(id).art)];

/** The arrow to the neighbour, with something of what is had there. */
function arrowTo([name, { x, y, turn }], onWalk) {
    const button = Object.assign(element('button', turn ? 'market-arrow market-arrow-right' : 'market-arrow'), { type: 'button' });
    button.setAttribute('aria-label', MARKET.to[name]);
    button.style.cssText = `left:${part(x, STALL.wide)};top:${part(y, STALL.high)}`;
    button.append(layer('school/way-out', 'market-arrow-board'), ...(STALLS[name].sign ?? STALLS[name].goods.slice(0, 2).map((id) => thing(id).art)).map((art) => thingPicture(art)));
    button.addEventListener('click', () => onWalk(name));
    return button;
}

/** name: of STALLS; seller: { dragon, growth }; place: for its colours (dragons/canvas.js); onTake(good), onWalk(to): the arrow to that neighbour was tapped; snowy: snow lies on its roof. -> { node, live: the dragon behind the counter, price(text or null), heap(good): its button, ready, stop() } */
export function createStall({ name, seller, place, onTake, onWalk, snowy = false }) {
    const { goods } = STALLS[name], { places, price, arrows } = ROW[name];
    const node = element('div', `market-stall market-stall-${name}`), stands = element('div', 'market-seller'), laid = element('canvas', 'market-fruit'), board = element('div', 'market-price'), says = element('span', ''), heaps = new Map();
    const back = layer(`market/${name}-back`, 'market-layer'), front = Object.assign(element('img', 'market-layer'), { alt: '', draggable: false }), rims = RIMS[name] ? [layer(RIMS[name], 'market-rims')] : [], lantern = layer('things/lantern', 'market-lantern');
    const roofed = hangUp(front, `market/${name}`, snowy && 'roof');
    if (price) board.style.left = part(price, STALL.wide); else board.hidden = true;
    board.append(layer('market/price', 'market-layer'), says);
    board.setAttribute('role', 'status');
    node.append(back, lantern, stands, front, laid, ...rims, board, ...Object.entries(arrows).map((arrow) => arrowTo(arrow, onWalk)));
    goods.forEach((id, at) => {
        const { x, wide } = places[at], button = Object.assign(element('button', 'market-crate'), { type: 'button' });
        button.dataset.good = id;
        button.setAttribute('aria-label', thing(id).many ?? thing(id).loose);
        button.style.left = part(x - wide * 0.62, STALL.wide);
        button.style.width = part(wide * 1.24, STALL.wide);
        button.addEventListener('click', () => onTake(id));
        heaps.set(id, button);
        node.append(button);
    });
    const live = mountDragon(stands, seller.dragon, { mood: 'happy', growth: seller.growth, ground: true, shadow: false, facing: 'right', look: 'child', place }), dark = hangAmbient(node, LAMP, { size: [STALL.wide, STALL.high] });
    return {
        node, live, stands,
        price(text) { says.textContent = text ?? ''; },
        heap: (id) => heaps.get(id),
        ready: Promise.allSettled([roofed, ...[back, ...rims].map((picture) => picture.decode()), fill(laid, goods, places)]),
        stop() { live.destroy(); dark(); node.remove(); },
    };
}
