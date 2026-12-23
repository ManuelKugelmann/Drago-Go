// The forms of a painted dragon on the graphics card: one channel of heights (scripts/puff-dragons.py) gives the slope of a
// spot (from its neighbours), and whether it lies in a fold or stands out (from a blurred copy of itself). What an element
// makes of that is data (src/data/dragonRelief.js).
import { RELIEF } from '../../../data/dragonRelief.js';
import { sizeOf } from '../../../unpacked.js';
import { LIGHT_DECLARED } from './light.js';

const STEEP = 0.039; // how high the forms are, share of the dragon's height
const PLACE = 2; // the texture unit, beside the painting and the colours
const reliefs = new WeakMap(); // painting -> { image, tall }

/** Whether this look needs the heights. */
export const hasRelief = (look) => Object.hasOwn(RELIEF, look?.element ?? '');

/** From now on this painting has forms. heights: its picture of heights, laid out alike; tall: how large the dragon is in it, share of the picture's height. */
export function giveRelief(painting, heights, tall) {
    reliefs.set(painting, { image: heights, tall: tall * sizeOf(heights)[1] });
}

export const RELIEF_UNIFORMS = ['u_shaped', 'u_heights', 'u_steep', 'u_forms', 'u_fold', 'u_proud', 'u_sheen', 'u_rainbow', 'u_feet'];

// u_steep: 0 without forms. u_shaped: 1 if an element makes something of them. u_rainbow: how strong its colours run along the body, u_feet: where in the picture the dragon's feet are, or would be: from there they are counted, so they go on from part to part. u_forms: light, dark, bands, how small the sheen is. u_fold, u_proud, u_sheen: colour and how much.
export const RELIEF_DECLARED = `
uniform highp sampler2D u_heights;
uniform highp float u_steep;
uniform float u_shaped;
uniform vec4 u_forms;
uniform vec4 u_fold;
uniform vec4 u_proud;
uniform vec4 u_sheen;
uniform float u_rainbow;
uniform highp vec2 u_feet;
const highp vec3 LAMP = vec3(-0.452, 0.602, 0.658), SHINE = vec3(-0.24, 0.34, 0.909);
// Which way the skin faces: x to the right, y up on the screen, z towards us. rise: how fast it rises per texel, level: which smaller copy was looked at, wide: how far apart. softer: so many copies further on, where the small lines do not count
highp vec3 bent(highp vec2 uv, highp mat2 across, float softer, out highp vec2 rise, out highp float level, out highp float wide) {
    highp vec2 size = vec2(textureSize(u_heights, 0));
    // texels to the right and up on the screen, and how many of them one point covers: a small picture takes a smaller copy
    highp mat2 texels = mat2(across[0] * size, across[1] * size);
    highp float many = sqrt(abs(determinant(texels))) + 0.0001;
    level = max(0.0, log2(many)) + softer;
    wide = 1.25 * exp2(level);
    highp vec2 off = wide / size;
    rise = vec2(textureLod(u_heights, uv + vec2(off.x, 0.0), level).r - textureLod(u_heights, uv - vec2(off.x, 0.0), level).r,
        textureLod(u_heights, uv + vec2(0.0, off.y), level).r - textureLod(u_heights, uv - vec2(0.0, off.y), level).r) / (2.0 * wide);
    return normalize(vec3(-vec2(dot(rise, texels[0]), dot(rise, texels[1])) / many * u_steep, 1.0));
}
// painted: the colour of the painting itself, color: what the table made of it
vec3 formed(vec3 color, vec3 painted, highp vec2 uv, highp mat2 across) {
    highp vec2 size = vec2(textureSize(u_heights, 0)), rise;
    highp float level, wide;
    highp vec3 normal = bent(uv, across, 0.0, rise, level, wide);
    highp float here = textureLod(u_heights, uv, level).r;
    // the blurred copy is coarse: eight looks round about hide its steps
    highp float around = 0.0;
    for (int i = 0; i < 8; i++) { float turn = 0.785398 * float(i); around += textureLod(u_heights, uv + (i % 2 == 0 ? 2.6 : 5.2) * (1.0 + 0.5 * level) * vec2(cos(turn), sin(turn)) / size, 1.5 + 0.5 * level).r; }
    highp float raised = here - around / 8.0;
    // Between a painted line and the skin lie colours that are neither: the table may take them for horn. Where that gives another hue than
    // the skin uphill has, away from the line, they get the colour of that skin, and stay as dark as they are painted.
    if (u_worn > 0.5 && here < 0.48) {
        const vec3 GREY = vec3(0.213, 0.715, 0.072);
        vec4 uphill = texture(u_picture, uv + normalize(rise + 0.00001) * 3.2 * max(1.0, wide) / size);
        vec3 bare = uphill.rgb / max(0.01, uphill.a), skinned = dressed(bare);
        float share = dot(painted, GREY) / max(0.02, dot(bare, GREY)), same = dot(normalize(color - dot(color, GREY) + 0.0001), normalize(skinned - dot(skinned, GREY) + 0.0001));
        color = mix(color, skinned * share, step(0.9, uphill.a) * (1.0 - smoothstep(0.32, 0.48, here)) * (1.0 - smoothstep(0.8, 0.97, share)) * (1.0 - smoothstep(0.2, 0.8, same)));
    }
    float bright = dot(color, vec3(0.213, 0.715, 0.072)), skin = smoothstep(0.14, 0.34, bright), fold = clamp(-7.0 * raised, 0.0, 1.0), proud = clamp(9.0 * raised - 0.08, 0.0, 1.0);
    // the painted line is the lowest place: it stays as it is, whatever the table took it for, and what glows begins inside of it
    float inner = smoothstep(0.16, 0.34, here), line = max(1.0 - smoothstep(0.08, 0.24, here), smoothstep(0.55, 0.9, fold)) * (1.0 - smoothstep(0.4, 0.56, dot(painted, vec3(0.213, 0.715, 0.072))));
    float beside = fold * (1.0 - smoothstep(0.45, 0.85, fold)) * 1.6 * inner;

    if (u_rainbow > 0.0) {
        highp vec2 at = (uv - u_feet) * size * ${STEEP} / u_steep; // in heights of the dragon
        highp float turn = 6.2832 * (0.8 * at.x + 0.62 * at.y) + 0.6 * normal.x;
        color *= 1.0 - u_rainbow * skin * (0.5 - 0.5 * vec3(cos(turn), cos(turn - 2.094), cos(turn + 2.094)));
    }
    color *= 1.0 - u_forms.y * fold;
    color *= 1.0 + u_forms.x * (dot(normal, LAMP) - LAMP.z);
    color = mix(color, u_fold.rgb, min(1.0, u_fold.a * beside * skin));
    color = mix(color, u_proud.rgb, u_proud.a * proud * skin * inner);
    color += u_sheen.rgb * (u_sheen.a * skin * max(0.0, pow(max(0.0, dot(normal, SHINE)), u_forms.w) - pow(SHINE.z, u_forms.w)));
    return mix(clamp(color * (1.0 + u_forms.z * sin(3.0 * normal.x - 7.0 * normal.y)), 0.0, 1.0), 0.75 * painted, line);
}${LIGHT_DECLARED}`;

const none = [0, 0, 0, 0], colourOf = ([hex, much]) => [...[1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255), much];
const numbers = Object.fromEntries(Object.entries(RELIEF).map(([element, { light = 0, dark = 0, bands = 0, rainbow = 0, fold, proud, sheen }]) => [element, {
    u_rainbow: [rainbow],
    u_forms: [light, dark, bands, sheen?.[2] ?? 1], u_fold: fold ? colourOf(fold) : none, u_proud: proud ? colourOf(proud) : none, u_sheen: sheen ? colourOf(sheen) : none,
}]));

function textureOf(gl, image) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
}

/** What is painted from now on, off this painting, has the forms of this element, or just those that a light needs (light.js). -> how steep they are, 0: it has none */
export function form({ gl, uniform, heights, lit }, painting, element) {
    const shaped = Object.hasOwn(numbers, element ?? ''), relief = (shaped || lit) && reliefs.get(painting), steep = relief ? STEEP * relief.tall : 0;
    gl.uniform1f(uniform.u_steep, steep);
    if (!steep) return 0;
    gl.activeTexture(gl.TEXTURE0 + PLACE);
    gl.bindTexture(gl.TEXTURE_2D, heights.get(relief.image, () => textureOf(gl, relief.image)));
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1f(uniform.u_shaped, shaped ? 1 : 0);
    if (shaped) for (const [name, values] of Object.entries(numbers[element])) gl[`uniform${values.length}fv`](uniform[name], values);
    return steep;
}
