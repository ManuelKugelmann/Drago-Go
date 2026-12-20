import{C as e,S as t,_ as n,g as r,w as i}from"./index-BImd9-Vn.js";var a=Array.from({length:13},(e,t)=>t+1),o=`subjects`;async function s(e){let n=i(await r(o,null),e);return t(n),n}async function c(r){let i=await s(r);return r<3?i:new Promise(r=>{let a=document.createElement(`div`);a.className=`grade-panel`,a.setAttribute(`role`,`dialog`),a.setAttribute(`aria-modal`,`true`),a.setAttribute(`aria-labelledby`,`subjects-title`),a.innerHTML=`
            <h2 id="subjects-title">Was lernst du?</h2>
            <p>Tippe an, welche Sprachen du in der Schule hast.</p>
            <div class="subjects-list">
                <span class="subjects-fixed">Mathe ✓</span>
                <span class="subjects-fixed">Deutsch ✓</span>
                ${e.map(({id:e,name:t})=>`<button type="button" class="subjects-switch" data-subject="${e}" aria-pressed="${i[e]}">${t}</button>`).join(``)}
            </div>
            <button type="button" class="subjects-done">Fertig</button>
        `,a.addEventListener(`click`,async e=>{let i=e.target.closest(`[data-subject]`);if(i){i.setAttribute(`aria-pressed`,String(i.getAttribute(`aria-pressed`)!==`true`));return}if(!e.target.closest(`.subjects-done`))return;let s=Object.fromEntries([...a.querySelectorAll(`[data-subject]`)].map(e=>[e.dataset.subject,e.getAttribute(`aria-pressed`)===`true`]));await n(o,s),t(s),a.remove(),r(s)}),document.body.append(a),a.querySelector(`.subjects-done`).focus()})}var l=`grade`;function u(){return new Promise(e=>{let t=document.createElement(`div`);t.className=`grade-panel`,t.setAttribute(`role`,`dialog`),t.setAttribute(`aria-modal`,`true`),t.setAttribute(`aria-labelledby`,`grade-title`),t.innerHTML=`
            <h2 id="grade-title">In welche Klasse gehst du?</h2>
            <p>Dann bekommst du Aufgaben, die zu dir passen.</p>
            <div class="grade-grid">
                ${a.map(e=>`<button type="button" data-grade="${e}" aria-label="${e}. Klasse">${e}.</button>`).join(``)}
            </div>
        `,t.addEventListener(`click`,async r=>{let i=r.target.closest(`[data-grade]`);if(!i||t.dataset.chosen)return;t.dataset.chosen=`yes`;let a=Number(i.dataset.grade);await n(l,a),t.remove(),await c(a),e(a)}),document.body.append(t),t.querySelector(`button`).focus()})}async function d(){var e=await r(l,null);let t=a.includes(e)?e:null;return t===null?u():(await s(t),t)}export{u as askGrade,d as ensureGrade};