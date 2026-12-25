// What rises from the head of a dragon that sleeps: zZZ, one letter after the other, each larger than the one before.
import './zzz.css';

/** node: what lies over the dragon on the page; on: whether it sleeps; left: its head is at the left. */
export function showSleep(node, on, left = false) {
    const there = node.querySelector(':scope > .zzz');
    if (!on) { there?.remove(); return; }
    if (!there) node.insertAdjacentHTML('beforeend', '<span class="zzz" aria-hidden="true"><i>z</i><i>Z</i><i>Z</i></span>');
    node.lastElementChild.closest('.zzz')?.classList.toggle('zzz-left', left);
}
