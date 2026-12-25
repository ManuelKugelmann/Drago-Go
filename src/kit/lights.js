// How far one is: small paper lamps on a string, one for every step. The same in every game, below the goals of the day and on the map.
// Use:  const way = lights(10);  stage.append(way.node);  way.set(0, 'lit');  way.now(1);        lights(12, 3): four strings of three
import './lights.css';

/** many: how many lamps. each: so many hang on a string, or all on one. A state is '' dark, 'lit' done, 'low' done, but not right the first time. -> { node, set(index, state), now(index): the one it is about, or -1, all(states), lamp(index): the lamp itself, for a star to fly to } */
export function lights(many, each = many) {
    const node = document.createElement('span'), states = Array(many).fill('');
    let at = -1;
    node.className = 'lights';
    node.setAttribute('aria-hidden', 'true'); // the words of the screen say it, too
    node.append(...Array.from({ length: Math.ceil(many / each) }, (_, string) => {
        const part = document.createElement('span');
        part.append(...states.slice(string * each, (string + 1) * each).map(() => document.createElement('i')));
        return part;
    }));
    const lamps = [...node.querySelectorAll('i')];
    const show = () => states.forEach((state, index) => { lamps[index].className = `${state}${index === at ? ' now' : ''}`; });
    return {
        node,
        set(index, state) { states[index] = state; show(); },
        now(index) { at = index; show(); },
        all(next) { states.splice(0, many, ...next); show(); },
        lamp: (index) => lamps[index],
    };
}
