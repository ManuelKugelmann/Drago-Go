// The table before the child: its basket with what can be sold, and the till with the tray on which money is laid, coin by coin. Every coin is tapped itself; what lies on the tray is taken back the same way.
import '../games/coins.css';
import { element } from '../base/dom.js';
import { thingPicture } from '../clear/material.js';
import { GOODS, MARKET } from '../data/market.js';
import { coinThing } from '../games/coins.js';
import { euros } from '../tasks/money.js';

const MOST = 12; // pieces that lie on the tray
const FEW = 4; // so many kinds leave room on the table for the child's own basket behind them

const NOTE = 1.6; // a note is larger beside the coins than in one's hand, so its number can be read

function money(cents, className) {
    const button = Object.assign(element('button', className), { type: 'button' }), { element: coin, wide, high } = coinThing(cents);
    const more = cents >= 500 ? NOTE : 1;
    button.style.cssText = `--wide:${wide * more};--high:${high * more}`;
    button.setAttribute('aria-label', euros(cents));
    button.append(coin);
    return button;
}

/** kinds: what lies in the till, cents. onSell(good), onHelp(), onPay(laid), onBack(): a piece of what is bought is put back.
 *  -> { node, basket({ [good]: many }, money), sell(good, many): what is being sold lies there, wait(): nothing does, weigh(money): the scales (balance.js) stand there, pay(good, many): the tray for buying, count(lies): money that only lies there, lay(cents), clear(), laid(): [cents], lock(on), goodsBox() } */
export function createTill({ kinds, onSell, onHelp, onPay, onBack }) {
    const node = element('div', 'market-table'), top = element('div', 'market-top'), basket = element('div', 'market-basket'), purse = element('p', 'market-money'), tray = element('div', 'market-tray'), lies = element('div', 'market-laid');
    const goods = element('div', 'market-goods'), box = element('div', 'market-till'), done = Object.assign(element('button', 'market-pay'), { type: 'button', textContent: MARKET.pay });
    let laid = [], locked = false;
    top.append(element('i', ''));
    tray.append(lies);
    box.append(...kinds.map((cents) => { const button = money(cents, 'market-coin'); button.addEventListener('click', () => { if (!locked) lay(cents); }); return button; }));
    box.style.setProperty('--columns', kinds.length / 2);
    done.addEventListener('click', () => { if (!locked && laid.length) onPay(laid); });
    node.append(top, purse, basket, goods, tray, box, done);

    function show() {
        lies.replaceChildren(...laid.map((cents, at) => {
            const one = money(cents, 'market-lies');
            one.addEventListener('click', () => { if (!locked) { laid = laid.filter((_, i) => i !== at); show(); } });
            return one;
        }));
        done.disabled = !laid.length;
    }
    function lay(cents) { if (laid.length < MOST) { laid = [...laid, cents]; show(); } }
    const stage = (name) => { node.dataset.shows = name; };
    const has = (cents) => { purse.textContent = cents ? euros(cents) : ''; purse.hidden = !cents; };
    const pieces = (good, many, name, onTap) => goods.replaceChildren(...Array.from({ length: many }, () => {
        const one = Object.assign(element(onTap ? 'button' : 'span', 'market-piece'), onTap ? { type: 'button' } : {});
        if (onTap) one.setAttribute('aria-label', name);
        one.append(thingPicture(GOODS[good].art));
        if (onTap) one.addEventListener('click', () => { if (!locked) onTap(); });
        return one;
    }));

    return {
        node, lay,
        basket(have, cents) {
            stage('basket');
            has(cents);
            const things = Object.entries(have).map(([id, many]) => {
                const button = Object.assign(element('button', 'market-own'), { type: 'button' });
                button.dataset.good = id;
                button.setAttribute('aria-label', `${many} ${many === 1 ? GOODS[id].one : GOODS[id].many} verkaufen`);
                button.append(...Array.from({ length: Math.min(3, many) }, () => thingPicture(GOODS[id].art)), element('b', '', String(many)));
                button.addEventListener('click', () => onSell(id));
                return button;
            });
            const help = Object.assign(element('button', 'market-own market-help'), { type: 'button' });
            const board = element('span', 'market-counts');
            board.append(...[200, 1000, 100].map((one) => { const { element: coin, wide, high } = coinThing(one); coin.style.cssText += `;--wide:${wide};--high:${high}`; return coin; }));
            help.append(board, element('b', '', MARKET.help));
            help.addEventListener('click', onHelp);
            basket.classList.toggle('few', things.length <= FEW);
            basket.classList.toggle('none', !things.length);
            basket.replaceChildren(...(things.length <= FEW ? [thingPicture('things/basket', 'market-creel')] : []), help, ...things);
        },
        pay(good, many) {
            stage('pay');
            pieces(good, many, `${GOODS[good].one} zurücklegen`, onBack);
        },
        sell(good, many) { stage('sell'); pieces(good, many); },
        wait() { stage('none'); },
        weigh(cents) { stage('weigh'); has(cents); },
        count(lying) { stage('count'); laid = [...lying]; locked = true; show(); },
        clear() { laid = []; locked = false; show(); },
        lock(on) { locked = on; done.disabled = on || !laid.length; },
        goodsBox: () => goods.getBoundingClientRect(),
    };
}
