// The openings in the rock of the home: each a painted rim with the world behind it, small dragons in it, and what they need over it. The opening
// itself is what is tapped. A place where nobody has dug yet lies behind boulders.
import { artPath } from '../art.js';
import { calm } from '../calm.js';
import { DISCOVERIES } from '../data/base.js';
import { detail, PLAIN_FROM } from '../fidelity.js';
import { kitMark } from '../kit/kit.js';
import { paintedPiece } from '../parallax/layers.js';
import { element } from './dom.js';
import { doorPicture, holeOf } from './rock.js';
import { thingSvg } from './things.js';

const SEEN = 3; // so many dragons are seen in an opening
const STANDS = [0.5, 0.24, 0.78], BACK = [0.05, 0.1, 0.12]; // where they stand across it, and how far up the ground, as shares of the hole
const SMALL = [0.64, 0.54, 0.48]; // how high they are, as shares of the hole's height (a flat hole: of its width)
const ROOM = 0.1; // the world behind reaches so far past the hole on each side
const FOOT = 0.14; // share of a picture below the dragon's feet

const pointsOf = (hole, box) => hole.map(([x, y]) => `${(((x / 100 - box.left) / box.width) * 100).toFixed(1)}% ${(((y / 100 - box.top) / box.height) * 100).toFixed(1)}%`).join(',');

/**
 * world: the element that is moved for the camera. painter: createPainter() (pictures.js). onOpen(room): an opening was tapped.
 * -> { show({ rooms: homeLayout(), doors: rockOn().doors, facts }), entryOf(friend id), look(x, y), named(ids, on), buttonOf(room id), nodes }
 *    facts: { friendOf(id) -> { friend, needs, asleep, resting, gone }, left(room id) -> how much work is left there 0..1, ready(room id) -> it can be done now,
 *             lights: { room id: colour }, nameOf(room) -> what its sign says, labelOf(room) -> for screen readers }
 *    look(x, y): -1..1, from where one looks at the rock: what lies behind the openings shifts
 */
export function createDoors({ world, painter, onOpen }) {
    const all = new Map(); // room id -> { button, vista, back, people, need, sign, boulders, lamp, drawn }
    const entries = new Map(); // friend id -> { button, picture, ... } as pictures.js wants it

    function build(room) {
        const button = element('button', `base-door base-door-${room.id}`), vista = element('span', 'base-vista'), back = element('span', 'base-behind'), people = element('span', 'base-people');
        button.type = 'button';
        const { hole, box, ground } = holeOf(room);
        vista.style.cssText = `left:${box.left * 100}%;top:${box.top * 100}%;width:${box.width * 100}%;height:${box.height * 100}%;clip-path:polygon(${pointsOf(hole, box)})`;
        back.style.cssText = `inset:0 ${-ROOM * 100}%;background-image:url("${artPath(`base/view-${room.view}`)}")`;
        people.style.cssText = `left:${box.left * 100}%;width:${box.width * 100}%;bottom:${(1 - ground) * 100}%;height:${(ground - box.top) * 100}%`;
        const need = element('span', 'base-need'), sign = element('span', 'base-sign'), boulders = element('span', 'base-boulders'), lamp = element('span', 'base-lamp');
        vista.append(back, boulders);
        need.hidden = true;
        button.append(vista, people, paintedPiece('base-rim', doorPicture(room)), lamp, need, sign);
        button.addEventListener('click', (event) => { event.stopPropagation(); onOpen(all.get(room.id).room); });
        world.append(button);
        const door = { button, vista, back, people, need, sign, boulders, lamp, drawn: '', needs: '', box };
        all.set(room.id, door);
        return door;
    }

    // The first of them stand in the opening; who is not seen any more leaves its picture.
    function fill(door, room, place, facts) {
        const seen = room.friends.map(facts.friendOf).filter((one) => !one.gone).slice(0, SEEN), hole = { width: place.width * door.box.width, height: place.height * door.box.height };
        const high = Math.min(hole.height, hole.width * 0.8);
        for (const [index, one] of seen.entries()) {
            const { friend, resident, asleep, resting } = one;
            let entry = entries.get(friend.id);
            if (!entry) {
                const spot = element('span', 'base-small'), picture = element('span', 'base-picture'), blanket = element('span', 'base-blanket');
                blanket.innerHTML = thingSvg('blanket');
                spot.append(picture, blanket);
                entry = { button: spot, picture, look: '', resident, seen: false, moving: false, waiting: false };
                entries.set(friend.id, entry);
                painter.watch(entry);
            }
            entry.size = Math.max(24, Math.round((high * SMALL[index]) / 0.8));
            entry.door = room.id;
            if (entry.button.parentNode !== door.people) door.people.append(entry.button);
            entry.button.style.left = `${STANDS[index] * 100}%`;
            entry.button.style.bottom = `${BACK[index] * hole.height - entry.size * FOOT}px`;
            entry.button.style.zIndex = SEEN - index;
            entry.button.classList.toggle('base-turned', index === 2);
            entry.button.classList.toggle('base-asleep', asleep);
            entry.button.classList.toggle('base-resting-dragon', resting);
            const look = `${one.look}/${entry.size}`;
            if (entry.look !== look) { entry.look = look; painter.paint(entry, resident); }
        }
        return new Set(seen.map((one) => one.friend.id));
    }

    return {
        show({ rooms, doors, facts }) {
            const here = new Set();
            for (const room of rooms) {
                const door = all.get(room.id) ?? build(room), place = doors[room.id];
                door.room = room;
                door.button.style.cssText = `left:${place.x}px;top:${place.y}px;width:${place.width}px;height:${place.height}px`;
                door.button.classList.toggle('base-shut', room.state !== 'open');
                door.button.classList.toggle('base-undug', room.state === 'rock');
                door.button.classList.toggle('base-ready', room.state === 'work' && facts.ready(room.id));
                door.button.setAttribute('aria-label', facts.labelOf(room));
                const left = room.state === 'work' ? facts.left(room.id) : 1, name = facts.nameOf(room), drawn = `${room.state}/${left}/${name}`;
                if (door.drawn !== drawn) {
                    door.drawn = drawn;
                    door.boulders.innerHTML = room.state === 'open' ? '' : thingSvg('rubble', { left });
                    door.sign.textContent = name;
                    if (room.state === 'work') door.sign.insertAdjacentHTML('beforeend', ` · ${DISCOVERIES.find((one) => one.room === room.id).cost} ${kitMark('star', '⭐')}`);
                }
                const light = facts.lights[room.id];
                door.lamp.hidden = !light;
                if (light) door.lamp.style.setProperty('--light', light);
                for (const id of fill(door, room, place, facts)) here.add(id);
                const needs = [...new Set(room.friends.map(facts.friendOf).filter((one) => !one.gone).flatMap((one) => one.needs))].join(' ');
                if (door.needs !== needs) {
                    door.needs = needs;
                    door.need.innerHTML = needs.split(' ').filter(Boolean).map((id) => thingSvg(id)).join('');
                    door.need.hidden = !needs;
                }
            }
            for (const [id, entry] of entries) if (!here.has(id)) { painter.unwatch(entry); entry.button.remove(); entries.delete(id); }
        },
        entryOf: (id) => entries.get(id),
        buttonOf: (id) => all.get(id)?.button,
        look(x, y) {
            if (calm() || detail('scene') >= PLAIN_FROM) return;
            for (const { back, button } of all.values()) if (!button.classList.contains('base-shut')) back.style.transform = `translate3d(${-x * ROOM * 42}%, ${-y * 2}%, 0)`;
        },
        named(ids, on) { for (const id of ids) all.get(id)?.button.classList.toggle('base-named', on); },
        signOf: (id) => all.get(id)?.sign,
    };
}
