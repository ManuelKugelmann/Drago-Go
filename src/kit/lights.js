// How far one is: small paper lamps on a string, one for every step. The same in every game, below the goals of the day and on the map.
// Use:  const way = lights(10);  stage.append(way.node);  way.set(0, 'lit');  way.now(1);
import './lights.css';

/** many: how many lamps. A state is '' dark, 'lit' done, 'low' done, but not right the first time. -> { node, set(index, state), now(index): the one it is about, or -1, all(states) } */
export function lights(many) {
    const node = document.createElement('span'), states = Array(many).fill('');
    let at = -1;
    node.className = 'lights';
    node.setAttribute('aria-hidden', 'true'); // the words of the screen say it, too
    node.append(...states.map(() => document.createElement('i')));
    const show = () => states.forEach((state, index) => { node.children[index].className = `${state}${index === at ? ' now' : ''}`; });
    return {
        node,
        set(index, state) { states[index] = state; show(); },
        now(index) { at = index; show(); },
        all(next) { states.splice(0, many, ...next); show(); },
    };
}
