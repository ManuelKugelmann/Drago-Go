// The offline base map out of a Blob – the file as the cache hands it out. With this, openBase() reads only the
// pieces asked for: a slice of the Blob is read and unpacked, the rest stays where it is.
export const fromBlob = (blob) => ({
    slice: async (from, to) => new Uint8Array(await blob.slice(from, to).arrayBuffer()),
    unpack: async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
});
