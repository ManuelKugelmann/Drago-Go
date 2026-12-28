// The horn a beak is made of (`beak` in data/dragonSnouts.js), drawn over the skin of its snout: farther back along the lips than on its bridge, dark at its tip, with its nostril and a thin line where the skin ends.
export const BEAKED = `
uniform vec4 beakTone, beakAt; // colour of the horn, how much there is of it; from there to there ahead, the height of its lips, how high it is over them
float beak = 0.;
vec3 beaked(vec3 c, vec3 n) {
    float high = (vAt.y - beakAt.z) / beakAt.w, u = (vAt.x - beakAt.x) / (beakAt.y - beakAt.x) - .42 * smoothstep(.15, 1.1, abs(high)) + .05 * sin(high * 5.), soft = fwidth(u) + 1e-4;
    beak = smoothstep(-soft, soft, u) * beakTone.a;
    vec3 horn = beakTone.rgb * mix(1.10, .50, smoothstep(.30, 1.05, u + .12 * high)) * (1. + .022 * sin(u * 30. + high));
    horn = mix(horn, vec3(1., .97, .92), .26 * smoothstep(.42, .40, abs(high - .62 + .35 * u)) * smoothstep(.10, .0, abs(high - .80 + .45 * u)) * smoothstep(.02, .16, u) * smoothstep(.95, .6, u)); // a soft light along it
    float hole = length((vec2(u, high) - vec2(.20, .46)) * vec2(1., .62) * mat2(.94, -.34, .34, .94) * vec2(1., 2.1)) - .085;
    horn = mix(horn, horn * .22, 1. - smoothstep(-soft, soft, hole));
    c = mix(c, c * .62, smoothstep(-.16, 0., u) * (1. - beak) * beakTone.a * .7); // the skin sinks in where it meets the horn
    return mix(c, mix(horn, horn * .45, smoothstep(.05, .0, u)), beak);
}`;
