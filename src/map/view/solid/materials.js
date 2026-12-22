// How the shapes of the 3D map are painted: small shaders without lights (the light is baked into the colours), all
// of them fading into the same haze. Colours are used as they are, without conversion.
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

// Shadows of clouds drift over land and houses: soft patches some hundred metres wide.
const CLOUDS = 'uniform float time; float clouds(vec2 at) { vec2 p = at / 95.0 - vec2(time * 0.05, time * 0.02); float n = sin(p.x + 1.3 * sin(p.y * 0.7)) * sin(p.y * 1.1 + 0.9 * sin(p.x * 0.6)); return 1.0 - 0.13 * smoothstep(0.15, 0.85, n); }';

/** The ground of one map piece. piece: [x0, y0, x1, y1], what lies beyond is left out. */
export function groundMaterial(brush, piece) {
    return new ShaderMaterial({
        uniforms: { ...shared, brush: { value: brush }, piece: { value: new Vector4(...piece) } },
        vertexShader: `attribute vec3 color; attribute float stroke; varying vec3 vColor; varying vec2 vAt; varying float vStroke; ${FAR}
            void main() { vColor = color; vAt = position.xy; vStroke = stroke; vec3 place = position; ${PLACE} }`,
        fragmentShader: `uniform sampler2D brush; uniform vec4 piece; varying vec3 vColor; varying vec2 vAt; varying float vStroke; ${HAZE} ${CLOUDS}
            void main() {
                if (vAt.x < piece.x || vAt.y < piece.y || vAt.x >= piece.z || vAt.y >= piece.w) discard;
                bool water = vStroke > 1.5 && vStroke < 2.5;
                vec4 fine = texture2D(brush, vAt / 34.0 + (water ? vec2(time * 0.012, sin(time * 0.5) * 0.01) : vec2(0.0)));
                float mark = vStroke < 0.5 ? fine.r : vStroke < 1.5 ? fine.g : water ? fine.b : 0.5;
                // large soft patches keep a wide meadow from looking like wallpaper
                float patchy = texture2D(brush, vAt / 260.0).g;
                gl_FragColor = vec4(hazed(vColor * (1.0 + (mark - 0.5) * 0.36) * (0.93 + 0.14 * patchy) * clouds(vAt)), 1.0);
            }`,
        side: DoubleSide, depthTest: false, depthWrite: false
    });
}

/** Houses. A wall is told by its uv: the height stands in v. Windows are painted onto it. */
export function houseMaterial(brush) {
    return new ShaderMaterial({
        uniforms: { ...shared, brush: { value: brush } },
        vertexShader: `attribute vec3 color; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vWall; ${FAR}
            void main() { vColor = color; vUv = uv; vAt = position.xy; vWall = abs(uv.y - position.z) < 0.01 ? 1.0 : 0.0; vec3 place = position; ${PLACE} }`,
        fragmentShader: `uniform sampler2D brush; varying vec3 vColor; uniform float lamps; varying vec2 vUv; varying vec2 vAt; varying float vWall; ${HAZE} ${CLOUDS}
            void main() {
                float lamp = 0.0;
                vec3 c = vColor * (0.9 + 0.2 * texture2D(brush, vUv / 9.0).r);
                if (vWall > 0.99) {
                    // a window every 3 m along the wall and on every floor; far away they fade before they flicker
                    vec2 in3 = vec2(fract(vUv.x / 3.0), fract(vUv.y / 3.0));
                    vec2 pane = smoothstep(vec2(0.30, 0.34), vec2(0.34, 0.38), in3) * (1.0 - smoothstep(vec2(0.66, 0.74), vec2(0.70, 0.78), in3));
                    float near = 1.0 - smoothstep(160.0, 420.0, length(vSeen));
                    float glass = pane.x * pane.y * near;
                    c = mix(c, c * vec3(0.52, 0.60, 0.72), glass * 0.85);
                    // in the evening somebody is at home behind every other window
                    float home = fract(sin(dot(floor(vUv / 3.0), vec2(12.99, 78.23))) * 4375.5);
                    lamp = glass * lamps * step(0.5, home) * (1.0 - far());
                } else {
                    // rows of tiles
                    c *= 0.95 + 0.1 * texture2D(brush, vUv / 14.0).b;
                }
                gl_FragColor = vec4(mix(hazed(c * clouds(vAt)), vec3(1.0, 0.84, 0.50), lamp), 1.0);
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
export function skyMaterial(brush) {
    return new ShaderMaterial({
        uniforms: { ...shared, brush: { value: brush } },
        vertexShader: 'varying vec3 vTo; void main() { vTo = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }',
        fragmentShader: `uniform sampler2D brush; uniform vec3 haze, blue, light; uniform float time, lamps; varying vec3 vTo;
            void main() {
                vec3 to = normalize(vTo); float up = max(to.z, 0.0);
                vec3 c = mix(haze, blue, smoothstep(0.0, 0.45, up));
                vec2 at = to.xy / (up + 0.18);
                float cloud = texture2D(brush, at * 0.11 + time * 0.0006).g * 0.6 + texture2D(brush, at * 0.23).r * 0.4;
                c = mix(c, light, smoothstep(0.50, 0.62, cloud) * smoothstep(0.02, 0.2, up) * mix(0.75, 0.25, lamps));
                // stars come out with the lamps
                vec2 field = at * 26.0; vec2 one = floor(field);
                float star = fract(sin(dot(one, vec2(41.3, 289.1))) * 4375.5);
                c += vec3(1.0, 0.95, 0.8) * step(0.93, star) * (1.0 - smoothstep(0.05, 0.16, length(fract(field) - 0.5))) * smoothstep(0.7, 1.0, lamps) * smoothstep(0.05, 0.25, up);
                gl_FragColor = vec4(c, 1.0);
            }`,
        side: BackSide, depthTest: false, depthWrite: false
    });
}
