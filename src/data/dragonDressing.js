// What a dragon can wear, written by scripts/cut-dressing.py. of: the species it was painted on; grows: it takes on the colour the horns of its wearer have; pictures: from the side and per view,
// from: [x, y, width, height] in public/art/dragons/worn/<thing>.webp, at: where it lay in the cell, shares [left, top, right, bottom].
export const DRESSING = {
    cap: {"of": "pilzhuetchen", "size": [540, 126], "pictures": {"side": {"from": [0, 0, 187, 126], "at": [0.404, 0.1339, 0.8214, 0.4152]}, "front": {"from": [191, 0, 124, 81], "at": [0.3063, 0.1219, 0.6937, 0.375]}, "halfBack": {"from": [319, 0, 104, 77], "at": [0.2938, 0.1219, 0.6188, 0.3625]}, "back": {"from": [427, 0, 113, 88], "at": [0.3219, 0.1219, 0.675, 0.3969]}}},
    flower: {"of": "kaktuskralle", "size": [57, 55], "pictures": {"side": {"from": [0, 0, 57, 55], "at": [0.5, 0.1607, 0.6272, 0.2835]}, "halfBack": {"from": [0, 0, 57, 55], "at": [0.395, 0.115, 0.535, 0.262]}, "back": {"from": [0, 0, 57, 55], "at": [0.43, 0.115, 0.57, 0.262]}}},
    wreath: {"of": "gipfelgucker", "size": [212, 39], "pictures": {"side": {"from": [0, 0, 72, 39], "at": [0.5826, 0.1585, 0.7433, 0.2455]}, "front": {"from": [76, 0, 39, 23], "at": [0.4469, 0.1281, 0.5687, 0.2]}, "halfBack": {"from": [119, 0, 39, 32], "at": [0.4031, 0.1281, 0.525, 0.2281]}, "back": {"from": [162, 0, 50, 35], "at": [0.425, 0.1219, 0.5813, 0.2313]}}},
    pebbles: {"of": "kieselkopf", "size": [349, 71], "pictures": {"side": {"from": [0, 0, 125, 51], "at": [0.4911, 0.1339, 0.7701, 0.2478]}, "front": {"from": [129, 0, 70, 29], "at": [0.3875, 0.1219, 0.6062, 0.2125]}, "halfBack": {"from": [203, 0, 69, 66], "at": [0.35, 0.1219, 0.5656, 0.3281]}, "back": {"from": [276, 0, 73, 71], "at": [0.3875, 0.1219, 0.6156, 0.3438]}}},
    bigHorns: {"of": "echohorn", "grows": true, "size": [422, 83], "pictures": {"side": {"from": [0, 0, 148, 83], "at": [0.442, 0.1339, 0.7723, 0.3192]}, "front": {"from": [152, 0, 93, 41], "at": [0.3438, 0.1219, 0.6344, 0.25]}, "halfBack": {"from": [249, 0, 71, 42], "at": [0.3406, 0.1219, 0.5625, 0.2531]}, "back": {"from": [324, 0, 98, 52], "at": [0.3469, 0.1219, 0.6531, 0.2844]}}},
};

// The heads in the turned views: [middle, share of the cell; size, 1 is usual].
export const HEADS = {
    blattwedel: {"front": [0.502, 0.9], "halfBack": [0.445, 0.95], "back": [0.505, 0.99]},
    duenenhuepfer: {"front": [0.502, 0.96], "halfBack": [0.486, 1.01], "back": [0.503, 0.97]},
    echohorn: {"front": [0.5, 1.06], "halfBack": [0.452, 0.86], "back": [0.498, 1.12]},
    farnfluegel: {"front": [0.5, 0.84], "halfBack": [0.452, 0.84], "back": [0.502, 0.84]},
    felsenpurzel: {"front": [0.508, 1.03], "halfBack": [0.445, 0.94], "back": [0.503, 0.99]},
    flackerschweif: {"front": [0.509, 1.0], "halfBack": [0.492, 0.95], "back": [0.502, 0.96]},
    frostling: {"front": [0.508, 1.12], "halfBack": [0.452, 1.12], "back": [0.503, 1.06]},
    funkenfloh: {"front": [0.505, 1.07], "halfBack": [0.442, 1.06], "back": [0.503, 1.03]},
    gipfelgucker: {"front": [0.503, 0.85], "halfBack": [0.45, 0.84], "back": [0.502, 0.88]},
    glitzerfirn: {"front": [0.5, 0.89], "halfBack": [0.455, 1.12], "back": [0.503, 0.96]},
    glutnase: {"front": [0.508, 1.03], "halfBack": [0.484, 0.99], "back": [0.508, 0.99]},
    kaktuskralle: {"front": [0.508, 1.0], "halfBack": [0.456, 0.9], "back": [0.506, 1.03]},
    kieselkopf: {"front": [0.511, 1.12], "halfBack": [0.445, 1.12], "back": [0.5, 1.12]},
    kohlebauch: {"front": [0.506, 0.97], "halfBack": [0.438, 1.12], "back": [0.506, 0.97]},
    moosruecken: {"front": [0.506, 0.99], "halfBack": [0.441, 0.92], "back": [0.503, 1.03]},
    perlenauge: {"front": [0.498, 1.12], "halfBack": [0.458, 1.12], "back": [0.502, 1.12]},
    pilzhuetchen: {"front": [0.5, 1.12], "halfBack": [0.458, 1.12], "back": [0.5, 1.12]},
    plitschling: {"front": [0.509, 1.12], "halfBack": [0.433, 1.12], "back": [0.503, 1.1]},
    sandschnauz: {"front": [0.509, 1.01], "halfBack": [0.445, 1.12], "back": [0.505, 1.01]},
    schneeflitz: {"front": [0.498, 0.92], "halfBack": [0.486, 0.88], "back": [0.503, 0.97]},
    seerosenschweif: {"front": [0.5, 0.89], "halfBack": [0.33, 1], "back": [0.5, 0.84]},
    sonnenschuppe: {"front": [0.505, 1.12], "halfBack": [0.459, 1.12], "back": [0.503, 1.12]},
    wellenwusel: {"front": [0.502, 0.86], "halfBack": [0.491, 0.86], "back": [0.506, 0.92]},
    zapfenzahn: {"front": [0.503, 0.97], "halfBack": [0.447, 1.12], "back": [0.503, 1.01]},
};
