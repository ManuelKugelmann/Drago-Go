// The line a child sees when a game cannot be loaded (an old page after an update, no network):
// friendlier than a tap that does nothing.
import './missing.css';

const SECONDS = 4;

export function sayGameMissing() {
    const line = document.createElement('p');
    line.className = 'game-missing';
    line.setAttribute('role', 'status');
    line.textContent = 'Das Spiel lädt gerade nicht. Versuch es gleich noch einmal!';
    document.body.append(line);
    setTimeout(() => line.remove(), SECONDS * 1000);
}
