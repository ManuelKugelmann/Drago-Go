// The ground right before the child, at the lower edge of the map: basket, cave, garden and goals stand on it as things, in the light and the weather
// of the map. It lies nearer than everything else, so it passes the land behind it when the child turns or walks. The buttons of the page stay, unseen,
// as what is touched, with their signs.
import { CanvasTexture, Mesh, MirroredRepeatWrapping, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, TextureLoader, Vector4 } from 'three';
import { artPath } from '../../../art.js';
import { drawnPicture } from '../../../scene3d/drawn.js';
import { shadowPicture } from '../../../scene3d/shadow.js';
import { shared } from './materials.js';

const HIGH = 192; // px of the picture of a thing
/** Two strips of ground, the far one first: how much larger than painted, so far below its place, how dark, how far it moves (px for a radian and for a metre). */
const STRIPS = [{ size: 0.72, down: -11, dark: 0.8, turn: 150, step: 1.6 }, { size: 1, down: 0, dark: 1, turn: 330, step: 3.6 }];
const OVER = 30; // px the ground reaches higher than the feet of the things
const DOWN = 0.1, HOP = { seconds: 0.5, high: 0.16 }; // a finger on it; a berry has come into the basket

const RAD = Math.PI / 180;

const VERTEX = 'uniform vec4 cut; varying vec2 vUv; void main() { vUv = cut.xy + uv * cut.zw; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
/** What is painted bright and colourful, a fire or a crystal, shines by itself at night. */
const FRAGMENT = `uniform sampler2D picture; uniform vec3 light; uniform vec4 weather; uniform vec2 kind; varying vec2 vUv;
    void main() {
        vec4 c = texture2D(picture, vUv);
        if (c.a < 0.01) discard;
        vec3 own = c.rgb / c.a;
        float top = max(own.r, max(own.g, own.b)), low = min(own.r, min(own.g, own.b)), shines = kind.y * smoothstep(0.72, 0.95, top) * smoothstep(0.35, 0.6, top - low);
        vec3 seen = mix(own * light * kind.x, own, shines);
        if (kind.y < 0.5) seen = mix(seen, vec3(0.90, 0.94, 1.0) * light * (0.72 + 0.4 * dot(own, vec3(0.3, 0.59, 0.11))), weather.w * 0.85);
        gl_FragColor = vec4(seen * c.a, c.a);
    }`;
const square = new PlaneGeometry(1, 1).translate(0, 0.5, 0);

/** dark: how much of the light falls on it; thing: it may shine by itself, and no snow lies on it. */
const paper = (texture, { dark = 1, thing = false } = {}) => new ShaderMaterial({
    uniforms: { light: shared.light, weather: shared.weather, picture: { value: texture }, cut: { value: new Vector4(0, 0, 1, 1) }, kind: { value: { x: dark, y: thing ? 1 : 0 } } },
    vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
});
const textureOf = (canvas) => { const texture = new CanvasTexture(canvas); texture.premultiplyAlpha = true; return texture; };

async function pictureOf(drawing) {
    if (drawing.tagName !== 'IMG') return drawnPicture(drawing, HIGH);
    await drawing.decode();
    const picture = document.createElement('canvas'), { width, height } = drawing, share = Math.min((width * 3) / drawing.naturalWidth, (height * 3) / drawing.naturalHeight);
    [picture.width, picture.height] = [width * 3, height * 3];
    const wide = drawing.naturalWidth * share, high = drawing.naturalHeight * share;
    picture.getContext('2d').drawImage(drawing, (picture.width - wide) / 2, picture.height - high, wide, high);
    return { picture, below: 0, grows: [1, 1] };
}

/** container: the map. bar: the row of buttons, each with its picture in .camp-icon. onChange(): something looks different now. -> { draw(renderer, view, now) } */
export function createShelf({ container, bar, onChange }) {
    const scene = new Scene(), eye = new OrthographicCamera(0, 1, 1, 0, -10, 10), things = new Map(); // button -> what stands for it
    const shadows = textureOf(shadowPicture());
    let box = null, slid = 0, last = null, strips = [];
    new TextureLoader().loadAsync(artPath('map/shelf')).then((ground) => {
        ground.wrapS = MirroredRepeatWrapping;
        ground.premultiplyAlpha = true;
        strips = STRIPS.map((strip, i) => { const mesh = new Mesh(square, paper(ground, strip)); mesh.renderOrder = i; scene.add(mesh); return { ...strip, mesh, ratio: ground.image.width / ground.image.height }; });
        measure();
    }).catch(() => {}); // the things then stand without it

    function stand(button) {
        const drawing = button.querySelector('.camp-icon').firstElementChild, key = drawing.outerHTML;
        const one = things.get(button) ?? {};
        things.set(button, one);
        if (one.key === key) return;
        one.key = key;
        pictureOf(drawing).then((made) => {
            if (one.key !== key) return;
            if (!one.mesh) {
                [one.shadow, one.mesh] = [new Mesh(square, paper(shadows)), new Mesh(square, paper(null, { thing: true }))];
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
        const ground = bar.getBoundingClientRect();
        box = { width: screen.width, height: screen.height, floor: screen.bottom - ground.bottom, feet: 0 };
        for (const button of bar.children) {
            if (!button.hidden) stand(button);
            const one = things.get(button);
            if (!one?.mesh) continue;
            const icon = button.querySelector('.camp-icon').firstElementChild.getBoundingClientRect();
            one.mesh.visible = one.shadow.visible = icon.width > 0;
            one.at = { x: icon.left + icon.width / 2 - screen.left, y: screen.bottom - icon.bottom, width: icon.width * one.grows[0], height: icon.height * one.grows[1] };
            box.feet = Math.max(box.feet, one.at.y + one.below * one.at.height);
        }
        Object.assign(eye, { right: box.width, top: box.height });
        eye.updateProjectionMatrix();
        onChange();
    }
    const resized = new ResizeObserver(measure);
    for (const each of [container, bar, ...bar.children]) resized.observe(each);
    new MutationObserver(measure).observe(bar, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

    return {
        /** view: where the eye looks, { bearing (degrees), x, y (metres), right }. */
        draw(renderer, { bearing, x, y, right }, now) {
            if (!box) return;
            if (last) slid += Math.max(-9, Math.min(9, (x - last.x) * right[0] + (y - last.y) * right[1])); // a leap does not shake it
            last = { x, y };
            for (const { mesh, size, down, turn, step, ratio } of strips) {
                const whole = box.feet + OVER, high = whole * size, wide = high * ratio;
                mesh.position.set(box.width / 2, whole - high - down, 0); // the far one looks out over the near one
                mesh.scale.set(box.width, high, 1);
                mesh.material.uniforms.cut.value.set(((bearing * RAD * turn + slid * step) / wide) % 2, 0, box.width / wide, 1);
            }
            for (const [button, one] of things) {
                if (!one.at || !one.mesh.visible) continue;
                if (button.classList.contains('grew') && !one.hops) one.hops = now;
                const t = one.hops ? (now - one.hops) / 1000 / HOP.seconds : 1, hop = t < 1 ? Math.sin(Math.PI * t) : 0, flat = button.matches(':active') ? DOWN : 0;
                if (t >= 1 && one.hops) { one.hops = 0; button.classList.remove('grew'); }
                const { x: middle, y: low, width, height } = one.at, foot = low + one.below * height;
                one.shadow.position.set(middle, foot - width * 0.13, 0);
                one.shadow.scale.set(width * 1.15, width * 0.3, 1);
                one.mesh.position.set(middle, low + hop * HOP.high * height, 0);
                one.mesh.scale.set(width * (1 + flat * 0.6), height * (1 - flat + hop * 0.06), 1);
                if (hop) onChange();
            }
            renderer.autoClear = false;
            renderer.render(scene, eye);
            renderer.autoClear = true;
        },
    };
}
