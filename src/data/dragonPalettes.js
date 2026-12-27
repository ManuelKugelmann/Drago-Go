// The colours every kind has by nature, as animals, stones and plants have them: broken tones that belong together, one of them dark, one pale, never plain red, green, blue and yellow side by side.
// Paintings and 3D forms get them alike (src/dragons/painted/colours.js moves every colour of the painting as far as the main one it belongs to); an element (dragonElements.js) has colours of its own.
// residue, stray: how much of the painting's own play of colours stays, and of colours that belong to none of the four, if it is less than usual.
export const PALETTES = {
    frostling: { body: '#a3bac6', belly: '#efe9dc', horns: '#6b6476', wing: '#b49fa4' }, // glacier and smoky rose
    schneeflitz: { body: '#d6d3cb', belly: '#ecd8c8', horns: '#565050', wing: '#c9b6a8' }, // ermine
    zapfenzahn: { body: '#6a7e82', belly: '#ddd3bb', horns: '#cfc7b3', wing: '#96a09e' }, // leopard seal, ivory
    glitzerfirn: { body: '#cfd6cb', belly: '#e6d2c6', horns: '#8a8a98', wing: '#b9c3cb' }, // opal
    sandschnauz: { body: '#cba370', belly: '#f2e6d1', horns: '#785445', wing: '#a57057' }, // fennec
    duenenhuepfer: { body: '#b5764b', belly: '#f0dfc6', horns: '#4d4440', wing: '#d0b394' }, // caracal
    sonnenschuppe: { body: '#b8925a', belly: '#f1e4c9', horns: '#693a37', wing: '#985243' }, // old gold and maroon
    kaktuskralle: { body: '#96a486', belly: '#e9dfc0', horns: '#b0836d', wing: '#b07c6b' }, // sage and clay
    moosruecken: { body: '#876548', belly: '#dccaae', horns: '#3d3a35', wing: '#a38465' }, // brown bear
    blattwedel: { body: '#8b9560', belly: '#e8dab6', horns: '#6c543f', wing: '#5c6847' }, // olive
    pilzhuetchen: { body: '#d6c5aa', belly: '#f5efe4', horns: '#955047', wing: '#b48c7b' },
    farnfluegel: { body: '#56604f', belly: '#e3d8ae', horns: '#72533f', wing: '#85926a' },
    plitschling: { body: '#86a49f', belly: '#f1e8dc', horns: '#b28073', wing: '#c3957f' }, // axolotl in a pond
    wellenwusel: { body: '#506878', belly: '#e8cfab', horns: '#81746a', wing: '#9fb0a6' }, // kingfisher
    perlenauge: { body: '#a48992', belly: '#ebe0d1', horns: '#535e62', wing: '#688185' }, // oyster
    seerosenschweif: { body: '#758a7c', belly: '#e7dcb6', horns: '#4a4446', wing: '#a6ae8b' },
    glutnase: { body: '#7b3a32', belly: '#dfb583', horns: '#433632', wing: '#4a2d2b' }, // red panda
    funkenfloh: { body: '#c59c62', belly: '#f2e6ce', horns: '#49454f', wing: '#c7ad90' }, // bumblebee
    kohlebauch: { body: '#544d4b', belly: '#d6966a', horns: '#9c5e42', wing: '#ae6d4c' },
    flackerschweif: { body: '#b3603d', belly: '#f1e0c2', horns: '#5c464a', wing: '#9b665a' }, // fox
    kieselkopf: { body: '#a5a19a', belly: '#e7dbc6', horns: '#857f70', wing: '#b69d8d', residue: 0.2, stray: 0.15 }, // granite and lichen
    gipfelgucker: { body: '#7c858b', belly: '#e8dac3', horns: '#bdb09c', wing: '#9a8678', residue: 0.35, stray: 0.35 }, // ibex
    felsenpurzel: { body: '#925d4b', belly: '#e0c8a8', horns: '#595456', wing: '#9d7866' }, // sandstone
    echohorn: { body: '#b1865f', belly: '#f0e7d7', horns: '#64503f', wing: '#b8978a' }, // deer
};
