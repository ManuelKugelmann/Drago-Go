// Builds a mesh number by number into arrays that grow, so a town of houses leaves no heap of small objects.
// Pure: no three.js, no DOM. Places are metres from an anchor: x = east, y = north, z = up.
// A mesh is { positions: Float32Array (x, y, z per vertex), uvs: Float32Array (u, v per vertex), colors?: Float32Array (r, g, b per vertex, 0–1), indices: Uint32Array (three per triangle) }.

const START = 256;

function grown(array, needed) {
    if (needed <= array.length) return array;
    let size = array.length;
    while (size < needed) size *= 2;
    const next = new array.constructor(size);
    next.set(array);
    return next;
}

/**
 * colors: whether every vertex carries a colour. surfaces: whether it carries what it is made of (surfaces.js). marks: whether it carries
 * four more bytes, whatever the material needs to know.
 * -> { count, paint(surface) and mark(a, b, c, d): for the vertices from here on, vertex(x, y, z, u, v, r, g, b) -> its index,
 *      triangle(a, b, c), mesh() -> the finished mesh }
 */
export function createBuilder({ colors = false, surfaces = false, marks = false } = {}) {
    let positions = new Float32Array(START * 3), uvs = new Float32Array(START * 2);
    let tints = colors ? new Float32Array(START * 3) : null;
    let made = surfaces ? new Uint8Array(START) : null;
    let marked = marks ? new Uint8Array(START * 4) : null;
    const now = [0, 0, 0, 0];
    let indices = new Uint32Array(START * 3);
    let count = 0, corners = 0, surface = 0;
    return {
        /** How many vertices there are so far: the index the next one gets. */
        get count() { return count; },
        paint(next) { surface = next; },
        mark(...bytes) { for (let i = 0; i < 4; i++) now[i] = Math.max(0, Math.min(255, Math.round(bytes[i]))); },
        vertex(x, y, z, u, v, r = 1, g = 1, b = 1) {
            positions = grown(positions, count * 3 + 3);
            uvs = grown(uvs, count * 2 + 2);
            positions[count * 3] = x;
            positions[count * 3 + 1] = y;
            positions[count * 3 + 2] = z;
            uvs[count * 2] = u;
            uvs[count * 2 + 1] = v;
            if (tints) {
                tints = grown(tints, count * 3 + 3);
                tints[count * 3] = Math.min(1, r);
                tints[count * 3 + 1] = Math.min(1, g);
                tints[count * 3 + 2] = Math.min(1, b);
            }
            if (made) {
                made = grown(made, count + 1);
                made[count] = surface;
            }
            if (marked) {
                marked = grown(marked, count * 4 + 4);
                marked.set(now, count * 4);
            }
            return count++;
        },
        triangle(a, b, c) {
            indices = grown(indices, corners + 3);
            indices[corners++] = a;
            indices[corners++] = b;
            indices[corners++] = c;
        },
        mesh() {
            const mesh = { positions: positions.slice(0, count * 3), uvs: uvs.slice(0, count * 2), indices: indices.slice(0, corners) };
            if (tints) mesh.colors = tints.slice(0, count * 3);
            if (made) mesh.surfaces = made.slice(0, count);
            if (marked) mesh.marks = marked.slice(0, count * 4);
            return mesh;
        }
    };
}
