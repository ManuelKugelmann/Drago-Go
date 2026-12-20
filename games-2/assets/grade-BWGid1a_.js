/* empty css              */import{C as e,E as t,N as n,S as r,b as i,f as a,m as o,p as s,x as c}from"./index-Cs7ppMn1.js";import{r as l,t as u}from"./topics-DfyJ-DRx.js";var d=Array.from({length:13},(e,t)=>t+1);function f(e){return d.includes(e)?e:null}var p=`subjects`;async function m(t){let n=e(await a(p,null),t);return c(n),n}async function h(e){let t=await m(e);return e<3?t:new Promise(e=>{let n=document.createElement(`div`);n.className=`grade-panel`,n.setAttribute(`role`,`dialog`),n.setAttribute(`aria-modal`,`true`),n.setAttribute(`aria-labelledby`,`subjects-title`),n.innerHTML=`
            <h2 id="subjects-title">Was lernst du?</h2>
            <p>Tippe an, welche Sprachen du in der Schule hast.</p>
            <div class="subjects-list">
                <span class="subjects-fixed">Mathe ✓</span>
                <span class="subjects-fixed">Deutsch ✓</span>
                ${r.map(({id:e,name:n})=>`<button type="button" class="subjects-switch" data-subject="${e}" aria-pressed="${t[e]}">${n}</button>`).join(``)}
            </div>
            <button type="button" class="subjects-done">Fertig</button>
        `,n.addEventListener(`click`,async t=>{let r=t.target.closest(`[data-subject]`);if(r){r.setAttribute(`aria-pressed`,String(r.getAttribute(`aria-pressed`)!==`true`));return}if(!t.target.closest(`.subjects-done`))return;let i=Object.fromEntries([...n.querySelectorAll(`[data-subject]`)].map(e=>[e.dataset.subject,e.getAttribute(`aria-pressed`)===`true`]));await s(p,i),c(i),n.remove(),e(i)}),document.body.append(n),n.querySelector(`.subjects-done`).focus()})}var g=[u,`german`,...r.map(({id:e})=>e)],_=e=>g.filter(t=>e?.[t]!==!1);function v(e,t){return{grade:e,had:[],asked:{},next:t+3,gifts:[]}}function y(e,t,n){if(e?.grade!==t)return v(t,n);let r=e=>Array.isArray(e)?e.filter(e=>typeof e==`string`):[];return{grade:t,had:r(e.had),asked:e.asked&&typeof e.asked==`object`?{...e.asked}:{},next:Number.isFinite(e.next)?e.next:n+3,gifts:r(e.gifts)}}function b(e,t,n){let r=e.next-n;if(r>0&&r<=3)return null;let i=t=>!(t in e.asked)||n-e.asked[t]>=14||n<e.asked[t],a=_(t).map(t=>l(t,e.grade).filter(({id:t})=>!e.had.includes(t)&&i(t)).map(e=>({subject:t,...e}))).filter(e=>e.length);if(!a.length)return null;let o=a.filter(t=>!(t[0].id in e.asked)),s=(o.length?o:a).map(e=>e[0]);return s[(Object.keys(e.asked).length+e.had.length)%s.length]}function x(e,t,n,r){let i=r+3;if(!n)return{state:{...e,asked:{...e.asked,[t]:r},next:i},gift:!1};let a=!e.gifts.includes(t),o={...e.asked};return delete o[t],{state:{...e,had:[...new Set([...e.had,t])],asked:o,next:i,gifts:a?[...e.gifts,t]:e.gifts},gift:a}}var S=`topics`,C=864e5,w=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/C);async function T(e){return await s(S,e),i(function(e){return g.flatMap(t=>l(t,e.grade)).map(({id:e})=>e).filter(t=>!e.had.includes(t))}(e)),e}async function E(e,{known:t=!1}={}){let n=await a(S,null);return T(n===null&&t?function(e,t){let n=g.flatMap(t=>l(t,e).map(({id:e})=>e));return{...v(e,t),had:n}}(e,w()):y(n,e,w()))}function D(e,t){let n=document.createElement(`div`);return n.className=`grade-panel topics-panel`,n.setAttribute(`role`,`dialog`),n.setAttribute(`aria-modal`,`true`),n.setAttribute(`aria-labelledby`,e),n.innerHTML=t,document.body.append(n),n}async function O(e,n,{known:r=!1}={}){let i=await E(e,{known:r}),a=function(e,t){return _(t).flatMap(t=>l(t,e).map(e=>({subject:t,...e})))}(e,n);a.length&&await new Promise(e=>{let n=D(`topics-title`,`
            <h2 id="topics-title">Was hattet ihr schon?</h2>
            <p>Tippe an, was ihr in der Schule schon gelernt habt. Nur danach fragen dich die Drachen.</p>
            ${[...new Set(a.map(({subject:e})=>e))].map(e=>`
                <h3>${t[e].name}</h3>
                <div class="topics-list">
                    ${a.filter(t=>t.subject===e).map(({id:e,name:t})=>`<button type="button" class="subjects-switch" data-topic="${e}" aria-pressed="${i.had.includes(e)}">${t[0].toUpperCase()}${t.slice(1)}</button>`).join(``)}
                </div>`).join(``)}
            <div class="topics-foot"><button type="button" class="subjects-done">Fertig</button></div>
        `);n.addEventListener(`click`,async t=>{let r=t.target.closest(`[data-topic]`);if(r){r.setAttribute(`aria-pressed`,String(r.getAttribute(`aria-pressed`)!==`true`));return}if(!t.target.closest(`.subjects-done`)||n.dataset.done)return;n.dataset.done=`yes`;let o=[...n.querySelectorAll(`[data-topic][aria-pressed="true"]`)].map(e=>e.dataset.topic);await T(function(e,t,n){let r=e.had.filter(e=>!t.includes(e));return{...e,had:[...r,...t.filter(e=>n.includes(e))]}}(i,a.map(({id:e})=>e),o)),n.remove(),e()}),n.querySelector(`.subjects-done`).focus({preventScroll:!0})})}async function k(e,r){let i=await E(e,{known:!0}),a=b(i,r,w());a&&await new Promise(s=>{let c=D(`topic-title`,`
            <h2 id="topic-title">Habt ihr in der Schule schon ${a.name} gehabt?</h2>
            <p>${t[a.subject].name}</p>
            <div class="topics-answer">
                <button type="button" data-answer="yes">Ja</button>
                <button type="button" class="secondary" data-answer="no">Noch nicht</button>
            </div>
            <button type="button" class="secondary topics-more">Mehr Themen ansehen</button>
        `);c.addEventListener(`click`,async t=>{if(c.dataset.done)return;let l=t.target.closest(`.topics-more`),u=t.target.closest(`[data-answer]`)?.dataset.answer;if(!l&&!u)return;if(c.dataset.done=`yes`,l)return c.remove(),await O(e,r),s();let d=x(i,a.id,u===`yes`,w());if(await T(d.state),d.gift&&await o(`food`,3,e=>n(e,1)),u!==`yes`)return c.remove(),s();c.innerHTML=`
                <h2 id="topic-title">Super!</h2>
                <p>Ab jetzt fragen dich die Drachen auch danach.${d.gift?` Dafür bekommst du eine Beere. 🫐`:``}</p>
                <button type="button" class="subjects-done">Weiter</button>
            `,c.querySelector(`button`).addEventListener(`click`,()=>{c.remove(),s()}),c.querySelector(`button`).focus()}),c.querySelector(`[data-answer]`).focus()})}var A=`grade`;function j(){return new Promise(e=>{let t=document.createElement(`div`);t.className=`grade-panel`,t.setAttribute(`role`,`dialog`),t.setAttribute(`aria-modal`,`true`),t.setAttribute(`aria-labelledby`,`grade-title`),t.innerHTML=`
            <h2 id="grade-title">In welche Klasse gehst du?</h2>
            <p>Dann bekommst du Aufgaben, die zu dir passen.</p>
            <div class="grade-grid">
                ${d.map(e=>`<button type="button" data-grade="${e}" aria-label="${e}. Klasse">${e}.</button>`).join(``)}
            </div>
        `,t.addEventListener(`click`,async n=>{let r=n.target.closest(`[data-grade]`);if(!r||t.dataset.chosen)return;t.dataset.chosen=`yes`;let i=Number(r.dataset.grade),o=f(await a(A,null));await s(A,i),t.remove(),await O(i,await h(i),{known:o===i}),e(i)}),document.body.append(t),t.querySelector(`button`).focus()})}async function M(){let e=f(await a(A,null));return e===null?j():(await k(e,await m(e)),e)}export{j as askGrade,M as ensureGrade};