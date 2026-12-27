// The basket stands at the lower edge of the map as a thing with its shadow, the portal to the dragons floats across from it, in the light and the weather of the map. The buttons of
// the page stay, unseen, as what is touched, with their signs.
import { CanvasTexture, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial } from 'three';
import { drawnPicture } from '../../../scene3d/drawn.js';
import { shadowPicture } from '../../../scene3d/shadow.js';
import { shared } from './materials.js';
import { portalPaper, portalShine } from './portal.js';

const HIGH = 192; // px of the picture of a thing
const FLOATS = { above: -0.07, sways: 0.015 }; // the portal's rim ends on one line with the foot of the basket, for its picture has air below it; and how far it goes up and down, in shares of its height
const DOWN = 0.1, HOP = { seconds: 0.5, high: 0.16 }; // a finger on it; a berry has come into the basket

// pictures lie in the memory as they are, the upper edge first: whether a texture is turned over depends on what it is made from
const VERTEX = 'varying vec2 vUv; void main() { vUv = vec2(uv.x, 1.0 - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
/** What is painted bright and colourful, a fire or a crystal, shines by itself at night. */
const FRAGMENT = `uniform sampler2D picture; uniform vec3 light; uniform float thing; varying vec2 vUv;
    void main() {
        vec4 c = texture2D(picture, vUv);
        if (c.a < 0.01) discard;
        vec3 own = c.rgb / c.a;
        float top = max(own.r, max(own.g, own.b)), low = min(own.r, min(own.g, own.b)), shines = thing * smoothstep(0.72, 0.95, top) * smoothstep(0.35, 0.6, top - low);
        vec3 near = max(light, mix(light, vec3(0.86), 0.5 * thing)); // what the child has at hand is never too dark to be seen: brown under blue light alone is black
        vec3 seen = mix(own * near, own, shines);
        gl_FragColor = vec4(seen * c.a, c.a);
    }`;
const square = new PlaneGeometry(1, 1).translate(0, 0.5, 0);

/** thing: it may shine by itself. */
const paper = (texture, thing = 0) => new ShaderMaterial({
    uniforms: { light: shared.light, picture: { value: texture }, thing: { value: thing } },
    vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
});
const textureOf = (canvas) => { const texture = new CanvasTexture(canvas); Object.assign(texture, { premultiplyAlpha: true, flipY: false }); return texture; };

async function pictureOf(drawing) {
    if (drawing.tagName !== 'IMG') return drawnPicture(drawing, HIGH);
    await drawing.decode();
    const picture = document.createElement('canvas'), { width, height } = drawing, share = Math.min((width * 3) / drawing.naturalWidth, (height * 3) / drawing.naturalHeight);
    [picture.width, picture.height] = [width * 3, height * 3];
    const wide = drawing.naturalWidth * share, high = drawing.naturalHeight * share;
    picture.getContext('2d').drawImage(drawing, (picture.width - wide) / 2, picture.height - high, wide, high);
    return { picture, below: 0, grows: [1, 1] };
}

/** container: the map. bar: the row of buttons, each with its picture in .camp-icon. onChange(): something looks different now. -> { draw(renderer, now) } */
export function createCampThings({ container, bar, onChange }) {
    const scene = new Scene(), eye = new OrthographicCamera(0, 1, 1, 0, -10, 10), things = new Map(); // button -> what stands for it
    const shadows = textureOf(shadowPicture());
    const marks = () => bar.querySelectorAll('.camp-marker'); // now and then a dragon's words stand in the row, too
    let ready = false, lit = null;

    function stand(button) {
        const drawing = button.querySelector('.camp-icon').firstElementChild, key = drawing.outerHTML;
        const one = things.get(button) ?? {};
        things.set(button, one);
        if (one.key === key) return;
        one.key = key;
        pictureOf(drawing).then((made) => {
            if (one.key !== key) return;
            if (!one.mesh) {
                one.floats = drawing.matches('.camp-gate img');
                [one.shadow, one.mesh] = one.floats ? [new Mesh(square, portalShine(VERTEX)), new Mesh(square, portalPaper(null, VERTEX))] : [new Mesh(square, paper(shadows)), new Mesh(square, paper(null, 1))];
                one.shadow.renderOrder = 2;
                one.mesh.renderOrder = 3;
                scene.add(one.shadow, one.mesh);
            }
            one.mesh.material.uniforms.picture.value?.dispose();
            one.mesh.material.uniforms.picture.value = textureOf(made.picture);
            Object.assign(one, made);
            button.classList.add('stands');
            measure();
        }).catch((error) => console.warn(error)); // the picture of the page stays
    }

    function measure() {
        const screen = container.getBoundingClientRect();
        if (!screen.width) return;
        ready = true;
        for (const button of marks()) {
            if (!button.hidden) stand(button);
            const one = things.get(button);
            if (!one?.mesh) continue;
            const icon = button.querySelector('.camp-icon').firstElementChild.getBoundingClientRect();
            one.mesh.visible = one.shadow.visible = icon.width > 0;
            one.at = { x: icon.left + icon.width / 2 - screen.left, y: screen.bottom - icon.bottom, width: icon.width * one.grows[0], height: icon.height * one.grows[1] };
        }
        Object.assign(eye, { right: screen.width, top: screen.height });
        eye.updateProjectionMatrix();
        onChange();
    }
    const resized = new ResizeObserver(measure);
    for (const each of [container, bar, ...marks()]) resized.observe(each);
    new MutationObserver(measure).observe(bar, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

    return {
        draw(renderer, now) {
            if (!ready) return;
            // their signs and the hint are of the page and get the light of the hour from here, never too dark to be read
            const light = Math.min(1, Math.max(0.72, shared.light.value.toArray().reduce((sum, part) => sum + part, 0) / 3)).toFixed(2);
            if (light !== lit) bar.parentElement.style.setProperty('--light', lit = light);
            for (const [button, one] of things) {
                if (!one.at || !one.mesh.visible) continue;
                if (button.classList.contains('grew') && !one.hops) one.hops = now;
                const t = one.hops ? (now - one.hops) / 1000 / HOP.seconds : 1, hop = t < 1 ? Math.sin(Math.PI * t) : 0, flat = button.matches(':active') ? DOWN : 0;
                if (t >= 1 && one.hops) { one.hops = 0; button.classList.remove('grew'); }
                const { x: middle, y: low, width, height } = one.at, foot = low + one.below * height;
                one.shadow.position.set(middle, foot - width * 0.13, 0);
                one.shadow.scale.set(width * 1.15, width * 0.3, 1);
                const floats = one.floats ? FLOATS.above + FLOATS.sways * Math.sin(now / 900) : 0;
                one.mesh.position.set(middle, low + (hop * HOP.high + floats) * height, 0);
                one.mesh.scale.set(width * (1 + flat * 0.6), height * (1 - flat + hop * 0.06), 1);
                if (hop) onChange();
            }
            renderer.autoClear = false;
            renderer.render(scene, eye);
            renderer.autoClear = true;
        },
    };
}
