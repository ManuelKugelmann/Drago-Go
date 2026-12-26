// What can be done in the garden now: each thing stands at its place as a light shadow, with a wooden sign that says how many stars it takes.
import { SCENE } from '../data/garden.js';
import { GARDEN_ART } from '../data/gardenArt.js';
import { kitMark } from '../kit/kit.js';
import { fetchThings, thingArt } from './painted.js';
import { thingSvg } from './scene.js';
import { SHADE } from './shapes/svg.js';
import { signSpot } from './view.js';

const make = (tag, className) => Object.assign(document.createElement(tag), { className });

/** One look of a step as a small picture. */
export function lookPicture(step, look) {
    const picture = make('span', 'garden-look-picture'), [x, y, width, height] = GARDEN_ART[step.id], air = 0.08 * Math.max(width, height);
    const draw = () => { picture.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - air} ${y - air} ${width + 2 * air} ${height + 2 * air}" aria-hidden="true">${SHADE}${thingSvg(step, look, thingArt(step.id, look.id))}</svg>`; };
    draw();
    fetchThings([[step.id, look.id]]).then((arrived) => { if (arrived) draw(); });
    return picture;
}

/** The thing at its true size and place; winter: with snow on it. */
function shadowOf(step, look, winter) {
    const [x, y, width, height] = GARDEN_ART[step.id].map((n) => n * step.size), shadow = make('span', 'garden-shadow');
    const draw = () => { shadow.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${GARDEN_ART[step.id].join(' ')}" aria-hidden="true">${SHADE}${thingSvg(step, look, thingArt(step.id, look.id, winter))}</svg>`; };
    shadow.style.cssText = `left:calc(var(--unit) * ${x});top:calc(var(--unit) * ${y});width:calc(var(--unit) * ${width});height:calc(var(--unit) * ${height})`;
    draw();
    fetchThings([[step.id, look.id]], winter).then((arrived) => { if (arrived) draw(); });
    return shadow;
}

/** offer: { step, affordable, missing } of gardenView(). onTap(). -> { node, build(look): the shadow becomes the thing } */
export function createOffer({ step, affordable, missing }, onTap, winter = false) {
    const node = make('div', 'garden-offer'), sign = make('button', `garden-sign${affordable ? '' : ' garden-later'}`), [x, y] = signSpot(step);
    node.dataset.step = step.id;
    node.style.left = `${(step.at[0] / SCENE.width) * 100}%`;
    node.style.top = `${(step.at[1] / SCENE.height) * 100}%`;
    let shadow = shadowOf(step, step.looks[0], winter);
    sign.type = 'button';
    sign.innerHTML = `${step.cost} ${kitMark('star', '⭐')}`;
    sign.setAttribute('aria-label', `${step.name}: ${step.cost} Sterne${affordable ? '' : `, ${missing} fehlen noch`}`);
    sign.style.left = `calc(var(--unit) * ${x - step.at[0]})`;
    sign.style.top = `calc(var(--unit) * ${y - step.at[1]})`;
    sign.addEventListener('click', (event) => { event.stopPropagation(); onTap(); });
    node.append(shadow, sign);
    return {
        node,
        build(look) {
            const next = shadowOf(step, look, winter);
            shadow.replaceWith(next);
            shadow = next;
            sign.remove();
            node.classList.add('garden-built');
        },
    };
}
