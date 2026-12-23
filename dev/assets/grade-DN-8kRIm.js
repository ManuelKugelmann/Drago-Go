import{askName as e}from"./playersPanel-vDglJoTh.js";import{C as t,E as n,P as r,T as i,_t as a,ct as o,h as s,k as c,m as l,p as u,t as d,w as f}from"./index-BM-MvUA-.js";import{r as p,t as m}from"./topics-BnLCpkPf.js";var h=Array.from({length:13},(e,t)=>t+1);function g(e){return h.includes(e)?e:null}var _=`subjects`;async function v(e){let t=n(await u(_,null),e);return f(t),t}async function y(e){let t=await v(e);return e<3?t:new Promise(e=>{let n=document.createElement(`div`);n.className=`grade-panel`,n.setAttribute(`role`,`dialog`),n.setAttribute(`aria-modal`,`true`),n.setAttribute(`aria-labelledby`,`subjects-title`),n.innerHTML=`
            <h2 id="subjects-title">Was lernst du?</h2>
            <p>Tippe an, welche Sprachen du in der Schule hast.</p>
            <div class="subjects-list">
                <span class="subjects-fixed">Mathe ${d(`tick`,`✓`)}</span>
                <span class="subjects-fixed">Deutsch ${d(`tick`,`✓`)}</span>
                ${i.map(({id:e,name:n})=>`<button type="button" class="subjects-switch" data-subject="${e}" aria-pressed="${t[e]}">${n}</button>`).join(``)}
            </div>
            <button type="button" class="subjects-done">Fertig</button>
        `,n.addEventListener(`click`,async t=>{let r=t.target.closest(`[data-subject]`);if(r){r.setAttribute(`aria-pressed`,String(r.getAttribute(`aria-pressed`)!==`true`));return}if(!t.target.closest(`.subjects-done`))return;let i=Object.fromEntries([...n.querySelectorAll(`[data-subject]`)].map(e=>[e.dataset.subject,e.getAttribute(`aria-pressed`)===`true`]));await l(_,i),f(i),n.remove(),e(i)}),document.body.append(n),n.querySelector(`.subjects-done`).focus()})}var b=[m,`german`,...i.map(({id:e})=>e)],x=e=>b.filter(t=>e?.[t]!==!1);function S(e,t){return{grade:e,had:[],asked:{},next:t+3,gifts:[]}}function C(e,t,n){if(e?.grade!==t)return S(t,n);let r=e=>Array.isArray(e)?e.filter(e=>typeof e==`string`):[];return{grade:t,had:r(e.had),asked:e.asked&&typeof e.asked==`object`?{...e.asked}:{},next:Number.isFinite(e.next)?e.next:n+3,gifts:r(e.gifts)}}function w(e,t,n){let r=e.next-n;if(r>0&&r<=3)return null;let i=t=>!(t in e.asked)||n-e.asked[t]>=14||n<e.asked[t],a=x(t).map(t=>p(t,e.grade).filter(({id:t})=>!e.had.includes(t)&&i(t)).map(e=>({subject:t,...e}))).filter(e=>e.length);if(!a.length)return null;let o=a.filter(t=>!(t[0].id in e.asked)),s=(o.length?o:a).map(e=>e[0]);return s[(Object.keys(e.asked).length+e.had.length)%s.length]}function T(e,t,n,r){let i=r+3;if(!n)return{state:{...e,asked:{...e.asked,[t]:r},next:i},gift:!1};let a=!e.gifts.includes(t),o={...e.asked};return delete o[t],{state:{...e,had:[...new Set([...e.had,t])],asked:o,next:i,gifts:a?[...e.gifts,t]:e.gifts},gift:a}}var E=`topics`,D=864e5,O=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/D);async function k(e){return await l(E,e),t(function(e){return b.flatMap(t=>p(t,e.grade)).map(({id:e})=>e).filter(t=>!e.had.includes(t))}(e)),e}async function A(e,{known:t=!1}={}){let n=await u(E,null);return k(n===null&&t?function(e,t){let n=b.flatMap(t=>p(t,e).map(({id:e})=>e));return{...S(e,t),had:n}}(e,O()):C(n,e,O()))}function j(e,t){let n=document.createElement(`div`);return n.className=`grade-panel topics-panel`,n.setAttribute(`role`,`dialog`),n.setAttribute(`aria-modal`,`true`),n.setAttribute(`aria-labelledby`,e),n.innerHTML=t,document.body.append(n),n}async function M(e,t,{known:n=!1}={}){let r=await A(e,{known:n}),i=function(e,t){return x(t).flatMap(t=>p(t,e).map(e=>({subject:t,...e})))}(e,t);i.length&&await new Promise(e=>{let t=j(`topics-title`,`
            <h2 id="topics-title">Was hattet ihr schon?</h2>
            <p>Tippe an, was ihr in der Schule schon gelernt habt. Nur danach fragen dich die Drachen.</p>
            ${[...new Set(i.map(({subject:e})=>e))].map(e=>`
                <h3>${c[e].name}</h3>
                <div class="topics-list">
                    ${i.filter(t=>t.subject===e).map(({id:e,name:t})=>`<button type="button" class="subjects-switch" data-topic="${e}" aria-pressed="${r.had.includes(e)}">${t[0].toUpperCase()}${t.slice(1)}</button>`).join(``)}
                </div>`).join(``)}
            <div class="topics-foot"><button type="button" class="subjects-done">Fertig</button></div>
        `);t.addEventListener(`click`,async n=>{let a=n.target.closest(`[data-topic]`);if(a){a.setAttribute(`aria-pressed`,String(a.getAttribute(`aria-pressed`)!==`true`));return}if(!n.target.closest(`.subjects-done`)||t.dataset.done)return;t.dataset.done=`yes`;let o=[...t.querySelectorAll(`[data-topic][aria-pressed="true"]`)].map(e=>e.dataset.topic);await k(function(e,t,n){let r=e.had.filter(e=>!t.includes(e));return{...e,had:[...r,...t.filter(e=>n.includes(e))]}}(r,i.map(({id:e})=>e),o)),t.remove(),e()}),t.querySelector(`.subjects-done`).focus({preventScroll:!0})})}async function N(e,t){let n=await A(e,{known:!0}),i=w(n,t,O());i&&await new Promise(a=>{let o=j(`topic-title`,`
            <h2 id="topic-title">Habt ihr in der Schule schon ${i.name} gehabt?</h2>
            <p>${c[i.subject].name}</p>
            <div class="topics-answer">
                <button type="button" data-answer="yes">Ja</button>
                <button type="button" class="secondary" data-answer="no">Noch nicht</button>
            </div>
            <button type="button" class="secondary topics-more">Mehr Themen ansehen</button>
        `);o.addEventListener(`click`,async c=>{if(o.dataset.done)return;let l=c.target.closest(`.topics-more`),u=c.target.closest(`[data-answer]`)?.dataset.answer;if(!l&&!u)return;if(o.dataset.done=`yes`,l)return o.remove(),await M(e,t),a();let f=T(n,i.id,u===`yes`,O());if(await k(f.state),f.gift&&await s(`food`,3,e=>r(e,1)),u!==`yes`)return o.remove(),a();o.innerHTML=`
                <h2 id="topic-title">Super!</h2>
                <p>Ab jetzt fragen dich die Drachen auch danach.${f.gift?` Dafür bekommst du eine Beere. ${d(`berry`,`🫐`)}`:``}</p>
                <button type="button" class="subjects-done">Weiter</button>
            `,o.querySelector(`button`).addEventListener(`click`,()=>{o.remove(),a()}),o.querySelector(`button`).focus()}),o.querySelector(`[data-answer]`).focus()})}var P=`grade`;function F(){return new Promise(e=>{let t=document.createElement(`div`);t.className=`grade-panel`,t.setAttribute(`role`,`dialog`),t.setAttribute(`aria-modal`,`true`),t.setAttribute(`aria-labelledby`,`grade-title`),t.innerHTML=`
            <h2 id="grade-title">In welche Klasse gehst du?</h2>
            <p>Dann bekommst du Aufgaben, die zu dir passen.</p>
            <div class="grade-grid">
                ${h.map(e=>`<button type="button" data-grade="${e}" aria-label="${e}. Klasse">${e}.</button>`).join(``)}
            </div>
        `,t.addEventListener(`click`,async n=>{let r=n.target.closest(`[data-grade]`);if(!r||t.dataset.chosen)return;t.dataset.chosen=`yes`;let i=Number(r.dataset.grade),a=g(await u(P,null));await l(P,i),t.remove(),await M(i,await y(i),{known:a===i}),e(i)}),document.body.append(t),t.querySelector(`button`).focus()})}async function I(){let t=g(await u(P,null));return t===null?(a(o())||await e(),F()):(await N(t,await v(t)),t)}export{F as askGrade,I as ensureGrade};