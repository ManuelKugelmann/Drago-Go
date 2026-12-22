import{n as e,r as t,t as n}from"./rolldown-runtime-BLXQ4ufn.js";import{A as r,D as i,F as a,J as o,N as s,O as c,P as l,S as u,U as d,Y as f,_ as p,a as m,b as h,c as g,ct as _,d as v,f as y,h as b,it as x,j as S,k as C,l as w,lt as T,m as E,n as D,o as O,ot as k,p as A,q as j,r as M,rt as N,s as P,st as F,t as ee,u as te,v as ne,x as re}from"./index-DeNpfUCd.js";import{a as ie,i as ae,n as I,r as L}from"./canvas-BlBeW0rS.js";import{n as oe,openAdventure as se,r as ce,t as le}from"./adventure-B0L0M1w-.js";import{n as ue,r as de,t as fe}from"./tasks-DADQVj8N.js";import{r as pe,t as me}from"./pause-B76oKXAx.js";import{earn as R,grow as he,growthOf as ge,leftToday as _e}from"./growth-DP85KT4I.js";import{a as ve,o as ye}from"./figure-CdW6czAo.js";import{n as z}from"./chance-FmPGIjge.js";import{needLine as be,needing as xe}from"./needs--1UkwUne.js";import{t as Se}from"./palette-B2AptCgA.js";var B=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64" width="72" height="64" aria-hidden="true">
<ellipse cx="36" cy="58" rx="30" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M6 56c-2-22 6-44 30-46 24 2 32 24 30 46z" fill="#9a8f84" stroke="#5b5148" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M14 52c0-16 6-32 22-34 5 1 9 4 12 8-10-2-22 6-26 26z" fill="#b9aea2" opacity=".8"/>
<path d="M24 56c-1-16 3-26 12-26s13 10 12 26z" fill="#2c2433" stroke="#5b5148" stroke-width="2"/>
<circle class="glow" cx="36" cy="46" r="7" fill="#ffb347" opacity=".85"/>
<path d="M30 12c2-5 6-8 6-8s4 3 6 8" fill="none" stroke="#6fa85a" stroke-width="3" stroke-linecap="round"/>
<circle cx="52" cy="22" r="3" fill="#6fa85a"/><circle cx="18" cy="30" r="2.5" fill="#6fa85a"/>
</svg>`,Ce=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64" width="72" height="64" aria-hidden="true">
<ellipse cx="36" cy="58" rx="26" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M16 58V22M56 58V22" stroke="#6b4522" stroke-width="5" stroke-linecap="round"/>
<path d="M8 20l28-12 28 12z" fill="#c4623f" stroke="#6b4522" stroke-width="2.5" stroke-linejoin="round"/>
<rect x="12" y="20" width="48" height="28" rx="3" fill="#d9b26f" stroke="#6b4522" stroke-width="2.5"/>
<rect x="17" y="25" width="12" height="15" fill="#fff5d9" stroke="#a98f5c"/><rect x="32" y="24" width="11" height="13" fill="#fff5d9" stroke="#a98f5c"/><rect x="46" y="26" width="10" height="15" fill="#fff5d9" stroke="#a98f5c"/>
<g class="glow"><path d="M36 2l1.8 4.6L42.5 8l-4.7 1.4L36 14l-1.800-4.6L29.500 8l4.700-1.400z" fill="#ffd84d" stroke="#e0a82e"/></g>
</svg>`,V=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64" width="72" height="64" aria-hidden="true">
<ellipse cx="36" cy="58" rx="30" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M4 58c2-10 6-30 14-38 6-8 14-12 20-12s14 6 20 14c6 8 8 26 10 36z" fill="#7d7468" stroke="#4b423a" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M20 58c0-18 6-30 16-30s16 12 16 30z" fill="#1d1826" stroke="#4b423a" stroke-width="2"/>
<path d="M26 58l4-9h12l4 9z" fill="#6b5d52"/><path d="M30 49l2-6h8l2 6z" fill="#857668"/>
<g class="glow"><circle cx="36" cy="38" r="4" fill="#8fe6ff"/><circle cx="29" cy="44" r="2" fill="#c9b8ff"/><circle cx="44" cy="45" r="2.4" fill="#8fe6ff"/></g>
</svg>`,H=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64" width="72" height="64" aria-hidden="true">
<ellipse cx="36" cy="58" rx="28" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M12 58V26c0-14 10-22 24-22s24 8 24 22v32h-7V27c0-10-7-15-17-15s-17 5-17 15v31z" fill="#a8743f" stroke="#6b4522" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M22 58V34h28v24z" fill="#d9b26f" stroke="#6b4522" stroke-width="2"/>
<path d="M29 34v24M36 34v24M43 34v24" stroke="#6b4522" stroke-width="2"/>
<g class="glow"><circle cx="16" cy="14" r="5" fill="#ff8fb0"/><circle cx="56" cy="14" r="5" fill="#ffd84d"/><circle cx="36" cy="6" r="5" fill="#fff"/></g>
<path d="M10 22c4-6 10-8 14-6M62 22c-4-6-10-8-14-6" fill="none" stroke="#5f9f48" stroke-width="3" stroke-linecap="round"/>
</svg>`,we=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" width="30" height="30" aria-hidden="true">
<path d="M15 2c7 0 12 4 12 10s-5 10-12 10c-1 0-2 0-3-.3L6 26l1-5.500C4.500 18.500 3 15.500 3 12 3 6 8 2 15 2z" fill="#fffaf0" stroke="#6b4522" stroke-width="1.8" stroke-linejoin="round"/>
<circle cx="12" cy="12.500" r="3.600" fill="#e8425a" stroke="#a3233b" stroke-width="1"/><circle cx="18.500" cy="11" r="3.300" fill="#e8425a" stroke="#a3233b" stroke-width="1"/>
<path d="M15 6.500c1-1.500 2.500-2 4-1.500" fill="none" stroke="#3f8f4f" stroke-width="1.600" stroke-linecap="round"/>
</svg>`,Te={"star-lantern":{label:`Sternenlaterne`,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 30" width="24" height="30" aria-hidden="true">
<path d="M12 1v5" stroke="#6b4522" stroke-width="2" stroke-linecap="round"/>
<circle class="glow" cx="12" cy="17" r="11" fill="#ffe680" opacity=".45"/>
<path d="M6 8h12l2 4v10l-2 4H6l-2-4V12z" fill="#fff3b0" stroke="#6b4522" stroke-width="1.8" stroke-linejoin="round"/>
<path d="M12 11l1.700 3.600 3.900.500-2.900 2.700.800 3.900-3.500-2-3.500 2 .800-3.900-2.900-2.700 3.900-.500z" fill="#ffc83d" stroke="#c98a12" stroke-width="1" stroke-linejoin="round"/>
</svg>`}};function Ee(e,t){let n=!1,r=document.createElement(`div`);r.className=`camp-bar`;let i=[{kind:`home`,svg:B,icon:`home`,label:`Meine Drachen`},{kind:`garden`,svg:H,icon:`garden`,label:`Drachengarten`},{kind:`quests`,svg:Ce,icon:`goals`,label:`Ziele für heute`},{kind:`cave`,svg:V,icon:`adventure`,label:`Abenteuerhöhle`,hidden:!0}].map(e=>{let i=document.createElement(`button`);return i.type=`button`,i.className=`camp-marker camp-${e.kind}`,i.setAttribute(`aria-label`,e.label),i.innerHTML=`<span class="camp-icon"><img src="/Drago-Go/dev/art/icons/${e.icon}.svg" alt="" width="34" height="34"></span><span class="camp-sign"></span>`,i.querySelector(`img`).addEventListener(`error`,()=>{let t=i.querySelector(`.camp-icon`);t.className=`camp-drawn`,t.innerHTML=e.svg},{once:!0}),i.hidden=!!e.hidden,i.addEventListener(`click`,async()=>{if(!n){n=!0;try{await t[e.kind]()}finally{n=!1}}}),r.append(i),{...e,element:i}});return e.append(r),{show(e){let t=i.find(t=>t.kind===e);t&&(t.element.hidden=!1)},keepsake(e){let t=i.find(e=>e.kind===`home`).element,n=Te[e];if(!n||t.querySelector(`[data-keepsake="${e}"]`))return;let r=document.createElement(`span`);r.className=`camp-keepsake`,r.dataset.keepsake=e,r.title=n.label,r.innerHTML=n.svg,t.append(r)},need(e){let t=i.find(e=>e.kind===`home`).element,n=t.querySelector(`.camp-need`);e?(n||(n=document.createElement(`span`),n.className=`camp-need`,n.innerHTML=we,t.append(n)),t.setAttribute(`aria-label`,`Meine Drachen. ${e}`)):(n?.remove(),t.setAttribute(`aria-label`,`Meine Drachen`))},badge(e,t){let n=i.find(t=>t.kind===e)?.element.querySelector(`.camp-sign`);n&&(n.textContent=t)}}}var et=new Set([`residential`,`commercial`,`industrial`,`retail`,`garages`,`military`,`railway`,`quarry`,`school`,`kindergarten`,`college`,`university`,`hospital`]),tt=new Set([`path`,`track`,`minor`,`service`]);function nt(e){let t=Array.isArray(e)?e:[];return t.some(e=>e.layer===`building`)?!0:t.some(e=>e.layer===`transportation`&&tt.has(e.class))||t.some(e=>e.layer===`park`)?!1:t.some(e=>e.layer===`landuse`&&et.has(e.class))}var rt={path:1.2,track:1.6,service:2,minor:2.8,tertiary:3.4,secondary:3.8,primary:4.2,trunk:5,motorway:6,rail:1.6,river:6,canal:4,stream:1.5},it=1.5,at=1.5,ot=[`building`,`transportation`,`waterway`,`water`,`park`,`landcover`,`landuse`];function st(e,t,n){let r=!1;for(let i of n)for(let n=0,a=i.length-1;n<i.length;a=n++){let[o,s]=i[n],[c,l]=i[a];s>t!=l>t&&e<(c-o)*(t-s)/(l-s)+o&&(r=!r)}return r}function ct(e,t,n){let r=1/0;for(let i=0;i+1<n.length;i++){let[a,o]=n[i],s=n[i+1][0]-a,c=n[i+1][1]-o,l=s*s+c*c,u=l===0?0:Math.max(0,Math.min(1,((e-a)*s+(t-o)*c)/l));r=Math.min(r,Math.hypot(a+u*s-e,o+u*c-t))}return r}var lt=(e,t,n,r)=>t>=e[0]-r&&t<=e[2]+r&&n>=e[1]-r&&n<=e[3]+r,ut=24;function dt(e,[t,n,r,i]){let a=new Map,o=e=>Math.max(0,Math.min(23,Math.floor((e-t)/(r-t)*ut))),s=e=>Math.max(0,Math.min(23,Math.floor((e-n)/(i-n)*ut)));for(let t of e){let e=t.kind===`line`?(rt[t.class]??it)+at:0,n=t.box;for(let r=o(n[0]-e);r<=o(n[2]+e);r++)for(let i=s(n[1]-e);i<=s(n[3]+e);i++){let e=r*ut+i;a.has(e)||a.set(e,[]),a.get(e).push(t)}}return(e,t)=>a.get(o(e)*ut+s(t))??[]}function ft(e,t,n){let r=[];for(let i of e){let e=ot.indexOf(i.layer);if(!(e<0)){if(i.kind===`area`)lt(i.box,t,n,0)&&i.parts.some(e=>st(t,n,e))&&r.push({order:e,thing:i});else if(i.kind===`line`){let a=(rt[i.class]??it)+at;lt(i.box,t,n,a)&&i.parts.some(e=>ct(t,n,e)<=a)&&r.push({order:e,thing:i})}}}return r.sort((e,t)=>e.order-t.order).map(({thing:e})=>({layer:e.layer,class:e.class}))}var pt=(e,t,n,r)=>e.filter(e=>lt(e.box,t,n,r)),mt=6371008.8,ht=e=>e*Math.PI/180,gt=e=>e*180/Math.PI;function _t(e,t){let n=ht(t.lat-e.lat),r=ht(t.lon-e.lon),i=Math.sin(n/2)**2+Math.cos(ht(e.lat))*Math.cos(ht(t.lat))*Math.sin(r/2)**2;return 2*mt*Math.asin(Math.min(1,Math.sqrt(i)))}function vt(e,t,n){let r=2**n,i=Math.sin(ht(Math.max(-85.0511,Math.min(85.0511,e))));return{x:(t+180)/360*r,y:(.5-Math.log((1+i)/(1-i))/(4*Math.PI))*r}}function yt(e,t,n){let r=2**n;return{lat:gt(Math.atan(Math.sinh(Math.PI*(1-2*t/r)))),lon:e/r*360-180}}function bt(e,t,n){let r=t/mt,i=ht(e.lat),a=Math.asin(Math.sin(i)*Math.cos(r)+Math.cos(i)*Math.sin(r)*Math.cos(ht(n))),o=ht(e.lon)+Math.atan2(Math.sin(ht(n))*Math.sin(r)*Math.cos(i),Math.cos(r)-Math.sin(i)*Math.sin(a));return{lat:gt(a),lon:gt(o)}}function xt(e,t,n,r=9){let i=(t>>>3)%628/100,a=(t>>>11)%628/100,o=.03+(t>>>19)%20/1e3,s=Math.sin(n*o+i)*.7+Math.sin(n*o*2.3+a)*.3,c=Math.cos(n*o*.8+a)*.7+Math.sin(n*o*1.7+i)*.3;return bt(e,Math.hypot(s,c)*r*.7,Math.atan2(s,c)*180/Math.PI)}var St=40075016.686;function Ct(e){let t=vt(e.lat,e.lon,0),n=St*Math.cos(e.lat*Math.PI/180);return{anchor:{lat:e.lat,lon:e.lon},unit:n,toXY(e,r){let i=vt(e,r,0);return[(i.x-t.x)*n,(t.y-i.y)*n]},toPlace:(e,r)=>yt(t.x+e/n,t.y-r/n,0),ofTile(e,r,i){let a=2**i;return{left:(e/a-t.x)*n,top:(t.y-r/a)*n,size:n/a}}}}var wt=[30,80],Tt=5,Et=[4,2,0],en=3,tn=60;function nn(e,t){let n=[],r=(e,r)=>{let i=Math.hypot(e,r);i<=t&&n.push({x:e,y:r,away:i})};for(let n of e)for(let e=0;e+1<n.length;e++){let[i,a]=n[e],o=n[e+1][0]-i,s=n[e+1][1]-a,c=Math.hypot(o,s);if(c===0)continue;let l=Math.max(0,Math.min(1,-(i*o+a*s)/(c*c)));r(i+o*l,a+s*l);let u=t/c;for(let e=Math.max(0,l-u);e<=Math.min(1,l+u);e+=Tt/c)r(i+o*e,a+s*e)}return n.sort((e,t)=>e.away-t.away)}var rn=e=>e.map(e=>{let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let[a,o]of e[0])t=Math.min(t,a),n=Math.min(n,o),r=Math.max(r,a),i=Math.max(i,o);return{rings:e,left:t,low:n,right:r,high:i}}),an=(e,t,n,r)=>t>=e.left-r&&t<=e.right+r&&n>=e.low-r&&n<=e.high+r,on=(e,t,n)=>e.some(e=>an(e,t,n,0)&&st(t,n,e.rings));function sn(e,t,n){let r=en;for(let i of e)if(an(i,t,n,en)){if(st(t,n,i.rings))return 0;for(let e of i.rings)r=Math.min(r,ct(t,n,e),ct(t,n,[e.at(-1),e[0]]))}return r}function cn(e,t,n){let r=e?.under(t,n)??null;if(!r)return null;if(!nt(r))return{under:r,lat:t,lon:n};for(let i of wt){let{ways:a,...o}=e.around(t,n,i),s=rn(o.houses),c=nn(a,i).find(({x:e,y:t})=>!on(s,e,t));if(c)return{under:r,...Ct({lat:t,lon:n}).toPlace(c.x,c.y)}}return{under:r}}function ln(e,t,n){let r=e?.under(t,n)??null;if(!r)return null;let i=null,a=0;for(let o of wt){let{ways:s,...c}=e.around(t,n,o),l=rn(c.houses),u=rn(c.water);if(!nt(r)&&sn(l,0,0)>=en)return{lat:t,lon:n};for(let e of nn(s,o).slice(0,tn))for(let r of Et){let o=e.away>r?1-r/e.away:1,s=e.x*o,c=e.y*o;if(o<1&&on(u,s,c))continue;let d=sn(l,s,c);if(d>a&&(i={x:s,y:c},a=d),a>=en)return Ct({lat:t,lon:n}).toPlace(i.x,i.y)}}return i?Ct({lat:t,lon:n}).toPlace(i.x,i.y):!1}var un=`environment`,dn=`user`,fn=()=>!!navigator.mediaDevices?.getUserMedia;async function pn(e,{facing:t=un}={}){let n=document.createElement(`video`);n.className=`camera-backdrop`,n.muted=!0,n.playsInline=!0,n.setAttribute(`aria-hidden`,`true`);let r=null,i=t,a=()=>{r?.getTracks().forEach(e=>e.stop()),r=null,n.srcObject=null};async function o(e){let t=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:e}},audio:!1});a(),r=t,i=e,n.classList.toggle(`camera-mirrored`,i===dn),n.srcObject=r,await n.play()}return await o(i),e.prepend(n),{video:n,facing:()=>i,turn:()=>o(i===`environment`?dn:un),stop(){a(),n.remove()}}}var mn=[{pose:`stand`,label:`Stehen`},{pose:`sit`,label:`Sitzen`},{pose:`lie`,label:`Schlafen`}],hn=[{mood:`happy`,label:`Fröhlich`},{mood:`calm`,label:`Ruhig`},{mood:`curious`,label:`Neugierig`},{mood:`sleepy`,label:`Müde`},{mood:`grumpy`,label:`Brummig`}],gn=e=>`encounter-${e}`,_n={title:`Drachenfoto`,hint:`Schieb deinen Drachen mit dem Finger. Mit zwei Fingern wird er groß oder klein.`,ask:`Mit der Kamera steht dein Drache bei dir im Zimmer oder im Garten. Frag zuerst einen Erwachsenen! Das Kamerabild bleibt auf diesem Handy.`,denied:`Die Kamera ist nicht erlaubt. Ein Erwachsener kann sie in den Einstellungen einschalten.`,missing:`Die Kamera geht gerade nicht. Dein Drache steht dafür in seiner Welt.`,taken:`Dein Foto ist fertig!`,saved:`Gespeichert! Du findest das Foto bei den Downloads.`,failed:`Das hat nicht geklappt. Probier es noch einmal.`},vn={away:`{name} ist auf Entdeckungsreise und lernt etwas Neues.`,awayShort:`auf Entdeckungsreise`,found:`{name} freut sich riesig, dich zu sehen! Er hat unterwegs etwas Neues gelernt.`,home:`{name} ist von seiner Entdeckungsreise zurück und hat dir etwas mitgebracht.`},yn=e=>e===1?`1 Entdeckung`:`${e} Entdeckungen`,bn=(e,t)=>vn[e].replace(`{name}`,t);function xn(e,t){if(t){let t=e.solved+1;return{progress:{solved:t,tries:0},step:t>=3?`joined`:`next`}}let n=e.tries+1;return n>=2?{progress:{solved:e.solved,tries:0},step:`swap`}:{progress:{solved:e.solved,tries:n},step:`again`}}var Sn={forest:{floor:.6,art:`encounter-forest`,sky:[`#bfe3c8`,`#e9f3c9`],ground:`#4f8a4a`,motes:{color:`#f4e58a`,move:`drift`,count:10,size:6}},water:{floor:.7,art:`encounter-water`,sky:[`#a9d8f0`,`#dff1f5`],ground:`#3f86b8`,motes:{color:`#e9fbff`,move:`rise`,count:10,size:5}},ice:{floor:.6,art:`encounter-ice`,sky:[`#cfe6f7`,`#f2f8fc`],ground:`#a9cfe6`,motes:{color:`#ffffff`,move:`fall`,count:14,size:6}},fire:{floor:.66,art:`encounter-fire`,sky:[`#f6b98a`,`#fbe1b3`],ground:`#8a4a38`,motes:{color:`#ffb347`,move:`rise`,count:12,size:5}},desert:{floor:.55,art:`encounter-desert`,sky:[`#f7d9a0`,`#fdf0cf`],ground:`#d9ab62`,motes:{color:`#f3dcae`,move:`drift`,count:9,size:4}},mountain:{floor:.6,art:`encounter-mountain`,sky:[`#c5d6e6`,`#eef2f1`],ground:`#8d8f8a`,motes:{color:`#ffffff`,move:`drift`,count:7,size:9}},meadow:{floor:.42,art:`encounter-meadow`,sky:[`#aee0f5`,`#eaf6d0`],ground:`#7cbf5c`,motes:{color:`#fff3a3`,move:`drift`,count:9,size:6}},town:{floor:.62,art:`encounter-town`,sky:[`#b9dcf2`,`#f6ead2`],ground:`#b9a58c`,motes:{color:`#f2c36b`,move:`fall`,count:7,size:7}}},Cn=.34;function wn(e){let t=Sn[e]??Sn.meadow,n=document.createElement(`div`);n.className=`encounter-scene`,n.setAttribute(`aria-hidden`,`true`),n.dataset.floor=t.floor,n.style.setProperty(`--sky-top`,t.sky[0]),n.style.setProperty(`--sky-low`,t.sky[1]),n.style.setProperty(`--scene-ground`,t.ground);let r=document.createElement(`div`);r.className=`encounter-backdrop`,t.art&&r.style.setProperty(`--art`,_(t.art)),r.style.setProperty(`--lift`,`${Math.max(0,Math.round((t.floor-Cn)*100))}vh`);let i=document.createElement(`div`);i.className=`encounter-motes ${t.motes.move}`,i.style.setProperty(`--mote`,t.motes.color);for(let e=0;e<t.motes.count;e++){let e=document.createElement(`span`),n=t.motes.size*(.6+Math.random()*.8);e.style.cssText=`left:${(Math.random()*100).toFixed(1)}%;top:${(Math.random()*60).toFixed(1)}%;width:${n.toFixed(1)}px;height:${n.toFixed(1)}px;animation-duration:${(9+Math.random()*9).toFixed(1)}s;animation-delay:${(-Math.random()*18).toFixed(1)}s`,i.append(e)}let a=document.createElement(`div`);return a.className=`encounter-shade`,n.append(r,i,a),n}var Tn={eye:[0,1.5,7],pitch:17.2,fov:40,wall:-3,near:6.9,halfWidth:14,wallHeight:14,sway:.45,tiltDegrees:20,tiltRest:.12,front:1.2,driftSeconds:6,hazeFrom:-1.5,haze:.3},En={forest:[{art:`sprites/tree-oak`,x:-1.75,z:-2.5,height:3.2},{art:`sprites/tree-fir`,x:1.7,z:-2.2,height:3.6},{art:`sprites/bush`,x:-1.4,z:-.9,height:.7},{art:`sprites/grass`,x:1.05,z:0,height:.45},{art:`sprites/flowers`,x:.35,z:.5,height:.4}],meadow:[{art:`sprites/tree-apple`,x:1.45,z:-2.3,height:3.4},{art:`sprites/haystack`,x:-1.6,z:-2.2,height:.9},{art:`sprites/flowers`,x:-1.1,z:-.2,height:.4},{art:`sprites/grass`,x:1,z:.2,height:.45}],water:[{art:`sprites/tree-poplar`,x:-1.8,z:-2.6,height:3.4},{art:`sprites/reeds`,x:-1.35,z:-.8,height:.9},{art:`sprites/reeds`,x:1.2,z:.1,height:.6}],ice:[{art:`sprites/tree-spruce`,x:1.7,z:-2.3,height:3.2},{art:`sprites/rock`,x:-1.45,z:-.9,height:.45}],fire:[{art:`sprites/rock`,x:-1.4,z:-.8,height:.45},{art:`sprites/rock`,x:1.3,z:.1,height:.35}],desert:[{art:`sprites/rock`,x:1.4,z:-.7,height:.4}],mountain:[{art:`sprites/tree-spruce`,x:-1.8,z:-2.6,height:3},{art:`sprites/tree-fir`,x:1.7,z:-2.4,height:3.4},{art:`sprites/rock`,x:-1.4,z:-.8,height:.65},{art:`sprites/grass`,x:1.1,z:.1,height:.4}],town:[{art:`sprites/well`,x:-1.6,z:-2.2,height:1.5},{art:`sprites/fence`,x:1.6,z:-1.8,height:.7},{art:`sprites/signpost`,x:1.35,z:-.6,height:1.1},{art:`sprites/flowers`,x:-1.2,z:0,height:.4}]};function er(e,t){let n=Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++){let a=0;for(let n=0;n<4;n++)a+=e[n*4+i]*t[r*4+n];n[r*4+i]=a}return n}var tr=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],nr=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],rr=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ir=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function ar(e,t){let n=ir(tr(e,t)),r=ir(nr([0,1,0],n)),i=nr(n,r);return[r[0],i[0],n[0],0,r[1],i[1],n[1],0,r[2],i[2],n[2],0,-rr(r,e),-rr(i,e),-rr(n,e),1]}function or({eye:e,target:t,fovY:n,aspect:r,near:i=.1,far:a=200}){let o=ir(tr(t,e)),s=ir(nr(o,[0,1,0]));return{eye:e,target:t,fovY:n,aspect:r,forward:o,right:s,up:nr(s,o),matrix:er(function(e,t,n,r){let i=1/Math.tan(e/2),a=n-r;return[i/t,0,0,0,0,i,0,0,0,0,(r+n)/a,-1,0,0,2*r*n/a,0]}(n,r,i,a),ar(e,t))}}function sr(e,[t,n,r]){let i=e.matrix,a=i[3]*t+i[7]*n+i[11]*r+i[15];return{x:(i[0]*t+i[4]*n+i[8]*r+i[12])/a,y:(i[1]*t+i[5]*n+i[9]*r+i[13])/a,depth:a}}function cr(e,t,n){let r=Math.tan(e.fovY/2);return ir([0,1,2].map(i=>e.forward[i]+e.right[i]*t*r*e.aspect+e.up[i]*n*r))}function lr(e,t,n){let r=cr(e,t,n);if(r[1]>=-1e-6)return null;let i=-e.eye[1]/r[1];return[e.eye[0]+r[0]*i,0,e.eye[2]+r[2]*i]}function ur({floor:e,lineY:t,aspect:n,pictureAspect:r,margin:i=.08}){let a=1+i,o=Math.max((a-t)/e,2*a*n/r),s=o*r/n;return{width:s,height:o,floor:e,lineY:t,u:e=>.5+e/s,v:n=>e-(n-t)/o}}function dr({eye:e,window:t,near:n=1,far:r=2e4}){let[i,a,o]=e,s=n/o,c=(t.left-i)*s,l=(t.right-i)*s,u=(t.bottom-a)*s,d=(t.top-a)*s;return{eye:e,window:t,right:[1,0,0],up:[0,1,0],forward:[0,0,-1],matrix:er([2*n/(l-c),0,0,0,0,2*n/(d-u),0,0,(l+c)/(l-c),(d+u)/(d-u),(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0],[1,0,0,0,0,1,0,0,0,0,1,0,-i,-a,-o,1])}}function fr(e){let t=e.filter(e=>e>0&&e<400);if(t.length<8)return!1;let n=[...t].sort((e,t)=>e-t);return n[Math.floor(n.length/2)]>36}function pr(e){let t=0,n=0,r=0,i=0,a=0,o=[],s=c=>{n?o.push(c-n):a=c,n=c,c-a>=2500&&(i=fr(o)?i+1:0,o=[],a=c,i>=2&&t<2&&(t+=1,i=0,e(t))),r=t<2?requestAnimationFrame(s):0},c=()=>{n=0,o=[]};return document.addEventListener(`visibilitychange`,c),r=requestAnimationFrame(s),()=>{r&&cancelAnimationFrame(r),document.removeEventListener(`visibilitychange`,c)}}var mr={tooSlow:!1};function hr(){let e=[],t=0,n=0;return{add(r){return!(r>0)||(e.push(r),r<400&&(t+=r),t<2500)?!1:(n=fr(e)?n+1:0,e=[],t=0,n>=2)}}}var gr=`
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_seen = u_projector * vec4(a_position, 1.0); }`,_r=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_sheet;
uniform vec3 u_light;
varying vec4 v_seen;
void main() {
    vec2 at = v_seen.xy / v_seen.w;
    float down = u_sheet.z - (at.y - u_sheet.w) / u_sheet.y;
    // beside the picture it goes on as its own mirror image: a wide screen sees farther to the sides than the picture reaches
    float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(0.8, 1.0, down));
    gl_FragColor = vec4(min(color.rgb * u_light, color.a), color.a);
}`,vr=`
attribute vec2 a_corner;
uniform mat4 u_matrix;
uniform vec3 u_at, u_right;
uniform vec3 u_size; // width, height, share of the height that hangs below the feet
varying vec2 v_uv;
void main() {
    vec3 place = u_at + u_right * a_corner.x * u_size.x + vec3(0.0, 1.0, 0.0) * (a_corner.y - u_size.z) * u_size.y;
    gl_Position = u_matrix * vec4(place, 1.0);
    v_uv = vec2(a_corner.x + 0.5, 1.0 - a_corner.y);
}`,yr=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
uniform vec3 u_light;
varying vec2 v_uv;
void main() {
    vec4 color = texture2D(u_picture, v_uv);
    if (color.a < 0.02) discard;
    gl_FragColor = vec4(min(mix(color.rgb, u_haze.rgb * color.a, u_haze.a) * u_light, color.a), color.a * (1.0 - u_glow));
}`,br=`
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
varying vec2 v_uv;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_uv = a_uv; }`,xr=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec3 u_light;
varying vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(min(color.rgb * u_light, color.a), color.a); }`;function Sr(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);if(e.shaderSource(t,a),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(t));e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));return{made:r,uniform:t=>e.getUniformLocation(r,t),attribute:t=>e.getAttribLocation(r,t)}}function Cr(e){let t=e.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!0});if(!t)return null;let n=Sr(t,gr,_r),r=Sr(t,br,xr),i=Sr(t,vr,yr),a=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,a),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,1,.5,1]),t.STATIC_DRAW);let o=new Map,s=new Map,c=new Map,l=new Map,u=e=>l.get(e)??l.set(e,p(e)).get(e),d=null,f=[1,1,1];function p(e){let n=t.createTexture();return t.bindTexture(t.TEXTURE_2D,n),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),n}function m(){t.useProgram(n.made),t.uniformMatrix4fv(n.uniform(`u_matrix`),!1,d.matrix),t.uniform3f(n.uniform(`u_light`),...f),t.depthMask(!0),t.enable(t.DEPTH_TEST);let e=n.attribute(`a_position`);for(let r of o.values()){let{sheet:i}=r.projector;t.uniformMatrix4fv(n.uniform(`u_projector`),!1,r.projector.view.matrix),t.uniform4f(n.uniform(`u_sheet`),i.width,i.height,i.floor,i.lineY),t.bindTexture(t.TEXTURE_2D,r.texture),t.bindBuffer(t.ARRAY_BUFFER,r.buffer),t.enableVertexAttribArray(e),t.vertexAttribPointer(e,3,t.FLOAT,!1,0,0),t.drawArrays(t.TRIANGLE_STRIP,0,4)}}function h(){t.useProgram(r.made),t.uniformMatrix4fv(r.uniform(`u_matrix`),!1,d.matrix),t.uniform3f(r.uniform(`u_light`),...f),t.depthMask(!0),t.enable(t.DEPTH_TEST);let e=r.attribute(`a_position`),n=r.attribute(`a_uv`);for(let r of s.values())t.bindTexture(t.TEXTURE_2D,r.texture),t.bindBuffer(t.ARRAY_BUFFER,r.buffer),t.enableVertexAttribArray(e),t.enableVertexAttribArray(n),t.vertexAttribPointer(e,3,t.FLOAT,!1,20,0),t.vertexAttribPointer(n,2,t.FLOAT,!1,20,12),t.drawArrays(t.TRIANGLE_STRIP,0,4);t.disableVertexAttribArray(n)}function g(e){t.useProgram(i.made),t.uniformMatrix4fv(i.uniform(`u_matrix`),!1,d.matrix);let n=Math.hypot(d.right[0],d.right[2]);t.uniform3f(i.uniform(`u_right`),d.right[0]/n,0,d.right[2]/n),t.bindBuffer(t.ARRAY_BUFFER,a);let r=i.attribute(`a_corner`);t.enableVertexAttribArray(r),t.vertexAttribPointer(r,2,t.FLOAT,!1,0,0),t.depthMask(!1);let o=[...c.values()].filter(t=>!e||t.always).sort((e,t)=>sr(d,t.at).depth-sr(d,e.at).depth);for(let e of o)e.onTop?t.disable(t.DEPTH_TEST):t.enable(t.DEPTH_TEST),t.uniform3f(i.uniform(`u_at`),...e.at),t.uniform3f(i.uniform(`u_size`),e.width,e.height,e.below),t.uniform4f(i.uniform(`u_haze`),...e.haze),t.uniform1f(i.uniform(`u_glow`),e.glow),t.uniform3f(i.uniform(`u_light`),...e.glow?[1,1,1]:f),t.bindTexture(t.TEXTURE_2D,e.texture),t.drawArrays(t.TRIANGLE_STRIP,0,4);t.depthMask(!0)}return{look(e){d=e},light(e){f=e},surface(e,n,r,i){let a=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,a),t.bufferData(t.ARRAY_BUFFER,new Float32Array(n.flat()),t.STATIC_DRAW),o.set(e,{buffer:a,texture:u(r),projector:i})},panel(e,n,r,[i,a,o,c]=[0,0,1,1]){let l=[[i,c],[o,c],[i,a],[o,a]],d=s.get(e)?.buffer??t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,d),t.bufferData(t.ARRAY_BUFFER,new Float32Array(n.flatMap((e,t)=>[...e,...l[t]])),t.STATIC_DRAW),s.set(e,{buffer:d,texture:u(r)})},sheet(e,{at:n,width:r,height:i,below:a=0,picture:o,onTop:s=!1,always:l=!1,haze:u=[0,0,0,0],glow:d=0}){let f=c.get(e),m=f?.picture===o?f.texture:p(o);f&&f.texture!==m&&t.deleteTexture(f.texture),c.set(e,{at:n,width:r,height:i,below:a,picture:o,onTop:s,always:l,haze:u,glow:d,texture:m})},repaint(e){let n=c.get(e);n&&(t.bindTexture(t.TEXTURE_2D,n.texture),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,n.picture))},draw(n=!1){d&&(t.viewport(0,0,e.width,e.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),n||(h(),m()),g(n))},dispose(){t.getExtension(`WEBGL_lose_context`)?.loseContext()}}}var wr=Math.PI/180,Tr=2,Er=1.5,ei=e=>new Promise(t=>{let n=new Image;n.onload=()=>t(n),n.onerror=()=>t(null),n.src=F(e)}),ti=new URLSearchParams(location.search).get(`place`),ni=new URLSearchParams(location.search).get(`scene3d`)===`show`,ri=new URLSearchParams(location.search).get(`sway`),ii=()=>!!window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches;function ai(e,{flat:t=!1}={}){let n=Sn[ti]?ti:e,r=wn(n),i=ni?r.appendChild(Object.assign(document.createElement(`p`),{className:`encounter-stage-note`})):null,a=`3D an`,o=0,s=0;i&&(i.textContent=a);let c=e=>{r.isConnected&&(requestAnimationFrame(c),s?(o++,e-s<2500||(i.textContent=`${a} · ${Math.round(o*1e3/(e-s))} Bilder/s`,o=0,s=e)):s=e)};i&&requestAnimationFrame(c);let l=e=>{a=`3D aus: ${e}`,i&&(i.textContent=a)},u=Sn[n]??Sn.meadow,d=document.createElement(`canvas`);d.className=`encounter-stage`,d.hidden=!0;let f=null;try{f=u.art&&!t&&!mr.tooSlow?Cr(d):null}catch(e){console.warn(e)}if(!f)return l(t?`Karte war langsam`:mr.tooSlow?`zu langsam`:`kein WebGL`),r;r.querySelector(`.encounter-backdrop`).after(d);let p=[1,3,5].map(e=>parseInt(u.sky[1].slice(e,e+2),16)/255),m=Tn.pitch*wr,h=[Tn.eye[0],Tn.eye[1]-Math.sin(m)*10,Tn.eye[2]-Math.cos(m)*10],g=(e,t)=>or({eye:[Tn.eye[0]+e*Tn.sway,Tn.eye[1],Tn.eye[2]],target:[h[0]+e*Tn.sway*.25,h[1],h[2]],fovY:Tn.fov*wr,aspect:t}),_={view:null,sheet:null},v=null,y=null,b=null,x=0,S=performance.now(),C=0,w=0,T=0,E=()=>{S=performance.now()};addEventListener(`pointerdown`,E,{passive:!0});let D=null,O=null,k=0,A=e=>{if(e.gamma==null)return;let t=Math.min(1,(e.timeStamp-k)/1e3);k=e.timeStamp,O=O==null?e.gamma:O+(e.gamma-O)*(t/8);let n=(e.gamma-O)/Tn.tiltDegrees,r=Math.max(0,Math.abs(n)-Tn.tiltRest);D=Math.sign(n)*Math.min(1,r/(1-Tn.tiltRest))};addEventListener(`deviceorientation`,A,{passive:!0});function j(e=`beendet`){f&&=(l(e),removeEventListener(`pointerdown`,E),removeEventListener(`deviceorientation`,A),d.hidden=!0,r.classList.remove(`staged`),b?.classList.remove(`encounter-picture-staged`),f.dispose(),null)}d.addEventListener(`webglcontextlost`,()=>j(`Kontext verloren`));let M=hr();r.leave=()=>j();function N(){let e=r.clientWidth,t=r.clientHeight;if(!f||!e||!t||!y)return;let n=Math.min(Tr,window.devicePixelRatio||1);d.width=Math.round(e*n),d.height=Math.round(t*n),v=g(0,e/t),_.view=v,_.sheet=ur({floor:u.floor,lineY:sr(v,[0,0,Tn.wall]).y,aspect:e/t,pictureAspect:y.naturalWidth/y.naturalHeight}),P(),d.hidden=!1,r.classList.add(`staged`),ee()}function P(){let e=b?.querySelector(`canvas`);if(!f||!v||!e?.width)return;let t=r.getBoundingClientRect(),n=b.getBoundingClientRect(),i=parseFloat(getComputedStyle(b).getPropertyValue(`--dragon-floor`))/100||.8,a=n.left+n.width/2-t.left,o=n.top+n.width/Er*i-t.top,s=lr(v,a/t.width*2-1,1-o/t.height*2);if(!s)return;if(s[2]<Tn.wall+Tn.front){let e=(v.eye[2]-(Tn.wall+Tn.front))/(v.eye[2]-s[2]);s[0]*=e,s[2]=Tn.wall+Tn.front}let c=function(e,t){return 2*rr(tr(t,e.eye),e.forward)*Math.tan(e.fovY/2)}(v,s)*(n.width/t.height);f.sheet(`dragon`,{at:s,width:c,height:c/Er/Math.cos(m),below:1-i,picture:e,onTop:!0,always:!0}),b.classList.add(`encounter-picture-staged`)}function F(e,t){if(ri!=null){C=Number(ri)||0;return}if(D!=null&&!ii()){C+=(D-C)*Math.min(1,t*5);return}let n=+(!ii()&&e-S<Tn.driftSeconds*1e3);w+=(n-w)*Math.min(1,t*1.2),T+=t*.45*w,C=Math.sin(T)*w}function ee(e=performance.now()){if(!f||document.hidden||!v||(F(e,Math.min(.1,(e-x)/1e3)),x&&M.add(e-x)&&(mr.tooSlow=!0,j(`zu langsam`)),x=e,!f))return;f.repaint(`dragon`);let t=r.classList.contains(`with-camera`);f.look(g(t?0:C,v.aspect)),f.draw(t)}return r.painted=ee,r.follow=e=>{b=e,P()},ei(u.art).then(async e=>{if(!e||!f)return;y=e;let{halfWidth:t,wall:i,near:a,wallHeight:o}=Tn;f.surface(`ground`,[[-t,0,a],[t,0,a],[-t,0,i],[t,0,i]],y,_),f.surface(`wall`,[[-t,0,i],[t,0,i],[-t,o,i],[t,o,i]],y,_);for(let[e,t]of(En[n]??[]).entries()){let n=await ei(t.art);n&&f?.sheet(`thing${e}`,{at:[t.x,0,t.z],width:t.height*n.naturalWidth/n.naturalHeight,height:t.height,picture:n,haze:t.z<Tn.hazeFrom?[...p,Tn.haze]:void 0})}new ResizeObserver(N).observe(r),N()}),r}var oi=5,si=[`Richtig!`,`Super!`,`Genau!`,`Toll gemacht!`],ci=new URLSearchParams(location.search).has(`scene3d`);async function li(e,{first:t=!1,scene:n=e.category,returning:r=!1,flat:a=!1}={}){let o=await A(`grade`,1),s=await A(`encounterCamera`,!1);return new Promise(c=>{let l={solved:0,tries:0},d=null,f=[],p=``,m=!1,g=document.createElement(`div`);g.className=`encounter`,g.setAttribute(`role`,`dialog`),g.setAttribute(`aria-modal`,`true`),g.innerHTML=`
            <div class="encounter-card">
                <div class="encounter-top">
                    <div class="encounter-who">
                        <h2></h2>
                        <p class="encounter-category"></p>
                    </div>
                    <div class="encounter-buttons">
                        <button type="button" class="encounter-camera secondary" aria-pressed="false" aria-label="Kamera als Hintergrund" hidden>📷</button>
                        <button type="button" class="encounter-close secondary">Später</button>
                    </div>
                </div>
                <div class="encounter-picture"></div>
                <p class="encounter-say kit-bubble" role="status"></p>
                <div class="encounter-stars" aria-hidden="true"></div>
                <div class="encounter-task">
                    <p class="encounter-question"></p>
                    <output class="encounter-entry" aria-label="Deine Antwort"></output>
                    <div class="encounter-choices" hidden></div>
                    <div class="encounter-pad">
                        ${[1,2,3,4,5,6,7,8,9].map(e=>`<button type="button" data-key="${e}">${e}</button>`).join(``)}
                        <button type="button" data-key="back" class="secondary" aria-label="Löschen">⌫</button>
                        <button type="button" data-key="0">0</button>
                        <button type="button" data-key="ok" aria-label="Fertig">✓</button>
                    </div>
                </div>
                <button type="button" class="encounter-done" hidden>Juhu!</button>
            </div>`;let _=ci?ai(n,{flat:a}):wn(n);g.prepend(_);let v=()=>requestAnimationFrame(()=>{let e=y(`.encounter-picture`);if(!e?.isConnected)return;let t=e.getBoundingClientRect(),n=parseFloat(getComputedStyle(e).getPropertyValue(`--dragon-floor`))/100||.8;(function(e,t){let n=e.clientHeight,r=-.04*n+Number(e.dataset.floor)*n*1.08;e.querySelector(`.encounter-backdrop`).style.setProperty(`--lift`,`${Math.max(0,Math.round(r-t))}px`)})(_,t.top+t.width/1.5*n),_.follow?.(e)}),y=e=>g.querySelector(e),b=e=>{let t=y(`.encounter-say`);t.textContent=e,t.classList.remove(`pop`),t.offsetWidth,t.classList.add(`pop`)};y(`h2`).textContent=e.name,y(`.encounter-category`).textContent=`${i[e.category]?.name??``} · ${r?vn.awayShort:u(e.subject)}`;let x=null,S=null,C=s,T=y(`.encounter-camera`);T.hidden=!fn();function D(){S?.stop(),S=null,_.classList.remove(`with-camera`),T.setAttribute(`aria-pressed`,`false`)}async function O({quiet:e=!1}={}){try{if(S=await pn(_),!g.isConnected)return D();_.classList.add(`with-camera`),T.setAttribute(`aria-pressed`,`true`),e||b(`Schau, da bin ich!`)}catch(t){e||b(t?.name===`NotAllowedError`?_n.denied:_n.missing)}}T.addEventListener(`click`,async()=>{S?(D(),E(`encounterCamera`,!1)):C?(await O(),S&&E(`encounterCamera`,!0)):(C=!0,b(`Für die Kamera frag einen Erwachsenen. Dann tippe nochmal.`))});let k=()=>{document.hidden&&D()};document.addEventListener(`visibilitychange`,k);function A(e){document.removeEventListener(`visibilitychange`,k),D(),x?.destroy(),_.leave?.(),g.remove(),c({joined:e})}function M(){y(`.encounter-stars`).innerHTML=ee(`star`,`★`).repeat(l.solved)+ee(`star-empty`,`☆`).repeat(3-l.solved)}function P(e=!1){y(`.encounter-entry`).textContent=p||` `,y(`.encounter-entry`).classList.toggle(`right`,e)}let F=e=>[...y(`.encounter-choices`).children].find(t=>t.textContent===e);function te(){d=ue({subject:h(e.subject),grade:o,random:Math.random,recent:f,closed:re()}),f=de(f,d),p=``;let t=d.input===`choice`;y(`.encounter-question`).textContent=t?d.question:`${d.question} = ?`,y(`.encounter-question`).classList.toggle(`long`,t||d.question.length>14),y(`.encounter-card`).classList.toggle(`wordy`,d.question.length>36);let n=y(`.encounter-choices`);n.hidden=!t,y(`.encounter-pad`).hidden=t,y(`.encounter-entry`).hidden=t,n.replaceChildren(...(t?d.choices:[]).map(e=>{let t=document.createElement(`button`);return t.type=`button`,t.textContent=e,t.addEventListener(`click`,()=>ae(e)),t})),P(),v()}function ne(e){let t=y(`.encounter-picture`);t.classList.remove(`happy`,`unsure`),t.offsetWidth,t.classList.add(e),e===`happy`&&x?.action(`happy`)}function ae(n){if(m||n===``)return;let i=fe(d,n);i&&(w(`task`),N(`task:solved`,{friendId:null}));let a=xn(l,i);if(l=a.progress,M(),a.step===`joined`){ne(`happy`),y(`.encounter-task`).hidden=!0,y(`.encounter-pad`).hidden=!0,y(`.encounter-close`).hidden=!0,y(`.encounter-done`).hidden=!1;let n=t?null:j[e.category]?.can;b(r?bn(`found`,e.name):`${e.name} mag dich und kommt mit!${n?` ${n}`:``}`),y(`.encounter-done`).focus(),v()}else if(a.step===`next`)ne(`happy`),b(si[Math.floor(Math.random()*si.length)]),m=!0,setTimeout(()=>{m=!1,te()},700);else if(ne(`unsure`),a.step===`swap`)F(d.answer)?.classList.add(`right`),d.input!==`choice`&&(p=d.answer,P(!0)),b(`Die war knifflig. Schau, das ist richtig.`),m=!0,pe(g,me,()=>{m=!1,b(`Probier diese hier!`),te()});else{let e=F(n);e&&(e.disabled=!0),p=``,P(),b(`Fast! Versuch es nochmal.`)}}y(`.encounter-pad`).addEventListener(`click`,e=>{let t=e.target.closest(`[data-key]`)?.dataset.key;if(t&&!m){if(t===`ok`)return ae(p);p=t===`back`?p.slice(0,-1):(p+t).slice(0,oi),P()}}),y(`.encounter-close`).addEventListener(`click`,()=>A(!1)),y(`.encounter-done`).addEventListener(`click`,()=>A(!0)),b(r?`Ich habe so viel entdeckt! Löse 3 Aufgaben, dann komme ich heim.`:`Löse 3 Aufgaben, dann komme ich mit!`),M(),te(),document.body.append(g);try{x=ie(y(`.encounter-picture`),e,{mood:`curious`,growth:0,ground:!0,onPaint:_.painted}),v(),s&&fn()&&O({quiet:!0})}catch(t){console.warn(t),y(`.encounter-picture`).innerHTML=oe(e,200)}})}var ui={ice:`ice`,sand:`desert`,wood:`forest`,rock:`mountain`,wetland:`water`},di={water:`water`,waterway:`water`,park:`forest`};function fi(e){for(let t of e){let e=t.layer===`landcover`&&ui[t.class]||di[t.layer];if(e)return e}return null}var pi=.7,mi=new Set([`grass`,`farmland`]);function hi(e){let t=Array.isArray(e)?e:[];return t.some(e=>e.layer===`building`)?`town`:fi(t)||(t.some(e=>e.layer===`landuse`)?`town`:t.some(e=>e.layer===`landcover`&&mi.has(e.class))?`meadow`:null)}function gi(e,t,n){let r=hi(e);return r&&n[r]?r:n[t]?t:`meadow`}var _i=.35,vi=1.6,yi=1600,bi=(e,t,n)=>Math.min(n,Math.max(t,e)),xi=Object.freeze({x:.5,y:.62,size:.8});function Si(e,t,n,r){if(!(e>0&&t>0&&n>0&&r>0))return{x:0,y:0,width:0,height:0};let i=Math.max(n/e,r/t),a=n/i,o=r/i;return{x:(e-a)/2,y:(t-o)/2,width:a,height:o}}function Ci(e,t,n=yi){if(!(e>0&&t>0))return{width:0,height:0,scale:0};let r=n/Math.max(e,t);return{width:Math.round(e*r),height:Math.round(t*r),scale:r}}var wi=`#123a4a`,Ti=`#0d2833`;function Ei(e,t,n,r,i,a,o){let s=Si(n,r,i,a);e.save(),o&&(e.translate(i,0),e.scale(-1,1)),e.drawImage(t,s.x,s.y,s.width,s.height,0,0,i,a),e.restore()}function ea({stage:e,backdrop:t,dragon:n,place:r}){let i=Ci(e.width,e.height),a=document.createElement(`canvas`);a.width=i.width,a.height=i.height;let o=a.getContext(`2d`),s=o.createLinearGradient(0,0,0,i.height);s.addColorStop(0,wi),s.addColorStop(1,Ti),o.fillStyle=s,o.fillRect(0,0,i.width,i.height),t?.video?.videoWidth?Ei(o,t.video,t.video.videoWidth,t.video.videoHeight,i.width,i.height,t.mirrored):t?.image?.naturalWidth&&Ei(o,t.image,t.image.naturalWidth,t.image.naturalHeight,i.width,i.height,!1);let c=function(e,t,n,r){let i=e.size*t,a=i/r;return{x:e.x*t-i/2,y:e.y*n-a/2,width:i,height:a}}(r,i.width,i.height,n.width/n.height);return o.drawImage(n,c.x,c.y,c.width,c.height),new Promise((e,t)=>a.toBlob(n=>n?e(n):t(Error(`no photo`)),`image/jpeg`,.9))}var ta=`drachenfoto.jpg`,na=(e,t,n)=>{let r=document.createElement(e);return r.className=t,n!=null&&(r.textContent=n),r},ra=(e,t)=>{let n=na(`button`,e,t);return n.type=`button`,n};function ia(e,{growth:t=1}={}){return new Promise(n=>{let r=na(`div`,`photo`);r.setAttribute(`role`,`dialog`),r.setAttribute(`aria-modal`,`true`),r.setAttribute(`aria-label`,_n.title);let i=na(`header`,`photo-header`),a=ra(`photo-close secondary`,`Zurück`);i.append(na(`h2`,``,_n.title),a);let o=na(`div`,`photo-stage`),s=new Image;s.className=`photo-painted`,s.alt=``,s.addEventListener(`error`,()=>s.remove()),s.src=F(gn(e.category));let c=na(`div`,`photo-dragon`),l=ra(`photo-other secondary`,`Andere Kamera`);l.hidden=!0,o.append(s,c,l);let u=na(`p`,`photo-say`,_n.hint);u.setAttribute(`role`,`status`);let d=na(`div`,`photo-controls`),f=ra(`photo-camera secondary`,`Kamera an`);f.hidden=!fn();let p=ra(`photo-shutter`,``);p.setAttribute(`aria-label`,`Foto machen`);let m=ra(`photo-turn secondary`,`Umdrehen`);d.append(f,p,m),r.append(i,o,u,d);let h={...xi},g=null,_=null,v=`right`,y=ie(c,e,{mood:hn[0].mood,pose:mn[0].pose,facing:v,growth:t});function b(){c.style.left=`${h.x*100}%`,c.style.top=`${h.y*100}%`,c.style.width=`${h.size*100}%`}b();function x(e,t){let n=na(`div`,`photo-looks`),r=e.map((e,n)=>{let i=ra(`photo-look secondary`,e.label);return i.setAttribute(`aria-pressed`,String(n===0)),i.addEventListener(`click`,()=>{y.set({[t]:e[t]});for(let e of r)e.setAttribute(`aria-pressed`,String(e===i))}),i});n.append(...r),d.before(n)}x(mn,`pose`),x(hn,`mood`),m.addEventListener(`click`,()=>{v=v===`right`?`left`:`right`,y.set({facing:v})});let S=new Map,C=()=>{let[e,t]=[...S.values()];return Math.hypot(e.x-t.x,e.y-t.y)};o.addEventListener(`pointerdown`,e=>{e.target.closest(`button`)||(o.setPointerCapture(e.pointerId),S.set(e.pointerId,{x:e.clientX,y:e.clientY}))}),o.addEventListener(`pointermove`,e=>{let t=S.get(e.pointerId);if(!t)return;let n=o.getBoundingClientRect(),r=S.size===2?C():0;S.set(e.pointerId,{x:e.clientX,y:e.clientY}),S.size===1?h=function(e,t,n){return{...e,x:bi(e.x+t,0,1),y:bi(e.y+n,0,1)}}(h,(e.clientX-t.x)/n.width,(e.clientY-t.y)/n.height):r>0&&(h=function(e,t){return t>0?{...e,size:bi(e.size*t,_i,vi)}:e}(h,C()/r)),b()});let w=e=>S.delete(e.pointerId);o.addEventListener(`pointerup`,w),o.addEventListener(`pointercancel`,w);function T(){g?.stop(),g=null,l.hidden=!0,f.textContent=`Kamera an`}async function E(){f.disabled=!0;try{if(g=await pn(o),!r.isConnected||document.hidden)return T();l.hidden=!1,f.textContent=`Kamera aus`,u.textContent=_n.hint}catch(e){T(),u.textContent=e?.name===`NotAllowedError`?_n.denied:_n.missing}finally{f.disabled=!1}}let D=!1;f.addEventListener(`click`,()=>{if(g)return T();if(D)return E();D=!0,u.textContent=_n.ask,f.textContent=`Kamera einschalten`}),l.addEventListener(`click`,()=>{l.disabled=!0,g?.turn().catch(()=>{u.textContent=_n.missing}).finally(()=>{l.disabled=!1})});let O=()=>{document.hidden&&T()};document.addEventListener(`visibilitychange`,O);function k(){_&&=(URL.revokeObjectURL(_.url),_.panel.remove(),null)}function A(e){let t=new File([e],ta,{type:`image/jpeg`}),n=URL.createObjectURL(e),i=na(`div`,`photo-result`),a=new Image;a.alt=`Dein Drachenfoto`,a.src=n;let o=na(`div`,`photo-result-row`),s=na(`a`,`photo-save button`,`Speichern`);s.href=n,s.download=ta,s.addEventListener(`click`,()=>{l.textContent=_n.saved});let c=ra(`secondary`,`Noch eins`);if(c.addEventListener(`click`,k),o.append(s),navigator.canShare?.({files:[t]})){let e=ra(`secondary`,`Teilen`);e.addEventListener(`click`,()=>navigator.share({files:[t]}).catch(()=>{})),o.append(e)}o.append(c);let l=na(`p`,`photo-result-note`,_n.taken);l.setAttribute(`role`,`status`),i.append(a,l,o),r.append(i),_={url:n,panel:i},s.focus()}p.addEventListener(`click`,async()=>{let e=c.querySelector(`canvas`);if(e&&!_){p.disabled=!0;try{let t=o.getBoundingClientRect(),n=g?{video:g.video,mirrored:g.facing()===dn}:{image:s};A(await ea({stage:{width:t.width,height:t.height},backdrop:n,dragon:e,place:h}))}catch(e){console.warn(e),u.textContent=_n.failed}finally{p.disabled=!1}}}),a.addEventListener(`click`,()=>{document.removeEventListener(`visibilitychange`,O),T(),k(),y.destroy(),r.remove(),n()}),document.body.append(r),a.focus({preventScroll:!0})})}var aa=36e5,oa=24*aa,sa={found:25,home:5},ca=e=>Number.isInteger(e)&&e>0?e:0;function la(e){let t=0x811c9dc5;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return t>>>0}function ua(e,t=0){let n=(Number.isFinite(t)?t:0)*60*1e3,r=Math.floor((e-n)/oa);return{day:r,start:r*oa+n}}function da(e){let t=e?.trip&&Number.isInteger(e.trip.day)?e.trip:null,n={};for(let[t,r]of Object.entries(e?.found??{}))ca(r)&&(n[t]=r);return{trip:t,found:n}}function fa(e,t){if(!e)return!1;let n=m(e,t);return n.food>=.5&&n.learning>=.5}function pa(e,t,n,r=0){let{day:i,start:a}=ua(n,r),o={day:i,friendId:null,from:0,until:0,back:null},s=e??[];if(s.length<2||la(`trip ${i}`)%100>=50)return o;let c=a+(11+la(`hour ${i}`)%5)*aa,l=c+4*aa;if(n>=l)return o;let u=s.filter(e=>fa(t?.[e.id],l));if(u.length===0)return o;let d=e=>la(`${i} ${e.id}`),[f]=[...u].sort((e,t)=>d(e)-d(t)||String(e.id).localeCompare(String(t.id)));return{day:i,friendId:f.id,from:c,until:l,back:null}}function ma(e,t,n,r,i=0){let a=da(e),o=null,{day:s}=ua(r,i);return a.trip?.friendId!=null&&!a.trip.back&&(r>=a.trip.until||a.trip.day!==s)&&(o=a.trip.friendId,a={...a,trip:{...a.trip,back:`home`}}),(!a.trip||a.trip.day<s)&&(a={...a,trip:pa(t,n,r,i)}),{book:a,home:o}}function ha(e,t){let n=da(e).trip;return!n||n.friendId==null||n.back?null:t>=n.from&&t<n.until?{friendId:n.friendId,until:n.until}:null}function ga(e,t){let n=da(e);return!n.trip||n.trip.friendId==null||n.trip.friendId!==t||n.trip.back?{book:n,found:!1}:{book:{trip:{...n.trip,back:`found`},found:{...n.found,[t]:ca(n.found[t])+1}},found:!0}}var _a=(e,t)=>ca(da(e).found[t]);function va(e,t={},n={},r=null,a=0){let o=ha(r,a)?.friendId??null,l=e=>{let t=d(n?.[e.id]);return s.filter(e=>t[e.id]).length},u=new Map;for(let t of e??[])u.has(t.species)||u.set(t.species,[]),u.get(t.species).push(t);let f=e=>{let n=u.get(e.id);if(!n)return{known:!1,dragon:{id:e.id,species:e.id,name:e.name,category:e.category,subject:e.subject,seed:ve(e.id)}};let i=n.map(e=>({friend:e,...ge(t?.[e.id])})).sort((e,t)=>t.growth-e.growth)[0];return{known:!0,name:e.name,subject:C[e.subject].name,count:n.length,level:i.level,growth:i.growth,dragon:i.friend,crystals:Math.max(...n.map(l)),discoveries:n.reduce((e,t)=>e+_a(r,t.id),0),away:i.friend.id===o}},p=Object.entries(i).map(([e,{name:t,color:n}])=>({category:e,name:t,color:n,can:j[e]?.can??``,entries:c.filter(t=>t.category===e).map(f)}));return{known:p.reduce((e,t)=>e+t.entries.filter(e=>e.known).length,0),total:c.length,crystals:s.length,pages:p}}var ya=88,ba=(e,t,n)=>{let r=document.createElement(e);return r.className=t,n!=null&&(r.textContent=n),r};function xa(e){try{return I(e.dragon,ya,e.known?{growth:e.growth}:void 0)}catch(t){console.warn(t);let n=ba(`span`,``);return n.innerHTML=oe(e.dragon,ya),n}}function Sa(e,t){let n=ba(`li`,`book-entry${e.known?``:` book-unknown`}`),r=ba(`div`,`book-picture`);if(r.setAttribute(`aria-hidden`,`true`),n.append(r,ba(`h4`,``,e.known?e.name:`???`)),e.known){if(n.append(ba(`p`,`book-about`,`mag ${e.subject}`),ba(`p`,`book-count`,`${e.count===1?`1 Freund`:`${e.count} Freunde`} · Stufe ${e.level}`),Ca(`crystal`,`✨`,ba(`p`,`book-crystals${e.crystals>0?` book-crystals-some`:``}`,` ${e.crystals} von ${t} Glitzerkristallen`))),e.discoveries>0&&n.append(Ca(`compass`,`🧭`,ba(`p`,`book-discoveries`,` ${yn(e.discoveries)}`))),e.away)return n.append(ba(`p`,`book-away`,vn.awayShort)),{item:n,draw:()=>r.append(xa(e))};let i=ba(`button`,`book-photo secondary`,`Foto`);i.type=`button`,i.setAttribute(`aria-label`,`Foto mit ${e.name}`),i.addEventListener(`click`,()=>ia(e.dragon,{growth:e.growth}).then(()=>i.focus())),n.append(i)}else n.append(ba(`p`,`book-about`,`Noch nicht getroffen`));return{item:n,draw:()=>r.append(xa(e))}}var Ca=(e,t,n)=>(n.insertAdjacentHTML(`afterbegin`,ee(e,t)),n);async function wa(){let[e,t,n,r]=await Promise.all([A(`friends`,[]),A(`growth`,{}),A(`adventure`,{}),A(`explore`,null)]),i=va(e,t,n,r,Date.now());return new Promise(e=>{let t=ba(`div`,`book`);T(t,`book`),t.setAttribute(`role`,`dialog`),t.setAttribute(`aria-modal`,`true`),t.setAttribute(`aria-labelledby`,`book-title`);let n=ba(`header`,`book-header`),r=ba(`h2`,``,`Drachenbuch`);r.id=`book-title`;let a=ba(`button`,`book-close secondary`,`Zurück`);a.type=`button`,n.append(r,a),t.append(n,ba(`p`,`book-found`,`${i.known} von ${i.total} Drachenarten gefunden`));let o=[];for(let e of i.pages){let n=ba(`section`,`book-page`);n.style.setProperty(`--kind`,e.color);let r=ba(`ul`,`book-list`);for(let t of e.entries){let{item:e,draw:n}=Sa(t,i.crystals);r.append(e),o.push(n)}n.append(ba(`h3`,``,e.name)),e.can&&n.append(ba(`p`,`book-can`,e.can)),n.append(r),t.append(n)}a.addEventListener(`click`,()=>{t.remove(),e()}),document.body.append(t),a.focus(),(function e(){t.isConnected&&o.length!==0&&(o.shift()(),requestAnimationFrame(e))})()})}var Ta={height:640,upperFloor:300,lowerFloor:560,roomHeight:204,edge:40},Ea={hungry:`pantry`,sick:`nest`,curious:`nook`,happy:`play`},eo=[{id:`mouth`,level:0,x:0,width:300,slots:[],things:[{id:`exit`,x:96},{id:`lectern`,x:222}]},{id:`pantry`,level:0,x:320,width:400,slots:[545,665],things:[{id:`basket`,x:385},{id:`pot`,x:450},{id:`crystals`,x:418,lift:118},{id:`starlamp`,x:610,lift:96}]},{id:`nest`,level:0,x:740,width:400,slots:[810,940,1070],things:[{id:`nest`,x:810},{id:`nest`,x:940},{id:`nest`,x:1070}]},{id:`gate`,level:1,x:60,width:240,slots:[],things:[{id:`gate`,x:170}]},{id:`play`,level:1,x:320,width:400,slots:[520,660],things:[{id:`chest`,x:385}]},{id:`nook`,level:1,x:740,width:400,slots:[990,1092],things:[{id:`slate`,x:830}]},{id:`sea`,level:1,x:1160,width:240,slots:[],things:[{id:`tunnel`,x:1280}]}],to=[{id:`warm`,name:`Goldgelb`,color:`#ffd66b`},{id:`sea`,name:`Meerblau`,color:`#8fe3ff`},{id:`rose`,name:`Rosenrot`,color:`#ffb3d1`}],no=[{id:`play`,kind:`room`,room:`play`,name:`Spielhöhle freiräumen`,cost:2,tasks:2,after:[],looks:to,line:`So viel Platz zum Toben! Schau, die Spielkiste!`},{id:`nook`,kind:`room`,room:`nook`,name:`Lesehöhle hell machen`,cost:3,tasks:2,after:[`play`],looks:to,line:`Jetzt ist es hell. Hier lerne ich gern mit dir!`},{id:`gate`,kind:`passage`,room:`gate`,target:`garden`,name:`Gang zum Garten graben`,cost:6,tasks:3,after:[`play`],looks:[],line:`Riechst du die Blumen? Durch diese Tür geht es in den Garten!`},{id:`sea`,kind:`passage`,room:`sea`,target:`adventure`,level:`sea`,name:`Tunnel in die Tiefe graben`,cost:12,tasks:4,after:[`nook`],looks:[],line:`Hörst du das Rauschen? Da unten liegt ein Meer. Komm, wir gehen auf ein Abenteuer!`}],ro={width:400,gap:20,slots:[80,200,320]},io={exit:`Zur Karte`,basket:`Beerenkorb`,gate:`Zum Garten`,chest:`Spielkiste`,lectern:`Drachenbuch`,slate:`Aufgaben`,tunnel:`Abenteuer`,crystals:`Glitzerkristalle`,starlamp:`Sternenlaterne`},ao={pickDragonToFeed:`Tippe einen Drachen an, dann bekommt er eine Beere!`,pickDragonToLearn:`Tippe erst einen Drachen an. Dann lernen wir zusammen!`,pickDragonToPlay:`Tippe erst einen Drachen an. Dann spielen wir zusammen!`,starLantern:`Die Sternenlaterne von Funkel! Jeden Abend schaut der kleine Stern hier vorbei.`,pickDragonToExplore:`Tippe erst einen Drachen an. Dann gehen wir zusammen los!`,notYet:`Hier kommen wir später hin. Erst ist eine andere Höhle dran!`,digLater:`Wir machen später weiter. Was schon geschafft ist, bleibt!`,cured:`Juhu, ich bin wieder munter! Danke, dass du da bist!`,berriesOutside:`Der Korb ist leer. Draußen an den Büschen wachsen neue Beeren!`,chooseLight:`Geschafft! Wie soll die Laterne leuchten?`},oo={nests:{picture:{art:`world-nests`,eye:[0,2.6,6],fov:58,horizon:.575,sides:[[1.6,0],[2.2,1.1],[6,2.4],[9,40]],wall:-45,shade:`#263a30`},sun:{at:[0,17,-40],size:9,colour:`#ffd873`,full:[1.22,1.14,1],asleep:[.6,.68,.9],sparks:18},frame:{art:`base/arch`,z:4,width:11.5,height:9,y:-.5},things:[{art:`base/hang-5`,x:2.7,z:-6,height:4.4,hang:9.4},{art:`base/hang-1`,x:-1.7,z:-2.5,height:3,hang:6.4},{art:`garden/plant-4`,x:1.9,z:-4.2,height:1.1},{art:`garden/plant-3`,x:-1.8,z:-2.6,height:1}],others:[[-2.95,1.35,-5.9],[2.95,1.35,-5.9]],flight:{outside:{eye:[0,3.4,14],target:[0,3.3,-5]},close:{eye:[0,2.1,1.2],target:[0,1.35,-4]},nest:[1.4,0,-14],front:[-.06,0,-3.9]}}},so=4,co={width:1800,height:640,horizon:250},U=(e,t,...n)=>({id:e,name:t,colors:n}),lo=[{id:`nest`,area:`nest`,name:`Ein Nest bauen`,cost:3,after:[],shape:`nest`,at:[210,470],size:1.3,looks:[U(`straw`,`Stroh`,`#e8c66a`,`#b98c36`),U(`moss`,`Moos`,`#8fc46a`,`#4f8a3c`),U(`feathers`,`Federn`,`#f4eee2`,`#c9b9a0`)],line:`Oh, wie weich! Hier schlafe ich heute.`},{id:`stones`,area:`nest`,name:`Steine ums Nest legen`,cost:5,after:[`nest`],shape:`stones`,at:[210,520],size:1.3,looks:[U(`grey`,`Grau`,`#a9b0b6`,`#7d858c`),U(`sand`,`Sandfarben`,`#e2c9a0`,`#b89a6c`),U(`colorful`,`Bunt`,`#f2a65a`,`#6fb7d8`)],line:`Jetzt rollt mein Nest nicht mehr weg.`},{id:`lantern`,area:`nest`,name:`Eine Laterne aufhängen`,cost:6,after:[`nest`],shape:`lantern`,at:[330,420],size:1.1,looks:[U(`yellow`,`Gelb`,`#ffd75a`,`#c98a1e`),U(`blue`,`Blau`,`#8fd3ff`,`#3a7fb8`),U(`pink`,`Rosa`,`#ffb3d1`,`#c7588c`)],line:`Abends leuchtet es so schön warm.`},{id:`blanket`,area:`nest`,name:`Eine Kuscheldecke`,cost:8,after:[`stones`,`lantern`],shape:`blanket`,at:[100,540],size:1.1,looks:[U(`red`,`Rot gestreift`,`#e8604c`,`#fff1d6`),U(`blue`,`Blau gestreift`,`#4c8fe8`,`#eaf4ff`),U(`green`,`Grün gestreift`,`#5fb760`,`#f1ffd6`)],line:`Zum Picknick ist alles bereit!`},{id:`pond`,area:`pond`,name:`Den Teich sauber machen`,cost:10,after:[`nest`],shape:`pond`,at:[600,520],size:1.5,looks:[U(`clear`,`Klar`,`#8fdcf2`,`#4fa8cf`),U(`turquoise`,`Türkis`,`#6fe0cf`,`#2f9f98`),U(`deep`,`Tiefblau`,`#6fa8f2`,`#2f5fb8`)],line:`Platsch! Das Wasser ist herrlich.`},{id:`reeds`,area:`pond`,name:`Schilf am Ufer`,cost:6,after:[`pond`],shape:`reeds`,at:[480,470],size:1.2,looks:[U(`green`,`Grün`,`#7fbf5a`,`#8a5a2c`),U(`gold`,`Golden`,`#d9c25a`,`#8a5a2c`),U(`dark`,`Dunkel`,`#4f9a6a`,`#5a3a1e`)],line:`Im Schilf kann man sich so gut verstecken.`},{id:`lilies`,area:`pond`,name:`Seerosen pflanzen`,cost:8,after:[`pond`],shape:`lilies`,at:[600,520],size:1.5,looks:[U(`pink`,`Rosa`,`#ff9ec4`,`#5fae5a`),U(`white`,`Weiß`,`#ffffff`,`#5fae5a`),U(`yellow`,`Gelb`,`#ffe066`,`#5fae5a`)],line:`Ich zähle jeden Tag die Blüten.`},{id:`bridge`,area:`pond`,name:`Einen Steg bauen`,cost:12,after:[`reeds`,`lilies`],shape:`bridge`,at:[700,470],size:1.3,looks:[U(`wood`,`Holz`,`#c9955a`,`#8a5a2c`),U(`red`,`Rot`,`#e0604c`,`#9a2f24`),U(`white`,`Weiß`,`#f4f1ea`,`#b3ab9c`)],line:`Vom Steg aus sehe ich die Fische.`},{id:`fountain`,area:`pond`,name:`Ein Springbrunnen`,cost:15,after:[`bridge`],shape:`fountain`,at:[600,500],size:1.1,looks:[U(`stone`,`Stein`,`#c5ccd2`,`#8c969e`),U(`shell`,`Muschel`,`#ffd9c2`,`#d99a7a`),U(`gold`,`Gold`,`#ffd75a`,`#c98a1e`)],line:`Es plätschert! Hörst du das?`},{id:`flowers`,area:`meadow`,name:`Blumen säen`,cost:8,after:[`pond`],shape:`flowers`,at:[960,520],size:1.4,looks:[U(`red`,`Rot`,`#ff6b6b`,`#ffd75a`),U(`yellow`,`Gelb`,`#ffd75a`,`#ff9f43`),U(`purple`,`Lila`,`#b78cff`,`#ffe066`)],line:`Riech mal! Die ganze Wiese duftet.`},{id:`path`,area:`meadow`,name:`Einen Weg legen`,cost:10,after:[`flowers`],shape:`path`,at:[960,590],size:1.5,looks:[U(`gravel`,`Kies`,`#e6dcc8`,`#c4b594`),U(`wood`,`Holz`,`#c9955a`,`#9a6a3a`),U(`stone`,`Stein`,`#b9c0c6`,`#8c969e`)],line:`Jetzt bleiben meine Pfoten sauber.`},{id:`bush`,area:`meadow`,name:`Einen Blütenbusch pflanzen`,cost:10,after:[`flowers`],shape:`bush`,at:[1090,440],size:1.3,looks:[U(`pink`,`Rosa`,`#ff9ec4`,`#4f9a4a`),U(`white`,`Weiß`,`#ffffff`,`#4f9a4a`),U(`orange`,`Orange`,`#ffa94d`,`#4f9a4a`)],line:`Schau, die Schmetterlinge kommen schon!`},{id:`bench`,area:`meadow`,name:`Eine Bank aufstellen`,cost:12,after:[`path`],shape:`bench`,at:[860,450],size:1.2,looks:[U(`wood`,`Holz`,`#c9955a`,`#8a5a2c`),U(`green`,`Grün`,`#6fbf73`,`#3f7a44`),U(`blue`,`Blau`,`#6fa8f2`,`#2f5fb8`)],line:`Setz dich zu mir. Hier ist Platz für zwei.`},{id:`arch`,area:`meadow`,name:`Ein Rosenbogen`,cost:15,after:[`bush`,`bench`],shape:`arch`,at:[980,440],size:1.3,looks:[U(`red`,`Rote Rosen`,`#ff5c7a`,`#5fae5a`),U(`yellow`,`Gelbe Rosen`,`#ffd75a`,`#5fae5a`),U(`white`,`Weiße Rosen`,`#ffffff`,`#5fae5a`)],line:`Durch den Bogen gehe ich jeden Morgen.`},{id:`tree`,area:`tree`,name:`Den alten Baum pflegen`,cost:12,after:[`flowers`],shape:`tree`,at:[1330,470],size:1.6,looks:[U(`green`,`Sommergrün`,`#5fae5a`,`#3f8a44`),U(`autumn`,`Herbstbunt`,`#f2a03d`,`#d9652a`),U(`blossom`,`Voller Blüten`,`#ffc2dc`,`#f58fb8`)],line:`Der Baum ist älter als alle Drachen.`},{id:`ladder`,area:`tree`,name:`Eine Leiter bauen`,cost:10,after:[`tree`],shape:`ladder`,at:[1385,470],size:1.3,looks:[U(`wood`,`Holz`,`#c9955a`,`#8a5a2c`),U(`rope`,`Seil`,`#e8d9a8`,`#b89a5c`),U(`red`,`Rot`,`#e0604c`,`#9a2f24`)],line:`Ich könnte ja fliegen. Aber klettern macht Spaß!`},{id:`house`,area:`tree`,name:`Das Baumhaus bauen`,cost:20,after:[`ladder`],shape:`house`,at:[1330,300],size:1.3,looks:[U(`red`,`Rotes Dach`,`#e0604c`,`#e8c99a`),U(`blue`,`Blaues Dach`,`#4c8fe8`,`#e8c99a`),U(`green`,`Grünes Dach`,`#5fb760`,`#e8c99a`)],line:`Von hier oben sehe ich den ganzen Garten!`},{id:`swing`,area:`tree`,name:`Eine Schaukel`,cost:12,after:[`tree`],shape:`swing`,at:[1250,400],size:1.2,looks:[U(`wood`,`Holzbrett`,`#c9955a`,`#e8d9a8`),U(`tyre`,`Reifen`,`#4a4f57`,`#e8d9a8`),U(`red`,`Rot`,`#e0604c`,`#e8d9a8`)],line:`Huiii! Schubst du mich an?`},{id:`flag`,area:`tree`,name:`Eine Fahne aufhängen`,cost:8,after:[`house`],shape:`flag`,at:[1375,215],size:1.1,looks:[U(`star`,`Gelb`,`#ffd75a`,`#ff9f43`),U(`sky`,`Himmelblau`,`#8fd3ff`,`#4c8fe8`),U(`berry`,`Beerenrot`,`#ff6b8a`,`#c7385c`)],line:`Jetzt weiß jeder: Hier wohnen Drachen.`},{id:`beds`,area:`berries`,name:`Beete bauen`,cost:10,after:[`tree`],shape:`beds`,at:[1620,550],size:1.3,looks:[U(`wood`,`Holzrahmen`,`#c9955a`,`#6a4a2c`),U(`stone`,`Steinrahmen`,`#b9c0c6`,`#6a4a2c`),U(`wicker`,`Flechtrahmen`,`#e2c98a`,`#6a4a2c`)],line:`In der Erde kribbelt es schon.`},{id:`berrybush`,area:`berries`,name:`Beerensträucher pflanzen`,cost:12,after:[`beds`],shape:`berrybush`,at:[1620,520],size:1.3,looks:[U(`raspberry`,`Himbeeren`,`#ff5c7a`,`#4f9a4a`),U(`blueberry`,`Blaubeeren`,`#5c7cff`,`#4f9a4a`),U(`blackberry`,`Brombeeren`,`#6a3fa0`,`#4f9a4a`)],line:`Mmmh! Eine für dich, zwei für mich.`},{id:`fence`,area:`berries`,name:`Einen Zaun bauen`,cost:10,after:[`beds`],shape:`fence`,at:[1620,440],size:1.4,looks:[U(`wood`,`Holz`,`#d9a86a`,`#9a6a3a`),U(`white`,`Weiß`,`#f7f4ec`,`#bdb5a4`),U(`green`,`Grün`,`#7fc47f`,`#3f7a44`)],line:`Die Schnecken müssen jetzt draußen bleiben.`},{id:`basket`,area:`berries`,name:`Ein Erntekorb`,cost:8,after:[`berrybush`,`fence`],shape:`basket`,at:[1500,580],size:1.1,looks:[U(`wicker`,`Weide`,`#e2b96a`,`#a87a34`),U(`red`,`Rot`,`#e0604c`,`#9a2f24`),U(`blue`,`Blau`,`#6fa8f2`,`#2f5fb8`)],line:`Der Garten ist fertig. Danke, dass du mir geholfen hast!`}],uo=6,fo=40,po=.6;function mo({deltaX:e,deltaY:t,deltaMode:n},r){return Math.abs(e)>=Math.abs(t)?0:t*[1,fo,r][n]}var ho=(e,t)=>({ArrowLeft:-1,ArrowRight:1}[e]??0)*t*po;function go(e,t){let n=null,r=null,i=!1,a=window.matchMedia?.(`(prefers-reduced-motion: reduce)`),o=()=>e.scrollWidth-e.clientWidth,s=t=>{n=Math.max(0,Math.min(o(),(n??e.scrollLeft)+t)),e.scrollTo({left:n,behavior:a?.matches?`instant`:`smooth`})},c=()=>{n=null},l=n=>{let r=n.ctrlKey?0:mo(n,e.clientWidth);!r||!t()||o()<=0||(n.preventDefault(),s(r))},u=n=>{let r=ho(n.key,e.clientWidth);!r||n.defaultPrevented||n.altKey||n.ctrlKey||n.metaKey||!t()||!k()?.contains(e)||(n.preventDefault(),s(r))},d=n=>{i=!1,n.pointerType!==`mouse`||n.button!==0||!t()||o()<=0||n.target.closest(`button`)?.hasPointerCapture(n.pointerId)||(r={x:n.clientX,from:e.scrollLeft})},f=n=>{if(!r)return;if(!t()||!(n.buttons&1)){p();return}let a=n.clientX-r.x;!i&&Math.abs(a)<uo||(i=!0,e.style.cursor=`grabbing`,e.scrollTo({left:r.from-a,behavior:`instant`}))},p=()=>{r=null,m(),setTimeout(()=>{i=!1})},m=()=>{e.style.cursor=o()>0?`grab`:``},h=[[e,`wheel`,l,{passive:!1}],[e,`scrollend`,c],[e,`pointerenter`,m],[e,`pointerdown`,d],[e,`click`,e=>{i&&(e.stopPropagation(),e.preventDefault())},!0],[e,`dragstart`,e=>e.preventDefault()],[window,`pointermove`,f],[window,`pointerup`,p],[window,`pointercancel`,p],[window,`keydown`,u]];for(let[e,t,n,r]of h)e.addEventListener(t,n,r);return()=>{for(let[e,t,n,r]of h)e.removeEventListener(t,n,r)}}var _o=new Set,vo=(e,t)=>{e.style.backgroundImage=`url("${t}")`};function yo(e,t,n,r=vo){let i=F(t),a=new Image;return _o.has(i)?(r(e,i),e):(e.innerHTML=n,a.onload=()=>{_o.add(i),e.replaceChildren(),r(e,i)},a.src=i,e)}function bo(e,t){let n=new Image;return n.className=e,n.alt=``,n.draggable=!1,n.onerror=()=>n.remove(),n.src=F(t),n}function xo(e){let t=typeof ScrollTimeline==`function`,n=[],r=[],i=!1,a=()=>{if(i)return;let t=e.scrollWidth-e.clientWidth,r=t>0?e.scrollLeft/t:0;for(let{node:e,from:t,to:i}of n)e.style.transform=`translate3d(${t+(i-t)*r}px, 0, 0)`};t||e.addEventListener(`scroll`,a,{passive:!0});let o=go(e,()=>!i),s=()=>{for(let e of r)e.cancel();a(),r=!t||i?[]:n.map(({node:t,from:n,to:r})=>t.animate([{transform:`translate3d(${n}px, 0, 0)`},{transform:`translate3d(${r}px, 0, 0)`}],{fill:`both`,timeline:new ScrollTimeline({source:e,axis:`x`})}))};return{set(e){n=e,s()},hold(){i=!0,s()},release(){i=!1,s()},stop(){o();for(let e of r)e.cancel();e.removeEventListener(`scroll`,a)}}}var So=(e,t,n)=>e+Math.max(0,t-e)*n,Co=(e,t,n)=>({from:0,to:-Math.max(0,t-e)*n||0});function wo({x:e,width:t,view:n,scene:r,depth:i}){let a=Math.max(0,r-n),o=r=>a?(r+n/2-e-t/2)*i:0;return{from:o(0),to:o(a),reach:(n+t)/2*i}}function To(e,t){let n=e*(1-1/t);return n<1?1/(1-n):1/0}var Eo=({speed:e,scale:t,pan:n,mid:r,start:i,rest:a=i})=>r+(i-n*e-r)*t-a,es=e=>no.find(t=>t.id===e);function ts(e){let t={},n={};for(let r of no){let i=e?.done?.[r.id];(i===!0?r.looks.length===0:r.looks.some(e=>e.id===i))&&(t[r.id]=i);let a=e?.dug?.[r.id];!t[r.id]&&Number.isInteger(a)&&a>0&&(n[r.id]=Math.min(a,r.tasks))}return{done:t,dug:n}}var ns=e=>no.reduce((t,n)=>t+(e.done[n.id]?n.cost:0),0),rs=(e,t)=>Math.max(0,e-ns(t)),is=(e,t)=>!!es(t)&&!e.done[t]&&es(t).after.every(t=>e.done[t]),as=(e,t)=>Math.max(0,(es(t)?.tasks??0)-(e.done[t]?1/0:e.dug[t]??0));function os(e,t){return!is(e,t)||as(e,t)===0?e:{done:e.done,dug:{...e.dug,[t]:(e.dug[t]??0)+1}}}function ss(e,t,n,r){let i=es(n);return!i||!is(e,n)||as(e,n)>0||rs(t,e)<i.cost?!1:i.looks.length===0?r===!0:i.looks.some(e=>e.id===r)}function cs(e,t,n,r){if(!ss(e,t,n,r))return e;let i={...e.dug};return delete i[n],{done:{...e.done,[n]:r},dug:i}}function ls(e,t){let n=e&&typeof e==`object`?Object.values(e):[];return t.map(e=>n.some(t=>d(t)[e]===!0))}var us=e=>new Set(no.filter(t=>!e.done[t.id]).map(e=>e.room));function ds(e){let t={};for(let n of no){let r=n.looks.find(t=>t.id===e.done[n.id]);r&&(t[n.room]=r.color)}return t}var fs=e=>Math.round(e*10)/10,W=(e,t,n,r,i,a=``)=>`<ellipse cx="${fs(e)}" cy="${fs(t)}" rx="${fs(n)}" ry="${fs(r)}" fill="${i}"${a}/>`,G=(e,t,n,r,i=``)=>W(e,t,n,n,r,i),ps=(e,t,n,r,i,a=0,o=``)=>`<rect x="${fs(e)}" y="${fs(t)}" width="${fs(n)}" height="${fs(r)}" rx="${a}" fill="${i}"${o}/>`,ms=(e,t,n=``)=>`<path d="${e}" fill="${t}"${n}/>`,hs=(e,t,n,r=``)=>`<path d="${e}" fill="none" stroke="${t}" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round"${r}/>`,gs=(e,t)=>Array.from({length:e},(n,r)=>t(r,e>1?r/(e-1):0)).join(``),_s=`rgb(20 50 30 / 0.22)`,vs=`#8a5a2c`,ys=`#4f9a4a`,bs=[{id:`sky`,art:`garden/sky`,speed:.1,top:0,height:400},{id:`far`,art:`garden/trees-far`,speed:.42,top:88,height:180},{id:`trees`,art:`garden/trees`,speed:.74,top:-68,height:336}],xs=1.3,Ss=[{art:`garden/plant-1`,x:14,height:170},{art:`garden/plant-4`,x:565,height:96},{art:`garden/plant-3`,x:1062,height:92,turned:!0},{art:`garden/plant-2`,x:1306,height:118},{art:`garden/plant-1`,x:1650,height:104,turned:!0},{art:`garden/plant-3`,x:2190,height:165}],Cs=.14,{width:ws,height:Ts,horizon:Es}=co,ec=(e,t,n)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${e} ${ws} ${t}" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${n}</svg>`;function tc(){let e=Object.fromEntries(bs.map(e=>[e.id,[e.top,e.height]]));return{sky:ec(...e.sky,gs(4,e=>W(180+e*470,70+e%2*36,90,22,`#ffffff`,` opacity="0.75"`)+W(240+e*470,84+e%2*36,70,18,`#ffffff`,` opacity="0.75"`))),far:ec(...e.far,gs(7,e=>W(120+e*270,Es+6,190,70+e%3*22,e%2?`#8fc487`:`#7db87c`))),trees:ec(...e.trees,gs(19,e=>ps(34+e*96,Es-24,12,50,`#7a5a3a`)+G(40+e*96,Es-42-e%3*16,46+e%4*8,e%2?`#5f9f5a`:`#4f8f52`))),lawn:ec(0,Ts,`<defs><linearGradient id="garden-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d77a"/><stop offset="1" stop-color="#6fb35a"/></linearGradient></defs>`+ps(0,Es+4,ws,26,`#c9bfae`)+gs(37,e=>ps(e*50-e%2*12,Es+4+e%2*13,46,11,e%3?`#b9ae9c`:`#d6cdbd`,3))+ps(0,Es+28,ws,Ts-Es-28,`url(#garden-grass)`)+gs(60,e=>hs(`M${e*173%ws} ${Es+60+e*97%(Ts-Es-80)}l-4 -12m4 12l5 -11`,`#5fa351`,2.5,` opacity="0.6"`)))}}var nc=e=>lo.find(t=>t.id===e);function rc(e){let t={},n=e&&typeof e.done==`object`&&e.done?e.done:{};for(let e of lo)Object.hasOwn(n,e.id)&&e.looks.some(t=>t.id===n[e.id])&&(t[e.id]=n[e.id]);return{done:t}}var ic=e=>lo.reduce((t,n)=>t+(e.done[n.id]?n.cost:0),0),ac=(e,t)=>Math.max(0,y(e)-ic(t)),oc=e=>lo.filter(t=>!e.done[t.id]&&t.after.every(t=>e.done[t])),sc=e=>lo.filter(t=>e.done[t.id]).length,cc=e=>sc(e)===lo.length;function lc(e,t,n,r){return function(e,t,n,r){let i=nc(n);return!!i&&oc(e).includes(i)&&i.looks.some(e=>e.id===r)&&ac(t,e)>=i.cost}(e,t,n,r)?{done:{...e.done,[n]:r}}:e}var uc=e({blanket:()=>mc,lantern:()=>pc,nest:()=>dc,stones:()=>fc}),dc=(e,t)=>W(0,2,62,14,_s)+W(0,-14,58,24,t)+W(0,-22,50,17,e)+W(0,-20,34,9,t,` opacity="0.55"`)+gs(9,(e,n)=>hs(`M${-52+n*104} ${-10+Math.sin(e*2.1)*5}l${10-e%3*9} -9`,t,3)),fc=(e,t)=>gs(9,(n,r)=>{let i=Math.PI*(.05+r*.9),a=Math.cos(i)*80,o=4+Math.sin(i)*20;return W(a,o+3,11,4,_s)+W(a,o-4,11+n%3*2,8+n%2*2,n%2?e:t)+W(a-3,o-7,4,2.5,`#ffffff`,` opacity="0.45"`)}),pc=(e,t)=>W(0,2,16,5,_s)+ps(-3,-120,6,120,vs,3)+hs(`M0 -118q22 -8 26 14`,vs,5)+G(26,-78,26,e,` opacity="0.3"`)+ps(15,-100,22,6,t,3)+ps(16,-94,20,30,e,6)+ps(15,-64,22,6,t,3)+W(26,-80,5,9,`#ffffff`,` opacity="0.8"`),mc=(e,t)=>ms(`M-60 -6L-30 -34L62 -26L36 8Z`,e)+gs(4,e=>ms(`M${-48+e*26} ${-16-e*2}l12 -11l10 1l-12 11z`,t))+G(22,-24,9,`#c98a4a`)+W(22,-27,9,5,`#e8b56a`)+G(-8,-14,6,`#ff5c7a`)+G(0,-10,6,`#ff5c7a`)+hs(`M-4 -18l2 -6`,`#4f9a4a`,2),hc=e({bridge:()=>yc,fountain:()=>bc,lilies:()=>vc,pond:()=>gc,reeds:()=>_c}),gc=(e,t)=>W(0,0,112,44,`#b9a47a`)+W(0,0,104,39,t)+W(0,-3,98,34,e)+hs(`M-60 -8q14 -7 28 0`,`#ffffff`,3,` opacity="0.6"`)+hs(`M20 10q16 -7 32 0`,`#ffffff`,3,` opacity="0.5"`)+gs(7,(e,t)=>W(-100+t*200,30-Math.abs(t-.5)*50+e%2*6,10,6,`#c9cfd4`)),_c=(e,t)=>W(0,2,40,7,_s)+gs(7,(n,r)=>{let i=-30+r*60,a=-70-n%3*16,o=(n%2?1:-1)*6;return hs(`M${i} 0q${o} ${a/2} ${o*1.5} ${a}`,e,4)+(n%2?``:ps(i+o*1.5-4,a-4,8,20,t,4))}),vc=(e,t)=>gs(4,n=>{let r=[-58,-12,34,66][n],i=[4,14,-6,10][n];return W(r,i,17,8,t)+ms(`M${r} ${i}l17 -4l-2 8z`,`#00000022`)+gs(5,t=>W(r+Math.cos(t*1.26)*5,i-5+Math.sin(t*1.26)*2.5,5,3.2,e))+G(r,i-6,2.5,`#ffd75a`)}),yc=(e,t)=>W(0,4,70,8,_s)+ms(`M-70 0q70 -46 140 0l0 10q-70 -44 -140 0z`,t)+gs(8,(t,n)=>ps(-64+n*120,-5-Math.sin(n*Math.PI)*22,12,7,e,2))+gs(5,(e,n)=>ps(-66+n*128,-32-Math.sin(n*Math.PI)*22,4,28,t,2))+hs(`M-64 -30q64 -46 128 0`,t,4),bc=(e,t)=>W(0,0,34,11,t)+W(0,-3,30,8,`#bfeaf7`)+ps(-6,-40,12,38,e,4)+W(0,-40,20,7,t)+W(0,-42,16,4,`#bfeaf7`)+gs(5,(e,t)=>hs(`M0 -46q${-26+t*52} -34 ${-36+t*72} 40`,`#ffffff`,2.5,` opacity="0.75"`))+G(0,-66,4,`#ffffff`,` opacity="0.9"`),xc=e({arch:()=>el,bench:()=>Ec,bush:()=>Tc,flowers:()=>Cc,path:()=>wc}),Sc=(e,t,n,r,i)=>hs(`M${e} ${t}l0 ${n*3.4}`,ys,2.5)+gs(5,i=>G(e+Math.cos(i*1.26)*n,t+Math.sin(i*1.26)*n,n*.72,r))+G(e,t,n*.6,i),Cc=(e,t)=>gs(16,n=>Sc(-105+n*53%210,-34+n*29%44,5+n%3,n%4==3?`#ffffff`:e,t)),wc=(e,t)=>gs(9,(n,r)=>{let i=-120+r*240,a=Math.sin(r*Math.PI*1.5)*14;return W(i,a,19,9,t)+W(i-1,a-2,16,7,e)}),Tc=(e,t)=>W(0,3,52,10,_s)+G(-26,-26,30,t)+G(24,-24,32,t)+G(0,-48,34,t)+G(-8,-40,26,`#6fbf5f`,` opacity="0.6"`)+gs(11,t=>G(-40+t*37%82,-66+t*23%56,6,e)+G(-40+t*37%82,-66+t*23%56,2,`#ffe066`)),Ec=(e,t)=>W(0,3,54,8,_s)+ps(-44,-22,6,24,t,2)+ps(38,-22,6,24,t,2)+ps(-50,-30,100,9,e,4)+ps(-46,-62,5,34,t,2)+ps(41,-62,5,34,t,2)+ps(-50,-62,100,8,e,4)+ps(-50,-48,100,8,e,4),el=(e,t)=>W(0,3,60,8,_s)+hs(`M-46 0l0 -70q46 -62 92 0l0 70`,`#b98c5a`,7)+hs(`M-46 0l0 -70q46 -62 92 0l0 70`,t,4,` stroke-dasharray="10 9"`)+gs(13,(t,n)=>{let r=Math.PI*(1+n),i=Math.cos(r)*46,a=n<.2||n>.8?-70+Math.abs(n-.5)*2*40-20:-70+Math.sin(r)*38;return G(i,a,7,e)+G(i-2,a-2,3,`#ffffff`,` opacity="0.5"`)}),tl=e({flag:()=>ol,house:()=>il,ladder:()=>rl,swing:()=>al,tree:()=>nl}),nl=(e,t)=>W(0,4,70,12,_s)+ms(`M-20 0q8 -60 -4 -130l48 0q-12 70 -4 130z`,vs)+ms(`M-2 0q6 -60 -2 -130l16 0q-6 70 0 130z`,`#a87442`)+hs(`M-10 -90q-40 -20 -56 -46`,vs,12)+hs(`M16 -96q40 -24 50 -54`,vs,11)+G(-60,-150,44,t)+G(58,-156,46,t)+G(0,-190,60,t)+G(-28,-160,44,e)+G(34,-170,46,e)+G(2,-208,42,e)+gs(8,e=>G(-58+e*41%118,-214+e*31%70,7,`#ffffff`,` opacity="0.22"`)),rl=(e,t)=>ps(-13,-128,5,130,t,2)+ps(8,-128,5,130,t,2)+gs(8,t=>ps(-12,-14-t*15,24,5,e,2)),il=(e,t)=>ps(-64,-6,128,10,vs,3)+ps(-50,-66,100,62,t,4)+ms(`M-64 -62L0 -112L64 -62Z`,e)+ms(`M-64 -62L0 -112L0 -100L-50 -62Z`,`#ffffff`,` opacity="0.25"`)+ps(-12,-42,24,38,vs,4)+G(6,-22,2.5,`#ffd75a`)+G(-32,-40,10,`#bfeaf7`)+G(32,-40,10,`#bfeaf7`)+hs(`M-32 -50l0 20M-42 -40l20 0M32 -50l0 20M22 -40l20 0`,vs,2.5),al=(e,t)=>hs(`M-14 -110l-4 84M14 -110l4 84`,t,3)+ps(-24,-30,48,9,e,4)+W(0,4,26,5,_s),ol=(e,t)=>ps(-2,-70,4,70,vs,2)+ms(`M2 -70q22 -10 44 2q-22 10 -44 26z`,e)+G(16,-52,5,t),sl=e({basket:()=>dl,beds:()=>cl,berrybush:()=>ll,fence:()=>ul}),cl=(e,t)=>gs(2,n=>{let r=-6+n*38;return W(0,r+14,92,10,_s)+ps(-90,r-12,180,26,e,6)+ps(-82,r-8,164,16,t,4)+gs(7,(e,t)=>hs(`M${-70+t*140} ${r}q-4 -10 -8 -8M${-70+t*140} ${r}q4 -11 8 -8`,`#6fbf5f`,3))}),ll=(e,t)=>gs(3,n=>{let r=-62+n*62;return G(r-12,-22,20,t)+G(r+12,-24,22,t)+G(r,-42,22,t)+G(r-4,-36,15,`#6fbf5f`,` opacity="0.6"`)+gs(7,t=>G(r-22+t*17%44,-52+t*13%36,4.5,e)+G(r-23+t*17%44,-53+t*13%36,1.5,`#ffffff`,` opacity="0.7"`))}),ul=(e,t)=>W(0,3,104,6,_s)+ps(-104,-34,208,6,t,3)+ps(-104,-16,208,6,t,3)+gs(11,(t,n)=>ms(`M${-104+n*196} 0l0 -42l6 -8l6 8l0 42z`,e)),dl=(e,t)=>W(0,3,34,6,_s)+hs(`M-24 -26q24 -40 48 0`,t,5)+ms(`M-30 -26L30 -26L22 0L-22 0Z`,e)+hs(`M-28 -18l56 0M-25 -9l50 0`,t,2.5)+gs(6,e=>G(-20+e*8,-29-e%2*4,6,e%3?`#ff5c7a`:`#5c7cff`))+ms(`M-2 -38l6 -6l2 7z`,ys),fl={...uc,...hc,...xc,...tl,...sl},pl=new Set([`pond`,`lilies`,`path`,`stones`,`blanket`,`beds`]),ml=(e,t)=>`<g transform="translate(${e.at[0]} ${e.at[1]}) scale(${e.size})">${t}</g>`,hl=[[`bush`,4,92],[`grass`,-34,66],[`reeds`,30,74],[`grass`,14,58]],gl=[...new Set(hl.map(([e])=>e))];function _l(e,t,n,r){let i=n?``:r?(e=>W(0,4,54,11,`rgb(20 50 30 / 0.25)`)+hl.slice(e%2).map(([e,t,n])=>`<image href="${r(e)}" x="${t-n/2}" y="${8-n}" width="${n}" height="${n}"/>`).join(``))(e.at[0]/10):W(0,4,50,12,`rgb(20 50 30 / 0.25)`)+gs(9,(e,t)=>hs(`M${-40+t*80} 4q${(e%2?1:-1)*14} ${-22-e%3*12} ${(e%2?-1:1)*8} ${-40-e%4*9}`,e%2?`#5f8f52`:`#7aa35f`,5))+gs(5,(e,t)=>G(-30+t*60,-22-e%2*14,7,`#8fb46a`)),a=t?G(0,-74,20,`#fff3b0`,` opacity="0.55"`)+ms(`M0 -92l5 12l13 1l-10 8l3 13l-11 -7l-11 7l3 -13l-10 -8l13 -1z`,`#ffd75a`,` stroke="#c98a1e" stroke-width="2" stroke-linejoin="round"`):``;return ml({...e,size:1},i+a)}function vl(e,t){let n=new Set(oc(e).map(e=>e.id)),r=(e,t)=>e.at[1]-t.at[1],i=lo.filter(t=>e.done[t.id]),a=new Set(i.map(e=>e.area)),o=lo.filter(t=>!e.done[t.id]&&t.at[1]>co.horizon+60&&!(pl.has(t.shape)&&t.shape!==`pond`&&t.shape!==`beds`)),s=t=>ml(t,fl[t.shape](...function(e,t){return nc(t)?.looks.find(n=>n.id===e.done[t])??null}(e,t.id).colors)),c=[...i.filter(e=>!pl.has(e.shape)).map(e=>({at:e.at,svg:s(e)})),...o.map(e=>({at:e.at,svg:_l(e,n.has(e.id),a.has(e.area),t)}))];return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${co.width} ${co.height}" preserveAspectRatio="xMidYMid slice">`+i.filter(e=>pl.has(e.shape)).map(s).join(``)+c.sort(r).map(e=>e.svg).join(``)+`</svg>`}function yl(e,t){let n=ac(e,t);return{balance:n,done:sc(t),total:lo.length,complete:cc(t),steps:oc(t).map(e=>({step:e,affordable:n>=e.cost,missing:Math.max(0,e.cost-n)}))}}var bl=e=>`Dir ${e===1?`fehlt noch 1 Stern`:`fehlen noch ${e} Sterne`}. Löse Aufgaben oder spiele mit deinen Drachen!`,xl=[[330,610],[770,615],[1160,605],[1480,500],[70,470]],Sl=84,Cl=`Der Garten ist ganz zugewachsen. Hilfst du uns, ihn wieder schön zu machen?`,wl=`Der Garten ist fertig und wunderschön. Danke!`,Tl=(e,t,n)=>{let r=document.createElement(e);return r.className=t,n!=null&&(r.textContent=n),r},El=(e,t)=>Object.assign(Tl(`button`,e,t),{type:`button`});function eu(e,t){let n=Tl(`span`,`garden-look-picture`);return n.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-130 -230 260 270" aria-hidden="true">${fl[e.shape](...t.colors)}</svg>`,n}var tu=async()=>Math.max(0,await te()-ns(ts(await A(`base`,null))));function nu(e,t,n){let r=tc();yo(n,`garden/lawn`,r.lawn);let i=bs.map(({id:e,art:t,speed:n,top:i,height:a})=>{let o=yo(Tl(`div`,`garden-layer garden-${e}`),t,r[e]);return o.style.top=`${i/co.height*100}%`,o.style.height=`${a/co.height*100}%`,{node:o,speed:n}}),a=Tl(`div`,`garden-layer garden-front`),o=co.height*.3,s=Ss.map(e=>{let t=bo(`garden-plant`,e.art),n=e.height/(1-Cs);return t.style.height=`${n/o*100}%`,t.style.bottom=`${(e.height-n)/o*100}%`,t.style.transform=`translateX(-50%)${e.turned?` scaleX(-1)`:``}`,a.append(t),{node:t,x:e.x}});e.append(...i.map(e=>e.node),t,a),i.push({node:a,speed:xs});let c=xo(t),l=new ResizeObserver(()=>{e.style.maxWidth=`${t.clientHeight*co.width/co.height}px`;let n=t.clientWidth,r=t.clientHeight/co.height,a=co.width*r;for(let{node:e,speed:t}of i)e.style.width=`${So(n,a,t)}px`;for(let{node:e,x:t}of s)e.style.left=`${t*r}px`;c.set(i.map(({node:e,speed:t})=>({node:e,...Co(n,a,t)})))});return l.observe(t),{leave(){l.disconnect(),c.stop()}}}async function ru(){let e=(await A(`friends`,[])).slice(0,xl.length),t=await tu(),n=rc(await A(`garden`,null));return new Promise(r=>{let i=Tl(`div`,`garden`);i.setAttribute(`role`,`dialog`),i.setAttribute(`aria-modal`,`true`),i.setAttribute(`aria-labelledby`,`garden-title`);let a=Tl(`header`,`garden-header`),o=Tl(`h2`,``,`Drachengarten`);o.id=`garden-title`;let s=Tl(`p`,`garden-stars`),c=El(`garden-close secondary`,`Zurück`);a.append(o,s,c);let l=Tl(`div`,`garden-stage`),u=Tl(`div`,`garden-viewport`),d=Tl(`div`,`garden-scene`);d.style.aspectRatio=`${co.width} / ${co.height}`;let f=Tl(`div`,`garden-picture`),p=Tl(`div`,`garden-lawn`);d.append(p,f),u.append(d);let m=nu(l,u,p),h=Tl(`p`,`garden-say`);h.setAttribute(`role`,`status`);let g=Tl(`div`,`garden-panel`);i.append(a,l,h,g),e.forEach((e,t)=>{let n=Tl(`div`,`garden-dragon`);n.style.left=`${xl[t][0]/co.width*100}%`,n.style.top=`${xl[t][1]/co.height*100}%`;try{n.append(I(e,Sl,{compact:!0,growth:e.growth})),d.append(n)}catch{}});let _,v=e=>F(`sprites/${e}`);Promise.all(gl.map(e=>Object.assign(new Image,{src:v(e)}).decode())).then(()=>{_=v,f.innerHTML=vl(n,_)},()=>{});let y=()=>e.length?`${e[Math.floor(Math.random()*e.length)].name}: `:``,x=e=>u.scrollTo({left:e/co.width*d.offsetWidth-u.clientWidth/2,behavior:`smooth`});function S(){let e=yl(t,n);s.innerHTML=`${ee(`star`,`⭐`)} ${e.balance}`,s.setAttribute(`aria-label`,`${e.balance} Sterne`),f.innerHTML=vl(n,_),g.replaceChildren(),g.append(Tl(`p`,`garden-progress`,`${e.done} von ${e.total} geschafft`)),e.complete&&(h.textContent=wl);for(let{step:t,affordable:n,missing:r}of e.steps){let e=El(n?`garden-step`:`garden-step secondary`,`${t.name} · ${t.cost} ⭐`);e.addEventListener(`click`,()=>{x(t.at[0]),n?C(t):h.textContent=bl(r)}),g.append(e)}}function C(e){h.textContent=`${e.name}: Wie soll es aussehen?`,g.replaceChildren();let r=Tl(`div`,`garden-looks`);for(let i of e.looks){let a=El(`garden-look secondary`,``);a.append(eu(e,i),Tl(`span`,``,i.name)),a.addEventListener(`click`,async()=>{t=await tu(),n=rc(await b(`garden`,null,n=>lc(rc(n),t,e.id,i.id))),S(),n.done[e.id]&&(h.textContent=`${y()}${e.line}`)}),r.append(a)}let i=El(`garden-other secondary`,`Zurück`);i.addEventListener(`click`,()=>{h.textContent=``,S()}),g.append(r,i)}c.addEventListener(`click`,()=>{m.leave(),i.remove(),r()}),document.body.append(i),S(),n.done[lo[0].id]||(h.textContent=Cl);let w=yl(t,n).steps[0];w&&(u.scrollLeft=w.step.at[0]/co.width*d.offsetWidth-u.clientWidth/2)})}var iu={feed:`Mmh, lecker! Danke!`,task:`Juhu, wieder etwas gelernt!`,game:`Das hat Spaß gemacht!`,adventure:`Das war ein tolles Abenteuer!`},au=`Ich bin satt.`,ou=`Du hast noch keinen Drachen-Freund. Geh raus und finde einen!`,su=e=>e>0?`Im Korb: ${e===1?`1 Beere`:`${e} Beeren`}`:`Dein Korb ist leer. Pflücke Beeren an den Büschen auf der Karte!`;async function cu({load:e,update:t,earnStars:n,emit:r}){let[i,o]=await Promise.all([e(`friends`,[]),e(`grade`,1)]),s=await e(`care`,{}),c=await e(`food`,3),l=await e(`growth`,{});async function u(e,n,r,i){let a=ge(l[e.id]).level;return[s,l]=await Promise.all([t(`care`,{},t=>({...t,[e.id]:n(t[e.id]??P(e),i)})),t(`growth`,{},t=>R(t,e.id,r,i))]),f(e.id,a)??iu[r]}async function d(){[s,l]=await Promise.all([e(`care`,{}),e(`growth`,{})])}function f(e,t){let{level:n}=ge(l[e]);return n>t?`Ich bin gewachsen! Jetzt bin ich Stufe ${n}.`:null}function p(e){return M(i,s,e).map(t=>{let n=ge(l[t.friend.id]);return{...t,...n,rested:_e(l,t.friend.id,e)===0,friend:{...t.friend,growth:n.growth}}})}return{grade:o,reload:d,async returned(e,t,n){return await d(),f(e,t)??(n?iu.adventure:``)},residents:p,food:()=>c,async feed(e,n){let i=p(n).find(t=>t.friend.id===e);return i?i.canFeed?c<=0?{fed:!1,says:su(0)}:(c=await t(`food`,3,a),r(`dragon:fed`,{friendId:e}),{fed:!0,says:await u(i.friend,O,`feed`,n)}):{fed:!1,says:au}:{fed:!1,says:``}},async learned(e,t,a,o){let s=i.find(t=>t?.id===e);return!s||t!==`task`&&t!==`game`?``:(await n(t),t===`task`?r(`task:solved`,{friendId:e}):r(`game:won`,{friendId:e,game:o}),u(s,g,t,a))}}}var lu=e=>e===0?Ta.upperFloor:Ta.lowerFloor,uu=Math.max(...eo.map(e=>e.x+e.width));function du(e){let t=uu+ro.gap+Math.floor(e/2)*(ro.width+ro.gap),n=ro.slots.map(e=>t+e);return{id:`nest${e+2}`,level:+(e%2==0),x:t,width:ro.width,slots:n,things:n.map(e=>({id:`nest`,x:e}))}}function fu(e,t=new Set){let n=eo.map(e=>t.has(e.id)?{...e,floor:lu(e.level),closed:!0,slots:[],things:[{id:`rubble`,x:e.x+e.width/2}]}:{...e,floor:lu(e.level),closed:!1}),r=new Map(n.map(e=>[e.id,[...e.slots]])),i=[],a=e=>{let t=r.get(e)?.shift();if(t==null)return null;let i=n.find(t=>t.id===e);return{room:i.id,x:t,floor:i.floor}},o=[];for(let{friend:t,mood:n}of e){let e=Ea[n]??`nest`,r=a(e)??(e===`nest`?null:a(`nest`));r?i.push({id:t.id,...r}):o.push(t.id)}for(let e of o){let t=null;for(let e of n)t??=a(e.id);if(!t){let e={...du(n.length-eo.length),closed:!1};e.floor=lu(e.level),n.push(e),r.set(e.id,[...e.slots]),t=a(e.id)}i.push({id:e,...t})}return{width:Math.max(...n.map(e=>e.x+e.width))+Ta.edge,rooms:n,places:i}}function pu(e,t,n,r,i=()=>0){let a=null,o=r;for(let r of e){let e=Math.hypot(r.x-t,r.floor-i(r)/2-n);e<=o&&(a=r,o=e)}return a}var mu={least:84,most:216},hu=.4,gu=Math.max(...eo.map(e=>e.width))+Ta.edge;function _u({food:e,learning:t,mood:n}){return{berry:n===`hungry`||e<50,slate:n===`curious`||t<50,resting:n===`sick`}}var vu=(e,t)=>e!=null&&e!==`happy`&&t===`happy`,yu=e=>e.find(e=>_u(e).berry);function K(e,t,n){let r=document.createElement(e);return r.className=t,n!=null&&(r.textContent=n),r}var bu=`#8d6f58`,xu=`#a98a70`,Su=`#8cc36c`,Cu=Ta.height,wu=e=>e-Ta.roomHeight,Tu=e=>Math.round(e*10)/10,Eu=e=>{let t=Math.sin(e*12.9898+4.1)*43758.5453;return t-Math.floor(t)};function ed(e){return e.slice(1).map((t,n)=>{let r=e[n-1]??e[n],i=e[n],a=e[n+2]??t;return`C${Tu(i[0]+(t[0]-r[0])/6)} ${Tu(i[1]+(t[1]-r[1])/6)} ${Tu(t[0]-(a[0]-i[0])/6)} ${Tu(t[1]-(a[1]-i[1])/6)} ${Tu(t[0])} ${Tu(t[1])}`}).join(` `)}function td(e){let t=e.id===`mouth`?-60:e.x;return{x:t,y:wu(e.floor),width:e.x+e.width-t,height:Ta.roomHeight+nd}}var nd=6;function rd(e){let{x:t,y:n,width:r,height:i}=td(e),a=n+i,o=e.x+e.level*31,s=Math.max(3,Math.round(r/85)),c=Array.from({length:s},(e,i)=>{let a=(i+.5)/s;return[t+34+a*(r-68),n+3+(1-Math.sin(a*Math.PI))*26+Eu(o+i)*11]}),l=[[t+9,a],[t+3+Eu(o+20)*9,a-58],[t+1+Eu(o+21)*7,a-118],[t+14,n+52],...c,[t+r-14,n+52],[t+r-1-Eu(o+22)*7,a-118],[t+r-3-Eu(o+23)*9,a-58],[t+r-9,a]];return`M${Tu(l[0][0])} ${Tu(l[0][1])} ${ed(l)} Z`}function id(e){let t=Math.max(5,Math.round(e/62)),n=Array.from({length:t-1},(n,r)=>[e-26-(r+1+(Eu(r+60)-.5)*.7)/t*(e-52),Cu-62+Eu(r*3+40)**1.6*52]),r=[[e-20,70],[e-9,190],[e-16,330],[e-7,450],[e-24,Cu-84]],i=[[24,Cu-84],[9,450],[18,330],[10,190],[20,70]];return`M20 70 Q${e/2} 30 ${e-20} 70 ${ed([...r,...n,...i])} Z`}function ad(e){let t=t=>e.rooms.filter(e=>e.level===t).sort((e,t)=>e.x-t.x),n=t(0),r=[n,t(1)].flatMap(e=>e.slice(1).map((t,n)=>({x:(e[n].x+e[n].width+t.x)/2-26,y:t.floor-96,width:52,height:102,round:22}))),i=Ta.upperFloor-14,a=Ta.lowerFloor-Ta.roomHeight+54,o=[n[0].x+n[0].width-40,...n.length>2?[n[2].x+n[2].width-30]:[]].map(e=>({x:e-24,y:i,width:48,height:a-i,round:14}));return[...r,...o.map(e=>({...e,ladder:!0}))]}var od=(e,t)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${e} ${Cu}" preserveAspectRatio="none" aria-hidden="true">${t}</svg>`;function sd(e){return od(e.width,ad(e).filter(e=>e.ladder).map(({x:e,y:t,width:n,height:r})=>{let i=e+n/2,a=Array.from({length:Math.floor((r-12)/15)},(e,n)=>`M${i-13} ${t+12+n*15} h26`).join(` `);return`<rect x="${e-2}" y="${t}" width="${n+4}" height="${Ta.lowerFloor-Ta.roomHeight+20-t}" fill="#3a2a27"/>
            <path d="M${i-13} ${t+2} V${t+r} M${i+13} ${t+2} V${t+r} ${a}" fill="none" stroke="#3a2418" stroke-width="7" stroke-linecap="round"/>
            <path d="M${i-13} ${t+2} V${t+r} M${i+13} ${t+2} V${t+r} ${a}" fill="none" stroke="#c1894f" stroke-width="4" stroke-linecap="round"/>`}).join(``))}var cd=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="base-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a2c"/><stop offset="1" stop-color="#6a4a38"/></linearGradient>
    <radialGradient id="base-lit"><stop offset="0" stop-color="#ffd58a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient></defs>
    <rect width="100" height="100" fill="url(#base-wall)"/><ellipse cx="50" cy="38" rx="46" ry="52" fill="url(#base-lit)"/><rect y="84" width="100" height="16" fill="#8a6850"/></svg>`,ld=290,ud=e=>`<pattern id="base-rock-art" patternUnits="userSpaceOnUse" width="${ld}" height="${ld}"><image href="${e}" width="${ld}" height="${ld}" preserveAspectRatio="none"/></pattern>`;function dd(e,t=`#ffd66b`){let n=wu(e.floor),r=e.x+e.width/2;return`<path d="M${r} ${n+4} v24" stroke="#3a2418" stroke-width="3"/>
        <rect x="${r-9}" y="${n+28}" width="18" height="24" rx="5" fill="${t}" stroke="#3a2418" stroke-width="2.5" data-lantern=""/>
        <rect x="${r-11}" y="${n+24}" width="22" height="6" rx="2" fill="#6e4726"/>`}function fd(e,t={},n=``){let r=e.width,i=id(r),a=e.rooms.map(rd),o=Array.from({length:Math.round(r/46)},(e,t)=>`M${26+t*46} 52 l5 -14 l4 14 l6 -10 l3 10`).join(` `),s=Math.round(r/27),c=Array.from({length:s+1},(e,t)=>{let n=t/s;return[20+n*(r-40),84-Math.sin(n*Math.PI)*18+Eu(t+90)*13]}).reverse(),l=e.rooms.map(e=>{let t=td(e),n=t.y+t.height;return`M${t.x+7} ${n} q${t.width/2-7} ${3+Eu(e.x)*3} ${t.width-14} 0`}).join(` `);return od(r,`<defs>
            ${n?ud(n):``}
            <filter id="base-soft" filterUnits="userSpaceOnUse" x="-80" y="0" width="${r+160}" height="${Cu}"><feGaussianBlur stdDeviation="7"/></filter>
            <clipPath id="base-outline"><path d="${i}"/></clipPath>
            <mask id="base-open" maskUnits="userSpaceOnUse" x="-80" y="0" width="${r+160}" height="${Cu}"><rect x="-80" width="${r+160}" height="${Cu}" fill="#fff"/>
                <path d="${a.join(` `)}" fill="#000"/>${ad(e).filter(e=>e.ladder).map(e=>`<rect x="${e.x}" y="${e.y}" width="${e.width}" height="${e.height}" rx="${e.round}" fill="#000"/>`).join(``)}</mask>
        </defs>
        <path class="base-shade" d="${i}" fill="#10183c"/>
        <g mask="url(#base-open)">
            <path d="${i}" fill="${bu}"/>
            ${n?`<path d="${i}" fill="url(#base-rock-art)"/>`:``}
            <g clip-path="url(#base-outline)"><path d="${a.join(` `)}" fill="none" stroke="#2c1c14" stroke-opacity="0.75" stroke-width="22" filter="url(#base-soft)"/></g>
            <path class="base-shade" d="${i}" fill="#10183c"/>
            <path d="${i}" fill="none" stroke="#3a2418" stroke-width="4" stroke-linejoin="round"/>
        </g>
        <g clip-path="url(#base-outline)" fill="none" stroke-linecap="round"><path d="${a.join(` `)}" stroke="#3a2418" stroke-width="3.5"/>
            <path d="${l}" stroke="#3a2418" stroke-width="10"/><path d="${l}" stroke="${xu}" stroke-width="6"/></g>
        <path d="M20 70 Q${r/2} 30 ${r-20} 70 L${c[0][0]} ${Tu(c[0][1])} ${ed(c)} Z" fill="${Su}" stroke="#3a2418" stroke-width="3" stroke-linejoin="round"/>
        <path d="${o}" fill="none" stroke="#5c9a4a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 12)"/>
        ${e.rooms.filter(e=>!e.closed).map(e=>dd(e,t[e.id])).join(``)}
        <path d="M-10 ${Ta.upperFloor+4} q26 60 6 150 q-14 60 8 130" fill="none" stroke="#b98a4a" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9"/>`)}var pd=e=>Array.from({length:Math.floor((e-120)/118)},(t,n)=>{let r=132+n*118+Eu(n+7)*44,i=(r-20)/(e-40);return{art:`sprites/${[`grass`,`flowers`,`grass`,`bush`][n%4]}`,x:r,y:72-Math.sin(i*Math.PI)*18,size:34+Eu(n+3)*14}}),md=(e,t)=>({art:`adventure/${[`cave-stalagmite`,`cave-crystal-violet`,`cave-stalagmite`,`cave-crystal-blue`][t%4]}`,x:e.x+e.width-32,size:46}),hd=e=>Array.from({length:Math.ceil(e/300)},(e,t)=>({x:60+t*300,y:-22+Eu(t)*26,art:`base/cloud-${1+t%2}`})),gd=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 64" aria-hidden="true"><g fill="#ffffff" opacity="0.8"><ellipse cx="78" cy="40" rx="78" ry="24"/><ellipse cx="110" cy="24" rx="50" ry="22"/></g></svg>`,_d=e=>Array.from({length:Math.ceil(e/310)},(e,t)=>({x:120+t*310,y:556+Eu(t+11)*16,size:84+Eu(t)*34,art:`base/islet-${1+t%2}`})),vd=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" aria-hidden="true"><path d="M0 24 Q60 8 120 24 L94 58 L70 94 L42 64 Z" fill="#9db0bf"/><path d="M0 24 Q60 8 120 24 Q60 34 0 24 Z" fill="#a9cf9a"/></svg>`,yd=e=>Array.from({length:Math.ceil(e/330)},(e,t)=>({x:150+t*330,long:96+t*53%3*30,art:`base/hang-${1+t*2%5}`})),bd=e=>Array.from({length:Math.ceil(e/236)},(e,t)=>({x:30+t*236+Eu(t+5)*60,height:62+Eu(t+2)*26,art:`garden/plant-${1+t*3%4}`,turned:t%2==1}));function xd(e){return e.rooms.filter(e=>!e.closed).map((e,t)=>({x:e.x+50+(e.x*7+t*131)%Math.max(1,e.width-100),top:e.floor-Ta.roomHeight+14,fall:Ta.roomHeight-24,seconds:5+(e.x+t*3)%4,wait:t*1.7%5}))}var Sd=()=>o(new Date().getHours());function Cd(e,t,n){for(let t of e.querySelectorAll(`.base-drip`))t.remove();for(let r of xd(t)){let t=K(`span`,`base-drip`);t.style.cssText=`left:${r.x*n}px;top:${r.top*n}px;--fall:${r.fall*n}px;animation-duration:${r.seconds}s;animation-delay:${r.wait}s`,e.append(t)}}var wd=`stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`,Td=(e,t,n,r,i)=>`<rect x="${e}" y="${t}" width="${n}" height="${r}" rx="4" fill="${i}" ${wd}/>`,Ed=(e,t,n)=>`<path d="M${e} ${t} c-22 -14 -20 -30 -9 -30 q7 0 9 8 q2 -8 9 -8 c11 0 13 16 -9 30 Z" fill="${n}" ${wd}/>`,ef=`<circle cx="0" cy="-28" r="26" fill="#ff6f61" ${wd}/><path d="M-24 -38 q24 -14 48 0 M-24 -18 q24 14 48 0" fill="none" stroke="#fff3d6" stroke-width="5"/>`,tf={pyramid:`${Td(-30,-20,20,18,`#f3c84a`)}${Td(-10,-20,20,18,`#62c7e8`)}${Td(10,-20,20,18,`#9bd66a`)}${Td(-20,-38,20,18,`#ff6f61`)}${Td(0,-38,20,18,`#c79be8`)}${Td(-10,-56,20,18,`#f3c84a`)}`,compare:`<path d="M0 -4 v-46 M-24 -44 h48" fill="none" ${wd}/><path d="M-12 -4 h24" ${wd}/>
        <path d="M-24 -44 l-8 18 h16 Z M24 -44 l-8 22 h16 Z" fill="#fff3d6" ${wd}/><circle cx="-24" cy="-30" r="5" fill="#ff6f61" ${wd}/><circle cx="24" cy="-28" r="7" fill="#62c7e8" ${wd}/>`,articles:`${Td(-30,-26,18,24,`#62c7e8`)}${Td(-9,-26,18,24,`#ff9fb8`)}${Td(12,-26,18,24,`#9bd66a`)}<path d="M-8 -50 h16 l4 10 h-24 Z" fill="#fff3d6" ${wd}/><path d="M-4 -45 h8" stroke="#3a2418" stroke-width="2"/>`,clock:`<circle cx="0" cy="-30" r="26" fill="#6e4726" ${wd}/><circle cx="0" cy="-30" r="20" fill="#fff7e2"/><path d="M0 -30 v-13 M0 -30 l9 6" fill="none" stroke="#3a2418" stroke-width="3.5" stroke-linecap="round"/>`,pairs:`<rect x="-26" y="-50" width="26" height="36" rx="5" fill="#f6efdc" ${wd} transform="rotate(-10 -13 -32)"/><rect x="0" y="-48" width="26" height="36" rx="5" fill="#dff2e6" ${wd} transform="rotate(9 13 -30)"/><circle cx="-13" cy="-32" r="5" fill="#ff6f61"/><circle cx="13" cy="-30" r="5" fill="#ff6f61"/>`,path:`${[[-28,-22],[-8,-22],[-8,-42],[12,-42],[12,-62]].map(([e,t],n)=>Td(e,t,18,18,n===0?`#f3c84a`:n===4?`#9bd66a`:`#62c7e8`)).join(``)}<path d="M-19 -13 h20 v-20 h20 v-20" fill="none" stroke="#fff3d6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,gems:`<rect x="-27" y="-28" width="26" height="26" rx="6" fill="#f6efdc" ${wd}/><rect x="1" y="-28" width="26" height="26" rx="6" fill="#f6efdc" ${wd}/><rect x="-13" y="-56" width="26" height="26" rx="6" fill="#ffe3a8" ${wd}/><circle cx="-14" cy="-15" r="4" fill="#ff6f61"/><circle cx="14" cy="-15" r="4" fill="#ff6f61"/><circle cx="0" cy="-43" r="4" fill="#ff6f61"/>`,bridge:`<path d="M-30 -6 q30 -34 60 0" fill="none" stroke="#7ec8e3" stroke-width="6" opacity="0.6"/><path d="M-32 -30 h64 v10 h-64 Z" fill="#c1894f" ${wd}/><path d="M-11 -30 v10 M11 -30 v10" ${wd}/><path d="M-28 -20 v16 M28 -20 v16" ${wd}/><rect x="-10" y="-52" width="20" height="20" rx="5" fill="#f6efdc" ${wd}/><path d="M-4 -36 l4 -12 l4 12 M-2 -41 h4" fill="none" stroke="#2a2118" stroke-width="2.5"/>`,sentence:`${Td(-32,-40,22,18,`#f7efdc`)}${Td(-8,-26,16,18,`#dff2e6`)}${Td(10,-40,18,18,`#f7efdc`)}<circle cx="30" cy="-8" r="4" fill="#3a2418"/><path d="M-32 -6 h56" fill="none" ${wd}/>`,ride:`<path d="M-26 -4 v-48 h14 v48 M-26 -30 h14 M-26 -16 h14" fill="none" ${wd}/><path d="M-12 -52 q30 6 40 48 h-12 q-8 -28 -28 -34 Z" fill="#ff6f61" ${wd}/>`,lovers:`${Ed(-13,-10,`#ff6f61`)}${Ed(13,-22,`#ff9fb8`)}`,builder:`${Td(-32,-24,16,22,`#9bd66a`)}${Td(16,-24,16,22,`#9bd66a`)}<path d="M-16 -2 q16 -8 32 0" fill="none" stroke="#7ec8e3" stroke-width="6" opacity="0.7"/><path d="M-17 -50 h34 v9 h-34 Z" fill="#c1894f" ${wd}/><path d="M0 -37 v9 M-5 -32 l5 5 5 -5" fill="none" ${wd}/>`,race:`<path d="M-28 -14 q2 -36 54 -40 q-6 10 -8 16 q-8 -2 -12 6 q-8 -3 -13 6 q-9 -1 -21 12 Z" fill="#62c7e8" ${wd}/><path d="M-10 -6 h24 M2 -14 h26" fill="none" ${wd}/>`,ember:`<path d="M-30 -6 q15 -10 30 0 t30 0" fill="none" stroke="#ff8a3c" stroke-width="7" stroke-linecap="round"/><path d="M0 -60 q20 20 14 34 q-4 10 -14 10 q-10 0 -14 -10 q-3 -10 6 -16 q0 8 5 8 q6 -8 3 -26 Z" fill="#ffd66b" ${wd}/>`},nf=e=>tf[e]??ef;Object.keys(tf);var rf=`#9a6a3c`,af=`#6e4726`,of=`#c1894f`,sf=`#e2b858`,cf=`#d8366f`,lf=`stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`,uf=(e,t,n=7)=>`<circle cx="${e}" cy="${t}" r="${n}" fill="${cf}" ${lf}/><circle cx="${e-n*.3}" cy="${t-n*.35}" r="${n*.28}" fill="#ffd0de"/>`,df=[[-14,-46],[2,-50],[16,-45],[-6,-58],[10,-60],[-20,-56],[22,-56],[0,-68]],ff={exit:{width:96,height:130,svg:()=>`<rect x="-5" y="-118" width="10" height="118" rx="4" fill="${af}" ${lf}/>
            <path d="M-44 -92 L-22 -114 H40 V-70 H-22 Z" fill="${of}" ${lf}/>
            <path d="M-26 -92 H24 M-26 -92 l12 -10 M-26 -92 l12 10" fill="none" stroke="#3a2418" stroke-width="4" stroke-linecap="round"/>`},basket:{width:92,height:84,svg:({food:e=0}={})=>`${df.slice(0,Math.min(e,df.length)).map(([e,t])=>uf(e,t)).join(``)}
            <path d="M-34 -44 Q0 -84 34 -44" fill="none" stroke="${af}" stroke-width="6" stroke-linecap="round"/>
            <path d="M-38 -44 H38 L28 -4 Q0 4 -28 -4 Z" fill="${sf}" ${lf}/>
            <path d="M-34 -30 H34 M-31 -16 H31 M-18 -44 L-14 -2 M0 -44 V0 M18 -44 L14 -2" fill="none" stroke="#a9792c" stroke-width="2.5"/>`},pot:{width:70,height:110,svg:()=>`<g class="base-steam" fill="none" stroke="#fff6e6" stroke-width="5" stroke-linecap="round" opacity="0.6">
                <path d="M-10 -58 q-8 -12 0 -24 q8 -12 0 -24"/><path d="M10 -60 q8 -12 0 -24 q-8 -12 0 -24"/></g>
            <path d="M-28 -48 H28 Q34 -8 14 -6 H-14 Q-34 -8 -28 -48 Z" fill="#5f6f7a" ${lf}/>
            <rect x="-32" y="-54" width="64" height="9" rx="4" fill="#7d909c" ${lf}/>
            <path d="M-16 -6 L-22 0 M16 -6 L22 0" stroke="#3a2418" stroke-width="5" stroke-linecap="round"/>
            <ellipse cx="0" cy="0" rx="20" ry="4" fill="#ff9d3c" class="base-glow"/>`},nest:{width:110,height:40,svg:()=>`<ellipse cx="0" cy="-12" rx="50" ry="16" fill="${sf}" ${lf}/>
            <ellipse cx="0" cy="-16" rx="36" ry="9" fill="#b98a32"/>
            <path d="M-40 -8 l10 -8 M-12 -2 l8 -9 M20 -3 l9 -8 M38 -12 l8 -4" stroke="#a9792c" stroke-width="3" stroke-linecap="round"/>`},gate:{width:124,height:176,svg:()=>`<path d="M-52 0 V-92 A52 52 0 0 1 52 -92 V0 Z" fill="${rf}" ${lf}/>
            <path d="M-26 -2 V-136 M0 -2 V-144 M26 -2 V-136" stroke="${af}" stroke-width="3"/>
            <path d="M-52 -60 H52 M-52 -108 H52" stroke="${af}" stroke-width="7"/>
            <circle cx="34" cy="-76" r="6" fill="#f3c84a" ${lf}/>
            <path d="M-56 -96 A56 56 0 0 1 56 -96" fill="none" stroke="#5c9a4a" stroke-width="12" stroke-linecap="round"/>
            ${[[-52,-112,`#ff8fb3`],[-28,-142,`#ffd35a`],[0,-152,`#ff8fb3`],[28,-142,`#fff3f8`],[52,-112,`#ffd35a`]].map(([e,t,n])=>`<circle cx="${e}" cy="${t}" r="9" fill="${n}" ${lf}/><circle cx="${e}" cy="${t}" r="3" fill="#f39a2e"/>`).join(``)}`},chest:{width:104,height:96,svg:()=>`<circle cx="-12" cy="-62" r="17" fill="#ff6f61" ${lf}/><path d="M-27 -68 q15 -8 30 0" fill="none" stroke="#fff3d6" stroke-width="4"/>
            <path d="M22 -52 L40 -92 L48 -64 Z" fill="#62c7e8" ${lf}/><path d="M48 -64 q10 10 2 22" fill="none" stroke="#3a2418" stroke-width="2"/>
            <rect x="-42" y="-44" width="84" height="44" rx="6" fill="${rf}" ${lf}/>
            <path d="M-42 -44 Q0 -60 42 -44" fill="${of}" ${lf}/>
            <rect x="-7" y="-34" width="14" height="16" rx="3" fill="#f3c84a" ${lf}/>
            <path d="M-26 -42 V0 M26 -42 V0" stroke="${af}" stroke-width="5"/>`},lectern:{width:88,height:124,svg:()=>`<path d="M-6 -70 H6 L10 0 H-10 Z" fill="${af}" ${lf}/><rect x="-24" y="-6" width="48" height="8" rx="3" fill="${rf}" ${lf}/>
            <path d="M-38 -74 L38 -92 L38 -80 L-38 -62 Z" fill="${rf}" ${lf}/>
            <path d="M-34 -76 L0 -86 L0 -112 L-34 -102 Z" fill="#fff7e2" ${lf}/><path d="M34 -94 L0 -86 L0 -112 L34 -120 Z" fill="#fff7e2" ${lf}/>
            <path d="M-26 -96 l18 -5 M-26 -88 l18 -5 M8 -104 l18 -4 M8 -96 l18 -4" stroke="#b9a37c" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M20 -92 v22 l5 -6 l5 6 v-24" fill="#e2574c" ${lf}/>`},slate:{width:88,height:112,svg:({learning:e=1}={})=>`<path d="M-30 0 L-18 -96 M30 0 L18 -96" stroke="${af}" stroke-width="6" stroke-linecap="round"/>
            <rect x="-30" y="-98" width="60" height="50" rx="5" fill="#33454b" stroke="${of}" stroke-width="6"/>
            <path d="M-18 -82 h10 m-5 -5 v10 M2 -82 h10 M-18 -64 h36" stroke="#f4f1e4" stroke-width="3" stroke-linecap="round"/>
            ${[`#e2574c`,`#4a90c2`,`#f3c84a`].slice(0,Math.round(e*3)).map((e,t)=>`<rect x="${-24+t*4}" y="${-12-t*11}" width="42" height="11" rx="3" fill="${e}" ${lf}/>`).join(``)}`},bowl:{width:84,height:60,svg:({food:e=0}={})=>`${[[-12,-30],[4,-33],[18,-29],[-2,-42]].slice(0,Math.round(e*4)).map(([e,t])=>uf(e,t,8)).join(``)}
            <path d="M-34 -30 H34 Q30 0 0 0 Q-30 0 -34 -30 Z" fill="#e9dcc3" ${lf}/>
            <path d="M-28 -18 Q0 -8 28 -18" fill="none" stroke="#c9b48e" stroke-width="3"/>`},map:{width:64,height:64,svg:()=>`<path d="M-24 -50 L-8 -56 L8 -50 L24 -56 V-8 L8 -2 L-8 -8 L-24 -2 Z" fill="#f4e3b5" ${lf}/>
            <path d="M-8 -56 V-8 M8 -50 V-2" stroke="#c9b48e" stroke-width="2.5"/>
            <path d="M-16 -20 q8 -14 14 -6 t16 -12" fill="none" stroke="#d8366f" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round"/>
            <path d="M12 -44 l6 6 m0 -6 l-6 6" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/>`},tunnel:{width:120,height:150,svg:()=>`<path d="M-50 0 V-74 A50 56 0 0 1 50 -74 V0 Z" fill="#1d2c3d" ${lf}/>
            <path d="M-38 0 V-70 A38 44 0 0 1 38 -70 V0 Z" fill="#10202e"/>
            <ellipse cx="0" cy="-8" rx="34" ry="9" fill="#3fb6d8" class="base-glow"/>
            <path d="M-22 -10 q8 -6 16 0 M4 -6 q8 -6 16 0" fill="none" stroke="#c9f4ff" stroke-width="3" stroke-linecap="round"/>
            <path d="M-56 0 l10 -14 l12 14 M34 0 l10 -12 l12 12" fill="#8d6f58" ${lf}/>`},rubble:{width:170,height:120,svg:({left:e=1}={})=>{let t=[[-52,0,30,`#7d6656`],[-8,0,38,`#8f7663`],[44,0,30,`#756052`],[-30,-40,28,`#9a826f`],[22,-44,30,`#84705f`],[-4,-82,24,`#a08874`]];return t.slice(0,Math.max(1,Math.ceil(t.length*e))).map(([e,t,n,r])=>`<path d="M${e-n} ${t} L${e-n*.7} ${t-n*1.1} L${e+n*.5} ${t-n*1.3} L${e+n} ${t-n*.3} L${e+n*.8} ${t} Z" fill="${r}" ${lf}/>`).join(``)}},lantern:{width:60,height:80,svg:({color:e=`#ffd66b`}={})=>`<circle cx="0" cy="-34" r="30" fill="${e}" opacity="0.45"/>
            <path d="M0 -78 v12" stroke="#3a2418" stroke-width="3"/><rect x="-13" y="-66" width="26" height="8" rx="3" fill="#6e4726" ${lf}/>
            <rect x="-11" y="-58" width="22" height="34" rx="6" fill="${e}" ${lf}/>`},starlamp:{width:52,height:66,svg:()=>`<circle class="base-starglow" cx="0" cy="-26" r="26" fill="#fff3b0" opacity="0.25"/>
            <path d="M-12 -62 h12 v10" fill="none" ${lf}/><rect x="-7" y="-52" width="14" height="6" rx="2" fill="${rf}" ${lf}/>
            <path d="M0 -46 l6 13 l14 2 l-10 10 l3 14 l-13 -7 l-13 7 l3 -14 l-10 -10 l14 -2 Z" fill="#ffe27a" ${lf}/>
            <circle cx="-3" cy="-26" r="3" fill="#fff" opacity="0.8"/>`},task:{width:30,height:28,svg:()=>`<rect x="-12" y="-25" width="24" height="20" rx="3" fill="#33454b" stroke="${of}" stroke-width="3"/>
            <path d="M-7 -15 h6 m-3 -3 v6 M2 -15 h6" stroke="#f4f1e4" stroke-width="2.2" stroke-linecap="round"/>`},blanket:{width:100,height:52,svg:()=>`<path d="M-46 -4 Q-44 -34 -18 -42 Q12 -50 36 -38 Q47 -30 46 -4 Q0 4 -46 -4 Z" fill="#f2a7b5" ${lf}/>
            <path d="M-30 -36 Q-34 -18 -32 -2 M-6 -45 Q-8 -22 -6 0 M20 -44 Q22 -22 22 -1" stroke="#fde6c8" stroke-width="5" stroke-linecap="round" fill="none"/>
            <path d="M-44 -18 Q0 -10 45 -18" stroke="#fde6c8" stroke-width="4" fill="none"/>
            <path d="M8 -30 l2.6 5.2 5.8 .8 -4.2 4 1 5.8 -5.2 -2.8 -5.2 2.8 1 -5.8 -4.2 -4 5.8 -.8 Z" fill="#ffe08a" stroke="#3a2418" stroke-width="1.5"/>`},berry:{width:28,height:28,svg:()=>uf(0,-13,11)},crystals:{width:104,height:50,svg:({found:e=[!1,!1,!1,!1]}={})=>{let t=[`#8fe3ff`,`#ffb3d1`,`#c9a2f2`,`#a8e88f`,`#ffd66b`],n=88/e.length;return`<path d="M-48 -8 H48 l-6 8 H-42 Z" fill="${rf}" ${lf}/><path d="M-36 0 v6 M36 0 v6" ${lf}/>
                ${e.map((e,r)=>{let i=-44+n*(r+.5),a=Math.min(9,n*.4);return e?`<path d="M${i} -44 l${a} 12 l${-a*.55} 24 h${-a*.9} l${-a*.55} -24 Z" fill="${t[r%t.length]}" ${lf}/><path d="M${i-a} -32 h${a*2} M${i} -44 v36" stroke="#fff" stroke-width="1.5" opacity="0.7"/>`:`<ellipse cx="${i}" cy="-10" rx="7" ry="2.5" fill="#3a2418" opacity="0.3"/>`}).join(``)}`}},toy:{width:64,height:68,svg:({game:e}={})=>nf(e)}};function pf(e,t){let n=ff[e];return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-n.width/2} ${-n.height} ${n.width} ${n.height+6}" aria-hidden="true">${n.svg(t)}</svg>`}var mf=({kind:e,id:t})=>({berry:()=>pf(`berry`),task:()=>pf(`slate`),adventure:()=>pf(`map`),game:()=>pf(`toy`,{game:t})})[e](),hf=10;function gf(e,{screen:t,canCarry:n,dropped:r}){let i=null,a=null,o=!1,s=e=>{a.style.left=`${e.clientX}px`,a.style.top=`${e.clientY}px`};e.addEventListener(`pointerdown`,t=>{if(o=!1,n()){i={x:t.clientX,y:t.clientY};try{e.setPointerCapture(t.pointerId)}catch{}}}),e.addEventListener(`pointermove`,e=>{i&&(!a&&Math.hypot(e.clientX-i.x,e.clientY-i.y)>hf&&(a=K(`span`,`base-carried`),a.innerHTML=pf(`berry`),t.append(a)),a&&s(e))});let c=e=>{a&&(a.remove(),o=!0,e.type===`pointerup`&&r(e.clientX,e.clientY)),i=a=null};e.addEventListener(`pointerup`,c),e.addEventListener(`pointercancel`,c),e.addEventListener(`click`,e=>{o&&(o=!1,e.stopImmediatePropagation())},!0)}var _f=520,vf=4,yf={x:.84,y:.8},bf=`<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20C4 14 1 10 1 6.5A5.5 5.5 0 0 1 12 4.5A5.5 5.5 0 0 1 23 6.5C23 10 20 14 12 20Z" fill="#ff6f8f" stroke="#3a2418" stroke-width="2" stroke-linejoin="round"/></svg>`,xf=()=>window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches;function Sf(e){let t=e.getBoundingClientRect();return{x:t.left+t.width/2,y:t.top+t.height/2}}async function Cf(e,t,n){if(xf())return;let r=n.getBoundingClientRect(),i={x:r.left+r.width*yf.x,y:r.top+r.height*yf.y},a=K(`span`,`base-carried`);a.innerHTML=pf(`berry`),a.style.left=`${t.x}px`,a.style.top=`${t.y}px`,e.append(a);let o=Math.min(0,i.y-t.y)-46;await a.animate([{transform:`none`,easing:`ease-out`},{transform:`translate(${(i.x-t.x)/2}px, ${o}px) rotate(160deg) scale(1.15)`,easing:`ease-in`},{transform:`translate(${i.x-t.x}px, ${i.y-t.y}px) rotate(320deg) scale(0.75)`}],{duration:_f}).finished.catch(()=>{}),a.remove()}function wf(e){if(!xf())for(let t=0;t<vf;t++){let n=K(`span`,`base-heart`);n.innerHTML=bf,n.style.cssText=`left:${28+t*15}%;animation-delay:${t*.22}s;--sway:${t%2?9:-9}px`,n.addEventListener(`animationend`,()=>n.remove()),e.append(n)}}var Tf=.56,Ef=128,ep=24,tp=new Map;function np({root:e,sizeOf:t,optionsOf:n,isCurrent:r}){let i=[],a=new Map,o=0,s=!1;function c(){o||s||(o=requestAnimationFrame(()=>{o=0,i.shift()?.(),i.length&&c()}))}function l(e){if(e.moving||e.waiting)return;e.waiting=!0;let{friend:a}=e.resident,o=e.look,l=`${a.id}/${o}`,u=t(a),d=null,f=()=>{if(s||!r(e)||e.look!==o){e.waiting=!1;return}let t=tp.get(l);try{if(!t){if((d??=ae(a,Math.min(u,Ef),n(e.resident))).next()){i.push(f);return}t=d,tp.set(l,t),tp.size>ep&&tp.delete(tp.keys().next().value)}}catch(t){console.warn(t),e.waiting=!1,e.moving=!0;return}e.waiting=!1,t.canvas.style.width=`${u*t.frames}px`,t.canvas.style.height=`${u}px`,t.canvas.style.animation=`base-strip ${t.seconds}s steps(${t.frames}) infinite`,t.canvas.style.animationDelay=`${-((a.seed??0)%24)/10}s`,e.picture.replaceChildren(t.canvas),e.moving=!0};i.push(f),c()}let u=new IntersectionObserver(e=>{for(let t of e){let e=a.get(t.target);e&&(e.seen=t.isIntersecting,e.seen&&e.resident&&e.picture.firstChild&&l(e))}},{root:e});return{paint:function(e,a){let{friend:o}=a,u=t(o),d=e.look;e.resident=a,e.button.style.width=`${Math.max(48,u*Tf)}px`,e.button.style.height=`${u}px`,e.picture.style.width=e.picture.style.height=`${u}px`,e.moving=!1,i.push(()=>{if(!s&&r(e)&&e.look===d){try{e.picture.replaceChildren(I(o,u,n(a)))}catch(t){console.warn(t),e.picture.innerHTML=oe(o,u),e.moving=!0;return}e.seen&&l(e)}}),c()},watch(e){a.set(e.button,e),u.observe(e.button)},unwatch(e){a.delete(e.button),u.unobserve(e.button)},stop(){s=!0,cancelAnimationFrame(o),u.disconnect()}}}var rp=e=>new Date(e).getTimezoneOffset();async function ip(e,t,n=Date.now()){let r=null,i=await b(`explore`,null,i=>{let a=ma(i,e,t,n,rp(n));return r=a.home,a.book});r!=null&&await b(`growth`,{},e=>he(e,r,sa.home));let a=ha(i,n),o=a&&(e??[]).find(e=>e.id===a.friendId);return o?[{friend:o,until:a.until}]:[]}async function ap(e,{found:t=!1}={}){if(!t)return{found:!1,xp:0};let n=!1;return await b(`explore`,null,t=>{let r=ga(t,e);return n=r.found,r.book}),n?(await b(`growth`,{},t=>he(t,e,sa.found)),{found:!0,xp:sa.found}):{found:!1,xp:0}}async function op(e=Date.now()){return ha(await A(`explore`,null),e)?.friendId??null}function sp(e){let t=K(`button`,`base-growth`);t.type=`button`;let n=K(`span`),r=K(`span`,`base-bar`),i=K(`span`),a=K(`span`);r.append(i),t.append(n,r,a);let o=``;return t.addEventListener(`click`,()=>e(o)),{node:t,show({level:e,progress:r,tasksLeft:s}){o=function(e,t){return t===0?`Ich bin ganz groß geworden. Danke!`:`Noch ${t===1?`1 Aufgabe`:`${t} Aufgaben`}, dann wachse ich: Stufe ${e+1}!`}(e,s),n.textContent=`Stufe ${e}`,a.textContent=s?`${e+1}`:`★`,i.style.width=`${Math.round(r*100)}%`,t.setAttribute(`aria-label`,`Stufe ${e}. ${o}`)}}}var cp={berry:`Eine Beere, bitte!`,task:`Eine Aufgabe, ja?`,adventure:`Auf ins Abenteuer!`,pyramid:`Zahlen stapeln!`,compare:`Was ist mehr?`,lovers:`Verliebte Zahlen!`,articles:`Wörter sortieren!`,clock:`Zum Uhrenturm!`,gems:`Steine tauschen!`,pairs:`Paare finden!`,path:`Den Zahlenweg gehen!`,bridge:`Buchstaben-Brücke!`,builder:`Eine Brücke bauen!`,sentence:`Sätze bauen!`,ride:`Rutschen!`,race:`Eine Runde fliegen!`,ember:`Funken sammeln!`},lp=({kind:e,id:t,name:n})=>cp[t??e]??n;function up({front:e,friend:t,kind:n,look:r,onWish:i}){let a=K(`div`,`base-stand`),o=K(`div`,`base-bubble`),s=K(`p`,`base-says`),c=K(`div`,`base-shelf`);s.setAttribute(`role`,`status`);let l=K(`h3`,``,t.name),u=sp(e=>{s.textContent=e});l.append(` `,K(`small`,``,n)),o.append(l,u.node,s);let d=K(`div`,`base-top`);d.append(a,o),e.replaceChildren(d,c);let f=null,p=r,m=()=>{try{f=ie(a,t,p)}catch(e){console.warn(e),a.innerHTML=oe(t,96)}let e=K(`span`,`base-blanket`);e.innerHTML=pf(`blanket`),a.append(e)},h=()=>{f?.destroy(),f=null,a.replaceChildren()};return m(),{node:e,stand:a,say(e){s.textContent=e},show({resident:e,line:t,look:n,wishes:r,resting:o}){p=n,f?.set(n),u.show(e),s.textContent=t,a.classList.toggle(`base-resting-dragon`,o),c.replaceChildren(...r.map(e=>{let t=K(`button`,`base-thing`);return t.type=`button`,t.innerHTML=mf(e),t.append(K(`span`,`base-tag`,lp(e))),t.addEventListener(`click`,()=>i(e,t)),t}))},action(e){f?.action(e)},pause(e){e?h():m()},async leave(){h()},drop:h}}var dp={distance:900,height:.62},fp=70;function pp({scrollLeft:e,viewWidth:t,unit:n,worldWidth:r,overscan:i=0}){let a=Math.max(0,(t-r*n)/2),o=r*n,s=Math.min(t+2*i,o+fp*n),c=Math.max(-70*n,Math.min(e-a-i,o-s));return{...dr({eye:[(e-a+t/2)/n,Ta.height*dp.height,dp.distance],window:{left:c/n,right:(c+s)/n,bottom:0,top:Ta.height}}),left:c,width:s}}var mp=.8,hp=290,gp=2048,_p=2,vp=.35,yp=Ta.height,bp=e=>new Promise(t=>{let n=new Image;n.onload=()=>t(n),n.onerror=()=>t(null),n.src=F(e)}),xp=e=>{let t=document.createElement(`canvas`);t.width=t.height=2;let n=t.getContext(`2d`);return n.fillStyle=e,n.fillRect(0,0,2,2),t},Sp=e=>{let t=e.id===`mouth`?-60:e.x;return{x:t,y:e.floor-Ta.roomHeight,width:e.x+e.width-t,height:Ta.roomHeight,round:44}};function Cp(e){let t=document.createElement(`canvas`);t.width=144,t.height=Math.round(e*3);let n=t.getContext(`2d`);n.scale(3,3),n.strokeStyle=`#c1894f`,n.lineWidth=4,n.lineCap=`round`,n.beginPath();for(let t of[11,37])n.moveTo(t,3),n.lineTo(t,e-3);for(let t=14;t<e-6;t+=15)n.moveTo(11,t),n.lineTo(37,t);return n.stroke(),t}function wp(){let e=document.createElement(`canvas`);e.width=120,e.height=870;let t=e.getContext(`2d`);return t.scale(3,3),t.strokeStyle=`#b98a4a`,t.lineWidth=5,t.lineCap=`round`,t.setLineDash([2,9]),t.stroke(new Path2D(`M10 4 q26 60 6 150 q-14 60 8 130`)),e}function Tp(e){let t=document.createElement(`canvas`);t.width=88,t.height=200;let n=t.getContext(`2d`);return n.scale(4,4),n.strokeStyle=`#3a2418`,n.lineWidth=3,n.beginPath(),n.moveTo(11,0),n.lineTo(11,26),n.stroke(),n.fillStyle=e,n.lineWidth=2.5,n.beginPath(),n.roundRect(2,26,18,22.5,5),n.fill(),n.stroke(),n.fillStyle=`#6e4726`,n.fillRect(0,22,22,6),t}function Ep(e,t){let n=e.width,r=Math.min(_p,gp/n),i=document.createElement(`canvas`);i.width=Math.round(n*r),i.height=Math.round(yp*r);let a=i.getContext(`2d`);a.scale(r,r);let o=new Path2D(id(n));a.lineJoin=`round`,a.fillStyle=`#8d6f58`,a.fill(o),t&&(a.fillStyle=function(e,t){let n=document.createElement(`canvas`);return n.width=n.height=hp,n.getContext(`2d`).drawImage(t,0,0,hp,hp),e.createPattern(n,`repeat`)}(a,t),a.fill(o)),a.strokeStyle=`#3a2418`,a.lineWidth=4,a.stroke(o);let s=new Path2D(`M20 70 Q${n/2} 30 ${n-20} 70 L${n-20} 86 Q${n/2} 52 20 86 Z`);a.fillStyle=`#8cc36c`,a.fill(s),a.lineWidth=3,a.stroke(s),a.strokeStyle=`#5c9a4a`,a.lineCap=`round`;for(let e=26;e<n-20;e+=46)a.stroke(new Path2D(`M${e} 64 l5 -14 l4 14 l6 -10 l3 10`));a.strokeStyle=`rgb(109 83 67 / 0.6)`,a.lineWidth=5,a.stroke(new Path2D(`M30 ${Ta.upperFloor+28} Q${n/2} ${Ta.upperFloor+44} ${n-30} ${Ta.upperFloor+26}`)),a.strokeStyle=`#3a2418`;let c=e.rooms.map(e=>new Path2D(rd(e))),l=e=>{let t=new Path2D;return t.roundRect(e.x,e.y,e.width,e.height,e.round),t};a.globalCompositeOperation=`destination-out`;for(let t of[...c,...ad(e).map(l)])a.fill(t);a.globalCompositeOperation=`source-atop`,a.lineWidth=5;for(let e of c)a.stroke(e);return i}function em(e){let t=null;try{t=mr.tooSlow?null:Cr(e)}catch(e){console.warn(e)}if(!t)return null;let n=Promise.all([`base-rock`,`base-cavern`,`base-cavern-closed`].map(bp)),r=xp(`#2c2124`),i=xp(`#4a352f`),a=null,o=0,s=0,c=0,l=new Map,u=new Map,d=new Map,f;function p(n){if(c=n,!t||!a)return;let r=pp({scrollLeft:n,viewWidth:a.viewWidth,unit:a.unit,worldWidth:o,overscan:a.overscan});e.style.left=`${r.left}px`,t.look(r),t.draw()}function m(){t?.dispose(),t=null,e.hidden=!0}return e.addEventListener(`webglcontextlost`,m),{show:async function(m,{unit:h,viewWidth:g,viewHeight:_,lights:v={}}){let y=++s,[b,x,S]=await n;if(!t||y!==s)return;let C=m.width,w=Math.min(_p,window.devicePixelRatio||1),T=Math.round(g*vp),{width:E}=pp({scrollLeft:0,viewWidth:g,unit:h,worldWidth:C,overscan:T});e.style.width=`${E}px`,e.width=Math.round(E*w),e.height=Math.round(_*w),a={unit:h,viewWidth:g,overscan:T},o=C,t.panel(`inside`,[[30,12,-151],[C-30,12,-151],[30,yp-60,-151],[C-30,yp-60,-151]],r);for(let e of m.rooms){let n=e.id===`mouth`,a=Sp(e),o=n?0:a.x,s=a.x+a.width,c=yp-e.floor,l=c+Ta.roomHeight,u=(e.closed?S:x)??i;if(t.panel(`${e.id}/wall`,[[o,c,-150],[s,c,-150],[o,l,-150],[s,l,-150]],u,[0,0,1,mp]),t.panel(`${e.id}/floor`,[[o,c,0],[s,c,0],[o,c,-150],[s,c,-150]],u,[0,mp,1,1]),t.panel(`${e.id}/roof`,[[o,l,-150],[s,l,-150],[o,l,0],[s,l,0]],r),n||t.panel(`${e.id}/left`,[[o,c,0],[o,c,-150],[o,l,0],[o,l,-150]],i),t.panel(`${e.id}/right`,[[s,c,-150],[s,c,0],[s,l,-150],[s,l,0]],i),e.closed)continue;let f=v[e.id]??`#ffd66b`,p=e.x+e.width/2;d.has(f)||d.set(f,Tp(f)),t.panel(`${e.id}/lantern`,[[p-11,l-50,-50],[p+11,l-50,-50],[p-11,l,-50],[p+11,l,-50]],d.get(f))}for(let[e,n]of ad(m).filter(e=>e.ladder).entries()){let r=yp-n.y-n.height,i=yp-n.y;t.panel(`ladder${e}`,[[n.x,r,-30],[n.x+48,r,-30],[n.x,i,-30],[n.x+48,i,-30]],u.get(i-r)??u.set(i-r,Cp(i-r)).get(i-r))}let D=m.rooms.map(e=>`${e.id}@${e.x}`).join();l.has(D)||l.set(D,Ep(m,b));let O=yp-Ta.upperFloor;t.panel(`rope`,[[-20,O-290,0],[20,O-290,0],[-20,O,0],[20,O,0]],f??=wp()),t.panel(`face`,[[0,0,0],[C,0,0],[0,yp,0],[C,yp,0]],l.get(D)),e.hidden=!1,p(c)},look:p,leave:m,get on(){return!!t}}}var tm={from:1.6,to:3};function nm({scroller:e,world:t}){let n=xo(e),r=1,i=[],a=[],o=null,s={view:0,high:0,margin:0,scroll:0},c=()=>{s={view:e.clientWidth,high:e.clientHeight,margin:t.offsetLeft,scroll:e.scrollLeft}},l=({x:e,y:t})=>({across:s.margin+e*r-s.view/2,down:t*r-s.high/2}),u=()=>({x:(e.scrollLeft+s.view/2-s.margin)/r,y:s.high/2/r,zoom:1});function d(){let{across:e,down:n}=l(o),r=s.view/2,c=s.high/2,u=(e,t,n,r)=>{e.style.transform=`translate3d(${t}px, ${n}px, 0) scale(${r})`};u(t,Eo({speed:1,scale:o.zoom,pan:e,mid:r,start:s.margin,rest:s.margin-s.scroll}),Eo({speed:1,scale:o.zoom,pan:n,mid:c,start:0}),o.zoom);for(let{node:t,speed:a,top:s}of i){let i=To(a,o.zoom),l=Math.max(0,Math.min(1,(tm.to-i)/(tm.to-tm.from)));t.style.visibility=l?``:`hidden`,t.style.opacity=l<1?l:``,l&&u(t,Eo({speed:a,scale:i,pan:e,mid:r,start:0}),Eo({speed:a,scale:i,pan:n,mid:c,start:s}),i)}for(let{node:t,x:n,width:i,depth:o,reach:c}of a){let a=(e-s.margin+r-n-i/2)*o;t.style.transform=`translate3d(${Math.max(-c,Math.min(c,a))}px, 0, 0)`}}function f(){e.scrollTo({left:e.scrollLeft,behavior:`instant`}),e.style.overflowX=`hidden`,t.style.transformOrigin=`0 0`,c(),n.hold();for(let e of i)e.top=e.node.offsetTop,e.node.style.transformOrigin=`0 0`;for(let e of[t,...i.map(e=>e.node)])e.style.willChange=`transform`}return{show(t){r=t.unit;let s=e.clientWidth;a=t.hollows.map(e=>{let n=wo({...e,view:s,scene:t.wide});return e.node.style.left=e.node.style.right=`${-n.reach}px`,{...e,...n}}),i=t.layers.map(e=>({...e,...Co(s,t.wide,e.speed)})),n.set([...a,...i]),o?(f(),d()):c()},camera(){return o?{...o}:u()},setCamera(e){o||f(),o={...e},d()},free(){if(!o)return;let{across:r}=l(o);o=null;for(let e of[t,...i.map(e=>e.node)])e.style.transform=e.style.willChange=e.style.visibility=e.style.opacity=``;e.style.overflowX=``,e.scrollTo({left:r,behavior:`instant`}),n.release()},placeOf(t,n){let{zoom:i,...a}=o??u(),c=e.getBoundingClientRect();return{x:c.left+s.view/2+(t-a.x)*r*i,y:c.top+s.high/2+(n-a.y)*r*i}},stop:n.stop}}var rm=(e,t)=>Math.max(.8,Math.abs(t-e)/70),im=(e,t)=>`${e}/${t}`,am=e=>`${e.room}/${e.x}`;function om(e,t){let n=e.rooms.filter(e=>e.floor===t.floor).sort((e,t)=>e.x-t.x),r=n.findIndex(e=>e.id===t.room),i=[];for(let e of[-1,1])for(let t=r+e;n[t]&&!n[t].closed;t+=e)i.push(n[t]);return i}function sm(e,t,n,r){let i=e.places.filter(e=>!n.has(e.id)),a=i.filter(e=>t.has(e.id)),o=i.filter(e=>!t.has(e.id)),s=(e,t,n,r)=>({id:e.id,x:t,floor:e.floor,room:n,from:am(e),home:r}),c=e=>s(e,e.x,e.room,!0);if(a.length>=2||a.length&&r()<.5)return c(z(r,a));let l=new Set([...e.places,...t.values()].map(e=>im(e.floor,e.x))),u=o.flatMap(t=>om(e,t).flatMap(e=>e.slots.filter(t=>!l.has(im(e.floor,t))).map(n=>s(t,n,e.id,!1))));return u.length?z(r,u):a.length?c(z(r,a)):null}function cm(e,t){let n=new Map(e.places.map(e=>[e.id,e])),r=new Set(e.places.map(e=>im(e.floor,e.x)));return new Map([...t].filter(([t,i])=>{let a=n.get(t),o=e.rooms.find(e=>e.id===i.room);return a&&am(a)===i.from&&a.floor===i.floor&&o&&!o.closed&&o.slots.includes(i.x)&&!r.has(im(i.floor,i.x))}))}var lm=5e3;function um(e){clearTimeout(e.arrives),e.button.style.transition=``,e.button.classList.remove(`base-walking`,`base-turned`)}var dm=e=>e.button.classList.contains(`base-walking`);function fm({pick:e,entryOf:t,unitOf:n,went:r}){let i=matchMedia(`(prefers-reduced-motion: reduce)`),a=setInterval(()=>{if(document.hidden||i.matches)return;let a=e(),o=a&&t(a.id);if(!o)return;let s=o.x,c=rm(s,a.x);r(a),o.x=a.x,o.button.style.transition=`left ${c}s linear`,o.button.style.left=`${a.x*n()}px`,o.button.classList.add(`base-walking`),o.button.classList.toggle(`base-turned`,a.x<s),clearTimeout(o.arrives),o.arrives=setTimeout(()=>{o.button.style.transition=``,o.button.classList.remove(`base-walking`)},c*1e3)},lm);return()=>clearInterval(a)}var pm=3,mm=3;function hm(e,t){let n=ye(ve(t)),r=[...e];for(let e=r.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[r[e],r[t]]=[r[t],r[e]]}return r}function gm(e,t,n){let{berry:r,slate:i,resting:a}=_u(e),o=[...r||a?[{kind:`berry`}]:[],...i||a?[{kind:`task`}]:[]],s=hm(t,e.friend.id),c=e=>s[e%s.length],l=s.length?[...new Set([c(n),c(n+Math.floor(s.length/2))])].map(e=>({kind:`game`,id:e})):[];(n+ve(e.friend.id))%mm===0&&(l[Math.min(1,l.length)]={kind:`adventure`});let u=o.length?[]:[{kind:`task`}];return[...o,...l,...u].slice(0,pm)}var _m=.9,vm=3;function ym(e,t){return{x:e.x+e.width/2,y:e.floor-Ta.roomHeight/2,zoom:Math.min(vm,Math.max(1,t/Ta.roomHeight))}}function bm(e,t,{wide:n,whole:r}){return r<=n?t:{...t,x:Math.min(r-n/2,Math.max(n/2,e.x+e.width/2))}}function xm(e,t,n){if(n<=0)return{...e};if(n>=1)return{...t};let r=n*n*(3-2*n),i=t.zoom/e.zoom,a=Math.abs(i-1)<1e-6?r:(1-i**-r)/(1-1/i);return{x:e.x+(t.x-e.x)*a,y:e.y+(t.y-e.y)*a,zoom:e.zoom*i**r}}var Sm=e=>Math.min(1,Math.max(0,e)),Cm=e=>{let t=Sm(e);return t*t*(3-2*t)},wm=(e,t,n)=>e.map((e,r)=>e*(1-n)+t[r]*n),Tm=2.2,Em=.25,eh=5,th=.22;function nh({outside:e,close:t},n,r=0){let i=Cm(n),a=wm(e.eye,t.eye,i),o=wm(e.target,t.target,i);return a[0]+=r*.35*i,{eye:a,target:o}}function rh({nest:e,front:t},n){let r=Sm((n-Em)/.75),i=r>0&&r<1,a=wm(e,t,Cm(r));return i&&(a[1]+=Math.abs(Math.sin(r*eh*Math.PI))*th),{at:a,walking:i}}var ih=50*Math.PI/180,ah=2,oh=1.5,sh=.85,ch=2,lh={size:160,floor:.86,figure:.8},uh=[.13,.12,.13];async function dh(e){let t=new Image;return t.src=F(e),t.decode().then(()=>t,()=>null)}function fh({eye:e,fov:t,horizon:n},r){return{view:or({eye:e,target:[e[0],e[1],e[2]-1],fovY:t*Math.PI/180,aspect:r.naturalWidth/r.naturalHeight}),sheet:{width:2,height:2,floor:n,lineY:0}}}var ph=.8;function mh(e){let{naturalWidth:t,naturalHeight:n}=e,r=Math.round(n*.19999999999999996),i=document.createElement(`canvas`);i.width=t,i.height=r*2;let a=i.getContext(`2d`);return a.drawImage(e,0,n-r,t,r,0,0,t,r),a.setTransform(1,0,0,-1,0,r*2),a.drawImage(e,0,n-r,t,r,0,0,t,r),i}var hh=({eye:e,fov:t,horizon:n})=>e[2]-e[1]/(2*(ph-n)*Math.tan(t*Math.PI/360));function gh(e){let t=e=>{let t=document.createElement(`canvas`),n=t.getContext(`2d`);t.width=t.height=128;let r=n.createRadialGradient(64,64,0,64,64,64);for(let[t,n]of e)r.addColorStop(t,n);return n.fillStyle=r,n.fillRect(0,0,128,128),t};return{disc:t([[0,`#fff6cf`],[.34,`#ffe9a0`],[.42,`${e}80`],[.65,`${e}2c`],[1,`${e}00`]]),halo:t([[0,`${e}48`],[.35,`${e}1c`],[1,`${e}00`]])}}async function _h(e,t,n){let r=[t.picture.art,t.frame.art,...t.things.map(e=>e.art)],i=new Map(await Promise.all(r.map(async e=>[e,await dh(e)])));await n;let a=i.get(t.picture.art),o=a&&Cr(e);if(!o)return null;e.style.background=t.picture.shade;let{sides:s,wall:c}=t.picture,l=t.picture.eye[2]-.5,u=fh(t.picture,a),d=s[0][0],[f,p]=s.at(-1);o.surface(`floor`,[[-d,0,l],[d,0,l],[-d,0,c],[d,0,c]],a,u),o.surface(`back`,[[-f,0,c],[f,0,c],[-f,p,c],[f,p,c]],a,u);for(let[e,[t,n]]of s.slice(1).entries())for(let r of[-1,1]){let[i,d]=s[e];o.surface(`side${r}${e}`,[[r*i,d,l],[r*i,d,c],[r*t,n,l],[r*t,n,c]],a,u)}let m=hh(t.picture),h=t.flight.outside.eye[2],{eye:g,fov:_}=t.picture,v=(g[2]-m)*Math.tan(_*Math.PI/360)*a.naturalWidth/a.naturalHeight;o.panel(`ahead`,[[-v,-.03,h],[v,-.03,h],[-v,-.03,m],[v,-.03,m]],mh(a));let y=i.get(t.frame.art);if(y){let{width:e,height:n,y:r,z:i}=t.frame;o.panel(`frame`,[[-e/2,r,i],[e/2,r,i],[-e/2,r+n,i],[e/2,r+n,i]],y)}for(let[e,n]of t.things.entries()){let t=i.get(n.art);t&&o.sheet(`thing${e}`,{at:[n.x,n.hang?n.hang-n.height:0,n.z],width:n.height*t.naturalWidth/t.naturalHeight,height:n.height,picture:t,haze:[...uh,Math.max(0,Math.min(.55,-n.z*.025))]})}let{sun:b}=t,x=b&&gh(b.colour),S=(e,t)=>{if(!b)return;o.light(b.full.map((t,n)=>b.asleep[n]+(t-b.asleep[n])*e));let n=b.size*(.55+.45*e)*(1+Math.sin(t*.9)*.02);for(let[e,t]of[[`halo`,2.6],[`sun`,1]])o.sheet(e,{at:[b.at[0],b.at[1]-n*t/2,b.at[2]+(e===`sun`?.2:0)],width:n*t,height:n*t,picture:e===`sun`?x.disc:x.halo,glow:1});for(let n=0;n<b.sparks;n++){let r=(t*(.02+n%5*.004)+n*.618)%1,i=(.1+n%4*.035)*Math.sin(r*Math.PI)*e+.001;o.sheet(`spark${n}`,{at:[Math.sin(n*2.4+t*.25)*(1.2+n%6*.7),.6+r*6,-2-n*7%23],width:i,height:i,picture:x.disc,glow:1})}},C=null,w=0,T=null,E=null;return{follow(e,t){C=e,w=1-t},async others(e){await Promise.all(e.slice(0,t.others.length).map(async(e,n)=>{await L(e);let r=t.others[n],i=ch*.8/lh.figure;o.sheet(`other${n}`,{at:r,width:i,height:i,below:1-lh.floor,onTop:!0,picture:I(e,lh.size,{growth:e.growth,pose:`lie`}),haze:[...uh,.25]})}))},put(e,t){o.sheet(e,t),o.repaint(e)},draw(n,r=0,{sun:i=1,seconds:a=0}={}){S(i,a);let s=Math.min(ah,window.devicePixelRatio||1),c=Math.round(e.clientWidth*s),l=Math.round(e.clientHeight*s);if((e.width!==c||e.height!==l)&&(e.width=c,e.height=l),T=or({...nh(t.flight,n,r),fovY:ih,aspect:c/l}),E=rh(t.flight,n).at,C?.width){let e=ch/sh;o.sheet(`dragon`,{at:E,width:e*oh,height:e,below:w,picture:C,onTop:!0}),o.repaint(`dragon`)}o.look(T),o.draw()},feet(){let t=sr(T,E),n=sr(T,[E[0],E[1]+ch,E[2]]),r=t=>(1-t)/2*e.clientHeight;return{x:(t.x+1)/2*e.clientWidth,y:r(t.y),height:r(t.y)-r(n.y)}},leave(){o.dispose()}}}var vh=450,yh=1.1,bh=9,xh=1.5,Sh=8,Ch=300,wh={day:1,dusk:.65,night:.35},Th=()=>window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches;function Eh(e){let t=[...e.children].map(e=>e.querySelector(`span`));for(let e of t)e.style.fontSize=``;let n=t.map(e=>(e.parentElement.clientWidth-6)/e.offsetWidth);t.forEach((e,t)=>{n[t]<1&&(e.style.fontSize=`${n[t]}em`)})}var eg=(e,t)=>Object.assign(K(`button`,e),{type:`button`,ariaLabel:t});async function tg({host:e,world:t,friend:n,kind:r,others:i,look:a,time:o=`day`,near:s=null,onWish:c,onLeave:l}){let u=K(`div`,`world`),d=K(`canvas`,`world-stage`),f=K(`div`,`world-live`),p=K(`div`,`world-stand`),m=K(`div`,`world-bubble`),h=K(`p`,`world-says`),g=K(`div`,`world-wishes`),_=eg(`world-out`,`Zurück zur Höhle`);_.dataset.wayOut=``,_.textContent=`‹`,h.setAttribute(`role`,`status`);let v=K(`h3`,``,n.name),y=sp(e=>{h.textContent=e});v.append(` `,K(`small`,``,r)),m.append(v,y.node,h),f.style.width=`${vh}px`,u.append(f,d,p,m,g,_),e.append(u);let b=await _h(d,t,s).catch(e=>(console.warn(e),null)),x=null;try{x=b&&ie(f,n,{...a,ground:!0})}catch(e){console.warn(e)}if(!x)return b?.leave(),u.remove(),null;let S=wh[o],C=0,w=1,T=0,E=performance.now(),D=!1,O=null,k=()=>{let{x:e,y:t,height:n}=b.feet(),r=parseFloat(f.style.getPropertyValue(`--dragon-floor`))/100||.91,i=n/.85;p.style.cssText=`left:${e-i*xh/2}px;top:${t-i*r}px;width:${i*xh}px;height:${i}px`,Eh(g);let a=_.offsetTop+_.offsetHeight+Sh;m.style.top=`${Math.max(a,t-n-12-m.offsetHeight)}px`,g.style.top=`${Math.min(t+14,u.clientHeight-g.offsetHeight-Sh)}px`},A=e=>{T=requestAnimationFrame(A);let t=Math.min(.1,(e-E)/1e3);E=e;let n=+(w>0);C!==n&&(C=Th()?n:Math.min(1,Math.max(0,C+t*w/(w>0?Tm:yh))))===n&&(k(),u.classList.toggle(`world-there`,C===1),O?.(),O=null);let r=f.querySelector(`canvas`);b.follow(r,parseFloat(f.style.getPropertyValue(`--dragon-floor`))/100||.91),b.draw(C,Th()?0:Math.sin(e/1e3/bh*Math.PI*2),{sun:S,seconds:Th()?0:e/1e3})},j=()=>{cancelAnimationFrame(T),E=performance.now(),T=D||document.hidden?0:requestAnimationFrame(A)},M=new ResizeObserver(()=>{C===1&&(b.draw(C,0,{sun:S}),k())});for(let e of[u,m,g])M.observe(e);document.addEventListener(`visibilitychange`,j),_.addEventListener(`click`,l),d.addEventListener(`click`,l),p.addEventListener(`click`,()=>x.action(`happy`)),b.others(i),j(),u.classList.add(`world-seen`),await new Promise(e=>{O=e});let N=!1,P=()=>{N||(N=!0,cancelAnimationFrame(T),document.removeEventListener(`visibilitychange`,j),M.disconnect(),x.destroy(),b.leave(),u.remove())},F=e=>{D=e,f.hidden=e,j()};return{node:u,stand:p,say(e){h.textContent=e},show({resident:e,line:t,look:n,wishes:r,time:i}){S=wh[i],x.set(n),y.show(e),h.textContent=t,g.replaceChildren(...r.map(e=>{let t=eg(`world-wish`,lp(e));return t.innerHTML=mf(e),t.append(K(`span`,``,t.ariaLabel)),t.addEventListener(`click`,()=>c(e,t)),t})),C===1&&k()},action(e){x.action(e)},pause:F,async leave(){F(!1),u.classList.remove(`world-there`),w=-1,await new Promise(e=>{O=e}),u.classList.remove(`world-seen`),await new Promise(e=>{setTimeout(e,Ch)}),P()},drop:P}}var ng=()=>window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches;function rg(e,t,n){return ng()?(e.setCamera(n),Promise.resolve()):new Promise(r=>{let i=performance.now(),a=o=>{let s=Math.min(1,Math.max(0,o-i)/1e3/_m);e.setCamera(xm(t,n,s)),s<1?requestAnimationFrame(a):r()};requestAnimationFrame(a)})}async function ig({host:e,view:t,room:n,sizes:r,...i}){let a=t.camera(),o=ym(n,r().high),s=await tg({...i,host:e,near:rg(t,a,o)});return s?(e.classList.add(`base-inside`),{...s,async leave(i=n){let o=i.id===n.id?a:bm(i,a,r()),c=ym(i,r().high);t.setCamera(c),e.classList.remove(`base-inside`),await s.leave(),await rg(t,c,o),t.free()}}):(await rg(t,t.camera(),a),t.free(),null)}var ag=new URLSearchParams(location.search).has(`scene3d`),og={clouds:.12,islets:.35,vines:1.2,plants:1.42},sg=.17,cg=3.4,lg=2.6,ug=4,dg=2.4,fg={happy:`happy`,hungry:`grumpy`,curious:`curious`,sick:`sleepy`},pg=e=>130+e*50,mg=.14,hg=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),gg=s.map(e=>e.id),_g=95;function vg(e,t,n){let r=K(`button`,`base-thing base-${e}`);return r.type=`button`,r.setAttribute(`aria-label`,t),r.innerHTML=pf(e,n),r}function yg(e,t,{unit:n,lights:r}){let i=[],a=K(`div`,`base-face`),o=(e,t)=>{let r=td(e),i=K(`div`,`${t} ${t}-${e.id}${e.closed?` ${t}-closed`:``}`);return i.style.cssText=`left:${r.x*n}px;top:${r.y*n}px;width:${r.width*n}px;height:${r.height*n}px`,{box:r,node:i}},s=e=>{let t=K(`div`,`base-sheet`);return t.innerHTML=e,t},c=t.rooms.map(e=>{let{box:t,node:r}=o(e,`base-room`),s=yo(K(`div`,`base-wall`),`base-cavern`,cd());return r.append(s),e.closed?(a.append(r),null):(i.push({node:s,x:t.x*n,width:t.width*n,depth:sg}),r)}).filter(Boolean),l=t.rooms.map((e,t)=>{let{box:r,node:i}=o(e,`base-arch`);yo(i,`base/arch`,``);let a=md(e,t),s=bo(`base-corner`,a.art);return s.style.cssText=`left:${(a.x-r.x)*n}px;width:${a.size*n}px`,i.append(s),i}),u=pd(t.width).map(e=>{let t=bo(`base-top-plant`,e.art);return t.style.cssText=`left:${e.x*n}px;top:${(e.y-e.size)*n}px;width:${e.size*n}px`,t});return a.append(...l,s(sd(t)),s(fd(t,r,F(`base-rock`))),...u),e.replaceChildren(...c,a),i}async function bg({berry:e=!1}={}){let t=await cu({load:A,update:b,earnStars:w,emit:N}),[n,r,i,a,o]=await Promise.all([te(),A(`garden`,null),A(`base`,null),A(`adventure`,null),A(`keepsakes`,null)]);return new Promise(s=>{let c=K(`div`,`base`);c.setAttribute(`role`,`dialog`),c.setAttribute(`aria-modal`,`true`),c.setAttribute(`aria-label`,`Drachenhöhle`);let l=K(`div`,`base-far base-clouds`),u=K(`div`,`base-far base-islets`),d=K(`div`,`base-scroll`),f=K(`div`,`base-world`),m=K(`div`,`base-rock`),h=K(`div`,`base-near base-vines`),g=K(`div`,`base-near base-plants`),_=K(`canvas`,`base-stage`);_.hidden=!0;let v=ag?em(_):null,y=K(`p`,`base-stars`),S=K(`p`,`base-board`);S.setAttribute(`role`,`status`);let C=K(`div`,`base-front`),w=vg(`exit`,io.exit);w.classList.add(`base-way`),f.append(_,m),d.append(f),c.append(l,u,d,h,g,w,y,S,C);let T=nm({scroller:d,world:f}),E=1,D=null,O=``,k=[],j=new Set,M=ts(i),N=Math.max(0,n-ic(rc(r))),P=null,F=null,re=!1,ie=null,ae=0,I=`day`,L=ls(a,gg),oe=o?.[ce.keepsake]===!0,ue=new Map,de=0,fe=!1,pe=!1,me=new Map,R=new Map,he=()=>Date.now(),ge=e=>k.find(t=>t.friend.id===e),_e=null,ve=()=>bn(`away`,ge(_e).friend.name);async function ye(){let e=await op();e===_e||fe||(_e=e,et(),_e!=null&&P===_e&&ot())}async function z(){let[e,t,n]=await Promise.all([te(),A(`garden`,null),A(`base`,null)]);N=Math.max(0,e-ic(rc(t))),M=ts(n);let r=rs(N,M);y.innerHTML=`${ee(`star`,`⭐`)} ${r}`,y.setAttribute(`aria-label`,`${r} Sterne`),y.setAttribute(`aria-label`,`${r} Sterne`)}function be(e){clearTimeout(de),S.textContent=e,S.classList.toggle(`base-show`,!!e),e&&(de=setTimeout(()=>S.classList.remove(`base-show`),5e3))}function xe(e,t=lg){e.classList.add(`base-named`),setTimeout(()=>e.classList.remove(`base-named`),t*1e3)}let Se=e=>Math.max(48,Math.round(pg(e.growth)*E)),B=e=>I===`night`&&e.friend.id!==P&&(e.mood===`happy`||e.mood===`curious`),Ce=e=>({growth:e.friend.growth,mood:B(e)?`sleepy`:fg[e.mood]}),V=np({root:d,sizeOf:Se,optionsOf:Ce,isCurrent:e=>R.get(e.resident.friend.id)===e}),H=e=>`${B(e)?`asleep`:e.mood}/${e.level}/${Math.round(pg(e.friend.growth)*E)}`;function we(){for(let[e,t]of R)ge(e)||(V.unwatch(t),t.button.remove(),R.delete(e));for(let e of D.places){let t=ge(e.id),n=R.get(e.id);if(!n){let t=K(`button`,`base-dragon`);t.type=`button`;let r=K(`span`,`base-picture`),i=K(`span`,`base-blanket`),a=K(`span`,`base-need`);i.innerHTML=pf(`blanket`),a.hidden=!0,t.append(r,i,a),t.addEventListener(`click`,t=>{t.stopPropagation(),xt(e.id)}),n={button:t,picture:r,need:a,signs:``,look:``,resident:null,seen:!1,moving:!1,waiting:!1},R.set(e.id,n),f.append(t),V.watch(n)}let r=e.id===_e;n.button.setAttribute(`aria-label`,r?ve():`${t.friend.name}: ${t.says}`),n.button.classList.toggle(`base-gone`,r);let i=ue.get(e.id)?.x??e.x;n.x!==i&&(um(n),n.x=i),n.button.style.left=`${i*E}px`,n.button.style.bottom=`${(Ta.height-e.floor-6-pg(t.friend.growth)*mg)*E}px`,n.button.classList.toggle(`base-chosen`,e.id===P),n.button.classList.toggle(`base-asleep`,B(t));let a=_u(t),o=`${a.berry?`berry `:``}${a.slate?`task`:``}`.trim();n.button.dataset.mood=t.mood,n.button.classList.toggle(`base-resting-dragon`,a.resting),n.signs!==o&&(n.signs=o,n.need.innerHTML=o.split(` `).filter(Boolean).map(e=>pf(e)).join(``),n.need.hidden=!o),n.look!==H(t)&&(n.look=H(t),V.paint(n,t))}}function Te(){for(let e of f.querySelectorAll(`.base-thing, .base-decor`))e.remove();me.clear();for(let e of D.rooms)for(let{id:n,x:r,lift:i=0}of e.things){if(n===`starlamp`&&!oe)continue;let a=n===`rubble`?no.find(t=>t.room===e.id):null,o=a?`${a.name} · ${a.cost} ⭐`:io[n],s=o!=null,l=s?vg(n,o,{food:t.food(),found:L,left:a?as(M,a.id)/a.tasks:1}):K(`span`,`base-decor base-${n}`);s?(l.append(K(`span`,`base-sign`,o)),a&&l.classList.toggle(`base-ready`,is(M,a.id)),n===`basket`&&gf(l,{screen:c,canCarry:()=>!pe&&t.food()>0&&k.length>0,dropped:nn}),l.addEventListener(`click`,e=>{e.stopPropagation(),xe(l),a?ht(a):en(n)}),me.set(a?`rubble/${a.id}`:n,l)):l.innerHTML=pf(n),l.style.left=`${r*E}px`,l.style.bottom=`${(Ta.height-e.floor-6+i)*E}px`,l.style.width=`${ff[n].width*E}px`,f.append(l)}}function Ee(){let e=D.width*E;f.style.width=`${e}px`;let t=d.clientWidth;f.classList.toggle(`base-pans`,e>t);let n=yg(m,D,{unit:E,lights:ds(M)}),r=[[l,og.clouds],[u,og.islets],[h,og.vines],[g,og.plants]].map(([e,t])=>({node:e,speed:t}));for(let{node:n,speed:i}of r)n.style.width=`${So(t,e,i)}px`;u.style.top=`${540*E}px`,h.style.top=`${58*E}px`;let i=n=>So(t,e,n)/E,a=(e,t)=>{let n=new Image;n.alt=``,n.src=t,e.append(n)};l.replaceChildren(...hd(i(og.clouds)).map((e,t)=>{let n=yo(K(`span`,`base-cloud`),e.art,gd,a);return n.style.cssText=`left:${e.x*E}px;top:${e.y*E}px;width:${130*E}px;animation-delay:${-t*7}s`,n})),u.replaceChildren(..._d(i(og.islets)).map(e=>{let t=yo(K(`span`,`base-islet`),e.art,vd,a);return t.style.cssText=`left:${(e.x-e.size/2)*E}px;top:${(e.y-540)*E}px;width:${e.size*E}px`,t})),h.replaceChildren(...yd(i(og.vines)).map((e,t)=>{let n=yo(K(`span`,`base-vine`),e.art,function(e){let t=Array.from({length:Math.floor(e/22)},(e,t)=>`<ellipse cx="${t%2?29:11}" cy="${18+t*22}" rx="9" ry="5" fill="#6fa85a"/>`).join(``);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 ${e}" aria-hidden="true"><path d="M20 0 q10 ${e/2} 0 ${e-4}" fill="none" stroke="#4f8a45" stroke-width="4" stroke-linecap="round"/>${t}</svg>`}(e.long),a);return n.style.cssText=`left:${e.x*E}px;height:${e.long*E}px;animation-delay:${-t*1.3}s`,n})),g.replaceChildren(...bd(i(og.plants)).map(e=>{let t=bo(`base-plant`,e.art);return t.style.cssText=`left:${e.x*E}px;height:${e.height*E}px;transform:translateX(-50%)${e.turned?` scaleX(-1)`:``}`,t})),T.show({unit:E,wide:e,layers:r,hollows:n}),Cd(f,D,E);for(let e of f.querySelectorAll(`.base-light`))e.remove();for(let e of D.rooms){if(e.closed)continue;let t=K(`span`,`base-light`);t.style.cssText=`--light:${ds(M)[e.id]??`#ffe28c`};left:${(e.x+e.width/2)*E}px;top:${(e.floor-Ta.roomHeight+40)*E}px;width:${90*E}px;animation-delay:${-(e.x%7)*.4}s`,f.append(t)}Te();for(let e of R.values())f.append(e.button);if(v){f.querySelector(`.base-daylight`)?.remove();let e=K(`span`,`base-daylight`);e.style.cssText=`left:${-60*E}px;top:${(Ta.upperFloor-Ta.roomHeight)*E}px;width:${170*E}px;height:${Ta.roomHeight*E}px`,_.after(e)}v?.show(D,{unit:E,viewWidth:d.clientWidth,viewHeight:d.clientHeight,lights:ds(M)})}function et(){let e=new Map(k.map(e=>[e.friend.id,e.mood]));k=t.residents(he());for(let t of k)vu(e.get(t.friend.id),t.mood)&&j.add(t.friend.id);I=Sd(),function(e,t){e.classList.toggle(`base-dusk`,t===`dusk`),e.classList.toggle(`base-night`,t===`night`)}(c,I),D=fu(k,us(M)),ue=cm(D,ue);let n=`${D.rooms.length}/${JSON.stringify(M)}/${L.join()}/${oe}`;O!==n&&(O=n,Ee()),me.get(`basket`).firstElementChild.outerHTML=pf(`basket`,{food:t.food()});for(let[e,t]of me)t.classList.toggle(`base-armed`,e===ie);me.get(`exit`)?.classList.toggle(`base-ready`,t.food()<=0&&!!yu(k)),we();for(let e of j)tt(e)}function tt(e){let t=R.get(e)?.button;t&&!t.classList.contains(`base-cured`)&&(t.classList.add(`base-cured`),setTimeout(()=>{t.classList.remove(`base-cured`),j.delete(e)},dg*1e3))}function nt(){let e=function(e,t){let n=(t-mu.most)/Ta.height,r=(t-mu.least)/Ta.height,i=Math.max(hu,n,Math.min(r,e/gu));return{unit:i,front:Math.max(mu.least,t-i*Ta.height)}}(c.clientWidth,c.clientHeight);c.style.setProperty(`--front`,`${e.front}px`),e.unit===E&&D||(E=e.unit,c.style.setProperty(`--unit`,`${E}px`),D&&(Ee(),we()))}async function rt(e){F?.pause(!0);try{return await e()}finally{et(),F?.pause(!1),ct(),ye()}}async function it(e){if(!pe){pe=!0;try{await e()}finally{pe=!1}re&&ot()}}let at=e=>it(async()=>{F?.drop(),F=null,P=e,w.hidden=!0,et();let{friend:t,kind:n}=ge(e),r=D.places.find(t=>t.id===e).room,i=D.places.filter(t=>t.room===r&&t.id!==e&&t.id!==_e).map(e=>ge(e.id).friend),a={friend:t,kind:n,look:Ce(ge(e)),onWish:st};(F=await ig({...a,host:c,view:T,others:i,time:I,onLeave:ot,world:oo[r]??oo.nests,room:D.rooms.find(e=>e.id===r),sizes:()=>({wide:d.clientWidth/E,high:d.clientHeight/E,whole:D.width})}))||(F=up({...a,front:C}),w.hidden=!1),ct()});function ot(){re=pe,!pe&&F&&it(async()=>{let e=D.places.find(e=>e.id===P);await F.leave(D.rooms.find(t=>t.id===e?.room));let{button:t}=R.get(P);F=null,P=null,w.hidden=!1,et(),ut(),t.focus({preventScroll:!0})})}let st=({kind:e,id:n},r)=>{e===`berry`?dt(P,Sf(r)):e===`task`?ft(P):e===`adventure`?mt(P):pt(P,p(ge(P).friend,t.grade).find(e=>e.id===n))};function ct(e){let n=ge(P);if(!n||!F)return;let r=j.has(P),i=p(n.friend,t.grade);F.show({resident:n,time:I,line:(r?ao.cured:e)??(n.rested&&n.mood===`happy`?`Heute bin ich genug gewachsen. Morgen geht es weiter!`:n.says),look:Ce(n),resting:_u(n).resting,wishes:gm(n,i.map(e=>e.id),hg()).map(e=>({...e,name:i.find(t=>t.id===e.id)?.name}))}),r&&F.action(`happy`)}function lt(e,t){F&&e===P?ct(t):be(`${ge(e).friend.name}: ${j.has(e)?ao.cured:t}`)}let ut=()=>C.replaceChildren(K(`p`,`base-hint`,t.food()<=0&&yu(k)?ao.berriesOutside:k.length?`Tippe einen Drachen an!`:ou)),dt=(e,n)=>it(async()=>{let r=e===P?F:null,i=r?.stand??R.get(e).button,{fed:a,says:o}=await t.feed(e,he());a?(await Cf(r?.node??c,n,i),wf(i),et(),r?(r.action(`eat`),r.say(o),setTimeout(()=>{F===r&&ct(o)},cg*1e3)):lt(e,o)):(et(),lt(e,o))}),ft=e=>it(async()=>{let n=ge(e);await rt(()=>le(n.friend,t.grade))&&await vt(e,await t.learned(e,`task`,he()))}),pt=(e,n)=>it(async()=>{let r=ge(e),{won:i,missing:a}=await rt(()=>ne(n.id,{friend:r.friend,grade:t.grade}));a&&function(){let e=document.createElement(`p`);e.className=`game-missing`,e.setAttribute(`role`,`status`),e.textContent=`Das Spiel lädt gerade nicht. Versuch es gleich noch einmal!`,document.body.append(e),setTimeout(()=>e.remove(),so*1e3)}(),i&&await vt(e,await t.learned(e,`game`,he(),n.id))}),mt=(e,n)=>it(async()=>{let r=ge(e),i=await rt(async()=>{let{finished:i}=await se({friend:r.friend,grade:t.grade,level:n});return L=ls(await A(`adventure`,null),gg),await z(),t.returned(e,r.level,i)});i&&await vt(e,i)}),ht=e=>it(async()=>{if(await z(),!is(M,e.id)){be(ao.notYet);return}let n=e.cost-rs(N,M);if(n>0){be(bl(n));return}let r=ge(P)??k.find(e=>e.friend.id!==_e);r?(F?.drop(),F=null,P=null,ut(),await rt(async()=>{for(;as(M,e.id)>0&&await le(r.friend,t.grade);)await t.learned(r.friend.id,`task`,he()),M=ts(await b(`base`,null,t=>os(ts(t),e.id)));await z()}),as(M,e.id)>0?be(ao.digLater):e.looks.length?_t(e,r):await gt(e,!0,r)):be(ou)});async function gt(e,t,n){await z(),M=ts(await b(`base`,null,n=>cs(ts(n),N,e.id,t))),await z(),et(),ut(),M.done[e.id]&&be(`${n.friend.name}: ${e.line}`)}function _t(e,t){let n=K(`div`,`base-shelf base-looks`);for(let r of e.looks){let i=vg(`lantern`,r.name,{color:r.color});i.append(K(`span`,`base-tag`,r.name)),i.addEventListener(`click`,()=>it(()=>gt(e,r.id,t))),n.append(i)}C.replaceChildren(K(`p`,`base-hint`,ao.chooseLight),n)}async function vt(e,t){await z(),et(),lt(e,t),F&&e===P?F.action(`happy`):wf(R.get(e).button)}let yt={basket:e=>dt(e,Sf(me.get(`basket`))),slate:e=>ft(e),chest(e){let n=p(ge(e).friend,t.grade);pt(e,n[ae++%n.length])},tunnel:e=>mt(e,no.find(e=>e.room===`sea`).level)};function bt(e,t){k.length?P==null?(ie=e,et(),be(t)):yt[e](P):be(ou)}function xt(e){if(be(``),e===_e){be(ve());return}let t=ie;ie=null,t?(et(),yt[t](e)):e===P?ot():at(e)}let St=fm({pick(){if(fe||pe||!D||I===`night`)return null;let e=new Set(k.filter(e=>e.mood===`sick`||e.mood===`hungry`||e.friend.id===P||e.friend.id===_e||R.has(e.friend.id)&&dm(R.get(e.friend.id))).map(e=>e.friend.id));return sm(D,ue,e,Math.random)},entryOf:e=>R.get(e),unitOf:()=>E,went(e){e.home?ue.delete(e.id):ue.set(e.id,e)}}),Ct=x(`keepsake:earned`,({id:e})=>{e===ce.keepsake&&(oe=!0)}),wt=x(`quest:done`,async()=>{fe||(await t.reload(),await z(),!fe&&!pe&&et())}),Tt=function(e,t){let n=()=>{e.classList.toggle(`base-resting`,document.hidden),document.hidden||t()};return document.addEventListener(`visibilitychange`,n),()=>document.removeEventListener(`visibilitychange`,n)}(c,()=>{!fe&&!pe&&et()});function Et(){fe=!0,Tt(),wt(),Ct(),St(),F?.drop(),V.stop(),clearTimeout(de),rn.disconnect(),T.stop(),v?.leave(),c.remove(),s()}function en(e){e===`exit`?Et():e===`gate`?it(()=>rt(async()=>{await ru(),await z()})):e===`tunnel`?bt(e,ao.pickDragonToExplore):e===`lectern`?it(()=>rt(()=>wa())):e===`starlamp`?be(ao.starLantern):e===`crystals`?be(function(e,t){return e===0?`Hier ist Platz für Glitzerkristalle. In jedem Abenteuer liegt einer versteckt!`:e>=t?`Alle ${t} Glitzerkristalle gefunden! Wie das funkelt!`:`${e} von ${t} Glitzerkristallen gefunden. Die anderen liegen noch im Abenteuer versteckt.`}(L.filter(Boolean).length,L.length)):e===`slate`?bt(e,ao.pickDragonToLearn):e===`chest`?bt(e,ao.pickDragonToPlay):e===`basket`&&(t.food()<=0||!k.length?be(k.length?su(0):`${su(t.food())} ${ou}`):bt(e,`${su(t.food())}. ${ao.pickDragonToFeed}`))}let tn=e=>D.places.map(t=>{let n=R.get(t.id).button.getBoundingClientRect();return{...t,x:(n.left+n.width/2-e.left)/E}});function nn(e,t){let n=f.getBoundingClientRect(),r=pu(tn(n),(e-n.left)/E,(t-n.top)/E,_g,e=>pg(ge(e.id).friend.growth)*.6);r?.id===_e?be(ve()):r?dt(r.id,{x:e,y:t}):be(ao.pickDragonToFeed)}f.addEventListener(`click`,()=>{be(``),ie&&(ie=null,et()),ot()}),w.addEventListener(`click`,Et),v&&d.addEventListener(`scroll`,()=>v.look(d.scrollLeft),{passive:!0});let rn=new ResizeObserver(nt);y.innerHTML=`${ee(`star`,`⭐`)} ${rs(N,M)}`,y.setAttribute(`aria-label`,`${rs(N,M)} Sterne`),document.body.append(c),nt(),et(),ut(),ye();let an=D.places.find(e=>e.id===k[0]?.friend.id);an&&an.x*E+Se(k[0].friend)/2>d.clientWidth-8&&(d.scrollLeft=an.x*E-d.clientWidth/2),rn.observe(c);for(let e of me.values())xe(e,ug);e&&en(`basket`),c.tabIndex=-1,c.focus({preventScroll:!0})})}var xg=(e,t,n)=>{let r=document.createElement(e);return r.className=t,n!=null&&(r.textContent=n),r};function Sg(e){let t=xg(`li`,`quests-goal${e.done?` quests-done`:``}`),n=xg(`div`,`quests-bar`);n.setAttribute(`role`,`progressbar`),n.setAttribute(`aria-valuemin`,`0`),n.setAttribute(`aria-valuemax`,String(e.target)),n.setAttribute(`aria-valuenow`,String(e.count));let r=xg(`span`,``);r.style.width=`${Math.round(100*e.count/e.target)}%`,n.append(r);let i=xg(`span`,`quests-mark`,``);return e.done&&(i.innerHTML=ee(`tick`,`✓`)),t.append(i,xg(`p`,`quests-text`,e.text),xg(`p`,`quests-count`,e.done?`Geschafft!`:`${e.count} von ${e.target}`),n),t}var Cg=()=>{let e=v(`quest`),t=`2 Beeren`;return e>0?`Für jedes Ziel bekommst du ${e===1?`1 Stern`:`${e} Sterne`} und ${t}. Mit Sternen machst du Höhle und Garten schöner.`:`Für jedes Ziel bekommst du ${t}.`},wg=e=>e===1?`An einem Tag hast du schon alle Ziele geschafft.`:`An ${e} Tagen hast du schon alle Ziele geschafft.`;function Tg(){return new Promise(e=>{let t=xg(`div`,`quests`);t.setAttribute(`role`,`dialog`),t.setAttribute(`aria-modal`,`true`);let n=xg(`header`,`quests-header`),r=xg(`button`,`quests-close secondary`,`Zurück`);r.type=`button`,n.append(xg(`h2`,``,`Ziele für heute`),r);let i=xg(`div`,`quests-board`),a=xg(`p`,`quests-hello`),o=xg(`ul`,`quests-list`),s=xg(`p`,`quests-says`),c=xg(`p`,`quests-days`);i.append(a,o,s),t.append(n,i,c);async function l(){let e=await D.view();t.isConnected&&(a.textContent=e.first&&!e.full?S.welcome:``,a.hidden=a.textContent===``,o.replaceChildren(...e.goals.map(Sg)),s.textContent=e.full?`Alle Ziele geschafft! Morgen hängen neue hier.`:Cg(),c.textContent=e.fullDays>0?wg(e.fullDays):``)}let u=x(`quests:changed`,()=>l().catch(e=>console.warn(e)));r.addEventListener(`click`,()=>{u(),t.remove(),e()}),document.body.append(t),l().catch(e=>console.warn(e))})}function Eg(){if(!(`wakeLock`in navigator))return()=>{};let e=null,t=!1,n=async()=>{if(!(t||e||document.visibilityState!==`visible`))try{e=await navigator.wakeLock.request(`screen`),e.addEventListener(`release`,()=>{e=null}),t&&e.release()}catch{}};return document.addEventListener(`visibilitychange`,n),n(),()=>{t=!0,document.removeEventListener(`visibilitychange`,n),e?.release()}}var e_=[[20,19],[29,17],[38,19],[16,23],[25,22],[34,22],[42,23],[21,26],[37,26]];function t_(e){let t=Math.max(0,Math.round(Number(e)||0));return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 56" width="84" height="56" aria-hidden="true">
<ellipse cx="29" cy="51" rx="24" ry="4" fill="rgb(20 30 20 / 0.35)"/>
<path d="M9 22c2-13 10-19 20-19s18 6 20 19" fill="none" stroke="#8a6238" stroke-width="3.5" stroke-linecap="round"/>
${e_.slice(0,function(e){let t=Math.max(0,Math.min(20,Math.round(Number(e)||0)));return t===0?0:Math.max(1,Math.round(t/20*e_.length))}(t)).map(([e,t])=>`<circle cx="${e}" cy="${t}" r="4.6" fill="#e8425a" stroke="#a3233b" stroke-width="1.2"/><circle cx="${e-1.3}" cy="${t-1.5}" r="1.1" fill="#fff" opacity=".8"/>`).join(``)}
<path d="M6 24h46l-5 22c-1 3-3 4-6 4H17c-3 0-5-1-6-4z" fill="#d9a441" stroke="#6b4522" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M9 32h40M11 40h36M18 25l3 24M29 25v25M40 25l-3 24" stroke="#a9772a" stroke-width="2" fill="none"/>
<rect x="5" y="21" width="48" height="6" rx="3" fill="#e8bf63" stroke="#6b4522" stroke-width="2"/>
<rect x="50" y="26" width="32" height="24" rx="6" fill="#a8743f" stroke="#6b4522" stroke-width="2.5"/>
<text x="66" y="44" text-anchor="middle" font-size="18" font-weight="700" fill="#fff5d9" font-family="inherit">${t}</text>
</svg>`}var n_={lat:48.1678,lon:11.2243},r_={1:`denied`,2:`unavailable`,3:`timeout`};function i_(e,t){if(!(`geolocation`in navigator))return t(`unsupported`),()=>{};let n=navigator.geolocation.watchPosition(t=>e({lat:t.coords.latitude,lon:t.coords.longitude,accuracy:t.coords.accuracy}),e=>t(r_[e.code]??`unavailable`),{enableHighAccuracy:!0,maximumAge:2e3,timeout:2e4});return()=>navigator.geolocation.clearWatch(n)}var a_=18e5;function o_(e){return e=Math.imul(e^e>>>16,0x85ebca6b),((e=Math.imul(e^e>>>13,0xc2b2ae35))^e>>>16)>>>0}function s_(...e){let t=0x9e3779b9;for(let n of e)t=o_((t^(n|0))+0x7f4a7c15);return t}function c_(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}function l_(e,t,n,r=0){let i=function(e,t,n){return s_(e,t,n,1)%a_}(e,t,r),a=Math.floor((n+i)/a_),o=c_(s_(e,t,a,r,2)),s=o(),c=s<.35?0:s<.8?1:2,l=[];for(let n=0;n<c;n++){let s=yt(e+.05+o()*.9,t+.05+o()*.9,17);l.push({id:`17-${e}-${t}-${a}-${n}`,lat:s.lat,lon:s.lon,seed:s_(e,t,a,r,3+n),roll:o(),until:(a+1)*a_-i})}return l}function u_(e,t,n,r=0){let i=vt(e.lat,e.lon,17),a=40075016.686*Math.cos(e.lat*Math.PI/180)/2**17,o=Math.ceil(t/a),s=Math.floor(i.x),c=Math.floor(i.y),l=[];for(let i=-o;i<=o;i++)for(let a=-o;a<=o;a++)for(let o of l_(s+i,c+a,n,r)){let n=_t(e,o);n<=t&&l.push({...o,distance:n})}return l.sort((e,t)=>e.distance-t.distance)}var d_=new Set([`bus`,`railway`,`playground`]),f_=new Set([`bus_stop`,`bus_station`,`tram_stop`,`station`,`halt`,`subway`,`playground`]),p_={bush:160,lure:90},m_=3e5;function h_(e){return d_.has(e.class)||f_.has(e.subclass)?`lure`:`bush`}var g_=e=>Math.round(e*1e5);function __(e,t,n){let r=Math.cos((Math.floor(t.lat)+.5)*Math.PI/180),i=new Map;for(let a of e){let e=_t(t,a);if(!(e<=n))continue;let o=h_(a),s=p_[o]/111320,c=`${o}:${Math.floor(a.lat/s)}:${Math.floor(a.lon/(s/r))}`,l=`${o}:${g_(a.lat)}:${g_(a.lon)}`,u=a.rank??99,d=i.get(c);(!d||u<d.rank||u===d.rank&&l<d.key)&&i.set(c,{key:l,kind:o,lat:a.lat,lon:a.lon,distance:e,rank:u})}return[...i.values()].map(({rank:e,...t})=>t).sort((e,t)=>e.distance-t.distance)}function v_(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}function y_(e,t,n=0){let r=g_(e.lat),i=g_(e.lon),a=s_(r,i,n,11)%a_,o=Math.floor((t+a)/a_),s=v_(s_(r,i,o,n,12)),c=s(),l=c<.4?0:c<.88?1:2,u=[];for(let t=0;t<l;t++){let c=bt(e,12+s()*33,s()*360);u.push({id:`L-${r}-${i}-${o}-${t}`,lat:c.lat,lon:c.lon,seed:s_(r,i,o,n,13+t),roll:s(),until:(o+1)*a_-a})}return u}function b_(e,t){let n=t>>>0;for(let t=0;t<e.length;t++)n^=e.charCodeAt(t),n=Math.imul(n,16777619)>>>0;return n}function x_(e,t){let n=`${t}|${e}|${t}`;return`t${b_(n,0x811c9dc5).toString(36)}${b_(n,0x9747b28c).toString(36)}`}function S_(e){return typeof e==`string`&&/^t[0-9a-z]{2,14}$/.test(e)}function C_(e,t,n,r=61){let i=e&&typeof e==`object`&&typeof e.value==`string`,a=r<=60;return i&&e.day===t?e.before&&!a?{day:e.day,value:e.value}:e:i&&e.day===t-1&&a?{day:t,value:n,before:e.value}:{day:t,value:n}}var w_=5,T_=120;async function E_(e,{viewRadius:t,standAt:n,reach:r,walkTo:i,tag:a,tagBefore:o=null,onFood:s,toast:c}){let u=new Map,d=[],f=null,p=(e,t)=>Object.fromEntries(Object.entries(e).filter(([e,n])=>S_(e)&&n>t)),m=await b(`bushes`,{},e=>p(e,Date.now()));s(await A(`food`,3));let h=e=>Math.max(m[a(e)]??0,o?m[o(e)]??0:0),g=new Set;async function _(e,t){if(!f||g.has(e.key))return;let n=_t(f,e);if(n>r()){if(i(e,t))return;c(`Der Beerenbusch ist noch ${Math.round(n-r())} m zu weit weg.`);return}let a=Date.now();if(h(e.key)>a)c(`Hier wachsen gerade neue Beeren. Komm später wieder!`);else{g.add(e.key);try{await v(e,a)}finally{g.delete(e.key)}}}async function v(e,t){let n=await A(`food`,3);if(n>=20){c(`Dein Korb ist voll. Füttere erst deine Drachen!`);return}let r=await b(`food`,3,n=>l(n,function(e,t){let[,n,r]=e.key.split(`:`);return 1+s_(Number(n),Number(r),Math.floor(t/m_),21)%3}(e,t)));m=await b(`bushes`,{},n=>({...p(n,t),[a(e.key)]:t+m_})),s(r),w(`berries`);let i=r-n;N(`berries:picked`,{count:i}),c(i===1?`Du hast 1 Beere gepflückt!`:`Du hast ${i} Beeren gepflückt!`),x()}function y(t){let r=n(t.lat,t.lon);if(r===null)return!1;let i={...t,...r};if(!r)return u.set(i.key,{place:i,stood:null}),!0;let a=document.createElement(i.kind===`bush`?`button`:`div`);return a.className=`place-marker place-${i.kind}`,i.kind===`bush`?(a.type=`button`,a.setAttribute(`aria-label`,`Beerenbusch`),a.addEventListener(`click`,e=>{e.stopPropagation(),_(i,e)})):a.setAttribute(`aria-label`,`Treffpunkt: hier kommen gern Drachen vorbei`),u.set(i.key,{place:i,stood:e.stand(a,i,{kind:i.kind})}),!0}function x(){let e=Date.now();for(let{place:t,stood:n}of u.values())n?.set({near:!!f&&_t(f,t)<=r(),resting:h(t.key)>e})}let S=0,C={refresh(n){f=n;let r=e.pois();r&&(d=__(r,f,t));let i=new Set(d.map(e=>e.key));clearTimeout(S);let a=0;for(let e of d)if(!(u.has(e.key)||!y(e)||++a<w_)){S=setTimeout(()=>C.refresh(f),T_);break}for(let[e,t]of u)i.has(e)||(t.stood?.remove(),u.delete(e));return x(),d.filter(e=>e.kind===`lure`)}};return C}var e1=2;function t1(e){let t=Math.min(1,Math.max(0,((Number.isFinite(e)?Math.max(0,e):0)-e1)/12));return Math.round((60+t*160)/10)*10}function n1(e,t,n){let r=Number.isFinite(e)?Math.max(0,e):0;if(!(n>0)||!(t>=0))return r;let i=Math.min(40,t/n);return r*.6+i*.4}var r1=.5,i1=.2;function a1(e,t,n,r=60){return{bearing:((e.bearing-t*r1)%360+540)%360-180,pitch:Math.min(r,Math.max(20,e.pitch-n*i1))}}function o1(e,t,n,r){let i=Math.max(0,Number(e)||0);if(!t||!n||!(r>0))return{walked:i,stretches:0};let a=_t(t,n);if(a<4||a/r>4.5)return{walked:i,stretches:0};let o=i+a;return{walked:o,stretches:Math.floor(o/300)-Math.floor(i/300)}}function s1(e,{on:t}){let n=()=>{};return queueMicrotask(()=>{t.missing(`never`),t.ready()}),{pad:e,under:()=>null,around:()=>({ways:[],houses:[],water:[]}),pois:()=>null,stand:()=>({set:n,animate:n,move:n,remove:n}),center:n,reach:n,turn:n,ease:n}}var c1=1e3,l1=1001,u1=1002,d1=1003,f1=1004,p1=1005,m1=1006,h1=1007,g1=1008,_1=1009,v1=1010,y1=1011,b1=1012,x1=1013,S1=1014,C1=1015,w1=1016,T1=1017,E1=1018,e0=1020,t0=35902,n0=35899,r0=1021,i0=1022,a0=1023,o0=1026,s0=1027,c0=1028,l0=1029,u0=1030,d0=1031,f0=1033,p0=33776,m0=33777,h0=33778,g0=33779,_0=35840,v0=35841,y0=35842,b0=35843,x0=36196,S0=37492,C0=37496,w0=37488,T0=37489,E0=37490,ev=37491,tv=37808,nv=37809,rv=37810,iv=37811,av=37812,ov=37813,sv=37814,cv=37815,lv=37816,uv=37817,dv=37818,fv=37819,pv=37820,mv=37821,hv=36492,gv=36494,_v=36495,vv=36283,yv=36284,bv=36285,xv=36286,Sv=2300,Cv=2301,wv=2302,Tv=2303,Ev=2400,ey=2401,ty=2402,ny=3200,ry=`srgb`,iy=`srgb-linear`,ay=`linear`,oy=`srgb`,sy=7680,cy=7682,ly=35044,uy=2e3;function dy(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function fy(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function py(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function my(){let e=py(`canvas`);return e.style.display=`block`,e}var hy={};function gy(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function _y(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function q(...e){e=_y(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function J(...e){e=_y(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function vy(...e){let t=e.join(` `);t in hy||(hy[t]=!0,q(...e))}function yy(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var by={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},xy=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},Sy=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),Cy=Math.PI/180,wy=180/Math.PI;function Ty(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(Sy[e&255]+Sy[e>>8&255]+Sy[e>>16&255]+Sy[e>>24&255]+`-`+Sy[t&255]+Sy[t>>8&255]+`-`+Sy[t>>16&15|64]+Sy[t>>24&255]+`-`+Sy[n&63|128]+Sy[n>>8&255]+`-`+Sy[n>>16&255]+Sy[n>>24&255]+Sy[r&255]+Sy[r>>8&255]+Sy[r>>16&255]+Sy[r>>24&255]).toLowerCase()}function Ey(e,t,n){return Math.max(t,Math.min(n,e))}function e2(e,t){return(e%t+t)%t}function t2(e,t,n){return(1-n)*e+n*t}function n2(e){return 2**Math.floor(Math.log2(e))}function r2(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function i2(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=r2(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function a2(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=r2(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var Y=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ey(this.x,e.x,t.x),this.y=Ey(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ey(this.x,e,t),this.y=Ey(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ey(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ey(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},o2=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:q(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ey(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},X=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(c2.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(c2.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ey(this.x,e.x,t.x),this.y=Ey(this.y,e.y,t.y),this.z=Ey(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ey(this.x,e,t),this.y=Ey(this.y,e,t),this.z=Ey(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ey(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return s2.copy(this).projectOnVector(e),this.sub(s2)}reflect(e){return this.sub(s2.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ey(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},s2=new X,c2=new o2,Z=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return vy(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(l2.makeScale(e,t)),this}rotate(e){return vy(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(l2.makeRotation(-e)),this}translate(e,t){return vy(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(l2.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},l2=new Z,u2=new Z().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),d2=new Z().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),f2=function(){let e={enabled:!0,workingColorSpace:iy,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=p2(e.r),e.g=p2(e.g),e.b=p2(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=m2(e.r),e.g=m2(e.g),e.b=m2(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?ay:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[iy]:{primaries:t,whitePoint:r,transfer:ay,toXYZ:u2,fromXYZ:d2,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:ry},outputColorSpaceConfig:{drawingBufferColorSpace:ry}},[ry]:{primaries:t,whitePoint:r,transfer:oy,toXYZ:u2,fromXYZ:d2,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:ry}}}),e}();function p2(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function m2(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var h2,g2=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{h2===void 0&&(h2=py(`canvas`)),h2.width=e.width,h2.height=e.height;let t=h2.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=h2}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=py(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=p2(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(p2(t[e]/255)*255):t[e]=p2(t[e]);return{data:t,width:e.width,height:e.height}}return q(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},_2=0,v2=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:_2++}),this.uuid=Ty(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(y2(r[t].image)):e.push(y2(r[t]))}else e=y2(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function y2(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?g2.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(q(`Texture: Unable to serialize Texture.`),{})}var b2=0,x2=new X,S2=class e extends xy{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=l1,i=l1,a=m1,o=g1,s=a0,c=_1,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:b2++}),this.uuid=Ty(),this.name=``,this.source=new v2(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new Y(0,0),this.repeat=new Y(1,1),this.center=new Y(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Z,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(x2).x}get height(){return this.source.getSize(x2).y}get depth(){return this.source.getSize(x2).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){q(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?q(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case c1:e.x-=Math.floor(e.x);break;case l1:e.x=e.x<0?0:1;break;case u1:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case c1:e.y-=Math.floor(e.y);break;case l1:e.y=e.y<0?0:1;break;case u1:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};S2.DEFAULT_IMAGE=null,S2.DEFAULT_MAPPING=300,S2.DEFAULT_ANISOTROPY=1;var C2=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=Ey(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ey(this.x,e.x,t.x),this.y=Ey(this.y,e.y,t.y),this.z=Ey(this.z,e.z,t.z),this.w=Ey(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ey(this.x,e,t),this.y=Ey(this.y,e,t),this.z=Ey(this.z,e,t),this.w=Ey(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ey(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},w2=class extends xy{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:m1,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new C2(0,0,e,t),this.scissorTest=!1,this.viewport=new C2(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new S2({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:m1,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new v2(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},T2=class extends w2{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},E2=class extends S2{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=d1,this.minFilter=d1,this.wrapR=l1,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},e4=class extends S2{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=d1,this.minFilter=d1,this.wrapR=l1,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},t4=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/n4.setFromMatrixColumn(e,0).length(),i=1/n4.setFromMatrixColumn(e,1).length(),a=1/n4.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(i4,e,a4)}lookAt(e,t,n){let r=this.elements;return c4.subVectors(e,t),c4.lengthSq()===0&&(c4.z=1),c4.normalize(),o4.crossVectors(n,c4),o4.lengthSq()===0&&(Math.abs(n.z)===1?c4.x+=1e-4:c4.z+=1e-4,c4.normalize(),o4.crossVectors(n,c4)),o4.normalize(),s4.crossVectors(c4,o4),r[0]=o4.x,r[4]=s4.x,r[8]=c4.x,r[1]=o4.y,r[5]=s4.y,r[9]=c4.y,r[2]=o4.z,r[6]=s4.z,r[10]=c4.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],ee=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*ee,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*ee,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*ee,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=n4.set(r[0],r[1],r[2]).length(),o=n4.set(r[4],r[5],r[6]).length(),s=n4.set(r[8],r[9],r[10]).length();i<0&&(a=-a),r4.copy(this);let c=1/a,l=1/o,u=1/s;return r4.elements[0]*=c,r4.elements[1]*=c,r4.elements[2]*=c,r4.elements[4]*=l,r4.elements[5]*=l,r4.elements[6]*=l,r4.elements[8]*=u,r4.elements[9]*=u,r4.elements[10]*=u,t.setFromRotationMatrix(r4),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=uy,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=uy,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},n4=new X,r4=new t4,i4=new X(0,0,0),a4=new X(1,1,1),o4=new X,s4=new X,c4=new X,l4=new t4,u4=new o2,d4=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(Ey(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-Ey(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(Ey(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-Ey(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(Ey(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-Ey(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:q(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return l4.makeRotationFromQuaternion(e),this.setFromRotationMatrix(l4,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return u4.setFromEuler(this),this.setFromQuaternion(u4,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};d4.DEFAULT_ORDER=`XYZ`;var f4=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},p4=0,m4=new X,h4=new o2,g4=new t4,_4=new X,v4=new X,y4=new X,b4=new o2,x4=new X(1,0,0),S4=new X(0,1,0),C4=new X(0,0,1),w4={type:`added`},T4={type:`removed`},E4={type:`childadded`,child:null},e3={type:`childremoved`,child:null},t3=!0,n3=!0,r3=class e extends xy{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:p4++}),this.uuid=Ty(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new X,n=new d4,r=new o2,i=new X(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new t4},normalMatrix:{value:new Z}}),this.matrix=new t4,this.matrixWorld=new t4,this.matrixAutoUpdate=t3,this.matrixWorldAutoUpdate=n3,this.matrixWorldNeedsUpdate=!1,this.layers=new f4,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return h4.setFromAxisAngle(e,t),this.quaternion.multiply(h4),this}rotateOnWorldAxis(e,t){return h4.setFromAxisAngle(e,t),this.quaternion.premultiply(h4),this}rotateX(e){return this.rotateOnAxis(x4,e)}rotateY(e){return this.rotateOnAxis(S4,e)}rotateZ(e){return this.rotateOnAxis(C4,e)}translateOnAxis(e,t){return m4.copy(e).applyQuaternion(this.quaternion),this.position.add(m4.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(x4,e)}translateY(e){return this.translateOnAxis(S4,e)}translateZ(e){return this.translateOnAxis(C4,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(g4.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?_4.copy(e):_4.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),v4.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?g4.lookAt(v4,_4,this.up):g4.lookAt(_4,v4,this.up),this.quaternion.setFromRotationMatrix(g4),r&&(g4.extractRotation(r.matrixWorld),h4.setFromRotationMatrix(g4),this.quaternion.premultiply(h4.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(J(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(w4),E4.child=e,this.dispatchEvent(E4),E4.child=null):J(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(T4),e3.child=e,this.dispatchEvent(e3),e3.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),g4.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),g4.multiply(e.parent.matrixWorld)),e.applyMatrix4(g4),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(w4),E4.child=e,this.dispatchEvent(E4),E4.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(v4,e,y4),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(v4,b4,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return vy(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),t3}static set DEFAULT_MATRIX_AUTO_UPDATE(e){vy(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),t3=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return vy(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),n3}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){vy(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),n3=e}};r3.DEFAULT_UP=new X(0,1,0);var i3=class extends r3{constructor(){super(),this.isGroup=!0,this.type=`Group`}},a3={type:`move`},o3=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new i3,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new i3,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new i3,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(a3)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new i3;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},s3={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},c3={h:0,s:0,l:0},l3={h:0,s:0,l:0};function u3(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var d3=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ry){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,f2.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=f2.workingColorSpace){return this.r=e,this.g=t,this.b=n,f2.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=f2.workingColorSpace){if(e=e2(e,1),t=Ey(t,0,1),n=Ey(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=u3(i,r,e+1/3),this.g=u3(i,r,e),this.b=u3(i,r,e-1/3)}return f2.colorSpaceToWorking(this,r),this}setStyle(e,t=ry){function n(t){t!==void 0&&parseFloat(t)<1&&q(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:q(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);q(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ry){let n=s3[e.toLowerCase()];return n===void 0?q(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=p2(e.r),this.g=p2(e.g),this.b=p2(e.b),this}copyLinearToSRGB(e){return this.r=m2(e.r),this.g=m2(e.g),this.b=m2(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ry){return f2.workingToColorSpace(f3.copy(this),e),Math.round(Ey(f3.r*255,0,255))*65536+Math.round(Ey(f3.g*255,0,255))*256+Math.round(Ey(f3.b*255,0,255))}getHexString(e=ry){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=f2.workingColorSpace){f2.workingToColorSpace(f3.copy(this),t);let n=f3.r,r=f3.g,i=f3.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=f2.workingColorSpace){return f2.workingToColorSpace(f3.copy(this),t),e.r=f3.r,e.g=f3.g,e.b=f3.b,e}getStyle(e=ry){f2.workingToColorSpace(f3.copy(this),e);let t=f3.r,n=f3.g,r=f3.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(c3),this.setHSL(c3.h+e,c3.s+t,c3.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(c3),e.getHSL(l3),c3.s===0&&(c3.h=l3.h),l3.s===0&&(l3.h=c3.h);let n=t2(c3.h,l3.h,t),r=t2(c3.s,l3.s,t),i=t2(c3.l,l3.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},f3=new d3;d3.NAMES=s3;var p3=class extends r3{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new d4,this.environmentIntensity=1,this.environmentRotation=new d4,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},m3=new X,h3=new X,g3=new X,_3=new X,v3=new X,y3=new X,b3=new X,x3=new X,S3=new X,C3=new X,w3=new C2,T3=new C2,E3=new C2,e6=class e{constructor(e=new X,t=new X,n=new X){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),m3.subVectors(e,t),r.cross(m3);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){m3.subVectors(r,t),h3.subVectors(n,t),g3.subVectors(e,t);let a=m3.dot(m3),o=m3.dot(h3),s=m3.dot(g3),c=h3.dot(h3),l=h3.dot(g3),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,_3)!==null&&_3.x>=0&&_3.y>=0&&_3.x+_3.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,_3)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,_3.x),s.addScaledVector(a,_3.y),s.addScaledVector(o,_3.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return w3.setScalar(0),T3.setScalar(0),E3.setScalar(0),w3.fromBufferAttribute(e,t),T3.fromBufferAttribute(e,n),E3.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(w3,i.x),a.addScaledVector(T3,i.y),a.addScaledVector(E3,i.z),a}static isFrontFacing(e,t,n,r){return m3.subVectors(n,t),h3.subVectors(e,t),m3.cross(h3).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return m3.subVectors(this.c,this.b),h3.subVectors(this.a,this.b),m3.cross(h3).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;v3.subVectors(r,n),y3.subVectors(i,n),x3.subVectors(e,n);let s=v3.dot(x3),c=y3.dot(x3);if(s<=0&&c<=0)return t.copy(n);S3.subVectors(e,r);let l=v3.dot(S3),u=y3.dot(S3);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(v3,a);C3.subVectors(e,i);let f=v3.dot(C3),p=y3.dot(C3);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(y3,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return b3.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(b3,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(v3,a).addScaledVector(y3,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},t6=class{constructor(e=new X(1/0,1/0,1/0),t=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(r6.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(r6.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=r6.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,r6):r6.fromBufferAttribute(r,t),r6.applyMatrix4(e.matrixWorld),this.expandByPoint(r6);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),i6.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),i6.copy(e.boundingBox)),i6.applyMatrix4(e.matrixWorld),this.union(i6)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,r6),r6.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(d6),f6.subVectors(this.max,d6),a6.subVectors(e.a,d6),o6.subVectors(e.b,d6),s6.subVectors(e.c,d6),!g6(h6,a6,o6,s6,f6)))return!1;c6.subVectors(o6,a6),l6.subVectors(s6,o6),u6.subVectors(a6,s6);let t=[0,-c6.z,c6.y,0,-l6.z,l6.y,0,-u6.z,u6.y,c6.z,0,-c6.x,l6.z,0,-l6.x,u6.z,0,-u6.x,-c6.y,c6.x,0,-l6.y,l6.x,0,-u6.y,u6.x,0];return g6(t,a6,o6,s6,f6)?(p6.crossVectors(c6,l6),t=[p6.x,p6.y,p6.z],g6(t,a6,o6,s6,f6)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,r6).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(r6).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(n6[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),n6[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),n6[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),n6[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),n6[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),n6[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),n6[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),n6[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(n6)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},n6=[new X,new X,new X,new X,new X,new X,new X,new X],r6=new X,i6=new t6,a6=new X,o6=new X,s6=new X,c6=new X,l6=new X,u6=new X,d6=new X,f6=new X,p6=new X,m6=new X,h6=[1,0,0,0,1,0,0,0,1];function g6(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){m6.fromArray(e,a);let o=i.x*Math.abs(m6.x)+i.y*Math.abs(m6.y)+i.z*Math.abs(m6.z),s=t.dot(m6),c=n.dot(m6),l=r.dot(m6);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var _6=new X,v6=new Y,y6=0,b6=class extends xy{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:y6++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=ly,this.updateRanges=[],this.gpuType=C1,this.version=0,this._normalizationScale=e===void 0?void 0:r2(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)v6.fromBufferAttribute(this,t),v6.applyMatrix3(e),this.setXY(t,v6.x,v6.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)_6.fromBufferAttribute(this,t),_6.applyMatrix3(e),this.setXYZ(t,_6.x,_6.y,_6.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)_6.fromBufferAttribute(this,t),_6.applyMatrix4(e),this.setXYZ(t,_6.x,_6.y,_6.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_6.fromBufferAttribute(this,t),_6.applyNormalMatrix(e),this.setXYZ(t,_6.x,_6.y,_6.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_6.fromBufferAttribute(this,t),_6.transformDirection(e),this.setXYZ(t,_6.x,_6.y,_6.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?i2(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?a2(e,this.array):Math.round(e*t)}},x6=class extends b6{constructor(e,t,n){super(new Uint16Array(e),t,n)}},S6=class extends b6{constructor(e,t,n){super(new Uint32Array(e),t,n)}},C6=class extends b6{constructor(e,t,n){super(new Float32Array(e),t,n)}},w6=new t6,T6=new X,E6=new X,eb=class{constructor(e=new X,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?w6.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;T6.subVectors(e,this.center);let t=T6.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(T6,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(E6.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(T6.copy(e.center).add(E6)),this.expandByPoint(T6.copy(e.center).sub(E6))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},tb=0,nb=new t4,rb=new r3,ib=new X,ab=new t6,ob=new t6,sb=new X,cb=new X,lb=new X,ub=class e extends xy{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:tb++}),this.uuid=Ty(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(dy(e)?S6:x6)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Z().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return nb.makeRotationFromQuaternion(e),this.applyMatrix4(nb),this}rotateX(e){return nb.makeRotationX(e),this.applyMatrix4(nb),this}rotateY(e){return nb.makeRotationY(e),this.applyMatrix4(nb),this}rotateZ(e){return nb.makeRotationZ(e),this.applyMatrix4(nb),this}translate(e,t,n){return nb.makeTranslation(e,t,n),this.applyMatrix4(nb),this}scale(e,t,n){return nb.makeScale(e,t,n),this.applyMatrix4(nb),this}lookAt(e){return rb.lookAt(e),rb.updateMatrix(),this.applyMatrix4(rb.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ib).negate(),this.translate(ib.x,ib.y,ib.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new C6(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&q(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new t6);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)J(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ab.setFromBufferAttribute(n),this.morphTargetsRelative?(cb.addVectors(this.boundingBox.min,ab.min),lb.addVectors(this.boundingBox.max,ab.max),this.boundingBox.expandByPoint(cb),this.boundingBox.expandByPoint(lb)):(this.boundingBox.expandByPoint(ab.min),this.boundingBox.expandByPoint(ab.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&J(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new eb);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)J(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new X,1/0);else if(e){let n=this.boundingSphere.center;if(ab.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ob.setFromBufferAttribute(n),this.morphTargetsRelative?(cb.addVectors(ab.min,ob.min),lb.addVectors(ab.max,ob.max),ab.expandByPoint(cb),ab.expandByPoint(lb)):(ab.expandByPoint(ob.min),ab.expandByPoint(ob.max))}ab.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)sb.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(sb));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)sb.fromBufferAttribute(a,t),o&&(ib.fromBufferAttribute(e,t),sb.add(ib)),r=Math.max(r,n.distanceToSquared(sb))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&J(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){J(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new b6(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new X,s[e]=new X;let l=new X,u=new X,d=new X,f=new Y,p=new Y,m=new Y,h=new X,g=new X;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new X,b=new X,x=new X,S=new X;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new b6(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new X,i=new X,a=new X,o=new X,s=new X,c=new X,l=new X,u=new X;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)sb.fromBufferAttribute(e,t),sb.normalize(),e.setXYZ(t,sb.x,sb.y,sb.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new b6(a,r,i)}if(this.index===null)return q(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},db=new X,fb=new X,pb=new Z,mb=class{constructor(e=new X(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=db.subVectors(n,t).cross(fb.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(db),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||pb.getNormalMatrix(e),r=this.coplanarPoint(db).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},hb=0,gb=class extends xy{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:hb++}),this.uuid=Ty(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new d3(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=sy,this.stencilZFail=sy,this.stencilZPass=sy,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){q(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?q(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new d3().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new mb().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new Y().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Y().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},_b=new X,vb=new X,yb=new X,bb=new X,xb=class{constructor(e=new X,t=new X(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,_b)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=_b.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(_b.copy(this.origin).addScaledVector(this.direction,t),_b.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){vb.copy(e).add(t).multiplyScalar(.5),yb.copy(t).sub(e).normalize(),bb.copy(this.origin).sub(vb);let i=e.distanceTo(t)*.5,a=-this.direction.dot(yb),o=bb.dot(this.direction),s=-bb.dot(yb),c=bb.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(vb).addScaledVector(yb,d),f}intersectSphere(e,t){if(e.radius<0)return null;_b.subVectors(e.center,this.origin);let n=_b.dot(this.direction),r=_b.dot(_b)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,_b)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,ee=1/w,te=T-P*D,ne=E-F*D,re=O-P*A,ie=k-F*A,ae=j-P*N,I=M-F*N,L=ae*ie-I*re,oe=te*I-ne*ae,se=re*ne-ie*te;if(r){if(L<0||oe<0||se<0)return null}else if((L<0||oe<0||se<0)&&(L>0||oe>0||se>0))return null;let ce=L+oe+se;if(ce===0)return null;let le=ee*(L*D+oe*A+se*N);return(ce>0?le<0:le>0)?null:this.at(le/ce,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Sb=class extends gb{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new d3(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new d4,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Cb=new t4,wb=new xb,Tb=new eb,Eb=new X,e8=new X,t8=new X,n8=new X,r8=new X,i8=new X,a8=new X,o8=new Y,s8=new Y,c8=new Y,l8=new C2,u8=new C2,d8=new X,f8=new X,p8=class extends r3{constructor(e=new ub,t=new Sb){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){u8.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(l8.fromBufferAttribute(a[e],t),o?u8.addScaledVector(l8,r):u8.addScaledVector(l8.sub(n),r))}n.add(u8)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Tb.copy(n.boundingSphere),Tb.applyMatrix4(i),wb.copy(e.ray).recast(e.near),Tb.containsPoint(wb.origin)===!1&&(wb.intersectSphere(Tb,Eb)===null||wb.origin.distanceToSquared(Eb)>(e.far-e.near)**2)||(Cb.copy(i).invert(),wb.copy(e.ray).applyMatrix4(Cb),(n.boundingBox===null||wb.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,wb)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=h8(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=h8(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=h8(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=h8(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function m8(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;f8.copy(s),f8.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(f8);return c<n.near||c>n.far?null:{distance:c,point:f8.clone(),object:e}}function h8(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,e8),e.getVertexAttribute(`position`,c,t8),e.getVertexAttribute(`position`,l,n8);let u=m8(e,t,n,r,e8,t8,n8,d8);if(u){let t=new X;e6.getBarycoord(d8,e8,t8,n8,t),i&&(e.getVertexAttribute(`uv`,s,o8),e.getVertexAttribute(`uv`,c,s8),e.getVertexAttribute(`uv`,l,c8),u.uv=new Y().addScaledVector(o8,t.x).addScaledVector(s8,t.y).addScaledVector(c8,t.z)),a&&(e.getVertexAttribute(`uv1`,s,o8),e.getVertexAttribute(`uv1`,c,s8),e.getVertexAttribute(`uv1`,l,c8),u.uv1=new Y().addScaledVector(o8,t.x).addScaledVector(s8,t.y).addScaledVector(c8,t.z)),o&&(e.getVertexAttribute(`normal`,s,r8),e.getVertexAttribute(`normal`,c,i8),e.getVertexAttribute(`normal`,l,a8),u.normal=new X().addScaledVector(r8,t.x).addScaledVector(i8,t.y).addScaledVector(a8,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new X,materialIndex:0};e6.getNormal(e8,t8,n8,n.normal),u.face=n,u.barycoord=t}return u}var g8=class extends S2{constructor(e=null,t=1,n=1,r,i,a,o,s,c=d1,l=d1,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},_8=class extends b6{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},v8=new eb,y8=new Y(.5,.5),b8=new X,x8=class{constructor(e=new mb,t=new mb,n=new mb,r=new mb,i=new mb,a=new mb){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=uy,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),v8.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),v8.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(v8)}intersectsSprite(e){return v8.center.set(0,0,0),v8.radius=.7071067811865476+y8.distanceTo(e.center),v8.applyMatrix4(e.matrixWorld),this.intersectsSphere(v8)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(b8.x=r.normal.x>0?e.max.x:e.min.x,b8.y=r.normal.y>0?e.max.y:e.min.y,b8.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(b8)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},S8=new t4,C8=class e{constructor(){this.coordinateSystem=uy,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];S8.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new x8),n[e].setFromProjectionMatrix(S8,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new x8),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},w8=class extends S2{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},T8=class extends S2{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},E8=class extends S2{constructor(e,t,n=S1,r,i,a,o=d1,s=d1,c,l=o0,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new v2(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},ex=class extends E8{constructor(e,t=S1,n=301,r,i,a=d1,o=d1,s,c=o0){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},tx=class extends S2{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},nx=class e extends ub{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new C6(c,3)),this.setAttribute(`normal`,new C6(l,3)),this.setAttribute(`uv`,new C6(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new X;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},rx=class e extends ub{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new X,l=new Y;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new C6(a,3)),this.setAttribute(`normal`,new C6(o,3)),this.setAttribute(`uv`,new C6(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ix=class e extends ub{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new C6(p,3)),this.setAttribute(`normal`,new C6(m,3)),this.setAttribute(`uv`,new C6(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},ax=class e extends ub{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new X,d=new X,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new C6(p,3)),this.setAttribute(`normal`,new C6(m,3)),this.setAttribute(`uv`,new C6(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function ox(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(cx(i))i.isRenderTargetTexture?(q(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(cx(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function sx(e){let t={};for(let n=0;n<e.length;n++){let r=ox(e[n]);for(let e in r)t[e]=r[e]}return t}function cx(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function lx(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ux(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:f2.workingColorSpace}var dx={clone:ox,merge:sx},fx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,px=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,mx=class extends gb{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=fx,this.fragmentShader=px,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ox(e.uniforms),this.uniformsGroups=lx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new d3().setHex(r.value);break;case`v2`:this.uniforms[n].value=new Y().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new X().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new C2().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Z().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new t4().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},hx=class extends mx{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},gx=class extends gb{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=ny,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},_x=class extends gb{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function vx(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function yx(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var bx=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},xx=class extends bx{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ev,endingEnd:Ev}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ey:i=e,o=2*t-n;break;case ty:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ey:a=e,s=2*n-t;break;case ty:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Sx=class extends bx{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Cx=class extends bx{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},wx=class extends bx{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=e5(n,t,g,y,r);i[p]=Tx(x,o,_,b,m)}return i}};function Tx(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Ex(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function e5(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Tx(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Ex(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var t5=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=vx(t,this.TimeBufferType),this.values=vx(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:vx(e.times,Array),values:vx(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),yx(e.settings)&&(n.settings={inTangents:vx(e.settings.inTangents,Array),outTangents:vx(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Cx(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Sx(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new xx(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new wx(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Sv:t=this.InterpolantFactoryMethodDiscrete;break;case Cv:t=this.InterpolantFactoryMethodLinear;break;case wv:t=this.InterpolantFactoryMethodSmooth;break;case Tv:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return q(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Sv;case this.InterpolantFactoryMethodLinear:return Cv;case this.InterpolantFactoryMethodSmooth:return wv;case this.InterpolantFactoryMethodBezier:return Tv}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;yx(this.settings)&&(n5(this.settings.inTangents,e),n5(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;yx(this.settings)&&(r5(this.settings.inTangents,e),r5(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(J(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(J(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){J(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){J(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&fy(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){J(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===wv,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,yx(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function n5(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function r5(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}t5.prototype.ValueTypeName=``,t5.prototype.TimeBufferType=Float32Array,t5.prototype.ValueBufferType=Float32Array,t5.prototype.DefaultInterpolation=Cv;var i5=class extends t5{constructor(e,t,n){super(e,t,n)}};i5.prototype.ValueTypeName=`bool`,i5.prototype.ValueBufferType=Array,i5.prototype.DefaultInterpolation=Sv,i5.prototype.InterpolantFactoryMethodLinear=void 0,i5.prototype.InterpolantFactoryMethodSmooth=void 0;var a5=class extends t5{constructor(e,t,n,r){super(e,t,n,r)}};a5.prototype.ValueTypeName=`color`;var o5=class extends t5{constructor(e,t,n,r){super(e,t,n,r)}};o5.prototype.ValueTypeName=`number`;var s5=class extends bx{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)o2.slerpFlat(i,0,a,c-o,a,c,s);return i}},c5=class extends t5{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new s5(this.times,this.values,this.getValueSize(),e)}};c5.prototype.ValueTypeName=`quaternion`,c5.prototype.InterpolantFactoryMethodSmooth=void 0;var l5=class extends t5{constructor(e,t,n){super(e,t,n)}};l5.prototype.ValueTypeName=`string`,l5.prototype.ValueBufferType=Array,l5.prototype.DefaultInterpolation=Sv,l5.prototype.InterpolantFactoryMethodLinear=void 0,l5.prototype.InterpolantFactoryMethodSmooth=void 0;var u5=class extends t5{constructor(e,t,n,r){super(e,t,n,r)}};u5.prototype.ValueTypeName=`vector`;var d5=new X,f5=new o2,p5=new X,m5=class extends r3{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new t4,this.projectionMatrix=new t4,this.projectionMatrixInverse=new t4,this.coordinateSystem=uy,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(d5,f5,p5),p5.x===1&&p5.y===1&&p5.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(d5,f5,p5.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(d5,f5,p5),p5.x===1&&p5.y===1&&p5.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(d5,f5,p5.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},h5=new X,g5=new Y,_5=new Y,v5=class extends m5{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=wy*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Cy*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return wy*2*Math.atan(Math.tan(Cy*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){h5.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(h5.x,h5.y).multiplyScalar(-e/h5.z),h5.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(h5.x,h5.y).multiplyScalar(-e/h5.z)}getViewSize(e,t){return this.getViewBounds(e,g5,_5),t.subVectors(_5,g5)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Cy*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},y5=class extends m5{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},b5=class extends ub{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},x5=-90,S5=1,C5=class extends r3{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new v5(x5,S5,e,t);r.layers=this.layers,this.add(r);let i=new v5(x5,S5,e,t);i.layers=this.layers,this.add(i);let a=new v5(x5,S5,e,t);a.layers=this.layers,this.add(a);let o=new v5(x5,S5,e,t);o.layers=this.layers,this.add(o);let s=new v5(x5,S5,e,t);s.layers=this.layers,this.add(s);let c=new v5(x5,S5,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},w5=class extends v5{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},T5=RegExp(`[\\[\\]\\.:\\/]`,`g`),E5=`[^\\[\\]\\.:\\/]`,e7=`((?:WC+[\\/:])*)`.replace(`WC`,E5),t7=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,E5),n7=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,E5),r7=RegExp(`^`+e7+`([^\\[\\]:\\/]+)?`+t7+n7+`$`),i7=[`material`,`materials`,`bones`,`map`],a7=[`__proto__`,`constructor`,`prototype`],o7=class{constructor(e,t,n){let r=n||s7.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},s7=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(T5,``)}static parseTrackName(e){let t=r7.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);i7.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){q(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(a7.includes(r)||a7.includes(n.objectIndex)||a7.includes(i)||a7.includes(a)){J(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){J(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){J(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){J(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){J(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){J(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){J(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){J(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){J(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){J(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){J(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){J(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};s7.Composite=o7,s7.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},s7.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},s7.prototype.GetterByBindingType=[s7.prototype._getValue_direct,s7.prototype._getValue_array,s7.prototype._getValue_arrayElement,s7.prototype._getValue_toArray],s7.prototype.SetterByBindingTypeAndVersioning=[[s7.prototype._setValue_direct,s7.prototype._setValue_direct_setNeedsUpdate,s7.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[s7.prototype._setValue_array,s7.prototype._setValue_array_setNeedsUpdate,s7.prototype._setValue_array_setMatrixWorldNeedsUpdate],[s7.prototype._setValue_arrayElement,s7.prototype._setValue_arrayElement_setNeedsUpdate,s7.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[s7.prototype._setValue_fromArray,s7.prototype._setValue_fromArray_setNeedsUpdate,s7.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function c7(e,t,n,r){let i=l7(r);switch(n){case r0:return e*t;case c0:case l0:return e*t/i.components*i.byteLength;case u0:case d0:return e*t*2/i.components*i.byteLength;case i0:return e*t*3/i.components*i.byteLength;case a0:case f0:return e*t*4/i.components*i.byteLength;case p0:case m0:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case h0:case g0:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case v0:case b0:return Math.max(e,16)*Math.max(t,8)/4;case _0:case y0:return Math.max(e,8)*Math.max(t,8)/2;case x0:case S0:case w0:case T0:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case C0:case E0:case ev:case tv:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case nv:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case rv:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case iv:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case av:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ov:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case sv:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case cv:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case lv:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case uv:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case dv:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case fv:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case pv:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case mv:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case hv:case gv:case _v:return Math.ceil(e/4)*Math.ceil(t/4)*16;case vv:case yv:return Math.ceil(e/4)*Math.ceil(t/4)*8;case bv:case xv:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function l7(e){switch(e){case _1:case v1:return{byteLength:1,components:1};case b1:case y1:case w1:return{byteLength:2,components:1};case T1:case E1:return{byteLength:2,components:4};case S1:case x1:case C1:return{byteLength:4,components:1};case t0:case n0:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?q(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function u7(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function d7(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var Q={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},f7=class extends T2{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new w8(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new nx(5,5,5),i=new mx({name:`CubemapFromEquirect`,uniforms:ox(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new p8(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=m1),new C5(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},p7=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new C5(1,10,null),this._boxMesh=new p8(new nx(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=_7(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=g7(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_7(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=g7(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function m7(e,t,n){return new f7(e,{minFilter:g1,generateMipmaps:t,type:w1,colorSpace:iy,depthBuffer:n})}function h7(e,t,n){return new mx({name:e,uniforms:t,vertexShader:Q.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function g7(e){return h7(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function _7(e){return h7(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var v7=256,y7=256,b7=512,x7=class{constructor(e){this._cubeMapGenerator=new p7(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(n2(6/i),16),v7),o=Math.min(2*a,y7),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=m7(a,!1,!1),n.texture.minFilter=m1);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=S7());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(n2(n),y7),b7);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=m7(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function S7(){return h7(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var $={common:{diffuse:{value:new d3(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new Z},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Z}},envmap:{envMap:{value:null},envMapRotation:{value:new Z},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Z}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Z}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Z},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Z},normalScale:{value:new Y(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Z},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Z}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Z}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Z}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new d3(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new d3(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0},uvTransform:{value:new Z}},sprite:{diffuse:{value:new d3(0xffffff)},opacity:{value:1},center:{value:new Y(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Z},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0}}},C7={basic:{uniforms:sx([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.fog]),vertexShader:Q.meshbasic_vert,fragmentShader:Q.meshbasic_frag},lambert:{uniforms:sx([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new d3(0)},envMapIntensity:{value:1}}]),vertexShader:Q.meshlambert_vert,fragmentShader:Q.meshlambert_frag},phong:{uniforms:sx([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new d3(0)},specular:{value:new d3(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Q.meshphong_vert,fragmentShader:Q.meshphong_frag},standard:{uniforms:sx([$.common,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.roughnessmap,$.metalnessmap,$.fog,$.lights,{emissive:{value:new d3(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag},toon:{uniforms:sx([$.common,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.gradientmap,$.fog,$.lights,{emissive:{value:new d3(0)}}]),vertexShader:Q.meshtoon_vert,fragmentShader:Q.meshtoon_frag},matcap:{uniforms:sx([$.common,$.bumpmap,$.normalmap,$.displacementmap,$.fog,{matcap:{value:null}}]),vertexShader:Q.meshmatcap_vert,fragmentShader:Q.meshmatcap_frag},points:{uniforms:sx([$.points,$.fog]),vertexShader:Q.points_vert,fragmentShader:Q.points_frag},dashed:{uniforms:sx([$.common,$.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Q.linedashed_vert,fragmentShader:Q.linedashed_frag},depth:{uniforms:sx([$.common,$.displacementmap]),vertexShader:Q.depth_vert,fragmentShader:Q.depth_frag},normal:{uniforms:sx([$.common,$.bumpmap,$.normalmap,$.displacementmap,{opacity:{value:1}}]),vertexShader:Q.meshnormal_vert,fragmentShader:Q.meshnormal_frag},sprite:{uniforms:sx([$.sprite,$.fog]),vertexShader:Q.sprite_vert,fragmentShader:Q.sprite_frag},background:{uniforms:{uvTransform:{value:new Z},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Q.background_vert,fragmentShader:Q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Z}},vertexShader:Q.backgroundCube_vert,fragmentShader:Q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Q.cube_vert,fragmentShader:Q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Q.equirect_vert,fragmentShader:Q.equirect_frag},distance:{uniforms:sx([$.common,$.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Q.distance_vert,fragmentShader:Q.distance_frag},shadow:{uniforms:sx([$.lights,$.fog,{color:{value:new d3(0)},opacity:{value:1}}]),vertexShader:Q.shadow_vert,fragmentShader:Q.shadow_frag}};C7.physical={uniforms:sx([C7.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Z},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Z},clearcoatNormalScale:{value:new Y(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Z},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Z},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Z},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Z},sheen:{value:0},sheenColor:{value:new d3(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Z},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Z},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Z},transmissionSamplerSize:{value:new Y},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Z},attenuationDistance:{value:0},attenuationColor:{value:new d3(0)},specularColor:{value:new d3(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Z},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Z},anisotropyVector:{value:new Y},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Z}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag};var w7={r:0,b:0,g:0},T7=new t4,E7=new Z;E7.set(-1,0,0,0,1,0,0,0,1);function e9(e,t,n,r,i,a){let o=new d3(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?g(e):t.get(n)}return n}function g(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new x7(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function _(t,r){t.getRGB(w7,ux(e)),n.buffers.color.setClear(w7.r,w7.g,w7.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,_(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,_(o,s)},render:function(t){let r=!1,i=h(t);i===null?_(o,s):i&&i.isColor&&(_(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new p8(new nx(1,1,1),new mx({name:`BackgroundCubeMaterial`,uniforms:ox(C7.backgroundCube.uniforms),vertexShader:C7.backgroundCube.vertexShader,fragmentShader:C7.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(T7.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(E7),l.material.toneMapped=f2.getTransfer(i.colorSpace)!==oy,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new p8(new ix(2,2),new mx({name:`BackgroundMaterial`,uniforms:ox(C7.background.uniforms),vertexShader:C7.background.vertexShader,fragmentShader:C7.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=f2.getTransfer(i.colorSpace)!==oy,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function t9(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function n9(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function r9(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(q(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&q(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&q(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function i9(e){let t=this,n=null,r=0,i=!1,a=!1,o=new mb,s=new Z,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var a9=256,o9=3,s9=20,c9=256,l9=16,u9=3,d9=new X,f9=new d3,p9=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new p7(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=d9}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(f9));let h=new C5(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(a9,n2(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?a9:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=m7(e,!1,!1),n=Math.log2(e)-o9;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=m7(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=m9(),this._integrationMaterial=h9());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/l9);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-u9)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(c9*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=g9());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function m9(){return h7(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${c9}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function h9(){return h7(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:l9}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function g9(){return h7(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${s9}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function _9(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new f7(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new p9(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new p9(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function v9(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&vy(`WebGLRenderer: `+e+` extension not supported.`),t}}}function y9(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?S6:x6)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function b9(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function x9(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:J(`WebGLInfo: Unknown draw mode:`,r)}}}}function S9(e,t,n){let r=new WeakMap,i=new C2;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new E2(h,p,m,u);g.type=C1,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Y(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function C9(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var w9={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function T9(e,t,n,r,i,a){let o=new T2(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ub;u.setAttribute(`position`,new C6([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new C6([0,2,0,0,2,0],2));let d=new hx({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new p8(u,d),p=new y5(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new T2(t,n,{type:w1,depthBuffer:!1,stencilBuffer:!1}),c=new T2(t,n,{type:w1,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new E8(t,n),a===!0&&(l.format=s0,l.type=e0)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},f2.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=w9[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var E9=new S2,eS=new E8(1,1),tS=new ex(1),nS=new E2,rS=new e4,iS=new w8,aS=[],oS=[],sS=new Float32Array(16),cS=new Float32Array(9),lS=new Float32Array(4);function uS(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=aS[i];if(a===void 0&&(a=new Float32Array(i),aS[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function dS(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function fS(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function pS(e,t){let n=oS[t];n===void 0&&(n=new Int32Array(t),oS[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function mS(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function hS(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(dS(n,t))return;e.uniform2fv(this.addr,t),fS(n,t)}}function gS(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(dS(n,t))return;e.uniform3fv(this.addr,t),fS(n,t)}}function _S(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(dS(n,t))return;e.uniform4fv(this.addr,t),fS(n,t)}}function vS(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(dS(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),fS(n,t)}else{if(dS(n,r))return;lS.set(r),e.uniformMatrix2fv(this.addr,!1,lS),fS(n,r)}}function yS(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(dS(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),fS(n,t)}else{if(dS(n,r))return;cS.set(r),e.uniformMatrix3fv(this.addr,!1,cS),fS(n,r)}}function bS(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(dS(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),fS(n,t)}else{if(dS(n,r))return;sS.set(r),e.uniformMatrix4fv(this.addr,!1,sS),fS(n,r)}}function xS(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function SS(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(dS(n,t))return;e.uniform2iv(this.addr,t),fS(n,t)}}function CS(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(dS(n,t))return;e.uniform3iv(this.addr,t),fS(n,t)}}function wS(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(dS(n,t))return;e.uniform4iv(this.addr,t),fS(n,t)}}function TS(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function ES(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(dS(n,t))return;e.uniform2uiv(this.addr,t),fS(n,t)}}function eC(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(dS(n,t))return;e.uniform3uiv(this.addr,t),fS(n,t)}}function tC(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(dS(n,t))return;e.uniform4uiv(this.addr,t),fS(n,t)}}function nC(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function rC(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?nC(eS):E9,n.setTexture2D(t||a,i)}function iC(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||rS,i)}function aC(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?nC(tS):iS,n.setTextureCube(t||a,i)}function oC(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||nS,i)}function sC(e){switch(e){case 5126:return mS;case 35664:return hS;case 35665:return gS;case 35666:return _S;case 35674:return vS;case 35675:return yS;case 35676:return bS;case 5124:case 35670:return xS;case 35667:case 35671:return SS;case 35668:case 35672:return CS;case 35669:case 35673:return wS;case 5125:return TS;case 36294:return ES;case 36295:return eC;case 36296:return tC;case 35678:case 36198:case 36298:case 36306:case 35682:return rC;case 35679:case 36299:case 36307:return iC;case 35680:case 36300:case 36308:case 36293:return aC;case 36289:case 36303:case 36311:case 36292:return oC}}function cC(e,t){e.uniform1fv(this.addr,t)}function lC(e,t){let n=uS(t,this.size,2);e.uniform2fv(this.addr,n)}function uC(e,t){let n=uS(t,this.size,3);e.uniform3fv(this.addr,n)}function dC(e,t){let n=uS(t,this.size,4);e.uniform4fv(this.addr,n)}function fC(e,t){let n=uS(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function pC(e,t){let n=uS(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function mC(e,t){let n=uS(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function hC(e,t){e.uniform1iv(this.addr,t)}function gC(e,t){e.uniform2iv(this.addr,t)}function _C(e,t){e.uniform3iv(this.addr,t)}function vC(e,t){e.uniform4iv(this.addr,t)}function yC(e,t){e.uniform1uiv(this.addr,t)}function bC(e,t){e.uniform2uiv(this.addr,t)}function xC(e,t){e.uniform3uiv(this.addr,t)}function SC(e,t){e.uniform4uiv(this.addr,t)}function CC(e,t,n){let r=this.cache,i=t.length,a=pS(n,i),o;dS(r,a)||(e.uniform1iv(this.addr,a),fS(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?nC(eS):E9;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function wC(e,t,n){let r=this.cache,i=t.length,a=pS(n,i);dS(r,a)||(e.uniform1iv(this.addr,a),fS(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||rS,a[e])}function TC(e,t,n){let r=this.cache,i=t.length,a=pS(n,i),o;dS(r,a)||(e.uniform1iv(this.addr,a),fS(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?nC(tS):iS;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function EC(e,t,n){let r=this.cache,i=t.length,a=pS(n,i);dS(r,a)||(e.uniform1iv(this.addr,a),fS(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||nS,a[e])}function ew(e){switch(e){case 5126:return cC;case 35664:return lC;case 35665:return uC;case 35666:return dC;case 35674:return fC;case 35675:return pC;case 35676:return mC;case 5124:case 35670:return hC;case 35667:case 35671:return gC;case 35668:case 35672:return _C;case 35669:case 35673:return vC;case 5125:return yC;case 36294:return bC;case 36295:return xC;case 36296:return SC;case 35678:case 36198:case 36298:case 36306:case 35682:return CC;case 35679:case 36299:case 36307:return wC;case 35680:case 36300:case 36308:case 36293:return TC;case 36289:case 36303:case 36311:case 36292:return EC}}var tw=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=sC(t.type)}},nw=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ew(t.type)}},rw=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},iw=/(\w+)(\])?(\[|\.)?/g;function aw(e,t){e.seq.push(t),e.map[t.id]=t}function ow(e,t,n){let r=e.name,i=r.length;for(iw.lastIndex=0;;){let a=iw.exec(r),o=iw.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){aw(n,l===void 0?new tw(s,e,t):new nw(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new rw(s),aw(n,e)),n=e}}}var sw=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);ow(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function cw(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var lw=37297,uw=0;function dw(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var fw=new Z;function pw(e){f2._getMatrix(fw,f2.workingColorSpace,e);let t=`mat3( ${fw.elements.map(e=>e.toFixed(4))} )`;switch(f2.getTransfer(e)){case ay:return[t,`LinearTransferOETF`];case oy:return[t,`sRGBTransferOETF`];default:return q(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function mw(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+dw(e.getShaderSource(t),r)}return i}var hw={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},gw=new X;function _w(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function vw(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function yw(e){return e!==``}function bw(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function xw(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Sw=/^[ \t]*#include +<([\w\d./]+)>/gm;function Cw(e){return e.replace(Sw,ww)}function ww(e,t){let n=Q[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Cw(n)}var Tw=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ew(e){return e.replace(Tw,eT)}function eT(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function tT(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var nT={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},rT={302:`ENVMAP_MODE_REFRACTION`},iT={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function aT(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return nT[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:rT[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:iT[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(yw).join(`
`),p=_w(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(yw).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(yw).join(`
`)).length>0&&(g+=`
`)):(h=[tT(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(yw).join(`
`),g=[tT(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Q.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=hw[t];return n===void 0?(q(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Q.colorspace_pars_fragment,function(e,t){let n=pw(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(f2.getLuminanceCoefficients(gw),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${gw.x.toFixed(4)}, ${gw.y.toFixed(4)}, ${gw.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(yw).join(`
`)),o=Cw(o),o=bw(o,n),o=xw(o,n),s=Cw(s),s=bw(s,n),s=xw(s,n),o=Ew(o),s=Ew(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=cw(i,i.VERTEX_SHADER,v),x=cw(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=mw(i,b,`vertex`),n=mw(i,x,`fragment`);J(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):q(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new sw(i,m),w=vw(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,lw)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=uw++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var oT=0,sT=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new cT(e),t.set(e,n)),n}},cT=class{constructor(e){this.id=oT++,this.code=e,this.usedTimes=0}};function lT(e,t,n,r,i,a){let o=new f4,s=new sT,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&q(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=C7[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,P=m.isBatchedMesh===!0,F=!!i.map,ee=!!i.matcap,te=!!x,ne=te&&x.isPMREMTexture===!0,re=!!i.aoMap,ie=!!i.lightMap,ae=!!i.bumpMap&&i.wireframe===!1,I=!!i.normalMap,L=!!i.displacementMap,oe=!!i.emissiveMap,se=!!i.metalnessMap,ce=!!i.roughnessMap,le=i.anisotropy>0,ue=i.clearcoat>0,de=i.diffuseRoughness>0,fe=i.dispersion>0,pe=i.retroreflectivity>0,me=i.iridescence>0,R=i.sheen>0,he=i.transmission>0,ge=le&&!!i.anisotropyMap,_e=ue&&!!i.clearcoatMap,ve=ue&&!!i.clearcoatNormalMap,ye=ue&&!!i.clearcoatRoughnessMap,z=de&&!!i.diffuseRoughnessMap,be=me&&!!i.iridescenceMap,xe=me&&!!i.iridescenceThicknessMap,Se=R&&!!i.sheenColorMap,B=R&&!!i.sheenRoughnessMap,Ce=!!i.specularMap,V=!!i.specularColorMap,H=!!i.specularIntensityMap,we=he&&!!i.transmissionMap,Te=he&&!!i.thicknessMap,Ee=!!i.gradientMap,et=!!i.alphaMap,tt=i.alphaTest>0,nt=!!i.alphaHash,rt=!!i.extensions,it=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(it=e.toneMapping);let at=ne?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,ot={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:P,batchingColor:P&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:f2.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:F,matcap:ee,envMap:te,envMapMode:te&&x.mapping,envMapPMREM:ne,envMapMaxLod:ne?at.length-1:null,envMapSize:ne?at[0].width:null,aoMap:re,lightMap:ie,bumpMap:ae,normalMap:I,displacementMap:L,emissiveMap:oe,normalMapObjectSpace:I&&i.normalMapType===1,normalMapTangentSpace:I&&i.normalMapType===0,packedNormalMap:I&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:se,roughnessMap:ce,anisotropy:le,anisotropyMap:ge,clearcoat:ue,clearcoatMap:_e,clearcoatNormalMap:ve,clearcoatRoughnessMap:ye,diffuseRoughness:de,diffuseRoughnessMap:z,dispersion:fe,retroreflection:pe,iridescence:me,iridescenceMap:be,iridescenceThicknessMap:xe,sheen:R,sheenColorMap:Se,sheenRoughnessMap:B,specularMap:Ce,specularColorMap:V,specularIntensityMap:H,transmission:he,transmissionMap:we,thicknessMap:Te,gradientMap:Ee,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:et,alphaTest:tt,alphaHash:nt,combine:i.combine,mapUv:F&&p(i.map.channel),aoMapUv:re&&p(i.aoMap.channel),lightMapUv:ie&&p(i.lightMap.channel),bumpMapUv:ae&&p(i.bumpMap.channel),normalMapUv:I&&p(i.normalMap.channel),displacementMapUv:L&&p(i.displacementMap.channel),emissiveMapUv:oe&&p(i.emissiveMap.channel),metalnessMapUv:se&&p(i.metalnessMap.channel),roughnessMapUv:ce&&p(i.roughnessMap.channel),anisotropyMapUv:ge&&p(i.anisotropyMap.channel),clearcoatMapUv:_e&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ve&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ye&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:z&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:be&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:B&&p(i.sheenRoughnessMap.channel),specularMapUv:Ce&&p(i.specularMap.channel),specularColorMapUv:V&&p(i.specularColorMap.channel),specularIntensityMapUv:H&&p(i.specularIntensityMap.channel),transmissionMapUv:we&&p(i.transmissionMap.channel),thicknessMapUv:Te&&p(i.thicknessMap.channel),alphaMapUv:et&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(I||le),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(F||et),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&I===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:it,decodeVideoTexture:F&&i.map.isVideoTexture===!0&&f2.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&i.emissiveMap.isVideoTexture===!0&&f2.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:rt&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(rt&&i.extensions.multiDraw===!0||P)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ot.vertexUv1s=c.has(1),ot.vertexUv2s=c.has(2),ot.vertexUv3s=c.has(3),c.clear(),ot},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(m(t,e),h(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=C7[t];n=dx.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new aT(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function uT(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function dT(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function fT(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function pT(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||dT),r.length>1&&r.sort(t||fT),i.length>1&&i.sort(t||fT)}}}function mT(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new pT,e.set(t,[i])):n>=r.length?(i=new pT,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function hT(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new X,color:new d3};break;case`SpotLight`:n={position:new X,direction:new X,color:new d3,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new X,color:new d3,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new X,skyColor:new d3,groundColor:new d3};break;case`RectAreaLight`:n={color:new d3,position:new X,halfWidth:new X,halfHeight:new X}}return e[t.id]=n,n}}}function gT(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Y};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Y,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var _T=0;function vT(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function yT(e){let t=new hT,n=gT(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new X,a=new t4,o=new t4;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(vT);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=$.LTC_FLOAT_1,r.rectAreaLTC2=$.LTC_FLOAT_2):(r.rectAreaLTC1=$.LTC_HALF_1,r.rectAreaLTC2=$.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=_T++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function bT(e){let t=new yT(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function xT(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new bT(e),t.set(n,[a])):r>=i.length?(a=new bT(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var ST=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,CT=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,wT=[new X(1,0,0),new X(-1,0,0),new X(0,1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1)],TT=[new X(0,-1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1),new X(0,-1,0),new X(0,-1,0)],ET=new t4,eE=new X,tE=new X;function nE(e,t,n){let r=new x8,i=new Y,a=new Y,o=new C2,s=new gx,c=new _x,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new mx({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Y},radius:{value:4}},vertexShader:ST,fragmentShader:CT}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ub;m.setAttribute(`position`,new b6(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new p8(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(q(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){q(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){q(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new T2(i.x,i.y,{format:u0,type:w1,minFilter:m1,magFilter:m1,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new E8(i.x,i.y,C1),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=o0,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=d1,d.map.depthTexture.magFilter=d1}else l.isPointLight?(d.map=new f7(i.x),d.map.depthTexture=new ex(i.x,S1)):(d.map=new T2(i.x,i.y),d.map.depthTexture=new E8(i.x,i.y,S1)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=o0,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=m1,d.map.depthTexture.magFilter=m1):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=d1,d.map.depthTexture.magFilter=d1);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),eE.setFromMatrixPosition(l.matrixWorld),e.position.copy(eE),tE.copy(e.position),tE.add(wT[t]),e.up.copy(TT[t]),e.lookAt(tE),e.updateMatrixWorld(),n.makeTranslation(-eE.x,-eE.y,-eE.z),ET.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(ET,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new T2(i.x,i.y,{format:u0,type:w1}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function rE(e,t){let n=new function(){let t=!1,n=new C2,r=null,i=new C2(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ae(e.DEPTH_TEST):I(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=by[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ae(e.STENCIL_TEST):I(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new d3(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},F=e.getParameter(e.SCISSOR_BOX),ee=e.getParameter(e.VIEWPORT),te=new C2().fromArray(F),ne=new C2().fromArray(ee);function re(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ie={};ie[e.TEXTURE_2D]=re(e.TEXTURE_2D,e.TEXTURE_2D,1),ie[e.TEXTURE_CUBE_MAP]=re(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ie[e.TEXTURE_2D_ARRAY]=re(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ie[e.TEXTURE_3D]=re(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ae(e.DEPTH_TEST),r.setFunc(3),ce(!1),le(1),ae(e.CULL_FACE),se(0);function ae(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function I(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let L={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};L[103]=e.MIN,L[104]=e.MAX;let oe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function se(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(I(e.BLEND),p=!1);else if(p===!1&&(ae(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:J(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:J(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:J(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:J(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(L[n],L[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(oe[r],oe[i],oe[o],oe[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ce(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function le(t){t===0?I(e.CULL_FACE):(ae(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function ue(t,n,i){t?(ae(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):I(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ae,disable:I,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:se,setMaterial:function(t,a){t.side===2?I(e.CULL_FACE):ae(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ce(o),t.blending===1&&t.transparent===!1?se(0):se(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ue(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ae(e.SAMPLE_ALPHA_TO_COVERAGE):I(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ce,setCullFace:le,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:ue,setScissorTest:function(t){t?ae(e.SCISSOR_TEST):I(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||ie[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){J(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){J(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){J(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){J(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){J(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){J(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){J(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){J(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){J(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){J(`WebGLState:`,e)}},scissor:function(t){te.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),te.copy(t))},viewport:function(t){ne.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ne.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,P={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new d3(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,te.set(0,0,e.canvas.width,e.canvas.height),ne.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function iE(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Y,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):py(`canvas`)}function v(e,t,n){let r=1,i=ge(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),q(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&q(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];q(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||q(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?ay:f2.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,q(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function F(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ee(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)q(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)q(`WebGLRenderer: Texture marked for update but image is incomplete`);else{se(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function te(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ce(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ne={[c1]:e.REPEAT,[l1]:e.CLAMP_TO_EDGE,[u1]:e.MIRRORED_REPEAT},re={[d1]:e.NEAREST,[f1]:e.NEAREST_MIPMAP_NEAREST,[p1]:e.NEAREST_MIPMAP_LINEAR,[m1]:e.LINEAR,[h1]:e.LINEAR_MIPMAP_NEAREST,[g1]:e.LINEAR_MIPMAP_LINEAR},ie={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ae(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&vy(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=d1,s=s!==1003&&s!==1006&&a.mipmaps.length>0?f1:d1),e.texParameteri(n,e.TEXTURE_WRAP_S,ne[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ne[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ne[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,re[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,re[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ie[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function I(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=F(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function L(e,t,n){return Math.floor(Math.floor(e/n)/t)}function oe(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=L(n.start,r.width,4),c=L(t.start,r.width,4);n.start<=i+1&&a===c&&L(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function se(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=I(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=f2.getPrimaries(f2.workingColorSpace),r=o.colorSpace===``?null:f2.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=he(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);ae(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===s0,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&oe(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=c7(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else q(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?q(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=c7(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=ge(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=ge(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ce(t,o,s){if(o.image.length!==6)return;let c=I(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=f2.getPrimaries(f2.workingColorSpace),r=o.colorSpace===``?null:f2.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=he(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(ae(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===s0,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?q(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=ge(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function le(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),R(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,me(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ue(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;R(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,me(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,me(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);R(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,me(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,me(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function de(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?te(i.depthTexture,0):ee(i.depthTexture,0);let u=c.__webglTexture,d=me(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)R(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)R(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function fe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)de(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?de(i.__webglFramebuffer[0],t,0):de(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ue(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ue(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let pe=[];function me(e){return Math.min(i.maxSamples,e.samples)}function R(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function he(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(f2.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&q(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):J(`WebGLTextures: Unsupported texture color space:`,n)),t}function ge(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&q(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=ee,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?se(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?se(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=te,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&le(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&fe(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&R(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=me(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ue(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ae(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)le(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else le(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ae(c,a),le(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ae(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)le(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else le(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&fe(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(R(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(pe.length=0,pe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&pe.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,pe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=fe,this.setupFrameBufferTexture=le,this.useMultisampledRTT=R,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function aE(e,t){return{convert:function(n,r=``){let i,a=f2.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var oE=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sE=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,cE=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new tx(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new mx({vertexShader:oE,fragmentShader:sE,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new p8(new ix(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},lE=class extends xy{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new cE,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new Y,C=null,w=null,T=new v5;T.viewport=new C2;let E=new v5;E.viewport=new C2;let D=[T,E],O=new w5,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new o3,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new o3,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new o3,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,te.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&q(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&q(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?s0:o0,a=_.stencil?e0:S1);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new T2(d.textureWidth,d.textureHeight,{format:a0,type:_1,depthTexture:new E8(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new T2(f.framebufferWidth,f.framebufferHeight,{format:a0,type:_1,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),te.setContext(r),te.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),F(e,O,i)};function F(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=wy*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ee=null,te=new u7;te.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new v5,o.layers.enable(n),o.viewport=new C2,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new tx,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ee&&ee(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){ee=e},this.dispose=function(){}}},uE=new t4,dE=new Z;dE.set(-1,0,0,0,1,0,0,0,1);function fE(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(uE.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(dE),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,ux(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function pE(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?q(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):q(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var mE=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),hE=null;function gE(){return hE===null&&(hE=new g8(mE,16,16,u0,w1),hE.name=`DFG_LUT`,hE.minFilter=m1,hE.magFilter=m1,hE.wrapS=l1,hE.wrapT=l1,hE.generateMipmaps=!1,hE.needsUpdate=!0),hE}var _E=class{constructor(e={}){let{canvas:t=my(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=_1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([f0,d0,l0]),g=new Set([_1,S1,b1,e0,T1,E1]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=ry;let j=0,M=0,N=null,P=-1,F=null,ee=new C2,te=new C2,ne=null,re=new d3(0),ie=0,ae=t.width,I=t.height,L=1,oe=null,se=null,ce=new C2(0,0,ae,I),le=new C2(0,0,ae,I),ue=!1,de=new x8,fe=new C8,pe=!1,me=!1,R=new t4,he=new X,ge=new C2,_e={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ve=!1;function ye(){return N===null?L:1}let z=n;function be(e,n){return t.getContext(e,n)}let xe,Se,B,Ce,V,H,we,Te,Ee,et,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt,ft,pt;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,gt,!1),t.addEventListener(`webglcontextrestored`,_t,!1),t.addEventListener(`webglcontextcreationerror`,vt,!1),z===null){let t=`webgl2`;if((z=be(t,e))===null)throw be(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}mt()}catch(e){throw t.removeEventListener(`webglcontextlost`,gt,!1),t.removeEventListener(`webglcontextrestored`,_t,!1),t.removeEventListener(`webglcontextcreationerror`,vt,!1),J(`WebGLRenderer: `+e.message),e}function mt(){xe=new v9(z),xe.init(),dt=new aE(z,xe),Se=new r9(z,xe,e,dt),B=new rE(z,xe),Se.reversedDepthBuffer&&d&&B.buffers.depth.setReversed(!0),O=z.createFramebuffer(),k=z.createFramebuffer(),A=z.createFramebuffer(),Ce=new x9(z),V=new uT,H=new iE(z,xe,B,V,Se,dt,Ce),we=new _9(T),Te=new d7(z),ft=new t9(z,Te),Ee=new y9(z,Te,Ce,ft),et=new C9(z,Ee,Te,ft,Ce),ct=new S9(z,Se,H),at=new i9(V),tt=new lT(T,we,xe,Se,ft,at),nt=new fE(T,V),rt=new mT,it=new xT(xe),st=new e9(T,we,B,et,p,s),ot=new nE(T,et,Se),pt=new pE(z,Ce,Se,B),lt=new n9(z,xe,Ce),ut=new b9(z,xe,Ce),Ce.programs=tt.programs,T.capabilities=Se,T.extensions=xe,T.properties=V,T.renderLists=rt,T.shadowMap=ot,T.state=B,T.info=Ce}m!==1009&&(w=new T9(m,t.width,t.height,o,r,i));let ht=new lE(T,z);this.xr=ht,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let e=xe.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=xe.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return L},this.setPixelRatio=function(e){e!==void 0&&e!==L&&(L=e,this.setSize(ae,I,!1))},this.getSize=function(e){return e.set(ae,I)},this.setSize=function(e,n,r=!0){ht.isPresenting?q(`WebGLRenderer: Can't change size while VR device is presenting.`):(ae=e,I=n,t.width=Math.floor(e*L),t.height=Math.floor(n*L),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ae*L,I*L).floor()},this.setDrawingBufferSize=function(e,n,r){ae=e,I=n,L=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)J(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){q(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ee)},this.getViewport=function(e){return e.copy(ce)},this.setViewport=function(e,t,n,r){e.isVector4?ce.set(e.x,e.y,e.z,e.w):ce.set(e,t,n,r),B.viewport(ee.copy(ce).multiplyScalar(ye()).round())},this.getScissor=function(e){return e.copy(le)},this.setScissor=function(e,t,n,r){e.isVector4?le.set(e.x,e.y,e.z,e.w):le.set(e,t,n,r),B.scissor(te.copy(le).multiplyScalar(ye()).round())},this.getScissorTest=function(){return ue},this.setScissorTest=function(e){B.setScissorTest(ue=e)},this.setOpaqueSort=function(e){oe=e},this.setTransparentSort=function(e){se=e},this.getClearColor=function(e){return e.copy(st.getClearColor())},this.setClearColor=function(){st.setClearColor(...arguments)},this.getClearAlpha=function(){return st.getClearAlpha()},this.setClearAlpha=function(){st.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=st.getClearColor(),r=st.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,z.clearBufferuiv(z.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,z.clearBufferiv(z.COLOR,0,v))}else r|=z.COLOR_BUFFER_BIT}t&&(r|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&z.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,gt,!1),t.removeEventListener(`webglcontextrestored`,_t,!1),t.removeEventListener(`webglcontextcreationerror`,vt,!1),w!==null&&w.dispose(),st.dispose(),rt.dispose(),it.dispose(),H.dispose(),V.dispose(),we.dispose(),et.dispose(),Ee.dispose(),ft.dispose(),pt.dispose(),tt.dispose(),ht.dispose(),ht.removeEventListener(`sessionstart`,St),ht.removeEventListener(`sessionend`,Ct),wt.stop()};function gt(e){e.preventDefault(),gy(`WebGLRenderer: Context Lost.`),E=!0}function _t(){gy(`WebGLRenderer: Context Restored.`),E=!1;let e=Ce.autoReset,t=ot.enabled,n=ot.autoUpdate,r=ot.needsUpdate,i=ot.type;mt(),Ce.autoReset=e,ot.enabled=t,ot.autoUpdate=n,ot.needsUpdate=r,ot.type=i}function vt(e){J(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function yt(e){let t=e.target;t.removeEventListener(`dispose`,yt),function(e){(function(e){let t=V.get(e).programs;t!==void 0&&(t.forEach(function(e){tt.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&tt.releaseShaderCache(e)})(e),V.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=_e);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=ln(e,t,n,r,i);B.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=Ee.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;ft.setup(i,r,s,n,c);let h,g=lt;if(c!==null&&(h=Te.get(c),(g=ut).setIndex(h)),i.isMesh)r.wireframe===!0?(B.setLineWidth(r.wireframeLinewidth*ye()),g.setMode(z.LINES)):g.setMode(z.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),B.setLineWidth(e*ye()),i.isLineSegments?g.setMode(z.LINES):i.isLineLoop?g.setMode(z.LINE_LOOP):g.setMode(z.LINE_STRIP)}else i.isPoints?g.setMode(z.POINTS):i.isSprite&&g.setMode(z.TRIANGLES);if(i.isBatchedMesh){if(xe.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Te.get(c).bytesPerElement:1,o=V.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(z,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function bt(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),pe===!0&&at.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,an(e,t,r),e.side=0,e.needsUpdate=!0,an(e,t,r),e.side=2):an(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=it.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),me=this.localClippingEnabled,(pe=at.init(this.clippingPlanes,me))===!0&&at.setGlobalState(this.clippingPlanes,t),D!==null&&ot.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];bt(o,n,t,e),r.add(o)}else bt(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=V.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}xe.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let xt=null;function St(){wt.stop()}function Ct(){wt.start()}let wt=new u7;wt.setAnimationLoop(function(e){xt&&xt(e)}),typeof self<`u`&&wt.setContext(self),this.setAnimationLoop=function(e){xt=e,ht.setAnimationLoop(e),e===null?wt.stop():wt.start()},ht.addEventListener(`sessionstart`,St),ht.addEventListener(`sessionend`,Ct),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){J(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=ht.enabled===!0&&ht.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ht.enabled===!0&&ht.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(ht.cameraAutoUpdate===!0&&ht.updateCamera(t),t=ht.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=it.get(e,C.length),x.init(t),x.state.textureUnits=H.getTextureUnits(),C.push(x),R.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?fe.setFromArrayCamera(t):de.setFromProjectionMatrix(R,uy,t.reversedDepth),me=this.localClippingEnabled,pe=at.init(this.clippingPlanes,me),b=rt.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,ht.enabled===!0&&ht.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&Tt(e,t,-1/0,T.sortObjects)}Tt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(oe,se),(ve=ht.enabled===!1||ht.isPresenting===!1||ht.hasDepthSensing()===!1)&&st.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),pe===!0&&at.beginShadows();let i=x.state.shadowsArray;if(ot.render(i,e,t),pe===!0&&at.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)en(n,r,e,i[t]);ve&&st.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Et(b,e,n,n.viewport)}}else r.length>0&&en(n,r,e,t),ve&&st.render(e),Et(b,e,t)}N!==null&&M===0&&(H.updateMultisampleRenderTarget(N),H.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),ft.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],H.setTextureUnits(x.state.textureUnits),pe===!0&&at.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function Tt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?fe:de;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ge.setFromMatrixPosition(e.matrixWorld).applyMatrix4(R);let i=et.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ge.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?fe:de;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=et.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ge.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ge.copy(e.boundingSphere.center)),ge.applyMatrix4(e.matrixWorld).applyMatrix4(R)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ge.z,s,t)}}else a.visible&&b.push(e,i,a,n,ge.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Tt(i[e],t,n,r)}function Et(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),pe===!0&&at.setGlobalState(T.clippingPlanes,n),r&&B.viewport(ee.copy(r)),i.length>0&&tn(i,t,n),a.length>0&&tn(a,t,n),o.length>0&&tn(o,t,n),B.buffers.depth.setTest(!0),B.buffers.depth.setMask(!0),B.buffers.color.setMask(!0),B.setPolygonOffset(!1)}function en(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=xe.has(`EXT_color_buffer_half_float`)||xe.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new T2(1,1,{generateMipmaps:!0,type:e?w1:_1,minFilter:g1,samples:Math.max(4,Se.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:f2.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||ee;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(re),(ie=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),ve&&st.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),pe===!0&&at.setGlobalState(T.clippingPlanes,r),tn(e,n,r),H.updateMultisampleRenderTarget(a),H.updateRenderTargetMipmap(a),xe.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,nn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(H.updateMultisampleRenderTarget(a),H.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(re,ie),d!==void 0&&(r.viewport=d),T.toneMapping=u}function tn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&nn(o,t,n,s,l,c)}}function nn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function rn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function an(e,t,n){t.isScene!==!0&&(t=_e);let r=V.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=tt.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=tt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=we.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,yt),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return cn(e,s),d}else s.uniforms=tt.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=tt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=at.uniform),cn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=rn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function on(e,t,n,r,i){let a=V.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=an(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function sn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=sw.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function cn(e,t){let n=V.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ln(e,t,n,r,i){t.isScene!==!0&&(t=_e),H.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:f2.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=we.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=V.get(r),b=x.state.lights;if(pe===!0&&(me===!0||e!==F)){let t=e===F&&r.id===P;at.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==at.numPlanes||v.numIntersection!==at.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===rn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?on(r,t,i,s,h):an(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(B.useProgram(w.program)&&(k=O=E=!0),r.id!==P&&(P=r.id,O=!0),E||F!==e){B.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(z,`projectionMatrix`,e.projectionMatrix),A.setValue(z,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(z,he.setFromMatrixPosition(e.matrixWorld)),Se.logarithmicDepthBuffer&&A.setValue(z,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(z,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(z,`sunShadowMap`,b.state.sunShadowMap,H),b.state.directionalShadowMap.length>0&&A.setValue(z,`directionalShadowMap`,b.state.directionalShadowMap,H),b.state.spotShadowMap.length>0&&A.setValue(z,`spotShadowMap`,b.state.spotShadowMap,H),b.state.pointShadowMap.length>0&&A.setValue(z,`pointShadowMap`,b.state.pointShadowMap,H)),i.isSkinnedMesh){A.setOptional(z,i,`bindMatrix`),A.setOptional(z,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(z,`boneTexture`,e.boneTexture,H))}i.isBatchedMesh&&(A.setOptional(z,i,`batchingTexture`),A.setValue(z,`batchingTexture`,i._matricesTexture,H),A.setOptional(z,i,`batchingIdTexture`),A.setValue(z,`batchingIdTexture`,i._indirectTexture,H),A.setOptional(z,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(z,`batchingColorTexture`,i._colorsTexture,H));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&ct.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(z,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=gE()),O){if(A.setValue(z,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&un(j,k),a&&r.fog===!0&&nt.refreshFogUniforms(j,a),nt.refreshMaterialUniforms(j,r,L,I,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}sw.upload(z,sn(v),j,H)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(sw.upload(z,sn(v),j,H),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(z,`center`,i.center),A.setValue(z,`modelViewMatrix`,i.modelViewMatrix),A.setValue(z,`normalMatrix`,i.normalMatrix),A.setValue(z,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];pt.update(n,w),pt.bind(n,w)}}return w}function un(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=V.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),V.get(e.texture).__webglTexture=t,V.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=V.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=V.get(e);if(o.__useDefaultFramebuffer!==void 0){B.bindFramebuffer(z.FRAMEBUFFER,o.__webglFramebuffer),ee.copy(e.viewport),te.copy(e.scissor),ne=e.scissorTest,B.viewport(ee),B.scissor(te),B.setScissorTest(ne),P=-1;return}if(o.__webglFramebuffer===void 0)H.setupRenderTarget(e);else if(o.__hasExternalTextures)H.rebindTextures(e,V.get(e.texture).__webglTexture,V.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&V.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);H.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=V.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&H.useMultisampledRTT(e)===!1?V.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ee.copy(e.viewport),te.copy(e.scissor),ne=e.scissorTest}else ee.copy(ce).multiplyScalar(L).round(),te.copy(le).multiplyScalar(L).round(),ne=ue;if(n!==0&&(r=O),B.bindFramebuffer(z.FRAMEBUFFER,r)&&B.drawBuffers(e,r),B.viewport(ee),B.scissor(te),B.setScissorTest(ne),i){let r=V.get(e.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=V.get(e.textures[t]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=V.get(e.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,t.__webglTexture,n)}P=-1};function dn(e){let t=V.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Se.textureFormatReadable(e.format),t.__typeReadable=Se.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){J(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=V.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=B.getBoundFramebuffer(z.READ_FRAMEBUFFER);B.bindFramebuffer(z.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+s);let u=dn(o);if(u.__formatReadable===!1){J(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){J(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&z.readPixels(t,n,r,i,dt.convert(c),dt.convert(l),a)}finally{B.bindFramebuffer(z.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=V.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=B.getBoundFramebuffer(z.READ_FRAMEBUFFER);B.bindFramebuffer(z.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+s);let f=dn(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,p),z.bufferData(z.PIXEL_PACK_BUFFER,a.byteLength,z.STREAM_READ),z.readPixels(t,n,r,i,dt.convert(u),dt.convert(d),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),B.bindFramebuffer(z.READ_FRAMEBUFFER,o);let m=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await yy(z,m,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,p),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,a),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(p),z.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;H.setTexture2D(e,0),B.activeTexture(z.TEXTURE0),z.copyTexSubImage2D(z.TEXTURE_2D,n,0,0,o,s,i,a),B.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=dt.convert(t.format),_=dt.convert(t.type),v;t.isData3DTexture?(H.setTexture3D(t,0),v=z.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(H.setTexture2DArray(t,0),v=z.TEXTURE_2D_ARRAY):(H.setTexture2D(t,0),v=z.TEXTURE_2D),B.activeTexture(z.TEXTURE0),B.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,t.flipY),B.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),B.pixelStorei(z.UNPACK_ALIGNMENT,t.unpackAlignment);let y=B.getParameter(z.UNPACK_ROW_LENGTH),b=B.getParameter(z.UNPACK_IMAGE_HEIGHT),x=B.getParameter(z.UNPACK_SKIP_PIXELS),S=B.getParameter(z.UNPACK_SKIP_ROWS),C=B.getParameter(z.UNPACK_SKIP_IMAGES);B.pixelStorei(z.UNPACK_ROW_LENGTH,h.width),B.pixelStorei(z.UNPACK_IMAGE_HEIGHT,h.height),B.pixelStorei(z.UNPACK_SKIP_PIXELS,l),B.pixelStorei(z.UNPACK_SKIP_ROWS,u),B.pixelStorei(z.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=V.get(e),r=V.get(t),h=V.get(n.__renderTarget),g=V.get(r.__renderTarget);B.bindFramebuffer(z.READ_FRAMEBUFFER,h.__webglFramebuffer),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,V.get(e).__webglTexture,i,d+n),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,V.get(t).__webglTexture,a,m+n)),z.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,z.DEPTH_BUFFER_BIT,z.NEAREST);B.bindFramebuffer(z.READ_FRAMEBUFFER,null),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||V.has(e)){let n=V.get(e),r=V.get(t);B.bindFramebuffer(z.READ_FRAMEBUFFER,k),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,n.__webglTexture,i),T?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,r.__webglTexture,a),i===0?T?z.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):z.copyTexSubImage2D(v,a,f,p,l,u,o,s):z.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,z.COLOR_BUFFER_BIT,z.NEAREST);B.bindFramebuffer(z.READ_FRAMEBUFFER,null),B.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?z.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?z.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):z.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):z.texSubImage2D(z.TEXTURE_2D,a,f,p,o,s,g,_,h);B.pixelStorei(z.UNPACK_ROW_LENGTH,y),B.pixelStorei(z.UNPACK_IMAGE_HEIGHT,b),B.pixelStorei(z.UNPACK_SKIP_PIXELS,x),B.pixelStorei(z.UNPACK_SKIP_ROWS,S),B.pixelStorei(z.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&z.generateMipmap(v),B.unbindTexture()},this.initRenderTarget=function(e){V.get(e).__webglFramebuffer===void 0&&H.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?H.setTextureCube(e,0):e.isData3DTexture?H.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?H.setTexture2DArray(e,0):H.setTexture2D(e,0),B.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,B.reset(),ft.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return uy}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=f2._getDrawingBufferColorSpace(e),t.unpackColorSpace=f2._getUnpackColorSpace()}};function vE(e,t){let n=new Map,r=null,i={},a=(e,r)=>{let i=vt(e,r,t);return n.get(`${Math.floor(i.x)}/${Math.floor(i.y)}`)};return{add(e,t){n.set(`${e.x}/${e.y}`,{tile:e,things:t,squares:null}),r=null,i={}},drop(e){n.delete(`${e.x}/${e.y}`)&&(r=null,i={})},things:()=>r??=[...n.values()].flatMap(e=>e.things),of(e){return i[e]??=this.things().filter(t=>t.layer===e)},has:(e,t)=>!!a(e,t),near(n,r){let i=a(n,r);return i?(i.squares??=dt(i.things,function(e,t,n){let{left:r,top:i,size:a}=t.ofTile(e.x,e.y,n);return[r,i-a,r+a,i]}(i.tile,e,t)),i.squares(...e.toXY(n,r))):null}}}var yE={day:{light:[1,1,1],haze:[.86,.93,.93],sky:[.45,.73,.9],lamps:0},dusk:{light:[1.04,.86,.74],haze:[.98,.83,.7],sky:[.63,.6,.8],lamps:.7},night:{light:[.52,.6,.84],haze:[.29,.37,.58],sky:[.13,.18,.38],lamps:1}},bE={phone:{dragon:24,bush:11,lure:13},large:{dragon:16,bush:7,lure:9}},xE=(e,t)=>Math.min(e,t)<700,SE=(e,t)=>xE(e,t)?bE.phone:bE.large,CE={distance:270,nearest:120,farthest:460,pitch:65,flattest:76,angle:48},wE={from:420,to:950},TE=[115,165],EE=e=>e*Math.PI/180;function eD({x:e,y:t,distance:n,pitch:r,bearing:i}){let a=EE(r),o=EE(i),s=Math.sin(a)*n;return{at:[e-Math.sin(o)*s,t-Math.cos(o)*s,Math.cos(a)*n],up:[Math.sin(o)*Math.cos(a),Math.cos(o)*Math.cos(a),Math.sin(a)],right:[Math.cos(o),-Math.sin(o)]}}var tD=45;function nD(e,t){let{at:[n,r,i]}=eD(e),a=t(e.x,e.y),o=0;for(let i=.125;i<=1;i+=.125)o=Math.max(o,(t(e.x+(n-e.x)*i,e.y+(r-e.y)*i)-a)/i);return a+Math.max(i,o+Math.min(i,tD))}var rD=(e,t,n)=>n/2/Math.tan(EE(t)/2)/e;function iD(e,t,n){if(xE(e,t))return aD.phone;let r=SE(e,t).dragon*rD(CE.nearest,CE.angle,t)*n;return Math.round(Math.min(aD.most,Math.max(aD.phone,r*oD)))}var aD={phone:200,most:320},oD=1.4;function sD(e,t,n){return((Math.atan2(t-e.x,n-e.y)*180/Math.PI-e.bearing)%360+540)%360-180}function cD(e,t){let n={left:null,right:null},r={left:1/0,right:1/0};for(let i of t){if(i.seen)continue;let t=sD(e,i.x,i.y)<0?`left`:`right`,a=Math.hypot(i.x-e.x,i.y-e.y);a<r[t]&&(r[t]=a,n[t]=i)}return n}var lD={oak:0,linden:1,fir:2,blossom:3,spruce:4,poplar:5,apple:6,grass:7,flowers:8,bush:9,berries:10,eaten:11,signpost:12,leaves:13,fruit:14},uD={oak:`tree-oak`,linden:`tree-linden`,fir:`tree-fir`,blossom:`tree-blossom`,spruce:`tree-spruce`,poplar:`tree-poplar`,apple:`tree-apple`,grass:`grass`,flowers:`flowers`,bush:`bush`,berries:`berry-bush`,eaten:`bush`,signpost:`signpost`,leaves:`bush`,fruit:`bush`},dD=e=>[16,8,0].map(t=>(e>>t&255)/255),fD={oak:{middle:.66,wide:.34,high:.23,clump:.165,trunk:[.5,.2],lit:0xb6b44c,dim:2901552},linden:{middle:.66,wide:.33,high:.24,clump:.165,trunk:[.5,.2],lit:0xc9c650,dim:3101744},blossom:{middle:.67,wide:.34,high:.22,clump:.16,trunk:[.5,.2],lit:0xffd0dc,dim:0xc05684},apple:{middle:.67,wide:.33,high:.22,clump:.165,trunk:[.5,.2],lit:0xb4ba4c,dim:3429930}},pD={middle:0,wide:0,high:0,clump:0,trunk:[0,0],lit:0,dim:0},mD=Array.from({length:7},(e,t)=>Object.entries(fD).find(([e])=>lD[e]===t)??[``,pD]),hD={body:mD.map(([,{middle:e,wide:t,high:n,clump:r}])=>[e,t,n,r]),trunk:mD.map(([e,{trunk:t}])=>[...t,e===`apple`?lD.fruit:lD.leaves,0]),lit:mD.map(([,{lit:e}])=>[...dD(e),1]),dim:mD.map(([,{dim:e}])=>[...dD(e),1])};function gD(){let e=[],t=[],n=[];for(let r=-1;r<=20;r++){let i=t.length;e.push(-.5,0,0,.5,0,0,.5,1,0,-.5,1,0),t.push(r,r,r,r),n.push(i,i+1,i+2,i,i+2,i+3)}return{corners:Float32Array.from(e),parts:Float32Array.from(t),indices:n}}var _D=2880,vD=[[1600,3500,2500],[3500,8e3,5500],[8e3,18e3,12e3],[18e3,4e4,27e3],[4e4,11e4,65e3]].map(([e,t,n])=>({from:e,to:t,at:n})),yD=({at:e})=>115-.17*e;function bD(){let e=null;return{share:1,take(t){e=t},clear(){e=null},at(t,n){if(!e)return 0;let r=Math.max(0,Math.min(126.999,t/45-e.col)),i=Math.max(0,Math.min(126.999,n/45-e.row)),a=Math.floor(r),o=Math.floor(i),s=r-a,c=i-o,l=o*128+a,{heights:u}=e,d=u[l],f=u[l+128+1],p=u[s>=c?l+1:l+128];return this.share*(s>=c?d+(p-d)*s+(f-p)*c:d+(f-p)*s+(p-d)*c)}}}function xD(e,t,n,r){let i=Math.hypot(...n),a=n.map(e=>e/i),o=n=>t[2]+a[2]*n-e(t[0]+a[0]*n,t[1]+a[1]*n),s=0;for(let e=0;e<=r;e+=Math.max(2,e*.02)){if(o(e)>0){s=e;continue}let n=e;for(let e=0;e<12;e++){let e=(s+n)/2;o(e)>0?s=e:n=e}return[t[0]+a[0]*n,t[1]+a[1]*n]}return null}var SD=n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.Dictionary=e.HashSet=e.List=void 0;function t(e,t,n){let r=Array.prototype.slice.call(arguments,2);return[].concat(e.slice(0,t),r,e.slice(t))}e.List=class extends Array{constructor(e=0){super()}Add(e){this.push(e)}Insert(e,n){let r=t(this,e,n);this.length=r.length;for(let e=0;e<r.length;e++)this[e]=r[e]}Reverse(){this.reverse()}Clear(){this.length=0}get Count(){return this.length}Any(e){e||=e=>!0;for(let t of this)if(e(t))return!0;return!1}RemoveAt(e){this.splice(e,1)}Remove(e){let t=this.filter(t=>t!==e);this.length=t.length;for(let e=0;e<t.length;e++)this[e]=t[e]}AddRange(e){for(let t of e)this.Add(t)}Sort(e){this.sort(e.Compare.bind(e))}},e.HashSet=class{constructor(){this.Set=new Set}Add(e){this.Set.add(e)}Remove(e){this.Set.delete(e)}RemoveWhere(e){for(let t of this.Set.values())e(t)&&this.Set.delete(t)}Contains(e){return this.Set.has(e)}Clear(){this.Set.clear()}*[Symbol.iterator](){for(let e of this.Set.values())yield e}},e.Dictionary=class extends Map{ContainsKey(e){return this.has(e)}Add(e,t){return this.set(e,t)}}})),CD=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=class e{constructor(e,t){this.X=0,this.Y=0,this.X=e,this.Y=t}Negate(){this.X=-this.X,this.Y=-this.Y}DistanceTo(e){let t=this.X-e.X,n=this.Y-e.Y;return Math.sqrt(t*t+n*n)}Normalized(){let t=1/Math.sqrt(this.X*this.X+this.Y*this.Y);return new e(this.X*t,this.Y*t)}Dot(e){return this.X*e.X+this.Y*e.Y}DistanceSquared(e){let t=this.X-e.X,n=this.Y-e.Y;return t*t+n*n}Add(t){return new e(this.X+t.X,this.Y+t.Y)}Sub(t){return new e(this.X-t.X,this.Y-t.Y)}MultiplyScalar(t){return new e(this.X*t,this.Y*t)}Equals(e){return this.X===e.X&&this.Y===e.Y}NotEquals(e){return!this.Equals(e)}ToString(){return`${this.X}, ${this.Y}`}};e.default=t,t.Empty=new t(Number.MIN_VALUE,Number.MIN_VALUE)})),wD=n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.Skeleton=void 0,e.Skeleton=class{constructor(e,t){this.Edges=null,this.Distances=null,this.Edges=e,this.Distances=t}}})),TD=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=SD();e.default=class{constructor(e,n){this._comparer=null,this._heap=null,this._heap=new t.List(e),this._comparer=n}Clear(){this._heap.Clear()}Add(e){let t=this._heap.Count;for(this._heap.Add(e);t!==0;){let e=Math.floor(t/2);if(this._comparer.Compare(this._heap[t],this._heap[e])>=0)break;let n=this._heap[t];this._heap[t]=this._heap[e],this._heap[e]=n,t=e}}get Count(){return this._heap.Count}get Empty(){return this._heap.Count===0}Peek(){return this._heap.Any()?this._heap[0]:null}Next(){let e=this._heap[0],t=this._heap.Count-1;this._heap[0]=this._heap[t],this._heap.RemoveAt(t);let n=0;for(;;){let e=n*2;if(e>=t||(e+1<t&&this._comparer.Compare(this._heap[e+1],this._heap[e])<0&&e++,this._comparer.Compare(this._heap[n],this._heap[e])<=0))break;let r=this._heap[n];this._heap[n]=this._heap[e],this._heap[e]=r,n=e}return e}}})),ED=n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(){this.List=null,this.Next=null,this.Previous=null}AddNext(e){this.List.AddNext(this,e)}AddPrevious(e){this.List.AddPrevious(this,e)}Remove(){this.List.Remove(this)}}})),eO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=CD();e.default=class e{constructor(e=t.default.Empty,n=t.default.Empty){this.A=e.Y-n.Y,this.B=n.X-e.X,this.C=e.X*n.Y-n.X*e.Y}SetFromCoefficients(e,t,n){return this.A=e,this.B=t,this.C=n,this}Collide(t){return e.Collide(this,t)}static Collide(t,n){return e.CollideCoeff(t.A,t.B,t.C,n.A,n.B,n.C)}static CollideCoeff(e,n,r,i,a,o){let s=e*a-i*n,c=n*o-a*r,l=r*i-o*e;return s===0?t.default.Empty:new t.default(c/s,l/s)}Contains(e){return Math.abs(e.X*this.A+e.Y*this.B+this.C)<2**-52}}})),tO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=ED(),n=eO();e.default=class extends t.default{constructor(e,t){super(),this.BisectorNext=null,this.BisectorPrevious=null,this.Begin=e,this.End=t,this.LineLinear2d=new n.default(e,t),this.Norm=t.Sub(e).Normalized()}ToString(){return`Edge [p1=${this.Begin}, p2=${this.End}]`}}})),nO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=ED();e.default=class extends t.default{constructor(e,t,n,r,i){super(),this.RoundDigitCount=5,this.Point=null,this.Bisector=null,this.NextEdge=null,this.PreviousEdge=null,this.LeftFace=null,this.RightFace=null,this.Point=e,this.Distance=+t.toFixed(this.RoundDigitCount),this.Bisector=n,this.PreviousEdge=r,this.NextEdge=i,this.IsProcessed=!1}ToString(){return`Vertex [v=`+this.Point+`, IsProcessed=`+this.IsProcessed+`, Bisector=`+this.Bisector+`, PreviousEdge=`+this.PreviousEdge+`, NextEdge=`+this.NextEdge}}})),rO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(){this._first=null,this._size=0}AddNext(e,t){if(t.List!==null)throw Error(`Node is already assigned to different list!`);t.List=this,t.Previous=e,t.Next=e.Next,e.Next.Previous=t,e.Next=t,this._size++}AddPrevious(e,t){if(t.List!==null)throw Error(`Node is already assigned to different list!`);t.List=this,t.Previous=e.Previous,t.Next=e,e.Previous.Next=t,e.Previous=t,this._size++}AddLast(e){if(e.List!==null)throw Error(`Node is already assigned to different list!`);this._first===null?(this._first=e,e.List=this,e.Next=e,e.Previous=e,this._size++):this.AddPrevious(this._first,e)}Remove(e){if(e.List!==this)throw Error(`Node is not assigned to this list!`);if(this._size<=0)throw Error(`List is empty can't remove!`);e.List=null,this._size===1?this._first=null:(this._first===e&&(this._first=this._first.Next),e.Previous.Next=e.Next,e.Next.Previous=e.Previous),e.Previous=null,e.Next=null,this._size--}get Size(){return this._size}First(){return this._first}*Iterate(){let e=this._first,t=0;for(;e!==null;){if(yield e,++t===this.Size)return;e=e.Next}}}})),iO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(){this.Size=0,this.First=null}AddPush(e,t){if(t.List!==null)throw Error(`Node is already assigned to different list!`);if(e.Next!==null&&e.Previous!==null)throw Error(`Can't push new node. Node is inside a Quere. New node can by added only at the end of queue.`);t.List=this,this.Size++,e.Next===null?(t.Previous=e,t.Next=null,e.Next=t):(t.Previous=null,t.Next=e,e.Previous=t)}AddFirst(e){if(e.List!==null)throw Error(`Node is already assigned to different list!`);if(this.First===null)this.First=e,e.List=this,e.Next=null,e.Previous=null,this.Size++;else throw Error(`First element already exist!`)}Pop(e){if(e.List!==this)throw Error(`Node is not assigned to this list!`);if(this.Size<=0)throw Error(`List is empty can't remove!`);if(!e.IsEnd)throw Error(`Can pop only from end of queue!`);e.List=null;let t=null;if(this.Size===1)this.First=null;else{if(this.First===e){if(e.Next!==null)this.First=e.Next;else if(e.Previous!==null)this.First=e.Previous;else throw Error(`Ups ?`)}e.Next===null?e.Previous!==null&&(e.Previous.Next=null,t=e.Previous):(e.Next.Previous=null,t=e.Next)}return e.Previous=null,e.Next=null,this.Size--,t}*Iterate(){let e=this.First===null?null:this.First.FindEnd(),t=0;for(;e!==null;){if(yield e,++t===this.Size)return;e=e.Next}}}})),aO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=iO();e.default=class extends t.default{constructor(){super(...arguments),this.Edge=null,this.Closed=!1}get IsUnconnected(){return this.Edge===null}AddPush(e,t){if(this.Closed)throw Error(`Can't add node to closed FaceQueue`);super.AddPush(e,t)}Close(){this.Closed=!0}}})),oO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{static ConnectQueues(e,t){if(e.List===null)throw Error(`firstFace.list cannot be null.`);if(t.List===null)throw Error(`secondFace.list cannot be null.`);if(e.List===t.List){if(!e.IsEnd||!t.IsEnd)throw Error(`try to connect the same list not on end nodes`);if(e.IsQueueUnconnected||t.IsQueueUnconnected)throw Error(`can't close node queue not conected with edges`);e.QueueClose()}else{if(!e.IsQueueUnconnected&&!t.IsQueueUnconnected)throw Error(`can't connect two diffrent queues if each of them is connected to edge`);if(e.IsQueueUnconnected){let n=e.FaceQueue;this.MoveNodes(t,e),n.Close()}else{let n=t.FaceQueue;this.MoveNodes(e,t),n.Close()}}}static MoveNodes(e,t){e.AddQueue(t)}}})),sO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=SD();e.default=class{static IsSameLav(e,t){return e.List===null||t.List===null?!1:e.List===t.List}static RemoveFromLav(e){e!==null&&e.List!==null&&e.Remove()}static CutLavPart(e,n){let r=new t.List,i=e.List.Size,a=e;for(let e=0;e<i;e++){let e=a;if(a=e.Next,e.Remove(),r.Add(e),e===n)return r}throw Error(`End vertex can't be found in start vertex lav`)}static MergeBeforeBaseVertex(e,t){let n=t.List.Size;for(let r=0;r<n;r++){let n=t.Next;n.Remove(),e.AddPrevious(n)}}static MoveAllVertexToLavEnd(e,t){let n=e.List.Size;for(let r=0;r<n;r++){let n=e;e=e.Next,n.Remove(),t.AddLast(n)}}}})),cO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=CD(),n=class{constructor(e,n){this.Intersect=null,this.IntersectEnd=null,e||=t.default.Empty,n||=t.default.Empty,this.Intersect=e,this.IntersectEnd=n}},r=class e{static FromTo(e,n){return new t.default(n.X-e.X,n.Y-e.Y)}static OrthogonalLeft(e){return new t.default(-e.Y,e.X)}static OrthogonalRight(e){return new t.default(e.Y,-e.X)}static OrthogonalProjection(e,n){let r=new t.default(e.X,e.Y).Normalized(),i=n.X,a=n.Y,o=r.X,s=r.Y;return new t.default(i*o*o+a*o*s,i*o*s+a*s*s)}static BisectorNormalized(n,r){let i=e.OrthogonalLeft(n),a=e.OrthogonalLeft(r);if(n.Dot(r)>0)return i.Add(a);let o=new t.default(n.X,n.Y);return o.Negate(),o=o.Add(r),i.Dot(r)<0&&o.Negate(),o}static IsPointOnRay(e,n,r){let i=new t.default(n.U.X,n.U.Y).Normalized(),a=e.Sub(n.A),o=i.Dot(a);if(o<r)return!1;let s=i.X;return i.X=i.Y,i.Y=-s,o=i.Dot(a),-r<o&&o<r}static IntersectRays2D(r,i){let a=r.A,o=r.A.Add(r.U),s=i.A,c=r.U,l=i.U,u=a.Sub(s),d=e.Perp(c,l);if(Math.abs(d)<e.SmallNum){if(e.Perp(c,u)!==0||e.Perp(l,u)!==0)return e.Empty;let r=e.Dot(c,c),i=e.Dot(l,l),d,p;if(r===0&&i===0)return a.NotEquals(s)?e.Empty:new n(a);if(r===0)return e.InCollinearRay(a,s,l)?new n(a):e.Empty;if(i===0)return e.InCollinearRay(s,a,c)?new n(s):e.Empty;var f=o.Sub(s);if(l.X===0?(d=u.Y/l.Y,p=f.Y/l.Y):(d=u.X/l.X,p=f.X/l.X),d>p){let e=d;d=p,p=e}if(p<0)return e.Empty;if((d=d<0?0:d)===p){let e=new t.default(l.X,l.Y);return e=e.MultiplyScalar(d),e=e.Add(s),new n(e)}let m=new t.default(l.X,l.Y);m=m.MultiplyScalar(d),m=m.Add(s);let h=new t.default(l.X,l.Y);return h=h.MultiplyScalar(p),h=h.Add(s),new n(m,h)}let p=e.Perp(l,u)/d;if(p<0||e.Perp(c,u)/d<0)return e.Empty;let m=new t.default(c.X,c.Y);return m=m.MultiplyScalar(p),m=m.Add(a),new n(m)}static InCollinearRay(e,t,n){let r=e.Sub(t);return!(n.Dot(r)<0)}static Dot(e,t){return e.Dot(t)}static Perp(e,t){return e.X*t.Y-e.Y*t.X}static IsClockwisePolygon(t){return e.Area(t)<0}static Area(e){let t=e.Count,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].X*e[i].Y-e[i].X*e[r].Y;return n*.5}static MakeCounterClockwise(t){return e.IsClockwisePolygon(t)&&t.Reverse(),t}static IsPointInsidePolygon(e,t){let n=t.Count;if(n<3)return!1;let r=0,i=t[r],a=!1;for(let o=0;o<n;o++){let s=t[r];r++;let c=o===n-1?i:t[r],l=e.X,u=e.Y;(s.Y<u&&c.Y>=u||c.Y<u&&s.Y>=u)&&s.X+(u-s.Y)/(c.Y-s.Y)*(c.X-s.X)<l&&(a=!a)}return a}};e.default=r,r.SmallNum=1e-8,r.Empty=new n})),lO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=CD(),n=eO(),r=cO(),i=class{constructor(e,t){this.A=null,this.U=null,this.A=e,this.U=t}CreateLinearForm(){let e=this.A.X,t=this.A.Y,r=-this.U.X,i=this.U.Y,a=-(i*e+r*t);return new n.default().SetFromCoefficients(i,r,a)}static Collide(e,r,i){let a=n.default.Collide(e.CreateLinearForm(),r);if(a.Equals(t.default.Empty))return t.default.Empty;let o=a.Sub(e.A);return e.U.Dot(o)<i?t.default.Empty:a}IsOnLeftSite(e,t){let n=e.Sub(this.A);return r.default.OrthogonalRight(this.U).Dot(n)<t}IsOnRightSite(e,t){let n=e.Sub(this.A);return r.default.OrthogonalRight(this.U).Dot(n)>-t}};e.default=i,i.Empty=new i(t.default.Empty,t.default.Empty)})),uO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(){this.List=null,this.Next=null,this.Previous=null}get IsEnd(){return this.Next===null||this.Previous===null}AddPush(e){this.List.AddPush(this,e)}AddQueue(e){if(this.List===e.List)return null;let t=this,n=e;for(;n!==null;){let e=n.Pop();t.AddPush(n),t=n,n=e}return t}FindEnd(){if(this.IsEnd)return this;let e=this;for(;e.Previous!==null;)e=e.Previous;return e}Pop(){return this.List.Pop(this)}}})),dO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.FaceNode=void 0;var t=uO();e.FaceNode=class extends t.default{constructor(e){super(),this.Vertex=null,this.Vertex=e}get FaceQueue(){return this.List}get IsQueueUnconnected(){return this.FaceQueue.IsUnconnected}QueueClose(){this.FaceQueue.Close()}}})),fO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(e,t){this.V=null,this.V=e,this.Distance=t}ToString(){return`IntersectEntry [V=`+this.V+`, Distance=`+this.Distance+`]`}GetType(){return this.constructor.name}}})),pO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=fO();e.default=class extends t.default{constructor(e,t,n){super(e,t),this.Chain=n}get IsObsolete(){return!1}}})),mO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=fO();e.default=class extends t.default{constructor(e,t,n,r){super(e,t),this.PreviousVertex=n,this.NextVertex=r}get IsObsolete(){return this.PreviousVertex.IsProcessed||this.NextVertex.IsProcessed}ToString(){return`EdgeEvent [V=`+this.V+`, PreviousVertex=`+(this.PreviousVertex===null?`null`:this.PreviousVertex.Point.ToString())+`, NextVertex=`+(this.NextVertex===null?`null`:this.NextVertex.Point.ToString())+`, Distance=`+this.Distance+`]`}}})),hO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=fO();e.default=class extends t.default{constructor(e,t,n){super(e,t),this.Chain=n}get IsObsolete(){return!1}}})),gO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=fO();e.default=class extends t.default{constructor(e,t,n){super(e,t),this.Chains=n}get IsObsolete(){return!1}}})),_O=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t;{let e=t||={};e[e.Edge=0]=`Edge`,e[e.ClosedEdge=1]=`ClosedEdge`,e[e.Split=2]=`Split`}e.default=t})),vO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=_O();e.default=class{constructor(e,t){this._oppositeEdge=e,this._nextVertex=t,this._previousVertex=t.Previous}get PreviousEdge(){return this._oppositeEdge}get NextEdge(){return this._oppositeEdge}get PreviousVertex(){return this._previousVertex}get NextVertex(){return this._nextVertex}get CurrentVertex(){return null}get ChainType(){return t.default.Split}}})),yO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=fO();e.default=class extends t.default{constructor(e,t,n,r){super(e,t),this.OppositeEdge=null,this.Parent=null,this.Parent=n,this.OppositeEdge=r}get IsObsolete(){return this.Parent.IsProcessed}ToString(){return`SplitEvent [V=`+this.V+`, Parent=`+(this.Parent===null?`null`:this.Parent.Point.ToString())+`, Distance=`+this.Distance+`]`}}})),bO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=yO();e.default=class extends t.default{constructor(e,t,n){super(e,t,n,null)}ToString(){return`VertexSplitEvent [V=`+this.V+`, Parent=`+(this.Parent===null?`null`:this.Parent.Point.ToString())+`, Distance=`+this.Distance+`]`}}})),xO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=_O(),n=bO();e.default=class{constructor(e){this._splitEvent=e}get OppositeEdge(){return this._splitEvent instanceof n.default?null:this._splitEvent.OppositeEdge}get PreviousEdge(){return this._splitEvent.Parent.PreviousEdge}get NextEdge(){return this._splitEvent.Parent.NextEdge}get PreviousVertex(){return this._splitEvent.Parent.Previous}get NextVertex(){return this._splitEvent.Parent.Next}get CurrentVertex(){return this._splitEvent.Parent}get ChainType(){return t.default.Split}}})),SO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=_O();e.default=class{constructor(e){this.EdgeList=e,this._closed=this.PreviousVertex===this.NextVertex}get PreviousEdge(){return this.EdgeList[0].PreviousVertex.PreviousEdge}get NextEdge(){return this.EdgeList[this.EdgeList.Count-1].NextVertex.NextEdge}get PreviousVertex(){return this.EdgeList[0].PreviousVertex}get NextVertex(){return this.EdgeList[this.EdgeList.Count-1].NextVertex}get CurrentVertex(){return null}get ChainType(){return this._closed?t.default.ClosedEdge:t.default.Edge}}})),CO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(e,t){this.Edge=e,this.Polygon=t}}})),wO=n((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=wD(),n=SD(),r=CD(),i=TD(),a=tO(),o=nO(),s=rO(),c=aO(),l=oO(),u=sO(),d=cO(),f=lO(),p=dO(),m=pO(),h=mO(),g=hO(),_=gO(),v=vO(),y=xO(),b=yO(),x=bO(),S=SO(),C=CO(),w=_O(),T=class{static BuildFromGeoJSON(e){let r=new n.List,i=new n.Dictionary;for(let t of e)if(t.length>0){let e=this.ListFromCoordinatesArray(t[0]),a=new n.List;for(let e=1;e<t.length;e++)a.Add(this.ListFromCoordinatesArray(t[e]));let o=this.Build(e,a);for(let e of o.Edges)r.Add(e);for(let[e,t]of o.Distances.entries())i.Add(e,t)}return new t.Skeleton(r,i)}static ListFromCoordinatesArray(e){let t=new n.List;for(let[n,i]of e)t.Add(new r.default(n,i));return t}static Build(e,t=null){e=this.InitPolygon(e),t=this.MakeClockwise(t);let r=new i.default(3,new E),a=new n.HashSet,o=new n.List,s=new n.List;if(this.InitSlav(e,a,s,o),t!==null)for(let e of t)this.InitSlav(e,a,s,o);this.InitEvents(a,r,s);let c=0;for(;!r.Empty;){c=this.AssertMaxNumberOfInteraction(c);let e=r.Peek().Distance;for(let e of this.LoadAndGroupLevelEvents(r))if(!e.IsObsolete){if(e instanceof h.default)throw Error(`All edge@events should be converted to MultiEdgeEvents for given level`);if(e instanceof b.default)throw Error(`All split events should be converted to MultiSplitEvents for given level`);if(e instanceof _.default)this.MultiSplitEvent(e,a,r,s);else if(e instanceof g.default)this.PickEvent(e);else if(e instanceof m.default)this.MultiEdgeEvent(e,r,s);else throw Error(`Unknown event type: `+e.GetType())}this.ProcessTwoNodeLavs(a),this.RemoveEventsUnderHeight(r,e),this.RemoveEmptyLav(a)}return this.AddFacesToOutput(o)}static InitPolygon(e){if(e===null)throw Error(`polygon can't be null`);if(e[0].Equals(e[e.Count-1]))throw Error(`polygon can't start and end with the same point`);return this.MakeCounterClockwise(e)}static ProcessTwoNodeLavs(e){for(let t of e)if(t.Size===2){let e=t.First(),n=e.Next;l.default.ConnectQueues(e.LeftFace,n.RightFace),l.default.ConnectQueues(e.RightFace,n.LeftFace),e.IsProcessed=!0,n.IsProcessed=!0,u.default.RemoveFromLav(e),u.default.RemoveFromLav(n)}}static RemoveEmptyLav(e){e.RemoveWhere(e=>e.Size===0)}static MultiEdgeEvent(e,t,n){let r=e.V,i=e.Chain.EdgeList,a=e.Chain.PreviousVertex;a.IsProcessed=!0;let s=e.Chain.NextVertex;s.IsProcessed=!0;let c=this.CalcBisector(r,a.PreviousEdge,s.NextEdge),l=new o.default(r,e.Distance,c,a.PreviousEdge,s.NextEdge);this.AddFaceLeft(l,a),this.AddFaceRight(l,s),a.AddPrevious(l),this.AddMultiBackFaces(i,l),this.ComputeEvents(l,t,n)}static AddMultiBackFaces(e,t){for(let n of e){let e=n.PreviousVertex;e.IsProcessed=!0,u.default.RemoveFromLav(e);let r=n.NextVertex;r.IsProcessed=!0,u.default.RemoveFromLav(r),this.AddFaceBack(t,e,r)}}static PickEvent(e){let t=e.V,n=e.Chain.EdgeList,r=new o.default(t,e.Distance,f.default.Empty,null,null);r.IsProcessed=!0,this.AddMultiBackFaces(n,r)}static MultiSplitEvent(e,t,n,r){let i=e.Chains,a=e.V;this.CreateOppositeEdgeChains(t,i,a),i.Sort(new D(a));let o=null,c=i.Count;for(let l=0;l<c;l++){let d=i[l],f=i[(l+1)%c],p=this.CreateMultiSplitVertex(d.NextEdge,f.PreviousEdge,a,e.Distance),m=d.NextVertex,h=f.PreviousVertex;if(this.CorrectBisectorDirection(p.Bisector,m,h,d.NextEdge,f.PreviousEdge),u.default.IsSameLav(m,h)){let e=u.default.CutLavPart(m,h),n=new s.default;t.Add(n),n.AddLast(p);for(let t of e)n.AddLast(t)}else u.default.MergeBeforeBaseVertex(m,h),h.AddNext(p);this.ComputeEvents(p,n,r),o=this.AddSplitFaces(o,d,f,p)}c=i.Count;for(let e=0;e<c;e++){let t=i[e],n=i[(e+1)%c];u.default.RemoveFromLav(t.CurrentVertex),u.default.RemoveFromLav(n.CurrentVertex),t.CurrentVertex!==null&&(t.CurrentVertex.IsProcessed=!0),n.CurrentVertex!==null&&(n.CurrentVertex.IsProcessed=!0)}}static CorrectBisectorDirection(e,t,n,r,i){let a=t.PreviousEdge,o=n.NextEdge;if(r!==a||i!==o)throw Error();if(r.Norm.Dot(i.Norm)<-.97){let r=d.default.FromTo(n.Point,e.A).Normalized(),i=d.default.FromTo(e.A,t.Point).Normalized(),a=this.CalcVectorBisector(r,i);e.U.Dot(a)<0&&e.U.Negate()}}static AddSplitFaces(e,t,n,r){if(t instanceof v.default){if(e===null){let t=this.CreateOppositeEdgeVertex(r);r.RightFace=t.RightFace,e=t.LeftFace}else{if(r.RightFace!==null)throw Error(`newVertex.RightFace should be null`);r.RightFace=e,e=null}}else{let e=t.CurrentVertex;this.AddFaceRight(r,e)}if(n instanceof v.default){if(e===null){let t=this.CreateOppositeEdgeVertex(r);r.LeftFace=t.LeftFace,e=t.LeftFace}else{if(r.LeftFace!==null)throw Error(`newVertex.LeftFace should be null.`);r.LeftFace=e,e=null}}else{let e=n.CurrentVertex;this.AddFaceLeft(r,e)}return e}static CreateOppositeEdgeVertex(e){let t=new o.default(e.Point,e.Distance,e.Bisector,e.PreviousEdge,e.NextEdge),n=new p.FaceNode(t);return t.LeftFace=n,t.RightFace=n,new c.default().AddFirst(n),t}static CreateOppositeEdgeChains(e,t,r){let i=new n.HashSet,a=new n.List,o=new n.List;for(let n of t)if(n instanceof y.default){let t=n.OppositeEdge;if(t!==null&&!i.Contains(t)){let s=this.FindOppositeEdgeLav(e,t,r);s===null?(this.FindOppositeEdgeLav(e,t,r),o.Add(n)):a.Add(new v.default(t,s)),i.Add(t)}}for(let e of o)t.Remove(e);t.AddRange(a)}static CreateMultiSplitVertex(e,t,n,r){let i=this.CalcBisector(n,t,e);return new o.default(n,r,i,t,e)}static CreateChains(e){let t=new n.List,r=new n.List,i=new n.HashSet;for(let n of e)if(n instanceof h.default)t.Add(n);else if(!(n instanceof x.default)&&n instanceof b.default){let e=n;i.Add(e.Parent),r.Add(e)}for(let t of e)if(t instanceof x.default){let e=t;i.Contains(e.Parent)||(i.Add(e.Parent),r.Add(e))}let a=new n.List;for(;t.Count>0;)a.Add(new S.default(this.CreateEdgeChain(t)));let o=new n.List(a.Count);for(let e of a)o.Add(e);e:for(;r.Any();){let e=r[0];r.RemoveAt(0);for(let t of a)if(this.IsInEdgeChain(e,t))continue e;o.Add(new y.default(e))}return o}static IsInEdgeChain(e,t){let n=e.Parent;return t.EdgeList.Any(e=>e.PreviousVertex===n||e.NextVertex===n)}static CreateEdgeChain(e){let t=new n.List;t.Add(e[0]),e.RemoveAt(0);e:for(;;){let n=t[0].PreviousVertex,r=t[t.Count-1].NextVertex;for(let i=0;i<e.Count;i++){let a=e[i];if(a.PreviousVertex===r){e.RemoveAt(i),t.Add(a);continue e}if(a.NextVertex===n){e.RemoveAt(i),t.Insert(0,a);continue e}}break}return t}static RemoveEventsUnderHeight(e,t){for(;!e.Empty&&!(e.Peek().Distance>t+this.SplitEpsilon);)e.Next()}static LoadAndGroupLevelEvents(e){let t=this.LoadLevelEvents(e);return this.GroupLevelEvents(t)}static GroupLevelEvents(e){let t=new n.List,r=new n.HashSet;for(;e.Count>0;){r.Clear();let i=e[0];e.RemoveAt(0);let a=i.V,o=i.Distance;this.AddEventToGroup(r,i);let s=new n.List;s.Add(i);for(let t=0;t<e.Count;t++){let n=e[t];if(this.IsEventInGroup(r,n)){let i=e[t];e.RemoveAt(t),s.Add(i),this.AddEventToGroup(r,n),t--}else if(a.DistanceTo(n.V)<this.SplitEpsilon){let i=e[t];e.RemoveAt(t),s.Add(i),this.AddEventToGroup(r,n),t--}}t.Add(this.CreateLevelEvent(a,o,s))}return t}static IsEventInGroup(e,t){return t instanceof b.default?e.Contains(t.Parent):t instanceof h.default?e.Contains(t.PreviousVertex)||e.Contains(t.NextVertex):!1}static AddEventToGroup(e,t){t instanceof b.default?e.Add(t.Parent):t instanceof h.default&&(e.Add(t.PreviousVertex),e.Add(t.NextVertex))}static CreateLevelEvent(e,t,n){let r=this.CreateChains(n);if(r.Count===1){let n=r[0];if(n.ChainType===w.default.ClosedEdge)return new g.default(e,t,n);if(n.ChainType===w.default.Edge)return new m.default(e,t,n);if(n.ChainType===w.default.Split)return new _.default(e,t,r)}if(r.Any(e=>e.ChainType===w.default.ClosedEdge))throw Error(`Found closed chain of events for single point, but found more then one chain`);return new _.default(e,t,r)}static LoadLevelEvents(e){let t=new n.List,r;do r=e.Empty?null:e.Next();while(r!==null&&r.IsObsolete);if(r===null||r.IsObsolete)return t;let i=r.Distance,a;for(t.Add(r);(a=e.Peek())!==null&&Math.abs(a.Distance-i)<this.SplitEpsilon;){let n=e.Next();n.IsObsolete||t.Add(n)}return t}static AssertMaxNumberOfInteraction(e){if(++e>1e4)throw Error(`Too many interaction: bug?`);return e}static MakeClockwise(e){if(e===null)return null;let t=new n.List(e.Count);for(let n of e)d.default.IsClockwisePolygon(n)||n.Reverse(),t.Add(n);return t}static MakeCounterClockwise(e){return d.default.MakeCounterClockwise(e)}static InitSlav(e,t,n,r){let i=new s.default,l=e.Count;for(let t=0;t<l;t++){let n=(t+1)%l;i.AddLast(new a.default(e[t],e[n]))}for(let e of i.Iterate()){let t=e.Next,r=this.CalcBisector(e.End,e,t);e.BisectorNext=r,t.BisectorPrevious=r,n.Add(e)}let u=new s.default;t.Add(u);for(let e of i.Iterate()){let t=e.Next,n=new o.default(e.End,0,e.BisectorNext,e,t);u.AddLast(n)}for(let e of u.Iterate()){let t=e.Next,n=new p.FaceNode(e),i=new c.default;i.Edge=e.NextEdge,i.AddFirst(n),r.Add(i),e.RightFace=n;let a=new p.FaceNode(t);n.AddPush(a),t.LeftFace=a}}static AddFacesToOutput(e){let r=new n.List,i=new n.Dictionary;for(let t of e)if(t.Size>0){let e=new n.List;for(let n of t.Iterate()){let t=n.Vertex.Point;e.Add(t),i.ContainsKey(t)||i.Add(t,n.Vertex.Distance)}r.Add(new C.default(t.Edge,e))}return new t.Skeleton(r,i)}static InitEvents(e,t,n){for(let r of e)for(let e of r.Iterate())this.ComputeSplitEvents(e,n,t,-1);for(let n of e)for(let e of n.Iterate()){let n=e.Next;this.ComputeEdgeEvents(e,n,t)}}static ComputeSplitEvents(e,t,n,i){let a=e.Point,o=this.CalcOppositeEdges(e,t);for(let t of o){let o=t.Point;Math.abs(i- -1)>this.SplitEpsilon&&a.DistanceSquared(o)>i+this.SplitEpsilon||(t.OppositePoint.NotEquals(r.default.Empty)?n.Add(new x.default(o,t.Distance,e)):n.Add(new b.default(o,t.Distance,e,t.OppositeEdge)))}}static ComputeEvents(e,t,n){let r=this.ComputeCloserEdgeEvent(e,t);this.ComputeSplitEvents(e,n,t,r)}static ComputeCloserEdgeEvent(e,t){let n=e.Next,i=e.Previous,a=e.Point,o=this.ComputeIntersectionBisectors(e,n),s=this.ComputeIntersectionBisectors(i,e);if(o.Equals(r.default.Empty)&&s.Equals(r.default.Empty))return-1;let c=Number.MAX_VALUE,l=Number.MAX_VALUE;return o.NotEquals(r.default.Empty)&&(c=a.DistanceSquared(o)),s.NotEquals(r.default.Empty)&&(l=a.DistanceSquared(s)),Math.abs(c-this.SplitEpsilon)<l&&t.Add(this.CreateEdgeEvent(o,e,n)),Math.abs(l-this.SplitEpsilon)<c&&t.Add(this.CreateEdgeEvent(s,i,e)),c<l?c:l}static CreateEdgeEvent(e,t,n){return new h.default(e,this.CalcDistance(e,t.NextEdge),t,n)}static ComputeEdgeEvents(e,t,n){let i=this.ComputeIntersectionBisectors(e,t);i.NotEquals(r.default.Empty)&&n.Add(this.CreateEdgeEvent(i,e,t))}static CalcOppositeEdges(e,t){let r=new n.List;for(let n of t){let t=n.LineLinear2d;if(this.EdgeBehindBisector(e.Bisector,t))continue;let i=this.CalcCandidatePointForSplit(e,n);i!==null&&r.Add(i)}return r.Sort(new O),r}static EdgeBehindBisector(e,t){return f.default.Collide(e,t,this.SplitEpsilon).Equals(r.default.Empty)}static CalcCandidatePointForSplit(e,t){let n=this.ChoseLessParallelVertexEdge(e,t);if(n===null)return null;let i=n.Norm,a=this.CalcVectorBisector(i,t.Norm),o=n.LineLinear2d.Collide(t.LineLinear2d);if(o.Equals(r.default.Empty))throw Error(`Ups this should not happen`);let s=new f.default(o,a).CreateLinearForm(),c=f.default.Collide(e.Bisector,s,this.SplitEpsilon);if(c.Equals(r.default.Empty))return null;if(t.BisectorPrevious.IsOnRightSite(c,this.SplitEpsilon)&&t.BisectorNext.IsOnLeftSite(c,this.SplitEpsilon)){let e=this.CalcDistance(c,t);return t.BisectorPrevious.IsOnLeftSite(c,this.SplitEpsilon)||t.BisectorNext.IsOnRightSite(c,this.SplitEpsilon)?new k(c,e,null,t.Begin):new k(c,e,t,r.default.Empty)}return null}static ChoseLessParallelVertexEdge(e,t){let n=e.PreviousEdge,r=e.NextEdge,i=n,a=Math.abs(t.Norm.Dot(n.Norm)),o=Math.abs(t.Norm.Dot(r.Norm));return a+o>=2-this.SplitEpsilon?null:(a>o&&(i=r),i)}static ComputeIntersectionBisectors(e,t){let n=e.Bisector,i=t.Bisector,a=d.default.IntersectRays2D(n,i).Intersect;return e.Point.Equals(a)||t.Point.Equals(a)?r.default.Empty:a}static FindOppositeEdgeLav(e,t,n){let r=this.FindEdgeLavs(e,t,null);return this.ChooseOppositeEdgeLav(r,t,n)}static ChooseOppositeEdgeLav(e,t,r){if(!e.Any())return null;if(e.Count===1)return e[0];let i=t.Begin,a=t.Norm,o=r.Sub(i),s=a.Dot(o);for(let t of e){let e=t.Previous.Point.Sub(i),n=t.Point.Sub(i),r=a.Dot(e),o=a.Dot(n);if(r<s&&s<o||r>s&&s>o)return t}for(let t of e){let e=t.List.Size,i=new n.List(e),a=t;for(let t=0;t<e;t++)i.Add(a.Point),a=a.Next;if(d.default.IsPointInsidePolygon(r,i))return t}throw Error(`Could not find lav for opposite edge, it could be correct but need some test data to check.`)}static FindEdgeLavs(e,t,r){let i=new n.List;for(let n of e){if(n===r)continue;let e=this.GetEdgeInLav(n,t);e!==null&&i.Add(e)}return i}static GetEdgeInLav(e,t){for(let n of e.Iterate())if(t===n.PreviousEdge||t===n.Previous.Next)return n;return null}static AddFaceBack(e,t,n){let r=new p.FaceNode(e);t.RightFace.AddPush(r),l.default.ConnectQueues(r,n.LeftFace)}static AddFaceRight(e,t){let n=new p.FaceNode(e);t.RightFace.AddPush(n),e.RightFace=n}static AddFaceLeft(e,t){let n=new p.FaceNode(e);t.LeftFace.AddPush(n),e.LeftFace=n}static CalcDistance(e,t){let n=t.End.Sub(t.Begin),r=e.Sub(t.Begin),i=d.default.OrthogonalProjection(n,r);return r.DistanceTo(i)}static CalcBisector(e,t,n){let r=t.Norm,i=n.Norm,a=this.CalcVectorBisector(r,i);return new f.default(e,a)}static CalcVectorBisector(e,t){return d.default.BisectorNormalized(e,t)}};e.default=T,T.SplitEpsilon=1e-10;var E=class{Compare(e,t){return e.Distance>t.Distance?1:e.Distance<t.Distance?-1:0}},D=class e{constructor(e){this._center=e}Compare(t,n){return t===n?0:e.Angle(this._center,t.PreviousEdge.Begin)>e.Angle(this._center,n.PreviousEdge.Begin)?1:-1}static Angle(e,t){let n=t.X-e.X,r=t.Y-e.Y;return Math.atan2(r,n)}},O=class{Compare(e,t){return e.Distance>t.Distance?1:e.Distance<t.Distance?-1:0}},k=class{constructor(e,t,n,r){this.OppositeEdge=null,this.OppositePoint=null,this.Point=null,this.Point=e,this.Distance=t,this.OppositeEdge=n,this.OppositePoint=r}}})),{SkeletonBuilder:TO}=t(n((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.Vertex=e.Edge=e.EdgeResult=e.Skeleton=e.Vector2d=e.List=e.SkeletonBuilder=void 0;var t=SD();Object.defineProperty(e,"List",{enumerable:!0,get:function(){return t.List}}),e.Vector2d=CD().default,e.SkeletonBuilder=wO().default;var n=wD();Object.defineProperty(e,"Skeleton",{enumerable:!0,get:function(){return n.Skeleton}}),e.EdgeResult=CO().default,e.Edge=tO().default,e.Vertex=nO().default}))(),1).default,EO={plain:0,grass:1,wood:2,field:3,water:4,gravel:5,paving:6,earth:7,tiles:8,wall:9,lid:10,sky:11,church:12},ek=[16,18,20,20,30,8,8,18,9,12,18,1,12],tk=e=>[parseInt(e.slice(1,3),16)/255,parseInt(e.slice(3,5),16)/255,parseInt(e.slice(5,7),16)/255],nk=(e,t)=>e.map(e=>e*(1-t)),rk=Object.fromEntries(Object.entries(Se).map(([e,t])=>[e,tk(t)])),ik=tk(`#c3cb94`);tk(`#b8996c`),rk.wood,EO.wood,rk.grass,EO.grass,EO.field,rk.sand,EO.earth,rk.ice,EO.plain,rk.wetland,EO.grass,rk.rail,EO.gravel,rk.road,EO.paving,rk.path,EO.gravel,nk(rk.grass,.16),EO.grass,nk(rk.path,.12),EO.earth;var ak=360,ok=65535,sk=63e3,ck=2e3,lk={time:{value:0},haze:{value:new X},light:{value:new X},blue:{value:new X},lamps:{value:0},hazeAt:{value:new Y(380,900)},net:{value:null},netAt:{value:new Y},risen:{value:0},reach:{value:new X},right:{value:new Y(1,0)},lift:{value:1}},uk=`varying vec3 vSeen;`,dk=`vec4 seen = viewMatrix * vec4(place, 1.0); vSeen = seen.xyz; gl_Position = projectionMatrix * seen;`,fk=`uniform highp sampler2D net; uniform vec2 netAt; uniform float risen;
    float land(vec2 at) {
        vec2 p = clamp(at / 45.0 - netAt, 0.0, 127.0 - 0.001);
        ivec2 i = ivec2(p); vec2 f = p - vec2(i); bool east = f.x >= f.y;
        float low = texelFetch(net, i, 0).r, high = texelFetch(net, i + 1, 0).r, side = texelFetch(net, i + (east ? ivec2(1, 0) : ivec2(0, 1)), 0).r;
        return risen * (east ? low + (side - low) * f.x + (high - side) * f.y : low + (high - side) * f.x + (side - low) * f.y);
    }
    float grown() { return modelMatrix[2][2]; }`,pk=`uniform vec3 haze, light; uniform vec2 hazeAt; varying vec3 vSeen; float far() { return smoothstep(hazeAt.x, hazeAt.y, length(vSeen)); } float clear() { return smoothstep(35.0, 65.0, length(vSeen)); } vec3 hazed(vec3 c) { return mix(c * light, haze, far()); }`,mk=`precision highp sampler2DArray; uniform sampler2DArray skins; uniform float repeat[${ek.length}];
    vec3 skin(float surface, vec2 at) {
        vec2 fine = at / repeat[int(surface)];
        vec3 wide = texture(skins, vec3(vec2(fine.x * 0.8 - fine.y * 0.6, fine.x * 0.6 + fine.y * 0.8) * 0.19, surface)).rgb;
        // the strokes a little stronger than they are painted
        return max(vec3(0.0), 1.0 + (texture(skins, vec3(fine, surface)).rgb * 2.0 - 1.0) * 1.35) * (0.62 + 0.76 * dot(wide, vec3(0.3333)));
    }`,hk=e=>({...lk,skins:{value:e},repeat:{value:ek}}),gk=`float sunny(vec2 at) {
        vec2 up = vec2(land(at + vec2(45.0, 0.0)) - land(at - vec2(45.0, 0.0)), land(at + vec2(0.0, 45.0)) - land(at - vec2(0.0, 45.0))) / 90.0;
        float lit = dot(up, vec2(0.62, -0.78));
        return 1.0 + clamp(lit * 2.6, -0.34, 0.20);
    }`,_k=`float dice(vec2 n) { return fract(sin(dot(n, vec2(127.1, 311.7))) * 43758.5453); }
    vec3 fields(vec2 at, vec3 color) {
        vec2 turned = mat2(0.94, 0.34, -0.34, 0.94) * at, size = vec2(130.0, 62.0);
        float row = floor(turned.y / size.y);
        turned.x += dice(vec2(row, 7.0)) * size.x;
        vec2 one = vec2(floor(turned.x / size.x), row), within = turned - one * size;
        float kind = dice(one + 3.0), edge = min(min(within.x, size.x - within.x), min(within.y, size.y - within.y));
        vec3 tint = kind < 0.35 ? vec3(0.90, 0.86, 0.84) : kind < 0.6 ? vec3(1.10, 1.12, 0.92) : kind < 0.8 ? vec3(0.86, 1.06, 0.72) : vec3(1.0);
        vec3 soil = color * tint * skin(${EO.field}.0, dice(one) < 0.5 ? turned : turned.yx);
        return mix(vec3(0.62, 0.72, 0.42) * skin(${EO.grass}.0, at), soil, smoothstep(0.8, 2.0, edge));
    }`,vk=[1,.7,.28],yk=`uniform float time; float clouds(vec2 at) { vec2 p = at / 95.0 - vec2(time * 0.05, time * 0.02); float n = sin(p.x + 1.3 * sin(p.y * 0.7)) * sin(p.y * 1.1 + 0.9 * sin(p.x * 0.6)); return 1.0 - 0.13 * smoothstep(0.15, 0.85, n); }`;function bk(e,t=!1){return new mx({uniforms:hk(e),vertexShader:`attribute vec4 look; ${t?``:`attribute vec2 on;`} varying vec3 vColor, vOn; varying vec2 vAt; varying float vSurface; ${uk} ${fk} ${gk}
            void main() {
                vAt = (modelMatrix * vec4(position.xy, 0.0, 1.0)).xy; vColor = look.rgb / 255.0 * sunny(vAt); vSurface = look.a;
                vOn = ${t?`vec3(vAt, 0.0)`:`on.x > ${ok-1}.5 ? vec3(vAt, 0.0) : on.x > ${sk-ck-1}.0 ? vec3((on - ${sk}.0) / ${ck}.0, 2.0) : vec3(on / 16.0, 1.0)`};
                vec3 place = vec3(vAt, land(vAt)); ${dk}
            }`,fragmentShader:`uniform vec3 reach; varying vec3 vColor, vOn; varying vec2 vAt; varying float vSurface; ${pk} ${mk} ${yk} ${_k}
            void main() {
                float surface = floor(vSurface + 0.5);
                vec3 c;
                if (surface == ${EO.water}.0) {
                    // two layers of ripples: a stream carries them along, on a lake they drift past each other
                    vec2 one = vOn.xy + (vOn.z > 0.5 ? vec2(-1.7, 0.0) : vec2(0.35, 0.12)) * time, two = (vOn.xy + (vOn.z > 0.5 ? vec2(-1.1, 0.0) : vec2(-0.22, 0.30)) * time) * 0.63 + 11.0;
                    float share = 0.45;
                    if (vOn.z > 1.5) {
                        // the current of a river turns with its bends: each layer runs with it for a while and begins anew while the other one is seen
                        float beat = time / 7.0 + dot(vAt, vec2(0.011, 0.017)), a = fract(beat), b = fract(beat + 0.5);
                        one = vAt - vOn.xy * a * 11.0; two = vAt + 7.3 - vOn.xy * b * 11.0; share = abs(1.0 - 2.0 * a);
                    }
                    vec3 near = skin(surface, one), wide = skin(surface, two);
                    float glint = smoothstep(1.16, 1.42, vOn.z > 1.5 ? mix(near.g, wide.g, share) * 1.12 : near.g * wide.g) * (1.0 - far());
                    c = vColor * mix(near, wide, share) + glint * vec3(0.20, 0.22, 0.20);
                } else if (surface == ${EO.field}.0) c = fields(vAt, vColor);
                // the rows of stones lie across the street
                else c = vColor * skin(surface, vOn.z > 0.5 ? vOn.yx : vAt);
                // far away the brush strokes grow calm, or a wide meadow looks woven
                c = mix(c, vColor, 0.6 * smoothstep(170.0, 480.0, length(vSeen)));
                c = hazed(c * clouds(vAt));
                // the ring: how far the child reaches
                float off = length(vAt - reach.xy) - reach.z, soft = fwidth(off);
                float ring = max(0.13 * step(off, 0.0), 0.85 * (1.0 - smoothstep(0.9, 0.9 + soft, abs(off))));
                gl_FragColor = vec4(mix(c, vec3(${vk.map(e=>e.toFixed(2)).join(`, `)}), ring * (1.0 - far())), 1.0);
            }`,depthWrite:t,polygonOffset:t,polygonOffsetFactor:1,polygonOffsetUnits:8})}var xk=2,Sk=`float wind(vec2 at) { float gust = 0.55 + 0.45 * sin(time * 0.42 - dot(at, vec2(0.016, 0.009))); return (0.010 + 0.030 * gust) * sin(time * 1.5 + at.x * 0.21 + at.y * 0.17) + 0.014 * gust; }`,Ck=`uniform vec3 reach;
    float coming(vec4 plant) { return plant.w > ${lD.grass-1}.5 && plant.w < ${lD.bush}.5 ? 1.0 - smoothstep(${TE[0]}.0, ${TE[1]}.0, distance(plant.xy, reach.xy)) : 1.0; }`;function wk(e,t){let n=e=>({value:e.map(e=>new C2(...e))});return new mx({uniforms:{...lk,sheet:{value:e},body:n(hD.body),trunk:n(hD.trunk),lit:n(hD.lit),dim:n(hD.dim)},vertexShader:`attribute vec4 spot; attribute float part; uniform vec2 right; uniform float lift, time; uniform vec4 body[7], trunk[7], lit[7], dim[7];
            varying vec2 vUv; varying vec3 vLit, vDim; varying float vSun, vThere; ${uk} ${fk} ${Sk}
            float chance(float n) { return fract(sin(n * 12.9898 + mod(spot.x, 97.0) * 0.731 + mod(spot.y, 89.0) * 1.377) * 43758.5453); }
            void main() {
                vec3 foot = vec3(spot.xy, land(spot.xy));
                int kind = int(spot.w + 0.5);
                float afar = smoothstep(400.0, 440.0, length((viewMatrix * vec4(foot, 1.0)).xyz) + 30.0 * chance(1.0)), cell = spot.w;
                if (body[kind].w == 0.0) afar = 1.0;
                vThere = part < -0.5 ? afar : 1.0 - afar; vSun = -1.0; vLit = vDim = vec3(0.0);
                if (vThere <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vec4 form = body[kind], stem = trunk[kind];
                vec2 at = position.xy;
                float sway = wind(spot.xy), tall = spot.z * grown();
                vec4 seen;
                if (part < 0.5) {
                    if (part > -0.5) at *= vec2(stem.y * 2.0, stem.x);
                    seen = viewMatrix * vec4(foot + vec3(right * (at.x + sway * at.y) * spot.z, at.y * tall * (part < -0.5 ? lift : 1.0)), 1.0);
                } else {
                    float n = part - 1.0, high = 1.0 - (n + 0.5) / 19.0 * 1.55, around = 2.39996 * n + 6.2832 * chance(2.0), size = form.w * (0.88 + 0.24 * chance(part + 3.0));
                    vec3 way = vec3(vec2(cos(around), sin(around)) * sqrt(max(0.0, 1.0 - high * high)), high);
                    // the last one is the dark heart of the crown, so nobody looks through between the others
                    bool heart = part > float(20) - 0.5;
                    if (heart) { way = vec3(0.0); size = form.w * 1.5; }
                    // every clump moves a little on its own
                    float stir = heart ? 0.0 : 0.010 * sin(time * (1.6 + chance(part + 7.0)) + 6.2832 * chance(part + 11.0));
                    vec3 middle = foot + vec3(way.xy * form.y * spot.z + right * (sway * (form.x + way.z * form.z) * 1.4 + stir) * spot.z, (form.x + way.z * form.z + stir * 0.7) * tall);
                    vec2 off = vec2(at.x, at.y - 0.5) * 2.0;
                    float turn = dot(way.xy, right) * -0.5 + (chance(part + 20.0) - 0.5) * 0.4; // the clumps at the sides lean outwards
                    vec2 turned = vec2(off.x * cos(turn) - off.y * sin(turn), off.x * sin(turn) + off.y * cos(turn));
                    seen = viewMatrix * vec4(middle, 1.0);
                    seen.xy += turned * size * spot.z * min(1.0, grown());
                    vec3 outward = normalize(vec3(way.xy, way.z * 0.9 + 0.1) + (vec4(turned, 0.0, 0.0) * viewMatrix).xyz * 0.55);
                    vSun = 0.5 + 0.5 * dot(outward, normalize(vec3(right * -0.62 + vec2(right.y, -right.x) * 0.18, 0.76)));
                    if (heart) vSun = 0.12;
                    vLit = lit[kind].rgb; vDim = dim[kind].rgb; cell = stem.z;
                }
                vec2 place = vec2(mod(cell, ${t}.0), floor(cell / ${t}.0));
                vUv = vec2((place.x + 0.5 + at.x) / ${t}.0, 1.0 - (place.y + 1.0 - at.y) / ${t}.0);
                vSeen = seen.xyz; gl_Position = projectionMatrix * seen;
            }`,fragmentShader:`uniform sampler2D sheet; varying vec2 vUv; varying vec3 vLit, vDim; varying float vSun, vThere; ${pk}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0) * clear() * vThere;
                if (a < 0.05 || length(vSeen) > hazeAt.y) discard;
                vec3 paint = c.rgb / max(c.a, 0.01);
                if (vSun >= 0.0) {
                    float tone = paint.g;
                    vec3 leaves = mix(vDim, vLit, smoothstep(0.34, 1.22, vSun * 0.95 + (tone - 0.55) * 1.05));
                    paint = paint.r - paint.b > 0.12 ? paint : leaves * mix(0.20, 1.0, smoothstep(0.14, 0.42, tone));
                }
                gl_FragColor = vec4(hazed(paint), a);
            }`,side:2,alphaToCoverage:!0,blending:5,blendSrc:201,blendDst:200,blendSrcAlpha:200,blendDstAlpha:201})}function Tk(e){return new mx({uniforms:{...lk,picture:{value:e},film:{value:new Y(0,1)},foot:{value:0},bounce:{value:new Y(1,0)},glow:{value:0}},vertexShader:`uniform vec2 right, film, bounce; uniform float lift, foot; varying vec2 vUv; ${uk}
            void main() {
                // bounce: how high it is stretched, and how far it hops off the ground (share of its height)
                vec3 place = (modelMatrix * vec4(right * position.x / sqrt(bounce.x), ((position.y - foot) * bounce.x + bounce.y) * lift, 1.0)).xyz;
                vUv = vec2((film.x + 0.5 + position.x) / film.y, position.y);
                ${dk}
            }`,fragmentShader:`uniform sampler2D picture; uniform float glow; varying vec2 vUv; ${pk}
            void main() {
                vec4 c = texture2D(picture, vUv);
                float a = c.a * clear();
                if (a < 0.02) discard;
                vec3 lit = c.rgb / max(c.a, 0.01);
                // a dragon stays clear to see, also at night
                gl_FragColor = vec4(mix((lit + glow * vec3(0.10, 0.07, 0.0)) * mix(vec3(1.0), light, 0.4), haze, far()), a);
            }`,side:2,transparent:!0,depthWrite:!1})}var Ek=e=>`vec3(${e.map(e=>e.toFixed(3)).join(`, `)})`,eA=e=>`float[${e.length}](${e.map(e=>e.toFixed(3)).join(`, `)})`,tA=[{tone:[.45,.62,.42],haze:.3,paint:.6},{tone:[.41,.6,.5],haze:.36,paint:.5},{tone:[.38,.57,.61],haze:.4,paint:.4},{tone:[.41,.58,.72],haze:.45,paint:.3},{tone:[.46,.6,.8],haze:.48,paint:.2}],nA=1700;function rA(e){return new mx({uniforms:{...hk(e),up:{value:0},sea:{value:0}},vertexShader:`attribute vec3 side, ridge; uniform float up, sea; varying float vRow, vDown, vRise, vRim, vLevel, vPlain; varying vec2 vAlong;
            void main() {
                float away = length(position.xy); vPlain = 1.0 - smoothstep(-0.03, 0.012, (ridge.x - 115.0) / away); float edge = ridge.x * up + position.z * (1.0 - up), high = mix(position.z, edge, side.x);
                vec3 place = (modelMatrix * vec4(position.xy, high, 1.0)).xyz;
                vRow = side.y; vDown = (edge - high) / away; vRise = (place.z - cameraPosition.z) / distance(place.xy, cameraPosition.xy);
                vRim = (modelMatrix[3][2] + ridge.z * up - cameraPosition.z) / distance(modelMatrix[3].xy + position.xy / away * 990.0, cameraPosition.xy);
                vLevel = mix(sea, ridge.y, clamp(high / max(edge, 1.0), 0.0, 1.0)); vAlong = vec2(side.z, high) / away;
                gl_Position = projectionMatrix * viewMatrix * vec4(place, 1.0); gl_Position.z = 0.0;
            }`,fragmentShader:`varying float vRow, vDown, vRise, vRim, vLevel, vPlain; varying vec2 vAlong; uniform vec3 haze, light; ${mk}
            const vec3 tones[${tA.length}] = vec3[${tA.length}](${tA.map(e=>Ek(e.tone)).join(`, `)});
            const float veils[${tA.length}] = ${eA(tA.map(e=>e.haze))}, paints[${tA.length}] = ${eA(tA.map(e=>e.paint))};
            void main() {
                int row = int(vRow + 0.5);
                vec3 paint = skin(${EO.wood}.0, vAlong * vec2(260.0, 420.0));
                vec3 c = tones[row] * mix(vec3(1.0), paint, paints[row]);
                // snow on the high ones; never as pale as the sky behind, or it would look like a hole
                float snow = smoothstep(${nA}.0, 2100.0, vLevel + 420.0 * (paint.g - 1.0));
                c = mix(c, vec3(0.92, 0.96, 1.0), snow * 0.55);
                // the haze lies in the valleys: between the rows, and where the built land ends (vRim)
                float valley = max(0.55 * smoothstep(0.0, 0.07, vDown), 1.0 - smoothstep(vRim + 0.004, vRim + 0.065, vRise));
                // flat land does not rise out of it: over the whole plain it lies thick, or a green band would hang in the air
                float veil = max(veils[row], (0.78 + 0.05 * vRow) * vPlain);
                gl_FragColor = vec4(mix(c * light, haze, veil + (1.0 - veil) * valley), 1.0);
            }`,depthTest:!1,depthWrite:!1})}function iA(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}function aA(e,t){let n=parseInt(e.slice(1),16),r=e=>Math.round(Math.max(0,Math.min(255,t>0?e+(255-e)*t:e*(1+t))));return`rgb(${r(n>>16)},${r(n>>8&255)},${r(n&255)})`}function oA(e){let t=parseInt(e.slice(1),16);return[(t>>16)/255,(t>>8&255)/255,(t&255)/255]}function sA(e,t){let n=typeof document>`u`?new OffscreenCanvas(e,t):document.createElement(`canvas`);return n.width=e,n.height=t,[n,n.getContext(`2d`)]}function cA(e){let[t,n]=sA(96,120),r=iA(900+e*31),i=[`#6fb457`,`#58a650`,`#3f8f5a`,`#e7a0b4`][e];n.fillStyle=`rgba(60, 70, 40, 0.28)`,n.beginPath(),n.ellipse(50,112,26,7,0,0,Math.PI*2),n.fill(),n.fillStyle=`#8a6238`,n.beginPath(),n.roundRect(43,74,10,38,4),n.fill(),n.fillStyle=`#6d4a28`,n.fillRect(43,78,4,32);let a=(e,t,i,a,o=1)=>{n.globalAlpha=o,n.fillStyle=a,n.beginPath(),n.ellipse(e,t,i,i*(.78+r()*.3),r()*3,0,Math.PI*2),n.fill(),n.globalAlpha=1},o=[];if(e===2){for(let e=0;e<3;e++){let t=82-e*24,n=30-e*8;for(let e=0;e<7;e++)o.push([48+(e/6-.5)*2*n,t-Math.abs(e/6-.5)*-6-r()*6,9+r()*4]);o.push([48,t-14,11])}o.push([48,20,7])}else for(let e=0;e<16;e++){let e=r()*Math.PI*2,t=r()*22;o.push([48+Math.cos(e)*t*1.15,48+Math.sin(e)*t*.9,13+r()*9])}for(let[e,t,n]of o)a(e,t,n+2.5,aA(i,-.45));for(let[e,t,n]of o)a(e,t,n,aA(i,(r()-.5)*.16));for(let[e,t,n]of o)a(e-n*.3,t+n*.35,n*.6,aA(i,-.22),.5);for(let[e,t,n]of o)a(e+n*.3,t-n*.38,n*.5,aA(i,.32),.6);for(let e=0;e<9;e++){let[e,t,n]=o[Math.floor(r()*o.length)];a(e+n*.25,t-n*.45,2.5+r()*2,aA(i,.55),.8)}return n.getImageData(0,0,96,120)}function lA(e){let[t,n]=sA(56,48),r=iA(500+e*17);if(n.lineCap=`round`,e===3){n.fillStyle=`rgba(60, 70, 40, 0.25)`,n.beginPath(),n.ellipse(28,43,18,4,0,0,Math.PI*2),n.fill();for(let e of[-.4,0,.25])for(let t=0;t<7;t++){n.fillStyle=aA(`#5aa558`,e+(r()-.5)*.1),n.beginPath();let i=e<0?2:0,a=e>0?-4:0;n.ellipse(12+t*5.2+r()*3,32-Math.sin(t/6*Math.PI)*9+a,8+i-(e>0?4:0),7+i-(e>0?3:0),0,0,Math.PI*2),n.fill()}return n.getImageData(0,0,56,48)}for(let e=0;e<11;e++){let e=12+r()*32,t=(r()-.5)*12,i=12+r()*14;n.strokeStyle=aA(`#5f9f48`,(r()-.5)*.5),n.lineWidth=2+r()*1.5,n.beginPath(),n.moveTo(e,44),n.quadraticCurveTo(e+t*.3,44-i*.6,e+t,44-i),n.stroke()}if(e>0){let t=e===1?`#ffd84d`:`#ffffff`,i=e===1?`#e8892b`:`#ffd84d`;for(let e=0;e<4;e++){let e=14+r()*28,a=18+r()*14;n.fillStyle=t;for(let t=0;t<5;t++)n.beginPath(),n.arc(e+Math.cos(t/5*Math.PI*2)*3.2,a+Math.sin(t/5*Math.PI*2)*3.2,2.6,0,Math.PI*2),n.fill();n.fillStyle=i,n.beginPath(),n.arc(e,a,2,0,Math.PI*2),n.fill()}}return n.getImageData(0,0,56,48)}var uA=(()=>{let e=[-.5,-.45,.74],t=Math.hypot(...e);return e.map(e=>e/t)})();[Se.wall,`#f7ecd6`,`#eed3ae`,`#e9d9c6`].map(oA),[Se.roof,`#c4623f`,`#a8553a`,`#8c6a55`,`#7d8590`].map(oA),oA(`#7da394`),[...[`#77808c`,`#77808c`,`#b5573c`].map(oA)],[`#ece0c6`,`#e2d3bd`,`#e8cdb0`,`#dcd6cf`].map(oA);var dA=1400;function fA(){let e=[],t=[],n=[];for(let r=vD.length-1;r>=0;r--){let{at:i}=vD[r];for(let a=0;a<=_D;a++){let o=a/_D*2*Math.PI,s=e.length/3;for(let n of[0,1])e.push(Math.sin(o)*i,Math.cos(o)*i,yD(vD[r])),t.push(n,r,o*i);a<2880&&n.push(s,s+2,s+3,s,s+3,s+1)}}let r=new ub;return r.setAttribute(`position`,new b6(Float32Array.from(e),3)),r.setAttribute(`side`,new b6(Float32Array.from(t),3)),r.setAttribute(`ridge`,new b6(new Float32Array(e.length),3)),r.setIndex(new b6(Uint16Array.from(n),1)),r}function pA(e,{skins:t,relief:n,order:r,still:i}){let a=rA(t),o=new p8(fA(),a),{ridge:s}=o.geometry.attributes;o.renderOrder=r,o.frustumCulled=!1,o.visible=!1,e.add(o);let c=null;return{material:a,take({x:e,y:t,heights:n,tops:r,rims:i,sea:c}){let l=0;for(let e=vD.length-1;e>=0;e--)for(let t=0;t<=_D;t++){let a=e*_D+t%_D;for(let e=0;e<2;e++,l++)s.setXYZ(l,n[a],r[a],i[t%_D])}s.needsUpdate=!0,a.uniforms.sea.value=c,o.position.set(e,t,0),o.visible=!0},step(e){if(!o.visible)return!1;o.position.z=n.at(o.position.x,o.position.y),c??=e;let t=i?1:Math.min(1,(e-c)/dA),r=a.uniforms.up.value;return a.uniforms.up.value=1-(1-t)**3,r<1},clear(){o.visible=!1,c=null,a.uniforms.up.value=0}}}var mA=512,hA=64,gA=2,_A=24/gA,vA=6,yA=42,bA=()=>{let e=new b5;return e.setAttribute(`position`,new b6(new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),3)),e.setIndex([0,1,2,0,2,3]),e};function xA(e){let[t,n]=sA(mA*gA,hA*_A),r=new T8(t);r.premultiplyAlpha=!0,r.magFilter=m1,r.minFilter=g1;let i=new p8(bA(),function(e,t,n){return new mx({uniforms:{...lk,picture:{value:e},cells:{value:new Y(...t)},metres:{value:new Y(...n)}},vertexShader:`attribute vec4 spot; attribute float turn; uniform vec2 cells, metres; varying vec2 vUv; ${uk} ${fk}
            void main() {
                vec3 place = vec3(spot.xy, land(spot.xy) + 1.0);
                vec4 middle = viewMatrix * vec4(place, 1.0);
                vec2 size = metres * clamp(length(middle.xyz) / 270.0, 0.6, 1.7);
                // the direction of the street as it is seen on the screen; never upside down, never too steep to be read
                vec3 along = (viewMatrix * vec4(cos(turn), sin(turn), 0.0, 0.0)).xyz;
                vec2 run = along.xy * -middle.z + middle.xy * along.z;
                float lean = clamp(atan(run.y, abs(run.x) + 0.0001) * (run.x < 0.0 ? -1.0 : 1.0), -0.55, 0.55);
                vec2 off = vec2(position.x, position.y - 0.5) * size;
                off = vec2(off.x * cos(lean) - off.y * sin(lean), off.x * sin(lean) + off.y * cos(lean));
                vUv = vec2((spot.z + 0.5 + position.x) / cells.x, 1.0 - (spot.w + 1.0 - position.y) / cells.y);
                vec3 seen = middle.xyz + vec3(off, 0.0); vSeen = seen;
                // the houses beside it do not hide a name: it counts as much nearer than it is, at the same point of the screen
                gl_Position = projectionMatrix * vec4(seen * (1.0 - 80.0 / max(length(seen), 160.0)), 1.0);
            }`,fragmentShader:`uniform sampler2D picture; varying vec2 vUv; ${pk}
            void main() {
                vec4 c = texture2D(picture, vUv);
                float a = c.a * clear() * (1.0 - far());
                if (a < 0.02) discard;
                gl_FragColor = vec4(c.rgb / max(c.a, 0.01) * mix(vec3(1.0), light, 0.5), a);
            }`,side:2,transparent:!0,depthWrite:!1})}(r,[gA,_A],[vA*mA/hA,vA]));i.renderOrder=EA.plant,i.frustumCulled=!1,i.visible=!1,e.add(i);function a(e,t,r){let i=yA,a=()=>{n.font=`700 ${i}px system-ui, sans-serif`};for(a();n.measureText(e).width>488&&i>18;)i-=2,a();n.textAlign=`center`,n.textBaseline=`middle`,n.lineJoin=`round`,n.lineWidth=10,n.strokeStyle=`#5a3a1e`,n.strokeText(e,t+mA/2,r+hA/2),n.fillStyle=`#fff6df`,n.fillText(e,t+mA/2,r+hA/2)}return{material:i.material,show(e){let o=new Float32Array(e.length*4),s=Float32Array.from(e,e=>e.turn);n.clearRect(0,0,t.width,t.height),e.forEach(({name:e,x:t,y:n},r)=>{let i=r%gA,s=Math.floor(r/gA);a(e,i*mA,s*hA),o.set([t,n,i,s],r*4)}),r.needsUpdate=!0,i.geometry.dispose(),i.geometry=bA(),i.geometry.setAttribute(`spot`,new _8(o,4)),i.geometry.setAttribute(`turn`,new _8(s,1)),i.visible=e.length>0}}}var SA=6e5,CA=650,wA=900,TA=23,EA={sky:0,ridges:1,land:2,ground:3,shadow:4,house:5,plant:6,figure:7};function ej({positions:e,colors:t,uvs:n,surfaces:r,stands:i,indices:a}){let o=new ub;return o.setAttribute(`position`,new b6(e,3)),o.setAttribute(`color`,new b6(t,3,!0)),o.setAttribute(`uv`,new b6(n,2)),o.setAttribute(`surface`,new b6(r,1)),o.setAttribute(`stand`,new b6(i,2)),o.setIndex(new b6(a,1)),o}function tj({points:e,darks:t,indices:n}){let r=new ub;return r.setAttribute(`position`,new b6(e,2)),r.setAttribute(`dark`,new b6(t,1,!0)),r.setIndex(new b6(n,1)),r}function nj({points:e,looks:t,ons:n,indices:r}){let i=new ub;return i.setAttribute(`position`,new b6(e,2,e instanceof Uint16Array)),i.setAttribute(`look`,new b6(t,4)),n&&i.setAttribute(`on`,new b6(n,2)),i.setIndex(new b6(r,1)),i}function rj(){let e=TA*2+1,t=[],n=[],r=[];for(let i=0;i<e;i++)for(let a=0;a<e;a++){let o=i*e+a;t.push(a-TA,i-TA),n.push(...ik.map(e=>Math.round(e*255)),EO.grass),a<e-1&&i<e-1&&r.push(o,o+1,o+e+1,o,o+e+1,o+e)}return nj({points:Float32Array.from(t),looks:Uint8Array.from(n),indices:Uint16Array.from(r)})}var ij=({mesh:e,spots:t})=>e?Object.values(e).reduce((e,t)=>e+t.byteLength,0):t?.byteLength??0,aj=e=>1+2.2*(e-1)**3+1.2*(e-1)**2;function oj(e,{skins:t,sheet:n,relief:r,still:i}){let a=bk(t),o=bk(t,!0),s=function(e){return new mx({uniforms:hk(e),vertexShader:`attribute vec3 color; attribute float surface; attribute vec2 stand; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; ${uk} ${fk}
            void main() {
                float base = land(stand), foot = position.z < 0.01 ? min(land(position.xy) - base, 0.0) - ${xk}.0 : 0.0;
                vColor = color; vUv = uv + vec2(0.0, foot); vAt = position.xy; vSurface = surface;
                vec3 place = vec3(position.xy, base + foot + position.z * grown()); ${dk}
            }`,fragmentShader:`uniform float lamps; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; ${pk} ${mk} ${yk}
            void main() {
                float surface = floor(vSurface + 0.5);
                bool church = surface == ${EO.church}.0;
                if (surface != ${EO.wall}.0 && !church) { gl_FragColor = vec4(hazed(vColor * skin(surface, vUv) * clouds(vAt)), 1.0); return; }
                // the painting has four floors; above them the upper three come again, for there is only one ground floor
                // a church has its foot below the ground again and again
                vec2 at = vUv; if (church) at.y = max(at.y, 0.15); else if (at.y >= 12.0) at.y = 3.0 + mod(at.y - 3.0, 9.0);
                vec2 grain = vUv / 12.0;
                vec4 painted = textureGrad(skins, vec3(at / 12.0, surface), dFdx(grain), dFdy(grain));
                // in the evening somebody is at home behind every other window
                float home = church ? 1.0 : fract(sin(dot(floor(vUv / 3.0), vec2(12.99, 78.23))) * 4375.5);
                float lamp = painted.a * lamps * step(0.45, home) * (1.0 - far());
                gl_FragColor = vec4(mix(hazed(vColor * painted.rgb * 2.24 * clouds(vAt)), vec3(1.0, 0.84, 0.50), lamp), 1.0);
            }`,side:2})}(t),c=function(e,t){return new mx({uniforms:{...lk,sheet:{value:e}},vertexShader:`attribute vec4 spot; uniform vec2 right; uniform float lift, time; varying vec2 vUv; ${uk} ${fk} ${Sk} ${Ck}
            void main() {
                float sway = wind(spot.xy) * position.y, tall = spot.z * coming(spot);
                vec3 place = vec3(spot.xy + right * (position.x + sway) * tall, land(spot.xy) + position.y * tall * lift * grown());
                vec2 cell = vec2(mod(spot.w, ${t}.0), floor(spot.w / ${t}.0));
                vUv = vec2((cell.x + 0.5 + position.x) / ${t}.0, 1.0 - (cell.y + 1.0 - position.y) / ${t}.0);
                ${dk}
            }`,fragmentShader:`uniform sampler2D sheet; varying vec2 vUv; ${pk}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0) * clear();
                // in the full haze nothing is left to be seen of it
                if (a < 0.05 || length(vSeen) > hazeAt.y) discard;
                gl_FragColor = vec4(hazed(c.rgb / max(c.a, 0.01)), a);
            }`,side:2,alphaToCoverage:!0,blending:5,blendSrc:201,blendDst:200,blendSrcAlpha:200,blendDstAlpha:201})}(n,4),l=new mx({uniforms:lk,vertexShader:`attribute vec4 spot; varying vec2 vUv; ${uk} ${fk} ${Ck}
            void main() {
                vUv = position.xy * 2.0; float wide = spot.z * coming(spot);
                vec2 at = spot.xy + vec2(0.10, -0.12) * wide + position.xy * vec2(0.85, 0.7) * wide; vec3 place = vec3(at, land(at)); ${dk}
                // a hair nearer to the eye at the same point of the screen: the land under it may bend
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.996, 1.0);
            }`,fragmentShader:`varying vec2 vUv; ${pk}
            void main() { float a = 0.30 * (1.0 - smoothstep(0.35, 1.0, length(vUv))) * (1.0 - smoothstep(hazeAt.x, hazeAt.y, length(vSeen))); if (a < 0.01) discard; gl_FragColor = vec4(0.16, 0.22, 0.12, a); }`,transparent:!0,depthWrite:!1}),u=new mx({uniforms:lk,vertexShader:`attribute float dark; varying float vDark; ${uk} ${fk}
            void main() { vDark = dark * min(1.0, grown()); vec3 place = vec3(position.xy, land(position.xy)); ${dk} gl_Position = projectionMatrix * vec4(seen.xyz * 0.997, 1.0); }`,fragmentShader:`uniform float lamps; varying float vDark; ${pk}
            void main() { float a = 0.36 * vDark * (1.0 - 0.6 * lamps) * (1.0 - far()); if (a < 0.01) discard; gl_FragColor = vec4(0.10, 0.16, 0.24, a); }`,transparent:!0,depthWrite:!1,side:2,stencilWrite:!0,stencilFunc:514,stencilRef:0,stencilZPass:cy}),d=wk(n,4),f=xA(e),p=pA(e,{skins:t,relief:r,order:EA.ridges,still:i}),m=new Map,h=new Map,g=[],_=1,v=null,y=(t,n,r)=>{let i=new p8(t,n);return i.renderOrder=r,i.matrixAutoUpdate=!1,e.add(i),i};function b(t){for(let n of m.get(t)?.meshes??[])e.remove(n),n.geometry.dispose();m.delete(t),h.delete(t)}let x=(e,t,n,r)=>(e.position.set(t,n,0),e.scale.set(r,r,1),e.updateMatrix(),e.matrixWorldNeedsUpdate=!0,e),S=y(rj(),o,EA.land);S.frustumCulled=!1,S.geometry.boundingSphere=new eb(new X,TA);let C=new g8(new Float32Array(128**2),128,128,c0,C1);C.needsUpdate=!0,lk.net.value=C;function w({meshes:e,box:{x:t,y:n,side:i,tall:a,unit:o}}){let s=1/0,c=-1/0;for(let e=0;e<=i+1;e+=22.5)for(let a=0;a<=i+1;a+=22.5){let i=r.at(t+e,n+a);s=Math.min(s,i),c=Math.max(c,i)}let l=Math.hypot(i,i,c-s+a)/2+45,u=new eb(o?new X(.5,.5,(s+c)/2):new X(t+i/2,n+i/2,(s+c+a)/2),o?l/i:l);for(let t of e)t.geometry.boundingSphere=u}let T=()=>{for(let e of m.values())e.box&&w(e)};function E(e,t){let n=new b5;if(n.setAttribute(`spot`,e),t===`body`){let{corners:e,parts:t,indices:r}=gD();return n.setAttribute(`position`,new b6(e,3)),n.setAttribute(`part`,new b6(t,1)),n.setIndex(r),n}let r=t===`shadow`?-.5:0;return n.setAttribute(`position`,new b6(new Float32Array([-.5,r,0,.5,r,0,.5,r+1,0,-.5,r+1,0]),3)),n.setIndex([0,1,2,0,2,3]),n}let D=e=>{for(let t of e.meshes)t.geometry.instanceCount=Math.ceil(e.plants*_)};function O(e,t){let n=!m.has(e);if(b(e),!t.length)return;let r=new _8(t,4),i=[1/0,1/0],a=[-1/0,-1/0,0];for(let e=0;e<t.length;e+=4){for(let n of[0,1])i[n]=Math.min(i[n],t[e+n]),a[n]=Math.max(a[n],t[e+n]);a[2]=Math.max(a[2],t[e+2])}let o=y(E(r,`picture`),c,EA.plant),s=y(E(r,`shadow`),l,EA.shadow),u=t[3]<7?y(E(r,`body`),d,EA.plant):null,f={x:i[0],y:i[1],side:Math.max(a[0]-i[0],a[1]-i[1]),tall:a[2]*1.5},p={meshes:[o,s,...u?[u]:[]],picture:o,body:u,plants:t.length/4,box:f};m.set(e,p),w(p),D(p),n&&k(e,u?[o,u]:[o])}function k(e,t){if(!i){for(let e of t)e.scale.z=.001;h.set(e,{meshes:t,start:null})}}let A={net({net:e}){r.take(e),C.image.data.set(e.heights),C.needsUpdate=!0,lk.netAt.value.set(e.col,e.row),v??={start:null},T()},ground({key:e,x:t,y:n,mesh:r}){let i={meshes:[x(y(nj(r),a,EA.ground),t,n,ak)],box:{x:t,y:n,side:ak,tall:0,unit:!0}};m.set(e,i),w(i)},block({key:e,x:t,y:n,mesh:r,shadow:i}){let a={meshes:[y(ej(r),s,EA.house),y(tj(i),u,EA.shadow)],box:{x:t-160,y:n-160,side:320,tall:40}};m.set(e,a),w(a),k(e,a.meshes)},grove:({key:e,spots:t})=>O(e,t),signs:({list:e})=>f.show(e),ridges:p.take,drop({key:e}){for(let t of[...m.keys()])(t===e||t.startsWith(`${e} `))&&b(t)}};return{materials:()=>[a,o,s,c,l,u,f.material,p.material,d],take(e){g.push(e)},build(e){let t=0,n=0;for(;n<g.length&&(n===0||t+ij(g[n])<SA);n++)t+=ij(g[n]),A[g[n].what](g[n]);g.splice(0,n);let a=h.size>0||v&&r.share<1;if(a&&v){v.start??=e;let t=i?1:Math.min(1,(e-v.start)/wA);lk.risen.value=r.share=t*t*(3-2*t),t===1&&T()}for(let[t,n]of h){n.start??=e;let r=Math.min(1,(e-n.start)/CA);for(let e of n.meshes)e.scale.z=Math.max(.001,aj(r)),e.updateMatrix(),e.matrixWorldNeedsUpdate=!0;r===1&&h.delete(t)}return p.step(e)||n>0||a},plant:O,around(e,t,n){x(S,Math.round(e/45)*45,Math.round(t/45)*45,45);for(let{picture:e,body:t,meshes:r}of m.values()){if(!e)continue;let{center:i,radius:a}=e.geometry.boundingSphere,o=i.distanceTo(n)-a;for(let e of r)e.visible=o<lk.hazeAt.value.y;t&&(t.visible=_===1&&o<440,e.visible&&=!t.visible)}},thin(e){_=e;for(let e of m.values())e.plants&&D(e)},clear(){g=[],f.show([]),p.clear(),v=null,r.clear(),lk.risen.value=r.share=0;for(let e of[...m.keys()])b(e)}}}var sj=52,cj=48,lj=.07,uj=1.1,dj=new ix(1,1).translate(0,.5,0);function fj(e){let t=new T8(e);return t.premultiplyAlpha=!0,t.minFilter=g1,t.magFilter=m1,t}function pj(e,{hits:t,world:n,relief:r,onChange:i}){let a=new Set,o=new X,s=SE(window.innerWidth,window.innerHeight);function c(){n.plant(`places`,Float32Array.from([...a].filter(e=>e.kind!==`dragon`).flatMap(e=>[e.x,e.y,s[e.kind],e.kind===`lure`?lD.signpost:e.resting?lD.eaten:lD.berries]))),i()}return{replant:c,add(n,r,o,l){let u={element:n,x:r,y:o,kind:l.kind,near:!1,resting:!1,start:Math.random()*3};return t.append(n),n.classList.toggle(`map-hit`,l.kind!==`dragon`||!!l.canvas),l.canvas&&(u.name=l.dragon.name,u.portrait=()=>u.picture??=I(l.dragon,sj,{compact:!0,growth:0}),u.mesh=new p8(dj,Tk(fj(l.canvas))),u.mesh.renderOrder=EA.figure,u.mesh.frustumCulled=!1,u.mesh.material.uniforms.foot.value=lj,u.mesh.scale.setScalar(s.dragon),e.add(u.mesh),L(l.dragon).then(()=>requestAnimationFrame(()=>{u.mesh.material.uniforms.picture.value.needsUpdate=!0,i()}))),a.add(u),u.mesh||c(),{set({near:e=u.near,resting:t=u.resting}){let n=t!==u.resting;u.near=e,u.resting=t,n&&!u.mesh&&c()},animate({canvas:e,frames:t,seconds:n}){let{uniforms:r}=u.mesh.material;r.picture.value.dispose(),r.picture.value=fj(e),r.film.value.set(0,t),u.film={frames:t,seconds:n},i()},move(e,t){u.x=e,u.y=t},remove(){if(a.delete(u),n.remove(),!u.mesh)return c();e.remove(u.mesh),u.mesh.material.uniforms.picture.value.dispose(),u.mesh.material.dispose(),i()}}},dragons:()=>[...a].filter(e=>e.portrait),update(e,t,n,i,c){for(let l of a){o.set(l.x,l.y,r.at(l.x,l.y));let a=t.position.distanceTo(o);if(l.mesh){l.mesh.position.copy(o);let{film:t,bounce:n,glow:r}=l.mesh.material.uniforms,i=e+l.start;l.film&&(t.value.x=Math.floor(i/l.film.seconds*l.film.frames)%l.film.frames);let s=l.near?Math.max(0,Math.sin(i/uj*Math.PI*2)):0;n.value.set(1+.05*s+.015*Math.sin(i*1.85),.1*s),r.value=+!!l.near,l.mesh.renderOrder=EA.figure+1-Math.min(.999,a/1e4)}let u=Math.max(cj,s[l.kind]*c(a)*(l.mesh?.72:1));o.project(t);let d=o.z<1&&Math.abs(o.x)<1.3&&Math.abs(o.y)<1.4;l.seen=o.z<1&&Math.abs(o.x)<.95&&Math.abs(o.y)<.98,l.element.style.display=d?``:`none`,d&&(l.element.style.width=l.element.style.height=`${u.toFixed(1)}px`,l.element.style.transform=`translate(${((o.x+1)/2*n-u/2).toFixed(1)}px, ${((1-o.y)/2*i-u).toFixed(1)}px)`,l.element.style.zIndex=String(9999-Math.min(9998,Math.round(a))))}}}}var mj=[[8.85,50.15],[9.9,50.65],[10.8,50.5],[11.3,50.6],[11.95,50.5],[12.4,50.35],[12.6,49.9],[12.9,49.4],[13.35,49.15],[13.95,48.75],[13.9,48.45],[13.1,48.2],[12.95,48.05],[13.1,47.6],[13.15,47.4],[12.7,47.55],[12.2,47.55],[11.6,47.45],[11,47.3],[10.4,47.25],[10.25,47.2],[9.9,47.45],[9.5,47.5],[9.9,47.9],[9.9,48.4],[10.2,48.8],[10.3,49.1],[9.9,49.5],[9.2,49.5],[8.9,49.7]];function hj(e,t){let n=!1;for(let r=0,i=mj.length-1;r<mj.length;i=r++){let[a,o]=mj[r],[s,c]=mj[i];o>e!=c>e&&t<(s-a)*(e-o)/(c-o)+a&&(n=!n)}return n}var gj=(e,t)=>`<a href="${e}" target="_blank" rel="noopener">${t}</a>`,_j=gj(`https://mapterhorn.com/attribution`,`© Mapterhorn`),vj=[gj(`https://openfreemap.org`,`OpenFreeMap`),gj(`https://www.openmaptiles.org/`,`© OpenMapTiles`),gj(`https://www.openstreetmap.org/copyright`,`© OpenStreetMap`)],yj=[gj(`https://www.geodaten.bayern.de`,`Bayerische Vermessungsverwaltung`),gj(`https://creativecommons.org/licenses/by/4.0/`,`CC BY 4.0`)];function bj(e,t=[]){let n=document.createElement(`p`);n.className=`map-credit`,e.append(n);let r=null;return e=>{let i=hj(e.lat,e.lon);if(i===r)return;r=i,n.innerHTML=[...vj,...t,...i?yj:[]].join(` `),n.style.fontSize=``;let a=n.scrollWidth/n.clientWidth;a>1&&(n.style.fontSize=`${(7.8/a).toFixed(2)}px`)}}var xj=.86,Sj={x:.58,y:.6,r:.1};function Cj(e,t,n,r){e.globalCompositeOperation=`destination-in`,e.beginPath(),e.rect(0,0,t,n+r*.62);for(let i=0;i<=9;i++){let a=i/9*Math.PI,o=t/2+Math.cos(a)*t*.42,s=n+r*.6+Math.sin(a)*r*.3;e.moveTo(t/2,n+r*.5),e.arc(o,s,t*.085,0,Math.PI*2)}e.ellipse(t/2,n+r*.6,t*.44,r*.32,0,0,Math.PI*2),e.fill(),e.globalCompositeOperation=`source-over`}function wj(e,t,{fruit:n=!1}={}){let[r,i]=sA(t,t),a=t*.86,o=(t-a)/2;i.drawImage(e,0,0,e.width,e.height*xj,0,o,t,a),Cj(i,t,o,a);let s=i.getImageData(0,0,t,t),{data:c}=s;for(let e=0;e<c.length;e+=4)c[e]=c[e+1]=c[e+2]=Math.min(255,(c[e]*.35+c[e+1]*.6+c[e+2]*.05)*1.15);if(i.putImageData(s,0,0),n)for(let[e,n,r]of[[`rgb(60 8 8)`,0,1.15],[`rgb(214 40 34)`,0,1],[`rgb(255 150 120)`,-.35,.3]]){let a=Sj.r*t;i.fillStyle=e,i.beginPath(),i.arc(Sj.x*t+n*a,Sj.y*t+n*a,a*r,0,Math.PI*2),i.fill()}return r}var Tj=256,Ej={oak:()=>cA(0),linden:()=>cA(1),fir:()=>cA(2),blossom:()=>cA(3),spruce:()=>cA(2),poplar:()=>cA(1),apple:()=>cA(0),grass:()=>lA(0),flowers:()=>lA(1),bush:()=>lA(3),berries:()=>lA(3),eaten:()=>lA(3),signpost:()=>lA(0),leaves:()=>lA(3),fruit:()=>lA(3)},eM={leaves:e=>wj(e,Tj),fruit:e=>wj(e,Tj,{fruit:!0})};function tM(e){let[t,n]=sA(Tj*4,Tj*4),r=new T8(t);r.premultiplyAlpha=!0,r.minFilter=g1,r.magFilter=m1;for(let[t,i]of Object.entries(lD)){let a=i%4*Tj,o=Math.floor(i/4)*Tj,s=e=>{let i=eM[t]?.(e)??e,s=i.width,c=i.height,l=244/Math.max(s,c);n.clearRect(a,o,Tj,Tj),n.drawImage(i,a+(Tj-s*l)/2,o+Tj-4-c*l,s*l,c*l),r.needsUpdate=!0},c=new Image;c.onload=()=>{s(c),e()},c.onerror=()=>{let n=Ej[t](),[r,i]=sA(n.width,n.height);i.putImageData(n,0,0),s(r),e()},c.src=F(`sprites/${uD[t]}`)}return r}var nM=[`left`,`right`];function rM(e,t){let n=Object.fromEntries(nM.map(r=>{let i=document.createElement(`button`);return i.type=`button`,i.className=`map-pointer map-pointer-${r}`,i.hidden=!0,i.addEventListener(`click`,e=>{e.stopPropagation(),n[r].shown&&t(n[r].shown)}),e.append(i),[r,{button:i,shown:null}]}));return{update(e,t){let r=cD(e,t);for(let e of nM){let t=n[e],i=r[e];t.shown!==i&&(t.shown=i,t.button.hidden=!i,i&&(t.button.setAttribute(`aria-label`,`${i.name} ist ${e===`left`?`links`:`rechts`} von dir. Tippe, um hinzuschauen.`),t.button.replaceChildren(i.portrait())))}}}}var iM=.7;-uA[0]/uA[2]*iM,-uA[1]/uA[2]*iM,220-TE[1];function aM(){let e=Object.keys(EO).length,t=1048576,n=new Uint8Array(t*e).fill(128);for(let e=3;e<n.length;e+=4)n[e]=0;let r=new E2(n,512,512,e);r.wrapS=r.wrapT=c1,r.magFilter=m1,r.minFilter=g1,r.generateMipmaps=!0,r.anisotropy=4;for(let t=0;t<e;t++)r.addLayerUpdate(t);r.needsUpdate=!0;let i=[],a=new Worker(new URL(`/Drago-Go/dev/assets/skin-worker-EU9H-47E.js`,``+import.meta.url),{type:`module`});return a.onmessage=({data:e})=>{e?i.push(e):a.terminate()},{texture:r,step(){let e=i.shift();return e?(n.set(e.pixels,e.surface*t),r.addLayerUpdate(e.surface),r.needsUpdate=!0,!0):!1}}}var oM=12e3,sM=9e3,cM=15e3,lM=15,uM=600,dM=e=>Math.min(window.devicePixelRatio||1,e);function fM(e,{at:t,metres:n,on:r}){let i=document.createElement(`canvas`);i.className=`map-solid`;let a=document.createElement(`div`);a.className=`map-hits`,e.append(i,a);let o=bj(e,[_j]),s=new _E({canvas:i,antialias:!0,stencil:!0,powerPreference:`low-power`});s.setPixelRatio(dM(2)),s.debug.checkShaderErrors=!1;let c=new p3,l=new v5(CE.angle,1,4,4500),u=aM(),d=!0,f=()=>{d=!0},p=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches,m=bD(),h=(e,t)=>m.at(e,t),g=oj(c,{skins:u.texture,sheet:tM(f),relief:m,still:p}),_=new p8(new ax(100,24,16),function(e){return new mx({uniforms:{...lk,skins:{value:e}},vertexShader:`varying vec3 vTo; void main() { vTo = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }`,fragmentShader:`precision highp sampler2DArray; uniform sampler2DArray skins; uniform vec3 haze, blue, light; uniform float time, lamps; varying vec3 vTo;
            void main() {
                vec3 to = normalize(vTo); float up = max(to.z, 0.0);
                vec3 c = mix(haze, blue, smoothstep(0.0, 0.45, up));
                vec2 at = to.xy / (up + 0.18);
                float cloud = texture(skins, vec3(at * 0.34 + time * 0.0006, ${EO.sky}.0)).r;
                c = mix(c, light, cloud * smoothstep(0.02, 0.2, up) * mix(0.85, 0.25, lamps));
                // stars come out with the lamps
                vec2 field = at * 26.0; vec2 one = floor(field);
                float star = fract(sin(dot(one, vec2(41.3, 289.1))) * 4375.5);
                c += vec3(1.0, 0.95, 0.8) * step(0.93, star) * (1.0 - smoothstep(0.05, 0.16, length(fract(field) - 0.5))) * smoothstep(0.7, 1.0, lamps) * smoothstep(0.05, 0.25, up);
                gl_FragColor = vec4(c, 1.0);
            }`,side:1,depthTest:!1,depthWrite:!1})}(u.texture));_.renderOrder=EA.sky,_.frustumCulled=!1,c.add(_);let v=pj(c,{hits:a,world:g,relief:m,onChange:f}),y=e.closest(`.map-screen`),b=null;function x(){if(b===y.dataset.daytime)return;b=y.dataset.daytime;let{light:e,haze:t,sky:n,lamps:r}=yE[b]??yE.day;lk.light.value.set(...e),lk.haze.value.set(...t),lk.blue.value.set(...n),lk.lamps.value=r}let S=t,C=n,w,T,E=0,D=!1,O={x:0,y:0,distance:CE.distance,pitch:CE.pitch,bearing:0},A=null,j=null,M=rM(e,e=>{j={from:O.bearing,to:O.bearing+sD(O,e.x,e.y),start:performance.now()}}),N=new Set,P=(e,t)=>{let n=T.near(e,t);return n&&ft(n,...w.toXY(e,t))},F=(e,t,n)=>{let r=new p8(new rx(e,48),function(e,t){return new mx({uniforms:{...lk,color:{value:new C2(...e,t)}},vertexShader:`${uk} void main() { vec3 place = (modelMatrix * vec4(position, 1.0)).xyz; ${dk} }`,fragmentShader:`uniform vec4 color; ${pk} void main() { gl_FragColor = vec4(mix(color.rgb, haze, far()), color.a); }`,side:2,transparent:!0,depthTest:!1,depthWrite:!1})}(t,1));return r.renderOrder=EA.figure+n,c.add(r),r},ee=[.18,.49,.96],te=F(5,ee,2),ne=F(4.25,[1,1,1],3),re=F(3.1,ee,4),ie=new Worker(new URL(`/Drago-Go/dev/assets/land-worker-BfExeal0.js`,``+import.meta.url),{type:`module`});ie.onmessage=({data:e})=>{if(e.turn===E){if(e.what===`trouble`)return console.warn(e.text);if(e.what===`forget`)return T.drop(e.tile);if(e.what!==`things`)return g.take(e);T.add(e.tile,e.things),D||(D=!0,clearTimeout(L),r.missing(!1)),r.settled()}},ie.onerror=e=>console.warn(`land worker`,e.message);let ae=()=>ie.postMessage({at:{lat:S.lat,lon:S.lon}});function I(){g.clear(),w=Ct(S),T=vE(w,14),ie.postMessage({turn:++E,anchor:w.anchor,at:w.anchor});for(let e of N)e.figure.move(...w.toXY(e.place.lat,e.place.lon));v.replant()}let L=setTimeout(()=>{D||r.missing(!0)},oM);window.addEventListener(`online`,ae),setInterval(()=>{document.hidden||ae()},sM);let oe=e=>{O.distance=Math.min(CE.farthest,Math.max(CE.nearest,e)),f()};e.addEventListener(`wheel`,e=>{e.preventDefault(),oe(O.distance*1.0015**e.deltaY)},{passive:!1});let se=new Map,ce=0,le=null,ue=!1,de=()=>{let[e,t]=[...se.values()];return Math.hypot(e.x-t.x,e.y-t.y)};e.addEventListener(`pointerdown`,e=>{se.set(e.pointerId,{x:e.clientX,y:e.clientY}),se.size===1?(le={x:e.clientX,y:e.clientY},ue=!1):ue=!0,se.size===2&&(ce=de()*O.distance)}),e.addEventListener(`pointermove`,e=>{let t=se.get(e.pointerId);t&&(t.x=e.clientX,t.y=e.clientY,le&&Math.hypot(t.x-le.x,t.y-le.y)>=8&&(ue=!0),se.size===2&&oe(ce/Math.max(20,de())))});for(let t of[`pointerup`,`pointercancel`,`pointerleave`])e.addEventListener(t,e=>se.delete(e.pointerId));i.addEventListener(`click`,e=>{if(ue)return;let t=i.getBoundingClientRect(),n=new X((e.clientX-t.left)/t.width*2-1,1-(e.clientY-t.top)/t.height*2,.5).unproject(l).sub(l.position),a=xD(h,l.position.toArray(),n.toArray(),wE.to+O.distance);a&&r.tap(w.toPlace(...a),e)});let fe=0,pe=0,me=0,R=()=>{fe=e.clientWidth,pe=e.clientHeight,fe&&pe&&(s.setSize(fe,pe,!1),l.aspect=fe/pe,l.updateProjectionMatrix(),f())};new ResizeObserver(R).observe(e);let he=new p3;for(let e of[...g.materials(),_.material,Tk(null),re.material])he.add(new p8(new ix,e));let ge=s.compileAsync(he,l).catch(e=>console.warn(e));function _e(e){if(requestAnimationFrame(_e),document.hidden||!fe||k())return;if(u.step()|g.build(e)&&(d=!0),A){let t=Math.min(1,(e-A.start)/uM),n=t*t*(3-2*t);O.x=A.from[0]+(A.to[0]-A.from[0])*n,O.y=A.from[1]+(A.to[1]-A.from[1])*n,t===1&&(A=null),d=!0}if(j){let t=Math.min(1,(e-j.start)/uM);O.bearing=function(e,t,n){return e+(((t-e)%360+540)%360-180)*n}(j.from,j.to,t*t*(3-2*t)),t===1&&(j=null),d=!0}if(!d&&(p||e-me<1e3/lM))return;d=!1,me=e;let t=p?0:e/1e3;x();let{at:n,up:r,right:i}=eD(O),a=m.at(O.x,O.y);l.position.set(n[0],n[1],nD(O,h)),l.up.set(...r),l.lookAt(O.x,O.y,a),g.around(O.x,O.y,l.position),lk.reach.value.set(O.x,O.y,C),l.updateMatrixWorld(),lk.time.value=t%3600;let o=Math.max(0,O.distance-CE.distance);lk.hazeAt.value.set(wE.from+o,wE.to+o),lk.right.value.set(...i),lk.lift.value=Math.min(1.5,1/Math.sin(Math.max(30,O.pitch)*Math.PI/180));for(let e of[te,ne,re])e.position.set(O.x,O.y,a);let f=p?.5:t%2/2;te.scale.setScalar(1+f*1.2),te.material.uniforms.color.value.w=.35*(1-f),v.update(t,l,fe,pe,e=>rD(e,CE.angle,pe)),M.update(O,v.dragons()),s.render(c,l)}return o(S),I(),R(),ge.then(()=>requestAnimationFrame(_e)),queueMicrotask(r.ready),{pad:e,under:P,around(e,t,n){let[r,i]=w.toXY(e,t),a=e=>e.map(([e,t])=>[e-r,t-i]),o=(e,t)=>pt(T.of(e),r,i,n).filter(e=>e.kind===t),s=e=>o(e,`area`).flatMap(e=>e.parts.map(e=>e.map(a)));return{ways:o(`transportation`,`line`).filter(e=>tt.has(e.class)).flatMap(e=>e.parts.map(a)),houses:s(`building`),water:s(`water`)}},pois(){return T.has(S.lat,S.lon)?T.things().filter(e=>e.layer===`poi`).flatMap(e=>e.parts.map(([t,n])=>({...w.toPlace(t,n),class:e.class,subclass:e.props.subclass,rank:e.props.rank}))):null},stand(e,t,n){let r={place:t,figure:v.add(e,...w.toXY(t.lat,t.lon),n)};return N.add(r),{set:r.figure.set,animate:r.figure.animate,move(e){r.place=e,r.figure.move(...w.toXY(e.lat,e.lon))},remove(){N.delete(r),r.figure.remove()}}},center(e){let t=_t(S,e);if(S=e,o(S),_t(w.anchor,S)>cM){O.x=O.y=0,A=null,I();return}let n=w.toXY(S.lat,S.lon);t>0&&(A={from:[O.x,O.y],to:n,start:performance.now()}),ae()},reach(e){e!==C&&(C=e,f())},turn(e,t){j=null,Object.assign(O,a1(O,e,t,CE.flattest)),f()},ease(e){g.thin(e===1?.6:.3),s.setPixelRatio(dM(e===1?1.5:1)),R()},cost:()=>({...s.info.render,...s.info.memory})}}var pM=350,mM=15e3,hM=76,gM=()=>{let e=Math.min(2,window.devicePixelRatio||1);return iD(window.innerWidth,window.innerHeight,e)/e},_M=9e3,vM=.5,yM={denied:`Ich darf deinen Standort nicht sehen. Du kannst trotzdem spielen: Tippe auf die Karte, um zu laufen!`,unsupported:`Dieses Gerät kann mir keinen Standort sagen. Tippe auf die Karte, um zu laufen!`,unavailable:`Ich finde deinen Standort gerade nicht. Draußen klappt es am besten. Bis dahin: Tippe auf die Karte!`,timeout:`Ich finde deinen Standort gerade nicht. Draußen klappt es am besten. Bis dahin: Tippe auf die Karte!`},bM=`Der Standort ist für diese Seite gesperrt. Frag einen Erwachsenen: in den Einstellungen der Seite den Standort erlauben, dann nochmal tippen.`;async function xM(e,{test:t=!1}={}){e.innerHTML=`
        <div class="map-screen">
            <div class="map-gl"></div>
            <p class="map-hint kit-panel" hidden></p>
            <div class="map-bar">
                <button type="button" class="map-food" hidden></button>
                <button type="button" class="map-locate secondary" hidden>Standort einschalten</button>
            </div>
            <p class="map-toast kit-panel" role="status" hidden></p>
            <div class="map-wait">
                <p class="map-wait-text">Ich suche deinen Standort …</p>
            </div>
        </div>`;let n=t=>e.querySelector(t),i=n(`.map-hint`),a=n(`.map-wait`),o=await A(`friends`,[]),s=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),c=Array.from(crypto.getRandomValues(new Uint32Array(3)),e=>e.toString(36)).join(``),u=new Date,d=await b(`salt`,null,e=>C_(e,s,c,u.getHours()*60+u.getMinutes())),p=d.value,m=e=>x_(e,p),h=e=>_.has(m(e))||(d.before?_.has(x_(e,d.before)):!1),g=await b(`met`,[],e=>e.filter(e=>S_(e.id)&&e.until>Date.now())),_=new Set(g.map(e=>e.id)),v=null,y=null,S=60,C=0,T=!1,D=()=>{},O=!1,j=null,M=[],P=0,F=n(`.map-toast`);document.body.append(F);let ee=new Map,te=new Map,ne=null,re=async()=>{ne?.badge(`home`,o.length===1?`1 Drache`:`${o.length} Drachen`);let[e]=xe(o,await A(`care`,{}),Date.now());ne?.need(e?be(e.friend.name,e.mood):null)},ie=await A(`keepsakes`,{});x(`keepsake:earned`,({id:e})=>{ie[e]=!0,ne?.keepsake(e)});let L=await A(`cave`,null);x(`cave:exit`,async({friendId:e,level:t})=>{L={friendId:e,level:t},await E(`cave`,L),ne?.show(`cave`),R(`Eine Abenteuerhöhle ist bei dir aufgetaucht!`)});async function ce(){if(!L)return;let[e,t,n]=await Promise.all([A(`friends`,[]),A(`grade`,1),A(`growth`,{})]),r=e.find(e=>e.id===L.friendId)??e[0];r&&await se({friend:{...r,growth:ge(n[r.id]).growth},grade:t,level:L.level})}x(`quest:done`,async()=>{ue(await A(`food`,0)),R(`Ziel geschafft!`)});let le=null;function ue(e){let t=n(`.map-food`);t.innerHTML=t_(e),t.setAttribute(`aria-label`,`${e===1?`1 Beere`:`${e} Beeren`} im Korb. Tippe, um einen Drachen zu füttern.`),t.hidden=!1,le!==null&&e>le&&(t.classList.remove(`grew`),t.offsetWidth,t.classList.add(`grew`)),le=e}async function de(e){await bg(e),o=await A(`friends`,[]),ue(await A(`food`,3)),re(),B()}n(`.map-food`).addEventListener(`click`,()=>{le?o.length===0?R(`Mit den Beeren fütterst du später deine Drachen. Finde erst einen Drachen-Freund!`):de({berry:!0}):R(`Dein Korb ist leer. Pflücke Beeren an den Büschen auf der Karte!`)});let fe=!1;function pe(){let e=fe===`never`?`Dieses Gerät kann die Karte nicht zeichnen. Deine Drachen kannst du trotzdem besuchen!`:fe?`Die Karte lädt nicht. Hast du gerade Internet? Deine Drachen kannst du trotzdem besuchen.`:o.length===0?t?`Tippe auf die Karte und lauf zu einem Drachen. Dann tippe ihn an!`:`Geh zu einem Drachen und tippe ihn an!`:t?`Tippe auf die Karte, um dorthin zu laufen.`:``;i.textContent=e,i.hidden=!e}let me=[];function R(e,t=3500){(F.hidden||F.textContent!==e)&&(me.push({text:e,ms:t}),F.hidden&&he())}function he(){let e=me.shift();e?(F.textContent=e.text,F.hidden=!1,clearTimeout(P),P=setTimeout(he,me.length>1?Math.min(e.ms,2200):e.ms)):F.hidden=!0}function _e(e,n,r=0){return!t&&n?.pointerType===`mouse`&&(D(),ft()),!t||!y?!1:(ot(function(e,t,n){let r=_t(e,t),i=r>n?1-n/r:0;return{lat:e.lat+(t.lat-e.lat)*i,lon:e.lon+(t.lon-e.lon)*i}}(y,e,r)),!0)}function ve(e){if(ee.has(e.id))return ee.get(e.id);let t=cn(v,e.lat,e.lon);if(t===null)return fe?{species:r(e.roll,void 0),lat:e.lat,lon:e.lon}:null;let n=r(e.roll,(e.seed>>>8)%100<pi*100?fi(t.under):void 0),i=t.lat!==void 0&&{species:n,lat:t.lat,lon:t.lon};return ee.set(e.id,i),i}let ye=null,z=0;function Se(){ye?.stood.remove(),ye=null}async function B(){if(!y||!v||T)return;z=Date.now();let e=ye?.friend,[t]=await ip(o,await A(`care`,{}));if(!t){e&&R(bn(`home`,e.name),6e3),Se();return}if(ye?.friend.id===t.friend.id)return;Se();let n=t.friend.seed>>>0,r=null;for(let e=0;e<4&&!r;e++){let t=cn(v,...Object.values(bt(y,90+n%70,n%360+e*90)));if(t===null){setTimeout(B,4e3);return}t.lat!==void 0&&(r={lat:t.lat,lon:t.lon})}if(!r)return;let i={...t.friend,...r},a=document.createElement(`button`);a.type=`button`,a.className=`dragon-marker own`,a.setAttribute(`aria-label`,`${i.name}, dein Drache. Er ist auf Entdeckungsreise.`);try{a.append(I(i,gM(),{compact:!0,growth:0}))}catch(e){console.warn(e),a.innerHTML=oe(i,hM)}a.addEventListener(`click`,e=>{e.stopPropagation(),Ce(e)});let s=v.stand(a,r,{kind:`dragon`,dragon:i,canvas:a.querySelector(`canvas`)});ye={friend:t.friend,until:t.until,at:r,dragon:i,stood:s},s.set({near:_t(y,r)<=S}),R(`${i.name} ist in der Nähe unterwegs. Findest du deinen Drachen?`,6e3)}async function Ce(e){if(T||!y||!ye)return;let{dragon:t,friend:n}=ye,r=_t(y,t);if(r>S){if(_e(t,e,S*vM))return;R(`${t.name} ist noch ${Math.round(r-S)} m zu weit weg. Geh näher ran!`);return}T=!0;let{joined:i}=await li(t,{scene:gi(v.under(t.lat,t.lon)??[],t.category,Sn),returning:!0,flat:O});T=!1,i&&(await ap(n.id,{found:!0}),Se(),re(),R(bn(`found`,n.name),7e3))}function V(e,t){let n={...e,seed:function(e,t){return b_(`${t}#${e>>>0}`,625341585)}(e.seed,p),species:t.id,name:t.name,category:t.category,subject:t.subject},r=document.createElement(`button`);r.type=`button`,r.className=`dragon-marker`,r.setAttribute(`aria-label`,n.name);try{r.append(I(n,gM(),{compact:!0,growth:0}))}catch(e){console.warn(e),r.innerHTML=oe(n,hM)}r.addEventListener(`click`,e=>{e.stopPropagation(),tt(n,e)});let i={dragon:n,stood:v.stand(r,n,{kind:`dragon`,dragon:n,canvas:r.querySelector(`canvas`)}),element:r};return te.set(n.id,i),function(e){O||window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches||(H.push(e),we||(we=!0,(window.requestIdleCallback??(e=>setTimeout(e,60)))(Te)))}(i),i}let H=[],we=!1;function Te(){let e=H.shift();if(!e){we=!1;return}let{dragon:t,element:n,stood:r}=e,i=()=>(window.requestIdleCallback??(e=>setTimeout(e,60)))(Te);if(!te.has(t.id)||!n.isConnected)return i();let a;try{a=ae(t,gM(),{compact:!0,growth:0})}catch(e){return console.warn(e),i()}let o=()=>{let e;try{e=a.next()}catch(e){return console.warn(e),i()}if(e)return requestAnimationFrame(o);te.has(t.id)&&n.isConnected&&r.animate(a),i()};requestAnimationFrame(o)}function et(){if(!y||!v)return;Date.now()-z>6e4&&B(),ye?.stood.set({near:_t(y,ye.at)<=S});let e=new Set,t=Date.now(),n=u_(y,pM,t);for(let e of M)for(let r of y_(e,t)){let e=_t(y,r);e<=pM&&n.push({...r,distance:e})}for(let t of n){if(h(t.id))continue;let n=te.get(t.id);if(!n){let e=ve(t);if(!e)continue;n=V({...t,lat:e.lat,lon:e.lon},e.species)}e.add(t.id),n.stood.set({near:_t(y,n.dragon)<=S})}for(let[t,n]of te)e.has(t)||(n.stood.remove(),te.delete(t))}async function tt(e,t){if(T||!y)return;let n=_t(y,e);if(n>S){if(_e(e,t,S*vM))return;R(`${e.name} ist noch ${Math.round(n-S)} m zu weit weg. Geh näher ran!`);return}T=!0;let r=gi(v.under(e.lat,e.lon)??[],e.category,Sn),{joined:i}=await li(e,{first:o.length===0,scene:r,flat:O});if(T=!1,!i)return;let a={id:`${e.seed}-${Date.now()}`,species:e.species,name:e.name,category:e.category,subject:e.subject,seed:e.seed,since:Date.now()};_.add(m(e.id)),[o]=await Promise.all([b(`friends`,[],e=>[...e,a]),b(`met`,[],t=>[...t.filter(e=>S_(e.id)&&e.until>Date.now()),{id:m(e.id),until:e.until}])]),w(`dragon`),pe(),N(`friend:new`,a),re(),et(),R(o.length===1?`${e.name} wohnt jetzt bei dir. Tippe auf „1 Drache“!`:`${e.name} kommt mit dir mit!`,o.length===1?7e3:void 0)}let nt=null,rt=Date.now();function it(){let e=(Date.now()-rt)/1e3;if(e<5||C===0)return;rt=Date.now(),(C=n1(C,0,e))<.2&&(C=0);let t=t1(C);t!==S&&(S=t,v?.reach(S),et())}async function at(e){let n=Date.now(),r=nt;if(e.accuracy>40)return;if(!function(e,t,n){return!e||_t(e,t)>=Math.max(4,(Number(n)||0)/2)}(r,e,e.accuracy))return it();if(nt={lat:e.lat,lon:e.lon,time:n},!r)return;let i=t?_t(r,e)/1.4:(n-r.time)/1e3;C=n1(C,_t(r,e),i),rt=n,S=t1(C);let a=0;if(await b(`walk`,0,t=>{let n=o1(t,r,e,i);return a=n.stretches,n.walked}),!a)return;let o=0,s=await b(`food`,3,e=>(o=e,l(e,a)));ue(s),N(`walk:stretch`,{meters:a*300}),R(s>o?`Du bist 300 m gelaufen. Eine Beere für dich!`:`Du bist 300 m gelaufen. Toll! Dein Korb ist schon voll.`)}function ot(e){at(e),y={lat:e.lat,lon:e.lon},v||st(),v.reach(S),v.center(y),j&&(M=j.refresh(y)),et()}function st(){a.hidden=!0;let e={at:y,metres:S,on:{ready:ct,settled(){y&&j&&(M=j.refresh(y)),et()},missing(e){fe=e,pe()},tap:_e}};try{v=fM(n(`.map-gl`),e)}catch(t){console.warn(t),v=s1(n(`.map-gl`),e)}lt();let t=f(n(`.map-screen`));pe(),Eg(),pr(e=>{e===1?t.stop():O=!0,v.ease(e)}),ne=Ee(n(`.map-screen`),{home:()=>de(),garden:()=>ru(),quests:()=>Tg(),cave:()=>ce()});for(let e of Object.keys(ie))ne.keepsake(e);ne.badge(`quests`,`Ziele`),ne.badge(`cave`,`Abenteuer`),L&&ne.show(`cave`),ne.badge(`garden`,`Garten`),re(),x(`back:map`,()=>R(`Noch einmal zurück beendet das Spiel.`)),window.addEventListener(`offline`,()=>R(`Kein Internet: Die Karte wächst erst später weiter.`)),setInterval(()=>{it(),et()},mM),window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches||setInterval(()=>{if(document.hidden||O||k())return;let e=Date.now()/1e3;for(let{dragon:t,stood:n}of te.values())n.move(xt(t,t.seed,e))},120)}async function ct(){et(),j=await E_(v,{viewRadius:pM,standAt:(e,t)=>ln(v,e,t)??(fe?{lat:e,lon:t}:null),reach:()=>S,walkTo:(e,t)=>_e(e,t,S*vM),tag:m,tagBefore:d.before?e=>x_(e,d.before):null,toast:R,onFood:ue}),y&&(M=j.refresh(y)),et()}function lt(){let{pad:e}=v,t=new Map,n=!1;e.addEventListener(`pointerdown`,e=>{t.set(e.pointerId,{x:e.clientX,y:e.clientY}),n=!1}),e.addEventListener(`pointermove`,e=>{let r=t.get(e.pointerId);if(!r||t.size!==1||!y)return;let i=e.clientX-r.x,a=e.clientY-r.y;!n&&Math.hypot(i,a)<8||(n=!0,t.set(e.pointerId,{x:e.clientX,y:e.clientY}),v.turn(i,a))});let r=e=>t.delete(e.pointerId);for(let t of[`pointerup`,`pointercancel`,`pointerleave`])e.addEventListener(t,r)}let ut=t,dt=n(`.map-locate`);function ft(){t=!0,nt=null,dt.hidden=ut!==!1,dt.disabled=!1,pe()}function pt(){ft(),ot(typeof ut==`object`?ut:n_)}function mt({asked:e=!1}={}){let n=!1,r=!1;D();let i=setTimeout(()=>{v||pt()},_M),a=i_(e=>{clearTimeout(i),!n&&t&&(t=!1,nt=null,C=0,dt.hidden=!0,pe(),R(`Jetzt sehe ich, wo du bist. Los geht’s!`)),n=!0,ot(e)},t=>{n||(clearTimeout(i),dt.disabled=!1,(t===`denied`||t===`unsupported`)&&D(),v||pt(),r||(r=!0,R(e&&t===`denied`?bM:yM[t]??yM.unavailable,9e3)))});D=()=>{clearTimeout(i),a()}}dt.addEventListener(`click`,()=>{dt.disabled=!0,mt({asked:!0})}),t?pt():mt()}export{xM as openMap};