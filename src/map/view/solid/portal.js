// The light in the gate to the hollow world (public/art/things/portal.webp, scripts/paint-portal.py): what is seen in its opening turns slowly like water, a spiral of
// light runs into it and sparks rise. It moves with the pictures the map draws anyway and asks for none of its own.
import { ShaderMaterial, Vector4 } from 'three';
import { shared } from './materials.js';

const OPENING = new Vector4(0.245, 0.222, 0.78, 0.868); // left, top, right, bottom in shares of the picture, as the script says

const FRAGMENT = `uniform sampler2D picture; uniform vec3 light; uniform float time; uniform vec4 opening; varying vec2 vUv;
    void main() {
        vec2 middle = (opening.xy + opening.zw) * 0.5, half_ = (opening.zw - opening.xy) * 0.5, at = (vUv - middle) / half_;
        float r = at.y < -0.05 ? length(vec2(at.x, (at.y + 0.05) / 0.95)) : abs(at.x), inside = smoothstep(1.0, 0.84, r) * smoothstep(1.0, 0.9, at.y);
        float far = length(at * vec2(1.0, 0.9)), near = max(0.0, 1.0 - far), turn = near * near * (0.9 * sin(time * 0.45) + 0.35) + 0.05 * sin(time * 0.9 - far * 6.0);
        vec2 turned = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * at * (0.94 + 0.03 * sin(time * 0.7 - far * 5.0));
        vec4 still = texture2D(picture, vUv);
        if (still.a < 0.01) discard;
        vec3 world = texture2D(picture, middle + turned * half_).rgb;
        float arm = 0.5 + 0.5 * sin(atan(at.y, at.x) * 2.0 + far * 8.0 - time * 1.5);
        world += vec3(0.42, 0.75, 0.66) * (smoothstep(0.55, 1.0, arm) * near * 0.4 + near * near * (0.2 + 0.05 * sin(time * 1.3)));
        for (int i = 0; i < 6; i++) {
            float n = float(i), up = fract(time * (0.09 + 0.02 * n) + n * 0.37);
            vec2 apart = (at - vec2(sin(n * 2.4 + time * 0.4 + up * 3.0) * 0.6, 0.85 - up * 1.7)) * vec2(1.0, 1.2);
            world += vec3(0.95, 1.0, 0.82) * smoothstep(0.075, 0.0, length(apart)) * sin(up * 3.1416);
        }
        // its light lies on the stones around it, by night above all
        float lit = smoothstep(1.55, 0.95, r) * smoothstep(1.7, 0.9, at.y) * (1.0 - inside);
        vec3 stones = still.rgb * (light + vec3(0.30, 0.62, 0.55) * lit * (1.25 - min(1.0, dot(light, vec3(0.333)))));
        gl_FragColor = vec4(mix(stones, world * still.a, inside), still.a);
    }`;

/** vertex: of the things at the lower edge (camp.js); texture: the painted gate. */
export const portalPaper = (texture, vertex) => new ShaderMaterial({
    uniforms: { light: shared.light, time: shared.time, picture: { value: texture }, opening: { value: OPENING } },
    vertexShader: vertex, fragmentShader: FRAGMENT, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
});
