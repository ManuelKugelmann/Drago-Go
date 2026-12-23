import{Ct as e}from"./index-44rIBkI7.js";import{n as t}from"./canvas-BkT4acbi.js";var n=900;function r(r,i,{friend:a,grade:o,seen:s=!0,learned:c}){return new Promise(l=>{let u=document.createElement(`div`);u.className=`game`,r.art&&e(u,r.art),u.setAttribute(`role`,`dialog`),u.setAttribute(`aria-modal`,`true`),u.setAttribute(`aria-labelledby`,`game-title`),u.innerHTML=`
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
            </div>`;let d=e=>u.querySelector(e),f={},p=i.options??{},m=!1,h=``,g=e=>{d(`.game-say`).textContent=e},_=e=>{h=e,d(`.game-say`).classList.remove(`game-tip`),m||g(e)},v=s,y=null,b={get active(){return!v},point(e,t){v||(y?.classList.remove(`game-point`),y=e??null,y?.classList.add(`game-point`),t&&(_(t),d(`.game-say`).classList.add(`game-tip`)))},done(){v||(b.point(null),d(`.game-say`).classList.remove(`game-tip`),v=!0,c?.())}};d(`#game-title`).textContent=(r.parts??r.name).replaceAll(`|`,`­`),d(`.game-dragon`).append(t(a,56,{growth:a.growth}));function x(e){u.remove(),l({won:e})}function S(e,t){w(!1),d(`.game-dragon`).hidden=!1,d(`.game-stage`).replaceChildren(),_(t??(e?`Geschafft! ${a.name} freut sich.`:`Fast! Magst du es nochmal versuchen?`));let r=d(`.game-end`);r.hidden=!1,r.inert=!0,setTimeout(()=>{r.inert=!1,d(`.game-done`).focus()},n),d(`.game-again`).hidden=e,d(`.game-close`).hidden=!0,d(`.game-done`).onclick=()=>x(e)}function C(){d(`.game-end`).hidden=!0,d(`.game-dragon`).hidden=!!p.ownDragon,d(`.game-close`).hidden=!1,d(`.game-stage`).replaceChildren(),_(``),i.start(d(`.game-stage`),{friend:a,grade:o,random:Math.random,say:_,finish:S,memory:f,teach:b})}function w(e){m=e,d(`.game-leave`).hidden=!m,d(`.game-stage`).hidden=m,d(`.game-close`).hidden=m,g(m?`Willst du aufhören? Dann fängt das Spiel beim nächsten Mal von vorn an.`:h),m&&d(`.game-stay`).focus()}d(`.game-close`).addEventListener(`click`,()=>p.confirmLeave?w(!0):x(!1)),d(`.game-stay`).addEventListener(`click`,()=>w(!1)),d(`.game-go`).addEventListener(`click`,()=>x(!1)),d(`.game-again`).addEventListener(`click`,C),document.body.append(u),C()})}export{r as openShell};