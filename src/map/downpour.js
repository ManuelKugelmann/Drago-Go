// Rain and snow before the map and before a dragon that is met in it: where every drop and flake is at a moment. Pure.
const dice = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const part = (x) => x - Math.floor(x);

/** At full strength so many for each 100 000 points of the page, and never more than that. */
const DROPS = { each: 44, most: 340 }, FLAKES = { each: 26, most: 220 };
const howMany = ({ each, most }, share, width, height) => Math.round(Math.min(most, (each * width * height) / 100_000) * share);

/** share: how hard it rains, 0–1; wind 0–1; now: seconds. -> [x, y, x, y, …]: where each drop begins and ends, in points of the page */
export function dropsAt(share, wind, now, width, height) {
    const lines = [];
    for (let i = 0, count = howMany(DROPS, share, width, height); i < count; i++) {
        // near drops are longer and faster
        const near = dice(i), long = 12 + 20 * near, slant = 0.06 + 0.4 * wind, y = part(dice(i + 0.3) + now * (0.9 + 0.7 * near)) * (height + long) - long;
        const x = part(dice(i + 0.6) + Math.floor(dice(i + 0.3) + now * (0.9 + 0.7 * near)) * 0.618) * width * 1.3 - width * 0.3 + y * slant;
        lines.push(x, y, x + long * slant, y + long);
    }
    return lines;
}

/** The same for snow. -> [x, y, radius, …] */
export function flakesAt(share, wind, now, width, height) {
    const flakes = [];
    for (let i = 0, count = howMany(FLAKES, share, width, height); i < count; i++) {
        const near = dice(i), size = 1.2 + 2.6 * near * near, fall = part(dice(i + 0.3) + now * (0.05 + 0.07 * near));
        const x = part(dice(i + 0.6) + now * wind * 0.12 + fall * 0.1) * (width + 40) - 20 + Math.sin(now * (0.5 + dice(i + 0.9)) + i) * (6 + 12 * near);
        flakes.push(x, fall * (height + 12) - 6, size);
    }
    return flakes;
}

/** sky: how the weather looks (weather.js). ctx: of a canvas `width` by `height` points large. */
export function drawDownpour(ctx, sky, now, width, height) {
    if (sky.rain) {
        const drops = dropsAt(sky.rain, sky.wind, now, width, height);
        ctx.strokeStyle = 'rgba(232, 243, 255, 0.62)';
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < drops.length; i += 4) { ctx.moveTo(drops[i], drops[i + 1]); ctx.lineTo(drops[i + 2], drops[i + 3]); }
        ctx.stroke();
    }
    if (sky.snow) {
        const flakes = flakesAt(sky.snow, sky.wind, now, width, height);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        for (let i = 0; i < flakes.length; i += 3) { ctx.moveTo(flakes[i] + flakes[i + 2], flakes[i + 1]); ctx.arc(flakes[i], flakes[i + 1], flakes[i + 2], 0, 2 * Math.PI); }
        ctx.fill();
    }
}
