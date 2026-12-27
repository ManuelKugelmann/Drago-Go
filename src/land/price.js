// What a garden thing costs, on a small plate beside its pale picture: the number and the material. What the purse has too little of is pale.
// It lies over the land and over the dragon, so nothing covers a number.
import { element } from '../base/dom.js';
import { MATERIALS } from '../care/materials.js';
import { materialPicture } from '../clear/material.js';

const GAP = 7, EDGE = 4; // px between the picture and the plate; px the plate keeps from the window's edge

/**
 * host: the land's screen. -> { show(box, costs, needs, have, room): beside box ({ left, top, wide, high } px of the screen), or null: away; costs: of one,
 * needs: of all of them; room: { top, bottom } px between the signs and the row of things, where it stays }
 */
export function createPrice(host) {
    const node = element('div', 'land-price');
    let written = '';
    node.hidden = true;
    host.append(node);
    return {
        show(box, costs, needs, have, room) {
            node.hidden = !box;
            if (!box) return;
            const lines = MATERIALS.filter((material) => costs[material]), key = lines.map((material) => `${costs[material]} ${material} ${have[material] >= needs[material]}`).join();
            if (key !== written) {
                written = key;
                node.replaceChildren(...lines.map((material) => {
                    const line = element('span', have[material] >= needs[material] ? '' : 'land-missing');
                    line.append(element('b', '', String(costs[material])), materialPicture(material, ''));
                    return line;
                }));
            }
            const wide = node.offsetWidth, high = node.offsetHeight, across = host.clientWidth, beside = box.left + box.wide + GAP;
            const left = Math.max(EDGE, Math.min(across - wide - EDGE, beside + wide > across - EDGE ? box.left - GAP - wide : beside));
            const top = Math.max(room.top + EDGE, Math.min(room.bottom - high - EDGE, box.top + box.high / 2 - high / 2));
            node.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
        },
    };
}
