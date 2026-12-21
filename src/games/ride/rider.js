// Paints the rider: the dragon on its board, its wings when it glides, speed streaks while boosted.
const hash = (i) => { const t = Math.sin(i * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); };
const OPEN_SPEED = 7; // how fast the wings open and fold, per second

function streaks(ctx, t) {
    ctx.strokeStyle = 'rgb(242 169 59 / 0.7)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    const tick = Math.floor(t * 18);
    for (let i = 0; i < 6; i++) {
        const y = -8 - i * 10, long = 24 + hash(i + tick * 7) * 44;
        ctx.beginPath();
        ctx.moveTo(-46 - long, y);
        ctx.lineTo(-46, y);
        ctx.stroke();
    }
}

// One wing from the shoulder: three fingers with a scalloped skin between them. open 0..1, beat lifts the tips a little.
function wing(ctx, theme, open, beat, far) {
    const reach = (far ? 50 : 62) * open, lift = (far ? 40 : 30) + beat * 8;
    const tips = [[-reach * 1.05, -lift * 0.35], [-reach * 0.7, -lift * 1.25], [-reach * 0.1, -lift * 1.45]].map(([x, y]) => [x * open - 6, -52 + y * open]);
    ctx.beginPath();
    ctx.moveTo(-2, -50);
    ctx.lineTo(...tips[2]);
    ctx.quadraticCurveTo((tips[2][0] + tips[1][0]) / 2 + 4, (tips[2][1] + tips[1][1]) / 2 + 12, ...tips[1]);
    ctx.quadraticCurveTo((tips[1][0] + tips[0][0]) / 2 + 6, (tips[1][1] + tips[0][1]) / 2 + 10, ...tips[0]);
    ctx.quadraticCurveTo(-reach * 0.5, -34, -14, -38);
    ctx.closePath();
    ctx.fillStyle = far ? theme.ridges[2] : theme.inkBack;
    ctx.globalAlpha *= far ? 0.8 : 0.88;
    ctx.fill();
    ctx.globalAlpha /= far ? 0.8 : 0.88;
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const tip of tips) { ctx.moveTo(-4, -48); ctx.lineTo(...tip); }
    ctx.stroke();
}

function board(ctx, theme) {
    ctx.beginPath(); // long and flat, nose turned up
    ctx.moveTo(-40, -4);
    ctx.quadraticCurveTo(-44, 1, -34, 1);
    ctx.lineTo(26, 1);
    ctx.quadraticCurveTo(42, 0, 47, -11);
    ctx.quadraticCurveTo(36, -5, 24, -5);
    ctx.lineTo(-34, -5);
    ctx.closePath();
    ctx.fillStyle = theme.ridges[2];
    ctx.fill();
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.strokeStyle = theme.sun; // one stripe
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, -2);
    ctx.lineTo(28, -2);
    ctx.stroke();
}

/** scene.wings (0..1) follows the rider's gliding, so the wings open and fold instead of popping. */
export function drawRider(ctx, scene, run, dt) {
    const p = run.rider, size = 1 - 0.12 * p.d, hop = Math.sin(Math.PI * p.hop) * 12;
    const aim = p.gliding ? 1 : 0;
    scene.wings += Math.sign(aim - scene.wings) * Math.min(Math.abs(aim - scene.wings), OPEN_SPEED * dt);
    const beat = Math.sin(run.t * 9);
    ctx.save();
    ctx.translate(p.x, p.y - hop);
    ctx.rotate(p.rot);
    ctx.scale(size, size);
    if (p.stun > 0 && Math.floor(run.t * 10) % 2) ctx.globalAlpha = 0.55;
    if (run.boost > 0) streaks(ctx, run.t);
    if (scene.wings > 0.02) wing(ctx, scene.theme, scene.wings, beat, true);
    ctx.drawImage(scene.riderImage, -50, -90, 96, 96);
    if (scene.wings > 0.02) wing(ctx, scene.theme, scene.wings, -beat, false);
    board(ctx, scene.theme);
    ctx.restore();
}
