// A dragon as a 3D form with its painting laid on, in a three.js scene. On trial: only the page src/dev/form.js shows it.
import { BackSide, Bone, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Matrix4, Mesh, NoColorSpace, PlaneGeometry, RepeatWrapping, ShaderMaterial, Skeleton, SkinnedMesh, Texture, Vector2, Vector3, Vector4 } from 'three';
import { poseOf, strideOf } from './poses.js';
import { bonesOf, surfaceOf } from './rig.js';
import { BODY, CLEAR, inAir, OUTLINE, SHADOW } from './shade.js';

const address = (file) => `${import.meta.env.BASE_URL}art/dragons/form/${file}`;
const EYE_SIZE = 0.042, SMOOTH = { kind: [1, 0, 0, 0], size: 3.4, deep: 0 }; // skins: which channel of skins.png, how small, how deep
const EYES = { size: 1, slant: 0, fierce: 0, lid: 0, lash: 1, thin: 1, brow: 0, blush: 0, iris: [0.86, 0.6, 0.33] };
const LEAN = 0.62, COOL = [0.8, 0.85, 0.95];
const JAW = -0.23, HEAD_BACK = 0.07; // turns when the mouth is wide open
const LAMPS = 2; // so many lamps near by light it
const LONG_TAIL = -0.8; // a tail tip farther back than this throws a longer shadow

async function fetched(file) {
    const answer = await fetch(address(file));
    if (!answer.ok) throw new Error(`${file}: ${answer.status}`);
    return answer;
}
/** most: px of its side at the most, a weak device gets it smaller. */
async function painting(file, most = Infinity) {
    const plain = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, blob = await fetched(file).then((answer) => answer.blob());
    let image = await createImageBitmap(blob, plain);
    if (image.width > most) { image.close(); image = await createImageBitmap(blob, { ...plain, resizeWidth: most, resizeQuality: 'high' }); }
    const texture = new Texture(image);
    Object.assign(texture, { colorSpace: NoColorSpace, anisotropy: 4, flipY: false, needsUpdate: true });
    texture.addEventListener('dispose', () => image.close());
    return texture;
}

let relief = null; // the skins, one picture for all forms that do not have theirs painted on, kept
const skinsOnce = () => (relief ??= painting('skins.png').then((skins) => { skins.wrapS = skins.wrapT = RepeatWrapping; return skins; }, (error) => { relief = null; throw error; }));

/** name: of its files, most: px of its painting, fins: how many of the kinds of fins it has are drawn (a weak device leaves out the least important ones), coarse: the net with a third of the corners and a smaller painting, for the map. What all dragons of this form share -> { rig, geometry, map, skins, dispose() } */
export async function loadForm(name, most, { fins = Infinity, coarse = false } = {}) {
    const file = coarse ? `${name}-coarse` : name, [rig, raw, map] = await Promise.all([fetched(`${file}.json`).then((answer) => answer.json()), fetched(`${file}.bin`).then((answer) => answer.arrayBuffer()), painting(`${file}.webp`, most)]);
    const skins = (rig.skin ?? SMOOTH).deep ? await skinsOnce() : null;
    const surface = surfaceOf(rig, raw), geometry = new BufferGeometry();
    for (const [key, values, size] of [['position', surface.positions, 3], ['normal', surface.normals, 3], ['uv', surface.uvs, 2], ['skinIndex', surface.bones, 4], ['skinWeight', surface.weights, 4], ['rough', surface.rough, 1]]) geometry.setAttribute(key, new BufferAttribute(values, size));
    geometry.setIndex(new BufferAttribute(surface.index, 1));
    geometry.setDrawRange(0, surface.ends[Math.min(fins, surface.ends.length - 1)]);
    return { rig, geometry, map, skins, dispose() { geometry.dispose(); map.dispose(); } };
}

/** air: { uniforms, code } of the place, its code defines `vec3 airOver(vec3 c)` (haze, night; the uniforms are used as they are, not copied).
 -> { group, stride: how far it goes in one round of 'walk', in its own height, pose({ action, time, look, nod, talk, shut, gaze: [right, up], -1..1, where its eyes look }), light({ width, height, line, view: towards the eye, sun?: where the light of the place comes from, lamps?: [{ at, color, strength }] near by }), skin(on), shadow(on), dispose() } */
export function createForm({ rig, geometry, map, skins }, { air = CLEAR } = {}) {
    const list = bonesOf(rig.bones), bones = Object.fromEntries(list.map(({ key }) => [key, new Bone()])), body = new Group(), group = new Group();
    const rest = { at: Object.fromEntries(list.map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings }, { eyeL } = rig.sockets, { kind, size, deep } = rig.skin ?? SMOOTH, eyes = { ...EYES, ...rig.eye };
    for (const { key, up, at } of list) {
        bones[key].position.set(...at.map((value, i) => value - (up ? rest.at[up][i] : 0)));
        (up ? bones[up] : body).add(bones[key]);
    }
    const uniforms = {
        map: { value: map }, size: { value: new Vector2(1, 1) }, line: { value: 1 },
        sun: { value: new Vector3() }, lampAt: { value: Array.from({ length: LAMPS }, () => new Vector3()) }, lampTone: { value: Array.from({ length: LAMPS }, () => new Color(0, 0, 0)) }, edge: { value: new Vector2(...(rig.shade ? [0.27, 0.43] : [0.34, 0.58])) }, warm: { value: new Color(...(rig.tone ?? [1.06, 1.045, 1.01])) }, cool: { value: new Color(...(rig.shade ?? COOL)) }, covered: { value: rig.shade ? 1 : 0 }, bellyTone: { value: new Vector3(...(rig.belly?.tone ?? [0, 0, 0])) }, bellyShade: { value: new Vector3(...(rig.belly?.shade ?? COOL)) },
        eyeSpot: { value: new Vector3(...eyeL.at) }, eyeFace: { value: new Vector3(...eyeL.to).normalize() }, eyeView: { value: new Vector3(1, 0, 0) }, eyeSize: { value: EYE_SIZE * eyes.size }, eyeLook: { value: new Vector4(eyes.slant, eyes.fierce, eyes.lid, eyes.lash) }, eyeInk: { value: new Vector3(eyes.thin, eyes.brow, eyes.blush) }, eyeLean: { value: eyes.lean ?? LEAN }, irisTone: { value: new Vector3(...eyes.iris) }, gaze: { value: new Vector2() }, shut: { value: 0 },
        open: { value: 0 }, headAt: { value: new Vector2(...rig.head) }, lips: { value: rig.lips }, mouthFit: { value: new Vector3(...(rig.face ?? [1, 1, 1])) },
        skins: { value: skins }, skinKind: { value: new Vector4(...kind) }, skinSize: { value: size }, skinDeep: { value: deep }, ...air.uniforms,
    };
    const materials = [new ShaderMaterial({ ...inAir(OUTLINE, air), uniforms, side: BackSide }), new ShaderMaterial({ ...inAir(BODY, air), uniforms, side: DoubleSide, alphaToCoverage: true }), new ShaderMaterial({ ...SHADOW, transparent: true, depthWrite: false })];
    body.updateMatrixWorld(true);
    const skeleton = new Skeleton(list.map(({ key }) => bones[key]));
    bones.head.scale.set(...rig.big); // young ones have large heads; the form at rest is the painted one
    group.add(body, ...materials.slice(0, 2).map((material) => {
        const mesh = new SkinnedMesh(geometry, material);
        mesh.frustumCulled = false; // its box is the one at rest
        mesh.bind(skeleton, new Matrix4());
        return mesh;
    }));
    const shadow = new Mesh(new PlaneGeometry(1, 1), materials[2]), long = rest.tip[0] < LONG_TAIL;
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(long ? -0.12 : -0.08, 0.003, 0);
    shadow.scale.set(long ? 1.35 : 0.95, long ? 0.62 : 0.5, 1);
    group.add(shadow);
    const headIndex = list.findIndex(({ key }) => key === 'head'), toHead = new Matrix4();

    return {
        group, stride: strideOf(rest.at),
        pose({ action = 'stand', time = 0, look = 0, nod = 0, talk = 0, shut = 0, gaze = [0, 0] }) {
            const { hip, wide, turns } = poseOf(rest, action, time, { look, nod });
            for (const { key } of list) { const [x, y, z, order = 'XYZ'] = turns[key] ?? [0, 0, 0]; bones[key].rotation.set(x, y, z, order); }
            bones.hip.position.set(...hip);
            bones.wing1L.scale.setScalar(wide);
            bones.wing1R.scale.setScalar(wide);
            bones.jaw.rotation.z = JAW * talk;
            bones.head.rotation.z += HEAD_BACK * talk;
            uniforms.open.value = talk;
            uniforms.shut.value = shut;
            uniforms.gaze.value.set(...gaze);
        },
        /** After pose() and once it stands where it is seen. */
        light({ width, height, line, view, sun = null, lamps = [] }) {
            group.updateMatrixWorld(true);
            uniforms.size.value.set(width, height);
            uniforms.line.value = line;
            if (sun) uniforms.sun.value.set(...sun).normalize(); else uniforms.sun.value.set(-0.35, 0.85, 0).addScaledVector(view, 0.4).normalize();
            uniforms.lampTone.value.forEach((tone, i) => {
                const lamp = lamps[i];
                if (lamp) { tone.setRGB(...lamp.color).multiplyScalar(lamp.strength); uniforms.lampAt.value[i].set(...lamp.at); } else tone.setScalar(0);
            });
            toHead.multiplyMatrices(bones.head.matrixWorld, skeleton.boneInverses[headIndex]).invert();
            uniforms.eyeView.value.copy(view).transformDirection(toHead);
        },
        shadow(on) { shadow.visible = on; },
        skin(on) { uniforms.skinDeep.value = on ? deep : 0; },
        dispose() { for (const material of materials) material.dispose(); shadow.geometry.dispose(); skeleton.dispose(); },
    };
}
