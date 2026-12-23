// A map tile with only what the game reads: other layers, other properties (names in eighty languages) and the numbers of the features go. The
// shapes stay byte for byte as they were.
import { PbfReader, PbfWriter } from 'pbf';

/** bytes: a vector tile. wanted: { layer: [properties] } (src/map/tiles/wanted.js). -> bytes of a smaller one */
export function slimTile(bytes, wanted) {
    const from = new PbfReader(bytes), to = new PbfWriter();
    while (from.pos < from.length) {
        const tag = from.readVarint();
        if (tag >> 3 !== 3) { from.skip(tag); continue; }
        const layer = readLayer(from, from.readVarint() + from.pos);
        if (layer.name in wanted) to.writeMessage(3, writeLayer, { ...layer, keep: new Set(['class', ...wanted[layer.name]]) });
    }
    return to.finish();
}

function readLayer(pbf, end) {
    const layer = { name: '', version: 1, extent: 4096, keys: [], values: [], features: [] };
    while (pbf.pos < end) {
        const tag = pbf.readVarint(), field = tag >> 3;
        if (field === 15) layer.version = pbf.readVarint();
        else if (field === 1) layer.name = pbf.readString();
        else if (field === 2) layer.features.push(readFeature(pbf, pbf.readVarint() + pbf.pos));
        else if (field === 3) layer.keys.push(pbf.readString());
        else if (field === 4) layer.values.push(Buffer.from(pbf.readBytes()));
        else if (field === 5) layer.extent = pbf.readVarint();
        else pbf.skip(tag);
    }
    return layer;
}

function readFeature(pbf, end) {
    const feature = { type: 0, tags: [], shape: null };
    while (pbf.pos < end) {
        const tag = pbf.readVarint(), field = tag >> 3;
        if (field === 2) { pbf.type = tag & 7; feature.tags = pbf.readPackedVarint(); }
        else if (field === 3) feature.type = pbf.readVarint();
        else if (field === 4) feature.shape = Buffer.from(pbf.readBytes());
        else pbf.skip(tag);
    }
    return feature;
}

function writeLayer({ name, version, extent, keys, values, features, keep }, pbf) {
    const keyAt = new Map(), valueAt = new Map(), kept = [];
    const place = (map, key, value) => { if (!map.has(key)) { map.set(key, map.size); if (value) kept.push(value); } return map.get(key); };
    pbf.writeVarintField(15, version);
    pbf.writeStringField(1, name);
    for (const { type, tags, shape } of features) {
        const left = [];
        for (let i = 0; i < tags.length; i += 2) if (keep.has(keys[tags[i]])) left.push(place(keyAt, keys[tags[i]]), place(valueAt, values[tags[i + 1]].toString('latin1'), values[tags[i + 1]]));
        pbf.writeMessage(2, (one, to) => {
            if (left.length) to.writePackedVarint(2, left);
            to.writeVarintField(3, type);
            if (shape) to.writeBytesField(4, shape);
        }, null);
    }
    for (const key of keyAt.keys()) pbf.writeStringField(3, key);
    for (const value of kept) pbf.writeBytesField(4, value);
    pbf.writeVarintField(5, extent);
}
