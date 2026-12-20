import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inBavaria } from '../src/map/bavaria.js';

const INSIDE = {
    Muenchen: [48.137, 11.575], Nuernberg: [49.45, 11.08], Wuerzburg: [49.79, 9.93], Passau: [48.57, 13.46],
    Lindau: [47.55, 9.68], Hof: [50.31, 11.91], Aschaffenburg: [49.97, 9.15], Garmisch: [47.49, 11.1],
    Berchtesgaden: [47.63, 13.0], NeuUlm: [48.39, 10.0], Regensburg: [49.01, 12.1], Coburg: [50.26, 10.96],
    Oberstdorf: [47.41, 10.28], Freilassing: [47.84, 12.98], Laufen: [47.94, 12.93], Mittenwald: [47.44, 11.26],
    Amorbach: [49.64, 9.22], Alzenau: [50.09, 9.06], FurthImWald: [49.31, 12.84], BayerischEisenstein: [49.12, 13.2],
    Noerdlingen: [48.85, 10.49], Rothenburg: [49.38, 10.18], Simbach: [48.27, 13.02], Fuessen: [47.57, 10.7]
};
const OUTSIDE = {
    Innsbruck: [47.27, 11.4], Stuttgart: [48.78, 9.18], Frankfurt: [50.11, 8.68], Prag: [50.08, 14.44],
    RivaDelGarda: [45.885, 10.842], Erfurt: [50.98, 11.03], Linz: [48.3, 14.29], Pilsen: [49.75, 13.38],
    Zuerich: [47.37, 8.54], Berlin: [52.52, 13.4], Wien: [48.21, 16.37]
};

test('the rough outline keeps every Bavarian border town and leaves the neighbours out', () => {
    for (const [name, [lat, lon]] of Object.entries(INSIDE)) assert.equal(inBavaria(lat, lon), true, name);
    for (const [name, [lat, lon]] of Object.entries(OUTSIDE)) assert.equal(inBavaria(lat, lon), false, name);
});
