import{Cc as e,No as t,c as n,d as r,f as i,m as a,p as o,u as s,wc as c}from"./index-C06wTK74.js";import{r as l}from"./unpacked-D-LA39b9.js";import{h as u,i as d,o as f,p,t as m,u as h}from"./now-BvkZGetN.js";function g(e,t){let n=Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++){let a=0;for(let n=0;n<4;n++)a+=e[n*4+i]*t[r*4+n];n[r*4+i]=a}return n}var _=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],v=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],y=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],b=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function x(e,t){let n=b(_(e,t)),r=b(v([0,1,0],n)),i=v(n,r);return[r[0],i[0],n[0],0,r[1],i[1],n[1],0,r[2],i[2],n[2],0,-y(r,e),-y(i,e),-y(n,e),1]}function S({eye:e,target:t,fovY:n,aspect:r,near:i=.1,far:a=200}){let o=b(_(t,e)),s=b(v(o,[0,1,0]));return{eye:e,target:t,fovY:n,aspect:r,forward:o,right:s,up:v(s,o),matrix:g(function(e,t,n,r){let i=1/Math.tan(e/2),a=n-r;return[i/t,0,0,0,0,i,0,0,0,0,(r+n)/a,-1,0,0,2*r*n/a,0]}(n,r,i,a),x(e,t))}}function ee(e,[t,n,r]){let i=e.matrix,a=i[3]*t+i[7]*n+i[11]*r+i[15];return{x:(i[0]*t+i[4]*n+i[8]*r+i[12])/a,y:(i[1]*t+i[5]*n+i[9]*r+i[13])/a,depth:a}}function te(e){let t=Math.hypot(e.right[0],e.right[2]);return[e.right[0]/t,0,e.right[2]/t]}var C=({across:e,turns:t},n,r)=>e??(t?n:r??n);function w(e,t,n){let r=Math.tan(e.fovY/2);return b([0,1,2].map(i=>e.forward[i]+e.right[i]*t*r*e.aspect+e.up[i]*n*r))}function T(e,t,n){let{window:r,eye:i}=e,a=(e,t,n)=>e+(t-e)*(n+1)/2,o=r?[a(r.left,r.right,t)-i[0],a(r.bottom,r.top,n)-i[1],-i[2]]:w(e,t,n);if(o[1]>=-1e-6)return null;let s=-e.eye[1]/o[1];return[e.eye[0]+o[0]*s,0,e.eye[2]+o[2]*s]}function E({eye:e,window:t,near:n=1,far:r=2e4}){let[i,a,o]=e,s=n/o,c=(t.left-i)*s,l=(t.right-i)*s,u=(t.bottom-a)*s,d=(t.top-a)*s;return{eye:e,window:t,right:[1,0,0],up:[0,1,0],forward:[0,0,-1],matrix:g([2*n/(l-c),0,0,0,0,2*n/(d-u),0,0,(l+c)/(l-c),(d+u)/(d-u),(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0],[1,0,0,0,0,1,0,0,0,0,1,0,-i,-a,-o,1])}}var D=[.3,.59,.11],O=e=>e.reduce((e,t,n)=>e+t*D[n],0),k=e=>{let t=O(e);return e.map(e=>e/t)},[ne,,A]=i,j={spring:{leaves:k(a),grass:k(a),much:[.3,.2]},autumn:{leaves:k(ne),shade:k(A),grass:k(n.autumn.tone),much:[.7,.42]},winter:{leaves:k(o.map((e,t)=>(e+s[t])/2)),grass:k([1.12,1.04,.66]),much:[.85,.9]}},M=[.06,.4],N=[-.02,.14],P=[.15,.5],F={from:[.28,.4],much:.6},I={from:[.01,.08],much:.85},L=([e,t],n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},R=(e,t,n)=>e.map((e,r)=>e+(t[r]-e)*n);function z(e,t,[n,r,i]){let[a,o,s]=e,c=Math.max(o,.001),l=O(e),u=L(M,(o-s)/c)*(1-L(N,(a-o)/c)),d=L(I.from,(Math.min(a,s)-o)/c)*I.much,f=F.much+(1-F.much)*L(F.from,(o-s)/c),p=(e,{leaves:n,shade:r=n,grass:i,much:a},o)=>R(e,R(R(r,n,L(P,l)),i,t).map(e=>e*l),u*o*(a[0]+(a[1]-a[0])*t));return R(p(p(p(e,j.spring,n),j.autumn,r*f),j.winter,i),j.winter.grass.map(e=>e*l),d*i)}var B=8;function V(e){let t=[0,1].map(()=>new Map),n=(n,r)=>{if(!t[r].has(n)){let i=[n>>10,n>>5&31,n&31].map(e=>(e+.5)*B/255),a=z(i,r,e);t[r].set(n,a.map((e,t)=>(e-i[t])*255))}return t[r].get(n)};return(e,t,r)=>{let i=e[t]/B<<10|e[t+1]/B<<5|e[t+2]/B,a=r<1?n(i,0):null,o=r>0?n(i,1):null;for(let n=0;n<3;n++)e[t+n]+=(a?a[n]*(1-r):0)+(o?o[n]*r:0)}}var H=e=>e.toFixed(4),U=e=>`vec3(${e.map(H).join(`, `)})`,W=e=>e.map(H).join(`, `),G=({leaves:e,shade:t=e,grass:n,much:r},i)=>`own = mix(own, light * mix(mix(${U(t)}, ${U(e)}, sunny), ${U(n)}, grass), leaf * ${i} * mix(${W(r)}, grass));`,K=`
uniform vec4 u_season;
vec3 inSeason(vec3 own, float alpha, float grass) {
    float most = max(own.g, 0.001), light = brightness(own), sunny = smoothstep(${W(P)}, light / max(alpha, 0.01));
    float leaf = smoothstep(${W(M)}, (own.g - own.b) / most) * (1.0 - smoothstep(${W(N)}, (own.r - own.g) / most));
    float blossom = smoothstep(${W(I.from)}, (min(own.r, own.b) - own.g) / most) * ${H(I.much)};
    float near = mix(${H(F.much)}, 1.0, smoothstep(${W(F.from)}, (own.g - own.b) / most));
    ${G(j.spring,`u_season.x`)}
    ${G(j.autumn,`u_season.y * near`)}
    ${G(j.winter,`u_season.z`)}
    return mix(own, light * ${U(j.winter.grass)}, blossom * u_season.z);
}`,re=e=>e*Math.PI/180,q=e=>Math.max(-1,Math.min(1,e));function J({alpha:e,beta:t,gamma:n}){let[r,i,a]=[e??0,t,n].map(re),[o,s,c,l,u,d]=[Math.cos(r),Math.sin(r),Math.cos(i),Math.sin(i),Math.cos(a),Math.sin(a)];return(e,t,n)=>[e*(o*u-s*l*d)-t*s*c+n*(o*d+s*l*u),e*(s*u+o*l*d)+t*o*c+n*(s*d-o*l*u),-e*c*d+t*l+n*c*u]}var ie=14,ae=.08,oe=8,se=e=>Math.sign(e)*q(Math.max(0,Math.abs(e)-ae)/.92);function ce(){let e=null;return(t,n,r=0)=>{let i=J(t),a=re(r),o=i(Math.cos(a),-Math.sin(a),0),s=i(Math.sin(a),Math.cos(a),0),c=i(0,0,1);e=e?.map((e,t)=>e+(c[t]-e)*Math.min(1,n/oe))??c;let l=Math.hypot(...e)||1;return[o,s].map(t=>se(Math.asin(q(-t.reduce((t,n,r)=>t+n*e[r]/l,0)))*180/Math.PI/ie))}}var le=5;function ue(){let e=[0,0],n=ce(),r=[0,0],i=0,a=(e,t)=>Math.max(-1,Math.min(1,e/t*2-1)),o=e=>{r=[a(e.clientX,window.innerWidth),-a(e.clientY,window.innerHeight)]},s=e=>{e.gamma!=null&&e.beta!=null&&(r=n(e,Math.min(1,(e.timeStamp-i)/1e3),screen.orientation?.angle??0),i=e.timeStamp)};return window.addEventListener(`pointermove`,o,{passive:!0}),window.addEventListener(`deviceorientation`,s,{passive:!0}),{at(n){for(let i of[0,1])e[i]+=((t()?0:r[i])-e[i])*Math.min(1,n*le);return e[0]},up:()=>e[1],stop(){window.removeEventListener(`pointermove`,o),window.removeEventListener(`deviceorientation`,s)}}}var de=96,et=160,tt=.95,nt=[`lamp`,`shine`,`star`,`firefly`,`dust`,`glint`,`flake`,`spark`,`drop`],rt=e=>({shines:nt.includes(e.kind),cells:Array.from({length:f[e.kind]},(t,n)=>d(e,e.kind===`shine`?et:de,n))});function it(t,n,{pointAt:r,depth:i,across:a}){let o=e(`scene`)>=3,s=m((typeof n==`string`?u[n]:n)??[]).map((e,t)=>({thing:e,key:`ambient${t}`,away:e.away??Math.min(...e.at.map(([e,t])=>i(e,t)))*tt,...rt(e)}));return e=>{for(let{thing:n,key:i,shines:c,away:l,cells:u}of s){let s=e===null||o?p(n):h(n,e);if(!s||s.show<=0){t.remove(i);continue}let d=n.size*a*l*s.size*(c?1:Math.min(1,s.show*1.2)),[f,m,g]=r(...s.at,l);t.sheet(i,{at:[f,m-d/2,g],width:d,height:d,picture:u[s.cell],shared:!0,glow:+!!c,haze:[0,0,0,c?1-s.show:0]})}}}var Y=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function at({reach:e,mist:t=null},n,r,i){if(!t)return Y(e[0],e[1],n);let[a,o,s,c]=t.field,l=Math.hypot(Math.max(a-r,r-s,0),Math.max(o-i,i-c,0)),u=Y(0,t.soft,l);return Y(e[0]+(t.near-e[0])*u,e[1]+(t.far-e[1])*u,n)}var ot=`
uniform vec3 u_sun, u_painted; // where the light comes from now, and where it came from in the painting
uniform vec4 u_lamp_at[3]; // place, reach
uniform vec3 u_lamp[3]; // colour times strength
uniform float u_lamps; // how many there are
uniform float u_white; // how much snow lies
float brightness(vec3 color) { return dot(color, vec3(0.3, 0.59, 0.11)); }
// A picture of the shape holds right and up; what is left of the length points towards the child.
vec3 facesOf(vec2 shape) { vec2 side = shape * 2.0 - 1.0; return vec3(side, sqrt(max(0.02, 1.0 - dot(side, side)))); }
// Snow lies on what faces up; a little of what is under it still shows.
vec3 snowed(vec3 color, vec3 own, vec3 faces, float alpha, vec3 light) {
    float lies = u_white * smoothstep(0.3, 0.75, faces.y);
    return mix(color, vec3(0.9, 0.94, 1.0) * light * (0.72 + 0.4 * brightness(own)) * alpha, lies * 0.88);
}
// Only what faces sideways changes with the sun: ground and sky have the colour of the hour already. What is bright does not burn out.
float turned(vec3 own, vec3 faces, float much) {
    float more = clamp(1.0 + 0.5 * much * faces.x * (u_sun.x - u_painted.x), 0.7, 1.4);
    return more > 1.0 ? 1.0 + (more - 1.0) * (1.0 - smoothstep(0.35, 0.95, brightness(own))) : more;
}
vec3 lamplight(vec3 own, vec3 faces, vec3 at) {
    vec3 sum = vec3(0.0);
    if (u_lamps < 0.5) return sum;
    for (int i = 0; i < 3; i++) {
        vec3 way = u_lamp_at[i].xyz - at;
        float far = length(way), share = far / u_lamp_at[i].w;
        sum += u_lamp[i] * max(0.0, 0.25 + 0.75 * dot(faces, way / max(far, 0.01))) / (1.0 + 3.0 * share * share);
    }
    return (own * 0.85 + 0.08) * sum * (1.0 - 0.6 * brightness(own));
}`,st=e=>{let t=Math.hypot(...e);return e.map(e=>e/t)},ct=(e,t=e)=>({sun:st(e),painted:st(t)});function lt(e,t,{sun:n,painted:r},i){let a=i.slice(0,3),o=Array.from({length:3},(e,t)=>a[t]??{at:[0,0,0],color:[0,0,0],strength:0,reach:1});e.uniform3f(t(`u_sun`),...n),e.uniform3f(t(`u_painted`),...r),e.uniform4fv(t(`u_lamp_at`),o.flatMap(({at:e,reach:t})=>[...e,t])),e.uniform3fv(t(`u_lamp`),o.flatMap(({color:e,strength:t})=>e.map(e=>e*t))),e.uniform1f(t(`u_lamps`),a.length)}var X=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define FINE highp
#else
#define FINE mediump
#endif`,ut=`
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_seen = u_projector * vec4(a_position, 1.0); }`,Z=`
uniform vec4 u_light;
vec3 lit(vec4 color, vec3 seen) { return min(mix(seen, vec3(dot(seen, vec3(0.3, 0.59, 0.11))), u_light.a) * u_light.rgb, color.a); }`,dt=`${X}
precision mediump float;
uniform sampler2D u_picture;
uniform FINE vec4 u_sheet;
uniform float u_fade;
${Z}
varying FINE vec4 v_seen;
void main() {
    FINE vec2 at = v_seen.xy / v_seen.w;
    // beside and above the picture it goes on as its own mirror image: a wide screen sees farther than the picture reaches
    FINE float down = abs(u_sheet.z - (at.y - u_sheet.w) / u_sheet.y);
    FINE float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge, from u_fade on
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(u_fade, u_fade + 0.2, down));
    gl_FragColor = vec4(lit(color, color.rgb), color.a);
}`,en=`
attribute vec2 a_corner; // x: from the left edge to the right one; y: 0 its lower edge, 0.5 the line of its feet, 1 its upper edge
uniform mat4 u_matrix;
uniform vec3 u_at, u_right;
uniform vec3 u_size; // width, height, share of the height that hangs below the feet
uniform vec4 u_lies; // where the eye is; and 1: the part under its feet lies level before them
varying vec2 v_uv;
varying vec3 v_at;
void main() {
    float up = a_corner.y < 0.25 ? 0.0 : a_corner.y < 0.75 ? u_size.z : 1.0;
    vec3 place = u_at + u_right * a_corner.x * u_size.x + vec3(0.0, 1.0, 0.0) * (up - u_size.z) * u_size.y;
    // Seen in the same spot, but a little over what the thing stands on instead of in it: that does not cover its shadow and its toes.
    if (u_lies.w > 0.5 && a_corner.y < 0.25 && u_size.z > 0.0) place = u_lies.xyz + (place - u_lies.xyz) * (u_lies.y - u_at.y - 0.03) / (u_lies.y - place.y);
    gl_Position = u_matrix * vec4(place, 1.0);
    v_uv = vec2(a_corner.x + 0.5, 1.0 - up);
    v_at = place;
}`,tn=`${X}
precision mediump float;
uniform sampler2D u_picture, u_shape;
uniform float u_shaped, u_much, u_side, u_tinted; // it has a form; how much light falls anew; -1: the picture is mirrored; 1: it is lit already and only takes on the colours of the place
uniform vec3 u_from_up, u_from_down, u_from_left, u_from_right;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
uniform vec4 u_foot; // share of its height, wobbles across, softness: over so much of it it runs out into the ground, not in a straight line; below the last share nothing is seen of it
uniform float u_blades; // it stands in grass: so many blades before its foot, from one side to the other
${Z}
${ot}
${K}
varying FINE vec2 v_uv;
varying vec3 v_at;
/** How much of this spot a row of blades hides. x: which blade; up: 0 at their roots, 1 where the highest one ends. Each has its own height, higher and lower ones stand together, and leans its own way. */
float blade(float x, float up) {
    float one = floor(x), left = 1.0 - up / (0.2 + (0.5 + 0.3 * sin(one * 0.83)) * fract(one * 0.618)), aside = (fract(one * 0.755 + 0.4) - 0.5) * 0.8 * (1.0 - left) * (1.0 - left);
    return left <= 0.0 ? 0.0 : 1.0 - smoothstep(0.32 * left, 0.32 * left + 0.16, abs(fract(x) - 0.5 - aside));
}
void main() {
    vec4 color = texture2D(u_picture, v_uv, -0.5); // a little sharper than the copies would be
    if (u_foot.x > 0.0) {
        float up = (1.0 - v_uv.y - u_foot.w) / u_foot.x, across = v_uv.x * u_foot.y, tuft = 0.5 + 0.3 * sin(across) + 0.2 * sin(across * 2.7 + 1.3);
        if (u_blades > 0.0) { if (up < 1.0) color *= smoothstep(0.0, 0.3, up) * (1.0 - max(blade(v_uv.x * u_blades, up), blade(v_uv.x * u_blades * 0.7 + 3.4, up * 1.3))); }
        else color *= smoothstep(0.0, u_foot.z, up - tuft * (1.0 - u_foot.z));
    }
    if (color.a < 0.02) discard;
    if (u_season.x + u_season.y + u_season.z > 0.0) color.rgb = inSeason(color.rgb, color.a, u_season.w);
    vec3 seen = color.rgb, lamps = vec3(0.0);
    if (u_much > 0.0) {
        vec3 faces = u_shaped > 0.5 ? facesOf(texture2D(u_shape, v_uv).rg) : normalize(vec3((v_uv.x - 0.5) * 1.5, (0.5 - v_uv.y) * 0.8, 0.8));
        faces.x *= u_side;
        vec2 to = u_shaped > 0.5 ? clamp(vec2(0.5) + faces.xy * 0.5 + (v_uv * vec2(1.0, -1.0) + vec2(-0.5, 0.5)) * 0.6, 0.0, 1.0) : vec2(v_uv.x, 1.0 - v_uv.y);
        seen *= (u_tinted > 0.5 ? 1.0 : turned(color.rgb, faces, u_much)) * mix(u_from_down, u_from_up, to.y) * mix(u_from_left, u_from_right, to.x);
        if (u_tinted < 0.5) lamps = lamplight(color.rgb, faces, v_at) * color.a;
    }
    vec3 shown = lit(color, mix(seen, u_haze.rgb * color.a, u_haze.a));
    if (u_white > 0.0) shown = snowed(shown, color.rgb, facesOf(texture2D(u_shape, v_uv).rg), color.a, u_light.rgb);
    gl_FragColor = vec4(min(shown + lamps, color.a), color.a * (1.0 - u_glow));
}`,nn=`
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
varying vec2 v_uv;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_uv = a_uv; }`,rn=`${X}
precision mediump float;
uniform sampler2D u_picture;
${Z}
varying FINE vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(lit(color, color.rgb), color.a); }`,an=`
attribute vec3 a_position;
attribute vec2 a_uv;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_move;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec3 v_at;
void main() { v_at = a_position + u_move; gl_Position = u_matrix * vec4(v_at, 1.0); v_uv = a_uv; v_color = a_color; v_far = gl_Position.w; }`,on=`${X}
precision mediump float;
uniform sampler2D u_picture;
uniform vec3 u_haze;
uniform vec2 u_air;
uniform vec4 u_field;
uniform vec3 u_mist;
uniform float u_solid; // what is more see-through than this is not there
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
${Z}

uniform vec4 u_forms;
uniform FINE vec2 u_step;
uniform vec3 u_eye;
uniform sampler2D u_shape; // which way every spot faces, and in blue how much it shines by itself, where the painting has such a picture (scripts/shape-places.py)
uniform float u_shaped; // 1: it has one. Then the painting is as it was painted while the sun stands where the painter had it, and is lit anew when it does not
uniform float u_pulse; // how strongly what shines by itself does so right now, around 1
${ot}
float high(FINE vec2 uv) { return brightness(texture2D(u_picture, uv).rgb); }
vec3 formed(vec4 color, FINE vec2 uv, vec3 at) {
    if (u_forms.x <= 0.0) return color.rgb;
    if (u_shaped > 0.5) {
        vec3 faces = facesOf(texture2D(u_shape, uv).rg);
        float spark = pow(max(0.0, dot(faces, normalize(u_sun + normalize(u_eye - at)))), u_forms.z), bright = brightness(color.rgb) / max(color.a, 0.01);
        return color.rgb * turned(color.rgb, faces, u_forms.x) + color.a * u_forms.y * spark * smoothstep(0.1, 0.5, bright) * (1.0 - bright);
    }
    FINE vec2 x = vec2(u_step.x, 0.0), y = vec2(0.0, u_step.y);
    vec3 normal = normalize(vec3((vec2(high(uv - x), high(uv + y)) - vec2(high(uv + x), high(uv - y))) * u_forms.x, 1.0));
    float shine = pow(max(0.0, dot(normal, normalize(u_sun + normalize(u_eye - at)))), u_forms.z);
    return color.rgb * (1.0 + clamp(dot(normal, u_sun) - u_sun.z, -0.34, 0.42)) + color.a * u_forms.y * shine * smoothstep(0.3, 0.75, dot(color.rgb, vec3(0.3, 0.59, 0.11)));
}
${K}
varying FINE vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec3 v_at;
void main() {
    vec4 color = texture2D(u_picture, v_uv) * v_color;
    if (color.a < u_solid) discard;
    if (u_season.x + u_season.y + u_season.z > 0.0) color.rgb = inSeason(color.rgb, color.a, 1.0 - smoothstep(0.3, 1.0, v_at.y)); // near the ground it is grass;
    vec3 seen = lit(color, formed(color, v_uv, v_at));
    if (u_shaped > 0.5 && u_forms.x > 0.0) {
        vec3 shape = texture2D(u_shape, v_uv).rgb;
        vec3 faces = facesOf(shape.rg);
        if (u_white > 0.0) seen = snowed(seen, color.rgb, faces, color.a, u_light.rgb);
        seen = mix(seen + lamplight(color.rgb, faces, v_at) * color.a, color.rgb * u_pulse, shape.b);
    }
    vec2 reach = mix(u_air, u_mist.xy, smoothstep(0.0, u_mist.z, length(max(max(u_field.xy - v_at.xz, v_at.xz - u_field.zw), 0.0))));
    gl_FragColor = vec4(mix(seen, u_haze * color.a * (1.0 - u_glow), smoothstep(reach.x, reach.y, v_far)), color.a * (1.0 - u_glow));
}`,sn=[`round`,`tint`],cn=24,ln=[0,0,0,0],un=1.5,dn=Object.fromEntries([`up`,`down`,`left`,`right`].map(e=>[e,[1,1,1]])),er=[1,1,1,0],Q=([e,t,n,r=0])=>[e,t,n,r];function $(e,t,n){let r=e.createProgram(),i=[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]].map(([t,n])=>{let i=e.createShader(t);return e.shaderSource(i,n),e.compileShader(i),e.attachShader(r,i),i});e.linkProgram(r);let a=new Map,o=(e,t)=>(a.has(e)||a.set(e,t()),a.get(e));return{made:r,shaders:i,uniform:t=>o(t,()=>e.getUniformLocation(r,t)),attribute:t=>o(t,()=>e.getAttribLocation(r,t))}}function tr(e,t){let n=new Map;return(r,i,a,o,s)=>{let c=n.get(r);if(!c)n.set(r,[i,a,o,s]);else if(c[0]===i&&c[1]===a&&c[2]===o&&c[3]===s)return;else c[0]=i,c[1]=a,c[2]=o,c[3]=s;a===void 0?e.uniform1f(t.uniform(r),i):e.uniform4f(t.uniform(r),i,a,o,s)}}function nr(e,{made:t,shaders:n}){if(!(e.isContextLost()||e.getProgramParameter(t,e.LINK_STATUS)))throw Error([...n.map(t=>e.getShaderInfoLog(t)),e.getProgramInfoLog(t)].filter(Boolean).join(`
`))}var rr=640,ir=4,ar=15,or=4e3;function sr(e,{patient:t=!1}={}){let n={alpha:!0,premultipliedAlpha:!0,antialias:!0},i=e.getContext(`webgl2`,n),a=i??e.getContext(`webgl`,n);if(!a)return null;let o=a.getParameter(a.SAMPLES),s=t&&a.getExtension(`KHR_parallel_shader_compile`),u=$(a,ut,dt),d=$(a,nn,rn),f=$(a,en,tn),p=$(a,an,on),m=[u,d,f,p];if(!t)for(let e of m.slice(0,3))nr(a,e);let h=!1,g=t,_=null,v=!1,y=[],b=new WeakSet,x=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,x),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,.5,.5,.5,-.5,1,.5,1]),a.STATIC_DRAW);let S=new Map,w=new Map,T=new Map,E=new Map,D=new Map,O=e=>D.get(e)??D.set(e,H(e)).get(e),k=new Map,ne=e=>k.get(e)??k.set(e,l(e)).get(e),A=null,j=null,M=er,N={color:[1,1,1],reach:[1e6,1e7]},P=null,F=dn,I=[],L=1,R=0,z=r;function B({made:e,picture:t,small:n}){a.bindTexture(a.TEXTURE_2D,e),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,a.RGBA,a.UNSIGNED_BYTE,t),n&&a.generateMipmap(a.TEXTURE_2D)}let V=e=>{let t=y.findIndex(t=>t.made===e);t>=0&&y.splice(t,1)};function H(e,t=!1,n=t){let r=a.createTexture(),i={made:r,picture:e,small:t};return t&&b.add(r),a.bindTexture(a.TEXTURE_2D,r),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,t?a.LINEAR_MIPMAP_LINEAR:a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,n?a.REPEAT:a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,n?a.REPEAT:a.CLAMP_TO_EDGE),g?y.push(i):B(i),r}let U=e=>e>0&&!(e&e-1),W=e=>{let t=U(e.width)&&U(e.height);return H(e,t||!!i&&Math.max(e.width,e.height)<=rr,t)};function G(){for(let e of m)nr(a,e);for(h=!0;y.length;)B(y.shift());g=!1}let K=e=>(D.has(e)||D.set(e,W(e)),D.get(e));function re(){if(!T.size)return;a.useProgram(p.made),a.uniformMatrix4fv(p.uniform(`u_matrix`),!1,A.matrix),a.uniform3f(p.uniform(`u_haze`),...N.color),a.uniform2f(p.uniform(`u_air`),...N.reach),a.uniform4f(p.uniform(`u_field`),...N.mist?.field??[0,0,0,0]),a.uniform3f(p.uniform(`u_mist`),...N.mist?[N.mist.near,N.mist.far,N.mist.soft]:[...N.reach,1]);let e=P&&c()!==`light`;e&&(lt(a,p.uniform,P,I),a.uniform3f(p.uniform(`u_eye`),...A.eye),a.uniform1i(p.uniform(`u_shape`),1),a.uniform1f(p.uniform(`u_pulse`),L),a.uniform1f(p.uniform(`u_white`),R)),a.enable(a.DEPTH_TEST);let t=[[`a_position`,3,0],[`a_uv`,2,12],[`a_color`,4,20]].map(([e,t,n])=>[p.attribute(e),t,n]);for(let[e]of t)a.enableVertexAttribArray(e);let n=[...T.values()].filter(e=>e.at),i=n.some(e=>e.edges),s=n.some(e=>e.front||e.back);for(let[c,l,u]of i||s?[[!1,!1],[!0,!1],[!1,!0],[!1,!0,!0]]:[[!1,!1],[!0,!1]]){s&&l&&!u&&(a.depthMask(!0),a.clear(a.DEPTH_BUFFER_BIT)),a.depthFunc(c?a.LEQUAL:a.LESS),a.depthMask(!c&&(!l||!!u)),a.colorMask(!u,!u,!u,!u),u&&o>1&&a.enable(a.SAMPLE_ALPHA_TO_COVERAGE),a.uniform1f(p.uniform(`u_solid`),u?o>1?.1:.5:0);for(let i of n)if(i.soft===c&&i.edges===l){a.uniform4f(p.uniform(`u_light`),...i.glow?er:i.light??M),a.uniform1f(p.uniform(`u_glow`),+!!i.glow),a.uniform4f(p.uniform(`u_season`),...i.glow?r:z),a.uniform3f(p.uniform(`u_move`),...i.at),a.uniform4f(p.uniform(`u_forms`),...e&&!i.glow&&!u?P.how:ln),a.uniform2f(p.uniform(`u_step`),...i.step),a.uniform1f(p.uniform(`u_shaped`),+!!i.shape),i.shape&&e&&(a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,i.shape),a.activeTexture(a.TEXTURE0)),a.bindTexture(a.TEXTURE_2D,i.texture),a.bindBuffer(a.ARRAY_BUFFER,i.buffer);for(let[e,n,r]of t)a.vertexAttribPointer(e,n,a.FLOAT,!1,36,r);a.drawArrays(a.TRIANGLES,0,i.count)}}a.disable(a.SAMPLE_ALPHA_TO_COVERAGE),a.depthFunc(a.LESS),a.depthMask(!0),a.colorMask(!0,!0,!0,!0);for(let[e]of t)a.disableVertexAttribArray(e)}function q(){a.useProgram(u.made),a.uniformMatrix4fv(u.uniform(`u_matrix`),!1,A.matrix),a.uniform4f(u.uniform(`u_light`),...M),a.depthMask(!0),a.enable(a.DEPTH_TEST);let e=u.attribute(`a_position`);for(let t of S.values()){let{sheet:n}=t.projector;a.uniformMatrix4fv(u.uniform(`u_projector`),!1,t.projector.view.matrix),a.uniform4f(u.uniform(`u_sheet`),n.width,n.height,n.floor,n.lineY),a.uniform1f(u.uniform(`u_fade`),t.projector.fade??.8),a.bindTexture(a.TEXTURE_2D,t.texture),a.bindBuffer(a.ARRAY_BUFFER,t.buffer),a.enableVertexAttribArray(e),a.vertexAttribPointer(e,3,a.FLOAT,!1,0,0),a.drawArrays(a.TRIANGLE_STRIP,0,4)}}function J(){a.useProgram(d.made),a.uniformMatrix4fv(d.uniform(`u_matrix`),!1,A.matrix),a.depthMask(!0),a.enable(a.DEPTH_TEST);let e=d.attribute(`a_position`),t=d.attribute(`a_uv`);for(let n of w.values())a.uniform4f(d.uniform(`u_light`),...n.light??M),a.bindTexture(a.TEXTURE_2D,n.texture),a.bindBuffer(a.ARRAY_BUFFER,n.buffer),a.enableVertexAttribArray(e),a.enableVertexAttribArray(t),a.vertexAttribPointer(e,3,a.FLOAT,!1,20,0),a.vertexAttribPointer(t,2,a.FLOAT,!1,20,12),a.drawArrays(a.TRIANGLE_STRIP,0,4);a.disableVertexAttribArray(t)}function ie(e){a.useProgram(f.made),a.uniformMatrix4fv(f.uniform(`u_matrix`),!1,A.matrix);let t=te(A);a.bindBuffer(a.ARRAY_BUFFER,x);let n=f.attribute(`a_corner`);a.enableVertexAttribArray(n),a.vertexAttribPointer(n,2,a.FLOAT,!1,0,0),a.depthMask(!1);let i=!e&&P&&c()!==`light`;if(i){lt(a,f.uniform,P,I),a.uniform1i(f.uniform(`u_shape`),1);for(let[e,t]of Object.entries(F))a.uniform3f(f.uniform(`u_from_${e}`),...t)}let o=!e&&[...T.values()].some(e=>e.front&&e.at),s=[],l=tr(a,f),[u,d,p]=A.eye;for(let t of E.values())(!e||t.always)&&s.push({one:t,depth:ee(A,t.at).depth});s.sort((e,t)=>e.one.over-t.one.over||t.depth-e.depth);let m=null;for(let{one:e,depth:n}of s){e.over||e.onTop&&!o?a.disable(a.DEPTH_TEST):a.enable(a.DEPTH_TEST);let s=N.mist&&!e.haze[3]&&!e.glow&&!e.over;a.uniform3f(f.uniform(`u_at`),...e.at),a.uniform3f(f.uniform(`u_right`),...C(e,t,j)),a.uniform3f(f.uniform(`u_size`),e.width,e.height,e.below),l(`u_lies`,u,d,p,+!!e.lies),s?l(`u_haze`,N.color[0],N.color[1],N.color[2],at(N,n,e.at[0],e.at[2])):l(`u_haze`,e.haze[0],e.haze[1],e.haze[2],e.haze[3]),l(`u_glow`,e.glow),a.uniform4f(f.uniform(`u_foot`),e.foot/e.height,e.width*9,e.soft,e.cut),l(`u_blades`,e.tufts?Math.abs(e.width)*cn:0);let c=e.glow?er:e.light??M,h=e.grown?z:r;l(`u_light`,c[0],c[1],c[2],c[3]),l(`u_much`,i&&e.form?P.how[0]:0),l(`u_shaped`,+!!e.shape),l(`u_tinted`,+(e.form===`tint`)),l(`u_white`,i&&e.outside&&e.shape?R:0),l(`u_season`,h[0],h[1],h[2],+(e.grown===`grass`)),l(`u_side`,Math.sign(e.width)),e.shape&&i&&(a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,e.shape),a.activeTexture(a.TEXTURE0)),e.texture!==m&&(m=e.texture,a.bindTexture(a.TEXTURE_2D,m)),a.drawArrays(a.TRIANGLE_STRIP,0,6)}a.depthMask(!0)}return{look(e){A=e},rest(e){j=e&&te(e)},light(e){M=Q(e)},forms({sun:e,painted:t=e,deep:n,sheen:r=0,gloss:i=20}){P={...ct(e,t),how:[n,r,i,0]}},around(e){F=e},snow(e){R=e},season(e){z=e},lamps(e,t=1){I=e,L=t},surface(e,t,n,r){let i=S.get(e)?.buffer??a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,i),a.bufferData(a.ARRAY_BUFFER,new Float32Array(t.flat()),a.STATIC_DRAW),S.set(e,{buffer:i,texture:O(n),projector:r})},panel(e,t,n,[r,i,o,s]=[0,0,1,1]){let c=[[r,s],[o,s],[r,i],[o,i]],l=w.get(e)?.buffer??a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,l),a.bufferData(a.ARRAY_BUFFER,new Float32Array(t.flatMap((e,t)=>[...e,...c[t]])),a.STATIC_DRAW),w.set(e,{buffer:l,texture:O(n),light:w.get(e)?.light??null})},mesh(e,{positions:t,uvs:n,colors:r},i,{soft:o=!1,edges:s=!1,front:c=!1,back:l=!1,glow:u=!1,plain:d=!1,shape:f=null}={}){!g&&!h&&(nr(a,p),h=!0);let m=t.length/3,_=new Float32Array(m*9);for(let e=0,i=0;e<m;e++){for(let n=0;n<3;n++)_[i++]=t[e*3+n];for(let t=0;t<2;t++)_[i++]=n[e*2+t];for(let t=0;t<4;t++)_[i++]=r?r[e*4+t]:1}let v=T.get(e),y=v?.buffer??a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,y),a.bufferData(a.ARRAY_BUFFER,_,a.STATIC_DRAW);let[b,x]=ne(i);T.set(e,{step:d?[0,0]:[un/b,un/x],shape:f&&K(f),buffer:y,count:m,soft:o,edges:s,front:c,back:l,glow:u,at:v?.at??[0,0,0],light:v?.light??null,texture:K(i)})},move(e,t){let n=T.get(e);n&&(n.at=t)},lightOn(e,t){let n=T.get(e)??w.get(e);n&&(n.light=t&&Q(t))},air(e,t,n,r=null){N={color:e,reach:[t,n],mist:r}},sheet(e,{at:t,width:n,height:r,below:o=0,picture:s,onTop:c=!1,always:l=!1,haze:u=[0,0,0,0],glow:d=0,foot:f=0,cut:p=0,tufts:m=!1,soft:h=.7,light:g=null,shared:_=!1,form:v=null,over:y=!1,turn:b=null,turns:x=!1,outside:S=!1,grown:ee=null,lies:te=!1}){let C=E.get(e),w=_?K(s):C?.picture===s?C.texture:H(s,!!i,!1);C&&C.texture!==w&&!C.shared&&(V(C.texture),a.deleteTexture(C.texture)),E.set(e,{at:t,width:n,height:r,below:o,picture:s,onTop:c,always:l,haze:u,glow:d,foot:f,cut:p,tufts:m,soft:h,light:g&&Q(g),shared:_,over:y,across:b===null?null:[Math.cos(b),0,-Math.sin(b)],turns:x,outside:S,grown:ee,lies:te,form:v,shape:v&&!sn.includes(v)?O(v):null,texture:w})},remove(e){let t=E.get(e);t&&!t.shared&&(V(t.texture),a.deleteTexture(t.texture)),E.delete(e);for(let t of[w,T]){let n=t.get(e);n&&(a.deleteBuffer(n.buffer),t.delete(e))}},forget(e){let t=D.get(e);t&&(V(t),a.deleteTexture(t),D.delete(e),k.delete(e))},repaint(e){let t=E.get(e);t&&(V(t.texture),a.bindTexture(a.TEXTURE_2D,t.texture),b.delete(t.texture)&&a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,a.RGBA,a.UNSIGNED_BYTE,t.picture))},ready(){return _??=new Promise(e=>{let t=performance.now(),n=t=>{g=!1,e(t)};setTimeout(function e(){if(v||a.isContextLost())return n(!1);let r=performance.now();for(;y.length&&(B(y.shift()),!(performance.now()-r>=ir)););if(!(!s||r-t>or||m.every(e=>a.getProgramParameter(e.made,s.COMPLETION_STATUS_KHR)))||y.length)return void setTimeout(e,y.length?0:ar);try{G()}catch(e){return console.warn(e),n(!1)}return n(!0)},0)})},draw(t=!1){A&&(g&&G(),a.viewport(0,0,e.width,e.height),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),t||(J(),q(),re()),ie(t))},dispose(){v=!0,a.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{J as a,S as c,w as d,E as f,ue as i,T as l,it as n,z as o,rt as r,V as s,sr as t,ee as u};