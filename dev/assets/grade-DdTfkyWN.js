/* empty css              */import{C as e,E as t,P as n,T as r,h as i,k as a,m as o,p as s,t as c,w as l}from"./index-44rIBkI7.js";import{r as u,t as d}from"./topics-hXO1qwpZ.js";var f=Array.from({length:13},(e,t)=>t+1);function p(e){return f.includes(e)?e:null}var m=`subjects`;async function h(e){let n=t(await s(m,null),e);return l(n),n}async function g(e){let t=await h(e);return e<3?t:new Promise(e=>{let n=document.createElement(`div`);n.className=`grade-panel`,n.setAttribute(`role`,`dialog`),n.setAttribute(`aria-modal`,`true`),n.setAttribute(`aria-labelledby`,`subjects-title`),n.innerHTML=`
            <h2 id="subjects-title">Was lernst du?</h2>
            <p>Tippe an, welche Sprachen du in der Schule hast.</p>
            <div class="subjects-list">
                <span class="subjects-fixed">Mathe ${c(`tick`,`✓`)}</span>
                <span class="subjects-fixed">Deutsch ${c(`tick`,`✓`)}</span>
                ${r.map(({id:e,name:n})=>`<button type="button" class="subjects-switch" data-subject="${e}" aria-pressed="${t[e]}">${n}</button>`).join(``)}
            </div>
            <button type="button" class="subjects-done">Fertig</button>
        `,n.addEventListener(`click`,async t=>{let r=t.target.closest(`[data-subject]`);if(r){r.setAttribute(`aria-pressed`,String(r.getAttribute(`aria-pressed`)!==`true`));return}if(!t.target.closest(`.subjects-done`))return;let i=Object.fromEntries([...n.querySelectorAll(`[data-subject]`)].map(e=>[e.dataset.subject,e.getAttribute(`aria-pressed`)===`true`]));await o(m,i),l(i),n.remove(),e(i)}),document.body.append(n),n.querySelector(`.subjects-done`).focus()})}var _=[d,`german`,...r.map(({id:e})=>e)],v=e=>_.filter(t=>e?.[t]!==!1);function y(e,t){return{grade:e,had:[],asked:{},next:t+3,gifts:[]}}function b(e,t,n){if(e?.grade!==t)return y(t,n);let r=e=>Array.isArray(e)?e.filter(e=>typeof e==`string`):[];return{grade:t,had:r(e.had),asked:e.asked&&typeof e.asked==`object`?{...e.asked}:{},next:Number.isFinite(e.next)?e.next:n+3,gifts:r(e.gifts)}}function x(e,t,n){let r=e.next-n;if(r>0&&r<=3)return null;let i=t=>!(t in e.asked)||n-e.asked[t]>=14||n<e.asked[t],a=v(t).map(t=>u(t,e.grade).filter(({id:t})=>!e.had.includes(t)&&i(t)).map(e=>({subject:t,...e}))).filter(e=>e.length);if(!a.length)return null;let o=a.filter(t=>!(t[0].id in e.asked)),s=(o.length?o:a).map(e=>e[0]);return s[(Object.keys(e.asked).length+e.had.length)%s.length]}function S(e,t,n,r){let i=r+3;if(!n)return{state:{...e,asked:{...e.asked,[t]:r},next:i},gift:!1};let a=!e.gifts.includes(t),o={...e.asked};return delete o[t],{state:{...e,had:[...new Set([...e.had,t])],asked:o,next:i,gifts:a?[...e.gifts,t]:e.gifts},gift:a}}var C=`topics`,w=864e5,T=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/w);async function E(t){return await o(C,t),e(function(e){return _.flatMap(t=>u(t,e.grade)).map(({id:e})=>e).filter(t=>!e.had.includes(t))}(t)),t}async function D(e,{known:t=!1}={}){let n=await s(C,null);return E(n===null&&t?function(e,t){let n=_.flatMap(t=>u(t,e).map(({id:e})=>e));return{...y(e,t),had:n}}(e,T()):b(n,e,T()))}function O(e,t){let n=document.createElement(`div`);return n.className=`grade-panel topics-panel`,n.setAttribute(`role`,`dialog`),n.setAttribute(`aria-modal`,`true`),n.setAttribute(`aria-labelledby`,e),n.innerHTML=t,document.body.append(n),n}async function k(e,t,{known:n=!1}={}){let r=await D(e,{known:n}),i=function(e,t){return v(t).flatMap(t=>u(t,e).map(e=>({subject:t,...e})))}(e,t);i.length&&await new Promise(e=>{let t=O(`topics-title`,`
            <h2 id="topics-title">Was hattet ihr schon?</h2>
            <p>Tippe an, was ihr in der Schule schon gelernt habt. Nur danach fragen dich die Drachen.</p>
            ${[...new Set(i.map(({subject:e})=>e))].map(e=>`
                <h3>${a[e].name}</h3>
                <div class="topics-list">
                    ${i.filter(t=>t.subject===e).map(({id:e,name:t})=>`<button type="button" class="subjects-switch" data-topic="${e}" aria-pressed="${r.had.includes(e)}">${t[0].toUpperCase()}${t.slice(1)}</button>`).join(``)}
                </div>`).join(``)}
            <div class="topics-foot"><button type="button" class="subjects-done">Fertig</button></div>
        `);t.addEventListener(`click`,async n=>{let a=n.target.closest(`[data-topic]`);if(a){a.setAttribute(`aria-pressed`,String(a.getAttribute(`aria-pressed`)!==`true`));return}if(!n.target.closest(`.subjects-done`)||t.dataset.done)return;t.dataset.done=`yes`;let o=[...t.querySelectorAll(`[data-topic][aria-pressed="true"]`)].map(e=>e.dataset.topic);await E(function(e,t,n){let r=e.had.filter(e=>!t.includes(e));return{...e,had:[...r,...t.filter(e=>n.includes(e))]}}(r,i.map(({id:e})=>e),o)),t.remove(),e()}),t.querySelector(`.subjects-done`).focus({preventScroll:!0})})}async function A(e,t){let r=await D(e,{known:!0}),o=x(r,t,T());o&&await new Promise(s=>{let l=O(`topic-title`,`
            <h2 id="topic-title">Habt ihr in der Schule schon ${o.name} gehabt?</h2>
            <p>${a[o.subject].name}</p>
            <div class="topics-answer">
                <button type="button" data-answer="yes">Ja</button>
                <button type="button" class="secondary" data-answer="no">Noch nicht</button>
            </div>
            <button type="button" class="secondary topics-more">Mehr Themen ansehen</button>
        `);l.addEventListener(`click`,async a=>{if(l.dataset.done)return;let u=a.target.closest(`.topics-more`),d=a.target.closest(`[data-answer]`)?.dataset.answer;if(!u&&!d)return;if(l.dataset.done=`yes`,u)return l.remove(),await k(e,t),s();let f=S(r,o.id,d===`yes`,T());if(await E(f.state),f.gift&&await i(`food`,3,e=>n(e,1)),d!==`yes`)return l.remove(),s();l.innerHTML=`
                <h2 id="topic-title">Super!</h2>
                <p>Ab jetzt fragen dich die Drachen auch danach.${f.gift?` Dafür bekommst du eine Beere. ${c(`berry`,`🫐`)}`:``}</p>
                <button type="button" class="subjects-done">Weiter</button>
            `,l.querySelector(`button`).addEventListener(`click`,()=>{l.remove(),s()}),l.querySelector(`button`).focus()}),l.querySelector(`[data-answer]`).focus()})}var j=`grade`;function M(){return new Promise(e=>{let t=document.createElement(`div`);t.className=`grade-panel`,t.setAttribute(`role`,`dialog`),t.setAttribute(`aria-modal`,`true`),t.setAttribute(`aria-labelledby`,`grade-title`),t.innerHTML=`
            <h2 id="grade-title">In welche Klasse gehst du?</h2>
            <p>Dann bekommst du Aufgaben, die zu dir passen.</p>
            <div class="grade-grid">
                ${f.map(e=>`<button type="button" data-grade="${e}" aria-label="${e}. Klasse">${e}.</button>`).join(``)}
            </div>
        `,t.addEventListener(`click`,async n=>{let r=n.target.closest(`[data-grade]`);if(!r||t.dataset.chosen)return;t.dataset.chosen=`yes`;let i=Number(r.dataset.grade),a=p(await s(j,null));await o(j,i),t.remove(),await k(i,await g(i),{known:a===i}),e(i)}),document.body.append(t),t.querySelector(`button`).focus()})}async function N(){let e=p(await s(j,null));return e===null?M():(await A(e,await h(e)),e)}export{M as askGrade,N as ensureGrade};