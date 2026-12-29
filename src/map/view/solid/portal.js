// The way into the hollow world: a hole in thin air (public/art/things/portal.webp, by the same numbers as in scripts/paint-portal.py). The cavern behind it is seen
// as through water, threads of light wind round its rim, and sparks are drawn in. It moves with the pictures the map draws anyway and asks for none of its own.
import { CanvasTexture, DoubleSide, ShaderMaterial, Vector2 } from 'three';
import { artPath } from '../../../art.js';
import { DRAWN } from '../../../hatch/drawn.js';
import { unpacked } from '../../../unpacked.js';
import { UPRIGHT } from '../../three/eye.js';
import { FAR, HAZE, PLACE, shared } from './materials.js';

const HALF = new Vector2(0.36, 0.385); // half of the opening, in shares of the picture; the rest is for the light around it
const FLOATS = { above: 0.06, sways: 0.012 }; // in the land: its rim nearly touches the ground, for its picture has air below it; in shares of its height
const WHOLE = new Vector2(0.57, 0.57); // of a picture that is nothing but the world behind, all is seen
const CLEAR = 0.8; // so far from the middle the picture is only cavern, without the threads that are painted there for where nothing can be drawn

const PORTAL = `uniform sampler2D picture; uniform vec2 halfOf, sees;
    const vec3 COLD = vec3(0.70, 0.97, 0.90), WARM = vec3(1.0, 0.90, 0.62), GLOW = vec3(0.80, 1.0, 0.93), DEEP = vec3(0.05, 0.20, 0.25);
    // at: 1 is its rim -> its colour, already weighed with how much of it there is
    vec4 portal(vec2 at) {
        float far = length(at), turn = atan(at.y, at.x);
        if (far > 1.37) return vec4(0.0);
        float rim = 1.0 + 0.030 * sin(turn * 3.0 + time * 0.5) + 0.022 * sin(turn * 5.0 + 1.0 - time * 0.8) + 0.012 * sin(turn * 9.0 + 2.0 + time * 1.3);
        // the world behind: nearer to the rim it is drawn along with the threads
        float drag = far * far * 0.10 * sin(time * 0.5) + 0.02 * sin(far * 9.0 - time * 1.1);
        vec2 way = mat2(cos(drag), sin(drag), -sin(drag), cos(drag)) * at * ${CLEAR.toFixed(2)} * (1.0 + 0.012 * sin(time * 0.7 - far * 6.0));
        vec3 seen = texture2D(picture, 0.5 + way * sees).rgb;
        seen = mix(seen, DEEP, smoothstep(0.7, 1.05, far) * 0.5);
        float cover = smoothstep(0.0, -0.05, far - rim), band = smoothstep(0.13, 0.02, abs(far - rim)) * 0.62;
        for (int i = 0; i < 5; i++) {
            float n = float(i), in_ = fract(time * (0.10 + 0.015 * n) + n * 0.37), round_ = n * 2.4 + time * 0.35 + in_ * 2.2;
            vec2 apart = at - vec2(cos(round_), sin(round_)) * (1.15 - in_);
            seen += vec3(0.95, 1.0, 0.82) * smoothstep(0.06, 0.0, length(apart)) * sin(in_ * 3.1416);
        }
        vec3 made = seen * cover;
        made = made * (1.0 - band) + DEEP * band;
        cover = cover * (1.0 - band) + band;
        for (int i = 0; i < 4; i++) {
            float n = float(i), side = mod(n, 2.0) * 2.0 - 1.0;
            float line = rim + (n - 1.5) * 0.045 + 0.045 * sin(turn * (2.0 + n) + n * 1.7 + side * time * (0.55 + 0.12 * n));
            float thick = 0.012 + 0.020 * (0.5 + 0.5 * sin(turn * 2.0 + n * 2.1 - time * 0.9));
            float bright = sin(turn + n * 1.3 - side * time * 0.6), thread = smoothstep(1.0, 0.25, abs(far - line) / thick) * (0.4 + 0.6 * bright * bright);
            vec3 colour = mix(COLD, WARM, 0.5 + 0.5 * sin(turn + n * 1.9 + time * 0.3));
            made = made * (1.0 - thread) + colour * thread;
            cover = cover * (1.0 - thread) + thread;
        }
        float halo = smoothstep(1.36, 1.0, far) * (0.22 + 0.04 * sin(time * 1.1)) * (1.0 - cover);
        return vec4(made + GLOW * halo, cover + halo);
    }`;

/** vertex: of the things at the lower edge (camp.js); texture: the painted hole. */
export const portalPaper = (texture, vertex) => new ShaderMaterial({
    uniforms: { time: shared.time, picture: { value: texture }, halfOf: { value: HALF }, sees: { value: HALF } },
    vertexShader: vertex, fragmentShader: `uniform float time; varying vec2 vUv; ${PORTAL} void main() { gl_FragColor = portal((vUv - 0.5) / halfOf); }`, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
});

// While nobody is near, a door is only a small crystal in the grass with a few motes of light over it.
const CRYSTAL = { size: 0.36, foot: 0.05, motes: 7 }; // of the picture: how large it is, and how much air the painting has below it
let crystal = null;
/** Its picture, one for all of them; drawn by code until the painting is there. */
function crystalSheet() {
    if (crystal) return crystal;
    const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), ctx = canvas.getContext('2d'), drawn = DRAWN['ember-crystal']();
    ctx.drawImage(drawn, 15, 0, 98, 128);
    crystal = new CanvasTexture(canvas);
    crystal.premultiplyAlpha = true;
    unpacked(artPath('things/material-crystal')).then((painted) => { ctx.clearRect(0, 0, 128, 128); ctx.drawImage(painted, 0, 0, 128, 128); crystal.needsUpdate = true; }).catch(() => {});
    return crystal;
}

/**
 * The same hole as a thing that floats in the land, upright and turned to the eye: at some places a game is seen through it (map/doors.js). open: 1 is its whole size, 0: only its crystal stands there;
 * awake: 1 with motes over the crystal, 0 without: it sleeps until tomorrow.
 */
export const doorMaterial = (picture) => new ShaderMaterial({
    uniforms: { ...shared, picture: { value: picture }, crystal: { value: crystalSheet() }, halfOf: { value: HALF }, sees: { value: WHOLE }, open: { value: 0 }, awake: { value: 1 }, seen: { value: 1 }, turn: { value: 0 } },
    vertexShader: `uniform vec2 right; uniform float time, turn, open; varying vec2 vUv; ${FAR} ${UPRIGHT}
        void main() {
            vec3 place = (modelMatrix * vec4(vec3(right * position.x, 0.0) + uprightAt(modelMatrix[3].xyz) * (position.y - ${FLOATS.above} + ${FLOATS.sways} * open * sin(time * 0.9 + turn)), 1.0)).xyz;
            vUv = vec2(position.x + 0.5, position.y);
            ${PLACE}
        }`,
    fragmentShader: `uniform float time, open, seen, awake, turn; uniform sampler2D crystal; varying vec2 vUv; ${HAZE} ${PORTAL}
        // the crystal stands on the ground, whatever the hole does; light goes slowly up and down in it
        vec4 shut(vec2 at) {
            vec2 on = vec2(at.x / ${CRYSTAL.size} + 0.5, at.y / ${CRYSTAL.size} + ${CRYSTAL.foot});
            vec4 c = on.x > 0.0 && on.x < 1.0 && on.y > 0.0 && on.y < 1.0 ? texture2D(crystal, on) : vec4(0.0);
            float beat = 0.5 + 0.5 * sin(time * 0.9 + turn), heart = smoothstep(0.42, 0.0, distance(on, vec2(0.47, 0.5))) * awake;
            vec3 paint = c.rgb / max(c.a, 0.01) * vec3(0.80, 0.97, 0.93) * mix(vec3(1.0), light, 0.75);
            vec4 made = vec4(airy(paint + GLOW * heart * (0.10 + 0.16 * beat), length(vSeen)) * c.a, c.a);
            for (int i = 0; i < ${CRYSTAL.motes}; i++) {
                float n = float(i), up = fract(time * (0.055 + 0.012 * mod(n, 3.0)) + n * 0.37 + turn), away = distance(at, vec2((0.06 + 0.10 * up) * sin(n * 2.4 + time * 0.45), 0.10 + 0.52 * up));
                float mote = smoothstep(0.021, 0.004, away) * sin(up * 3.1416) * awake;
                made += vec4(mix(COLD, WARM, 0.5 + 0.5 * sin(n * 1.9)) * mote, 0.6 * mote);
            }
            return made;
        }
        void main() {
            float shuts = 1.0 - smoothstep(0.2, 0.75, open);
            vec4 c = open > 0.02 ? portal((vUv - 0.5) / halfOf / open) : vec4(0.0);
            c = vec4(airy(c.rgb / max(c.a, 0.01), 0.35 * length(vSeen) * (1.0 - weather.z)) * c.a, c.a);
            if (shuts > 0.0) { vec4 low = shut(vec2(vUv.x - 0.5, vUv.y - ${FLOATS.above})) * shuts; c = low + c * (1.0 - min(low.a, 1.0)); }
            if (c.a < 0.004) discard;
            gl_FragColor = c * seen;
        }`,
    side: DoubleSide, transparent: true, premultipliedAlpha: true, depthWrite: false
});

const SHINE = `uniform float time; varying vec2 vUv;
    void main() {
        float far = length((vUv - 0.5) * 2.0), light = smoothstep(1.0, 0.0, far) * (0.34 + 0.05 * sin(time * 1.1));
        gl_FragColor = vec4(vec3(0.80, 1.0, 0.93) * light, light * 0.45);
    }`;
/** Its light on the ground below it, where a thing that stands has its shadow. */
export const portalShine = (vertex) => new ShaderMaterial({
    uniforms: { time: shared.time }, vertexShader: vertex, fragmentShader: SHINE, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
});
