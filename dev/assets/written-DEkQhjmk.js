import{t as e}from"./pad-DM8xjYEX.js";import{r as t}from"./index-CfT0yP-t.js";import{d as n}from"./maths-BUp6UCkk.js";var r=()=>`
    <div class="encounter-write">
        <button type="button" data-key="−" aria-label="Minus">−</button>
        <div class="encounter-entry" role="group" aria-label="Deine Antwort"></div>
        <button type="button" data-key="," aria-label="Komma">,</button>
    </div>
    <div class="encounter-pad">
        ${[1,2,3,4,5,6,7,8,9].map(e=>`<button type="button" data-key="${e}">${e}</button>`).join(``)}
        <button type="button" data-key="back" class="secondary" aria-label="Löschen">${e}</button>
        <button type="button" data-key="0">0</button>
        <button type="button" data-key="ok" aria-label="Fertig">${t(`tick`,`✓`)}</button>
    </div>`,i=(e,t)=>{for(let n of[`−`,`,`])e.querySelector(`[data-key='${n}']`).hidden=!t?.signs.includes(n)};function a(e,t,{texts:r,at:i},{right:a=!1,onPick:o}={}){e.replaceChildren(...r.flatMap((e,s)=>{let c=document.createElement(r.length>1?`button`:`output`);return c.className=`encounter-number`,c.textContent=n(e)||`\xA0`,r.length>1&&(c.type=`button`,c.classList.toggle(`on`,s===i&&!a),c.setAttribute(`aria-label`,`${s+1}. Zahl: ${e||`leer`}`),c.addEventListener(`click`,()=>o(s))),[t.between[s],c]}),t.between[r.length]),e.classList.toggle(`right`,a)}export{i as n,r,a as t};