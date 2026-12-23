// Draws the head that looks at the child (ahead.js) with its eyes, lids, mouth and horns, on the head of a body that stands sideways (draw.js).
import { FRONT_EYES } from '../../../data/dragonEyes.js';
import { inPicture, mouthAhead, netOfHead, seatOf, turnedFace } from '../ahead.js';
import { lookThrough, netOnEye } from '../eyes.js';
import { eyeNets, lidAt } from '../seated.js';
import { tintOn, wornOn } from '../worn.js';
import { paintNet } from './tool.js';

/** image: the picture of the head (sheets.js). joint: the top one of the neck. dressed: of dressingOf (sheets.js). lids: of lidsOf (eyes.js). -> draw(tool, place, frame, { zoom, tint, show }), place: (px of the painting) => where it is on the target */
export function createHeadAhead(image, species, joint, dressed, lids) {
    const net = netOfHead(species), seat = seatOf(species, joint), eyes = FRONT_EYES[species].map((box) => ({ box, net: netOnEye(box), lid: eyeNets(box) }));
    const worn = wornOn(dressed, 'front');
    return function draw(tool, place, frame, { zoom, tint, show }) {
        const face = turnedFace(species, frame.gaze.head), put = (shares) => Float32Array.from(shares.flatMap((share) => place(seat(face(share))))), whole = { zoom, tint, show };
        const wear = (behind) => { for (const one of worn) if (one.behind === behind) paintNet(tool, one.image, { ...whole, at: put(one.points), uv: one.uv, triangles: one.triangles, tint: tintOn(one, tint) }); };
        wear(true);
        paintNet(tool, image, { ...whole, at: put(net.shares), uv: net.uv, triangles: net.triangles, jaw: frame.mouth > 0.01 ? mouthAhead(species, frame.mouth) : null });
        const shut = Math.max(frame.lid, lids.lid);
        for (const { box, net: eye, lid } of eyes) {
            if (shut < 0.97) paintNet(tool, image, { ...whole, at: put(eye.shares), uv: inPicture(species, lookThrough(eye, box, frame.gaze.eye)), triangles: eye.triangles });
            if (shut <= 0.02) continue;
            const { at, from } = lidAt(lid, shut, shut < 0.9 ? (box[0] < 0.5 ? lids.slant : -lids.slant) : 0);
            // the skin of the lid is that of the head without eyes, where it is; the painted line of the eye comes down with it
            const all = lid.lid.triangles, rows = all.length / 3;
            paintNet(tool, image, { ...whole, at: put(at), uv: inPicture(species, at, true), triangles: all.slice(0, rows) });
            paintNet(tool, image, { ...whole, at: put(at), uv: inPicture(species, from), triangles: all.slice(rows) });
        }
        wear(false);
    };
}
