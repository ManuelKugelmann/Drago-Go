// The map drawn by MapLibre. The game speaks to a map view only through what createView returns, so the 3D view
// (solid.js) can stand in its place:
//   under(lat, lon)        what lies there, topmost first: [{ layer, class }]; null while that part is not known yet
//   around(lat, lon, metres) what lies around a place: { ways: lines a child can walk, houses, water: polygons }, points in metres from it
//   pois()                 points of interest around: [{ lat, lon, class, subclass, rank }]; null while still loading
//   hasClouds              true if the view lays the shadows of the clouds on its ground itself
//   stand(element, place, look) puts a thing on the map -> { set({ near, resting }), animate(strip), move(place), remove() }
//                          look: { kind: 'dragon', dragon, canvas } or { kind: 'bush' | 'lure' }, for a view that draws the thing itself
//   center(place)          the child is here now; the view travels along
//   reach(metres)          the circle around the child
//   turn(dx, dy)           a finger went this far: the view turns around the child and tilts
//   ease(level)            a slow phone: 1 = show a little less, 2 = as little as looks right
import { Map as GlMap, Marker, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// MapLibre 6 ships its worker as a separate file; the bundler has to emit it and tell MapLibre where.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { circlePolygon } from '../geo.js';
import { createFrame } from '../tiles/frame.js';
import { HEIGHTS_BY, creditLine } from './credit.js';
import { orbit } from '../orbit.js';
import { paintMap } from '../paint.js';
import { pin } from '../pin.js';
import { WALKABLE_WAYS } from '../publicLand.js';

setWorkerUrl(workerUrl);

const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
/** The most device pixels per CSS pixel the map is drawn with. */
const MAP_PIXEL_RATIO = 2;
/** How long the map may take to arrive before the child is told that it does not load. */
const PATIENCE_MS = 12000;
/** Ways within this many screen pixels are looked at. */
const WAY_SEARCH_PX = 90;

const ratioUpTo = (most) => Math.min(window.devicePixelRatio || 1, most);

/**
 * container: the element the map fills. at: { lat, lon } where the child is. metres: the reach at the start.
 * on: { ready() – the map is there; settled() – new parts are known; missing(is) – it does not load, or does again;
 *       tap(place, event) – a tap on the ground; scale(factor) – things in the world are now this many times as large }
 */
export function createView(container, { at, metres, on }) {
    let me = at, circle = metres;
    let ready = false;
    let growTrees = () => {};
    const map = new GlMap({
        container,
        style: STYLE_URL,
        center: [me.lon, me.lat],
        // The near view only. Zoom 15.5 is about 1.1 m per CSS px here: a phone screen shows roughly 400 m
        // across, so several dragons beyond the reach circle are in view – that is as far out as it goes. Further
        // out and closer in, parts of the painted map would switch on and off while zooming.
        zoom: 16,
        minZoom: 15.5,
        attributionControl: false, // one small line of our own (credit.js)
        maxZoom: 17.5,
        pitch: 45,
        maxPitch: 60,
        // A phone screen has two and a half to three device pixels per CSS pixel; the painted map does not need
        // them all, and every one costs the graphics chip. Two is sharp enough; a slow phone gets fewer below.
        pixelRatio: ratioUpTo(MAP_PIXEL_RATIO),
        // The child is always in the middle: the map cannot be pushed away, only turned, tilted and zoomed.
        dragPan: false,
        dragRotate: false,
        keyboard: false,
        doubleClickZoom: false,
        boxZoom: false,
        // given here, not by enable() afterwards: enabling a handler that is already on changes nothing
        scrollZoom: { around: 'center' },
        touchZoomRotate: { around: 'center' }
    });
    const credit = creditLine(container, [HEIGHTS_BY]);
    credit(me);
    const dot = document.createElement('div');
    dot.className = 'me-marker';
    const meMarker = new Marker({ element: dot }).setLngLat([me.lon, me.lat]).addTo(map);

    // Outdoors the network comes and goes. If the map has not arrived after a while, say so instead of
    // showing an empty screen; the camp is there either way, so the dragons can still be visited.
    // "Arrived" means a piece of the map itself: the description alone can come from the cache while every
    // piece of the map fails, and then the screen is just as empty.
    let gotTile = false;
    const noMap = setTimeout(() => { if (!gotTile) on.missing(true); }, PATIENCE_MS);
    map.on('data', (event) => {
        if (gotTile || event.dataType !== 'source' || event.sourceId !== 'openmaptiles' || !event.tile) return;
        gotTile = true;
        clearTimeout(noMap);
        on.missing(false);
    });
    // Ask for the map again by itself: when the network is back, and every now and then until it arrives.
    // Only when the map's description itself failed: a slow but working download must not be restarted.
    let styleFailed = false;
    map.on('error', (event) => {
        if (!ready && String(event.error?.message ?? '').includes(STYLE_URL)) styleFailed = true;
    });
    const askAgain = () => {
        if (ready || !styleFailed) return;
        styleFailed = false;
        map.setStyle(STYLE_URL);
    };
    window.addEventListener('online', askAgain);
    const retry = setInterval(askAgain, PATIENCE_MS);

    map.on('load', () => {
        clearInterval(retry);
        try {
            growTrees = paintMap(map);
        } catch (error) {
            // Without the painted look the plain map still works.
            console.warn(error);
        }
        map.addSource('reach', { type: 'geojson', data: circlePolygon(me, circle) });
        map.addLayer({ id: 'reach-fill', type: 'fill', source: 'reach', paint: { 'fill-color': '#ffb347', 'fill-opacity': 0.14 } });
        map.addLayer({ id: 'reach-line', type: 'line', source: 'reach', paint: { 'line-color': '#ffb347', 'line-width': 2, 'line-opacity': 0.8 } });
        ready = true;
        on.ready();
    });
    // What lies where is only known once the tiles there are drawn.
    map.on('idle', () => {
        on.settled();
        // Roofs, gardens, trees and flowers appear around what is being looked at, not only around the player.
        const view = map.getCenter();
        growTrees({ lat: view.lat, lon: view.lng });
    });
    // Dragons, bushes and signposts belong to the world: they grow and shrink with it when zooming.
    const fit = () => on.scale(Math.max(1, Math.min(4, 2 ** (map.getZoom() - 15.5)))); // the same law as the trees (paint.js): twice as large per zoom level
    map.on('zoom', fit);
    fit();
    map.on('click', (event) => {
        if (event.originalEvent?.target?.closest?.('.dragon-marker')) return;
        on.tap({ lat: event.lngLat.lat, lon: event.lngLat.lng }, event.originalEvent);
    });
    const drawReach = () => { if (ready) map.getSource('reach')?.setData(circlePolygon(me, circle)); };
    const found = (area) => map.queryRenderedFeatures(area).map((f) => ({ layer: f.sourceLayer, class: f.properties?.class, geometry: f.geometry }));

    return {
        /** Where fingers and the mouse turn the view. */
        pad: map.getCanvasContainer(),
        under(lat, lon) {
            if (!ready || !map.areTilesLoaded() || !map.getBounds().contains([lon, lat])) return null;
            return found(map.project([lon, lat]));
        },
        around(lat, lon) {
            const point = map.project([lon, lat]), { toXY } = createFrame({ lat, lon }), from = (points) => points.map(([pLon, pLat]) => toXY(pLat, pLon));
            const all = found([[point.x - WAY_SEARCH_PX, point.y - WAY_SEARCH_PX], [point.x + WAY_SEARCH_PX, point.y + WAY_SEARCH_PX]]);
            // one part or several of them, as GeoJSON has it
            const parts = (layer, type) => all.filter((f) => f.layer === layer && f.geometry.type.endsWith(type)).flatMap((f) => (f.geometry.type === type ? [f.geometry.coordinates] : f.geometry.coordinates).map((part) => ({ part, class: f.class })));
            const areas = (layer) => parts(layer, 'Polygon').map(({ part }) => part.map(from));
            return { ways: parts('transportation', 'LineString').filter((one) => WALKABLE_WAYS.has(one.class)).map(({ part }) => from(part)), houses: areas('building'), water: areas('water') };
        },
        pois() {
            if (!ready || !map.areTilesLoaded()) return null;
            const seen = new Set(), pois = [];
            for (const feature of map.querySourceFeatures('openmaptiles', { sourceLayer: 'poi' })) {
                if (feature.geometry.type !== 'Point') continue;
                const [lon, lat] = feature.geometry.coordinates;
                const id = `${lat.toFixed(5)}:${lon.toFixed(5)}`;
                if (seen.has(id)) continue; // the same point comes once per map tile
                seen.add(id);
                pois.push({ lat, lon, class: feature.properties.class, subclass: feature.properties.subclass, rank: feature.properties.rank });
            }
            return pois;
        },
        stand(element, place) {
            const marker = new Marker({ element: pin(element), anchor: 'bottom' }).setLngLat([place.lon, place.lat]).addTo(map);
            return {
                set(states) { for (const [name, is] of Object.entries(states)) element.classList.toggle(name, is); },
                animate(strip) {
                    strip.canvas.style.animation = `dragon-strip ${strip.seconds}s steps(${strip.frames}) infinite`;
                    // Not all in step: every dragon starts somewhere else in its loop.
                    strip.canvas.style.animationDelay = `-${(Math.random() * strip.seconds).toFixed(2)}s`;
                    const box = document.createElement('div');
                    box.className = 'dragon-strip';
                    box.append(strip.canvas);
                    element.replaceChildren(box);
                },
                move(to) { marker.setLngLat([to.lon, to.lat]); },
                remove() { marker.remove(); }
            };
        },
        center(place) {
            credit(place);
            me = place;
            meMarker.setLngLat([me.lon, me.lat]);
            drawReach();
            // The view travels with the child, always.
            map.easeTo({ center: [me.lon, me.lat], duration: 600 });
        },
        reach(next) {
            circle = next;
            drawReach();
        },
        turn(dx, dy) {
            map.jumpTo({ ...orbit({ bearing: map.getBearing(), pitch: map.getPitch() }, dx, dy), center: [me.lon, me.lat] });
        },
        ease(level) {
            growTrees.thin?.(level === 1 ? 2 : 4); // half, then a quarter of the surveyed trees
            map.setPixelRatio(ratioUpTo(level === 1 ? 1.5 : 1.25));
            if (level === 2 && map.getLayer('relief')) map.setLayoutProperty('relief', 'visibility', 'none');
        }
    };
}
