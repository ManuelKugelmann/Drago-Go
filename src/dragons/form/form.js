// A dragon as a 3D form with its painting laid on, in a three.js scene. With a dragon it gets its colours, age, build and all it wears.
import { AddEquation, BackSide, Bone, BufferAttribute, BufferGeometry, Color, CustomBlending, Data3DTexture, DataTexture, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, RepeatWrapping, ShaderMaterial, Skeleton, SkinnedMesh, Sphere, Texture, Vector2, Vector3, Vector4 } from 'three';
import { detail, PLAIN_FROM } from '../../fidelity.js';
import { auraOf, wakeOf } from '../../data/dragonAuras.js';
import { AGES, curlsOf, SMIRKS } from '../../data/dragonFormParts.js';
import { eyeballOf } from '../../data/dragonEyeballs.js';
import { eyeCutOf } from '../../data/dragonEyeCuts.js';
import { neckOf } from '../../data/dragonNecks.js';
import { irisOf } from '../../data/dragonPupils.js';
import { reflectionsOf } from '../../data/dragonReflections.js';
import { shadesOf } from '../../data/dragonShades.js';
import { skinnedAs } from '../../data/dragonSkins.js';
import { tongueFor } from '../../data/dragonTongues.js';
import { wingRootsOf } from '../../data/dragonWingRoots.js';
import { WINGS } from '../../data/dragonWears.js';
import { WING_TYPES } from '../../data/dragonWingTypes.js';
import { SURROUNDINGS } from '../../data/surroundings.js';
import { hatchlingOf } from '../painted/body.js';
import { TABLE } from '../painted/colours.js';
import { createAura } from './aura.js';
import { BACK } from './dabbed.js';
import { seatedIn } from './eye-seats.js';
import { EYE_SIZE } from './eyeballs.js';
import { DABS, dabs } from './dabs.js';
import { FOOTING, spotsUnder } from './footing.js';
import { besideHead, glintOf, sunToneOf, uprightOf } from './glints.js';
import { graspOf, lipsOf } from './grasp.js';
import { unpacked } from './laid-file.js';
import { inTurn } from './turns.js';
import { airyOf, poseOf } from './poses.js';
import { carriedBy } from './moves.js';
import { netOf } from './net.js';
import { nostrilsOf } from './nostril-shade.js';
import { ribbonTone } from './ribbon.js';
import { byAge } from './reshape.js';
import { bonesOf, NECK, surfaceOf } from './rig.js';
import { measureOf, settled, STILL, tailLiftOf } from './settle.js';
import { strideOf } from './steps.js';
import { createTied } from './tied.js';
import { BROW } from './eye-shade.js';
import { MEASURED, SHORT } from './mouth-shade.js';
import { BODY, CLEAR, inAir, OUTLINE, SHADOW } from './shade.js';
import { tongueIn } from './tongue.js';
import { beakOf, coatOn, eyesFor, lashUniforms, marksOn, outOf, patchesOf, smirkOf, teethOf, tintOf } from './tint.js';

const address = (file) => `${import.meta.env.BASE_URL}art/dragons/form/${file}`;
const MOSS = 3; // of data/dragonSkins.js
const SMOOTH = { kind: [1, 0, 0, 0], size: 3.4, deep: 0 }; // skins: which channel of skins.png, how small, how deep
const SINKS = [0.3, 1.2], UNDER_EYE = 1.5, STEEPEST = 1.45; // how far the middle of its mouth goes down when it smiles, against its corners; halves of an eye these stay under it; SMILED in shade.js
const BROADEST = 0.064; // heights: a smile that pulls its corners higher would be a grin
const LEAN = 0.62, AHEAD = 0.67, COOL = [0.8, 0.85, 0.95], THROWN = 0.9; // how much of the light its place throws back is seen on it
const BROWS = { rise: 0.01, frown: 0.017, lid: 0.22, sorry: 0.08, cock: 0.006, sad: 0.1, droop: 0.26, tired: 0.12 }; // what a mood does: heights its brow goes up, its inner end down, sorry: inner ends up and outer ones down; how far the lid comes down there; the outer corner of a sad eye hangs, and more that of a worn-out one; one brow higher than the other
const SAME = { inner: ['LAID', 'HIDED', 'HEADED'], worn: ['HEADED'], winged: ['HIDED', 'HEADED'] }; // what makes no difference to a part: for that no other program is made
const JAW = { words: -0.26, wide: -0.36 }, UNCUT = -0.09, HEAD_BACK = 0.12, WORDS = 0.6; // turns: up to WORDS its mouth opens for words, which do not shake its head, then wide, for a yawn or a bite
const HOLLOWS = 0.6; // how much darker it is where little light gets in
const BREATHES = [0.03, 0.045, 0.08], ON_CHEST = ['neck1', 'fore1L', 'fore1R', 'wing1L', 'wing1R']; // so much larger its chest gets with a breath, ahead, up and to its sides; what hangs on it goes along, but does not get larger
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

const TURNS = 0.2; // radians between two angles at which it is measured how low it rests
const AROUND_IT = new Sphere(new Vector3(0, 0.5, 0), 2); // heights: large enough for every body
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
    for (const [key, values, size] of [['position', surface.positions, 3], ['normal', surface.normals, 3], ['uv', surface.uvs, 2], ['skinIndex', surface.bones, 4], ['skinWeight', surface.weights, 4], ['rough', surface.rough, 1]]) geometry.setAttribute(key, attributeOf(values, size));
    geometry.setIndex(new BufferAttribute(surface.index, 1));
    geometry.setDrawRange(0, surface.ends[Math.min(fins, surface.ends.length - 1)]);
    return { name, rig, surface, fins, lines, geometry, map, skins, growths, head, dispose() { geometry.dispose(); map.dispose(); head?.dispose(); } };
}

/** All as decimals: for whole numbers a browser on Windows builds every program a second time when it is drawn with first, and the page stands still for up to a second. */
const attributeOf = (values, size) => new BufferAttribute(values instanceof Float32Array ? values : Float32Array.from(values), size);

/** How much of the tone of its back there is so far down from it, as in dabbed.js. */
const backAt = (down) => { const t = Math.min(1, Math.max(0, 1 - down / BACK)); return t * t * (3 - 2 * t); };
/** The net of one dragon and the colours of its painting. */
function ownOf(shared, dragon, net, growth) {
    const { rig } = shared, colours = tintOf(dragon), coat = coatOn(dragon), geometry = new BufferGeometry(), marks = marksOn(dragon, rig), table = new Data3DTexture(colours.table ?? plainTable(), TABLE, TABLE, TABLE), root = wingRootsOf({ species: shared.name, look: dragon.look });
    const skin = skinnedAs(dragon), laid = Boolean(net.lists.laid), { back, ends } = shadesOf(shared.name);
    for (const [key, [values, size]] of Object.entries(net.lists)) geometry.setAttribute(key, attributeOf(values, size));
    geometry.setIndex(new BufferAttribute(net.index, 1));
    Object.values(net.portions).forEach(([from, many], i) => geometry.addGroup(from, many, i));
    Object.assign(table, { minFilter: LinearFilter, magFilter: LinearFilter, needsUpdate: true });
    const uniforms = {
        table: { value: table }, patches: { value: new Vector4(...patchesOf(dragon)) }, coatKind: { value: coat.kind }, coatTone: { value: new Vector4(...coat.tone) }, rainbow: { value: colours.rainbow }, ...beakOf(dragon, rig, shared.surface, colours), hideAt: { value: new Vector4(...net.hide) }, lidTones: { value: new Vector4(...net.lids) }, rootHow: { value: new Vector4(root.many, root.long, root.blunt, root.wild) }, rootShaft: { value: root.shaft }, u_marked: { value: marks?.count ?? 0 }, u_marks: { value: marks?.places ?? new Float32Array(32) }, u_markForm: { value: marks?.form ?? 0 }, u_markTurn: { value: new Vector2(1, 0) },
        u_markAt: { value: marks ? new Vector4(...marks.at, 1 / marks.unit, -1 / marks.unit) : new Vector4() }, u_markColour: { value: new Vector4(...(marks?.colour ?? [0, 0, 0]), marks?.bright ?? 1) },
    };
    if (laid) Object.assign(uniforms, { hideBack: { value: backAt(net.back) }, dabs: { value: strokes() }, dabHow: { value: new Vector3(...STROKES) }, backTone: { value: new Vector4(...new Color().setStyle(back[0], NoColorSpace).toArray(), back[1]) }, endTone: { value: new Vector4(...new Color().setStyle(ends[0], NoColorSpace).toArray(), ends[1]) } });
    if (skin) Object.assign(uniforms, { hideForm: { value: new Vector4(skin.form, skin.size, skin.deep * byAge(AGES.skin, growth), skin.plain) }, hideMore: { value: new Vector3(skin.tints, skin.dapples, net.head) }, tall: { value: 1 }, mossy: { value: grown } });
    if (skin?.form === MOSS && !grown) { // another kind that wears it: it is seen as soon as it is there
        const form = uniforms.hideForm.value, own = form.clone();
        form.set(0, skin.size, 0, 0);
        mossOnce().then((moss) => { uniforms.mossy.value = moss; form.copy(own); }, () => {});
    }
    return { parts: Object.keys(net.portions), hided: Boolean(skin), laid, bones: net.bones, body: net.body, shade: colours.shade, folds: foldsOf(net), geometry, uniforms, dispose() { geometry.dispose(); table.dispose(); } };
}
/** What it needs to touch the ground when it rests, asked for the first time it does. */
const settling = (rest, lowest) => { const known = {}, once = (action) => (known[action] ??= settled(rest, action, lowest)); return { get sit() { return once('sit'); }, get lie() { return once('lie'); } }; };
/** Its wings spread and folded, to put them between the two. */
function foldsOf({ folds, lists: { position: [positions], normal: [normals] } }) {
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

/** What one part of a body (portions.js) is drawn with. defines: what this dragon has of all that a program can know */
export const bodyMaterial = (part, { defines, uniforms, air }) => new ShaderMaterial({ ...inAir(BODY[part], air), uniforms, defines: Object.fromEntries(Object.entries(defines).filter(([name]) => !SAME[part]?.includes(name))), side: DoubleSide, alphaToCoverage: true, ...OVER });

/** dragon: { species, look, seed } with its growth: it is that one, with all it has of its own (only for a form with `grow`); left out: as its kind is. air: { uniforms, code } of the place, its code defines `vec3 airOver(vec3 c)` (haze, night; the uniforms are used as they are, not copied).
 -> { group, drawn: how much smaller it is to be shown for its build, stride: how far it goes in one round of 'walk', in its own height, pose({ action, time, look, nod, talk, shut, gaze: [right, up], -1..1, where its eyes look, spread: 0..1, how far wings that can fold are open on foot, air: 0..1, how much its wings carry it, flaps: how often they have beaten }), light({ width, height, line, view: towards the eye, sun?: where the light of the place comes from, lamps?: [{ at, color, strength }] near by, place?: { name, much } of the painted one it stands in, of data/surroundings.js }), skin(on), shadow(on), rests({ ground, shade, much }), dispose() } */
export function createForm(shared, { air = CLEAR, dragon = null, growth, fed, fine = false, net: ready = null } = {}) {
    const { map, skins, growths, head } = shared, rig = dragon && shared.rig.grow ? seatedIn(shared.rig, shared.surface, dragon, eyesFor(shared.rig, dragon, growth).size, growth) : shared.rig, own = dragon && rig.grow ? ownOf(shared, dragon, ready ?? netOf(shared, dragon, { growth, fed, fine, colours: tintOf(dragon) }), growth) : null, geometry = own?.geometry ?? shared.geometry;
    const list = own?.bones ?? bonesOf(rig.bones), bones = Object.fromEntries(list.map(({ key }) => [key, new Bone()])), body = new Group(), group = new Group();
    const rest = { at: Object.fromEntries(list.map(({ key, at }) => [key, at])), tip: tipOf(rig, list), tongue: tongueFor(dragon ?? { species: shared.name }), fours: dragon?.look?.gait === 'four', neck: neckOf(dragon?.look), curls: curlsOf(dragon?.species, growth), wings: rig.wings, folded: own?.folds ? WING_TYPES[dragon.look.wingType].rest.pose : null }, { eyeL } = rig.sockets, { kind, size, deep } = rig.skin ?? SMOOTH, cut = eyeCutOf(dragon ?? { species: shared.name }), iris = irisOf(dragon ?? { species: shared.name }), eyes = eyesFor(rig, own ? dragon : { species: shared.name }, own ? growth : 1), defines = { ...(own && { OWN: 1 }), ...(own?.laid && { LAID: 1 }), ...(own?.hided && { HIDED: 1 }), ...(head && { HEADED: 1 }) };
    for (const { key, up, at } of list) {
        bones[key].position.set(...at.map((value, i) => value - (up ? rest.at[up][i] : 0)));
        (up ? bones[up] : body).add(bones[key]);
    }
    const throat = NECK.map((key) => [key, bones[key].position.clone()]);
    const net = geometry.attributes, large = 1 + (own?.body.head ?? 0), grin = rig.grin ?? 1, lowest = measureOf(list, { positions: net.position.array, held: net.skinIndex.array, weights: net.skinWeight.array, rough: net.rough.array, index: geometry.index.array }, large), lows = {}, grasps = {};
    rest.settle = settling(rest, lowest);
    rest.lift = own ? tailLiftOf(rest, lowest, own.body.drawn) : 0;
    rest.airy = own ? airyOf(own.body.wings * (WINGS[dragon.look?.wings] ?? 1)) : 1;
    const mouth = () => lipsOf({ positions: net.position.array, made: (net.made ?? net.position).array, rough: net.rough.array }, rig).map((value, i) => rest.at.head[i] + (value - rest.at.head[i]) * rig.big[i] * large);
    const open = own ? 0.5 * hatchlingOf(growth ?? 1) : 0; // the pupils of a small one are rounder
    const lies = own && tongueIn({ position: net.position.array, rough: net.rough.array, uv: net.uv.array }), { tongue } = rest;
    const uniforms = {
        tongueAt: { value: new Vector4(...(lies ? [...lies.root, ...lies.tip] : [])) }, tongueLips: { value: new Vector4(...(lies ? [...lies.lip, lies.half, tongue.long * (lies.lip[0] - lies.root[0])] : [])) }, tongueMoves: { value: new Vector3() }, tongueForm: { value: new Vector4(tongue.from, tongue.full, tongue.round, tongue.fork ?? 0) },
        map: { value: map }, size: { value: new Vector2(1, 1) }, line: { value: 1 },
        sun: { value: new Vector3() }, lampAt: { value: Array.from({ length: LAMPS }, () => new Vector3()) }, lampTone: { value: Array.from({ length: LAMPS }, () => new Color(0, 0, 0)) }, edge: { value: new Vector2(...(rig.edge ?? (rig.shade ? [0.27, 0.43] : [0.34, 0.58]))) }, warm: { value: new Color(...(rig.tone ?? [1.06, 1.045, 1.01])) }, cool: { value: new Color(...(rig.shade ?? COOL)) }, covered: { value: rig.shade ? 1 : 0 }, armAt: { value: ['fore1', 'fore2', 'fore3'].map((name) => new Vector3(...rig.bones.find((bone) => bone.name === name).at)) }, lifted: { value: new Vector2() }, hand: { value: rig.hand ?? 0 }, bellyTone: { value: new Vector3(...(rig.belly?.tone ?? [0, 0, 0])) }, bellyShade: { value: new Vector3(...(rig.belly?.shade ?? COOL)) },
        above: { value: new Vector3() }, below: { value: new Vector3() }, behind: { value: new Vector3() }, thrown: { value: 0 },
        grey: { value: own ? eyes.grey : 0 }, hair: { value: new Vector2() }, eyeSpot: { value: new Vector3(...eyeL.at) }, eyeFace: { value: new Vector3(...eyeL.to).normalize() }, eyeView: { value: new Vector3(1, 0, 0) }, eyeSize: { value: EYE_SIZE * eyes.size }, eyeBall: { value: new Vector2(...eyeballOf(dragon ?? { species: shared.name })) }, eyeLook: { value: new Vector4(eyes.slant, eyes.fierce, eyes.lid, eyes.lash) }, eyeInk: { value: new Vector3(eyes.thin, eyes.brow, eyes.blush) }, browCock: { value: 0 }, browLine: { value: (rig.brow ?? Array.from({ length: BROW }, () => [9, 9, 9])).map((at, _, all) => new Vector3(...all[2]).lerp(new Vector3(...at), eyes.browLong)) }, browWide: { value: eyes.wide }, eyeLean: { value: (eyes.lean ?? LEAN) * Math.min(1, (AHEAD / Math.atan2(eyeL.to[2], eyeL.to[0])) ** 2) }, snoutFrom: { value: rig.eyeWas?.at[0] ?? eyeL.at[0] }, eyeWas: { value: new Vector4(...(rig.eyeWas?.at ?? [9, 9, 9]), 0) }, irisTone: { value: new Vector3(...eyes.iris) }, seen: { value: reflectionsOf(dragon ?? { species: shared.name }).map((tone) => new Vector3(...tone)) }, glintAt: { value: Array.from({ length: LAMPS + 1 }, () => new Vector2()) }, upright: { value: new Vector2(0, 1) }, glintTone: { value: Array.from({ length: LAMPS + 1 }, () => new Color(0, 0, 0)) }, hollows: { value: HOLLOWS * eyes.hollows }, pupil: { value: new Vector4(...iris.pupil, 0) }, cutTop: { value: new Vector4(...cut.top, cut.rise) }, cutLow: { value: new Vector4(...cut.low, iris.iris) }, eyeForm: { value: new Vector4(eyes.low, eyes.point, 1 / (1 - eyes.high), eyes.heavy) }, ...lashUniforms(eyes.lashes), gaze: { value: new Vector2() }, shut: { value: 0 }, glad: { value: 0 },
        open: { value: 0 }, teethOut: { value: new Vector4(...outOf(dragon ?? { species: shared.name }, own ? growth : 1)) }, teeth: { value: teethOf(dragon ?? { species: shared.name }).map((four) => new Vector4(...four)) }, headAt: { value: new Vector2(...rig.head) }, lips: { value: rig.lips }, mouthEnd: { value: new Vector2(rig.mouthEnd ?? 1.35, !rig.mouthEnd ? 0 : (own ? smirkOf(dragon) : SMIRKS.calm) * grin) }, sinks: { value: SINKS[0] }, mouthFit: { value: new Vector3(...(rig.face ?? [1, 1, 1])) },
        headMap: { value: head }, headBox: { value: new Vector3(...(rig.over ? [...rig.over.at, rig.over.half] : [0, 0, 1])) }, skins: { value: skins }, growths: { value: growths }, skinKind: { value: new Vector4(...kind) }, skinSize: { value: size }, skinDeep: { value: deep * eyes.skin }, ...nostrilsOf(dragon?.species ?? shared.name), ...own?.uniforms, ...air.uniforms,
    };
    if (own?.shade) { // other colours have other shades than those its kind was painted with
        uniforms.cool.value.setRGB(...own.shade).multiply(uniforms.warm.value);
        uniforms.bellyShade.value.fromArray(uniforms.cool.value.toArray()).lerp(new Vector3(1, 1, 1), 0.45);
    }
    const painted = (part) => bodyMaterial(part, { defines, uniforms, air });
    const line = new ShaderMaterial({ ...inAir(OUTLINE, air), uniforms, defines: own ? { OWN: 1 } : {}, side: BackSide }), parts = own ? own.parts.map(painted) : painted('whole'), dark = new ShaderMaterial({ ...SHADOW, transparent: true, depthWrite: false });
    body.updateMatrixWorld(true);
    const skeleton = new Skeleton(list.map(({ key }) => bones[key]));
    bones.head.scale.set(...rig.big).multiplyScalar(large); // young ones have large heads; the form at rest is the painted one
    group.add(body, ...[line, parts].map((material) => {
        const mesh = new SkinnedMesh(geometry, material);
        Object.assign(mesh, { frustumCulled: false, boundingSphere: AROUND_IT }); // its box is the one at rest; three.js would work out the other for every new body, corner by corner
        mesh.bind(skeleton, new Matrix4());
        return mesh;
    }));
    const spots = Array.from({ length: FOOTING }, () => new Vector4()), shadow = new Mesh(new PlaneGeometry(2.4, 1.6), dark), here = new Vector3();
    Object.assign(dark.uniforms, { spots: { value: spots }, shade: { value: new Vector4(...SHADE, 1) } });
    const wake = dragon && wakeOf(dragon), about = wake ? createAura(wake, Boolean(auraOf(dragon)), air) : null, tip = rest.tip.map((value, i) => value - rest.at.tail6[i]);
    let lips = null, tied = null; // from the bone of its head; its ribbon
    if (about) group.add(about.mesh);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = LIES;
    group.add(shadow);
    const ends = Math.min(MEASURED, uniforms.mouthEnd.value.x * SHORT), room = Math.max(0.02, (eyeL.at[1] - EYE_SIZE * eyes.size * UNDER_EYE - uniforms.headAt.value.y + uniforms.mouthFit.value.y * (rig.lips ?? []).reduce((sum, part) => sum * ends + part, 0)) / STEEPEST); // from its corner up to its eye
    const brows = uniforms.browLine.value.map(({ y }) => y), { fierce } = eyes, corner = uniforms.mouthEnd.value.y, headIndex = list.findIndex(({ key }) => key === 'head'), toHead = new Matrix4(), inward = new Matrix4();

    tie(own && ribbonTone(dragon));
    return {
        /** For whoever draws it once more: its mesh, and what is cut out of that (CUT_AWAY in wing-shade.js). */
        mesh: group.children[2], cuts: { map: uniforms.map, growths: uniforms.growths },
        /** Ties a ribbon round its neck; tone: of ribbonTone(), null: takes it off. */
        tie,
        group, rest, drawn: own?.body.drawn ?? 1, stride: strideOf(rest.at),
        /** What else is seen among its hands is lit by the same. */
        lights: { sun: uniforms.sun, lampAt: uniforms.lampAt, lampTone: uniforms.lampTone },
        /** radius: of what it eats -> { mouth: [x, y] of its lips while it stands, ...graspOf() } */
        grasp(radius) { return (grasps[radius] ??= { mouth: mouth(), ...graspOf(rest.at, mouth(), radius) }); },
        /** pose: of moves.js, how its bones lie, instead of action, time, look and nod; smile: how much the corner of its mouth is higher than by nature, slack: how far it has sunk to level; brow: raised or lowered, frown: its inner end down or up, -1..1; cock: the left one higher; cheek: how far it pushes the lower lid up; glad: 0..1, eyes that are shut laugh instead of sleeping; blush: how red its cheeks are; wide: how far its pupils open, 0..1; tongue: how much of it is out, how far that is bent up, radians, and to the side, -1..1 */
        pose({ action = 'stand', time = 0, look = 0, nod = 0, talk = 0, shut = 0, gaze = [0, 0], spread = action === 'fly' ? 1 : 0, pose = null, run = 0, air = 0, flaps = 0, breath = 0, smile = 0, slack = 0, brow = 0, frown = 0, cock = 0, cheek = 0, glad = 0, blush = 0, wide: pupils = 0, hair = [0, 0], tongue: { out = 0, bend = 0, aside = 0 } = {} }) {
            const down = pose ?? poseOf(rest, action, time, { look, nod, spread, run }), { hip, wide, neck = 1, skull = [0, 0], turns } = air ? carriedBy(rest, down, air, flaps, { look, nod, spread: air }) : down;
            const smiles = Math.min(BROADEST, Math.max(0, corner * (1 - slack) + smile * grin)), up = Math.min(smiles, room);
            uniforms.mouthEnd.value.y = up;
            uniforms.sinks.value = Math.min(SINKS[1], Math.max(SINKS[0], ((1 + SINKS[0]) * smiles) / Math.max(up, 1e-3) - 1)); // where an eye is in its way the middle goes down instead
            uniforms.browLine.value.forEach((point, i) => { const inner = 1 - i / (brows.length - 1); point.y = brows[i] + BROWS.rise * brow - (frown < 0 ? BROWS.sorry * (inner - 0.5) : BROWS.frown * inner) * frown; });
            uniforms.browCock.value = BROWS.cock * cock;
            uniforms.eyeInk.value.z = eyes.blush + blush;
            uniforms.eyeForm.value.x = eyes.low + cheek;
            const awake = Math.max(0, 1 - 4 * shut); // a lid that sinks for sleep hangs a little to the outside, or it looks cross
            uniforms.eyeLook.value.y = Math.max(0, fierce + BROWS.lid * frown) * awake;
            uniforms.eyeLook.value.x = eyes.slant * awake - BROWS.tired * 4 * shut * (1 - shut) + BROWS.sad * Math.min(0, frown) - BROWS.droop * slack;
            if (own?.folds) foldTo(own, 1 - Math.max(spread, air));
            for (const { key } of list) { const [x, y, z, order = 'XYZ'] = turns[key] ?? [0, 0, 0]; bones[key].rotation.set(x, y, z, order); }
            uniforms.lifted.value.set(...['fore1L', 'fore1R'].map((key) => liftOf(bones[key].quaternion)));
            bones.hip.position.set(...hip);
            for (const [key, reach] of throat) bones[key].position.copy(reach).multiplyScalar(neck);
            bones.head.position.x += skull[0];
            bones.head.position.y += skull[1];
            bones.chest.scale.set(...BREATHES.map((much) => 1 + much * breath));
            for (const key of ON_CHEST) bones[key].scale.set(...BREATHES.map((much) => (key.startsWith('wing') ? wide : 1) / (1 + much * breath)));
            const agape = Math.max(0, talk - WORDS) / (1 - WORDS);
            bones.jaw.rotation.z = rig.cut ? JAW.words * talk + JAW.wide * agape : UNCUT * talk;
            bones.head.rotation.z += HEAD_BACK * agape;
            uniforms.open.value = talk;
            uniforms.tongueMoves.value.set(out, bend, aside);
            uniforms.shut.value = shut;
            uniforms.glad.value = glad;
            uniforms.hair.value.set(...hair);
            uniforms.pupil.value.w = Math.min(1, pupils + open);
            uniforms.gaze.value.set(...gaze);
        },
        /** After pose() and once it stands where it is seen. */
        light({ width, height, line, view, sun = null, lamps = [], place = null }) {
            group.updateMatrixWorld(true);
            inward.copy(group.matrixWorld).invert();
            uniforms.size.value.set(width, height);
            uniforms.line.value = line;
            const around = SURROUNDINGS[place?.name];
            uniforms.thrown.value = around ? THROWN * place.much : 0;
            if (around) for (const side of ['above', 'below', 'behind']) uniforms[side].value.fromArray(around[side]).multiplyScalar(around.gives);
            if (uniforms.tall) uniforms.tall.value = group.scale.y;
            if (sun) uniforms.sun.value.set(...sun).normalize(); else uniforms.sun.value.set(-0.35, 0.85, 0).addScaledVector(view, 0.4).normalize();
            uniforms.lampTone.value.forEach((tone, i) => {
                const lamp = lamps[i];
                if (lamp) { tone.setRGB(...lamp.color).multiplyScalar(lamp.strength); uniforms.lampAt.value[i].set(...lamp.at); } else tone.setScalar(0);
            });
            if (shadow.visible) spotsUnder(rest.at, (bone) => here.setFromMatrixPosition(bones[bone].matrixWorld).applyMatrix4(inward).toArray(), shadow.position.y - LIES, rest.fours).forEach((spot, i) => spots[i].set(...spot));
            toHead.multiplyMatrices(bones.head.matrixWorld, skeleton.boneInverses[headIndex]).invert();
            const to = uniforms.eyeView.value.copy(view).transformDirection(toHead).toArray(), upright = uprightOf(to, here.set(0, 1, 0).transformDirection(toHead).toArray()), glint = (i, way, sky) => uniforms.glintAt.value[i].set(...besideHead(glintOf(view.toArray(), way.toArray(), sky), upright));
            uniforms.upright.value.set(...upright);
            uniforms.glintTone.value[0].setRGB(...sunToneOf(uniforms.sun.value.toArray()));
            glint(0, here.copy(uniforms.sun.value), true);
            uniforms.lampAt.value.forEach((lamp, i) => { here.setFromMatrixPosition(bones.head.matrixWorld); glint(i + 1, here.subVectors(lamp, here), false); uniforms.glintTone.value[i + 1].copy(uniforms.lampTone.value[i]); });
        },
        /** What comes off it (data/dragonAuras.js), after light(). at: 0..1 round and round, null: nothing; blows: 0..1 how hard it breathes that out, wind: how fast it flies, heights in a second */
        floats(at, { blows = 0, wind = 0 } = {}) {
            if (!about) return;
            if (at === null) return about.clear();
            const large = group.scale.y, placeOf = (bone, [x, y, z]) => here.set(x, y, z).applyMatrix4(bones[bone].matrixWorld), placed = (bone, off) => placeOf(bone, off).toArray().map((value) => value / large);
            lips ??= lipsOf({ positions: net.position.array, made: (net.made ?? net.position).array, rough: net.rough.array }, rig).map((value, i) => value - rest.at.head[i]);
            const mouth = placed('head', [...lips, 0]), way = here.set(1, BREATH_DOWN, 0).transformDirection(bones.head.matrixWorld).toArray(), back = here.set(-wind, 0, 0).applyQuaternion(group.quaternion).toArray();
            about.show(at, placeOf, large, shadow.visible ? group.position.y + shadow.position.y * large : undefined, { tip: placed('tail6', tip), wind: back, mouth, way, blows });
        },
        /** How low it is seen when it rests like that ('sit', 'lie') or stands, heights from where it is put; heading: of its body, up: what is up in the picture, [x, y, z] */
        low(action, heading, up) { // one that turns asks for every angle: measured every few degrees, in between out of the two beside it
            const at = (step) => (lows[`${action} ${step} ${up[2]}`] ??= Math.min(...Object.values(lowest(poseOf(rest, action, 0, { ...STILL, near: Math.cos(step * TURNS), side: Math.cos(step * TURNS) < -0.1 ? -1 : 1 }), up, step * TURNS))));
            const step = Math.floor(heading / TURNS), share = heading / TURNS - step;
            return at(step) * (1 - share) + (share && at(step + 1) * share);
        },
        /** How much room it takes in this pose of moves.js, turned like that, pose, spread: as for pose() above, up: what is up in the picture -> { left, right, top }, heights from where it is put */
        room({ pose, spread = 0 }, heading, up) {
            if (own?.folds) foldTo(own, 1 - spread);
            return lowest.room(pose, heading, up);
        },
        /** How much of the room that is left for them its wings take (settle.js), pose, spread: as for pose() above; room: { aside, high }, heights from where it is put */
        wings({ pose, spread = 0 }, heading, up, room) {
            if (own?.folds) {
                if (!own.folds.known) for (const much of [0, 1]) { foldTo(own, much); lowest.findWings(); }
                own.folds.known = true;
                foldTo(own, 1 - spread);
            }
            return lowest.wings(pose, heading, up, room);
        },
        /** How high its tail reaches in this pose, seen like that, heights. */
        tailTop: (pose, heading, up) => lowest.tailTop(pose, heading, up),
        /** place: from the bone of its head, heights -> the same Vector3, in the world, after light() */
        from: (bone, place) => place.applyMatrix4(bones[bone].matrixWorld),
        shadow(on) { shadow.visible = on; },
        /** What its shade falls on. ground: how high it lies there, as group.position counts; shade: [r, g, b] 0..1, much: 0..1 how dark */
        rests({ ground = group.position.y, shade = SHADE, much = 1 } = {}) { shadow.position.y = (ground - group.position.y) / group.scale.y + LIES; dark.uniforms.shade.value.set(...shade, much); },
        /** how dark its hollows are, 0..1, for a comparison */
        hollows(much) { uniforms.hollows.value = much; },
        /** whether a brush is seen in its light and shade */
        brush(on) { uniforms.hand.value = on ? rig.hand ?? 0 : 0; },
        skin(on) { uniforms.skinDeep.value = on ? deep * eyes.skin : 0; },
        /** spared: Set of its materials that are still needed. */
        dispose(spared) { tied?.dispose(spared); for (const material of [line, parts, dark].flat()) if (!spared?.has(material)) material.dispose(); shadow.geometry.dispose(); about?.dispose(spared); skeleton.dispose(); own?.dispose(); },
    };

    function tie(tone) {
        if (tied) { group.remove(tied.mesh); tied.dispose(); }
        tied = tone && createTied(group.children[2], rest.at, tone, uniforms, air);
        if (tied) group.add(tied.mesh);
    }
}
