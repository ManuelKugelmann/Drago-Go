import{t as e}from"./map-C39YAo3J.js";function t(t,n,{friend:r,grade:i}){return new Promise(a=>{let o=document.createElement(`div`);o.className=`game`,o.setAttribute(`role`,`dialog`),o.setAttribute(`aria-modal`,`true`),o.setAttribute(`aria-labelledby`,`game-title`),o.innerHTML=`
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
            </div>`;let s=e=>o.querySelector(e),c=e=>{s(`.game-say`).textContent=e};s(`#game-title`).textContent=t.name,s(`.game-dragon`).append(e(r,96));function l(e){o.remove(),a({won:e})}function u(e,t){s(`.game-stage`).replaceChildren(),c(t??(e?`Geschafft! ${r.name} freut sich.`:`Fast! Magst du es nochmal versuchen?`)),s(`.game-end`).hidden=!1,s(`.game-again`).hidden=e,s(`.game-close`).hidden=!0,s(`.game-done`).onclick=()=>l(e),s(`.game-done`).focus()}function d(){s(`.game-end`).hidden=!0,s(`.game-close`).hidden=!1,s(`.game-stage`).replaceChildren(),c(``),n.start(s(`.game-stage`),{friend:r,grade:i,random:Math.random,say:c,finish:u})}s(`.game-close`).addEventListener(`click`,()=>l(!1)),s(`.game-again`).addEventListener(`click`,d),document.body.append(o),d()})}export{t as openShell};