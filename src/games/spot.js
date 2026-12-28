// A point of the window as a thing a dragon can look at: `watch` (shell.js) takes what has a box, a game on a canvas has only where the finger is.
export const spotAt = (event) => ({ getBoundingClientRect: () => ({ left: event.clientX, top: event.clientY, width: 0, height: 0 }) });
