// How the dragons' home is looked at. Panning is the browser's own scrolling (parallax/layers.js); for a close-up a
// camera takes over from there, flies through the layers at their depths and gives the picture back.
import { cameraShift, hollowShift, layerScale, layerShift } from '../parallax/maths.js';
import { followPan } from '../parallax/layers.js';

const FADE = { from: 1.6, to: 3 }; // what hangs in front of the rock grows out of sight between these sizes

/**
 * scroller: the element that pans, world: the scene in it (the rock with all that stands in it, speed 1).
 * -> show({ unit, wide, layers, hollows })  after every drawing: px per scene unit and the scene's width in px;
 *                                 layers: [{ node, speed }] behind and in front of the scroller; hollows: [{ node, x, width, depth }]
 *                                 the back walls inside the scene (px)
 *    camera()                     what is looked at now: { x, y, zoom }; x, y: the scene point (units) in the middle of the picture
 *    setCamera({ x, y, zoom })    looks there, 1 is the size of the overview. The first call stops the panning.
 *    free()                       gives the picture back to panning, from where the camera looks. Go back to zoom 1 first.
 *    placeOf(x, y)                where a scene point is on the screen: { x, y } in px
 *    stop()                       when the home is left
 */
export function createHomeView({ scroller, world }) {
    const pan = followPan(scroller);
    let unit = 1, layers = [], hollows = [];
    let look = null; // set while the camera leads
    let box = { view: 0, high: 0, margin: 0, scroll: 0 };

    const measure = () => { box = { view: scroller.clientWidth, high: scroller.clientHeight, margin: world.offsetLeft, scroll: scroller.scrollLeft }; };
    const pans = ({ x, y }) => ({ across: box.margin + x * unit - box.view / 2, down: y * unit - box.high / 2 });
    const scrolled = () => ({ x: (scroller.scrollLeft + box.view / 2 - box.margin) / unit, y: box.high / 2 / unit, zoom: 1 });

    function draw() {
        const { across, down } = pans(look), midX = box.view / 2, midY = box.high / 2;
        const put = (node, x, y, scale) => { node.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`; };
        put(world,
            cameraShift({ speed: 1, scale: look.zoom, pan: across, mid: midX, start: box.margin, rest: box.margin - box.scroll }),
            cameraShift({ speed: 1, scale: look.zoom, pan: down, mid: midY, start: 0 }), look.zoom);
        for (const { node, speed, top } of layers) {
            const scale = layerScale(speed, look.zoom), seen = Math.max(0, Math.min(1, (FADE.to - scale) / (FADE.to - FADE.from)));
            node.style.visibility = seen ? '' : 'hidden';
            node.style.opacity = seen < 1 ? seen : '';
            if (seen) put(node, cameraShift({ speed, scale, pan: across, mid: midX, start: 0 }), cameraShift({ speed, scale, pan: down, mid: midY, start: top }), scale);
        }
        for (const { node, x, width, depth, reach } of hollows) { // a back wall never leaves its hollow, however far the camera goes
            const shift = (across - box.margin + midX - x - width / 2) * depth;
            node.style.transform = `translate3d(${Math.max(-reach, Math.min(reach, shift))}px, 0, 0)`;
        }
    }

    function takeOver() {
        scroller.scrollTo({ left: scroller.scrollLeft, behavior: 'instant' }); // ends a smooth scroll that is still running
        scroller.style.overflowX = 'hidden';
        world.style.transformOrigin = '0 0';
        measure();
        pan.hold();
        for (const layer of layers) {
            layer.top = layer.node.offsetTop;
            layer.node.style.transformOrigin = '0 0';
        }
        for (const node of [world, ...layers.map((layer) => layer.node)]) node.style.willChange = 'transform'; // scaled as painted, not painted anew at every size
    }

    return {
        show(next) {
            unit = next.unit;
            const view = scroller.clientWidth;
            hollows = next.hollows.map((hollow) => {
                const move = hollowShift({ ...hollow, view, scene: next.wide });
                hollow.node.style.left = hollow.node.style.right = `${-move.reach}px`;
                return { ...hollow, ...move };
            });
            layers = next.layers.map((layer) => ({ ...layer, ...layerShift(view, next.wide, layer.speed) }));
            pan.set([...hollows, ...layers]);
            if (look) { takeOver(); draw(); } else measure();
        },
        camera() { return look ? { ...look } : scrolled(); },
        setCamera(next) {
            if (!look) takeOver();
            look = { ...next };
            draw();
        },
        free() {
            if (!look) return;
            const { across } = pans(look);
            look = null;
            for (const node of [world, ...layers.map((layer) => layer.node)]) node.style.transform = node.style.willChange = node.style.visibility = node.style.opacity = '';
            scroller.style.overflowX = '';
            scroller.scrollTo({ left: across, behavior: 'instant' });
            pan.release();
        },
        placeOf(x, y) {
            const { zoom, ...at } = look ?? scrolled(), rect = scroller.getBoundingClientRect();
            return { x: rect.left + box.view / 2 + (x - at.x) * unit * zoom, y: rect.top + box.high / 2 + (y - at.y) * unit * zoom };
        },
        stop: pan.stop,
    };
}
