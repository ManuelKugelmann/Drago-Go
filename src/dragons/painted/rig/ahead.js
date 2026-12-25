// Draws the head that looks at the child (ahead.js) with its eyes, lids, mouth and horns, on the head of a body that stands sideways (draw.js).
import { feetIn, goesAlong, inPicture, middleOf, mouthAhead, netOfHead, seatOf, stepInPicture, turnedFace, wayOfFace } from '../ahead.js';
import { netOnEye, wayOfLook } from '../eyes.js';
import { paintIris } from '../irises/draw.js';
import { inIris, stepInIris } from '../irises/place.js';
import { swell } from '../body.js';
import { eyeNets, lidAt } from '../seated.js';
import { tintOn, wornOn } from '../worn.js';
import { layOf, slideRow } from './rows.js';
import { paintNet } from './tool.js';

const CORNERS = 1.4; // a painted eye may have a pointed corner beside the round lid: how far the skin of a shut one goes, times its width

/** image, head: of aheadOf (sheets.js). joint: the top one of the neck. foot: between its feet, px of the painting. dressed: of dressingOf (sheets.js). lids: of lidsOf (eyes.js), iris: of irisOf (irises/), muzzle: of placesOnMuzzle (snout.js). -> draw(tool, place, frame, { zoom, tint, show }), draw.middle: where the middle of the skull is, px of the painting; place: (px of the painting) => where it is on the target */
export function createHeadAhead({ image, head }, { joint, foot }, dressed, lids, iris, muzzle = []) {
    const net = netOfHead(head), seat = seatOf(head, joint), [middle] = head.skull, eyes = head.eyes.map((box, i) => ({ box, net: netOnEye(box), lid: eyeNets(box), iris: iris?.eyes[head.kind][i], corners: netOnEye([box[0], box[1], CORNERS * box[2], box[3]]).shares }));
    const [left, top, side] = head.piece, quarter = head.kind === 'quarter'; // what grows on that one has its places in its own picture
    const worn = wornOn(dressed, quarter ? 'quarter' : 'front').map((one) => (quarter ? { ...one, points: one.points.map(([x, y]) => [left + x * side, top + y * side]) } : one));
    // What never changes is worked out once: where each place of a net sits, and how much of a turn of the face it goes along with.
    const onMuzzle = (share) => (muzzle.length ? swell(share, muzzle) : share);
    const layIn = (shares) => { const all = shares.map(onMuzzle); return layOf(all.map(seat), { deep: all.map((share) => goesAlong(head, share)) }); };
    let whole = null; // of the whole head; made when it first looks out
    function layAll() {
        if (whole) return;
        whole = layIn(net.shares);
        for (const one of worn) one.lay = layIn(one.points);
        for (const eye of eyes) layEye(eye);
    }
    function layEye(eye) {
        const { shares, parts } = eye.net, onPicture = inPicture(head, shares);
        const over = eye.iris && inIris(shares, eye.iris);
        Object.assign(eye, { lay: layIn(shares), shutLay: layIn(eye.corners), skin: inPicture(head, eye.corners, true) });
        eye.look = (way) => slideRow(onPicture, parts, stepInPicture(head, way), eye.seen ??= new Float32Array(onPicture.length));
        eye.lookIris = (way) => slideRow(over, parts, stepInIris(way, eye.iris), eye.seenIris ??= new Float32Array(over.length));
    }
    const [seatX, seatY] = seat([0, 0]), feet = feetIn(head, joint, foot, [middle, (head.skull[1] + head.skull[2]) / 2]);
    for (const eye of eyes) eye.feet = feetIn(head, joint, foot, eye.box, true);

    // place: (what layOf gave, how far the middle of the face goes) -> where all of it is in the picture, in a row
    function putting(place, { gaze }) {
        layAll();
        const [turnX, turnY] = seat(wayOfFace(head, gaze.head)), way = [turnX - seatX, turnY - seatY];
        return (lay) => place(lay, way);
    }
    function draw(tool, place, frame, all) {
        const { tint, show } = all, put = putting(place, frame);
        const face = turnedFace(head, frame.gaze.head), putNew = (shares) => place(layOf(shares.map((share) => seat(face(onMuzzle(share))))), [0, 0]); // a lid on its way
        const wear = (behind) => { for (const one of worn) if (one.behind === behind) paintNet(tool, one.image, { ...all, at: put(one.lay), uv: one.uv, stays: true, triangles: one.triangles, tint: tintOn(one, tint) }); };
        wear(true);
        paintNet(tool, image, { ...all, feet, at: put(whole), uv: net.uv, stays: true, triangles: net.triangles, jaw: frame.mouth > 0.01 ? mouthAhead(head, frame.mouth) : null });
        const shut = Math.max(frame.lid, lids.lid);
        for (const { box, net: { triangles }, lay, look, lookIris, lid, shutLay, skin, feet: inSkin, iris: lies } of eyes) {
            if (shut < 0.97) {
                const looks = wayOfLook(box, frame.gaze.eye), over = { ...all, feet, at: put(lay), triangles };
                paintNet(tool, image, { ...over, uv: look(looks), eye: true });
                if (lies) paintIris(tool, iris, lies, frame.mood, { ...over, uv: lookIris(looks) });
            }
            if (shut <= 0.02) continue;
            if (shut > 0.8) paintNet(tool, image, { ...all, feet: inSkin, show: (show ?? 1) * Math.min(1, (shut - 0.8) / 0.17), at: put(shutLay), uv: skin, stays: true, triangles });
            const { at, from } = lidAt(lid, shut, shut < 0.9 ? (box[0] < middle ? lids.slant : -lids.slant) : 0);
            // the skin of the lid is that of the head without eyes, where it is; the painted line of the eye comes down with it
            const { triangles: both } = lid.lid, [upper, lower] = lid.halves ??= [both.slice(0, both.length / 3), both.slice(both.length / 3)], there = putNew(at);
            paintNet(tool, image, { ...all, feet: inSkin, at: there, uv: inPicture(head, at, true), triangles: upper });
            paintNet(tool, image, { ...all, feet, at: there, uv: inPicture(head, from), triangles: lower });
        }
        wear(false);
    }
    draw.middle = middleOf(head, joint);
    draw.measure = (place, frame) => { const put = putting(place, frame); put(whole); for (const one of worn) put(one.lay); }; // only where it lies
    return draw;
}
