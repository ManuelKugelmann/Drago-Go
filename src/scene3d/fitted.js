// The size of a scene's canvas on the screen, remembered. Asking the page for it with every picture makes the browser
// lay the whole page out each time.

/** -> { fit(ratio), leave() }; fit gives the canvas as many pixels as it needs with `ratio` of them per CSS px. */
export function fitted(canvas) {
    let width = 0, height = 0;
    const measure = () => { width = canvas.clientWidth; height = canvas.clientHeight; };
    const watcher = new ResizeObserver(measure);
    watcher.observe(canvas);
    return {
        fit(ratio) {
            if (!width) measure(); // just shown: the watcher has not reported yet
            const wide = Math.round(width * ratio), tall = Math.round(height * ratio);
            if (canvas.width !== wide || canvas.height !== tall) { canvas.width = wide; canvas.height = tall; }
        },
        leave: () => watcher.disconnect(),
    };
}
