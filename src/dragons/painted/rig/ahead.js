// Draws the head that looks at the child (ahead.js) with its eyes, lids, mouth and horns, on the head of a body that stands sideways (draw.js).
import { inPicture, middleOf, mouthAhead, netOfHead, seatOf, turnedFace } from '../ahead.js';
import { lookThrough, netOnEye } from '../eyes.js';
import { paintIris } from '../irises/draw.js';
import { swell } from '../body.js';
import { eyeNets, lidAt } from '../seated.js';
import { tintOn, wornOn } from '../worn.js';
import { inRow } from './skin.js';
import { paintNet } from './tool.js';

const CORNERS = 1.4; // a painted eye may have a pointed corner beside the round lid: how far the skin of a shut one goes, times its width

/** image, head: of aheadOf (sheets.js). joint: the top one of the neck. dressed: of dressingOf (sheets.js). lids: of lidsOf (eyes.js), iris: of irisOf (irises/), muzzle: of placesOnMuzzle (snout.js). -> draw(tool, place, frame, { zoom, tint, show }), draw.middle: where the middle of the skull is, px of the painting; place: (px of the painting) => where it is on the target */
export function createHeadAhead({ image, head }, joint, dressed, lids, iris, muzzle = []) {
    const net = netOfHead(head), seat = seatOf(head, joint), [middle] = head.skull, eyes = head.eyes.map((box, i) => ({ box, net: netOnEye(box), lid: eyeNets(box), iris: iris?.eyes[head.kind][i], corners: netOnEye([box[0], box[1], CORNERS * box[2], box[3]]).shares }));
    const [left, top, side] = head.piece, quarter = head.kind === 'quarter'; // what grows on that one has its places in its own picture
    const worn = wornOn(dressed, quarter ? 'quarter' : 'front').map((one) => (quarter ? { ...one, points: one.points.map(([x, y]) => [left + x * side, top + y * side]) } : one));
    function draw(tool, place, frame, { zoom, tint, show }) {
        const face = turnedFace(head, frame.gaze.head), put = (shares) => inRow(shares, (share) => place(seat(face(muzzle.length ? swell(share, muzzle) : share)))), whole = { zoom, tint, show };
        const wear = (behind) => { for (const one of worn) if (one.behind === behind) paintNet(tool, one.image, { ...whole, at: put(one.points), uv: one.uv, triangles: one.triangles, tint: tintOn(one, tint) }); };
        wear(true);
        paintNet(tool, image, { ...whole, at: put(net.shares), uv: net.uv, triangles: net.triangles, jaw: frame.mouth > 0.01 ? mouthAhead(head, frame.mouth) : null });
        const shut = Math.max(frame.lid, lids.lid);
        for (const { box, net: eye, lid, corners, iris: lies } of eyes) {
            if (shut < 0.97) {
                const looks = lookThrough(eye, box, frame.gaze.eye), over = { ...whole, at: put(eye.shares), triangles: eye.triangles };
                paintNet(tool, image, { ...over, uv: inPicture(head, looks) });
                if (lies) paintIris(tool, iris, lies, frame.mood, { ...over, seen: looks });
            }
            if (shut <= 0.02) continue;
            if (shut > 0.8) paintNet(tool, image, { ...whole, show: (show ?? 1) * Math.min(1, (shut - 0.8) / 0.17), at: put(corners), uv: inPicture(head, corners, true), triangles: eye.triangles });
            const { at, from } = lidAt(lid, shut, shut < 0.9 ? (box[0] < middle ? lids.slant : -lids.slant) : 0);
            // the skin of the lid is that of the head without eyes, where it is; the painted line of the eye comes down with it
            const all = lid.lid.triangles, rows = all.length / 3;
            paintNet(tool, image, { ...whole, at: put(at), uv: inPicture(head, at, true), triangles: all.slice(0, rows) });
            paintNet(tool, image, { ...whole, at: put(at), uv: inPicture(head, from), triangles: all.slice(rows) });
        }
        wear(false);
    }
    draw.middle = middleOf(head, joint);
    return draw;
}
