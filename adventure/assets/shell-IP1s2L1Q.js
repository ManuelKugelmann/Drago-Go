import{dragonImage as e}from"./canvas-CXOfiMkA.js";function t(t,n,{friend:r,grade:i}){return new Promise(a=>{let o=document.createElement(`div`);o.className=`game`,o.setAttribute(`role`,`dialog`),o.setAttribute(`aria-modal`,`true`),o.setAttribute(`aria-labelledby`,`game-title`),o.innerHTML=`
            <header class="game-head">
                <div class="game-dragon"></div>
                <h2 id="game-title"></h2>
                <button type="button" class="game-close secondary">Zurück</button>
            </header>
            <p class="game-say" role="status"></p>
            <div class="game-stage"></div>
            <div class="game-end" hidden>
                <button type="button" class="game-again secondary">Nochmal</button>
                <button type="button" class="game-done">Fertig</button>
            </div>`;let s=e=>o.querySelector(e),c={},l=e=>{s(`.game-say`).textContent=e};s(`#game-title`).textContent=t.name,s(`.game-dragon`).append(e(r,56,{growth:r.growth}));function u(e){o.remove(),a({won:e})}function d(e,t){s(`.game-stage`).replaceChildren(),l(t??(e?`Geschafft! ${r.name} freut sich.`:`Fast! Magst du es nochmal versuchen?`)),s(`.game-end`).hidden=!1,s(`.game-again`).hidden=e,s(`.game-close`).hidden=!0,s(`.game-done`).onclick=()=>u(e),s(`.game-done`).focus()}function f(){s(`.game-end`).hidden=!0,s(`.game-close`).hidden=!1,s(`.game-stage`).replaceChildren(),l(``),n.start(s(`.game-stage`),{friend:r,grade:i,random:Math.random,say:l,finish:d,memory:c})}s(`.game-close`).addEventListener(`click`,()=>u(!1)),s(`.game-again`).addEventListener(`click`,f),document.body.append(o),f()})}export{t as openShell};