// The dragons a child is especially fond of: they wear a ribbon (`ribbon: true` of a stored friend; any number of them). It brings nothing but their company, and those without one do not mind. Pure.

/** Ties the ribbon round a dragon's neck, or takes it off. -> the friends */
export const retied = (friends, id) => friends.map((friend) => {
    if (friend?.id !== id) return friend;
    const { ribbon, ...plain } = friend;
    return ribbon ? plain : { ...plain, ribbon: true };
});

/** One of them, by chance; who wears a ribbon is drawn `weight` times as often. roll: 0..1 */
export function drawn(friends, roll, weight) {
    const share = ({ ribbon }) => (ribbon ? weight : 1);
    let left = roll * friends.reduce((sum, friend) => sum + share(friend), 0);
    return friends.find((friend) => (left -= share(friend)) < 0) ?? friends.at(-1);
}
