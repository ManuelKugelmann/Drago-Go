// Scales, stone, folds and bark on the skin of a painted dragon (src/data/dragonHides.js): a small picture of heights that hangs on the painting,
// counted from the dragon's feet, so it moves with the body and goes on from part to part. It shades the skin, it never shines.
// Lines, belly, wings and horns stay as painted, the face almost; where the dragon is small the picture fades by itself.
import { COLOURS } from '../../../data/dragonColours.js';
import { HIDES, KINDS, SHOWN } from '../../../data/dragonHides.js';
import { sizeOf } from '../../../unpacked.js';
import { rgbOf } from '../colours.js';
import { hasRelief } from './relief.js';

const PLACE = 3; // the texture unit, beside the painting, the colours and the forms
const LEAST = 110; // px of a dragon: in a smaller one nothing of it is seen
const GREY = [0.213, 0.715, 0.072];
const hides = new WeakMap(); // painting -> its numbers for the shader
let heights = null, asked = null;

/** Loads the picture of the heights, its four channels as they are: alpha is a skin like the others. */
async function load() {
    const answer = await fetch(`${import.meta.env.BASE_URL}art/dragons/hides.png`);
    if (!answer.ok) throw new Error(`no skins: ${answer.status}`);
    heights = await createImageBitmap(await answer.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
}
/** -> a promise; without that picture the dragons are smooth */
const hidesReady = () => (asked ??= load().catch(() => { asked = null; }));

/** From now on this painting has the skin of its species. tall: how large the dragon is in it, share of the picture's height. -> a promise */
export function giveHide(painting, species, tall) {
    const hide = HIDES[species];
    if (!SHOWN || !hide || !painting) return Promise.resolve();
    const [wide, high] = sizeOf(painting), size = hide.size / tall, own = rgbOf(COLOURS[species].body), bright = own.reduce((sum, value, i) => sum + value * GREY[i], 0);
    hides.set(painting, { across: [(size * wide) / high, size], kind: KINDS.map((kind) => Number(kind === hide.kind)), own: own.map((value) => value / bright), deep: hide.deep });
    return hidesReady();
}

export const HIDE_UNIFORMS = ['u_hides', 'u_hide', 'u_hideKind', 'u_hideAcross', 'u_hideOwn'];

// u_hide: how clearly it is seen, 0: smooth. u_hideAcross: how often it lies on the whole picture, u_hideOwn: the colour of the body without its brightness
export const HIDE_DECLARED = `
uniform sampler2D u_hides;
uniform float u_hide;
uniform vec4 u_hideKind;
uniform highp vec2 u_hideAcross;
uniform vec3 u_hideOwn;
const highp mat2 ASLANT = mat2(0.819, 0.574, -0.574, 0.819); // scales point to the tail and down
// color, painted: with their a in them
vec3 hidden(vec3 color, vec4 painted, highp vec2 uv) {
    highp vec2 at = ASLANT * ((uv - u_feet) * u_hideAcross);
    float here = dot(texture(u_hides, at), u_hideKind), above = dot(texture(u_hides, at + vec2(0.012, -0.016)), u_hideKind);
    float patches = smoothstep(0.38, 0.62, texture(u_hides, at * 0.13 + 0.37, 1.5).g);
    vec3 paint = painted.rgb / max(painted.a, 0.01);
    float bright = dot(paint, vec3(0.213, 0.715, 0.072));
    float skin = (1.0 - smoothstep(0.16, 0.42, distance(paint / max(bright, 0.05), u_hideOwn))) * smoothstep(0.1, 0.3, bright) * (1.0 - smoothstep(0.82, 0.95, bright));
    float face = smoothstep(0.17, 0.42, length((gl_FragCoord.xy - u_head.xy) * u_head.z));
    return color * (1.0 + u_hide * skin * mix(0.18, 1.0, face) * mix(0.45, 1.0, patches) * clamp(0.75 * (here - 0.5) + 0.9 * (here - above), -0.5, 0.3));
}`;

function textureOf(gl, image) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); // it goes on over its edges, as textures do by themselves
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
}

/** What is painted from now on, off this painting, has its skin, unless an element makes something else of it. -> how clearly it is seen, 0: smooth */
export function hide(tool, painting, element) {
    const { gl, uniform, tall } = tool, own = heights && tall >= LEAST && !hasRelief({ element }) && hides.get(painting), deep = own ? own.deep : 0;
    gl.uniform1f(uniform.u_hide, deep);
    if (!deep) return 0;
    gl.activeTexture(gl.TEXTURE0 + PLACE);
    gl.bindTexture(gl.TEXTURE_2D, tool.hides ??= textureOf(gl, heights));
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(uniform.u_hides, PLACE);
    gl.uniform4fv(uniform.u_hideKind, own.kind);
    gl.uniform2fv(uniform.u_hideAcross, own.across);
    gl.uniform3fv(uniform.u_hideOwn, own.own);
    return deep;
}
