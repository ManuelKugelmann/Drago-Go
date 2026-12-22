// The dragons' pictures in the home: at once a still, then – only for dragons the child can see – a moving
// strip. One picture is painted per frame, so opening the home never blocks.
import { dragonImage, dragonStripSteps } from '../dragons/canvas.js';
import { dragonSvg } from '../dragons/sprite.js';

export const BODY = 0.56; // share of a picture's width that can be tapped, so neighbours and things stay reachable
const STRIP_MAX = 128; // px: a moving picture is painted no larger than this and stretched
const STRIPS_KEPT = 24;

// Moving pictures that are already painted, by friend and look: opening the home again costs nothing.
const strips = new Map();

/**
 * root: the scrolling element the dragons are seen in. sizeOf(friend) -> px. optionsOf(resident) -> how it looks.
 * isCurrent(entry): whether this entry is still the one shown for its dragon.
 * An entry is { button, picture, look, resident, seen, moving, waiting }.
 * -> { paint(entry, resident), watch(entry), unwatch(entry), stop() }
 */
export function createPainter({ root, sizeOf, optionsOf, isCurrent }) {
    const jobs = []; // pictures still to paint, one per frame
    const watched = new Map(); // button -> entry
    let pump = 0, stopped = false;

    function runJobs() {
        if (pump || stopped) return;
        pump = requestAnimationFrame(() => {
            pump = 0;
            jobs.shift()?.();
            if (jobs.length) runJobs();
        });
    }

    function paint(entry, resident) {
        const { friend } = resident;
        const size = sizeOf(friend), look = entry.look;
        entry.resident = resident;
        entry.button.style.width = `${Math.max(48, size * BODY)}px`;
        entry.button.style.height = `${size}px`;
        entry.picture.style.width = entry.picture.style.height = `${size}px`;
        entry.moving = false;
        jobs.push(() => {
            if (stopped || !isCurrent(entry) || entry.look !== look) return;
            try {
                entry.picture.replaceChildren(dragonImage(friend, size, optionsOf(resident)));
            } catch (error) {
                console.warn(error);
                entry.picture.innerHTML = dragonSvg(friend, size);
                entry.moving = true; // nothing more to paint
                return;
            }
            if (entry.seen) animate(entry);
        });
        runJobs();
    }

    // The still becomes a moving strip; one picture of it per frame.
    function animate(entry) {
        if (entry.moving || entry.waiting) return;
        entry.waiting = true;
        const { friend } = entry.resident, look = entry.look;
        const key = `${friend.id}/${look}`, size = sizeOf(friend);
        let painting = null;
        const step = () => {
            if (stopped || !isCurrent(entry) || entry.look !== look) { entry.waiting = false; return; }
            let strip = strips.get(key);
            try {
                if (!strip) {
                    painting = painting ?? dragonStripSteps(friend, Math.min(size, STRIP_MAX), optionsOf(entry.resident));
                    if (painting.next()) { jobs.push(step); return; }
                    strip = painting;
                    strips.set(key, strip);
                    if (strips.size > STRIPS_KEPT) strips.delete(strips.keys().next().value);
                }
            } catch (error) {
                console.warn(error);
                entry.waiting = false;
                entry.moving = true;
                return;
            }
            entry.waiting = false;
            strip.canvas.style.width = `${size * strip.frames}px`;
            strip.canvas.style.height = `${size}px`;
            strip.canvas.style.animation = `base-strip ${strip.seconds}s steps(${strip.frames}) infinite`;
            strip.canvas.style.animationDelay = `${-((friend.seed ?? 0) % 24) / 10}s`;
            entry.picture.replaceChildren(strip.canvas);
            entry.moving = true;
        };
        jobs.push(step);
        runJobs();
    }

    const inView = new IntersectionObserver((seen) => {
        for (const one of seen) {
            const entry = watched.get(one.target);
            if (!entry) continue;
            entry.seen = one.isIntersecting;
            if (entry.seen && entry.resident && entry.picture.firstChild) animate(entry);
        }
    }, { root });

    return {
        paint,
        watch(entry) { watched.set(entry.button, entry); inView.observe(entry.button); },
        unwatch(entry) { watched.delete(entry.button); inView.unobserve(entry.button); },
        stop() {
            stopped = true;
            cancelAnimationFrame(pump);
            inView.disconnect();
            // the strips are kept for the next visit; hanging in here they would keep this whole home alive with them
            for (const entry of watched.values()) entry.picture.replaceChildren();
        },
    };
}
