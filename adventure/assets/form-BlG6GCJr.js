/* empty css               *//* empty css                */import{A as e,B as t,C as n,I as r,M as i,N as a,O as o,S as s,V as c,b as l,f as u,i as d,j as f,n as p,r as m,s as h,t as g,v as _,y as v,z as y}from"./three.module-COxjdYdr.js";import{t as b}from"./device-JTqCws0b.js";import{i as x}from"./canvas-BrE1NkBY.js";var S=Math.PI*2,C=Math.PI/180,w=.2,T=.055,E=.64,D={hindL:0,foreL:.25,hindR:.5,foreR:.75},O=.15,k=1.3,A=[[`L`,1],[`R`,-1]],j=e=>e*e*(3-2*e),M=(e,t)=>Math.atan2(t[1]-e[1],t[0]-e[0]);function N(e){let t=(e%1+1)%1;if(t<E)return[.5-t/E,0,Math.max(0,t/E-.75)*1.6];let n=(t-E)/.36;return[j(n)-.5,Math.sin(Math.PI*n),(1-n)*.5]}function P(e,t,n,r,i){let[a,o,s]=e,c=Math.hypot(o[0]-a[0],o[1]-a[1]),l=Math.hypot(s[0]-o[0],s[1]-o[1]),u=n[0]-t[0],d=n[1]-t[1],f=Math.min(Math.hypot(u,d),(c+l)*.999),p=Math.sign((o[0]-a[0])*(s[1]-a[1])-(o[1]-a[1])*(s[0]-a[0])),m=Math.acos(Math.max(-1,Math.min(1,(c**2+f**2-l**2)/(2*c*f)))),h=Math.atan2(d,u)-p*m,g=M([t[0]+c*Math.cos(h),t[1]+c*Math.sin(h)],n),_=h-M(a,o),v=g-M(o,s);return[_-i,v-_,-r-v]}function F(e,t,n,{look:r=0,nod:i=0}={}){return t===`fly`?te(e,n,r):ee(e,+(t===`walk`),n,r,i)}function ee({at:e},t,n,r,i){let a=Math.sin(n*S*.35),o=t*Math.sin(n*S),s=t*Math.sin(n*S*2+1),c=e.fore3L[1]>O,l=t*(.012+.008*Math.cos(n*S*2))-.003*a*(1-t),u=t*.012*Math.sin(n*S*2),d=[e.hip[0],e.hip[1]-l,0],f={hip:[.03*o,0,u],chest:[-.06*o,0,0],neck1:[0,-r*.3,i*.3+.02*a+.03*s],neck2:[0,-r*.3,i*.2],head:[0,-r*.4,i*.5-.03*s-.02*a]};for(let e=1;e<=6;e++)f[`tail${e}`]=[0,(t?.13:.06)*Math.sin(n*S*(t?1:.3)-e*.55),0];for(let[e,t]of A)f[`wing1${e}`]=[.04*a*t,0,0],c&&Object.assign(f,{[`fore1${e}`]:[0,0,.28*o*t+.03*a],[`fore2${e}`]:[0,0,.1*o*t]});for(let r of Object.keys(D)){if(c&&r.startsWith(`fore`))continue;let i=r.slice(0,4),a=r[4],[o,s,l]=t?N(n-D[r]):[0,0,0],p=[1,2,3].map(t=>e[i+t+a]),m=[p[0][0]-e.hip[0],p[0][1]-e.hip[1]],h=Math.cos(u),g=Math.sin(u),_=t?-.02:r===`hindR`||r===`foreL`?-.05:.02,v=[p[2][0]+o*w+_,p[2][1]+s*T+l*.035];P(p,[d[0]+h*m[0]-g*m[1],d[1]+g*m[0]+h*m[1]],v,l,u).forEach((e,t)=>{f[i+(t+1)+a]=[0,0,e]})}return{hip:d,wide:1,turns:f}}var I=[181,179,177,176,174,170],L={hind:[212,176,172,178],fore:[238,186,176,180]};function te({at:e,tip:t},n,r){let i=Math.sin(n*S),a=Math.sin(n*S-.9),o=.02+.03*a,s={hip:[0,0,o],neck1:[0,-r*.3,-.38],neck2:[0,-r*.3,-.22],head:[0,-r*.4,.52]},c=(t,n,r,i=0)=>{let a=o;t.forEach((t,o)=>{let c=r[o]*C-M(e[t],n[o]),l=Math.atan2(Math.sin(c),Math.cos(c));s[t]=[o?0:i,0,l-a],a=l})},l=I.map((e,t)=>`tail${t+1}`);c(l,[...l.slice(1).map(t=>e[t]),t],I.map((e,t)=>e+(t*1.6+2)*(t%2?a:i)*.8));for(let[t,n]of A){for(let r of[`hind`,`fore`]){let i=[1,2,3,4].map(e=>r+e+t),[o,s]=e[i[3]];c(i,[...i.slice(1).map(t=>e[t]),[o+.075,s-.008]],L[r].map(e=>e+3*a),-.12*n)}s[`wing1${t}`]=[(1.32-.52*i)*n,.22*n,-.1,`YXZ`],s[`wing2${t}`]=[-.38*a*n,0,-.92,`ZXY`]}return{hip:[e.hip[0],e.hip[1]+.32-.035*Math.cos(n*S+.3),0],wide:k,turns:s}}var ne=3.7,re=.22,R=e=>/^(hind|fore|wing)/.test(e);function z(e){let t=e.filter(({name:e})=>!R(e)).map(({name:e,up:t,at:n})=>({key:e,up:t,at:n})),n=[[`L`,1],[`R`,-1]].flatMap(([t,n])=>e.filter(({name:e})=>R(e)).map(({name:e,up:r,at:[i,a,o]})=>({key:e+t,up:R(r)?r+t:r,at:[i,a,o*n]})));return[...t,...n]}function B(e,t=!1){let n=new e.constructor(e.length*2);n.set(e);for(let r=0;r<e.length;r++)n[e.length+r]=t&&r%3==2?-e[r]:e[r];return n}function V({points:e,triangles:t,bones:n},r){let i=0,a=(e,t)=>{let n=new e(r,i,t);return i+=n.byteLength,n},o=a(Float32Array,e*3),s=a(Float32Array,e*3),c=a(Float32Array,e*2),l=a(Float32Array,e*4),u=a(Float32Array,e),d=a(Uint16Array,e*4),f=a(Uint16Array,t*3),p=Object.fromEntries(z(n).map(({key:e},t)=>[e,t])),m=e=>n.map(({name:t})=>p[R(t)?t+e:t]),h=m(`L`),g=m(`R`),_=new Uint16Array(t*6);for(let n=0;n<t;n++){let[r,i,a]=f.subarray(n*3);_.set([r,i,a],n*3),_.set([r+e,a+e,i+e],(t+n)*3)}return{positions:B(o,!0),normals:B(s,!0),uvs:B(c),weights:B(l),rough:B(u),bones:Uint16Array.from([...d].map(e=>h[e]).concat([...d].map(e=>g[e]))),index:_}}var H=e=>`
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
}`,U={vertexShader:H(!1),fragmentShader:`
uniform sampler2D map;
uniform vec3 sun, warm, cool;
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;

uniform vec3 eyeSpot, eyeFace, eyeView;
uniform vec2 gaze;
uniform float shut, eyeSize;
float soft(float d) { float w = fwidth(d) * .75 + 1e-5; return 1. - smoothstep(-w, w, d); }
// Drawn in a plane of its own that leans a little towards who looks at it: so it stays wide from the front and from the side.
vec4 eyeAt(vec3 skin) {
    float side = vAt.z < 0. ? -1. : 1.;
    vec3 d = vec3(vAt.xy, abs(vAt.z)) - eyeSpot;
    if (dot(d, d) > .016) return vec4(0.);
    vec3 to = normalize(vec3(eyeView.xy, eyeView.z * side)), n = normalize(mix(eyeFace, to, .62 * smoothstep(-.1, .5, dot(eyeFace, to))));
    vec3 across = normalize(cross(vec3(0., 1., 0.), n)), up = cross(n, across);
    vec2 p = vec2(-dot(d, across), dot(d, up)) / eyeSize; // p.x grows towards the ear
    float round_ = clamp(1. - p.x * p.x * .92, 0., 1.), top = 1.06 * pow(round_, .55) - .03 * p.x, low = -.98 * pow(round_, .62) + .05 * p.x, lid = mix(top, low + .10 * round_, shut);
    float open = soft(max(max(p.y - lid, low - p.y), abs(p.x) - 1.02));
    vec2 look = vec2(-gaze.x * side, gaze.y) * vec2(.26, .20) + vec2(-.12, -.02), q = (p - look) / vec2(.68, .86);
    float h = length(q);
    vec3 iris = mix(vec3(.86, .60, .33), vec3(.30, .17, .10), smoothstep(-.75, .55, q.y));
    iris = mix(iris, vec3(.95, .74, .46), .55 * soft(length((q - vec2(.05, -.62)) / vec2(.62, .30)) - 1.) * (1. - h));
    iris = mix(iris, vec3(.17, .10, .08), smoothstep(.80, .98, h));
    iris = mix(iris, vec3(.07, .05, .06), soft(length(q / vec2(.44, .52)) - 1.));
    vec3 c = mix(vec3(.97, .975, .985), vec3(.72, .76, .85), smoothstep(.15, 1.05, p.y / max(lid, .2) * .9)); // the white, in the shade of the lid
    c = mix(c, iris, soft(h - 1.));
    c = mix(c, vec3(1.), soft(length((p - look - vec2(-.24, .40)) / vec2(.24, .27)) - 1.));
    c = mix(c, vec3(1.), .75 * soft(length((p - look - vec2(.26, -.42)) / vec2(.11, .12)) - 1.));
    float thick = mix(.10, .21, smoothstep(-.9, .7, p.x)) * (1. - .75 * smoothstep(.75, 1.08, p.x));
    float lash = soft(max(abs(p.y - lid - .04) - thick * (1. - .35 * shut), abs(p.x) - 1. - .10 * smoothstep(0., 1., p.x)));
    float flick = soft(length((p - vec2(1.0, mix(.16, -.30, shut))) * mat2(.86, .5, -.5, .86) / vec2(.26, .085)) - 1.);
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
// Between the lips a strip of skin gets wide when the jaw goes down: the inside of the mouth, tongue and small teeth are drawn on it.
vec4 mouthAt() {
    if (open < .02 || vAt.x < headAt.x + .05 || vAt.y < headAt.y - .16 || vAt.y > headAt.y) return vec4(0.);
    float a = atan(abs(vAt.z), vAt.x - headAt.x - .10); // round the snout, 0: in the middle in front
    if (a > 1.35) return vec4(0.);
    float low = (((lips[0] * a + lips[1]) * a + lips[2]) * a + lips[3]) * a + lips[4], t = (headAt.y - low - vAt.y - .0012) / .0125, ends = smoothstep(1.32, 1.12, a);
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
}`},W={vertexShader:H(!0),fragmentShader:`
uniform sampler2D map;
varying vec2 vUv;
void main() { vec3 c = texture2D(map, vUv).rgb; gl_FragColor = vec4(mix(c * c * .42, vec3(.06, .06, .13), .5), 1.); }`},G={vertexShader:`varying vec2 at; void main() { at = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`varying vec2 at; void main() { gl_FragColor = vec4(.16, .2, .22, smoothstep(1., .15, length(at)) * .42); }`},K=e=>`/Drago-Go/adventure/art/dragons/form/${e}`,q=.042,J={kind:[1,0,0,0],size:3.4},ie=-.23,Y=.07,ae=-.8;async function X(e){let t=await fetch(K(e));if(!t.ok)throw Error(`${e}: ${t.status}`);return t}async function oe(e,t=1/0){let n={premultiplyAlpha:`none`,colorSpaceConversion:`none`},i=await X(e).then(e=>e.blob()),a=await createImageBitmap(i,n);a.width>t&&(a.close(),a=await createImageBitmap(i,{...n,resizeWidth:t,resizeQuality:`high`}));let o=new r(a);return Object.assign(o,{colorSpace:``,anisotropy:4,flipY:!1,needsUpdate:!0}),o.addEventListener(`dispose`,()=>a.close()),o}async function se(e,t){let[n,r,i,a]=await Promise.all([X(`${e}.json`).then(e=>e.json()),X(`${e}.bin`).then(e=>e.arrayBuffer()),oe(`${e}.webp`,t),oe(`skins.png`)]);a.wrapS=a.wrapT=o;let s=V(n,r),c=new d;for(let[e,t,n]of[[`position`,s.positions,3],[`normal`,s.normals,3],[`uv`,s.uvs,2],[`skinIndex`,s.bones,4],[`skinWeight`,s.weights,4],[`rough`,s.rough,1]])c.setAttribute(e,new m(t,n));return c.setIndex(new m(s.index,1)),{rig:n,geometry:c,map:i,skins:a,dispose(){for(let e of[c,i,a])e.dispose()}}}function ce({rig:e,geometry:r,map:o,skins:s}){let d=z(e.bones),m=Object.fromEntries(d.map(({key:e})=>[e,new p])),g=new u,_=new u,b={at:Object.fromEntries(d.map(({key:e,at:t})=>[e,t])),tip:e.sockets.tailTip.at},{eyeL:x}=e.sockets;for(let{key:e,up:t,at:n}of d)m[e].position.set(...n.map((e,n)=>e-(t?b.at[t][n]:0))),(t?m[t]:g).add(m[e]);let S={map:{value:o},size:{value:new y(1,1)},line:{value:1},sun:{value:new t},warm:{value:new h(1.06,1.045,1.01)},cool:{value:new h(.8,.85,.95)},eyeSpot:{value:new t(...x.at)},eyeFace:{value:new t(...x.to).normalize()},eyeView:{value:new t(1,0,0)},eyeSize:{value:q},gaze:{value:new y},shut:{value:0},open:{value:0},headAt:{value:new y(...e.head)},lips:{value:e.lips},skins:{value:s},skinKind:{value:new c(...J.kind)},skinSize:{value:J.size},skinDeep:{value:1}},C=[new f({...W,uniforms:S,side:1}),new f({...U,uniforms:S,side:2,alphaToCoverage:!0}),new f({...G,transparent:!0,depthWrite:!1})];g.updateMatrixWorld(!0);let w=new i(d.map(({key:e})=>m[e]));m.head.scale.setScalar(e.big),_.add(g,...C.slice(0,2).map(e=>{let t=new a(r,e);return t.frustumCulled=!1,t.bind(w,new v),t}));let T=new l(new n(1,1),C[2]),E=b.tip[0]<ae;T.rotation.x=-Math.PI/2,T.position.set(E?-.12:-.08,.003,0),T.scale.set(E?1.35:.95,E?.62:.5,1),_.add(T);let D=d.findIndex(({key:e})=>e===`head`),O=new v;return{group:_,pose({action:e=`stand`,time:t=0,look:n=0,nod:r=0,talk:i=0,shut:a=0}){let{hip:o,wide:s,turns:c}=F(b,e,t,{look:n,nod:r});for(let{key:e}of d){let[t,n,r,i=`XYZ`]=c[e]??[0,0,0];m[e].rotation.set(t,n,r,i)}m.hip.position.set(...o),m.wing1L.scale.setScalar(s),m.wing1R.scale.setScalar(s),m.jaw.rotation.z=ie*i,m.head.rotation.z+=Y*i,S.open.value=i,S.shut.value=a},light({width:e,height:t,line:n,view:r}){_.updateMatrixWorld(!0),S.size.value.set(e,t),S.line.value=n,S.sun.value.set(-.35,.85,0).addScaledVector(r,.4).normalize(),O.multiplyMatrices(m.head.matrixWorld,w.boneInverses[D]).invert(),S.eyeView.value.copy(r).transformDirection(O)},skin(e){S.skinDeep.value=+!!e},dispose(){for(let e of C)e.dispose();T.geometry.dispose(),w.dispose()}}}var le=1.5;function ue(e,t){if(!e.length)return null;let n=e=>[...e].sort((e,t)=>e-t),r=(e,t)=>e[Math.min(e.length-1,Math.floor(e.length*t))],i=r(n(e),.5),a=n(t);return{rate:1e3/(e.reduce((e,t)=>e+t,0)/e.length),late:e.filter(e=>e>i*le).length/e.length,work:r(a,.5),most:r(a,.95)}}var Z=(e,t=0)=>e.toFixed(t).replace(`.`,`,`),de=(e,{rate:t,late:n,work:r,most:i})=>`${e}: ${Z(t)} Bilder/s, ${Z(n*100)} % zu spät${r===void 0?``:`, ${Z(r,1)} bis ${Z(i,1)} ms`}`,et=[[`lang`,`frostling-long`],[`aufrecht`,`frostling-upright`],[`wie bisher`,null]],tt=[[`2048`,2048],[`1024`,1024]],nt=[[`steht`,`stand`],[`geht`,`walk`],[`fliegt`,`fly`]],rt=[1,4,8],it={species:`frostling`,category:`ice`,seed:1},at=[`front`,`right`,`backRight`,`back`,`backLeft`,`left`],ot=2,st=1.1,Q=1.75,ct=.25,lt=7,ut={fly:.75},dt=.5,en={stand:1,walk:.9,fly:.9},tn=.011,nn=.4,rn=-.05,an=1.1,on=200,sn=700,cn=4e3,$=(e,t,n=``)=>Object.assign(document.createElement(e),{className:t,textContent:n}),ln=e=>new Promise(t=>setTimeout(t,e));function un(){let n=$(`div`,`lineup form-page`),r=$(`header`,``),i=$(`div`,`form-stage`),a=$(`canvas`,``),o=$(`div`,`form-today`),c=$(`p`,`form-note`,`Lädt …`);n.setAttribute(`role`,`dialog`),n.setAttribute(`aria-modal`,`true`),n.setAttribute(`aria-label`,`Drache in 3D`),i.append(a,o);let l={body:et[0][1],action:`walk`,many:1,most:2048,skin:!1,talk:!1},u=[],d=.8,f=.2,p=null,m=null,h=[],v=null,y=null,S=!0,C=0,w=0,T=0,E=[],D=[],O=``,k=new g({canvas:a,antialias:!0,alpha:!0,powerPreference:`low-power`});k.outputColorSpace=_;let A=new e,j=new s(20,1,.1,60),M=new t,N=1,P=1,F=1;function ee(){let e=Math.min(l.many,N>P?4:2),t=Math.ceil(l.many/e),n=Math.max(f,l.many>1?.45:rn),r=e*Q+.25,i=1.5+(t-1)*Q*Math.sin(n),a=Math.max(i,r*P/N),o=lt+t*Q;h.forEach((n,r)=>n.group.position.set((r%e-(e-1)/2)*Q,0,((t-1)/2-Math.floor(r/e))*Q)),M.set(0,Math.sin(n),Math.cos(n)),j.fov=2*Math.atan(a/2/o)*180/Math.PI,j.aspect=N/P,j.position.copy(M).multiplyScalar(o),j.position.y+=ut[l.action]??dt,j.lookAt(0,ut[l.action]??dt,0),j.updateProjectionMatrix()}function I(){[N,P]=[Math.max(1,i.clientWidth),Math.max(1,i.clientHeight)],F=Math.min(ot,window.devicePixelRatio||1),k.setPixelRatio(F),k.setSize(N,P,!1)}let L=new ResizeObserver(I);L.observe(i);function te(){let e=Math.atan2(Math.sin(d),Math.cos(d)),t=Math.abs(e)<2?Math.max(-.9,Math.min(.9,e)):0;ee(),h.forEach((e,n)=>{let r=T*en[l.action]+n*.37;e.group.rotation.y=d-Math.PI/2,e.group.translateX(ct),e.pose({action:l.action,time:r,look:t,talk:l.talk?Math.max(0,Math.sin(T*11+n))*.8:0,shut:function(e){let t=e%ne;return t<re?Math.sin(t/re*Math.PI):0}(T+n)}),e.light({width:N*F,height:P*F,line:st*F,view:M})}),k.render(A,j)}function R(e){if(!S)return;C=requestAnimationFrame(R);let t=e-w;if(w=e,!(document.hidden||t>1e3)){if(p||(d+=nn*t/1e3),T+=t/1e3,E.push(t),y){let e=at[(Math.round(d/Math.PI*3)%6+6)%6];e!==m&&y.set({facing:m=e})}else if(h.length){let e=performance.now();te(),D.push(performance.now()-e)}E.length>800&&(E=E.slice(-200),D=D.slice(-200))}}let z=e=>ue(E.slice(-e),D.slice(-e));function B(){for(let e of h.splice(0))A.remove(e.group),e.dispose();y?.destroy(),y=m=null,o.replaceChildren()}function V(){for(let e of h)e.skin(l.skin);y?.action(l.talk?`talk`:l.action===`walk`?`walk`:`stand`)}async function H(){let e=l.body,{most:t}=l;if(B(),a.hidden=!e,e&&(v?.name!==e||v.most!==t)){let n=await se(e,t);if(!S||l.body!==e||l.most!==t){n.dispose();return}v?.form.dispose(),v={name:e,most:t,form:n}}if(B(),e){h=Array.from({length:l.many},()=>ce(v.form));for(let e of h)A.add(e.group)}else y=x(o,it,{growth:.5,ground:!0});V(),E=[],D=[]}function U(e,t,n){let r=$(`div`,`dragons-row`),i=t.map(([e,t])=>{let r=$(`button`,`secondary`,e);return r.type=`button`,r.addEventListener(`click`,()=>{l[n]=t,O=``,W(),[`body`,`many`,`most`].includes(n)?H().catch(G):V()}),[r,t]});return r.append($(`strong`,``,e),...i.map(([e])=>e)),u.push(()=>i.forEach(([e,t])=>e.setAttribute(`aria-pressed`,String(l[n]===t)))),r}let W=()=>u.forEach(e=>e()),G=e=>{c.textContent=`Das ging nicht: ${e.message}`},K=$(`button`,`secondary`,`Messen`),q=$(`button`,`secondary`,`Kopieren`),J=$(`button`,`lineup-close secondary`,`Zurück`);for(let e of[K,q,J])e.type=`button`;K.addEventListener(`click`,async()=>{K.disabled=!0;let e={...l},t=[];try{for(let e of l.body?rt:[1]){if(l.many=e,W(),await H(),await ln(sn),E=[],D=[],await ln(cn),!S)return;let n=ue(E,D);n&&t.push(de(e===1?`1 Drache`:`${e} Drachen`,n))}O=t.join(`
`),l.many=e.many,W(),await H()}catch(e){G(e)}finally{K.disabled=!1}}),q.addEventListener(`click`,async()=>{let e=et.find(([,e])=>e===l.body)[0];try{await navigator.clipboard.writeText([`Drago-Go 0.1.0 (2026-12-24 23:54 · c908474), Drache in 3D, ${e}`,...b(),c.textContent].join(`
`)),q.textContent=`Kopiert`}catch{q.textContent=`Bitte markieren`}}),J.addEventListener(`click`,()=>{S=!1,cancelAnimationFrame(C),clearInterval(ie),L.disconnect(),B(),v?.form.dispose(),k.dispose(),k.forceContextLoss(),n.remove()});let ie=setInterval(()=>{let e=z(on);e&&!K.disabled?c.textContent=O||de(`Gerade`,e):K.disabled&&(c.textContent=`Misst, bitte nicht berühren …`)},500);i.addEventListener(`pointerdown`,({pointerId:e,clientX:t,clientY:n})=>{p||(p={pointerId:e,x:t,y:n},i.setPointerCapture(e))}),i.addEventListener(`pointermove`,({pointerId:e,clientX:t,clientY:n})=>{p?.pointerId===e&&(d+=(t-p.x)*tn,f=Math.min(an,Math.max(rn,f+(n-p.y)*tn)),Object.assign(p,{x:t,y:n}))});for(let e of[`pointerup`,`pointercancel`])i.addEventListener(e,({pointerId:e})=>{p?.pointerId===e&&(p=null)});r.append(K,q,J);let Y=$(`div`,`form-keys`);Y.append(U(`Körper`,et,`body`),U(`Er`,nt,`action`),U(`Haut`,[[`glatt`,!1],[`Schuppen`,!0]],`skin`),U(`Bild`,tt,`most`),U(`Mund`,[[`zu`,!1],[`spricht`,!0]],`talk`),U(`Wie viele`,rt.map(e=>[String(e),e]),`many`)),n.append(r,i,c,Y),document.body.append(n),W(),I(),H().catch(G),C=requestAnimationFrame(e=>{w=e,R(e)})}export{un as openForm};