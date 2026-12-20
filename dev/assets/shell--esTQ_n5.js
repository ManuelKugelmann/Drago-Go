import{nt as e}from"./index-CRwwYEQ9.js";import{dragonImage as t}from"./canvas-BytTHFSV.js";function n(n,r,{friend:i,grade:a,seen:o=!0,learned:s}){return new Promise(c=>{let l=document.createElement(`div`);l.className=`game`,n.art&&e(l,n.art),l.classList.toggle(`game-dusk`,!!n.dusk),l.setAttribute(`role`,`dialog`),l.setAttribute(`aria-modal`,`true`),l.setAttribute(`aria-labelledby`,`game-title`),l.innerHTML=`
            <header class="game-head">
                <div class="game-dragon"></div>
                <h2 id="game-title"></h2>
                <button type="button" class="game-close secondary">Zurück</button>
            </header>
            <p class="game-say" role="status"></p>
            <div class="game-stage"></div>
            <div class="game-leave" hidden>
                <button type="button" class="game-stay">Weiterspielen</button>
                <button type="button" class="game-go secondary">Aufhören</button>
            </div>
            <div class="game-end" hidden>
                <button type="button" class="game-again secondary">Nochmal</button>
                <button type="button" class="game-done">Fertig</button>
            </div>`;let u=e=>l.querySelector(e),d={},f=r.options??{},p=!1,m=``,h=e=>{u(`.game-say`).textContent=e},g=e=>{m=e,u(`.game-say`).classList.remove(`game-tip`),p||h(e)},_=o,v=null,y={get active(){return!_},point(e,t){_||(v?.classList.remove(`game-point`),v=e??null,v?.classList.add(`game-point`),t&&(g(t),u(`.game-say`).classList.add(`game-tip`)))},done(){_||(y.point(null),u(`.game-say`).classList.remove(`game-tip`),_=!0,s?.())}};u(`#game-title`).textContent=n.name,u(`.game-dragon`).append(t(i,56,{growth:i.growth}));function b(e){l.remove(),c({won:e})}function x(e,t){C(!1),u(`.game-dragon`).hidden=!1,u(`.game-stage`).replaceChildren(),g(t??(e?`Geschafft! ${i.name} freut sich.`:`Fast! Magst du es nochmal versuchen?`)),u(`.game-end`).hidden=!1,u(`.game-again`).hidden=e,u(`.game-close`).hidden=!0,u(`.game-done`).onclick=()=>b(e),u(`.game-done`).focus()}function S(){u(`.game-end`).hidden=!0,u(`.game-dragon`).hidden=!!f.ownDragon,u(`.game-close`).hidden=!1,u(`.game-stage`).replaceChildren(),g(``),r.start(u(`.game-stage`),{friend:i,grade:a,random:Math.random,say:g,finish:x,memory:d,teach:y})}function C(e){p=e,u(`.game-leave`).hidden=!p,u(`.game-stage`).hidden=p,u(`.game-close`).hidden=p,h(p?`Willst du aufhören? Dann fängt das Spiel beim nächsten Mal von vorn an.`:m),p&&u(`.game-stay`).focus()}u(`.game-close`).addEventListener(`click`,()=>f.confirmLeave?C(!0):b(!1)),u(`.game-stay`).addEventListener(`click`,()=>C(!1)),u(`.game-go`).addEventListener(`click`,()=>b(!1)),u(`.game-again`).addEventListener(`click`,S),document.body.append(l),S()})}export{n as openShell};