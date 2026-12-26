// The bees before their hive: each flies its own loop, out and back to the hole. Pure numbers and one small picture drawn by code.
const BEES = [{ out: 0.9, up: 0.35, takes: 5.2, from: 0 }, { out: -0.7, up: 0.5, takes: 6.4, from: 0.4 }, { out: 0.45, up: 0.75, takes: 7.6, from: 0.75 }]; // shares of the hive's height; seconds
const HOLE = 0.27, SIZE = 0.085; // where the hole is, share of the hive's height; how large a bee is

/** seconds: of any clock; high: the hive's height. -> [{ x, y, size, turned }] from the hive's foot */
export const beesAt = (seconds, high) => BEES.map(({ out, up, takes, from }) => {
    const t = ((seconds / takes + from) % 1) * Math.PI * 2, away = (1 - Math.cos(t)) / 2;
    return {
        x: high * (out * away + 0.03 * Math.sin(seconds * 9 + from * 20)),
        y: high * (HOLE + up * away + 0.16 * Math.sin(t) + 0.02 * Math.sin(seconds * 13 + from * 9)),
        size: high * SIZE * Math.min(1, away * 6 + 0.25), // it creeps out of the hole
        turned: (Math.sin(t) > 0) === (out > 0),
    };
});

let bee = null;
/** It looks to the left. */
export function beePicture() {
    if (bee) return bee;
    bee = Object.assign(document.createElement('canvas'), { width: 32, height: 24 });
    const ctx = bee.getContext('2d'), oval = (colour, ...shape) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.ellipse(...shape, 0, Math.PI * 2); ctx.fill(); };
    oval('#4a3216', 17, 16, 11, 6.5, 0);
    oval('#dfa93a', 18, 15.6, 9, 5.2, 0);
    ctx.fillStyle = '#4a3216';
    for (const x of [15, 20.5]) ctx.fillRect(x, 10.6, 2.6, 10);
    oval('#4a3216', 8, 15.5, 4, 3.8, 0);
    oval('rgb(240 246 248 / 0.8)', 15, 7, 3.4, 6.5, -0.35);
    oval('rgb(240 246 248 / 0.8)', 20, 7, 3.2, 6, 0.4);
    return bee;
}
