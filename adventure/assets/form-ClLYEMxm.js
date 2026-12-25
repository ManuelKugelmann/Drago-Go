/* empty css               *//* empty css                */import{A as e,B as t,C as n,I as r,M as i,N as a,O as o,S as s,V as c,b as l,f as u,i as d,j as f,n as p,r as m,s as h,t as g,v as _,y as v,z as y}from"./three.module-COxjdYdr.js";import{t as b}from"./device-JTqCws0b.js";import{i as x}from"./canvas-BOjeGqND.js";var S=[{file:`long`,name:`lang`},{file:`upright`,name:`aufrecht`},{file:`wyvern`,name:`große Flügel`},{file:`serpent`,name:`Schlange`},{file:`heavy`,name:`schwer`},{file:`runner`,name:`Läufer`}],C=Math.PI*2,w=Math.PI/180,T=.6,E=.2,D=.27,O=.64,k={hindL:0,foreL:.25,hindR:.5,foreR:.75},A=.2,j=.5,M=1.3,N=[[`L`,1],[`R`,-1]],P=e=>e*e*(3-2*e),F=(e,t)=>Math.atan2(t[1]-e[1],t[0]-e[0]);function I(e){let t=(e%1+1)%1;if(t<O)return[.5-t/O,0,Math.max(0,t/O-.75)*1.6];let n=(t-O)/.36;return[P(n)-.5,Math.sin(Math.PI*n),(1-n)*.5]}function ee(e,t,n,r,i){let[a,o,s]=e,c=Math.hypot(o[0]-a[0],o[1]-a[1]),l=Math.hypot(s[0]-o[0],s[1]-o[1]),u=n[0]-t[0],d=n[1]-t[1],f=Math.min(Math.hypot(u,d),(c+l)*.999),p=Math.sign((o[0]-a[0])*(s[1]-a[1])-(o[1]-a[1])*(s[0]-a[0])),m=Math.acos(Math.max(-1,Math.min(1,(c**2+f**2-l**2)/(2*c*f)))),h=Math.atan2(d,u)-p*m,g=F([t[0]+c*Math.cos(h),t[1]+c*Math.sin(h)],n),_=h-F(a,o),v=g-F(o,s);return[_-i,v-_,-r-v]}function L(e,t,n,{look:r=0,nod:i=0}={}){return t===`fly`?ne(e,n,r):R(e,+(t===`walk`),n,r,i)}function R({at:e},t,n,r,i){let a=Math.sin(n*C*.35),o=t*Math.sin(n*C),s=t*Math.sin(n*C*2+1),c=e.fore3L[1]>A,l=t*(.012+.008*Math.cos(n*C*2))-.003*a*(1-t),u=t*.012*Math.sin(n*C*2),d=[e.hip[0],e.hip[1]-l,0],f={hip:[.03*o,0,u],chest:[-.06*o,0,0],neck1:[0,-r*.3,i*.3+.02*a+.03*s],neck2:[0,-r*.3,i*.2],head:[0,-r*.4,i*.5-.03*s-.02*a]};for(let e=1;e<=6;e++)f[`tail${e}`]=[0,(t?.13:.06)*Math.sin(n*C*(t?1:.3)-e*.55),0];for(let[e,t]of N)f[`wing1${e}`]=[(j+.04*a)*t,0,0],c&&Object.assign(f,{[`fore1${e}`]:[0,0,.28*o*t+.03*a],[`fore2${e}`]:[0,0,.1*o*t]});for(let r of Object.keys(k)){if(c&&r.startsWith(`fore`))continue;let i=r.slice(0,4),a=r[4],[o,s,l]=t?I(n-k[r]):[0,0,0],p=[1,2,3].map(t=>e[i+t+a]),m=[p[0][0]-e.hip[0],p[0][1]-e.hip[1]],h=Math.cos(u),g=Math.sin(u),_=t?-.02:r===`hindR`||r===`foreL`?-.05:.02,v=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])+Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]),y=Math.min(E,v*T),b=[p[2][0]+o*y+_,p[2][1]+(s*D+l*.17)*y];ee(p,[d[0]+h*m[0]-g*m[1],d[1]+g*m[0]+h*m[1]],b,l,u).forEach((e,t)=>{f[i+(t+1)+a]=[0,0,e]})}return{hip:d,wide:1,turns:f}}var te=[181,179,177,176,174,170],z={hind:[212,176,172,178],fore:[238,186,176,180]};function ne({at:e,tip:t},n,r){let i=Math.sin(n*C),a=Math.sin(n*C-.9),o=.02+.03*a,s={hip:[0,0,o],neck1:[0,-r*.3,-.38],neck2:[0,-r*.3,-.22],head:[0,-r*.4,.52]},c=(t,n,r,i=0)=>{let a=o;t.forEach((t,o)=>{let c=r[o]*w-F(e[t],n[o]),l=Math.atan2(Math.sin(c),Math.cos(c));s[t]=[o?0:i,0,l-a],a=l})},l=te.map((e,t)=>`tail${t+1}`);c(l,[...l.slice(1).map(t=>e[t]),t],te.map((e,t)=>e+(t*1.6+2)*(t%2?a:i)*.8));for(let[t,n]of N){for(let r of[`hind`,`fore`]){let i=[1,2,3,4].map(e=>r+e+t),[o,s]=e[i[3]];c(i,[...i.slice(1).map(t=>e[t]),[o+.075,s-.008]],z[r].map(e=>e+3*a),-.12*n)}s[`wing1${t}`]=[(1.32-.52*i)*n,.22*n,-.1,`YXZ`],s[`wing2${t}`]=[-.38*a*n,0,-.92,`ZXY`]}return{hip:[e.hip[0],e.hip[1]+.32-.035*Math.cos(n*C+.3),0],wide:M,turns:s}}var re=3.7,ie=.22,B=e=>/^(hind|fore|wing)/.test(e);function V(e){let t=e.filter(({name:e})=>!B(e)).map(({name:e,up:t,at:n})=>({key:e,up:t,at:n})),n=[[`L`,1],[`R`,-1]].flatMap(([t,n])=>e.filter(({name:e})=>B(e)).map(({name:e,up:r,at:[i,a,o]})=>({key:e+t,up:B(r)?r+t:r,at:[i,a,o*n]})));return[...t,...n]}function H(e,t=!1){let n=new e.constructor(e.length*2);n.set(e);for(let r=0;r<e.length;r++)n[e.length+r]=t&&r%3==2?-e[r]:e[r];return n}function U({points:e,triangles:t,bones:n},r){let i=0,a=(e,t)=>{let n=new e(r,i,t);return i+=n.byteLength,n},o=a(Float32Array,e*3),s=a(Float32Array,e*3),c=a(Float32Array,e*2),l=a(Float32Array,e*4),u=a(Float32Array,e),d=a(Uint16Array,e*4),f=a(Uint16Array,t*3),p=Object.fromEntries(V(n).map(({key:e},t)=>[e,t])),m=e=>n.map(({name:t})=>p[B(t)?t+e:t]),h=m(`L`),g=m(`R`),_=new Uint16Array(t*6);for(let n=0;n<t;n++){let[r,i,a]=f.subarray(n*3);_.set([r,i,a],n*3),_.set([r+e,a+e,i+e],(t+n)*3)}return{positions:H(o,!0),normals:H(s,!0),uvs:H(c),weights:H(l),rough:H(u),bones:Uint16Array.from([...d].map(e=>h[e]).concat([...d].map(e=>g[e]))),index:_}}var W=e=>`
#include <common>
#include <skinning_pars_vertex>
attribute float rough; // how much of its skin shows, -1: a painted card, cut out by the alpha of its painting
uniform vec2 size;
uniform float line;
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;
void main() {
    vUv = uv; vAt = position; vRough = rough;
    ${e?`if (rough < 0.) { gl_Position = vec4(2., 2., 2., 1.); return; } // a card has its line painted on`:``}
    vec3 objectNormal = normal, transformed = position;
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>
    vec4 place = modelMatrix * vec4(transformed, 1.);
    vP = place.xyz;
    vN = normalize(mat3(modelMatrix) * objectNormal);
    gl_Position = projectionMatrix * viewMatrix * place;
    ${e?`// so many px out of the body, and behind it
    vec2 away = (projectionMatrix * vec4(normalize(mat3(viewMatrix) * vN), 0.)).xy * size;
    gl_Position.xy += normalize(away + 1e-6) * line * 2. / size * gl_Position.w;
    gl_Position.z += .0006 * gl_Position.w;`:``}
}`,G={vertexShader:W(!1),fragmentShader:`
uniform sampler2D map;
uniform vec3 sun, warm, cool;
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;

uniform vec3 eyeSpot, eyeFace, eyeView;
uniform vec2 gaze;
uniform float shut, eyeSize;
uniform vec3 irisTone;
uniform vec4 eyeLook; // slant: how much higher the outer corner is; fierce: how far the brow comes down at the nose; how far the lid hangs; long lashes: 0 or 1
float soft(float d) { float w = fwidth(d) * .75 + 1e-5; return 1. - smoothstep(-w, w, d); }
// Drawn in a plane of its own that leans a little towards who looks at it: so it stays wide from the front and from the side.
vec4 eyeAt(vec3 skin) {
    float side = vAt.z < 0. ? -1. : 1.;
    vec3 d = vec3(vAt.xy, abs(vAt.z)) - eyeSpot;
    if (dot(d, d) > .016) return vec4(0.);
    vec3 to = normalize(vec3(eyeView.xy, eyeView.z * side)), n = normalize(mix(eyeFace, to, .62 * smoothstep(-.1, .5, dot(eyeFace, to))));
    vec3 across = normalize(cross(vec3(0., 1., 0.), n)), up = cross(n, across);
    vec2 p = vec2(-dot(d, across), dot(d, up)) / eyeSize; // p.x grows towards the ear
    p.y -= eyeLook.x * p.x;
    float round_ = clamp(1. - p.x * p.x * .92, 0., 1.), top = 1.06 * pow(round_, .55) - .03 * p.x - eyeLook.y * .62 * smoothstep(.7, -1., p.x) * step(.001, round_), low = -.98 * pow(round_, .62) + .05 * p.x, lid = mix(top, low + .10 * round_, max(shut, eyeLook.z));
    float open = soft(max(max(p.y - lid, low - p.y), abs(p.x) - 1.02));
    vec2 look = vec2(-gaze.x * side, gaze.y) * vec2(.26, .20) + vec2(-.12, -.02), q = (p - look) / vec2(.68, .86);
    float h = length(q);
    vec3 iris = mix(irisTone, irisTone * vec3(.35, .28, .30), smoothstep(-.75, .55, q.y));
    iris = mix(iris, irisTone * 1.1 + .06, .55 * soft(length((q - vec2(.05, -.62)) / vec2(.62, .30)) - 1.) * (1. - h));
    iris = mix(iris, vec3(.17, .10, .08), smoothstep(.80, .98, h));
    iris = mix(iris, vec3(.07, .05, .06), soft(length(q / vec2(.44, .52)) - 1.));
    vec3 c = mix(vec3(.97, .975, .985), vec3(.72, .76, .85), smoothstep(.15, 1.05, p.y / max(lid, .2) * .9)); // the white, in the shade of the lid
    c = mix(c, iris, soft(h - 1.));
    c = mix(c, vec3(1.), soft(length((p - look - vec2(-.24, .40)) / vec2(.24, .27)) - 1.));
    c = mix(c, vec3(1.), .75 * soft(length((p - look - vec2(.26, -.42)) / vec2(.11, .12)) - 1.));
    float thick = mix(.10, .21, smoothstep(-.9, .7, p.x)) * (1. - .75 * smoothstep(.75, 1.08, p.x)) * mix(.8, 1., eyeLook.w);
    float lash = soft(max(abs(p.y - lid - .04) - thick * (1. - .35 * shut), abs(p.x) - 1. - .10 * smoothstep(0., 1., p.x)));
    float flick = eyeLook.w * soft(length((p - vec2(1.0, mix(.16, -.30, shut))) * mat2(.86, .5, -.5, .86) / vec2(.26, .085)) - 1.);
    float under = soft(max(abs(p.y - low) - .035, abs(p.x) - .86)), fold = soft(max(abs(p.y - top - .40 + .10 * p.x * p.x) - .025, abs(p.x) - .62));
    vec3 ink = vec3(.11, .09, .13);
    c = mix(c, mix(skin * .55, ink, .35), under * (1. - open) * .8);
    c = mix(c, ink, max(lash, flick));
    float whole = max(max(open, under * .8), max(lash, flick));
    c = mix(c, skin * .62, fold * (1. - whole));
    whole = max(whole, fold * .7);
    return vec4(c, whole * step(0., dot(eyeFace, to) + .35));
}
uniform float open;
uniform vec2 headAt;
uniform float lips[5];
uniform vec3 mouthFit; // its snout against the painted one: how much longer, lower, broader the mouth lies
// Between the lips a strip of skin gets wide when the jaw goes down: the inside of the mouth, tongue and small teeth are drawn on it.
vec4 mouthAt() {
    if (open < .02 || vAt.x < headAt.x + .05 || vAt.y < headAt.y - .16 * mouthFit.y || vAt.y > headAt.y) return vec4(0.);
    float a = atan(abs(vAt.z) / mouthFit.z, (vAt.x - headAt.x - .10) / mouthFit.x); // round the snout, 0: in the middle in front
    if (a > 1.35) return vec4(0.);
    float low = (((lips[0] * a + lips[1]) * a + lips[2]) * a + lips[3]) * a + lips[4], t = ((headAt.y - vAt.y) / mouthFit.y - low - .0012) / .0125, ends = smoothstep(1.32, 1.12, a);
    float inside = soft(max(-t, t - 1.) * .0125) * ends, tongue = smoothstep(.62, .70, t + .16 * a * a) * step(a, .95), rim = soft((abs(t - 1.) - .09) * .0125);
    float teeth = max(soft(abs(a - .42) / .085 + t / .36 - 1.), soft(abs(a - .70) / .06 + t / .24 - 1.));
    vec3 c = mix(vec3(.30, .10, .14), vec3(.46, .17, .20), t);
    c = mix(c, mix(vec3(.86, .48, .50), vec3(.93, .60, .60), smoothstep(.8, 1., t) * .6), tongue);
    c = mix(mix(c, vec3(.98, .97, .93), teeth), vec3(.20, .20, .30), rim * .8);
    return vec4(c, max(inside, rim * ends) * smoothstep(.02, .14, open));
}
uniform sampler2D skins;
uniform vec4 skinKind; // which of its four channels
uniform float skinSize, skinDeep;
// Height of the skin, laid on from three sides as the body was modelled, so it bends with the bones.
float skinAt(vec3 n) {
    vec3 w = pow(abs(n), vec3(4.)), p = vAt * skinSize;
    w /= w.x + w.y + w.z;
    return dot(vec3(dot(texture2D(skins, p.zy), skinKind), dot(texture2D(skins, p.xz), skinKind), dot(texture2D(skins, p.xy), skinKind)), w);
}
vec3 bent(vec3 n, float h) {
    vec3 a = dFdx(vP), b = dFdy(vP), one = cross(b, n), two = cross(n, a);
    float d = dot(a, one);
    return normalize(abs(d) * n - sign(d) * (dFdx(h) * one + dFdy(h) * two));
}
void main() {
    vec4 paint = texture2D(map, vUv);
    vec3 c = paint.rgb, n = normalize(vN);
    bool card = vRough < -.5;
    vec4 eye = card ? vec4(0.) : eyeAt(c), mouth = card ? vec4(0.) : mouthAt();
    float there = card ? clamp((paint.a - .5) / max(fwidth(paint.a), 1e-3) + .5, 0., 1.) : 1.;
    if (there < .02) discard;
    if (skinDeep > 0. && !card) {
        float h = skinAt(normalize(cross(dFdx(vAt), dFdy(vAt)))), k = vRough * skinDeep * mix(1., .30, smoothstep(-.06, .06, c.r - c.b)); // weak on the warm belly
        n = bent(n, h * k * .016);
        c = mix(c, c * c * (1.7 - .7 * c), clamp((.5 - h) * 2.2 * k, 0., .75)) * (1. + max(h - .55, 0.) * .22 * k);
    }
    float lit = smoothstep(.34, .58, dot(n, sun) * .5 + .5), low = mix(.88, 1., smoothstep(0., .45, vP.y));
    c = mix(c, mouth.rgb, mouth.a) * mix(cool, warm, lit) * low;
    gl_FragColor = vec4(mix(c, eye.rgb, eye.a), 1.) * there;
}`},K={vertexShader:W(!0),fragmentShader:`
uniform sampler2D map;
varying vec2 vUv;
void main() { vec3 c = texture2D(map, vUv).rgb; gl_FragColor = vec4(mix(c * c * .42, vec3(.06, .06, .13), .5), 1.); }`},q={vertexShader:`varying vec2 at; void main() { at = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`varying vec2 at; void main() { gl_FragColor = vec4(.16, .2, .22, smoothstep(1., .15, length(at)) * .42); }`},J=e=>`/Drago-Go/adventure/art/dragons/form/${e}`,ae=.042,Y={kind:[1,0,0,0],size:3.4,deep:0},oe={size:1,slant:0,fierce:0,lid:0,lash:1,iris:[.86,.6,.33]},se=-.23,ce=.07,le=-.8;async function X(e){let t=await fetch(J(e));if(!t.ok)throw Error(`${e}: ${t.status}`);return t}async function ue(e,t=1/0){let n={premultiplyAlpha:`none`,colorSpaceConversion:`none`},i=await X(e).then(e=>e.blob()),a=await createImageBitmap(i,n);a.width>t&&(a.close(),a=await createImageBitmap(i,{...n,resizeWidth:t,resizeQuality:`high`}));let o=new r(a);return Object.assign(o,{colorSpace:``,anisotropy:4,flipY:!1,needsUpdate:!0}),o.addEventListener(`dispose`,()=>a.close()),o}async function de(e,t){let[n,r,i,a]=await Promise.all([X(`${e}.json`).then(e=>e.json()),X(`${e}.bin`).then(e=>e.arrayBuffer()),ue(`${e}.webp`,t),ue(`skins.png`)]);a.wrapS=a.wrapT=o;let s=U(n,r),c=new d;for(let[e,t,n]of[[`position`,s.positions,3],[`normal`,s.normals,3],[`uv`,s.uvs,2],[`skinIndex`,s.bones,4],[`skinWeight`,s.weights,4],[`rough`,s.rough,1]])c.setAttribute(e,new m(t,n));return c.setIndex(new m(s.index,1)),{rig:n,geometry:c,map:i,skins:a,dispose(){for(let e of[c,i,a])e.dispose()}}}function et({rig:e,geometry:r,map:o,skins:s}){let d=V(e.bones),m=Object.fromEntries(d.map(({key:e})=>[e,new p])),g=new u,_=new u,b={at:Object.fromEntries(d.map(({key:e,at:t})=>[e,t])),tip:e.sockets.tailTip.at},{eyeL:x}=e.sockets,{kind:S,size:C,deep:w}=e.skin??Y,T=e.eye??oe;for(let{key:e,up:t,at:n}of d)m[e].position.set(...n.map((e,n)=>e-(t?b.at[t][n]:0))),(t?m[t]:g).add(m[e]);let E={map:{value:o},size:{value:new y(1,1)},line:{value:1},sun:{value:new t},warm:{value:new h(1.06,1.045,1.01)},cool:{value:new h(.8,.85,.95)},eyeSpot:{value:new t(...x.at)},eyeFace:{value:new t(...x.to).normalize()},eyeView:{value:new t(1,0,0)},eyeSize:{value:ae*T.size},eyeLook:{value:new c(T.slant,T.fierce,T.lid,T.lash)},irisTone:{value:new t(...T.iris)},gaze:{value:new y},shut:{value:0},open:{value:0},headAt:{value:new y(...e.head)},lips:{value:e.lips},mouthFit:{value:new t(...e.face??[1,1,1])},skins:{value:s},skinKind:{value:new c(...S)},skinSize:{value:C},skinDeep:{value:w}},D=[new f({...K,uniforms:E,side:1}),new f({...G,uniforms:E,side:2,alphaToCoverage:!0}),new f({...q,transparent:!0,depthWrite:!1})];g.updateMatrixWorld(!0);let O=new i(d.map(({key:e})=>m[e]));m.head.scale.setScalar(e.big),_.add(g,...D.slice(0,2).map(e=>{let t=new a(r,e);return t.frustumCulled=!1,t.bind(O,new v),t}));let k=new l(new n(1,1),D[2]),A=b.tip[0]<le;k.rotation.x=-Math.PI/2,k.position.set(A?-.12:-.08,.003,0),k.scale.set(A?1.35:.95,A?.62:.5,1),_.add(k);let j=d.findIndex(({key:e})=>e===`head`),M=new v;return{group:_,pose({action:e=`stand`,time:t=0,look:n=0,nod:r=0,talk:i=0,shut:a=0}){let{hip:o,wide:s,turns:c}=L(b,e,t,{look:n,nod:r});for(let{key:e}of d){let[t,n,r,i=`XYZ`]=c[e]??[0,0,0];m[e].rotation.set(t,n,r,i)}m.hip.position.set(...o),m.wing1L.scale.setScalar(s),m.wing1R.scale.setScalar(s),m.jaw.rotation.z=se*i,m.head.rotation.z+=ce*i,E.open.value=i,E.shut.value=a},light({width:e,height:t,line:n,view:r}){_.updateMatrixWorld(!0),E.size.value.set(e,t),E.line.value=n,E.sun.value.set(-.35,.85,0).addScaledVector(r,.4).normalize(),M.multiplyMatrices(m.head.matrixWorld,O.boneInverses[j]).invert(),E.eyeView.value.copy(r).transformDirection(M)},skin(e){E.skinDeep.value=e?w:0},dispose(){for(let e of D)e.dispose();k.geometry.dispose(),O.dispose()}}}var tt=1.5;function nt(e,t){if(!e.length)return null;let n=e=>[...e].sort((e,t)=>e-t),r=(e,t)=>e[Math.min(e.length-1,Math.floor(e.length*t))],i=r(n(e),.5),a=n(t);return{rate:1e3/(e.reduce((e,t)=>e+t,0)/e.length),late:e.filter(e=>e>i*tt).length/e.length,work:r(a,.5),most:r(a,.95)}}var Z=(e,t=0)=>e.toFixed(t).replace(`.`,`,`),rt=(e,{rate:t,late:n,work:r,most:i})=>`${e}: ${Z(t)} Bilder/s, ${Z(n*100)} % zu spät${r===void 0?``:`, ${Z(r,1)} bis ${Z(i,1)} ms`}`,Q=`all`,it=[[`alle`,Q],...S.map(({file:e,name:t})=>[t,e]),[`wie bisher`,null]],at=[[`2048`,2048],[`1024`,1024]],ot=[[`steht`,`stand`],[`geht`,`walk`],[`fliegt`,`fly`]],st=[1,4,8],ct={species:`frostling`,category:`ice`,seed:1},lt=[`front`,`right`,`backRight`,`back`,`backLeft`,`left`],ut=2,dt=1.1,en=1.75,tn=1.95,nn=.25,rn=7,an={fly:.75},on=.5,sn={stand:1,walk:.9,fly:.9},cn=.011,ln=.4,un=-.05,dn=1.1,er=200,tr=700,nr=4e3,$=(e,t,n=``)=>Object.assign(document.createElement(e),{className:t,textContent:n}),rr=e=>new Promise(t=>setTimeout(t,e));function ir(){let n=$(`div`,`lineup form-page`),r=$(`header`,``),i=$(`div`,`form-stage`),a=$(`canvas`,``),o=$(`div`,`form-today`),c=$(`p`,`form-note`,`Lädt …`);n.setAttribute(`role`,`dialog`),n.setAttribute(`aria-modal`,`true`),n.setAttribute(`aria-label`,`Drache in 3D`),i.append(a,o);let l={body:Q,action:`stand`,many:1,most:1024,skin:!0,talk:!1},u=[],d=-.9,f=.2,p=null,m=null,h=[],v=[],y=null,C=!0,w=0,T=0,E=0,D=[],O=[],k=``,A=new g({canvas:a,antialias:!0,alpha:!0,powerPreference:`low-power`});A.outputColorSpace=_;let j=new e,M=new s(20,1,.1,60),N=new t,P=1,F=1,I=1;function ee(){let e=Math.min(h.length||1,l.body===Q?P>F?3:2:P>F?4:2),t=Math.ceil((h.length||1)/e),n=Math.max(f,t>1||e>1?.45:un),r=l.body===Q?tn:en,i=e*r+.25,a=1.5+(t-1)*r*Math.sin(n),o=Math.max(a,i*F/P),s=rn+t*r;h.forEach((n,i)=>n.group.position.set((i%e-(e-1)/2)*r,0,((t-1)/2-Math.floor(i/e))*r)),N.set(0,Math.sin(n),Math.cos(n)),M.fov=2*Math.atan(o/2/s)*180/Math.PI,M.aspect=P/F,M.position.copy(N).multiplyScalar(s),M.position.y+=an[l.action]??on,M.lookAt(0,an[l.action]??on,0),M.updateProjectionMatrix()}function L(){[P,F]=[Math.max(1,i.clientWidth),Math.max(1,i.clientHeight)],I=Math.min(ut,window.devicePixelRatio||1),A.setPixelRatio(I),A.setSize(P,F,!1)}let R=new ResizeObserver(L);R.observe(i);function te(){let e=Math.atan2(Math.sin(d),Math.cos(d)),t=Math.abs(e)<2?Math.max(-.9,Math.min(.9,e)):0;ee(),h.forEach((e,n)=>{let r=E*sn[l.action]+n*.37;e.group.rotation.y=d-Math.PI/2,e.group.translateX(nn),e.pose({action:l.action,time:r,look:t,talk:l.talk?Math.max(0,Math.sin(E*11+n))*.8:0,shut:function(e){let t=e%re;return t<ie?Math.sin(t/ie*Math.PI):0}(E+n)}),e.light({width:P*I,height:F*I,line:dt*I,view:N})}),A.render(j,M)}function z(e){if(!C)return;w=requestAnimationFrame(z);let t=e-T;if(T=e,!(document.hidden||t>1e3)){if(p||(d+=ln*t/1e3),E+=t/1e3,D.push(t),y){let e=lt[(Math.round(d/Math.PI*3)%6+6)%6];e!==m&&y.set({facing:m=e})}else if(h.length){let e=performance.now();te(),O.push(performance.now()-e)}D.length>800&&(D=D.slice(-200),O=O.slice(-200))}}let ne=e=>nt(D.slice(-e),O.slice(-e));function B(){for(let e of h.splice(0))j.remove(e.group),e.dispose();y?.destroy(),y=m=null,o.replaceChildren()}function V(){for(let e of h)e.skin(l.skin);y?.action(l.talk?`talk`:l.action===`walk`?`walk`:`stand`)}async function H(){let e=l.body,{most:t}=l;B(),a.hidden=!e;let n=e===Q?S.map(({file:e})=>e):e?[e]:[];if(v.key!==`${n} ${t}`){let r=await Promise.all(n.map(e=>de(e,t)));if(!C||l.body!==e||l.most!==t){for(let e of r)e.dispose();return}for(let e of v)e.dispose();v=Object.assign(r,{key:`${n} ${t}`})}if(B(),e){h=e===Q?v.map(et):Array.from({length:l.many},()=>et(v[0]));for(let e of h)j.add(e.group)}else y=x(o,ct,{growth:.5,ground:!0});V(),D=[],O=[]}function U(e,t,n){let r=$(`button`,`secondary`);return r.type=`button`,r.addEventListener(`click`,()=>{l[n]=t[(t.findIndex(([,e])=>e===l[n])+1)%t.length][1],k=``,W(),[`body`,`many`,`most`].includes(n)?H().catch(G):V()}),u.push(()=>{r.textContent=`${e}: ${t.find(([,e])=>e===l[n])[0]}`}),r}let W=()=>u.forEach(e=>e()),G=e=>{c.textContent=`Das ging nicht: ${e.message}`},K=$(`button`,`secondary`,`Messen`),q=$(`button`,`secondary`,`Kopieren`),J=$(`button`,`lineup-close secondary`,`Zurück`);for(let e of[K,q,J])e.type=`button`;K.addEventListener(`click`,async()=>{K.disabled=!0;let e={...l},t=[];try{for(let e of l.body&&l.body!==Q?st:[l.many]){if(l.many=e,W(),await H(),await rr(tr),D=[],O=[],await rr(nr),!C)return;let n=nt(D,O);n&&t.push(rt(h.length>1?`${h.length} Drachen`:`1 Drache`,n))}k=t.join(`
`),l.many=e.many,W(),await H()}catch(e){G(e)}finally{K.disabled=!1}}),q.addEventListener(`click`,async()=>{let e=it.find(([,e])=>e===l.body)[0];try{await navigator.clipboard.writeText([`Drago-Go 0.1.0 (2026-12-25 01:27 · b6350fb), Drache in 3D, ${e}`,...b(),c.textContent].join(`
`)),q.textContent=`Kopiert`}catch{q.textContent=`Bitte markieren`}}),J.addEventListener(`click`,()=>{C=!1,cancelAnimationFrame(w),clearInterval(ae),R.disconnect(),B();for(let e of v)e.dispose();A.dispose(),A.forceContextLoss(),n.remove()});let ae=setInterval(()=>{let e=ne(er);e&&!K.disabled?c.textContent=k||rt(`Gerade`,e):K.disabled&&(c.textContent=`Misst, bitte nicht berühren …`)},500);i.addEventListener(`pointerdown`,({pointerId:e,clientX:t,clientY:n})=>{p||(p={pointerId:e,x:t,y:n},i.setPointerCapture(e))}),i.addEventListener(`pointermove`,({pointerId:e,clientX:t,clientY:n})=>{p?.pointerId===e&&(d+=(t-p.x)*cn,f=Math.min(dn,Math.max(un,f+(n-p.y)*cn)),Object.assign(p,{x:t,y:n}))});for(let e of[`pointerup`,`pointercancel`])i.addEventListener(e,({pointerId:e})=>{p?.pointerId===e&&(p=null)});r.append(K,q,J);let Y=$(`div`,`form-keys`);Y.append(U(`Körper`,it,`body`),U(`Er`,ot,`action`),U(`Haut`,[[`glatt`,!1],[`eigene`,!0]],`skin`),U(`Bild`,at,`most`),U(`Mund`,[[`zu`,!1],[`spricht`,!0]],`talk`),U(`Wie viele`,st.map(e=>[String(e),e]),`many`)),n.append(r,i,c,Y),document.body.append(n),W(),L(),H().catch(G),w=requestAnimationFrame(e=>{T=e,z(e)})}export{ir as openForm};