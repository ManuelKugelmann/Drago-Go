// Puts the photo together from what the stage shows: backdrop (camera picture, painted picture or colour) and dragon.
import { coverCrop, dragonBox, photoSize } from './frame.js';

const FALLBACK_TOP = '#123a4a', FALLBACK_BOTTOM = '#0d2833';

function drawCovering(ctx, source, sourceWidth, sourceHeight, width, height, mirrored) {
    const crop = coverCrop(sourceWidth, sourceHeight, width, height);
    ctx.save();
    if (mirrored) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
    }
    ctx.drawImage(source, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);
    ctx.restore();
}

/**
 * stage: { width, height } in CSS px; backdrop: { video, mirrored } | { image } | null;
 * dragon: the dragon's canvas; place: see frame.js.
 * -> Promise<Blob> (JPEG)
 */
export function takePhoto({ stage, backdrop, dragon, place }) {
    const size = photoSize(stage.width, stage.height);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext('2d');

    const fill = ctx.createLinearGradient(0, 0, 0, size.height);
    fill.addColorStop(0, FALLBACK_TOP);
    fill.addColorStop(1, FALLBACK_BOTTOM);
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, size.width, size.height);
    if (backdrop?.video?.videoWidth) drawCovering(ctx, backdrop.video, backdrop.video.videoWidth, backdrop.video.videoHeight, size.width, size.height, backdrop.mirrored);
    else if (backdrop?.image?.naturalWidth) drawCovering(ctx, backdrop.image, backdrop.image.naturalWidth, backdrop.image.naturalHeight, size.width, size.height, false);

    const box = dragonBox(place, size.width, size.height, dragon.width / dragon.height);
    ctx.save();
    if (place.turned) {
        ctx.translate(box.x * 2 + box.width, 0);
        ctx.scale(-1, 1);
    }
    ctx.drawImage(dragon, box.x, box.y, box.width, box.height);
    ctx.restore();

    return new Promise((done, failed) => canvas.toBlob((blob) => (blob ? done(blob) : failed(new Error('no photo'))), 'image/jpeg', 0.9));
}
