import{kt as e}from"./index-BVi7BsZm.js";import{a as t,n}from"./canvas-bAzAwxzV.js";import{t as r}from"./zoom-3x70_tN9.js";var i=900;function a(a,o,{friend:s,grade:c,seen:l=!0,learned:u}){return new Promise(d=>{let f=document.createElement(`div`);f.className=`game`,a.art&&e(f,a.art),f.setAttribute(`role`,`dialog`),f.setAttribute(`aria-modal`,`true`),f.setAttribute(`aria-labelledby`,`game-title`),f.innerHTML=`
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
            <div class="game-cheer" aria-hidden="true" hidden></div>
            <div class="game-end" hidden>
                <button type="button" class="game-again secondary">Nochmal</button>
                <button type="button" class="game-done">Fertig</button>
            </div>`;let p=e=>f.querySelector(e),m={},h=o.options??{},g=h.grows?r(f):()=>{},_=!1,v=``,y=e=>{p(`.game-say`).textContent=e},b=e=>{v=e,p(`.game-say`).classList.remove(`game-tip`),_||y(e)},x=l,S=null,C={get active(){return!x},point(e,t){x||(S?.classList.remove(`game-point`),S=e??null,S?.classList.add(`game-point`),t&&(b(t),p(`.game-say`).classList.add(`game-tip`)))},done(){x||(C.point(null),p(`.game-say`).classList.remove(`game-tip`),x=!0,u?.())}};p(`#game-title`).textContent=(a.parts??a.name).replaceAll(`|`,`­`),p(`.game-dragon`).append(n(s,56,{growth:s.growth}));let w=null;function T(){w?.destroy(),w=null,p(`.game-cheer`).replaceChildren()}function E(e){g(),T(),f.remove(),d({won:e})}function D(e,n){k(!1),T(),p(`.game-dragon`).hidden=!0,p(`.game-stage`).replaceChildren(),p(`.game-cheer`).hidden=!1,function(e){w=t(p(`.game-cheer`),s,{mood:e?`happy`:`curious`,growth:s.growth}),w.action(e?`happy`:`wave`)}(e),b(n??(e?`Geschafft! ${s.name} freut sich.`:`Fast! Magst du es nochmal versuchen?`));let r=p(`.game-end`);r.hidden=!1,r.inert=!0,setTimeout(()=>{r.inert=!1,p(`.game-done`).focus()},i),p(`.game-again`).hidden=e,p(`.game-close`).hidden=!0,p(`.game-done`).onclick=()=>E(e)}function O(){p(`.game-end`).hidden=!0,p(`.game-cheer`).hidden=!0,T(),p(`.game-dragon`).hidden=!!h.ownDragon,p(`.game-close`).hidden=!1,p(`.game-stage`).replaceChildren(),b(``),o.start(p(`.game-stage`),{friend:s,grade:c,random:Math.random,say:b,finish:D,memory:m,teach:C})}function k(e){_=e,p(`.game-leave`).hidden=!_,p(`.game-stage`).hidden=_,p(`.game-close`).hidden=_,y(_?`Willst du aufhören? Dann fängt das Spiel beim nächsten Mal von vorn an.`:v),_&&p(`.game-stay`).focus()}p(`.game-close`).addEventListener(`click`,()=>h.confirmLeave?k(!0):E(!1)),p(`.game-stay`).addEventListener(`click`,()=>k(!1)),p(`.game-go`).addEventListener(`click`,()=>E(!1)),p(`.game-again`).addEventListener(`click`,O),document.body.append(f),O()})}export{a as openShell};