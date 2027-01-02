// The overview of the home: the hollow world with an opening for every cavern (scene.js draws it), and over it on the page what is tapped, what a cavern is called
// and what its dragons need. Where nothing can be drawn in space, the same painting hangs there flat.
import { artPath } from '../../art.js';
import { calm } from '../../calm.js';
import { DISCOVERIES } from '../../data/base.js';
import { GLIMPSES } from '../../data/glimpse.js';
import { HOLLOW } from '../../data/hollow.js';
import { dragonImage, soonestStill, stillPainted } from '../../dragons/canvas.js';
import { layBroad } from '../../dragons/enliven.js';
import { createLively } from '../../dragons/lively.js';
import { createLean } from '../../encounter/lean.js';
import { detail, PLAIN_FROM } from '../../fidelity.js';
import { createPacer } from '../../games/pace.js';
import { drawn, pictures } from '../../kit/appear.js';
import { gripPicture } from '../../kit/grip.js';
import { kitMark } from '../../kit/kit.js';
import { needMark } from '../../kit/outlines.js';
import { thinksOf } from '../../kit/thinks.js';
import { speaks as inBalloon } from '../../kit/speaks.js';
import { asideOf, cameraBetween, edgeAt, gripped, onwardTo, pointAt, within } from '../../kit/pan.js';
import { OVER_HEAD, wordsAt } from '../../kit/words-at.js';
import { isWinter } from '../../kit/winter.js';
import { createLoop } from '../../loop.js';
import { skyOutside } from '../../map/outdoors.js';
import { seasonNow } from '../../season.js';
import { element } from '../dom.js';
import { hourColour } from '../ambience.js';
import { createMarketWays } from './market-ways.js';
import { createHollowScene } from './scene.js';
import { boardBox } from './signs.js';
import { createTravellers } from './travellers.js';
import { vistaOf } from './vista.js';
import { SIGNS_END, doorAt, hollowOn, isBehind, isOnWords, isSeen, lookFor, lookOver, standsAt, walkIn, walkedPast } from './window.js';

const SEEN = 3; // so many dragons are seen before an opening
const BESIDE_EACH = [0, -0.75, 0.75]; // where they stand on a flat painting, in shares of their size
const MOUTH = 0.3, OVER = 24; // of a dragon's height, from the top; px from its head to the words over it
const NEEDS = { at: 0.06, under: 80, over: 52 }; // what they need is shown at this share of the opening's height, but so many px below the upper edge: the signpost is there; over one that lies: so many px above its head
const HEAD = { up: { aside: 0.1, high: 1 }, lies: { aside: 0.27, high: 0.36 } }; // shares of a dragon's height: how far before the middle of its picture its head is, and how high it reaches
const BESIDE = 6, LEAN = 60; // px that stay free beside what one calls, and that its words may hang aside of its head to leave a name free
const SHARP = 160; // px: a small dragon is painted no larger
const GOES_MS = 620; // the view to where the edge was tapped
const GAP = 83, ON_THE_WAY = 42; // ms from picture to picture: it moves on twos, as a drawn film does; twice as often while a dragon is on its way
const TRAVELLERS = [2, 2, 1, 0]; // so many are on the way at once at most, for each step of detail
const TAPPED = 26; // px round a dragon on its way that a finger finds
const ASIDE = 24, ABOVE = 14; // units the eye moves to a side and up when the phone is tilted: near rock passes what lies behind it, as it does when the picture is moved (walkIn in window.js)
const SWAY = 3, SWAY_SECONDS = 16;
const NEAREST = 200; // px: one that is so high is as near as they get
const NOBODY = new Set();

/**
 * host: the screen. optionsOf(resident) -> how a dragon looks. onOpen(room): an opening was tapped, onDragon(friend id): a dragon on its way, or the bubble with what one needs. onWay(id): a way to the market (market-ways.js). onMoved(): the child has moved the picture.
 * -> { node, measure(width, height) -> hollowOn() of it, show({ rooms, ways, facts }), hour(time), fly(camera): the camera is there now (kit/pan.js); null: at rest again,
 *      camera(): where it is now by the child's hand, aside(): how far that is from the middle, -1..1, doorAt(x, y, reach): the cavern at a point of the window,
 *      egg(picture or null), rest(on): nothing moves while something else covers it, standOf(friend id), buttonOf(room id), wayOf(id of a way): its button, waits(): its painting is not there yet, leave() }
 *    facts: { friendOf(id) -> { friend, resident, needs, asleep, resting, gone, look }, left(room id) -> how much work is left there 0..1, ready(room id) -> it can be done now,
 *             lights: { room id: colour }, nameOf(room) -> what its sign says, labelOf(room) -> for screen readers }
 */
export function createHollow({ host, optionsOf, onOpen, onDragon, onWay, onMoved }) {
    const node = element('div', 'base-world hollow-waits'), canvas = element('canvas', 'hollow-stage'), signs = element('div', 'hollow-signs');
    node.append(canvas, signs);
    const marketWays = createMarketWays({ host: signs, onWay });
    const doors = new Map(), stands = new Map(); // room id -> { button, need, sign, drawn, needs, room }; friend id -> { node (where it is seen), look, picture, room, place }
    const lean = createLean(), pacer = createPacer(), travellers = createTravellers(), lively = createLively((id) => !camera && inSight(id));
    /** The caverns with dragons at home when one came in, the neediest first; null: nobody has told yet. */
    let homes = null;
    let now = null, scene = null, camera = null, look = null, goes = null, held = 0, resting = false, gone = false, time = 'day', shown = '', turn = 0, away = new Map(); // camera: in flight; goes: { from, to, since } on its way to where the child tapped the edge; look: where the child has it
    const size = () => [node.clientWidth, node.clientHeight];

    const paintings = [...HOLLOW.wings.map((one) => [`deep/${one.picture}`, one.across]), [`deep/${HOLLOW.picture}`, [0, 1]]];
    let plain = false; // nothing can be drawn in 3D here: the paintings hang behind the page
    const isFlat = () => plain || node.classList.contains('hollow-waits');
    /** The paintings behind the page, and until they are there, or the scene is, a glimpse of them. */
    function flat() {
        const { unit, middle } = now, { x, y, zoom } = look, [width, height] = size(), [wide, high] = HOLLOW.unit.map((side) => side * unit * zoom), left = width / 2 + (middle[0] - x) * zoom - wide / 2, top = height / 2 + (middle[1] - y) * zoom - high / 2;
        const hangs = (url, [from, to]) => `url("${url}") ${left + from * wide}px ${top}px / ${(to - from) * wide}px ${high}px no-repeat`;
        const layers = [...(plain ? paintings.map(([name, across]) => hangs(artPath(name), across)) : []), ...paintings.map(([name, across]) => hangs(GLIMPSES[name], across))];
        // the light of the hour lies over the painting, behind its openings it is dark
        const light = hourColour(time);
        node.style.background = `linear-gradient(${light}, ${light}), ${layers.join(', ')}, #3b3230`;
        node.style.backgroundBlendMode = ['multiply', ...layers.map(() => 'normal')].join(', ');
    }
    function standFlat({ node: spot, picture }) {
        picture.style.cssText = ''; // as large as its place, not as it was asked for
        layBroad(picture);
        spot.replaceChildren(picture);
    }
    function goFlat() {
        plain = canvas.hidden = true;
        node.classList.add('hollow-flat');
        if (now) { flat(); place(); }
        for (const one of stands.values()) if (one.picture) standFlat(one);
        pictures(paintings.map(([name]) => name)).then(() => node.classList.remove('hollow-waits'));
    }
    const opening = createHollowScene(canvas).catch((error) => { console.warn(error); return null; }).then(async (made) => {
        if (gone || !made) { made?.leave(); if (!gone) goFlat(); return; }
        scene = made;
        scene.hour(time);
        try { if (now) await scene.seen(now); } catch (error) { console.warn(error); scene.leave(); scene = null; goFlat(); return; }
        node.style.background = '';
        node.classList.replace('hollow-waits', 'hollow-in-space'); // its signs are in the painting now; those of the page are only what a finger finds
        if (now && doors.size) place();
        const furnished = fill();
        loop.start();
        await furnished;
    });

    const walkOf = (view) => (calm() ? [0, 0, HOLLOW.away] : walkIn(now, view, ...size()));
    const loop = createLoop((at, anew) => {
        if (goes) goOn(at);
        if (!scene || !now) return GAP;
        const moves = camera || at - held < 200, seconds = pacer.due(at, moves ? 0 : (away.size || lively.busy()) && detail('scene') < PLAIN_FROM ? ON_THE_WAY : GAP);
        if (seconds === null) return undefined;
        const still = calm() || detail('scene') >= PLAIN_FROM, moved = still ? 0 : lean.at(seconds), sway = still ? 0 : Math.sin((at / 1000 / SWAY_SECONDS) * Math.PI * 2) * SWAY;
        const from = camera ?? look, state = `${size()}/${from.x}/${from.y}/${from.zoom}/${turn}/${scene.news()}`, gap = (away.size || lively.busy()) && !still ? ON_THE_WAY : GAP;
        travel(anew ? 0 : seconds);
        const changed = calm() ? NOBODY : lively.round(at); // those who are awake move
        scene.alive(lively.pictureOf, changed);
        if (still && !anew && state === shown && !away.size && !changed.size) return moves ? 0 : GAP; // nothing has changed
        shown = state;
        scene.draw({ camera: from, walk: walkOf(from), aside: [moved * ASIDE + sway, still ? 0 : lean.up() * ABOVE], seconds: at / 1000, still });
        return moves ? 0 : gap;
    }, () => resting || document.hidden);

    let missed = null; // the opening somebody should have called out of, and nobody was there: who comes back to it stays for that
    /** Dragons walk and fly from opening to opening. The one that calls out stays until it is done. */
    function travel(seconds) {
        const most = calm() ? 0 : TRAVELLERS[detail('scene')] ?? 0, relief = scene.relief();
        if (!relief || camera) return;
        const calls = [...doors.values()].map(({ speaks }) => speaks?.by), free = [...stands].filter(([id, one]) => one.picture && !calls.includes(id) && (one.room !== missed || away.has(id)) && !one.state.asleep && !one.state.needs.length && doors.get(one.room).room.state === 'open').map(([id, one]) => ({ id, room: one.room, place: one.place, friend: one.state.friend, look: optionsOf(one.state.resident) }));
        away = travellers.step(seconds, { dragons: free, crowd: (room) => [...stands.values()].filter((one) => one.room === room).length, doors: [...doors.values()].filter(({ room }) => room.state === 'open').map(({ room }) => room.id), relief, size: SHARP, most });
        scene.travel(away);
    }
    /** The dragon on its way that is seen at a point of the window, or null. */
    function travellerAt(x, y) {
        const [px, py] = pointAt(look, [x, y], ...size());
        for (const [id, { at: [ax, ay, az], tall }] of away) {
            const share = (HOLLOW.away / (HOLLOW.away - az)) * now.unit, at = [now.middle[0] + ax * share, now.middle[1] - ay * share], past = walkedPast(walkOf(look), look, ...at, az), foot = at.map((px, i) => px + past[i]), high = tall * share, reach = TAPPED / look.zoom;
            if (Math.abs(px - foot[0]) < Math.max(reach, high * 0.6) && Math.abs(py - foot[1] + high / 2) < Math.max(reach, high * 0.6)) return id;
        }
        return null;
    }
    node.addEventListener('click', (event) => {
        if (!event.detail || !away.size || camera) return; // by the keys an opening is meant
        const box = node.getBoundingClientRect(), id = travellerAt(event.clientX - box.left, event.clientY - box.top);
        if (id !== null) { event.stopPropagation(); onDragon(id); }
    }, true);

    // a tap on the rock near the window's edge: the view goes on there
    node.addEventListener('click', ({ clientX, clientY, detail: taps }) => {
        if (!taps || !now || camera || resting) return;
        const box = node.getBoundingClientRect(), [width, height] = size(), to = onwardTo(now, look, [edgeAt(clientX - box.left, width), edgeAt(clientY - box.top, height)], width, height);
        if (!to) return;
        onMoved();
        goes = { from: look, to, since: performance.now() };
        if (scene) loop.wake(); else goOn(Infinity); // without depth no loop runs
    });
    function goOn(at) {
        const share = calm() ? 1 : Math.max(0, Math.min(1, (at - goes.since) / GOES_MS));
        look = cameraBetween(goes.from, goes.to, share);
        if (share === 1) goes = null;
        follow();
    }

    /** The child has moved it: the signs go with the picture. */
    function follow() {
        const { x, y, zoom } = look, [width, height] = size();
        signs.style.transform = `translate(${width / 2 - x * zoom}px, ${height / 2 - y * zoom}px) scale(${zoom})`;
        signs.style.setProperty('--near', zoom);
        passBy();
        hideBehind();
        if (!scene) flat();
        held = performance.now();
        loop.wake();
    }
    /** What a finger finds of an opening lies where the opening is seen, not where it was painted. */
    function passBy() {
        const walk = scene ? walkOf(look) : [0, 0, HOLLOW.away], past = (x, y, z) => walkedPast(walk, look, x, y, z);
        for (const [id, door] of doors) {
            const box = now.doors[id];
            door.past = past(box.x + box.width / 2, box.y + box.height / 2, HOLLOW.doors[id].at[2]);
            door.button.style.translate = `${door.past[0]}px ${door.past[1]}px`;
        }
        marketWays.passBy(past);
    }
    const letGrip = gripPicture(node, {
        may: () => Boolean(now) && !camera && !resting,
        move(from, to, times) { goes = null; look = gripped(now, look, from, to, times, ...size()); follow(); onMoved(); },
    });

    function build(room) {
        const button = element('button', `base-door base-door-${room.id}`), need = element('span', 'base-need'), sign = element('span', 'base-sign');
        button.type = 'button';
        need.hidden = true;
        button.append(need, sign);
        const door = { button, need, sign, drawn: '', needs: '', speaks: null, balloon: null, asks: undefined, room };
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            const asks = need.contains(event.target) ? door.speaks?.id ?? door.asks : undefined;
            if (asks === undefined) onOpen(door.room); else onDragon(asks);
        });
        // with the keys one comes to openings that are out of the window
        button.addEventListener('focus', () => {
            if (!button.matches(':focus-visible')) return;
            const { foot, tall } = now.doors[room.id];
            node.scrollTo(0, 0);
            look = within(now, { ...look, x: foot.x, y: foot.y - tall / 2 }, ...size());
            follow();
        });
        signs.append(button);
        doors.set(room.id, door);
        return door;
    }

    /** The bubble at an opening: the marks of what is needed there, or what one of them calls out. */
    function writeNeed(door) {
        const { need, needs, speaks } = door;
        door.balloon?.stop();
        door.balloon = null;
        need.innerHTML = speaks ? needMark(speaks.want) : thinksOf(needs.split(' ').filter(Boolean));
        if (speaks) need.append(speaks.text);
        need.hidden = !needs && !speaks;
        for (const one of ['base-says', 'speaks']) need.classList.toggle(one, Boolean(speaks)); // as wide as it will be in its balloon, before it is measured
        need.style.translate = '';
        need.classList.remove('base-unseen');
        if (!speaks) return;
        placeWords(door);
        door.balloon = inBalloon(need, () => {
            const seen = speakerIn(door), at = need.getBoundingClientRect(), scale = at.width / need.offsetWidth || 1;
            return seen && [(headOf(door, seen) - at.left) / scale, (seen.top + seen.height * MOUTH - at.top) / scale];
        });
    }
    /** Who says it: the dragon that wants it, else one that is up and stands in that opening just now. -> its id, or undefined */
    const callerOf = ({ id, room }) => (stands.has(id) ? id : [...stands].find(([one, at]) => at.room === room && !at.state.asleep && !away.has(one))?.[0]);
    const speakerOf = ({ speaks }) => stands.get(speaks.by);
    const headOf = (door, seen) => seen.left + seen.width * (scene ? 0.5 + placed(speakerOf(door)).aside : 0.5);
    const speakerIn = (door) => { const seen = speakerOf(door)?.node.getBoundingClientRect(); return seen?.width ? seen : null; };
    /** Where the names of the caverns and of the ways are to be read, px of the window: [[left, top, right, bottom]] */
    const namesIn = (all) => [...[...doors.values()].filter(({ name }) => name).map(({ sign }) => sign), ...marketWays.names()].map((sign) => sign.getBoundingClientRect()).filter((box) => box.width).map((box) => [box.left - all.left, box.top - all.top, box.right - all.left, box.bottom - all.top]);
    /** What one calls hangs over its head, beside the names, neither over the edge of the window nor behind the signs at the top; also while the picture is moved. Is the dragon out of sight, so are its words. -> [left, top, right, bottom] px of the window, or null */
    function placeWords(door) {
        const { need } = door, all = node.getBoundingClientRect(), dragon = speakerIn(door), [wide, high] = [need.offsetWidth, need.offsetHeight]; // writing stays as large as it is when the picture comes nearer (base.css)
        const { left: from, top } = door.button.getBoundingClientRect(), middle = from + (need.offsetLeft * look.zoom), over = top + need.offsetTop * look.zoom, left = middle - wide / 2;
        const spot = dragon && wordsAt([headOf(door, dragon) - all.left, dragon.top - OVER + OVER_HEAD - all.top], [wide, high], [all.width], SIGNS_END, namesIn(all), LEAN);
        const aside = spot && spot.tip !== null ? all.left + spot.left - left : Math.max(0, all.left + BESIDE - left) - Math.max(0, left + wide - all.right + BESIDE);
        const down = Math.max(spot ? all.top + spot.top - over : 0, all.top + SIGNS_END - over), unseen = Boolean(dragon) && !isSeen(dragon.left + dragon.width / 2 - all.left, dragon.top + dragon.height / 2 - all.top, all.width, all.height);
        need.style.translate = `calc(-50% + ${aside / look.zoom}px) ${down / look.zoom}px`;
        need.classList.toggle('base-unseen', unseen);
        return unseen ? null : [left + aside - all.left, over + down - all.top, left + aside - all.left + wide, over + down - all.top + high];
    }

    const sizeOf = ({ room }) => Math.min(SHARP, Math.max(48, Math.round(now.doors[room].tall * 1.1 * Math.min(2, window.devicePixelRatio || 1))));
    // Their pictures one after the other: all at once would hold the page up.
    async function paint(mine) {
        for (const one of stands.values()) {
            const size = sizeOf(one), key = `${one.state.look}/${size}/${one.state.friend.ribbon ?? ''}`;
            if (one.key === key) continue;
            const picture = dragonImage(one.state.friend, size, { ...optionsOf(one.state.resident), broad: true });
            one.itself = false;
            stillPainted(picture).finally(() => { one.itself = true; });
            const seen = (shown) => { one.picture = shown; if (plain) standFlat(one); bringIn(); }, first = await soonestStill(picture);
            if (mine !== turn || gone) return;
            one.key = key;
            seen(first);
            if (first !== picture) stillPainted(picture).then(() => { if (!gone && one.key === key) seen(picture); });
            await new Promise((next) => { setTimeout(next, 0); });
        }
    }
    /** Whether who stands before its opening is in the window. */
    function inSight(id) {
        const one = stands.get(id), box = one && !away.get(id)?.picture && now?.doors[one.room];
        if (!box || !look) return false;
        const [width, height] = size(), x = (box.foot.x - look.x) * look.zoom + width / 2, y = (box.foot.y - look.y) * look.zoom + height / 2, high = box.tall * look.zoom;
        return x > -high && x < width + high && y > 0 && y < height + high;
    }
    const liesDown = ({ state }) => optionsOf(state.resident).mood === 'sleepy'; // asleep, or dozing because it lacks something
    const enliven = () => lively.show([...stands].map(([id, one]) => { const size = sizeOf(one), look = optionsOf(one.state.resident); return { id, dragon: one.state.friend, size, options: look, key: `${one.state.look}/${size}/${one.state.friend.ribbon ?? ''}`, near: Math.min(1, now.doors[one.room].tall / NEAREST), asleep: one.state.asleep, ready: () => one.itself }; })); // its body is made for its still picture first, and is there then
    const bringIn = () => scene?.live([...stands].filter(([, one]) => one.picture).map(([id, one]) => ({ id, room: one.room, place: one.place, picture: one.picture, asleep: one.state.asleep, lies: liesDown(one) })));
    function fill() {
        turn += 1;
        if (!now) return undefined;
        const furnished = scene?.doors([...doors.values()].map(({ room, left, light }) => ({ id: room.id, view: room.view, inside: room.inside, vista: vistaOf(room.view, seasonNow(), isWinter(skyOutside())), state: room.state, left, light }))).catch((error) => console.warn(error));
        scene?.signs([...[...doors.values()].filter((door) => door.name).map(({ room, name, cost, button }) => ({ id: room.id, text: name, cost, ready: button.classList.contains('base-ready') })), ...marketWays.signs()]).catch((error) => console.warn(error));
        bringIn();
        enliven();
        paint(turn).catch((error) => console.warn(error));
        return furnished;
    }
    const thoughts = new Map(); // room id -> where its thought hangs: the middle of its upper edge, px as in hollowOn(), and so many px of the window higher
    /** What hangs behind the signs at the upper edge or the things in the lower corners is not shown until the picture is moved, and no thought over what another one says. */
    function hideBehind() {
        const [width, height] = size(), words = [...doors.values()].filter(({ speaks }) => speaks).map(placeWords).filter(Boolean);
        for (const [id, { x, y, lift }] of thoughts) {
            const { need, past: [aside, up] = [0, 0] } = doors.get(id), at = [(x + aside - look.x) * look.zoom + width / 2, (y + up - look.y) * look.zoom + height / 2 - lift];
            need.classList.toggle('base-behind', isBehind(...at, width, height) || words.some((box) => isOnWords(...at, box)));
        }
    }
    /** Where a dragon is seen in the scene, px as in hollowOn(); aside: how far to the right of its middle its head is, as a share of its width. */
    function placed({ room, place: at, state }) {
        const { x, y, tall } = standsAt(now, room, at), lies = liesDown({ state }), { high, ...head } = lies ? HEAD.lies : HEAD.up, aside = at === 2 ? -head.aside : head.aside;
        return { left: x - tall / 2, top: y - tall * high, wide: tall, high: tall * high, aside, lies };
    }
    function place() {
        for (const [id, { button, need, sign, name, asks }] of doors) {
            const box = now.doors[id], [wide, high] = HOLLOW.unit.map((side) => side * now.unit);
            const thinker = scene && stands.get(asks), over = thinker && placed(thinker), least = NEEDS.under - (box.y - now.top);
            need.style.left = over ? `${over.left + over.wide * (0.5 + over.aside) - box.x}px` : '';
            const top = over?.lies ? over.top - box.y : Math.max(box.height * NEEDS.at, least), lift = over?.lies ? NEEDS.over : 0;
            need.style.top = lift ? `max(${least}px, ${top}px - ${lift}px / var(--near, 1))` : `${top}px`;
            thoughts.set(id, { x: over ? over.left + over.wide * (0.5 + over.aside) : box.x + box.width / 2, y: box.y + top, lift });
            if (scene && name) {
                const [left, top, right, bottom] = boardBox(id);
                sign.style.cssText = `left:${now.middle[0] + (left - 0.5) * wide - box.x}px;top:${now.middle[1] + (top - 0.5) * high - box.y}px;width:${(right - left) * wide}px;height:${(bottom - top) * high}px`;
            } else sign.style.cssText = `top:${Math.max(box.height - 4, box.foot.y - box.y + 4)}px`; // on the edge of the ledge, under the feet of whoever stands there
            button.style.cssText = `left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px`;
        }
        for (const one of stands.values()) {
            if (scene) {
                const { left, top, wide, high } = placed(one), { x, y } = now.doors[one.room];
                one.node.style.cssText = `left:${left + wide / 2 - x}px;top:${top - y}px;width:${wide}px;height:${high}px`;
                continue;
            }
            const { foot, tall, x, y } = now.doors[one.room], size = Math.max(24, tall * 0.8);
            one.node.style.cssText = `left:${foot.x - x + (plain ? BESIDE_EACH[one.place] * size : 0)}px;top:${foot.y - y - size}px;width:${size}px;height:${size}px`;
        }
        marketWays.place(now);
        if (look) { passBy(); hideBehind(); }
    }

    return {
        node,
        /** The hollow world is painted: resolves with its first picture. */
        seen: () => opening.then(drawn),
        aside: () => (now ? asideOf(now, look) : 0),
        measure(width, height) {
            const before = now && look ? [(look.x - now.middle[0]) / now.unit, (look.y - now.middle[1]) / now.unit] : null;
            now = hollowOn(width, height);
            goes = null;
            look = before ? within(now, { x: now.middle[0] + before[0] * now.unit, y: now.middle[1] + before[1] * now.unit, zoom: look.zoom }, width, height) : lookFor(homes ?? [], now, width, height);
            follow();
            if (doors.size) place();
            if (isFlat()) flat();
            scene?.seen(now).then(fill, (error) => console.warn(error));
            return now;
        },
        show({ rooms, ways, facts }) {
            const here = new Set();
            marketWays.show(ways);
            for (const room of rooms) {
                const door = doors.get(room.id) ?? build(room), left = room.state === 'work' ? facts.left(room.id) : room.state === 'rock' ? 1 : 0, name = facts.nameOf(room), cost = room.state === 'work' ? DISCOVERIES.find((one) => one.room === room.id).cost : 0, look = `${room.state}/${left}/${name}`;
                Object.assign(door, { room, left, name, cost, light: facts.lights[room.id] ?? null });
                door.button.classList.toggle('base-shut', room.state !== 'open');
                door.button.classList.toggle('base-undug', room.state === 'rock');
                door.button.classList.toggle('base-ready', room.state === 'work' && facts.ready(room.id));
                door.button.setAttribute('aria-label', facts.labelOf(room));
                if (door.drawn !== look) {
                    door.drawn = look;
                    door.sign.textContent = name;
                    if (cost) door.sign.insertAdjacentHTML('beforeend', ` · ${cost} ${kitMark('star', '⭐')}`);
                }
                const atHome = room.friends.map(facts.friendOf).filter((one) => !one.gone), needs = [...new Set(atHome.flatMap((one) => one.needs))].join(' ');
                door.asks = atHome.find((one) => one.needs.length)?.friend.id;
                if (door.needs !== needs) {
                    door.needs = needs;
                    writeNeed(door);
                }
                for (const [index, state] of atHome.slice(0, SEEN).entries()) {
                    const { id } = state.friend, one = stands.get(id) ?? stands.set(id, { node: element('span', 'base-small'), key: '', picture: null }).get(id);
                    Object.assign(one, { state, room: room.id, place: index });
                    if (one.node.parentNode !== door.button) door.button.append(one.node);
                    here.add(id);
                }
            }
            for (const [id, one] of stands) if (!here.has(id)) { one.node.remove(); stands.delete(id); }
            if (!homes) {
                homes = [...doors].filter(([, { room }]) => room.friends.some((id) => !facts.friendOf(id).gone)).sort(([, a], [, b]) => Boolean(b.asks) - Boolean(a.asks)).map(([id]) => id);
                if (now) { look = lookFor(homes, now, ...size()); follow(); }
            }
            place();
            fill();
        },
        /** One of them calls out of its opening: { id: the friend, room, want, text }. null: it is quiet again. -> whether its opening is in the window and somebody is there */
        call(speaks) {
            for (const door of doors.values()) if (door.speaks) { door.speaks = null; writeNeed(door); hideBehind(); }
            const door = speaks && doors.get(speaks.room);
            if (!door) return false;
            const box = door.button.getBoundingClientRect(), all = node.getBoundingClientRect(), x = box.left + box.width / 2 - all.left, y = box.top + box.height / 2 - all.top;
            if (x < 0 || y < NEEDS.under || x > all.width || y > all.height) return false;
            const by = callerOf(speaks);
            missed = by ? null : speaks.room;
            if (!by) return false;
            door.speaks = { ...speaks, by };
            writeNeed(door);
            hideBehind();
            return true;
        },
        hour(next) { time = next; scene?.hour(next); if (look && isFlat()) flat(); turn += 1; },
        /** The egg in the opening of its cavern: a picture of hatch/far.js, or null. */
        egg(picture) { opening.then(() => { scene?.egg(picture); loop.wake(); }); },
        fly(to) { goes = null; camera = to; host.classList.toggle('base-flying', Boolean(to)); if (to) loop.wake(); },
        camera: () => look,
        /** Where the view is when whoever stands before this opening is seen; and from now on it is there. */
        viewOf: (id) => lookFor([id], now, ...size()),
        /** The ledge before the station with all the ways to the market. */
        viewOfWays: () => lookOver([now.doors.station, ...marketWays.boxes(now)], now, ...size()),
        lookAt(to) { this.fly(null); look = to; follow(); },
        /** How much of the picture's width and height the window shows, 0 .. 1. */
        seenPart: () => size().map((side, i) => Math.min(1, side / (now.size[i] * now.unit * look.zoom))),
        doorAt: (x, y, reach) => doorAt(now.doors, ...pointAt(look, [x, y], ...size()), reach),
        rest(on) { resting = on; if (!on) loop.wake(); },
        standOf: (id) => stands.get(id)?.node,
        buttonOf: (id) => doors.get(id)?.button,
        wayOf: marketWays.buttonOf,
        waits: () => node.classList.contains('hollow-waits'),
        leave() {
            gone = true;
            loop.stop();
            letGrip();
            lean.stop();
            lively.leave();
            opening.finally(() => { scene?.leave(); scene = null; });
        },
    };
}
