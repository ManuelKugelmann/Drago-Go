import{A as e,B as t,Q as n,V as r,Z as i,c as a,d as o,k as s,l as c,s as l,w as u,y as d}from"./wing-shade-C5QU0f-r.js";import{r as f,s as p}from"./desk-VAZyyngg.js";import{wn as m}from"./dragonWingTypes-CTy1q_Xj.js";var h=.385,g=.14,_=44,v=72,y=[-.3,.5,.81],b={many:5,from:.15,to:.25},x={many:21,off:.34,crooked:.2},S={over:.16,uneven:.2,round:.62},C=[[3,.1],[7,.05],[16,.024]],w=.2,T=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],E=e=>{let t=Math.hypot(...e)||1;return e.map(e=>e/t)},D=(e,t)=>Math.acos(Math.max(-1,Math.min(1,T(e,t))));function O([e,t,n]){let r=Math.hypot(e,n)||1e-6,i=h*r*(1-g*t),a=h*(t-g*(2*t*t-1)),o=.5*r,s=Math.hypot(a,o);return{at:[e/r*i,(1+t)/2,n/r*i],looks:[e/r*(o/s),a/s,n/r*(o/s)]}}function k(e,t){let[n,r,i]=e,a=[0,0,0];return C.forEach(([e,o],s)=>{let[c,l,u]=t.slice(s*3,s*3+3);a[0]+=o*Math.sin(e*(r+.6*i)+c),a[1]+=o*Math.sin(e*(i+.6*n)+l),a[2]+=o*Math.sin(e*(n+.6*r)+u)}),E([n+a[0],r+a[1],i+a[2]])}function A(e){let t=m((e^24183)>>>0),n=e=>(t()-.5)*2*e,r=Array.from({length:9},()=>t()*Math.PI*2),i=E(y.map(e=>e+n(.08))),a=E([i[2],0,-i[0]]),o=[i[1]*a[2],i[2]*a[0]-i[0]*a[2],-i[1]*a[0]],s=[i];for(let e=0;e<b.many;e++){let r=(e+n(.3))/b.many*Math.PI*2,c=b.from+t()*(b.to-b.from);s.push(E(i.map((e,t)=>e+Math.tan(c)*(Math.cos(r)*a[t]+Math.sin(r)*o[t]))))}for(let e=0;e<x.many;e++){let t=1-2*(e+.5)/x.many,a=Math.sqrt(1-t*t),o=e*2.39996+r[0],c=E([a*Math.cos(o)+n(x.crooked),t+n(x.crooked),a*Math.sin(o)+n(x.crooked)]);D(c,i)>x.off&&s.push(c)}let c=s.map(e=>e[1]>S.over+n(S.uneven)||D(e,i)<S.round),l=s.filter((e,t)=>c[t]).map(e=>({middle:e,late:D(e,i)*(.8+.4*t())})).sort((e,t)=>e.late-t.late).map(({middle:e})=>e);return{pip:i,phases:r,pieces:[...l,...s.filter((e,t)=>!c[t])].map((e,n)=>({middle:e,loose:n<l.length,order:n,way:Array.from({length:5},t)}))}}function j({phases:e,pieces:t}){let n=[];for(let r=0;r<=_;r++)for(let i=0;i<=v;i++){let a=r/_*Math.PI,o=i%v/v*Math.PI*2+r%2*(Math.PI/v),s=[Math.sin(a)*Math.cos(o),Math.cos(a),Math.sin(a)*Math.sin(o)],c=k(s,e),l=t.map(({middle:e,loose:t},n)=>({of:t?n:-1,near:T(c,e)})),u=Math.max(...l.map(e=>e.near));n.push({...O(s),bent:c,of:new Set(l.filter(e=>e.near>u-w).map(e=>e.of))})}let r={at:[],looks:[],bent:[],piece:[]},i=(...e)=>{for(let t of new Set(e.flatMap(e=>[...e.of])))for(let{at:n,looks:i,bent:a}of e)r.at.push(...n),r.looks.push(...i),r.bent.push(...a),r.piece.push(t)};for(let e=0;e<_;e++)for(let t=0;t<v;t++){let[r,a]=[0,1].map(r=>n[e*73+t+r]),[o,s]=[0,1].map(r=>n[(e+1)*73+t+r]);e&&i(r,a,o),e<43&&i(a,s,o)}return Object.fromEntries(Object.entries(r).map(([e,t])=>[e,new Float32Array(t)]))}var M=7.5,N=.035;function P({middle:e,way:t},n){let{at:r}=O(e),[i,,a]=E([e[0]+(t[0]-.5)*.5,0,e[2]+.25+(t[1]-.5)*.4]),o=.25+t[2]*.45,s=N*(.6+t[3]),c=(o+Math.sqrt(o*o+2*M*Math.max(0,r[1]-s)))/M,l=Math.max(0,Math.min(n,c)),u=(.16+.24*t[4])*l,d=l/c*(1.1+t[3]*1.6)+(t[1]-.5)*.3*(l/c),f=Math.sin(d/2);return{off:[i*u,o*l-M*l*l/2,a*u],turn:[a*f,0,-i*f,Math.cos(d/2)]}}var F=28,I=`#ff9440`,L=`#d9c3ac`,R=`#f1e6d2`,z=`#3a2a22`,B=6,V=[.35,0,-1],H=`
attribute vec3 looks, bent; attribute float piece;
uniform vec4 off[${F}], turned[${F}]; uniform vec3 middles[${F}];
varying vec3 vLooks, vBent, vRest, vAt; varying float vPiece;
vec3 spin(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
    vRest = position; vBent = bent; vPiece = piece;
    vec3 at = position, normal = looks;
    if (piece > -0.5) { int i = int(piece + 0.5); vec3 middle = middles[i]; at = middle + spin(turned[i], position - middle) + off[i].xyz; normal = spin(turned[i], looks); }
    vec4 world = modelMatrix * vec4(at, 1.0);
    vAt = world.xyz; vLooks = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * world;
}`,U=`
uniform vec3 seeds[${F}]; uniform vec4 off[${F}]; uniform int many, loose, pass;
uniform sampler2D shell, within;
uniform vec3 pip, eye, sun, sunLight, sky, ground, ember, membrane, edgeColour, ink;
uniform float crack, warm, light, opened, sway;
varying vec3 vLooks, vBent, vRest, vAt; varying float vPiece;
float band(float t) { return mix(t, smoothstep(0.18, 0.62, t), 0.55); }
void main() {
    vec3 bent = normalize(vBent);
    int best = 0, next = 1; float most = -2.0, more = -2.0;
    for (int i = 0; i < many; i++) { float near = dot(bent, seeds[i]); if (near > most) { next = best; more = most; best = i; most = near; } else if (near > more) { next = i; more = near; } }
    if (vPiece > -0.5 ? best != int(vPiece + 0.5) : best < loose) discard;
    float edge = (most - more) / length(seeds[best] - seeds[next]);
    bool moved = off[best].w > 0.5, front = gl_FrontFacing;
    if (pass == 0 ? (front || moved) : (!front && !moved)) discard; // the walls behind who sits in it, then all that lies before

    vec3 n = normalize(vLooks) * (front ? 1.0 : -1.0); float high = clamp(vAt.y, 0.0, 1.0), towards = max(0.0, dot(n, eye));
    float lit = band(max(0.0, dot(n, sun) * 0.62 + 0.38)), close = moved ? 1.0 : mix(0.5, 1.0, smoothstep(-0.02, 0.34, vAt.y));
    vec3 falls = (mix(ground, sky, 0.5 + 0.5 * n.y) + sunLight * lit) * close + ember * warm * 0.34 * max(0.0, 0.55 - n.y) * (1.0 - smoothstep(0.0, 0.75, high));
    vec3 colour;
    float reveals = crack - acos(clamp(dot(bent, pip), -1.0, 1.0)), gap = (0.006 + 0.012 * clamp(reveals, 0.0, 1.0)) * smoothstep(0.0, 0.1, reveals), line = reveals > 0.0 ? 1.0 - smoothstep(gap * 0.4, gap, edge) : 0.0;
    bool open = moved || off[next].w > 0.5;
    if (front) {
        vec2 uv = vec2(vRest.x / 0.77 * 0.94 + 0.5, vRest.y * 0.95 + 0.025);
        colour = texture2D(shell, uv).rgb * falls;
        // held against the light one sees what lives in it: vessels, and who grows there
        float thin = warm * smoothstep(0.15, 0.95, towards) * (1.0 - 0.7 * opened) * smoothstep(-0.05, 0.3, vRest.z);
        float vessels = texture2D(within, uv).r, body = texture2D(within, uv + vec2(sway, sway * 0.4)).g;
        float through = thin * (1.0 - 0.5 * vessels) * (1.0 - 0.86 * body);
        colour = mix(colour, colour * vec3(0.92, 0.6, 0.42), 0.5 * thin * max(vessels, body));
        colour += ember * colour * through * 0.8 + ember * through * 0.08;
        colour = mix(colour, ink, 0.62 * (1.0 - smoothstep(0.02, 0.24, towards)));
    } else colour = mix(membrane, membrane * vec3(1.0, 0.82, 0.74), smoothstep(0.02, 0.0, edge)) * falls * (moved ? 0.72 : 0.45 + 0.42 * opened) + ember * light * 0.16;
    if (open) { float rim = 1.0 - smoothstep(0.016, 0.024, edge); colour = mix(colour, edgeColour * (falls * 0.8 + 0.12), rim); colour = mix(colour, ink, 0.5 * (smoothstep(0.014, 0.02, edge) - smoothstep(0.022, 0.03, edge))); }
    else colour = mix(colour, mix(ink * 0.7, ember * 1.15, light * 0.8), line);
    gl_FragColor = vec4(min(colour, 1.0), 1.0);
}`,W=e=>Array.from({length:F},()=>new e(0,0,0,0)),G=e=>{let{r:t,g:n,b:r}=new o().setStyle(e,``);return new i(t,n,r)},K=e=>{let t=new c(e);return t.minFilter=u,t.generateMipmaps=!1,t};function q({seed:o,painting:c,within:u,view:m,light:h}){let{pip:g,pieces:_,...v}=A(o),y=j({pieces:_,...v}),b=new a,x=p(),S=_.filter(e=>e.loose);for(let[e,t,n]of[[`position`,y.at,3],[`looks`,y.looks,3],[`bent`,y.bent,3],[`piece`,y.piece,1]])b.setAttribute(e,new l(t,n));let C=K(c),w=K(u),T=new i(...h.eye).normalize(),E={seeds:{value:W(i)},middles:{value:W(i)},off:{value:W(n)},turned:{value:W(n)},many:{value:_.length},loose:{value:S.length},pass:{value:0},shell:{value:C},within:{value:w},pip:{value:new i(...g)},eye:{value:T},sun:{value:new i(...h.sun).normalize()},...Object.fromEntries([`sunLight`,`sky`,`ground`].map(e=>[e,{value:new i(...h[e])}])),ember:{value:G(I)},membrane:{value:G(L)},edgeColour:{value:G(R)},ink:{value:G(z)},crack:{value:0},warm:{value:0},light:{value:0},opened:{value:0},sway:{value:0}};_.forEach(({middle:e},t)=>E.seeds.value[t].set(...e)),S.forEach((e,t)=>E.middles.value[t].set(...O(e.middle).at));let D=new r({vertexShader:H,fragmentShader:U,uniforms:E,side:2}),k=new s(b,D),M=new d().add(k),N=new t().add(M);k.frustumCulled=!1;let{wide:F,high:q,foot:[J,Y],egg:X}=m,Z=new e(-J/X,(F-J)/X,Y/X,(Y-q)/X,.1,12),Q=new i(...V).normalize();Z.position.copy(T).multiplyScalar(B),Z.lookAt(0,0,0);let $=new i(...O(g).at);return Z.updateMatrixWorld(),$.project(Z),{loose:S.length,hole:[($.x+1)/2*F,(1-$.y)/2*q],draw(e,{front:t,turn:n=0,crack:r=0,gone:i=()=>null,...a}){let{renderer:o}=f(e.canvas.width),s=e.canvas.width;E.pass.value=+!!t,E.crack.value=r;for(let[e,t]of Object.entries(a))E[e].value=t;S.forEach((e,t)=>{let n=i(t),{off:r,turn:a}=P(e,n??0);E.off.value[t].set(...r,n===null?0:1),E.turned.value[t].set(...a)}),M.quaternion.setFromAxisAngle(Q,n),o.render(N,Z),e.drawImage(o.domElement,0,o.domElement.height-s,s,s,0,0,s,s)},renew(){w.needsUpdate=!0},drop(){x(),b.dispose(),D.dispose(),C.dispose(),w.dispose()}}}export{q as createBody};