// What the child throws onto the ground, as a body in the scene: it flies out of the hand, bounces, rolls and lies there (three/tossed.js), round and lit by the sun of
// the map. Its shape is its picture, blown up (three/puffed.js), so everything that can be thrown needs a painting and nothing else.
import { BufferAttribute, BufferGeometry, Matrix4, Mesh, ShaderMaterial, Vector3 } from 'three';
import { LIGHT } from '../../three/light.js';
import { puffed } from '../../three/puffed.js';
import { tossedAt } from '../../three/tossed.js';
import { CUT, VEIL, shared } from './materials.js';

const HAND_PX = 64; // so large it is seen in the hand, CSS px
const LEAST = 0.5; // of its opacity: there the picture ends

function shapeOf(canvas) {
    const { width, height } = canvas, { data } = canvas.getContext('2d').getImageData(0, 0, width, height);
    const covers = (u, v) => data[(Math.min(height - 1, Math.floor((1 - v) * height)) * width + Math.min(width - 1, Math.floor(u * width))) * 4 + 3] > 255 * LEAST;
    const { positions, normals, uvs, indices } = puffed(covers), geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new BufferAttribute(normals, 3));
    geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    // what touches the ground when it is turned over: the nodes that are part of it
    const rim = [...new Set(indices)].filter((_, i) => i % 3 === 0).map((i) => new Vector3().fromArray(positions, i * 3));
    return { geometry, rim };
}

const materialOf = (picture) => new ShaderMaterial({
    uniforms: { ...shared, picture: { value: picture }, sun: { value: new Vector3() }, seen: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vOut, vSeen;
        void main() {
            vUv = uv; vOut = normalize(mat3(modelMatrix) * normal);
            vec4 seen = modelViewMatrix * vec4(position, 1.0); vSeen = seen.xyz; gl_Position = projectionMatrix * seen;
        }`,
    fragmentShader: `uniform sampler2D picture; uniform vec3 light, sun; uniform float seen; varying vec2 vUv; varying vec3 vOut, vSeen; ${VEIL}
        void main() {
            vec4 c = texture2D(picture, vUv);
            if (c.a * seen < ${LEAST.toFixed(2)}) discard;
            // round: the side away from the sun and what is close to the ground lie in the shade, a soft light stands on the other
            vec3 out_ = normalize(vOut); float lit = dot(out_, sun), gloss = pow(max(0.0, dot(reflect(normalize(vSeen), normalize(mat3(viewMatrix) * out_)), normalize(mat3(viewMatrix) * sun))), 14.0);
            vec3 own = c.rgb / c.a * (0.70 + 0.34 * smoothstep(-0.7, 0.8, lit) + 0.08 * out_.z) + 0.16 * gloss;
            gl_FragColor = vec4(airy(own * mix(vec3(1.0), light, 0.5), 0.6 * length(vSeen) * (1.0 - weather.z)), 1.0);
        }`,
    ...CUT, side: 2,
});

/** canvas: its picture, square; texture: made from it. from: { x, y } on the page, the point where the finger let it go, or null: it lies there at once. */
export function createThrown(canvas, texture, from) {
    const { geometry, rim } = shapeOf(canvas), mesh = new Mesh(geometry, materialOf(texture)), turned = new Matrix4(), yaw = new Matrix4(), point = new Vector3(), ahead = new Vector3();
    let start = null, clock = from ? 0 : Infinity, way = 0;
    mesh.matrixAutoUpdate = mesh.frustumCulled = false;
    return {
        mesh,
        get there() { return !from || Boolean(start?.there); },
        /** home: [x, y] where it comes to lie; ground: its height there; high: metres it is tall; pixels(distance): CSS px a metre has there; screen: { width, height }. -> { x, y, up } */
        move(dt, home, ground, high, camera, pixels, { width, height }) {
            if (from && !start) {
                // the point of the world that is seen under the finger, as near as it is large in the hand
                const near = (pixels(1) * high) / HAND_PX;
                camera.getWorldDirection(ahead);
                point.set((from.x / width) * 2 - 1, 1 - (from.y / height) * 2, 0.5).unproject(camera).sub(camera.position).normalize();
                point.multiplyScalar(near / point.dot(ahead)).add(camera.position);
                start = { at: [point.x, point.y, Math.max(0, point.z - ground)] };
            }
            if (!way) way = Math.atan2(home[1] - (start?.at[1] ?? camera.position.y), home[0] - (start?.at[0] ?? camera.position.x)) - Math.PI / 2;
            clock += dt;
            const now = tossedAt(clock, start?.at ?? [...home, 0], [...home, 0], high);
            if (start) start.there = now.there;
            // forwards is over its front, away from the child
            turned.makeRotationX(-now.turn).premultiply(yaw.makeRotationZ(way));
            now.rests = -rim.reduce((least, one) => Math.min(least, point.copy(one).applyMatrix4(turned).z), 0);
            return now;
        },
        /** spot: where its lowest point is; size: metres. */
        put(spot, size, rests) {
            mesh.matrix.copy(turned).scale(point.setScalar(size)).setPosition(spot.x, spot.y, spot.z + rests * size);
            mesh.matrixWorldNeedsUpdate = true;
            mesh.material.uniforms.sun.value.fromArray(LIGHT);
        },
        drop() { geometry.dispose(); mesh.material.dispose(); },
    };
}
