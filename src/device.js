// What kind of device this is, in two lines for an adult who passes on how smoothly the game runs (about.js). Nothing of it is kept or sent.

function chip() {
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) return 'keiner';
    const known = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(known ? known.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return name;
}

/** -> lines of text */
export function deviceNote() {
    const { innerWidth, innerHeight, devicePixelRatio } = window, { hardwareConcurrency, deviceMemory } = navigator;
    const inside = [hardwareConcurrency && `${hardwareConcurrency} Rechenkerne`, deviceMemory && `${deviceMemory} GB Speicher`].filter(Boolean);
    return [`Bildschirm: ${innerWidth} x ${innerHeight}, je ${(devicePixelRatio || 1).toFixed(2).replace('.', ',')} Bildpunkte`, `Grafikchip: ${chip()}${inside.map((one) => `, ${one}`).join('')}`];
}
