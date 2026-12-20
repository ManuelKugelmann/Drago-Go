import{dragonImage as e}from"./canvas-BMC-iqHe.js";function t(t,n,{friend:r,grade:i}){return new Promise(a=>{let o=document.createElement(`div`);o.className=`game`,o.setAttribute(`role`,`dialog`),o.setAttribute(`aria-modal`,`true`),o.setAttribute(`aria-labelledby`,`game-title`),o.innerHTML=`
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
            </div>`;let s=e=>o.querySelector(e),c={},l=n.options??{},u=!1,d=``,f=e=>{s(`.game-say`).textContent=e},p=e=>{d=e,u||f(e)};s(`#game-title`).textContent=t.name,s(`.game-dragon`).append(e(r,56,{growth:r.growth}));function m(e){o.remove(),a({won:e})}function h(e,t){_(!1),s(`.game-dragon`).hidden=!1,s(`.game-stage`).replaceChildren(),p(t??(e?`Geschafft! ${r.name} freut sich.`:`Fast! Magst du es nochmal versuchen?`)),s(`.game-end`).hidden=!1,s(`.game-again`).hidden=e,s(`.game-close`).hidden=!0,s(`.game-done`).onclick=()=>m(e),s(`.game-done`).focus()}function g(){s(`.game-end`).hidden=!0,s(`.game-dragon`).hidden=!!l.ownDragon,s(`.game-close`).hidden=!1,s(`.game-stage`).replaceChildren(),p(``),n.start(s(`.game-stage`),{friend:r,grade:i,random:Math.random,say:p,finish:h,memory:c})}function _(e){u=e,s(`.game-leave`).hidden=!u,s(`.game-stage`).hidden=u,s(`.game-close`).hidden=u,f(u?`Willst du aufhören? Dann fängt das Spiel beim nächsten Mal von vorn an.`:d),u&&s(`.game-stay`).focus()}s(`.game-close`).addEventListener(`click`,()=>l.confirmLeave?_(!0):m(!1)),s(`.game-stay`).addEventListener(`click`,()=>_(!1)),s(`.game-go`).addEventListener(`click`,()=>m(!1)),s(`.game-again`).addEventListener(`click`,g),document.body.append(o),g()})}export{t as openShell};