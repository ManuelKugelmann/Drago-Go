// A marker that grows and shrinks with the map must not be scaled itself: the map library moves it with a
// transform, and a scale on the same element would scale that movement too – the thing would slide away from its
// place as soon as the child zooms. So the library gets an empty pin, and the thing hangs on it (see .map-pin).

/** -> the pin to give to the map library; the thing itself is inside and keeps its own classes and clicks. */
export function pin(thing) {
    const holder = document.createElement('div');
    holder.className = 'map-pin';
    holder.append(thing);
    return holder;
}
