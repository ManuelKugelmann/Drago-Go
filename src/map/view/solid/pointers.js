// Signs at the edge of the screen: "a dragon is over there". An upright phone sees only a narrow part of the world,
// so the nearest dragon on either side that is out of sight shows its picture at that edge. A tap turns the view to it.
import { outOfSight } from '../../three/eye.js';

const SIDES = ['left', 'right'];

/** container: where the signs live. onTurn(dragon): the child wants to look there. */
export function createPointers(container, onTurn) {
    const signs = Object.fromEntries(SIDES.map((side) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `map-pointer map-pointer-${side}`;
        button.hidden = true;
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            if (signs[side].shown) onTurn(signs[side].shown);
        });
        container.append(button);
        return [side, { button, shown: null }];
    }));
    return {
        /** dragons: [{ x, y, name, portrait() -> a small canvas }] */
        update(view, dragons) {
            const nearest = outOfSight(view, dragons);
            for (const side of SIDES) {
                const sign = signs[side], dragon = nearest[side];
                if (sign.shown === dragon) continue;
                sign.shown = dragon;
                sign.button.hidden = !dragon;
                if (!dragon) continue;
                sign.button.setAttribute('aria-label', `${dragon.name} ist ${side === 'left' ? 'links' : 'rechts'} von dir. Tippe, um hinzuschauen.`);
                sign.button.replaceChildren(dragon.portrait());
            }
        }
    };
}
