// A dragon as a 3D form with its painting laid on, in a three.js scene. With a dragon it gets its colours, age, build and all it wears.
import { AddEquation, BackSide, Bone, BufferAttribute, BufferGeometry, Color, CustomBlending, Data3DTexture, DataTexture, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, RepeatWrapping, ShaderMaterial, Skeleton, SkinnedMesh, Texture, Vector2, Vector3, Vector4 } from 'three';
import { detail, PLAIN_FROM } from '../../fidelity.js';
import { auraOf, wakeOf } from '../../data/dragonAuras.js';
import { AGES, SMIRKS, TAIL_CURLS } from '../../data/dragonFormParts.js';
import { neckOf } from '../../data/dragonNecks.js';
import { shadesOf } from '../../data/dragonShades.js';
import { skinnedAs } from '../../data/dragonSkins.js';
import { wingRootsOf } from '../../data/dragonWingRoots.js';
import { WING_TYPES } from '../../data/dragonWingTypes.js';
import { TABLE } from '../painted/colours.js';
import { createAura } from './aura.js';
import { BACK } from './dabbed.js';
import { DABS, dabs } from './dabs.js';
import { FOOTING, spotsUnder } from './footing.js';
import { finer } from './finer.js';
import { graspOf, lipsOf } from './grasp.js';
import { linesOf, unpacked } from './laid-file.js';
import { inTurn } from './turns.js';
import { poseOf } from './poses.js';
import { byAge, reshaped } from './reshape.js';
import { bonesOf, NECK, PIECE, surfaceOf } from './rig.js';
import { measureOf, settled, STILL } from './settle.js';
import { strideOf } from './steps.js';
import { BODY, BROW, CLEAR, inAir, OUTLINE, SHADOW } from './shade.js';
import { eyesOf, lashUniforms, marksOn, outOf, patchesOf, smirkOf, teethOf, tintOf } from './tint.js';

const address = (file) => `${import.meta.env.BASE_URL}art/dragons/form/${file}`;
const MOSS = 3; // of data/dragonSkins.js
const EYE_SIZE = 0.042, SMOOTH = { kind: [1, 0, 0, 0], size: 3.4, deep: 0 }; // skins: which channel of skins.png, how small, how deep
const BROADEST = 0.056; // heights: a smile that pulls its corners higher would be a grin
const EYES = { size: 1, slant: 0, fierce: 0, lid: 0, lash: 1, thin: 1, brow: 0, blush: 0, slit: 0, low: 0, point: 0, high: 0, heavy: 0, wide: 1, lashes: null, iris: [0.86, 0.6, 0.33] };
const LEAN = 0.62, COOL = [0.8, 0.85, 0.95];
const BROWS = { rise: 0.01, frown: 0.017, level: 0.019, lid: 0.22, sorry: 0.08, cock: 0.006, sad: 0.1 }; // what a mood does: heights its brow goes up, its inner end down (level: up in a calm one), sorry: inner ends up and outer ones down; how far the lid comes down there; the outer corner of a sad eye hangs; one brow higher than the other
const JAW = -0.34, UNCUT = -0.09, HEAD_BACK = 0.07, WORDS = 0.6; // turns when the mouth is wide open; up to there it opens for words, which do not shake its head
const HOLLOWS = 0.6; // how much darker it is where little light gets in
const LAMPS = 2; // so many lamps near by light it
const OVER = { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }; // the thin edge of a card lies over what is behind it, else there would be a hole
const SHADE = [0.16, 0.18, 0.22], LIES = 0.003; // of its shadow: the colour, so high over the ground it is drawn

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

let sprouts = null; // the sheet of all that grows on them, one for all, kept
const growthsOnce = () => (sprouts ??= painting('../growths.webp').catch((error) => { sprouts = null; throw error; }));
let relief = null; // the skins, one picture for all forms that do not have theirs painted on, kept
const skinsOnce = () => (relief ??= painting('skins.png').then((skins) => tile(skins), (error) => { relief = null; throw error; }));

const tile = (picture) => Object.assign(picture, { wrapS: RepeatWrapping, wrapT: RepeatWrapping });
const STROKES = [0.85, 0.16, 0.0022]; // how much of its colour comes from them, how unlike they are, how thick the paint is, heights
let brush = null; // the strokes, one tile for all, kept
const strokes = (size = detail('scene') < PLAIN_FROM ? DABS.size : DABS.size / 2) => (brush ??= Object.assign(tile(new DataTexture(dabs({ ...DABS, size }), size, size)), { generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, anisotropy: 4, needsUpdate: true }));
let bed = null, grown = null; // moss, one picture for all, kept; grown: once it is there
const mossOnce = () => (bed ??= painting('../moss.webp').then((moss) => (grown = tile(moss)), (error) => { bed = null; throw error; }));

/** name: of its files, most: px of its painting, fins: how many of the kinds of fins it has are drawn (a weak device leaves out the least important ones), coarse: the net with a third of the corners and a smaller painting, for the map. What all dragons of this form share -> { rig, surface, geometry, map, skins, dispose() } */
export async function loadForm(name, most, { fins = Infinity, coarse = false } = {}) {
    const file = coarse ? `${name}-coarse` : name, [rig, raw, map, laid] = await Promise.all([fetched(`${file}.json`).then((answer) => answer.json()), fetched(`${file}.bin`).then((answer) => answer.arrayBuffer()), painting(`${file}.webp`, most), coarse ? fetched(`${name}-laid-coarse.bin`).then((answer) => answer.arrayBuffer()).catch(() => null) : null]);
    const [skins, growths, head] = await Promise.all([(rig.skin ?? SMOOTH).deep ? skinsOnce() : null, rig.grow ? growthsOnce() : null, rig.over ? painting(`${file.replace(/(-coarse)?$/, '-head$1')}.webp`) : null, skinnedAs({ species: name })?.form === MOSS ? mossOnce() : null]);
    if (laid && !brush) await inTurn(() => strokes());
    const surface = surfaceOf(rig, raw), geometry = new BufferGeometry(), lines = laid && unpacked(laid, surface.positions.length / 3);
    for (const [key, values, size] of [['position', surface.positions, 3], ['normal', surface.normals, 3], ['uv', surface.uvs, 2], ['skinIndex', surface.bones, 4], ['skinWeight', surface.weights, 4], ['rough', surface.rough, 1]]) geometry.setAttribute(key, new BufferAttribute(values, size));
    geometry.setIndex(new BufferAttribute(surface.index, 1));
    geometry.setDrawRange(0, surface.ends[Math.min(fins, surface.ends.length - 1)]);
    return { name, rig, surface, fins, lines, geometry, map, skins, growths, head, dispose() { geometry.dispose(); map.dispose(); head?.dispose(); } };
}

/** How much of the tone of its back there is so far down from it, as in dabbed.js. */
const backAt = (down) => { const t = Math.min(1, Math.max(0, 1 - down / BACK)); return t * t * (3 - 2 * t); };
/** The net of one dragon and the colours of its painting. */
function ownOf(shared, dragon, growth, fed, fine) {
    const { rig, surface, fins } = shared, colours = tintOf(dragon), net = reshaped(rig, surface, dragon, { growth, fed, colours, fins }), geometry = new BufferGeometry(), marks = marksOn(dragon, rig), table = new Data3DTexture(colours.table ?? plainTable(), TABLE, TABLE, TABLE), root = wingRootsOf({ species: shared.name, look: dragon.look });
    const skin = skinnedAs(dragon), lies = skin ? (shared.lines ??= linesOf(rig, surface)) : shared.lines, { back, ends } = shadesOf(shared.name);
    const more = { made: [net.made, 3], uv: [net.uvs, 2], rough: [net.rough, 1], tone: [net.tones, 4] };
    if (lies) for (const [key, values, size] of [['laid', lies.laid, 4], ['limb', lies.limb, 2]]) { const all = new Float32Array((net.positions.length / 3) * size); all.set(values); more[key] = [all, size]; }
    const { pieces, rough } = surface, seen = fine ? finer(net, more, (point) => pieces[point] === PIECE.body && rough[point] >= 0 && rough[point] < 1.5) : { ...net, more: Object.fromEntries(Object.entries(more).map(([key, [values]]) => [key, values])) };
    for (const [key, values, size] of [['position', seen.positions, 3], ['normal', seen.normals, 3], ['skinIndex', seen.held, 4], ['skinWeight', seen.weights, 4], ...Object.entries(more).map(([key, [, size]]) => [key, seen.more[key], size])]) geometry.setAttribute(key, new BufferAttribute(values, size));
    geometry.setIndex(new BufferAttribute(seen.index, 1));
    Object.assign(table, { minFilter: LinearFilter, magFilter: LinearFilter, needsUpdate: true });
    const uniforms = {
        table: { value: table }, patches: { value: new Vector4(...patchesOf(dragon)) }, rainbow: { value: colours.rainbow }, hideAt: { value: new Vector4(...net.hide) }, rootHow: { value: new Vector4(root.many, root.long, root.blunt, root.wild) }, rootShaft: { value: root.shaft }, u_marked: { value: marks?.count ?? 0 }, u_marks: { value: marks?.places ?? new Float32Array(32) }, u_markForm: { value: marks?.form ?? 0 }, u_markTurn: { value: new Vector2(1, 0) },
        u_markAt: { value: marks ? new Vector4(...marks.at, 1 / marks.unit, -1 / marks.unit) : new Vector4() }, u_markColour: { value: new Vector4(...(marks?.colour ?? [0, 0, 0]), marks?.bright ?? 1) },
    };
    if (lies) Object.assign(uniforms, { hideBack: { value: backAt(lies.laid[net.hideFrom * 4 + 1]) }, dabs: { value: strokes() }, dabHow: { value: new Vector3(...STROKES) }, backTone: { value: new Vector4(...new Color().setStyle(back[0], NoColorSpace).toArray(), back[1]) }, endTone: { value: new Vector4(...new Color().setStyle(ends[0], NoColorSpace).toArray(), ends[1]) } });
    if (skin) Object.assign(uniforms, { hideForm: { value: new Vector4(skin.form, skin.size, skin.deep * byAge(AGES.skin, growth), skin.plain) }, hideMore: { value: new Vector3(skin.tints, skin.dapples, lies.head) }, tall: { value: 1 }, mossy: { value: grown } });
    if (skin?.form === MOSS && !grown) { // another kind that wears it: it is seen as soon as it is there
        const form = uniforms.hideForm.value, own = form.clone();
        form.set(0, skin.size, 0, 0);
        mossOnce().then((moss) => { uniforms.mossy.value = moss; form.copy(own); }, () => {});
    }
    return { hided: Boolean(skin), laid: Boolean(lies), bones: net.bones, body: net.body, shade: colours.shade, folds: foldsOf(net), geometry, uniforms, dispose() { geometry.dispose(); table.dispose(); } };
}
/** What it needs to touch the ground when it rests, asked for the first time it does. */
const settling = (rest, lowest) => { const known = {}, once = (action) => (known[action] ??= settled(rest, action, lowest)); return { get sit() { return once('sit'); }, get lie() { return once('lie'); } }; };
/** Its wings spread and folded, to put them between the two. */
function foldsOf({ folds, positions, normals }) {
    if (!folds) return null;
    const from = folds.from * 3, to = from + folds.at.length;
    return { from, shut: [folds.at, folds.out], spread: [positions.slice(from, to), normals.slice(from, to)], much: 0 };
}
function foldTo(own, much) {
    const { folds, geometry } = own;
    if (Math.abs(folds.much - much) < 1e-3) return;
    folds.much = much;
    ['position', 'normal'].forEach((key, n) => {
        const attribute = geometry.attributes[key], spread = folds.spread[n], shut = folds.shut[n];
        for (let i = 0; i < spread.length; i++) attribute.array[folds.from + i] = spread[i] + (shut[i] - spread[i]) * much;
        attribute.clearUpdateRanges();
        attribute.addUpdateRange(folds.from, spread.length);
        attribute.needsUpdate = true;
    });
}
const BREATH_DOWN = -0.12; // of the way it goes ahead
const LIFTS = [0.25, 0.8]; // radians
/** How far an arm is away from where it lay when it was painted, 0..1. */
const liftOf = ({ w }) => Math.min(1, Math.max(0, (2 * Math.acos(Math.min(1, Math.abs(w))) - LIFTS[0]) / (LIFTS[1] - LIFTS[0])));
const plainTable = () => Uint8Array.from({ length: TABLE ** 3 * 4 }, (_, i) => { const at = i >> 2, step = [at % TABLE, Math.floor(at / TABLE) % TABLE, Math.floor(at / TABLE ** 2)][i % 4]; return i % 4 === 3 ? 255 : Math.round((step * 255) / (TABLE - 1)); });

/** Where its tail ends: it goes with the last bone of it. */
const tipOf = ({ bones, sockets }, list) => { const last = ({ key }) => key === 'tail6', was = bonesOf(bones).find(last).at, now = list.find(last).at; return sockets.tailTip.at.map((value, i) => value + now[i] - was[i]); };

/** dragon: { species, look, seed } with its growth: it is that one, with all it has of its own (only for a form with `grow`); left out: as its kind is. air: { uniforms, code } of the place, its code defines `vec3 airOver(vec3 c)` (haze, night; the uniforms are used as they are, not copied).
 -> { group, drawn: how much smaller it is to be shown for its build, stride: how far it goes in one round of 'walk', in its own height, pose({ action, time, look, nod, talk, shut, gaze: [right, up], -1..1, where its eyes look, spread: 0..1, how far wings that can fold are open on foot }), light({ width, height, line, view: towards the eye, sun?: where the light of the place comes from, lamps?: [{ at, color, strength }] near by }), skin(on), shadow(on), rests({ ground, shade, much }), dispose() } */
export function createForm(shared, { air = CLEAR, dragon = null, growth, fed, fine = false } = {}) {
    const { rig, map, skins, growths, head } = shared, own = dragon && rig.grow ? ownOf(shared, dragon, growth, fed, fine) : null, geometry = own?.geometry ?? shared.geometry;
    const list = own?.bones ?? bonesOf(rig.bones), bones = Object.fromEntries(list.map(({ key }) => [key, new Bone()])), body = new Group(), group = new Group();
    const rest = { at: Object.fromEntries(list.map(({ key, at }) => [key, at])), tip: tipOf(rig, list), fours: dragon?.look?.gait === 'four', neck: neckOf(dragon?.look), curls: TAIL_CURLS[dragon?.species], wings: rig.wings, folded: own?.folds ? WING_TYPES[dragon.look.wingType].rest.pose : null }, { eyeL } = rig.sockets, { kind, size, deep } = rig.skin ?? SMOOTH, eyes = eyesOf({ ...EYES, ...rig.eye }, own && dragon.look, own ? growth : 1), defines = { ...(own && { OWN: 1 }), ...(own?.laid && { LAID: 1 }), ...(own?.hided && { HIDED: 1 }), ...(head && { HEADED: 1 }) };
    for (const { key, up, at } of list) {
        bones[key].position.set(...at.map((value, i) => value - (up ? rest.at[up][i] : 0)));
        (up ? bones[up] : body).add(bones[key]);
    }
    const throat = NECK.map((key) => [key, bones[key].position.clone()]);
    const net = geometry.attributes, large = 1 + (own?.body.head ?? 0), grin = rig.grin ?? 1, lowest = measureOf(list, { positions: net.position.array, held: net.skinIndex.array, weights: net.skinWeight.array, rough: net.rough.array }, large), lows = {}, grasps = {};
    rest.settle = settling(rest, lowest);
    const mouth = () => lipsOf({ positions: net.position.array, made: (net.made ?? net.position).array, rough: net.rough.array }, rig).map((value, i) => rest.at.head[i] + (value - rest.at.head[i]) * rig.big[i] * large);
    const uniforms = {
        map: { value: map }, size: { value: new Vector2(1, 1) }, line: { value: 1 },
        sun: { value: new Vector3() }, lampAt: { value: Array.from({ length: LAMPS }, () => new Vector3()) }, lampTone: { value: Array.from({ length: LAMPS }, () => new Color(0, 0, 0)) }, edge: { value: new Vector2(...(rig.edge ?? (rig.shade ? [0.27, 0.43] : [0.34, 0.58]))) }, warm: { value: new Color(...(rig.tone ?? [1.06, 1.045, 1.01])) }, cool: { value: new Color(...(rig.shade ?? COOL)) }, covered: { value: rig.shade ? 1 : 0 }, armAt: { value: ['fore1', 'fore2', 'fore3'].map((name) => new Vector3(...rig.bones.find((bone) => bone.name === name).at)) }, lifted: { value: new Vector2() }, hand: { value: rig.hand ?? 0 }, bellyTone: { value: new Vector3(...(rig.belly?.tone ?? [0, 0, 0])) }, bellyShade: { value: new Vector3(...(rig.belly?.shade ?? COOL)) },
        grey: { value: own ? eyes.grey : 0 }, eyeSpot: { value: new Vector3(...eyeL.at) }, eyeFace: { value: new Vector3(...eyeL.to).normalize() }, eyeView: { value: new Vector3(1, 0, 0) }, eyeSize: { value: EYE_SIZE * eyes.size }, eyeLook: { value: new Vector4(eyes.slant, eyes.fierce, eyes.lid, eyes.lash) }, eyeInk: { value: new Vector3(eyes.thin, eyes.brow, eyes.blush) }, browCock: { value: 0 }, browLine: { value: (rig.brow ?? Array.from({ length: BROW }, () => [9, 9, 9])).map((at, _, all) => new Vector3(...all[2]).lerp(new Vector3(...at), eyes.browLong)) }, browWide: { value: eyes.wide }, eyeLean: { value: eyes.lean ?? LEAN }, irisTone: { value: new Vector3(...eyes.iris) }, hollows: { value: HOLLOWS * eyes.hollows }, slit: { value: eyes.slit }, eyeForm: { value: new Vector4(eyes.low, eyes.point, 1 / (1 - eyes.high), eyes.heavy) }, ...lashUniforms(eyes.lashes), gaze: { value: new Vector2() }, shut: { value: 0 }, glad: { value: 0 },
        open: { value: 0 }, teethOut: { value: new Vector4(...outOf(dragon ?? { species: shared.name }, own ? growth : 1)) }, teeth: { value: teethOf(dragon ?? { species: shared.name }).map((four) => new Vector4(...four)) }, headAt: { value: new Vector2(...rig.head) }, lips: { value: rig.lips }, mouthEnd: { value: new Vector2(rig.mouthEnd ?? 1.35, !rig.mouthEnd ? 0 : (own ? smirkOf(dragon) : SMIRKS.calm) * grin) }, mouthFit: { value: new Vector3(...(rig.face ?? [1, 1, 1])) },
        headMap: { value: head }, headBox: { value: new Vector3(...(rig.over ? [...rig.over.at, rig.over.half] : [0, 0, 1])) }, skins: { value: skins }, growths: { value: growths }, skinKind: { value: new Vector4(...kind) }, skinSize: { value: size }, skinDeep: { value: deep * eyes.skin }, ...own?.uniforms, ...air.uniforms,
    };
    if (own?.shade) { // other colours have other shades than those its kind was painted with
        uniforms.cool.value.setRGB(...own.shade).multiply(uniforms.warm.value);
        uniforms.bellyShade.value.fromArray(uniforms.cool.value.toArray()).lerp(new Vector3(1, 1, 1), 0.45);
    }
    const materials = [new ShaderMaterial({ ...inAir(OUTLINE, air), uniforms, defines, side: BackSide }), new ShaderMaterial({ ...inAir(BODY, air), uniforms, defines, side: DoubleSide, alphaToCoverage: true, ...OVER }), new ShaderMaterial({ ...SHADOW, transparent: true, depthWrite: false })];
    body.updateMatrixWorld(true);
    const skeleton = new Skeleton(list.map(({ key }) => bones[key]));
    bones.head.scale.set(...rig.big).multiplyScalar(large); // young ones have large heads; the form at rest is the painted one
    group.add(body, ...materials.slice(0, 2).map((material) => {
        const mesh = new SkinnedMesh(geometry, material);
        mesh.frustumCulled = false; // its box is the one at rest
        mesh.bind(skeleton, new Matrix4());
        return mesh;
    }));
    const spots = Array.from({ length: FOOTING }, () => new Vector4()), shadow = new Mesh(new PlaneGeometry(2.4, 1.6), materials[2]), here = new Vector3();
    Object.assign(materials[2].uniforms, { spots: { value: spots }, shade: { value: new Vector4(...SHADE, 1) } });
    const wake = dragon && wakeOf(dragon), about = wake ? createAura(wake, Boolean(auraOf(dragon)), air) : null, tip = rest.tip.map((value, i) => value - rest.at.tail6[i]);
    let lips = null; // from the bone of its head
    if (about) group.add(about.mesh);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = LIES;
    group.add(shadow);
    const brows = uniforms.browLine.value.map(({ y }) => y), { fierce } = eyes, corner = uniforms.mouthEnd.value.y, headIndex = list.findIndex(({ key }) => key === 'head'), toHead = new Matrix4();

    return {
        group, rest, drawn: own?.body.drawn ?? 1, stride: strideOf(rest.at),
        /** What else is seen among its hands is lit by the same. */
        lights: { sun: uniforms.sun, lampAt: uniforms.lampAt, lampTone: uniforms.lampTone },
        /** radius: of what it eats -> { mouth: [x, y] of its lips while it stands, ...graspOf() } */
        grasp(radius) { return (grasps[radius] ??= { mouth: mouth(), ...graspOf(rest.at, mouth(), radius) }); },
        /** pose: of moves.js, how its bones lie, instead of action, time, look and nod; smile: how much the corner of its mouth is higher than by nature; brow: raised or lowered, frown: its inner end down or up, -1..1; cock: the left one higher; cheek: how far it pushes the lower lid up; glad: 0..1, eyes that are shut laugh instead of sleeping; blush: how red its cheeks are */
        pose({ action = 'stand', time = 0, look = 0, nod = 0, talk = 0, shut = 0, gaze = [0, 0], spread = action === 'fly' ? 1 : 0, pose = null, smile = 0, brow = 0, frown = 0, cock = 0, cheek = 0, glad = 0, blush = 0 }) {
            const { hip, wide, neck = 1, skull = [0, 0], turns } = pose ?? poseOf(rest, action, time, { look, nod, spread });
            uniforms.mouthEnd.value.y = Math.min(BROADEST, Math.max(0, corner + smile * grin));
            uniforms.browLine.value.forEach((point, i) => { const inner = 1 - i / (brows.length - 1); point.y = brows[i] + BROWS.rise * brow + BROWS.level * inner - (frown < 0 ? BROWS.sorry * (inner - 0.5) : BROWS.frown * inner) * frown; });
            uniforms.browCock.value = BROWS.cock * cock;
            uniforms.eyeInk.value.z = eyes.blush + blush;
            uniforms.eyeForm.value.x = eyes.low + cheek;
            const awake = Math.max(0, 1 - 4 * shut); // a lid that sinks for sleep is level, or it looks cross
            uniforms.eyeLook.value.y = Math.max(0, fierce + BROWS.lid * frown) * awake;
            uniforms.eyeLook.value.x = eyes.slant * awake + BROWS.sad * Math.min(0, frown);
            if (own?.folds) foldTo(own, 1 - spread);
            for (const { key } of list) { const [x, y, z, order = 'XYZ'] = turns[key] ?? [0, 0, 0]; bones[key].rotation.set(x, y, z, order); }
            uniforms.lifted.value.set(...['fore1L', 'fore1R'].map((key) => liftOf(bones[key].quaternion)));
            bones.hip.position.set(...hip);
            for (const [key, reach] of throat) bones[key].position.copy(reach).multiplyScalar(neck);
            bones.head.position.x += skull[0];
            bones.head.position.y += skull[1];
            bones.wing1L.scale.setScalar(wide);
            bones.wing1R.scale.setScalar(wide);
            bones.jaw.rotation.z = (rig.cut ? JAW : UNCUT) * talk;
            bones.head.rotation.z += HEAD_BACK * Math.max(0, talk - WORDS) / (1 - WORDS);
            uniforms.open.value = talk;
            uniforms.shut.value = shut;
            uniforms.glad.value = glad;
            uniforms.gaze.value.set(...gaze);
        },
        /** After pose() and once it stands where it is seen. */
        light({ width, height, line, view, sun = null, lamps = [] }) {
            group.updateMatrixWorld(true);
            uniforms.size.value.set(width, height);
            uniforms.line.value = line;
            if (uniforms.tall) uniforms.tall.value = group.scale.y;
            if (sun) uniforms.sun.value.set(...sun).normalize(); else uniforms.sun.value.set(-0.35, 0.85, 0).addScaledVector(view, 0.4).normalize();
            uniforms.lampTone.value.forEach((tone, i) => {
                const lamp = lamps[i];
                if (lamp) { tone.setRGB(...lamp.color).multiplyScalar(lamp.strength); uniforms.lampAt.value[i].set(...lamp.at); } else tone.setScalar(0);
            });
            if (shadow.visible) spotsUnder(rest.at, (bone) => group.worldToLocal(bones[bone].getWorldPosition(here)).toArray(), shadow.position.y - LIES, rest.fours).forEach((spot, i) => spots[i].set(...spot));
            toHead.multiplyMatrices(bones.head.matrixWorld, skeleton.boneInverses[headIndex]).invert();
            uniforms.eyeView.value.copy(view).transformDirection(toHead);
        },
        /** What comes off it (data/dragonAuras.js), after light(). at: 0..1 round and round, null: nothing; blows: 0..1 how hard it breathes that out, wind: how fast it flies, heights in a second */
        floats(at, { blows = 0, wind = 0 } = {}) {
            if (!about) return;
            if (at === null) return about.clear();
            const large = group.scale.y, placeOf = (bone, [x, y, z]) => bones[bone].localToWorld(here.set(x, y, z)), placed = (bone, off) => placeOf(bone, off).toArray().map((value) => value / large);
            lips ??= lipsOf({ positions: net.position.array, made: (net.made ?? net.position).array, rough: net.rough.array }, rig).map((value, i) => value - rest.at.head[i]);
            const mouth = placed('head', [...lips, 0]), way = here.set(1, BREATH_DOWN, 0).transformDirection(bones.head.matrixWorld).toArray(), back = here.set(-wind, 0, 0).applyQuaternion(group.quaternion).toArray();
            about.show(at, placeOf, large, shadow.visible ? group.position.y + shadow.position.y * large : undefined, { tip: placed('tail6', tip), wind: back, mouth, way, blows });
        },
        /** How low it is seen when it rests like that ('sit', 'lie') or stands, heights from where it is put; heading: of its body, up: what is up in the picture, [x, y, z] */
        low(action, heading, up) { return (lows[`${action} ${heading.toFixed(2)}`] ??= Math.min(...Object.values(lowest(poseOf(rest, action, 0, { ...STILL, near: Math.cos(heading), side: Math.cos(heading) < -0.1 ? -1 : 1 }), up, heading)))); },
        /** place: from the bone of its head, heights -> the same Vector3, in the world */
        from: (bone, place) => bones[bone].localToWorld(place),
        shadow(on) { shadow.visible = on; },
        /** What its shade falls on. ground: how high it lies there, as group.position counts; shade: [r, g, b] 0..1, much: 0..1 how dark */
        rests({ ground = group.position.y, shade = SHADE, much = 1 } = {}) { shadow.position.y = (ground - group.position.y) / group.scale.y + LIES; materials[2].uniforms.shade.value.set(...shade, much); },
        /** how dark its hollows are, 0..1, for a comparison */
        hollows(much) { uniforms.hollows.value = much; },
        /** whether a brush is seen in its light and shade */
        brush(on) { uniforms.hand.value = on ? rig.hand ?? 0 : 0; },
        skin(on) { uniforms.skinDeep.value = on ? deep * eyes.skin : 0; },
        dispose() { for (const material of materials) material.dispose(); shadow.geometry.dispose(); about?.dispose(); skeleton.dispose(); own?.dispose(); },
    };
}
