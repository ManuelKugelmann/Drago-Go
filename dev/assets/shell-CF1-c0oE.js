import{Ct as e}from"./index-CtuIblW5.js";import{n as t}from"./canvas-B1YWft6j.js";import{t as n}from"./zoom-3x70_tN9.js";var r=900;function i(i,a,{friend:o,grade:s,seen:c=!0,learned:l}){return new Promise(u=>{let d=document.createElement(`div`);d.className=`game`,i.art&&e(d,i.art),d.setAttribute(`role`,`dialog`),d.setAttribute(`aria-modal`,`true`),d.setAttribute(`aria-labelledby`,`game-title`),d.innerHTML=`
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
            </div>`;let f=e=>d.querySelector(e),p={},m=a.options??{},h=m.grows?n(d):()=>{},g=!1,_=``,v=e=>{f(`.game-say`).textContent=e},y=e=>{_=e,f(`.game-say`).classList.remove(`game-tip`),g||v(e)},b=c,x=null,S={get active(){return!b},point(e,t){b||(x?.classList.remove(`game-point`),x=e??null,x?.classList.add(`game-point`),t&&(y(t),f(`.game-say`).classList.add(`game-tip`)))},done(){b||(S.point(null),f(`.game-say`).classList.remove(`game-tip`),b=!0,l?.())}};f(`#game-title`).textContent=(i.parts??i.name).replaceAll(`|`,`­`),f(`.game-dragon`).append(t(o,56,{growth:o.growth}));function C(e){h(),d.remove(),u({won:e})}function w(e,t){E(!1),f(`.game-dragon`).hidden=!1,f(`.game-stage`).replaceChildren(),y(t??(e?`Geschafft! ${o.name} freut sich.`:`Fast! Magst du es nochmal versuchen?`));let n=f(`.game-end`);n.hidden=!1,n.inert=!0,setTimeout(()=>{n.inert=!1,f(`.game-done`).focus()},r),f(`.game-again`).hidden=e,f(`.game-close`).hidden=!0,f(`.game-done`).onclick=()=>C(e)}function T(){f(`.game-end`).hidden=!0,f(`.game-dragon`).hidden=!!m.ownDragon,f(`.game-close`).hidden=!1,f(`.game-stage`).replaceChildren(),y(``),a.start(f(`.game-stage`),{friend:o,grade:s,random:Math.random,say:y,finish:w,memory:p,teach:S})}function E(e){g=e,f(`.game-leave`).hidden=!g,f(`.game-stage`).hidden=g,f(`.game-close`).hidden=g,v(g?`Willst du aufhören? Dann fängt das Spiel beim nächsten Mal von vorn an.`:_),g&&f(`.game-stay`).focus()}f(`.game-close`).addEventListener(`click`,()=>m.confirmLeave?E(!0):C(!1)),f(`.game-stay`).addEventListener(`click`,()=>E(!1)),f(`.game-go`).addEventListener(`click`,()=>C(!1)),f(`.game-again`).addEventListener(`click`,T),document.body.append(d),T()})}export{i as openShell};