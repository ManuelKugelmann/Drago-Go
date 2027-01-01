// Writes the rows src/map/tiles/house-rows.js reads (there is written down what stands in them). Used by houses.mjs and by the tests. Pure.

/** known: how many houses the map has in this piece; stay: which of them stay, their numbers in order; houses: [{ colour: text or undefined, inRow: whether it stands in a row with the one before it, parts: as partsOf() gives them, x and y (to the north) in steps from the upper left corner of the piece }] */
export function houseRows({ known, stay, houses }) {
    const bytes = [], colours = [...new Set(houses.map((one) => one.colour).filter(Boolean))];
    const put = (value) => { for (let left = value; ; left = Math.floor(left / 128)) { if (left < 128) { bytes.push(left); return; } bytes.push((left % 128) + 128); } };
    const signed = (value) => put(value < 0 ? -value * 2 - 1 : value * 2);
    let nth = -1, x = 0, y = 0;
    const corner = ([toX, toY]) => { signed(toX - x); signed(-toY - y); x = toX; y = -toY; };
    put(known);
    put(stay.length);
    for (const one of stay) { put(one - nth); nth = one; }
    put(colours.length);
    for (const colour of colours) { put(colour.length); bytes.push(...Buffer.from(colour, 'latin1')); }
    put(houses.length);
    for (const { colour, inRow, parts } of houses) {
        put(colour ? colours.indexOf(colour) + 1 : 0);
        put(inRow ? 1 : 0);
        put(parts.length);
        for (const { wall, rings, points, planes } of parts) {
            put(wall);
            put(points?.length ?? 0);
            if (!points) { put(rings.length); for (const ring of rings) { put(ring.length); ring.forEach(corner); } continue; }
            let z = 0, number = 0;
            for (const point of points) { corner(point); signed(point[2] - z); z = point[2]; }
            put(planes.length);
            for (const plane of planes) { put(plane.length); for (const ring of plane) { put(ring.length); for (const one of ring) { signed(one - number); number = one; } } }
        }
    }
    return Uint8Array.from(bytes);
}
