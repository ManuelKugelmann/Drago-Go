// The lanterns in the scene (three/lanterns.js says where, three/lantern-form.js what they are made of): all posts are one call, all lights another one, and on the ground lies the shadow of a post by
// day or the light of its lamp. In thick air the light is large and soft, and one sees how it falls down from the lamp.
import { AdditiveBlending, BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three';
import { PART, lanternForm } from '../../three/lantern-form.js';
import { LANTERNS_AGAIN_M, LANTERNS_M, MOST_LANTERNS, POSTS_M } from '../../three/lanterns.js';
import { LIGHT } from '../../three/light.js';
import { shadowWay } from '../../three/shadows.js';
import { CLOUDS, FAR, HAZE, LAND, ONCE, PLACE, VEIL, shared } from './materials.js';

/** Metres: over so much the last ones fade; how wide the light is where it leaves the lamp and on the ground; how far it lies on the ground. */
const FADES_M = 50, CONE_M = [0.3, 2.3], POOL_M = 5.2;
/** So many metres nearer to the eye than they are, or the ground would cut them off: the light around a lamp, and what lies on the ground. */
const BEFORE_M = 3, ON_GROUND_M = 1.5;
const ON_MS = 700;
const float = (number) => number.toFixed(3);

// spot: x, y, the direction to the way, 0..1 its own. shown: from here to there, metres from the child, they fade; up: how far they have come up since the land is there
const SPOT = `attribute vec4 spot; uniform vec3 reach; uniform vec2 shown; uniform float up; ${FAR} ${LAND}
    float there() { return up * stands(spot.xy) * (1.0 - smoothstep(shown.x, shown.y, distance(spot.xy, reach.xy))); }
    float size() { return 0.94 + 0.12 * spot.w; }
    vec2 way() { return vec2(cos(spot.z), sin(spot.z)); }`;
/** What has its place in the picture is held against the depth of the others as if it were nearer. */
const nearer = (metres) => `float before = max(gl_Position.w - ${float(metres)}, gl_Position.w * 0.5); gl_Position.z = (projectionMatrix[3][2] - projectionMatrix[2][2] * before) / before * gl_Position.w;`;
const NONE = 'gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return;';

const postMaterial = (own) => new ShaderMaterial({
    uniforms: { ...shared, ...own, sun: { value: new Vector3(...LIGHT) } },
    vertexShader: `attribute vec3 face, color; attribute vec2 part; uniform vec3 sun; varying vec3 vColor; varying vec2 vPart, vAt; varying float vUp; ${SPOT}
        void main() {
            float much = there(); if (much < 0.01) { ${NONE} }
            vec2 to = way(), side = vec2(-to.y, to.x);
            vec3 out_ = vec3(to * face.x + side * face.y, face.z);
            vColor = color * (0.74 + 0.42 * max(0.0, dot(out_, sun))); vPart = part; vAt = spot.xy; vUp = face.z;
            vec3 place = vec3(spot.xy + (to * position.x + side * position.y) * size(), land(spot.xy) + position.z * size() * much); ${PLACE}
        }`,
    fragmentShader: `uniform vec4 shine; varying vec3 vColor; varying vec2 vPart, vAt; varying float vUp; ${HAZE} ${CLOUDS}
        void main() {
            vec3 c = vColor; float lit = 0.0;
            if (vPart.x > ${PART.lid - 0.5}) c = mix(c, vec3(0.92, 0.95, 1.0), weather.w * smoothstep(0.2, 0.6, vUp));
            else if (vPart.x > ${PART.glass - 0.5}) {
                // panes between iron bars
                float bar = smoothstep(0.74, 0.80, abs(vPart.y));
                c = mix(vec3(0.60, 0.68, 0.70), c, bar); lit = shine.x * (1.0 - 0.8 * bar);
            }
            gl_FragColor = vec4(mix(hazed(c * clouds(vAt)), vec3(1.0, 0.86, 0.56), lit), 1.0);
        }`
});

/** on: x, y from -1 to 1 and which one it is: 0 the light around the lamp, 1 the light that falls. */
const lightMaterial = (own) => new ShaderMaterial({
    uniforms: { ...shared, ...own },
    vertexShader: `attribute vec3 on; uniform vec4 shine; uniform vec2 lamp, right; uniform float halo; varying vec3 vOn; varying vec2 vMetres; varying float vReach, vMuch; ${VEIL} ${SPOT}
        void main() {
            float much = there(); if (much * shine.x < 0.01) { ${NONE} }
            vec3 head = vec3(spot.xy + way() * lamp.x * size(), land(spot.xy) + lamp.y * size());
            float away = distance(head, cameraPosition), wide = halo * mix(1.0, 0.45, smoothstep(260.0, 620.0, away));
            vOn = on; vMetres = on.xy * wide; vReach = wide; vec3 place = head;
            if (on.z > 0.5) {
                // the light that falls is a sheet that faces the eye; from high above it is not to be seen
                float down = 0.5 - 0.5 * on.y;
                vMetres.x = on.x * mix(${float(CONE_M[0])}, ${float(CONE_M[1])}, down); // the sheet is narrow above and wide below: only metres run evenly over it
                place = vec3(head.xy + right * vMetres.x, mix(head.z - 0.15, land(head.xy) + 0.05, down));
                much *= smoothstep(0.25, 0.75, length(cameraPosition.xy - head.xy) / away) * (1.0 - smoothstep(300.0, 460.0, away));
            }
            ${PLACE}
            if (on.z < 0.5) { seen.xy += on.xy * wide; gl_Position = projectionMatrix * seen; }
            ${nearer(BEFORE_M)}
            vMuch = much * (1.0 - 0.7 * airAt(away)) * (1.0 - 0.75 * weather.z * smoothstep(120.0, 700.0, away));
        }`,
    fragmentShader: `uniform vec4 shine; uniform vec4 weather; varying vec3 vOn; varying vec2 vMetres; varying float vReach, vMuch;
        void main() {
            const vec3 amber = vec3(1.0, 0.66, 0.31), flame = vec3(1.0, 0.90, 0.64);
            if (vOn.z > 0.5) {
                float down = 0.5 - 0.5 * vOn.y, x = vMetres.x / mix(${float(CONE_M[0])}, ${float(CONE_M[1])}, down), across = max(0.0, 1.0 - x * x);
                gl_FragColor = vec4(mix(flame, amber, smoothstep(0.0, 0.5, down)), vMuch * shine.z * across * across * (1.0 - smoothstep(0.45, 1.0, down)) * (1.0 - 0.4 * down)); return;
            }
            float metres = length(vMetres), far = metres / vReach; if (far > 1.0) discard;
            float core = shine.x * exp(-metres * metres * 1.2), around = shine.y * (0.46 * pow(1.0 - far, 3.2) + 0.34 * weather.z * pow(1.0 - far, 1.6));
            gl_FragColor = vec4(mix(amber, flame, core), vMuch * (0.55 * core + around));
        }`,
    transparent: true, depthWrite: false, blending: AdditiveBlending
});

/** The light of the lamp on the ground. */
const poolMaterial = (own) => new ShaderMaterial({
    uniforms: { ...shared, ...own },
    vertexShader: `attribute vec3 on; uniform vec4 shine; uniform vec2 lamp; varying vec2 vOn; varying float vMuch; ${SPOT}
        void main() {
            float much = there() * shine.w; if (much < 0.01) { ${NONE} }
            vec2 at = spot.xy + way() * (lamp.x * size() + 0.6) + on.xy * ${float(POOL_M)};
            vec3 place = vec3(at, land(at) + 0.12); ${PLACE}
            ${nearer(ON_GROUND_M)}
            vOn = on.xy; vMuch = much * (1.0 - smoothstep(330.0, 480.0, length(vSeen)));
        }`,
    fragmentShader: 'varying vec2 vOn; varying float vMuch; void main() { float in_ = max(0.0, 1.0 - dot(vOn, vOn)); gl_FragColor = vec4(1.0, 0.59, 0.20, vMuch * in_ * in_ * 0.62); }',
    transparent: true, depthWrite: false, blending: AdditiveBlending
});

/** The shadow of the post: on.y runs along it. */
const shadeMaterial = (own) => new ShaderMaterial({
    uniforms: { ...shared, ...own, falls: { value: new Vector2(...shadowWay()) } },
    vertexShader: `attribute vec3 on; uniform vec2 falls, lamp; varying vec2 vOn; varying float vMuch; ${SPOT}
        void main() {
            float much = there(); if (much < 0.01) { ${NONE} }
            float along = 0.5 + 0.5 * on.y; vec2 to = normalize(falls), at = spot.xy + falls * along * (lamp.y + 0.5) * size() - to * 0.35 + vec2(to.y, -to.x) * on.x * 0.55;
            vec3 place = vec3(at, land(at) + 0.12); ${PLACE}
            ${nearer(ON_GROUND_M)}
            vOn = vec2(on.x, along); vMuch = much * (1.0 - smoothstep(200.0, 330.0, length(vSeen)));
        }`,
    fragmentShader: `uniform vec4 weather; uniform float lamps; varying vec2 vOn; varying float vMuch;
        void main() {
            // thin as the post, wider at its foot and where the lamp is
            float wide = 0.30 + 0.42 * smoothstep(0.80, 0.84, vOn.y) * (1.0 - smoothstep(0.96, 1.0, vOn.y)) + 0.35 * (1.0 - smoothstep(0.03, 0.12, vOn.y));
            float a = 0.42 * (1.0 - smoothstep(0.75 * wide, wide, abs(vOn.x))) * weather.x * (1.0 - 0.6 * lamps) * vMuch; if (a < 0.06) discard; gl_FragColor = vec4(0.05, 0.18, 0.24, a);
        }`,
    transparent: true, depthWrite: false, ...ONCE
});

const sheets = (count) => Array.from({ length: count }, (_, n) => [-1, -1, n, 1, -1, n, 1, 1, n, -1, 1, n]).flat();

/** order: { post, ground, light } where they come among the others (world.js). -> { materials, take({ spots }), thin(share), light(glow of three/lanterns.js), step(now) -> whether they are still coming up, clear(hollow) } */
export function createLanterns(scene, order, still) {
    const own = { shine: { value: new Vector4() }, halo: { value: 6 }, lamp: { value: new Vector2() }, up: { value: 0 } }, near = { ...own, shown: { value: new Vector2(POSTS_M - FADES_M, POSTS_M) } }, all = { ...own, shown: { value: new Vector2(LANTERNS_M - FADES_M, LANTERNS_M) } };
    const add = (material, place) => {
        const mesh = new Mesh(new InstancedBufferGeometry(), material);
        mesh.renderOrder = place;
        mesh.frustumCulled = mesh.visible = false;
        scene.add(mesh);
        return mesh;
    };
    const posts = add(postMaterial(near), order.post), pools = add(poolMaterial(all), order.ground), shades = add(shadeMaterial(near), order.ground), lights = add(lightMaterial(all), order.light), meshes = [posts, pools, shades, lights];
    let form = null, spots = null, away = [], share = 1, start = null;

    function shape(mesh, geometry) {
        geometry.setAttribute('spot', new InstancedBufferAttribute(spots, 4));
        mesh.geometry.dispose();
        mesh.geometry = geometry;
    }
    function sheet(count) {
        const geometry = new InstancedBufferGeometry(), corners = Float32Array.from(sheets(count));
        geometry.setAttribute('position', new BufferAttribute(corners, 3)); // three.js counts the corners by it
        geometry.setAttribute('on', geometry.attributes.position);
        geometry.setIndex(Array.from({ length: count }, (_, n) => [0, 1, 2, 0, 2, 3].map((i) => n * 4 + i)).flat());
        return geometry;
    }
    function body() {
        const geometry = new InstancedBufferGeometry(), { corners, indices } = form, count = corners.length / 11, part = (from, size) => new BufferAttribute(Float32Array.from({ length: count * size }, (_, i) => corners[Math.floor(i / size) * 11 + from + (i % size)]), size);
        for (const [name, from, size] of [['position', 0, 3], ['face', 3, 3], ['color', 6, 3], ['part', 9, 2]]) geometry.setAttribute(name, part(from, size));
        geometry.setIndex(indices);
        return geometry;
    }
    /** How many are drawn: the nearest first. The last ones fade before the place where the list ends, also when the child has walked on until the next one comes: so none pops up. */
    function count() {
        const many = Math.ceil(away.length * share), ends = many === 0 ? 0 : many < away.length || many === MOST_LANTERNS ? away[many - 1] : LANTERNS_M, last = Math.max(FADES_M, ends - LANTERNS_AGAIN_M);
        const lit = own.shine.value.x > 0.01, close = Math.min(many, away.filter((one) => one < POSTS_M + LANTERNS_AGAIN_M).length);
        for (const mesh of [pools, lights]) mesh.geometry.instanceCount = many;
        for (const mesh of [posts, shades]) mesh.geometry.instanceCount = close;
        posts.visible = close > 0;
        shades.visible = close > 0 && !lit;
        pools.visible = lights.visible = many > 0 && lit;
        all.shown.value.set(last - FADES_M, last);
        near.shown.value.set(Math.min(last, POSTS_M) - FADES_M, Math.min(last, POSTS_M));
    }
    return {
        materials: meshes.map((mesh) => mesh.material),
        take(message) {
            spots = message.spots;
            const { x, y } = shared.reach.value;
            away = Array.from({ length: spots.length / 4 }, (_, i) => Math.hypot(spots[i * 4] - x, spots[i * 4 + 1] - y));
            shape(posts, body());
            shape(pools, sheet(1));
            shape(shades, sheet(1));
            shape(lights, sheet(2));
            count();
        },
        thin(part) { share = part; count(); },
        light({ head, halo, reach, cone, pool }) {
            own.shine.value.set(head, halo, cone, pool);
            own.halo.value = reach;
            count();
        },
        step(now) {
            if (!spots || own.up.value === 1) return false;
            start ??= now;
            own.up.value = still ? 1 : Math.min(1, (now - start) / ON_MS);
            return true;
        },
        clear(hollow) {
            form = lanternForm(hollow);
            own.lamp.value.set(...form.lamp);
            [spots, away, start, own.up.value] = [null, [], null, 0];
            count();
        }
    };
}
