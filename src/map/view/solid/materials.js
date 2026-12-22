// How the shapes of the 3D map are painted: small shaders without lights (the light is baked into the colours), all
// of them fading into the same haze. Colours are used as they are, without conversion.
import { REPEAT_M, SURFACE, WINDOW_M } from '../../three/surfaces.js';
import { BackSide, CustomBlending, DoubleSide, OneFactor, ShaderMaterial, Vector2, Vector3, Vector4, ZeroFactor } from 'three';

/** Shared by all materials; the view sets them once per picture. */
export const shared = {
    time: { value: 0 },
    // the light of the day (three/daylight.js)
    haze: { value: new Vector3() },
    light: { value: new Vector3() },
    blue: { value: new Vector3() },
    lamps: { value: 0 },
    hazeAt: { value: new Vector2(380, 900) },
    /** The direction "to the right" on the ground, as the eye sees it: upright pictures turn to it. */
    right: { value: new Vector2(1, 0) },
    /** Upright pictures grow by this when they are seen from above, so they do not look squashed. */
    lift: { value: 1 }
};

// The way to the eye is measured for every point: across a large triangle it cannot be told from its corners.
const FAR = 'varying vec3 vSeen;';
const PLACE = 'vec4 seen = viewMatrix * modelMatrix * vec4(place, 1.0); vSeen = seen.xyz; gl_Position = projectionMatrix * seen;';
const HAZE = 'uniform vec3 haze, light; uniform vec2 hazeAt; varying vec3 vSeen; float far() { return smoothstep(hazeAt.x, hazeAt.y, length(vSeen)); } vec3 hazed(vec3 c) { return mix(c * light, haze, far()); }';

// The painting of a surface as a factor: middle grey is 1. Seen once more much larger and turned, so a wide meadow does
// not look like wallpaper.
const SKIN = `precision highp sampler2DArray; uniform sampler2DArray skins; uniform float repeat[${REPEAT_M.length}];
    vec3 skin(float surface, vec2 at) {
        vec2 fine = at / repeat[int(surface)];
        vec3 wide = texture(skins, vec3(vec2(fine.x * 0.8 - fine.y * 0.6, fine.x * 0.6 + fine.y * 0.8) * 0.19, surface)).rgb;
        // the strokes a little stronger than they are painted
        return max(vec3(0.0), 1.0 + (texture(skins, vec3(fine, surface)).rgb * 2.0 - 1.0) * 1.35) * (0.62 + 0.76 * dot(wide, vec3(0.3333)));
    }`;
const skinned = (skins) => ({ ...shared, skins: { value: skins }, repeat: { value: REPEAT_M } });

// Shadows of clouds drift over land and houses: soft patches some hundred metres wide.
const CLOUDS = 'uniform float time; float clouds(vec2 at) { vec2 p = at / 95.0 - vec2(time * 0.05, time * 0.02); float n = sin(p.x + 1.3 * sin(p.y * 0.7)) * sin(p.y * 1.1 + 0.9 * sin(p.x * 0.6)); return 1.0 - 0.13 * smoothstep(0.15, 0.85, n); }';

/** The ground of one map piece. piece: [x0, y0, x1, y1], what lies beyond is left out. */
export function groundMaterial(skins, piece) {
    return new ShaderMaterial({
        uniforms: { ...skinned(skins), piece: { value: new Vector4(...piece) } },
        vertexShader: `attribute vec3 color; attribute float surface; varying vec3 vColor; varying vec2 vAt; varying float vSurface; ${FAR}
            void main() { vColor = color; vAt = position.xy; vSurface = surface; vec3 place = position; ${PLACE} }`,
        fragmentShader: `uniform vec4 piece; varying vec3 vColor; varying vec2 vAt; varying float vSurface; ${HAZE} ${SKIN} ${CLOUDS}
            void main() {
                if (vAt.x < piece.x || vAt.y < piece.y || vAt.x >= piece.z || vAt.y >= piece.w) discard;
                float surface = floor(vSurface + 0.5);
                vec2 at = surface == ${SURFACE.water}.0 ? vAt + vec2(time * 0.35, sin(time * 0.5) * 0.4) : vAt;
                gl_FragColor = vec4(hazed(vColor * skin(surface, at) * clouds(vAt)), 1.0);
            }`,
        side: DoubleSide, depthTest: false, depthWrite: false
    });
}

/** Houses: painted walls with windows, tiled roofs, plain lids. */
export function houseMaterial(skins) {
    return new ShaderMaterial({
        uniforms: skinned(skins),
        vertexShader: `attribute vec3 color; attribute float surface; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; ${FAR}
            void main() { vColor = color; vUv = uv; vAt = position.xy; vSurface = surface; vec3 place = position; ${PLACE} }`,
        fragmentShader: `uniform float lamps; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; ${HAZE} ${SKIN} ${CLOUDS}
            void main() {
                float surface = floor(vSurface + 0.5);
                if (surface != ${SURFACE.wall}.0) { gl_FragColor = vec4(hazed(vColor * skin(surface, vUv) * clouds(vAt)), 1.0); return; }
                // the painting has four floors; above them the upper three come again, for there is only one ground floor
                vec2 at = vUv; if (at.y >= ${WINDOW_M * 4}.0) at.y = ${WINDOW_M}.0 + mod(at.y - ${WINDOW_M}.0, ${WINDOW_M * 3}.0);
                vec2 grain = vUv / ${WINDOW_M * 4}.0;
                vec4 painted = textureGrad(skins, vec3(at / ${WINDOW_M * 4}.0, surface), dFdx(grain), dFdy(grain));
                // in the evening somebody is at home behind every other window
                float home = fract(sin(dot(floor(vUv / ${WINDOW_M}.0), vec2(12.99, 78.23))) * 4375.5);
                float lamp = painted.a * lamps * step(0.45, home) * (1.0 - far());
                gl_FragColor = vec4(mix(hazed(vColor * painted.rgb * 2.24 * clouds(vAt)), vec3(1.0, 0.84, 0.50), lamp), 1.0);
            }`,
        side: DoubleSide
    });
}

/** Upright pictures from the plant sheet, one per entry of the attribute spot (x, y, height, cell). */
export function plantMaterial(sheet, side) {
    return new ShaderMaterial({
        uniforms: { ...shared, sheet: { value: sheet } },
        vertexShader: `attribute vec4 spot; uniform vec2 right; uniform float lift, time; varying vec2 vUv; ${FAR}
            void main() {
                float sway = sin(time * 1.3 + spot.x * 0.21 + spot.y * 0.17) * 0.018 * position.y;
                vec3 place = vec3(spot.xy + right * (position.x + sway) * spot.z, position.y * spot.z * lift);
                vec2 cell = vec2(mod(spot.w, ${side}.0), floor(spot.w / ${side}.0));
                vUv = vec2((cell.x + 0.5 + position.x) / ${side}.0, 1.0 - (cell.y + 1.0 - position.y) / ${side}.0);
                ${PLACE}
            }`,
        fragmentShader: `uniform sampler2D sheet; varying vec2 vUv; ${HAZE}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0);
                // in the full haze nothing is left to be seen of it
                if (a < 0.05 || length(vSeen) > hazeAt.y) discard;
                gl_FragColor = vec4(hazed(c.rgb / max(c.a, 0.01)), a);
            }`,
        side: DoubleSide, alphaToCoverage: true,
        // the soft edge decides how much of the point is covered; the picture itself stays solid, or the page shines through
        blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor
    });
}

/** The soft shadow at the foot of every plant; same attribute spot. */
export function shadowMaterial() {
    return new ShaderMaterial({
        uniforms: shared,
        vertexShader: `attribute vec4 spot; varying vec2 vUv; ${FAR}
            void main() { vUv = position.xy * 2.0; vec3 place = vec3(spot.xy + vec2(0.10, -0.12) * spot.z + position.xy * vec2(0.85, 0.7) * spot.z, 0.0); ${PLACE} }`,
        fragmentShader: `varying vec2 vUv; ${HAZE}
            void main() { float a = 0.30 * (1.0 - smoothstep(0.35, 1.0, length(vUv))) * (1.0 - smoothstep(hazeAt.x, hazeAt.y, length(vSeen))); if (a < 0.01) discard; gl_FragColor = vec4(0.16, 0.22, 0.12, a); }`,
        transparent: true, depthWrite: false
    });
}

/** One upright figure (a dragon). picture: a film strip of `frames` pictures side by side. */
export function figureMaterial(picture) {
    return new ShaderMaterial({
        uniforms: { ...shared, picture: { value: picture }, film: { value: new Vector2(0, 1) }, foot: { value: 0 }, bounce: { value: new Vector2(1, 0) }, glow: { value: 0 } },
        vertexShader: `uniform vec2 right, film, bounce; uniform float lift, foot; varying vec2 vUv; ${FAR}
            void main() {
                // bounce: how high it is stretched, and how far it hops off the ground (share of its height)
                vec3 place = vec3(right * position.x / sqrt(bounce.x), ((position.y - foot) * bounce.x + bounce.y) * lift);
                vUv = vec2((film.x + 0.5 + position.x) / film.y, position.y);
                ${PLACE}
            }`,
        fragmentShader: `uniform sampler2D picture; uniform float glow; varying vec2 vUv; ${HAZE}
            void main() {
                vec4 c = texture2D(picture, vUv);
                if (c.a < 0.02) discard;
                vec3 lit = c.rgb / max(c.a, 0.01);
                // a dragon stays clear to see, also at night
                gl_FragColor = vec4(mix((lit + glow * vec3(0.10, 0.07, 0.0)) * mix(vec3(1.0), light, 0.4), haze, far()), c.a);
            }`,
        side: DoubleSide, transparent: true, depthWrite: false
    });
}

/** Something flat and see-through on the ground: the reach, the place of the child. above: seen through houses, too. */
export function flatMaterial(color, alpha, above = false) {
    return new ShaderMaterial({
        uniforms: { ...shared, color: { value: new Vector4(...color, alpha) } },
        vertexShader: `${FAR} void main() { vec3 place = position; ${PLACE} }`,
        fragmentShader: `uniform vec4 color; ${HAZE} void main() { gl_FragColor = vec4(mix(color.rgb, haze, far()), color.a); }`,
        side: DoubleSide, transparent: true, depthTest: !above, depthWrite: false
    });
}

/** The sky: from the haze at the rim of the world up into the blue, with a few soft clouds. */
export function skyMaterial(skins) {
    return new ShaderMaterial({
        uniforms: { ...shared, skins: { value: skins } },
        vertexShader: 'varying vec3 vTo; void main() { vTo = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }',
        fragmentShader: `precision highp sampler2DArray; uniform sampler2DArray skins; uniform vec3 haze, blue, light; uniform float time, lamps; varying vec3 vTo;
            void main() {
                vec3 to = normalize(vTo); float up = max(to.z, 0.0);
                vec3 c = mix(haze, blue, smoothstep(0.0, 0.45, up));
                vec2 at = to.xy / (up + 0.18);
                float cloud = texture(skins, vec3(at * 0.34 + time * 0.0006, ${SURFACE.sky}.0)).r;
                c = mix(c, light, cloud * smoothstep(0.02, 0.2, up) * mix(0.85, 0.25, lamps));
                // stars come out with the lamps
                vec2 field = at * 26.0; vec2 one = floor(field);
                float star = fract(sin(dot(one, vec2(41.3, 289.1))) * 4375.5);
                c += vec3(1.0, 0.95, 0.8) * step(0.93, star) * (1.0 - smoothstep(0.05, 0.16, length(fract(field) - 0.5))) * smoothstep(0.7, 1.0, lamps) * smoothstep(0.05, 0.25, up);
                gl_FragColor = vec4(c, 1.0);
            }`,
        side: BackSide, depthTest: false, depthWrite: false
    });
}
