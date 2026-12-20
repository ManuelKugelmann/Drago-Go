import{h as e,m as t}from"./index-7MKrDt9U.js";var n=Array.from({length:13},(e,t)=>t+1),r=`grade`;function i(){return new Promise(t=>{let i=document.createElement(`div`);i.className=`grade-panel`,i.setAttribute(`role`,`dialog`),i.setAttribute(`aria-modal`,`true`),i.setAttribute(`aria-labelledby`,`grade-title`),i.innerHTML=`
            <h2 id="grade-title">In welche Klasse gehst du?</h2>
            <p>Dann bekommst du Aufgaben, die zu dir passen.</p>
            <div class="grade-grid">
                ${n.map(e=>`<button type="button" data-grade="${e}" aria-label="${e}. Klasse">${e}.</button>`).join(``)}
            </div>
        `,i.addEventListener(`click`,async n=>{let a=n.target.closest(`[data-grade]`);if(!a)return;let o=Number(a.dataset.grade);await e(r,o),i.remove(),t(o)}),document.body.append(i),i.querySelector(`button`).focus()})}async function a(){var e=await t(r,null);return(n.includes(e)?e:null)??i()}export{i as askGrade,a as ensureGrade};