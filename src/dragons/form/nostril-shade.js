// The nostrils of a dragon as a 3D form, for its shader (shade.js): the painted ones are gone over with the skin beside them, others are drawn on the rounding of its nose (data/dragonNostrils.js).
import { Vector3, Vector4 } from 'three';
import { NOSTRILS } from '../../data/dragonNostrils.js';

const FAR = [9, 9, 9]; // nowhere on it

/** species: whose form it is -> uniforms; one without nostrils of its own keeps what is painted */
export function nostrilsOf(species) {
    const { was = [...FAR, 1], tone = [0, 0, 0], at = FAR } = NOSTRILS[species] ?? {};
    return { nostrilWas: { value: new Vector4(...was) }, nostrilTone: { value: new Vector3(...tone) }, nostrilAt: { value: new Vector3(...at) } };
}

export const NOSTRIL = `
uniform vec4 nostrilWas;
uniform vec3 nostrilTone, nostrilAt;
vec3 healed(vec3 raw) { return mix(raw, nostrilTone, smoothstep(2.6, 1.8, distance(vec3(vAt.xy, abs(vAt.z)), nostrilWas.xyz) / nostrilWas.w)); }
vec3 breathing(vec3 c) {
    vec3 d = vec3(vAt.xy, abs(vAt.z)) - nostrilAt;
    if (dot(d, d) > .0012) return c;
    vec2 e = vec2(dot(d, vec3(-.616, .0, .788)), dot(d, vec3(-.380, .876, -.297))) * mat2(.87, .50, -.50, .87); // along it, out and up; across it
    float along = e.x / .0105, high = (e.y - .0016 * along * along) / (.0060 * (1. - .42 * clamp(along, -1., 1.))), far = length(vec2(along, high)), soft = max(fwidth(far), .06);
    c *= 1. - .16 * smoothstep(2.3, 1., far) * smoothstep(-.4, 1., high); // its wing goes over it
    c *= 1. + .12 * smoothstep(1.9, 1.15, far) * smoothstep(.0, -.8, high); // and light lies on the rim under it
    return mix(c, c * mix(vec3(.46, .32, .34), vec3(.20, .13, .17), smoothstep(-.9, .3, high)), smoothstep(1. + soft, 1. - soft, far));
}`;
