// The way into the hollow world: a hole in thin air (public/art/things/portal.webp, by the same numbers as in scripts/paint-portal.py). The cavern behind it is seen
// as through water, threads of light wind round its rim, and sparks are drawn in. It moves with the pictures the map draws anyway and asks for none of its own.
import { ShaderMaterial, Vector2 } from 'three';
import { shared } from './materials.js';

const HALF = new Vector2(0.36, 0.385); // half of the opening, in shares of the picture; the rest is for the light around it
const CLEAR = 0.8; // so far from the middle the picture is only cavern, without the threads that are painted there for where nothing can be drawn

const FRAGMENT = `uniform sampler2D picture; uniform float time; uniform vec2 halfOf; varying vec2 vUv;
    const vec3 COLD = vec3(0.70, 0.97, 0.90), WARM = vec3(1.0, 0.90, 0.62), HAZE = vec3(0.80, 1.0, 0.93), DEEP = vec3(0.05, 0.20, 0.25);
    void main() {
        vec2 at = (vUv - 0.5) / halfOf;
        float far = length(at), turn = atan(at.y, at.x);
        if (far > 1.37) discard;
        float rim = 1.0 + 0.030 * sin(turn * 3.0 + time * 0.5) + 0.022 * sin(turn * 5.0 + 1.0 - time * 0.8) + 0.012 * sin(turn * 9.0 + 2.0 + time * 1.3);
        // the world behind: nearer to the rim it is drawn along with the threads
        float drag = far * far * 0.10 * sin(time * 0.5) + 0.02 * sin(far * 9.0 - time * 1.1);
        vec2 way = mat2(cos(drag), sin(drag), -sin(drag), cos(drag)) * at * ${CLEAR.toFixed(2)} * (1.0 + 0.012 * sin(time * 0.7 - far * 6.0));
        vec3 seen = texture2D(picture, 0.5 + way * halfOf).rgb;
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
        gl_FragColor = vec4(made + HAZE * halo, cover + halo);
    }`;

/** vertex: of the things at the lower edge (camp.js); texture: the painted hole. */
export const portalPaper = (texture, vertex) => new ShaderMaterial({
    uniforms: { time: shared.time, picture: { value: texture }, halfOf: { value: HALF } },
    vertexShader: vertex, fragmentShader: FRAGMENT, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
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
