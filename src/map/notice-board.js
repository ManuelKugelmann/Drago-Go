// What there is to do today, as a thing of its own in the bar of the map: the notice board of the home (base/notices.js), small. A note that is done has its tick there, and below it stands how many are.
import { loadThings } from '../base/painted.js';
import { thingSvg } from '../base/things.js';
import { answered, heard } from '../kit/heard.js';

/** gate: what stands after it in the bar. open(): shows the list. -> { show(done: for every note whether it is), there(is): whether it stands in the bar } */
export function createNoticeBoard(gate, open) {
    const button = Object.assign(document.createElement('button'), { type: 'button', className: 'camp-marker camp-today', hidden: true, innerHTML: '<span class="camp-icon"></span><span class="camp-count"></span>' });
    const [icon, count] = button.children;
    let now = [], opening = false;
    const draw = () => { icon.innerHTML = thingSvg('goals', { done: now }); };
    draw();
    loadThings().then(draw);
    button.addEventListener('click', async () => {
        if (opening) return; // a second tap while the list is still opening
        opening = true;
        heard();
        try { await open(); } finally { answered(); opening = false; }
    });
    gate.before(button);
    return {
        show(done) {
            const many = done.filter(Boolean).length;
            now = done;
            draw();
            count.textContent = `${many}/${done.length}`;
            button.setAttribute('aria-label', `Heute zu tun: ${many} von ${done.length} geschafft`);
        },
        there(is) { if (button.hidden === is) button.hidden = !is; }
    };
}
