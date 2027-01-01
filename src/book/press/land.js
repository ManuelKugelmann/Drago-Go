// The paintings of the lands, printed for this window. The one that is looked at and those a page further are kept: a page that is turned has its picture already.
import { letGo } from '../../unpacked.js';
import { element } from '../element.js';
import { pictures } from '../leaf/leaf.js';
import { sharp } from './picture.js';
import { pressReady, printOn } from './press.js';
import { BEHIND } from './tones.js';

const KEPT = 3;
const prints = new Map(); // what was asked for last stands last

async function print(layers, [width, height], px) {
    const [found] = await Promise.all([pictures(layers), pressReady()]), there = found.filter(Boolean);
    if (!there.length) return null;
    const [whole, canvas] = ['', 'book-print'].map((name) => Object.assign(element('canvas', name), { width, height }));
    for (const layer of there.reverse()) { whole.getContext('2d').drawImage(layer, 0, 0, width, height); letGo(layer); }
    printOn(canvas, whole, { px, whole: true, ...BEHIND });
    return canvas;
}

/** layers: names of pictures, the near one first; width, height: px. -> a promise of a canvas; null without pictures */
export function landPrint(layers, width, height) {
    const px = sharp(), size = [Math.round(width * px), Math.round(height * px)], key = `${layers} ${size}`, asked = prints.get(key) ?? print(layers, size, px);
    prints.delete(key);
    prints.set(key, asked);
    for (const old of [...prints.keys()].slice(0, -KEPT)) prints.delete(old);
    return asked;
}

/** The book is shut. */
export const dropLands = () => prints.clear();
