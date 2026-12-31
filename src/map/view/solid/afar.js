// The middle distance (three/afar.js): simple houses and clumps of trees between the built land and the painted country, every kind drawn in one go. They come up where the built
// ones sink, and one after the other gives way to the dabs of the brush.
import { BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from 'three';
import { FEWER_M, SLICES } from '../../three/afar.js';
import { createBoxes, mayBeSeen } from '../../three/slices.js';
import { CLOUDS, CUT, FAR, HAZE, PLACE, SKIN, skinned } from './materials.js';

/** It takes so many metres until one is gone, and what is painted afar grows: twice as large so far away (country.js). */
const GOING_M = 260, TWICE_M = 6000;
/** Walls reach this far into the ground: the country is a coarse net. */
const CELLAR_M = 4;
/** What stands afar is painted larger by this at most (THERE), and that far a house or a crown stands out over the slice it belongs to, metres. */
const LARGEST = 2.5, OVER_M = 50;

/** How far a thing has come up at its place, 0 to 1. lasting: 0 to 1, more: for ever. */
const THERE = `uniform float up; uniform vec2 ends;
    float there(vec2 at, float lasting) {
        float away = distance(at, cameraPosition.xy), last = lasting > 1.0 ? 1.0e6 : mix(${FEWER_M[0]}.0, ${FEWER_M[1]}.0, lasting);
        return up * smoothstep(0.80 * ends.x, 0.92 * ends.x, away) * (1.0 - smoothstep(last - ${GOING_M}.0, last, away));
    }
    float larger(vec2 at) { return 1.0 + min(1.5, distance(at, cameraPosition.xy) / ${TWICE_M}.0); }`;

function houseMaterial(skins, up) {
    return new ShaderMaterial({
        uniforms: { ...skinned(skins), up },
        // position: across, along, and 0 at the foot, 1 at the eaves, 2 at the ridge; face: where a wall or a slope looks; roof: 1 for a slope, 0.5 for the end of the roof, a gable or a slope
        vertexShader: `attribute vec3 face; attribute vec4 spot, size, roofs, walls; uniform vec3 sunAt; varying vec3 vColor, vOn; varying vec2 vAt; ${THERE} ${FAR}
            void main() {
                float high = there(spot.xy, walls.a * 1.02), times = larger(spot.xy), ridge = step(1.5, position.z), foot = step(position.z, 0.5);
                if (high < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vec2 along = vec2(cos(spot.w), sin(spot.w)), across = vec2(along.y, -along.x), at = vec2(position.x * (1.0 - ridge), position.y * mix(1.0, roofs.a, ridge)) * size.xy;
                bool sloped = face.z > 0.75 || (face.z > 0.25 && roofs.a < 0.9);
                // the roof stands out over the walls a little
                if (sloped && ridge < 0.5) at += sign(position.xy) * 0.6;
                float z = (1.0 - foot) * size.z + ridge * size.w - (sloped ? 0.3 * (1.0 - ridge) : 0.0);
                vec3 out_ = vec3(across * face.x + along * face.y, 0.0);
                if (sloped) out_ = normalize(vec3(out_.xy * size.w, max(0.05, abs(face.x) > 0.5 ? size.x * 0.5 : size.y * 0.5 * (1.0 - roofs.a))));
                if (size.w < 0.1 && face.z > 0.25) out_ = vec3(0.0, 0.0, 1.0);
                float lit = 0.68 + 0.44 * max(0.0, dot(out_, sunAt));
                vColor = (face.z > 0.25 && (sloped || size.w < 0.1) ? roofs.rgb * (0.88 + 0.2 * ridge) : walls.rgb * (1.0 - 0.16 * foot)) * lit;
                vOn = vec3(abs(face.x) > 0.5 ? at.y + size.y * 0.5 : at.x + size.x * 0.5, z, sloped ? 0.0 : 1.0);
                vAt = spot.xy + (across * at.x + along * at.y) * times;
                vec3 place = vec3(vAt, modelMatrix[3].z + spot.z * up + (z * high - foot * ${CELLAR_M}.0) * times); ${PLACE}
            }`,
        fragmentShader: `varying vec3 vColor, vOn; varying vec2 vAt; ${HAZE} ${SKIN} ${CLOUDS}
            void main() {
                vec3 by = hand(vOn.xy * vec2(1.0, 1.3) + vAt * 0.05), c = vColor * (1.0 + 0.55 * (by.r - 0.5));
                float lamp = 0.0;
                if (vOn.z > 0.5) {
                    // windows are dabs, too, as long as there is room for them
                    vec2 at = vOn.xy / vec2(2.6, 3.0), off = abs(fract(at) - 0.5), fine = fwidth(at);
                    float pane = (1.0 - smoothstep(0.17, 0.17 + fine.x, off.x)) * (1.0 - smoothstep(0.22, 0.22 + fine.y, off.y)) * (1.0 - smoothstep(0.35, 0.9, max(fine.x, fine.y))) * step(0.0, vOn.y);
                    c = mix(c, vec3(0.32, 0.38, 0.44), 0.62 * pane);
                    lamp = lamps * pane * step(0.55, fract(sin(dot(floor(at) + floor(vAt / 40.0), vec2(12.99, 78.23))) * 4375.5));
                } else c = mix(c, vec3(0.93, 0.97, 1.0) * (0.9 + 0.2 * by.r), 0.8 * weather.w);
                c = hazed(c * clouds(vAt));
                gl_FragColor = vec4(mix(c, airy(vec3(1.0, 0.82, 0.48), length(vSeen)), 0.9 * lamp), 1.0);
            }`
    });
}

/** A box with a roof: four walls, two slopes, and the two ends of the roof. */
function house() {
    const points = [], faces = [], indices = [];
    const add = (corners, ...face) => {
        const first = points.length / 3;
        for (const corner of corners) { points.push(...corner); faces.push(...face); }
        for (let i = 2; i < corners.length; i++) indices.push(first, first + i - 1, first + i);
    };
    for (const s of [1, -1]) {
        const [a, b] = [s / 2, -s / 2];
        add([[a, b, 0], [a, a, 0], [a, a, 1], [a, b, 1]], s, 0, 0);
        add([[a, a, 0], [b, a, 0], [b, a, 1], [a, a, 1]], 0, s, 0);
        add([[a, b, 1], [a, a, 1], [0, a, 2], [0, b, 2]], s, 0, 1);
        add([[a, a, 1], [b, a, 1], [0, a, 2]], 0, s, 0.5);
    }
    return { points, faces, indices };
}

/** The clumps are domes with a few bulges: at so many heights so wide, and so many corners around. From the lowest ring to the next there is no crown but the shade on the ground, soft at its edge. */
const DOME = [[0, 1.3], [0.2, 0.9], [0.55, 1], [0.88, 0.6]], AROUND = 7;
/** The same rings of a conifer: at what height, and how wide beside those of the dome. It is higher by so much. */
const CONE = [[0, 0.9], [0.14, 0.86], [0.5, 0.46], [0.84, 0.27]], CONE_TALL = 1.3;
const ringOf = CONE.map(([high, wide], i) => `position.z < ${(DOME[i][0] + 0.01).toFixed(2)} ? vec2(${high.toFixed(2)}, ${wide.toFixed(2)})`).join(' : ');
/** Dabs of light on the crowns: half of them where the clumps begin, none any more at so many times that distance: far crowns are calm. */
const CALM = 3.5;
/** 1: a broadleaved tree, 0: a conifer. */
const BROAD = 'step(0.30, fract(vOwn * 7.3))';

function clumpMaterial(skins, up) {
    return new ShaderMaterial({
        uniforms: { ...skinned(skins), up },
        vertexShader: `attribute vec4 spot; attribute vec2 size; uniform vec2 right; varying vec3 vOut; varying vec2 vOn, vAt; varying float vOwn, vUp; ${THERE} ${FAR}
            void main() {
                float high = there(spot.xy, spot.w), times = larger(spot.xy);
                if (high < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vOwn = fract(sin(dot(spot.xy, vec2(0.71, 1.93))) * 437.5); float around = atan(position.y, position.x + 0.0001) + 6.2832 * vOwn;
                float bulge = 1.0 + (0.17 * sin(3.0 * around + 9.0 * vOwn) + 0.10 * sin(5.0 * around + 4.0 * position.z + 21.0 * vOwn)) * step(position.z, 0.95);
                // conifers are cones, and higher
                float cone = 1.0 - ${BROAD}, tall = size.y * mix(1.0, ${CONE_TALL}, cone); vec2 ring = mix(vec2(position.z, 1.0), ${ringOf} : vec2(1.0), cone);
                vec2 off = mat2(cos(6.2832 * vOwn), sin(6.2832 * vOwn), -sin(6.2832 * vOwn), cos(6.2832 * vOwn)) * position.xy * bulge * ring.y * 0.5 * size.x * high;
                vOut = normalize(vec3(off / size.x * 2.0, 0.15 + 1.1 * position.z)); vUp = position.z;
                vAt = spot.xy + off * times;
                vec3 place = vec3(vAt, modelMatrix[3].z + spot.z * up + ring.x * tall * (0.92 + 0.16 * sin(2.0 * around + 5.0 * vOwn)) * high * times); ${PLACE}
                // the leaves lie on it as they are seen: across, and up and away
                vOn = vec2(dot(vAt, right), place.z + dot(vAt, vec2(-right.y, right.x)) * 0.6);
            }`,
        fragmentShader: `uniform vec3 sunAt; varying vec3 vOut; varying vec2 vOn, vAt; varying float vOwn, vUp; ${HAZE} ${SKIN} ${CLOUDS}
            void main() {
                vec2 on = vOn / 9.0; vec3 by = hand(on, dFdx(on), dFdy(on), 1.3), out_ = normalize(vOut);
                // no edge of a crown is smooth: where it turns away the leaves end in dabs
                float facing = dot(out_, normalize(cameraPosition - vec3(vAt, 0.0)));
                float broad = ${BROAD}, bare = season.w * broad;
                if (vUp < ${DOME[1][0]}) {
                    float shade = 0.7 * smoothstep(0.0, ${DOME[1][0]}, vUp) * (1.0 - 0.6 * bare);
                    if (shade < 0.12) discard;
                    gl_FragColor = vec4(hazed(mix(vec3(0.16, 0.26, 0.24), vec3(0.50, 0.58, 0.66), weather.w)), shade);
                    return;
                }
                float dabs = 0.31 * (1.0 - smoothstep(ends.x, ${CALM} * ends.x, length(vSeen)));
                if (facing < 0.75 * (by.b - 0.24)) discard;
                // the land shines through bare twigs, most of all at the edge, where there are few
                float held = mix(1.0, smoothstep(-0.10, 0.75, facing) * (0.62 + 0.36 * smoothstep(0.24, 0.66, by.b)), bare);
                if (held < 0.2) discard;
                float tone = 0.24 + 0.46 * dot(out_, sunAt) + dabs * (by.b - 0.36) - 0.16 * (1.0 - smoothstep(0.2, 0.6, vUp)); tone = mix(tone, 0.5, 0.6 * bare);
                vec3 warm = mix(vec3(1.0), vec3(1.10, 1.0, 0.84), step(0.76, vOwn));
                vec3 c = mix(vec3(0.15, 0.29, 0.26), vec3(0.27, 0.42, 0.28), smoothstep(0.24, 0.46, tone));
                c = woodIn(mix(c, vec3(0.52, 0.64, 0.38), smoothstep(0.50, 0.82, tone)) * warm, broad, fract(vOwn * 13.7)) * mix(vec3(1.0), vec3(0.70, 0.82, 0.88), season.w * (1.0 - broad));
                c = mix(c, vec3(0.92, 0.96, 1.0), 0.85 * weather.w * smoothstep(0.55, 0.8, tone));
                gl_FragColor = vec4(hazed(c * clouds(vAt)), held);
            }`,
        ...CUT
    });
}

function clump() {
    const points = [], indices = [];
    for (const [high, wide] of DOME) for (let i = 0; i < AROUND; i++) { const turn = (i / AROUND) * 2 * Math.PI; points.push(Math.cos(turn) * wide, Math.sin(turn) * wide, high); }
    points.push(0, 0, 1);
    const top = DOME.length * AROUND;
    for (let i = 0; i < AROUND; i++) {
        const next = (i + 1) % AROUND;
        for (let ring = 0; ring + 1 < DOME.length; ring++) { const [a, b] = [ring * AROUND, (ring + 1) * AROUND]; indices.push(a + i, a + next, b + next, a + i, b + next, b + i); }
        indices.push(top - AROUND + i, top - AROUND + next, top);
    }
    return { points, indices };
}

function shapeOf({ points, faces, indices }, more) {
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(Float32Array.from(points), 3));
    if (faces) geometry.setAttribute('face', new BufferAttribute(Float32Array.from(faces), 3));
    geometry.setIndex(indices);
    for (const [name, attribute] of Object.entries(more)) geometry.setAttribute(name, attribute);
    return geometry;
}

/** The colours of a house: eight bytes, the roof first. */
function looksOf(looks) {
    const parts = [new Uint8Array(looks.length / 2), new Uint8Array(looks.length / 2)];
    for (let i = 0; i < looks.length; i++) parts[(i >> 2) & 1][((i >> 3) << 2) + (i & 3)] = looks[i];
    return { roofs: new InstancedBufferAttribute(parts[0], 4, true), walls: new InstancedBufferAttribute(parts[1], 4, true) };
}

/** The houses, then the clumps of one slice: from: the first of them, many: how many. */
const housesOf = ({ spots, sizes, looks }, from, many) => shapeOf(house(), { spot: new InstancedBufferAttribute(spots.subarray(from * 4, (from + many) * 4), 4), size: new InstancedBufferAttribute(sizes.subarray(from * 4, (from + many) * 4), 4), ...looksOf(looks.subarray(from * 8, (from + many) * 8)) });
const clumpsOf = ({ spots, sizes }, from, many) => shapeOf(clump(), { spot: new InstancedBufferAttribute(spots.subarray(from * 4, (from + many) * 4), 4), size: new InstancedBufferAttribute(sizes.subarray(from * 2, (from + many) * 2), 2) });

/** The boxes around what stands in every slice. */
function boxesOf(x, y, kinds) {
    const boxes = createBoxes(SLICES, { spare: OVER_M });
    for (const { spots, sizes } of kinds) {
        const wide = sizes.length / (spots.length / 4);
        for (let i = 0; i < spots.length / 4; i++) {
            const tall = wide === 4 ? sizes[i * 4 + 2] + sizes[i * 4 + 3] : sizes[i * 2 + 1] * 1.1 * CONE_TALL, land = spots[i * 4 + 2];
            boxes.add(spots[i * 4] - x, spots[i * 4 + 1] - y, land - CELLAR_M * LARGEST, land + tall * LARGEST);
        }
    }
    return boxes.done();
}

/** up: how far the country has risen, the uniform of it (country.js). -> { materials, take({ x, y, houses, clumps }), thin(part), look(planes: the edges of the picture), clear() } */
export function createAfar(scene, { skins, relief, order, up }) {
    const materials = [houseMaterial(skins, up), clumpMaterial(skins, up)], kinds = materials.map((material) => Array.from({ length: SLICES }, () => {
        const mesh = new Mesh(new InstancedBufferGeometry(), material);
        mesh.renderOrder = order;
        mesh.frustumCulled = mesh.visible = false;
        scene.add(mesh);
        return mesh;
    }));
    let share = 1, at = null, boxes = [];
    const countOf = ({ geometry }) => geometry.attributes.spot?.count ?? 0, thin = () => { for (const mesh of kinds.flat()) mesh.geometry.instanceCount = Math.ceil(countOf(mesh) * share); };
    return {
        materials,
        take({ x, y, houses, clumps }) {
            at = [x, y];
            boxes = boxesOf(x, y, [houses, clumps]);
            for (const [k, [all, shape]] of [[houses, housesOf], [clumps, clumpsOf]].entries()) {
                let from = 0;
                for (const [i, mesh] of kinds[k].entries()) {
                    mesh.geometry.dispose();
                    mesh.geometry = shape(all, from, all.many[i]);
                    from += all.many[i];
                }
            }
            thin();
        },
        /** part: how many of them are drawn, the nearest first (a slow phone). */
        thin(part) { share = part; thin(); },
        /** Before each picture: the land under them may have changed, and only the slices in view are drawn. */
        look(planes) {
            if (!at) return;
            const z = relief.at(...at);
            for (let i = 0; i < SLICES; i++) {
                const seen = boxes[i].some((corners) => mayBeSeen(corners, planes, ...at, z));
                for (const meshes of kinds) { meshes[i].position.z = z; meshes[i].visible = seen && countOf(meshes[i]) > 0; }
            }
        },
        clear() { at = null; for (const mesh of kinds.flat()) mesh.visible = false; }
    };
}
