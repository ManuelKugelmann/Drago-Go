/* empty css               *//* empty css                */import{B as e,L as t,M as n,N as r,P as i,S as a,T as o,V as s,b as c,f as l,i as u,j as d,k as f,n as p,r as m,s as h,t as g,w as _,x as v,z as y}from"./three.module-xa4JCv4J.js";import{t as b}from"./device-JTqCws0b.js";import{i as x}from"./canvas-BVrssS8T.js";var S=Math.PI*2,C=Math.PI/180,w=.2,T=.055,E=.64,D={hindL:0,foreL:.25,hindR:.5,foreR:.75},O=.15,k=1.3,A=[[`L`,1],[`R`,-1]],j=e=>e*e*(3-2*e),M=(e,t)=>Math.atan2(t[1]-e[1],t[0]-e[0]);function N(e){let t=(e%1+1)%1;if(t<E)return[.5-t/E,0,Math.max(0,t/E-.75)*1.6];let n=(t-E)/.36;return[j(n)-.5,Math.sin(Math.PI*n),(1-n)*.5]}function P(e,t,n,r,i){let[a,o,s]=e,c=Math.hypot(o[0]-a[0],o[1]-a[1]),l=Math.hypot(s[0]-o[0],s[1]-o[1]),u=n[0]-t[0],d=n[1]-t[1],f=Math.min(Math.hypot(u,d),(c+l)*.999),p=Math.sign((o[0]-a[0])*(s[1]-a[1])-(o[1]-a[1])*(s[0]-a[0])),m=Math.acos(Math.max(-1,Math.min(1,(c**2+f**2-l**2)/(2*c*f)))),h=Math.atan2(d,u)-p*m,g=M([t[0]+c*Math.cos(h),t[1]+c*Math.sin(h)],n),_=h-M(a,o),v=g-M(o,s);return[_-i,v-_,-r-v]}function ee(e,t,n,{look:r=0,nod:i=0}={}){return t===`fly`?ne(e,n,r):F(e,+(t===`walk`),n,r,i)}function F({at:e},t,n,r,i){let a=Math.sin(n*S*.35),o=t*Math.sin(n*S),s=t*Math.sin(n*S*2+1),c=e.fore3L[1]>O,l=t*(.012+.008*Math.cos(n*S*2))-.003*a*(1-t),u=t*.012*Math.sin(n*S*2),d=[e.hip[0],e.hip[1]-l,0],f={hip:[.03*o,0,u],chest:[-.06*o,0,0],neck1:[0,-r*.3,i*.3+.02*a+.03*s],neck2:[0,-r*.3,i*.2],head:[0,-r*.4,i*.5-.03*s-.02*a]};for(let e=1;e<=6;e++)f[`tail${e}`]=[0,(t?.13:.06)*Math.sin(n*S*(t?1:.3)-e*.55),0];for(let[e,t]of A)f[`wing1${e}`]=[.04*a*t,0,0],c&&Object.assign(f,{[`fore1${e}`]:[0,0,.28*o*t+.03*a],[`fore2${e}`]:[0,0,.1*o*t]});for(let r of Object.keys(D)){if(c&&r.startsWith(`fore`))continue;let i=r.slice(0,4),a=r[4],[o,s,l]=t?N(n-D[r]):[0,0,0],p=[1,2,3].map(t=>e[i+t+a]),m=[p[0][0]-e.hip[0],p[0][1]-e.hip[1]],h=Math.cos(u),g=Math.sin(u),_=t?-.02:r===`hindR`||r===`foreL`?-.05:.02,v=[p[2][0]+o*w+_,p[2][1]+s*T+l*.035];P(p,[d[0]+h*m[0]-g*m[1],d[1]+g*m[0]+h*m[1]],v,l,u).forEach((e,t)=>{f[i+(t+1)+a]=[0,0,e]})}return{hip:d,wide:1,turns:f}}var I=[181,179,177,176,174,170],te={hind:[212,176,172,178],fore:[238,186,176,180]};function ne({at:e,tip:t},n,r){let i=Math.sin(n*S),a=Math.sin(n*S-.9),o=.02+.03*a,s={hip:[0,0,o],neck1:[0,-r*.3,-.38],neck2:[0,-r*.3,-.22],head:[0,-r*.4,.52]},c=(t,n,r,i=0)=>{let a=o;t.forEach((t,o)=>{let c=r[o]*C-M(e[t],n[o]),l=Math.atan2(Math.sin(c),Math.cos(c));s[t]=[o?0:i,0,l-a],a=l})},l=I.map((e,t)=>`tail${t+1}`);c(l,[...l.slice(1).map(t=>e[t]),t],I.map((e,t)=>e+(t*1.6+2)*(t%2?a:i)*.8));for(let[t,n]of A){for(let r of[`hind`,`fore`]){let i=[1,2,3,4].map(e=>r+e+t),[o,s]=e[i[3]];c(i,[...i.slice(1).map(t=>e[t]),[o+.075,s-.008]],te[r].map(e=>e+3*a),-.12*n)}s[`wing1${t}`]=[(1.32-.52*i)*n,.22*n,-.1,`YXZ`],s[`wing2${t}`]=[-.38*a*n,0,-.92,`ZXY`]}return{hip:[e.hip[0],e.hip[1]+.32-.035*Math.cos(n*S+.3),0],wide:k,turns:s}}var re=3.7,ie=.22,L=e=>/^(hind|fore|wing)/.test(e);function R(e){let t=e.filter(({name:e})=>!L(e)).map(({name:e,up:t,at:n})=>({key:e,up:t,at:n})),n=[[`L`,1],[`R`,-1]].flatMap(([t,n])=>e.filter(({name:e})=>L(e)).map(({name:e,up:r,at:[i,a,o]})=>({key:e+t,up:L(r)?r+t:r,at:[i,a,o*n]})));return[...t,...n]}function z(e,t=!1){let n=new e.constructor(e.length*2);n.set(e);for(let r=0;r<e.length;r++)n[e.length+r]=t&&r%3==2?-e[r]:e[r];return n}function B({points:e,triangles:t,bones:n},r){let i=0,a=(e,t)=>{let n=new e(r,i,t);return i+=n.byteLength,n},o=a(Float32Array,e*3),s=a(Float32Array,e*3),c=a(Float32Array,e*2),l=a(Float32Array,e*4),u=a(Float32Array,e),d=a(Uint16Array,e*4),f=a(Uint16Array,t*3),p=Object.fromEntries(R(n).map(({key:e},t)=>[e,t])),m=e=>n.map(({name:t})=>p[L(t)?t+e:t]),h=m(`L`),g=m(`R`),_=new Uint16Array(t*6);for(let n=0;n<t;n++){let[r,i,a]=f.subarray(n*3);_.set([r,i,a],n*3),_.set([r+e,a+e,i+e],(t+n)*3)}return{positions:z(o,!0),normals:z(s,!0),uvs:z(c),weights:z(l),rough:z(u),bones:Uint16Array.from([...d].map(e=>h[e]).concat([...d].map(e=>g[e]))),index:_}}var V=e=>`
#include <common>
#include <skinning_pars_vertex>
attribute float rough;
uniform vec2 size;
uniform float line;
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;
void main() {
    vUv = uv; vAt = position; vRough = rough;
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
}`,H={vertexShader:V(!1),fragmentShader:`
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
    float thick = mix(.10, .21, smoothstep(-.9, .8, p.x));
    float lash = soft(max(abs(p.y - lid - .04) - thick * (1. - .35 * shut), abs(p.x) - 1. - .10 * smoothstep(0., 1., p.x)));
    float flick = soft(length((p - vec2(1.02, mix(.24, -.30, shut))) * mat2(.86, .5, -.5, .86) / vec2(.26, .085)) - 1.);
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
    vec3 c = texture2D(map, vUv).rgb, n = normalize(vN);
    vec4 eye = eyeAt(c), mouth = mouthAt();
    if (skinDeep > 0.) {
        float h = skinAt(normalize(cross(dFdx(vAt), dFdy(vAt)))), k = vRough * skinDeep * mix(1., .30, smoothstep(-.06, .06, c.r - c.b)); // weak on the warm belly
        n = bent(n, h * k * .016);
        c = mix(c, c * c * (1.7 - .7 * c), clamp((.5 - h) * 2.2 * k, 0., .75)) * (1. + max(h - .55, 0.) * .22 * k);
    }
    float lit = smoothstep(.18, .72, dot(n, sun) * .5 + .5), low = mix(.88, 1., smoothstep(0., .45, vP.y));
    c = mix(c, mouth.rgb, mouth.a) * mix(cool, warm, lit) * low;
    gl_FragColor = vec4(mix(c, eye.rgb, eye.a), 1.);
}`},U={vertexShader:V(!0),fragmentShader:`
uniform sampler2D map;
varying vec2 vUv;
void main() { vec3 c = texture2D(map, vUv).rgb; gl_FragColor = vec4(c * c * .42, 1.); }`},W={vertexShader:`varying vec2 at; void main() { at = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`varying vec2 at; void main() { gl_FragColor = vec4(.16, .2, .22, smoothstep(1., .15, length(at)) * .42); }`},G=e=>`/Drago-Go/dev/art/dragons/form/${e}`,K=.042,q={kind:[1,0,0,0],size:3.4},J=-.23,Y=.07,ae=-.8;async function oe(e){let n=await new t().loadAsync(G(e));return n.colorSpace=``,n.anisotropy=4,n}async function se(e){let t=async t=>{let n=await fetch(G(`${e}.${t}`));if(!n.ok)throw Error(`${e}.${t}: ${n.status}`);return n},[n,r,i,a]=await Promise.all([t(`json`).then(e=>e.json()),t(`bin`).then(e=>e.arrayBuffer()),oe(`${e}.webp`),oe(`skins.png`)]);i.flipY=!1,a.wrapS=a.wrapT=f;let o=B(n,r),s=new u;for(let[e,t,n]of[[`position`,o.positions,3],[`normal`,o.normals,3],[`uv`,o.uvs,2],[`skinIndex`,o.bones,4],[`skinWeight`,o.weights,4],[`rough`,o.rough,1]])s.setAttribute(e,new m(t,n));return s.setIndex(new m(o.index,1)),{rig:n,geometry:s,map:i,skins:a,dispose(){for(let e of[s,i,a])e.dispose()}}}function ce({rig:t,geometry:c,map:u,skins:d}){let f=R(t.bones),m=Object.fromEntries(f.map(({key:e})=>[e,new p])),g=new l,_=new l,b={at:Object.fromEntries(f.map(({key:e,at:t})=>[e,t])),tip:t.sockets.tailTip.at},{eyeL:x}=t.sockets;for(let{key:e,up:t,at:n}of f)m[e].position.set(...n.map((e,n)=>e-(t?b.at[t][n]:0))),(t?m[t]:g).add(m[e]);let S={map:{value:u},size:{value:new y(1,1)},line:{value:1},sun:{value:new e},warm:{value:new h(1.06,1.045,1.01)},cool:{value:new h(.8,.85,.95)},eyeSpot:{value:new e(...x.at)},eyeFace:{value:new e(...x.to).normalize()},eyeView:{value:new e(1,0,0)},eyeSize:{value:K},gaze:{value:new y},shut:{value:0},open:{value:0},headAt:{value:new y(...t.head)},lips:{value:t.lips},skins:{value:d},skinKind:{value:new s(...q.kind)},skinSize:{value:q.size},skinDeep:{value:1}},C=[new n({...U,uniforms:S,side:1}),new n({...H,uniforms:S,side:2}),new n({...W,transparent:!0,depthWrite:!1})];g.updateMatrixWorld(!0);let w=new r(f.map(({key:e})=>m[e]));_.add(g,...C.slice(0,2).map(e=>{let t=new i(c,e);return t.frustumCulled=!1,t.bind(w,new v),t}));let T=new a(new o(1,1),C[2]),E=b.tip[0]<ae;T.rotation.x=-Math.PI/2,T.position.set(E?-.12:-.08,.003,0),T.scale.set(E?1.35:.95,E?.62:.5,1),_.add(T);let D=f.findIndex(({key:e})=>e===`head`),O=new v;return{group:_,pose({action:e=`stand`,time:t=0,look:n=0,nod:r=0,talk:i=0,shut:a=0}){let{hip:o,wide:s,turns:c}=ee(b,e,t,{look:n,nod:r});for(let{key:e}of f){let[t,n,r,i=`XYZ`]=c[e]??[0,0,0];m[e].rotation.set(t,n,r,i)}m.hip.position.set(...o),m.wing1L.scale.setScalar(s),m.wing1R.scale.setScalar(s),m.jaw.rotation.z=J*i,m.head.rotation.z+=Y*i,S.open.value=i,S.shut.value=a},light({width:e,height:t,line:n,view:r}){_.updateMatrixWorld(!0),S.size.value.set(e,t),S.line.value=n,S.sun.value.set(-.35,.85,0).addScaledVector(r,.4).normalize(),O.multiplyMatrices(m.head.matrixWorld,w.boneInverses[D]).invert(),S.eyeView.value.copy(r).transformDirection(O)},skin(e){S.skinDeep.value=+!!e},dispose(){for(let e of C)e.dispose();T.geometry.dispose(),w.dispose()}}}var le=1.5;function ue(e,t){if(!e.length)return null;let n=e=>[...e].sort((e,t)=>e-t),r=(e,t)=>e[Math.min(e.length-1,Math.floor(e.length*t))],i=r(n(e),.5),a=n(t);return{rate:1e3/(e.reduce((e,t)=>e+t,0)/e.length),late:e.filter(e=>e>i*le).length/e.length,work:r(a,.5),most:r(a,.95)}}var X=(e,t=0)=>e.toFixed(t).replace(`.`,`,`),de=(e,{rate:t,late:n,work:r,most:i})=>`${e}: ${X(t)} Bilder/s, ${X(n*100)} % zu spät${r===void 0?``:`, ${X(r,1)} bis ${X(i,1)} ms`}`,Z=[[`lang`,`frostling-long`],[`aufrecht`,`frostling-upright`],[`wie bisher`,null]],et=[[`steht`,`stand`],[`geht`,`walk`],[`fliegt`,`fly`]],tt=[1,4,8],nt={species:`frostling`,category:`ice`,seed:1},rt=[`front`,`right`,`backRight`,`back`,`backLeft`,`left`],it=2,at=1.1,Q=1.75,ot=.25,st=7,ct={fly:.75},lt=.5,ut={stand:1,walk:.9,fly:.9},dt=.011,en=.4,tn=-.05,nn=1.1,rn=200,an=700,on=4e3,$=(e,t,n=``)=>Object.assign(document.createElement(e),{className:t,textContent:n}),sn=e=>new Promise(t=>setTimeout(t,e));function cn(){let t=$(`div`,`lineup form-page`),n=$(`header`,``),r=$(`div`,`form-stage`),i=$(`canvas`,``),a=$(`div`,`form-today`),o=$(`p`,`form-note`,`Lädt …`);t.setAttribute(`role`,`dialog`),t.setAttribute(`aria-modal`,`true`),t.setAttribute(`aria-label`,`Drache in 3D`),r.append(i,a);let s={body:Z[0][1],action:`walk`,many:1,skin:!0,talk:!1},l=[],u=.8,f=.2,p=!1,m=[],h=null,v=null,y=!0,S=0,C=0,w=0,T=[],E=[],D=``,O=new g({canvas:i,antialias:!0,alpha:!0,powerPreference:`low-power`});O.outputColorSpace=c;let k=new d,A=new _(20,1,.1,60),j=new e,M=1,N=1,P=1;function ee(){let e=Math.min(s.many,M>N?4:2),t=Math.ceil(s.many/e),n=Math.max(f,s.many>1?.45:tn),r=e*Q+.25,i=1.5+(t-1)*Q*Math.sin(n),a=Math.max(i,r*N/M),o=st+t*Q;m.forEach((n,r)=>n.group.position.set((r%e-(e-1)/2)*Q,0,((t-1)/2-Math.floor(r/e))*Q)),j.set(0,Math.sin(n),Math.cos(n)),A.fov=2*Math.atan(a/2/o)*180/Math.PI,A.aspect=M/N,A.position.copy(j).multiplyScalar(o),A.position.y+=ct[s.action]??lt,A.lookAt(0,ct[s.action]??lt,0),A.updateProjectionMatrix()}function F(){[M,N]=[Math.max(1,r.clientWidth),Math.max(1,r.clientHeight)],P=Math.min(it,window.devicePixelRatio||1),O.setPixelRatio(P),O.setSize(M,N,!1)}let I=new ResizeObserver(F);I.observe(r);function te(){let e=Math.atan2(Math.sin(u),Math.cos(u)),t=Math.abs(e)<2?Math.max(-.9,Math.min(.9,e)):0;ee(),m.forEach((e,n)=>{let r=w*ut[s.action]+n*.37;e.group.rotation.y=u-Math.PI/2,e.group.translateX(ot),e.pose({action:s.action,time:r,look:t,talk:s.talk?Math.max(0,Math.sin(w*11+n))*.8:0,shut:function(e){let t=e%re;return t<ie?Math.sin(t/ie*Math.PI):0}(w+n)}),e.light({width:M*P,height:N*P,line:at*P,view:j})}),O.render(k,A)}function ne(e){if(!y)return;S=requestAnimationFrame(ne);let t=e-C;if(C=e,!(document.hidden||t>1e3)){if(p||(u+=en*t/1e3),w+=t/1e3,T.push(t),v)v.set({facing:rt[(Math.round(u/Math.PI*3)%6+6)%6]});else if(m.length){let e=performance.now();te(),E.push(performance.now()-e)}T.length>800&&(T=T.slice(-200),E=E.slice(-200))}}let L=e=>ue(T.slice(-e),E.slice(-e));function R(){for(let e of m.splice(0))k.remove(e.group),e.dispose();v?.destroy(),v=null,a.replaceChildren()}function z(){for(let e of m)e.skin(s.skin);v?.action(s.talk?`talk`:s.action===`walk`?`walk`:`stand`)}async function B(){let e=s.body;if(R(),i.hidden=!e,e&&h?.name!==e){let t=await se(e);if(!y||s.body!==e){t.dispose();return}h?.form.dispose(),h={name:e,form:t}}if(R(),e){m=Array.from({length:s.many},()=>ce(h.form));for(let e of m)k.add(e.group)}else v=x(a,nt,{growth:.5,ground:!0});z(),T=[],E=[]}function V(e,t,n){let r=$(`div`,`dragons-row`),i=t.map(([e,t])=>{let r=$(`button`,`secondary`,e);return r.type=`button`,r.addEventListener(`click`,()=>{s[n]=t,D=``,H(),n===`body`||n===`many`?B().catch(U):z()}),[r,t]});return r.append($(`strong`,``,e),...i.map(([e])=>e)),l.push(()=>i.forEach(([e,t])=>e.setAttribute(`aria-pressed`,String(s[n]===t)))),r}let H=()=>l.forEach(e=>e()),U=e=>{o.textContent=`Das ging nicht: ${e.message}`},W=$(`button`,`secondary`,`Messen`),G=$(`button`,`secondary`,`Kopieren`),K=$(`button`,`lineup-close secondary`,`Zurück`);for(let e of[W,G,K])e.type=`button`;W.addEventListener(`click`,async()=>{W.disabled=!0;let e={...s},t=[];try{for(let e of s.body?tt:[1]){if(s.many=e,H(),await B(),await sn(an),T=[],E=[],await sn(on),!y)return;let n=ue(T,E);n&&t.push(de(e===1?`1 Drache`:`${e} Drachen`,n))}D=t.join(`
`),s.many=e.many,H(),await B()}catch(e){U(e)}finally{W.disabled=!1}}),G.addEventListener(`click`,async()=>{let e=Z.find(([,e])=>e===s.body)[0];try{await navigator.clipboard.writeText([`Drago-Go 0.1.0 (2026-12-24 22:07 · 390436c), Drache in 3D, ${e}`,...b(),o.textContent].join(`
`)),G.textContent=`Kopiert`}catch{G.textContent=`Bitte markieren`}}),K.addEventListener(`click`,()=>{y=!1,cancelAnimationFrame(S),clearInterval(q),I.disconnect(),R(),h?.form.dispose(),O.dispose(),O.forceContextLoss(),t.remove()});let q=setInterval(()=>{let e=L(rn);e&&!W.disabled?o.textContent=D||de(`Gerade`,e):W.disabled&&(o.textContent=`Misst, bitte nicht berühren …`)},500);r.addEventListener(`pointerdown`,e=>{p=!0,r.setPointerCapture(e.pointerId)}),r.addEventListener(`pointermove`,e=>{p&&(u+=e.movementX*dt,f=Math.min(nn,Math.max(tn,f+e.movementY*dt)))});for(let e of[`pointerup`,`pointercancel`])r.addEventListener(e,()=>{p=!1});n.append($(`h2`,``,`Drache in 3D`),K);let J=$(`div`,`form-keys`);J.append(V(`Körper`,Z,`body`),V(`Er`,et,`action`),V(`Haut`,[[`Schuppen`,!0],[`glatt`,!1]],`skin`),V(`Mund`,[[`zu`,!1],[`spricht`,!0]],`talk`),V(`Wie viele`,tt.map(e=>[String(e),e]),`many`));let Y=$(`div`,`dragons-row`);Y.append(W,G),J.append(Y),t.append(n,r,o,J),document.body.append(t),H(),F(),B().catch(U),S=requestAnimationFrame(e=>{C=e,ne(e)})}export{cn as openForm};