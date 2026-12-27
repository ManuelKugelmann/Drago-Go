// The lit windows of a meeting place in fog: their light spreads and gets softer. The picture (scripts/paint-lamps.py) is black where nothing shines and only makes brighter.

const SPREADS = [[24, 0.75], [64, 0.9]]; // drawn so many times smaller and large again: how far it spreads, and how much of it

const canvasOf = (width, height) => Object.assign(document.createElement('canvas'), { width: Math.max(2, Math.round(width)), height: Math.max(2, Math.round(height)) });

/** picture: of the lamps, or nothing. thick: how much fog there is, 0..1. -> what is laid over the painting */
export function lampsIn(picture, thick) {
    if (!picture || !thick) return picture;
    const all = canvasOf(picture.width, picture.height), ctx = all.getContext('2d');
    ctx.drawImage(picture, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    for (const [share, much] of SPREADS) {
        let soft = picture;
        for (const times of [share / 4, share, share / 2, share / 4]) { // step by step, or the large squares of the small one are seen
            const next = canvasOf(all.width / times, all.height / times);
            next.getContext('2d').drawImage(soft, 0, 0, next.width, next.height);
            soft = next;
        }
        ctx.globalAlpha = much * thick;
        ctx.drawImage(soft, 0, 0, all.width, all.height);
    }
    return all;
}
