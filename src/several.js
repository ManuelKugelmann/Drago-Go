// Many small things done a few at a time.

/** Does each(item) for all of them, `many` at the same time, in their order; one that fails does not hold up the others. -> how many went well */
export async function several(items, many, each) {
    const left = items[Symbol.iterator]();
    let well = 0;
    const row = async () => { for (const item of left) try { await each(item); well++; } catch { /* the next one */ } };
    await Promise.all(Array.from({ length: many }, row));
    return well;
}
