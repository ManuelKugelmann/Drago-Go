// The worker that bends the nets of dragons (net.js), one after the other. Told { form, of: { rig, surface, fins, lines } } it keeps that form under this number,
// told { id, form, dragon, how } it answers { id, net }, or { id } where that went wrong: the page does it itself then.
import { netOf } from './net.js';

const forms = new Map();

self.onmessage = ({ data: { id, form, of, dragon, how } }) => {
    if (of) { forms.set(form, of); return; }
    let net;
    try { net = netOf(forms.get(form), dragon, how); } catch (error) { console.warn(error); }
    self.postMessage({ id, net }, net ? [net.index.buffer, ...Object.values(net.lists).map(([values]) => values.buffer)] : []);
};
