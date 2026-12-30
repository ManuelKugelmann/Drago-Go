// What a dragon as a 3D form eats, as a body of its own among its hands, lips and teeth: its painting blown up like a cushion (map/three/puffed.js), bitten off so that the flesh shows, and crumbs that fall.
import { AddEquation, BufferAttribute, BufferGeometry, Color, CustomBlending, DoubleSide, Group, InstancedMesh, Matrix3, Matrix4, Mesh, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, Quaternion, ShaderMaterial, TetrahedronGeometry, Texture, Vector3, Vector4 } from 'three';
import { puffed } from '../../map/three/puffed.js';
import { pointsOf, sizeOf } from '../../unpacked.js';
import { seeded } from '../random.js';
import { LAMPS_ON } from './shade.js';

const CELLS = 14, LOOKS = 57, THERE = 90; // its net; px a side of the copy its shape is taken from, and how much alpha is something
const NIBBLES = [[1, 0.08, 0.29], [0.72, -0.17, 0.35]]; // the first two bites: how far from its middle to its rim on the side of the mouth, then up from there and how large, shares of its width
const ROUND = 0.4, SMALL = 1.5, HELD = 0.8, STALK = 1.15; // so thick a berry is, and so much larger a thin thing is shown at the most; from the middle of a berry to its rim, of its radius; what is farther out than so many times its thickness is a stalk or a leaf, no bite begins there
const TEETH = 9, RIM = [0.02, 0.05]; // marks of teeth round a bite; where the rind ends and the flesh begins
const CRUMBS = 7, LARGE = 0.011, FLIES = [0.3, 0.45, 0.24], PULL = 1.9, LIES = 0.5, MELTS = 0.22; // for each bite: how many, how large, heights in a second; seconds until they lie and until they are gone
const WARM = [1.05, 1.03, 1], COOL = [0.66, 0.62, 0.72];

const LIGHT = `uniform vec3 sun, lampAt[2], lampTone[2]; varying vec3 vP;
${LAMPS_ON}
vec3 lit(vec3 c, vec3 n) { return airOver(lampsOn(c * mix(vec3(${COOL}), vec3(${WARM}), smoothstep(.24, .62, dot(n, sun) * .5 + .5)), c, n)); }`;
const BODY = {
    vertexShader: 'varying vec3 vP, at, face; varying vec2 spot; void main() { at = position; spot = uv; face = mat3(modelMatrix) * normal; vec4 there = modelMatrix * vec4(position, 1.); vP = there.xyz; gl_Position = projectionMatrix * viewMatrix * there; }',
    fragmentShader: `${LIGHT}
uniform sampler2D picture; uniform vec4 bites[2], top; uniform vec3 flesh, lips; uniform mat3 turned; varying vec3 at, face; varying vec2 spot;
void main() {
    vec4 paint = texture2D(picture, spot); float there = clamp((paint.a - .5) / max(fwidth(paint.a), 1e-3) + .5, 0., 1.), left = 9.; vec3 hollow = vec3(0., 0., 1.);
    for (int i = 0; i < 2; i++) if (bites[i].w > 0.) { // the middle of a bite and how far it reaches
        vec3 off = at - bites[i].xyz; float far = length(off) - bites[i].w * (1. - .07 * abs(sin(atan(off.y, off.x) * ${TEETH.toFixed(1)})));
        if (far < left) { left = far; hollow = -normalize(off); }
    }
    if (bites[0].w > 0.) left = min(left, top.w - dot(at, top.xyz)); // stalk and leaves go with the first bite
    there *= clamp(left / max(fwidth(left), 1e-3) + .5, 0., 1.);
    if (there < .02) discard;
    vec3 c = paint.rgb / max(paint.a, .01), n = normalize(face);
    if (left < 8. && !gl_FrontFacing) { c = flesh * (.84 + .16 * smoothstep(.0, .2, left)); n = normalize(turned * hollow); } // through a bite its far side is seen: that is the flesh
    else c = mix(flesh * 1.06, c, smoothstep(${RIM[0]}, ${RIM[1]}, left));
    c *= mix(.62, 1., smoothstep(.10, .55, length(at - lips))); // its snout lies over it
    gl_FragColor = vec4(lit(c, n), 1.) * there;
}`,
};
const BITS = {
    vertexShader: 'varying vec3 vP, tone, face; void main() { tone = instanceColor; vec4 there = modelMatrix * instanceMatrix * vec4(position, 1.); vP = there.xyz; face = mat3(modelMatrix) * mat3(instanceMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * there; }',
    fragmentShader: `${LIGHT}\nvarying vec3 tone, face; void main() { gl_FragColor = vec4(lit(tone, normalize(face)), 1.); }`,
};
const OVER = { side: DoubleSide, alphaToCoverage: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor };

const rgb = (hex) => new Color().setHex(parseInt(hex.slice(1), 16), NoColorSpace);
const bodies = new WeakMap(); // picture -> { geometry, texture, core: [x, y] where it is thickest, larger, rim(x, y): how far it is from there to its rim that way }: there are few, and they stay

function bodyOf(image) {
    if (!bodies.has(image)) {
        const [wide, high] = sizeOf(image), side = Math.max(wide, high), canvas = Object.assign(document.createElement('canvas'), { width: side, height: side });
        canvas.getContext('2d', { willReadFrequently: true }).drawImage(image, (side - wide) / 2, (side - high) / 2); // else reading its points waits for all the graphics chip has to do just then: up to 0.4 s
        const points = pointsOf([canvas], LOOKS, LOOKS), pixel = (share) => Math.min(LOOKS - 1, Math.floor(share * LOOKS)), covers = (u, v) => u >= 0 && v >= 0 && u <= 1 && v <= 1 && points[(pixel(1 - v) * LOOKS + pixel(u)) * 4 + 3] > THERE, net = puffed(covers, CELLS), geometry = new BufferGeometry();
        const upright = (list) => list.map((_, i) => (i % 3 === 0 ? list[i] : i % 3 === 1 ? list[i + 1] : -list[i - 1])); // there up is z, here it is y
        geometry.setAttribute('position', new BufferAttribute(upright(net.positions), 3));
        geometry.setAttribute('normal', new BufferAttribute(upright(net.normals), 3));
        geometry.setAttribute('uv', new BufferAttribute(net.uvs, 2));
        geometry.setIndex(net.indices);
        let most = 0;
        for (let i = 0; i < net.positions.length / 6; i++) if (-net.positions[3 * i + 1] > -net.positions[3 * most + 1]) most = i;
        const core = [net.positions[3 * most], net.positions[3 * most + 2]], thick = Math.max(0.05, -net.positions[3 * most + 1]), larger = Math.min(SMALL, Math.max(1, ROUND / thick));
        const rim = (x, y) => { let far = 0.02; for (let to = far; to < thick * STALK; to += 0.02) if (covers(core[0] + 0.5 + x * to, core[1] + 0.5 + y * to)) far = to; return far; };
        bodies.set(image, { core, larger, rim, geometry, texture: Object.assign(new Texture(canvas), { colorSpace: NoColorSpace, premultiplyAlpha: true, needsUpdate: true }) });
    }
    return bodies.get(image);
}

/** What each crumb does, the same every time. */
const flightsOf = (chance) => Array.from({ length: CRUMBS * NIBBLES.length + CRUMBS }, () => ({ way: [(chance() * 1.6 - 0.6) * FLIES[0], (0.2 + chance() * 0.8) * FLIES[1], (chance() * 2 - 1) * FLIES[2]], size: LARGE * (0.5 + chance() * 0.9), spin: [chance() - 0.5, chance() - 0.5, chance() - 0.5], turn: chance() * 6 }));

/** picture: its painting, skin, inside: colours of its crumbs, lights: { sun, lampAt, lampTone } of the form that eats it, air: as there -> { group (hangs in that of the form), show(), dispose() } */
export function createMorsel({ picture, skin, inside, lights, air }) {
    const { geometry, texture, core, larger, rim } = bodyOf(picture), own = { picture: { value: texture }, bites: { value: NIBBLES.map(() => new Vector4()) }, top: { value: new Vector4() }, flesh: { value: rgb(inside) }, lips: { value: new Vector3() }, turned: { value: new Matrix3() } }, shared = { ...lights, ...air.uniforms };
    const inAir = (shader) => ({ ...shader, fragmentShader: `${air.code}\n${shader.fragmentShader}` });
    const body = new Mesh(geometry, new ShaderMaterial({ ...inAir(BODY), ...OVER, uniforms: { ...own, ...shared } })), flights = flightsOf(seeded(41)), bits = new InstancedMesh(new TetrahedronGeometry(1), new ShaderMaterial({ ...inAir(BITS), uniforms: shared }), flights.length), group = new Group();
    const matrix = new Matrix4(), turning = new Quaternion(), place = new Vector3(), large = new Vector3(), axis = new Vector3(), colours = [rgb(skin), rgb(inside)];
    flights.forEach((_, i) => bits.setColorAt(i, colours[i % 3 ? 1 : 0]));
    body.frustumCulled = bits.frustumCulled = false;
    group.add(body, bits);
    return {
        group,
        /** size: 1 .. 0 what is left (eating.js), at: its middle, heights of the dragon, near: 0..1 how far it is at the mouth, bite: [x, y] the way from there to the mouth, radius, turn: round its upright axis, roll: over itself, crumbs: of eatingAt(), floor: where they come to lie */
        show({ size, at, near = 1, bite: [x, y], radius, turn, roll = 0, crumbs, floor = 0 }) {
            const lost = Math.round((1 - size) * (NIBBLES.length + 1)), c = Math.cos(turn), s = Math.sin(turn), seen = (ahead, up) => [c * ahead, up, s * ahead]; // as the food is turned
            const scale = radius * 2 * larger, far = rim(x, y), pushed = (HELD * radius - far * scale) * near;
            body.visible = size > 0.01;
            body.scale.setScalar(scale);
            body.rotation.set(0, turn, roll, 'YXZ');
            body.position.set(-core[0], -core[1], 0).multiplyScalar(scale).applyEuler(body.rotation).add(place.set(at[0] + x * pushed, at[1] + y * pushed, at[2]));
            NIBBLES.forEach(([out, off, reach], i) => { const [ahead, up, aside] = seen(x * out * far - y * off, y * out * far + x * off); own.bites.value[i].set(core[0] + ahead, core[1] + up, aside, i < lost ? reach : 0); });
            const [ahead, up, aside] = seen(x, y);
            own.top.value.set(ahead, up, aside, ahead * core[0] + up * core[1] + far * 1.04);
            own.lips.value.set(...seen(x * far * 1.2, y * far * 1.2)).add(place.set(...core, 0)).multiplyScalar(1 + 6 * Math.min(1, Math.abs(roll)));
            flights.forEach(({ way, size: own, spin, turn: first }, i) => {
                const since = crumbs.find(([nth]) => nth === Math.floor(i / CRUMBS))?.[1], t = Math.min(since ?? 0, LIES);
                place.set(at[0] + x * radius * 0.7 + way[0] * t, Math.max(floor + own * 0.4, at[1] + y * radius * 0.7 + way[1] * t - PULL * t * t), at[2] + way[2] * t);
                turning.setFromAxisAngle(axis.set(...spin).normalize(), first + t * 14);
                bits.setMatrixAt(i, matrix.compose(place, turning, large.setScalar(since === undefined ? 0 : own * Math.max(0, 1 - Math.max(0, since - LIES) / MELTS))));
            });
            bits.instanceMatrix.needsUpdate = true;
            bits.visible = crumbs.length > 0;
            group.updateWorldMatrix(true, true);
            own.turned.value.setFromMatrix4(body.matrixWorld);
        },
        dispose() { for (const { material } of [body, bits]) material.dispose(); bits.geometry.dispose(); bits.dispose(); },
    };
}
