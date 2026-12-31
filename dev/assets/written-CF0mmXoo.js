import{t as e}from"./pad-DpC_o11e.js";import{w as t}from"./index-BQ-aNFAL.js";import{ht as n}from"./maths-CHJ9Dp9K.js";var r=()=>`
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
    </div>`,i=(e,t)=>{for(let n of[`−`,`,`])e.querySelector(`[data-key='${n}']`).hidden=!t?.signs.includes(n)},a=(e,t,n)=>Array.from({length:Math.max(t,e.length)},(r,i)=>{let a=document.createElement(`span`),o=i-Math.max(t,e.length)+e.length;return a.className=`encounter-place${!n&&o===-1?` next`:``}`,a.textContent=e[o]??`\xA0`,a});function o(e,t,{texts:r,at:i},{right:o=!1,onPick:s}={}){e.replaceChildren(...r.flatMap((e,c)=>{let l=document.createElement(r.length>1?`button`:`output`);return l.className=`encounter-number`,t.places?l.replaceChildren(...a(e,t.places,o)):l.textContent=n(e,t)||`\xA0`,r.length>1&&(l.type=`button`,l.classList.toggle(`on`,c===i&&!o),l.setAttribute(`aria-label`,`${c+1}. Zahl: ${e||`leer`}`),l.addEventListener(`click`,()=>s(c))),[t.between[c],l]}),t.between[r.length]),e.classList.toggle(`right`,o)}export{i as n,r,o as t};