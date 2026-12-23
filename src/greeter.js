// Who greets the child on the start screen and asks what there is to ask before the map opens: one of its own dragons, as big as it has
// grown (the one that needs the child most, if any does), or – before the first friend – a different stranger on every visit.
let chosen = null;

async function choose() {
    const [{ load }, { growthOf }, { needing }, { pickSpecies }] = await Promise.all([import('./storage/storage.js'), import('./care/growth.js'), import('./map/needs.js'), import('./data/dragons.js')]);
    const [friends, book, care] = await Promise.all([load('friends', []), load('growth', {}), load('care', {})]), seed = Math.floor(Math.random() * 0xffffffff);
    if (!friends.length) {
        const species = pickSpecies(Math.random());
        return { dragon: { seed, species: species.id, category: species.category }, growth: 0.35, mood: 'happy', own: false, needs: null };
    }
    const [first] = needing(friends, care, Date.now()), dragon = first?.friend ?? friends[seed % friends.length];
    return { dragon, growth: growthOf(book[dragon.id]).growth, mood: first ? (first.mood === 'sick' ? 'sleepy' : 'curious') : 'happy', own: true, needs: first?.mood ?? null };
}

/** -> { dragon, growth, mood: how it looks, own: it lives with the child, needs: its mood in the sense of care, when it needs something, else null } */
export const greeter = () => (chosen ??= choose());
