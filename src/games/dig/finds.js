// "Steinschatz": the finds. Painted pictures (scripts/draw-finds.py) where they have loaded, drawn here otherwise: SVG markup around
// (0|0), about 56 units in size. They have to be told apart at 48 px by shape first and colour second: the dragon asks for their names.
const INK = 'stroke="#3a2418" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const THIN = 'stroke="#3a2418" stroke-width="1.2" stroke-linecap="round" fill="none"';
const SLAB = `<path d="M-25 -17L20 -22L26 16L-21 21Z" fill="#efe2c2" ${INK}/>`; // a slab of pale limestone

const DRAWN = {
    // a dark clump of earth with a sprout
    humus: `<path d="M-23 14q-5-16 9-20q8-9 19-2q17 0 17 18q-21 9-45 4Z" fill="#4b3324" ${INK}/><g fill="#7a5a40"><circle cx="-10" cy="6" r="2.5"/><circle cx="6" cy="10" r="2"/><circle cx="13" cy="2" r="2.5"/></g><path d="M1 -8V-20M1 -16q-8-1-9-8q8 0 9 8M1 -19q7-1 8-8q-8 0-8 8" fill="#6fb058" stroke="#2f6b2a" stroke-width="1.5" stroke-linejoin="round"/>`,
    // a brick-like lump of ochre loam with a thumb dent
    loam: `<path d="M-24 -8q0-8 8-8h30q10 0 10 9v14q0 9-10 9h-30q-8 0-8-9Z" fill="#c9924f" ${INK}/><ellipse cx="2" cy="1" rx="10" ry="6" fill="#a87238"/><path d="M-4 0q6-5 12 0M-2 3q4-3 8 0" ${THIN}/>`,
    // two smooth round pebbles
    pebble: `<ellipse cx="-6" cy="4" rx="19" ry="13" fill="#9ea3ad" ${INK}/><ellipse cx="14" cy="-10" rx="11" ry="8" fill="#d9d2c3" ${INK}/><path d="M-17 -1q5-6 13-6M9 -13q3-3 7-3" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none"/>`,
    // gravel stuck together: a chunk full of coloured pebbles
    pudding: `<path d="M-24 6L-19 -14L-3 -22L17 -18L25 -2L19 17L-8 21Z" fill="#cdbb95" ${INK}/><g stroke="#3a2418" stroke-width="1.2"><ellipse cx="-10" cy="-6" rx="6" ry="4.5" fill="#8d8f98"/><ellipse cx="6" cy="-10" rx="5" ry="4" fill="#fff"/><ellipse cx="12" cy="3" rx="6.5" ry="5" fill="#a0694a"/><ellipse cx="-4" cy="8" rx="7" ry="5" fill="#e9dcc0"/><ellipse cx="-15" cy="6" rx="3.5" ry="3" fill="#5f6470"/><ellipse cx="6" cy="14" rx="4" ry="3" fill="#8d8f98"/></g>`,
    // a shark's tooth: a pointed triangle on a dark root
    sharktooth: `<path d="M-17 -14q17 8 34 0l-4 -9h-26Z" fill="#5a4a3e" ${INK}/><path d="M-13 -13q13 5 26 0L1 24Z" fill="#f4efe4" ${INK}/><path d="M-4 -8L1 14" stroke="#cfc6b4" stroke-width="2" stroke-linecap="round"/>`,
    // a drop of water with steam above it
    hotwater: `<path d="M0 -8q16 16 16 24a16 12 0 0 1-32 0q0-8 16-24Z" fill="#58b7e8" ${INK}/><path d="M-6 16q-3-6 2-12" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M-12 -12q-5-5 0-10q5-5 0-9M0 -14q-5-5 0-10q5-5 0-8M12 -12q-5-5 0-10q5-5 0-9" stroke="#e2493b" stroke-width="2.5" stroke-linecap="round" fill="none"/>`,
    // black little ferns that grew on a slab: no fossil
    dendrite: `${SLAB}<g stroke="#2b2622" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M-12 18V2M-12 12l-6-5M-12 12l6-6M-12 6l-5-5M-12 6l5-5M-12 2l-3-5M-12 2l3-5"/><path d="M8 17V-4M8 10l-7-6M8 10l7-6M8 3l-6-6M8 3l6-6M8 -4l-4-6M8 -4l4-6M1 4l-3-1M15 4l3-1"/></g>`,
    // the first bird, pressed into a slab: skull with beak, wing and a long feathered tail
    firstbird: `${SLAB}<g stroke="#6b4a2b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><circle cx="-13" cy="-9" r="3.5" fill="#6b4a2b"/><path d="M-16 -10l-7 2M-10 -7q8 2 9 9q2 6 12 8M-1 2l-10 8M-1 2l-6 13M-1 2l-1 14M11 10l12 4M14 12l1 5M18 13l1 5M17 9l5 -2"/></g>`,
    // a sea lily: a stalk of little discs with a crown of arms
    sealily: `<g ${INK}><path d="M0 24V2" stroke-width="6" stroke="#3a2418"/><path d="M0 24V2" stroke="#d9a3a0" stroke-width="3.5"/><path d="M-3 19h6M-3 13h6M-3 7h6" stroke-width="1.2"/><path d="M0 2q-16-2-18-20q6 6 9 3q-1-8 3-11q2 6 6 6q4 0 6-6q4 3 3 11q3 3 9-3q-2 18-18 20Z" fill="#e8b9b3"/></g><path d="M-9 -6q4 3 9 8q5-5 9-8" ${THIN}/>`,
    // an ammonite: a coiled, ribbed shell
    ammonite: `<circle cx="-3" r="23" fill="#d9a24b" ${INK}/><path d="M2 0A4 4 0 0 0 -6 0A7 7 0 0 0 8 0A10.5 10.5 0 0 0 -13 0A15 15 0 0 0 17 0" fill="none" stroke="#3a2418" stroke-width="2.2" stroke-linecap="round"/><g ${THIN}><path d="M17 -3l3 -1M15 -9l3 -3M10 -14l2 -4M3 -17l1 -5M-5 -18l-1 -4M-12 -15l-3 -4M-17 -9l-4 -2M-19 -1h-5M-18 7l-4 2M-13 13l-3 4M-6 17l-1 5M2 18l1 4M9 15l3 4M15 9l4 2"/></g>`,
    // rusty brown sandstone in bands
    ironstone: `<path d="M-25 -12L-14 -21L22 -18L26 8L16 20L-22 17Z" fill="#b5653a" ${INK}/><path d="M-23 -4q12-6 24-2t24-3M-23 7q12-5 24-1t22-2" stroke="#7a3a1f" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#e0a070"><circle cx="-8" cy="-12" r="1.5"/><circle cx="10" cy="-10" r="1.5"/><circle cx="-12" cy="13" r="1.5"/><circle cx="8" cy="12" r="1.5"/></g>`,
    // a thunderbolt stone: a smooth pointed bullet
    belemnite: `<path d="M-26 14L-20 6L14 -22q10-6 12 0q2 8-8 12L-12 20Z" fill="#c9893f" ${INK} transform="rotate(8)"/><path d="M-17 9L14 -15" stroke="#f0c98a" stroke-width="3" stroke-linecap="round" transform="rotate(8)"/><path d="M-22 10l8 8" ${THIN} transform="rotate(8)"/>`,
    // crumbled granite: a small heap of coarse grains
    grus: `<path d="M-26 18q10-26 26-30q16 4 26 30Z" fill="#d8c6b4" ${INK}/><g stroke="#3a2418" stroke-width="1"><rect x="-12" y="2" width="6" height="5" fill="#f1a9a0" transform="rotate(20 -9 4)"/><rect x="2" y="-6" width="6" height="5" fill="#fff" transform="rotate(-15 5 -4)"/><rect x="6" y="7" width="6" height="5" fill="#5f6470" transform="rotate(30 9 9)"/><rect x="-5" y="9" width="5" height="5" fill="#fff"/><rect x="-18" y="11" width="5" height="4" fill="#5f6470"/><rect x="14" y="12" width="5" height="4" fill="#f1a9a0"/><rect x="-4" y="-3" width="5" height="4" fill="#5f6470" transform="rotate(10 -2 -1)"/></g>`,
    // granite: a solid block, speckled pink, white and black
    granite: `<path d="M-24 -14L-6 -24L22 -16L26 10L8 23L-22 14Z" fill="#cbb7b0" ${INK}/><g><circle cx="-12" cy="-8" r="4" fill="#f1a9a0"/><circle cx="6" cy="-12" r="3.5" fill="#fff"/><circle cx="14" cy="2" r="4" fill="#f1a9a0"/><circle cx="-4" cy="6" r="3.5" fill="#fff"/><circle cx="-14" cy="8" r="2.5" fill="#2b2622"/><circle cx="2" cy="-3" r="2.5" fill="#2b2622"/><circle cx="12" cy="13" r="2.5" fill="#2b2622"/><circle cx="-4" cy="-17" r="2" fill="#2b2622"/><circle cx="18" cy="-8" r="2" fill="#2b2622"/><circle cx="3" cy="15" r="3" fill="#f1a9a0"/></g>`,
    // feldspar: a blocky salmon-coloured crystal with flat faces
    feldspar: `<path d="M-20 -10L-4 -22L22 -14L22 12L4 24L-20 14Z" fill="#f0a58f" ${INK}/><path d="M-20 -10L4 -2L22 -14M4 -2V24" fill="none" ${INK}/><path d="M-20 -10L4 -2V24L-20 14Z" fill="#d9856f" ${INK}/><path d="M-12 -2v12M-4 1v14" stroke="#f7c9ba" stroke-width="1.5" stroke-linecap="round"/>`,
    // quartz: a jagged milky-white chunk
    quartz: `<path d="M-24 12L-18 -8L-8 -3L-2 -24L8 -8L18 -16L25 10L10 22L-12 21Z" fill="#f6f4ee" ${INK}/><path d="M-8 -3L-4 12M8 -8L6 10M-18 -8L-12 21M18 -16L10 22" stroke="#c4c0b6" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
    // mica: a book of thin shiny sheets
    mica: `<g ${INK}><path d="M-24 8L4 18L26 6L-2 -4Z" fill="#6f6a78"/><path d="M-24 2L4 12L26 0L-2 -10Z" fill="#9a94a6"/><path d="M-24 -4L4 6L26 -6L-2 -16Z" fill="#c9c4d4"/><path d="M-24 -10L4 0L26 -12L-2 -22Z" fill="#ece9f4"/></g><path d="M-8 -14L10 -8M-2 -18L8 -14" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
    // rock crystal: clear six-sided points
    crystal: `<g ${INK}><path d="M-18 22L-22 -2L-14 -14L-6 -2L-8 22Z" fill="#cfeaf7"/><path d="M-6 22L-8 -10L2 -26L12 -10L10 22Z" fill="#e6f6fd"/><path d="M10 22L10 2L17 -8L23 2L20 22Z" fill="#cfeaf7"/></g><path d="M2 -26V22M-14 -14V22M17 -8V22" stroke="#8fc4dd" stroke-width="1.2"/><path d="M-3 -8L-2 12" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
};

const painted = new Map(); // id -> address of its picture, once that can be shown at once

/** Fetches the painted pictures, those of the round (`first`) before the others. */
export async function loadFinds(first) {
    for (const ids of [first, DRAWN_FINDS.filter((id) => !first.includes(id))]) {
        await Promise.allSettled(ids.filter((id) => !painted.has(id)).map(async (id) => {
            const picture = new Image();
            picture.src = `${import.meta.env.BASE_URL}art/dig/find-${id}.webp`;
            await picture.decode();
            painted.set(id, picture.src);
        }));
    }
}

/** A find's picture as markup; one that has no picture gets a plain stone, so the game never shows a hole. */
export function findSvg(id) {
    if (painted.has(id)) return `<img src="${painted.get(id)}" alt="" draggable="false">`;
    const drawn = DRAWN[id] ?? `<path d="M-22 10L-14 -14L8 -20L24 -2L14 18L-10 20Z" fill="#9ea3ad" ${INK}/>`;
    return `<svg viewBox="-32 -32 64 64" aria-hidden="true">${drawn}</svg>`;
}

export const DRAWN_FINDS = Object.keys(DRAWN);
