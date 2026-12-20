import{dragonImage as e}from"./canvas-DH1qfmL3.js";function t(t,n,{friend:r,grade:i,seen:a=!0,learned:o}){return new Promise(s=>{let c=document.createElement(`div`);c.className=`game`,c.setAttribute(`role`,`dialog`),c.setAttribute(`aria-modal`,`true`),c.setAttribute(`aria-labelledby`,`game-title`),c.innerHTML=`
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
            </div>`;let l=e=>c.querySelector(e),u={},d=n.options??{},f=!1,p=``,m=e=>{l(`.game-say`).textContent=e},h=e=>{p=e,l(`.game-say`).classList.remove(`game-tip`),f||m(e)},g=a,_=null,v={get active(){return!g},point(e,t){g||(_?.classList.remove(`game-point`),_=e??null,_?.classList.add(`game-point`),t&&(h(t),l(`.game-say`).classList.add(`game-tip`)))},done(){g||(v.point(null),l(`.game-say`).classList.remove(`game-tip`),g=!0,o?.())}};l(`#game-title`).textContent=t.name,l(`.game-dragon`).append(e(r,56,{growth:r.growth}));function y(e){c.remove(),s({won:e})}function b(e,t){S(!1),l(`.game-dragon`).hidden=!1,l(`.game-stage`).replaceChildren(),h(t??(e?`Geschafft! ${r.name} freut sich.`:`Fast! Magst du es nochmal versuchen?`)),l(`.game-end`).hidden=!1,l(`.game-again`).hidden=e,l(`.game-close`).hidden=!0,l(`.game-done`).onclick=()=>y(e),l(`.game-done`).focus()}function x(){l(`.game-end`).hidden=!0,l(`.game-dragon`).hidden=!!d.ownDragon,l(`.game-close`).hidden=!1,l(`.game-stage`).replaceChildren(),h(``),n.start(l(`.game-stage`),{friend:r,grade:i,random:Math.random,say:h,finish:b,memory:u,teach:v})}function S(e){f=e,l(`.game-leave`).hidden=!f,l(`.game-stage`).hidden=f,l(`.game-close`).hidden=f,m(f?`Willst du aufhören? Dann fängt das Spiel beim nächsten Mal von vorn an.`:p),f&&l(`.game-stay`).focus()}l(`.game-close`).addEventListener(`click`,()=>d.confirmLeave?S(!0):y(!1)),l(`.game-stay`).addEventListener(`click`,()=>S(!1)),l(`.game-go`).addEventListener(`click`,()=>y(!1)),l(`.game-again`).addEventListener(`click`,x),document.body.append(c),x()})}export{t as openShell};