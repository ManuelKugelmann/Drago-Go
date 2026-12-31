// The ways to the market in the main cavern, things round the ledge before the station: the slide, the stairs, the cart (data/wayThings.js; the train waits in its own opening). What a finger finds of them,
// and where they are painted on the page when no scene can be drawn.
import { artUrl } from '../../art.js';
import { WAY_THINGS } from '../../data/wayThings.js';
import { WAYS } from '../../data/ways.js';
import { element } from '../dom.js';
import { boardBox } from './signs.js';
import { LEAST, partOn } from './window.js';

/** The piece of the painting that covers a way, as it hangs in the scene: the id of its picture and of its board. */
export const thingOf = (id) => `way-${id}`;

/** host: what goes with the picture. onWay(id): one was tapped. */
export function createMarketWays({ host, onWay }) {
    const buttons = new Map(); // id of a way -> { button, sign, painted }
    function build(id) {
        const button = element('button', `base-door base-market base-market-${id}`), painted = element('span', 'base-market-piece'), sign = element('span', 'base-sign', WAYS[id].name);
        button.type = 'button';
        painted.style.backgroundImage = `url("${artUrl(`deep/things/${thingOf(id)}`)}")`;
        button.append(painted, sign);
        button.addEventListener('click', (event) => { event.stopPropagation(); onWay(id); });
        host.append(button);
        return { button, sign, painted };
    }
    return {
        /** ids: the ways this child can go. */
        show(ids) {
            for (const [id, { button }] of buttons) if (!ids.includes(id)) { button.remove(); buttons.delete(id); }
            for (const id of ids) if (!buttons.has(id)) buttons.set(id, build(id));
        },
        /** now: of hollowOn(). */
        place(now) {
            const put = (node, { x, y, width, height }, within = { x: 0, y: 0 }) => Object.assign(node.style, { left: `${x - within.x}px`, top: `${y - within.y}px`, width: `${width}px`, height: `${height}px` });
            for (const [id, { button, sign, painted }] of buttons) {
                const { box, opens } = WAY_THINGS[thingOf(id)], own = partOn(now, opens, LEAST);
                put(button, own);
                put(sign, partOn(now, boardBox(thingOf(id))), own);
                put(painted, partOn(now, box), own);
            }
        },
        /** Where they lie, px as in hollowOn(), as large as they are painted. */
        boxes: (now) => [...buttons.keys()].map((id) => partOn(now, WAY_THINGS[thingOf(id)].box)),
        /** What stands on their boards, for signs() of the scene. */
        signs: () => [...buttons.keys()].map((id) => ({ id: thingOf(id), text: WAYS[id].name, cost: 0, ready: false })),
        names: () => [...buttons.values()].map(({ sign }) => sign),
        buttonOf: (id) => buttons.get(id)?.button,
    };
}
