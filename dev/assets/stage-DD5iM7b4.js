import{Sc as e,c as t,d as n,f as r,jo as i,m as a,p as o,u as s,xc as c}from"./index-B4HJqdP3.js";import{r as l}from"./unpacked-D-LA39b9.js";import{i as u,m as d,o as f,t as p,u as m}from"./now-BZrjG0sZ.js";function h(e,t){let n=Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++){let a=0;for(let n=0;n<4;n++)a+=e[n*4+i]*t[r*4+n];n[r*4+i]=a}return n}var g=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],_=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],v=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],y=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function b(e,t){let n=y(g(e,t)),r=y(_([0,1,0],n)),i=_(n,r);return[r[0],i[0],n[0],0,r[1],i[1],n[1],0,r[2],i[2],n[2],0,-v(r,e),-v(i,e),-v(n,e),1]}function x({eye:e,target:t,fovY:n,aspect:r,near:i=.1,far:a=200}){let o=y(g(t,e)),s=y(_(o,[0,1,0]));return{eye:e,target:t,fovY:n,aspect:r,forward:o,right:s,up:_(s,o),matrix:h(function(e,t,n,r){let i=1/Math.tan(e/2),a=n-r;return[i/t,0,0,0,0,i,0,0,0,0,(r+n)/a,-1,0,0,2*r*n/a,0]}(n,r,i,a),b(e,t))}}function S(e,[t,n,r]){let i=e.matrix,a=i[3]*t+i[7]*n+i[11]*r+i[15];return{x:(i[0]*t+i[4]*n+i[8]*r+i[12])/a,y:(i[1]*t+i[5]*n+i[9]*r+i[13])/a,depth:a}}function C(e){let t=Math.hypot(e.right[0],e.right[2]);return[e.right[0]/t,0,e.right[2]/t]}var ee=({across:e,turns:t},n,r)=>e??(t?n:r??n);function w(e,t,n){let r=Math.tan(e.fovY/2);return y([0,1,2].map(i=>e.forward[i]+e.right[i]*t*r*e.aspect+e.up[i]*n*r))}function T(e,t,n){let{window:r,eye:i}=e,a=(e,t,n)=>e+(t-e)*(n+1)/2,o=r?[a(r.left,r.right,t)-i[0],a(r.bottom,r.top,n)-i[1],-i[2]]:w(e,t,n);if(o[1]>=-1e-6)return null;let s=-e.eye[1]/o[1];return[e.eye[0]+o[0]*s,0,e.eye[2]+o[2]*s]}function E({eye:e,window:t,near:n=1,far:r=2e4}){let[i,a,o]=e,s=n/o,c=(t.left-i)*s,l=(t.right-i)*s,u=(t.bottom-a)*s,d=(t.top-a)*s;return{eye:e,window:t,right:[1,0,0],up:[0,1,0],forward:[0,0,-1],matrix:h([2*n/(l-c),0,0,0,0,2*n/(d-u),0,0,(l+c)/(l-c),(d+u)/(d-u),(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0],[1,0,0,0,0,1,0,0,0,0,1,0,-i,-a,-o,1])}}var D=[.3,.59,.11],O=e=>e.reduce((e,t,n)=>e+t*D[n],0),k=e=>{let t=O(e);return e.map(e=>e/t)},[A,,te]=r,j={spring:{leaves:k(a),grass:k(a),much:[.3,.2]},autumn:{leaves:k(A),shade:k(te),grass:k(t.autumn.tone),much:[.7,.42]},winter:{leaves:k(o.map((e,t)=>(e+s[t])/2)),grass:k([1.12,1.04,.66]),much:[.85,.9]}},M=[.06,.4],N=[-.02,.14],P=[.15,.5],F={from:[.28,.4],much:.6},I={from:[.01,.08],much:.85},L=([e,t],n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},R=(e,t,n)=>e.map((e,r)=>e+(t[r]-e)*n);function z(e,t,[n,r,i]){let[a,o,s]=e,c=Math.max(o,.001),l=O(e),u=L(M,(o-s)/c)*(1-L(N,(a-o)/c)),d=L(I.from,(Math.min(a,s)-o)/c)*I.much,f=F.much+(1-F.much)*L(F.from,(o-s)/c),p=(e,{leaves:n,shade:r=n,grass:i,much:a},o)=>R(e,R(R(r,n,L(P,l)),i,t).map(e=>e*l),u*o*(a[0]+(a[1]-a[0])*t));return R(p(p(p(e,j.spring,n),j.autumn,r*f),j.winter,i),j.winter.grass.map(e=>e*l),d*i)}var B=8;function V(e){let t=[0,1].map(()=>new Map),n=(n,r)=>{if(!t[r].has(n)){let i=[n>>10,n>>5&31,n&31].map(e=>(e+.5)*B/255),a=z(i,r,e);t[r].set(n,a.map((e,t)=>(e-i[t])*255))}return t[r].get(n)};return(e,t,r)=>{let i=e[t]/B<<10|e[t+1]/B<<5|e[t+2]/B,a=r<1?n(i,0):null,o=r>0?n(i,1):null;for(let n=0;n<3;n++)e[t+n]+=(a?a[n]*(1-r):0)+(o?o[n]*r:0)}}var H=e=>e.toFixed(4),U=e=>`vec3(${e.map(H).join(`, `)})`,W=e=>e.map(H).join(`, `),G=({leaves:e,shade:t=e,grass:n,much:r},i)=>`own = mix(own, light * mix(mix(${U(t)}, ${U(e)}, sunny), ${U(n)}, grass), leaf * ${i} * mix(${W(r)}, grass));`,K=`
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
}`,q=e=>e*Math.PI/180,J=e=>Math.max(-1,Math.min(1,e));function Y({alpha:e,beta:t,gamma:n}){let[r,i,a]=[e??0,t,n].map(q),[o,s,c,l,u,d]=[Math.cos(r),Math.sin(r),Math.cos(i),Math.sin(i),Math.cos(a),Math.sin(a)];return(e,t,n)=>[e*(o*u-s*l*d)-t*s*c+n*(o*d+s*l*u),e*(s*u+o*l*d)+t*o*c+n*(s*d-o*l*u),-e*c*d+t*l+n*c*u]}var ne=14,re=.08,ie=8,ae=e=>Math.sign(e)*J(Math.max(0,Math.abs(e)-re)/.92);function oe(){let e=null;return(t,n,r=0)=>{let i=Y(t),a=q(r),o=i(Math.cos(a),-Math.sin(a),0),s=i(Math.sin(a),Math.cos(a),0),c=i(0,0,1);e=e?.map((e,t)=>e+(c[t]-e)*Math.min(1,n/ie))??c;let l=Math.hypot(...e)||1;return[o,s].map(t=>ae(Math.asin(J(-t.reduce((t,n,r)=>t+n*e[r]/l,0)))*180/Math.PI/ne))}}var se=5;function ce(){let e=[0,0],t=oe(),n=[0,0],r=0,a=(e,t)=>Math.max(-1,Math.min(1,e/t*2-1)),o=e=>{n=[a(e.clientX,window.innerWidth),-a(e.clientY,window.innerHeight)]},s=e=>{e.gamma!=null&&e.beta!=null&&(n=t(e,Math.min(1,(e.timeStamp-r)/1e3),screen.orientation?.angle??0),r=e.timeStamp)};return window.addEventListener(`pointermove`,o,{passive:!0}),window.addEventListener(`deviceorientation`,s,{passive:!0}),{at(t){for(let r of[0,1])e[r]+=((i()?0:n[r])-e[r])*Math.min(1,t*se);return e[0]},up:()=>e[1],stop(){window.removeEventListener(`pointermove`,o),window.removeEventListener(`deviceorientation`,s)}}}var le=96,ue=160,de=.95,et=[`lamp`,`shine`,`star`,`firefly`,`dust`,`glint`,`flake`,`spark`,`drop`],tt=e=>({shines:et.includes(e.kind),cells:Array.from({length:f[e.kind]},(t,n)=>u(e,e.kind===`shine`?ue:le,n))});function nt(e,t,{pointAt:n,depth:r,across:i}){if(c(`scene`)>=3)return()=>{};let a=p((typeof t==`string`?d[t]:t)??[]).map((e,t)=>({thing:e,key:`ambient${t}`,away:e.away??Math.min(...e.at.map(([e,t])=>r(e,t)))*de,...tt(e)}));return t=>{for(let{thing:r,key:o,shines:s,away:c,cells:l}of a){let a=t===null?null:m(r,t);if(!a||a.show<=0){e.remove(o);continue}let u=r.size*i*c*a.size*(s?1:Math.min(1,a.show*1.2)),[d,f,p]=n(...a.at,c);e.sheet(o,{at:[d,f-u/2,p],width:u,height:u,picture:l[a.cell],shared:!0,glow:+!!s,haze:[0,0,0,s?1-a.show:0]})}}}var X=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function rt({reach:e,mist:t=null},n,r,i){if(!t)return X(e[0],e[1],n);let[a,o,s,c]=t.field,l=Math.hypot(Math.max(a-r,r-s,0),Math.max(o-i,i-c,0)),u=X(0,t.soft,l);return X(e[0]+(t.near-e[0])*u,e[1]+(t.far-e[1])*u,n)}var it=`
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
}`,at=e=>{let t=Math.hypot(...e);return e.map(e=>e/t)},ot=(e,t=e)=>({sun:at(e),painted:at(t)});function st(e,t,{sun:n,painted:r},i){let a=i.slice(0,3),o=Array.from({length:3},(e,t)=>a[t]??{at:[0,0,0],color:[0,0,0],strength:0,reach:1});e.uniform3f(t(`u_sun`),...n),e.uniform3f(t(`u_painted`),...r),e.uniform4fv(t(`u_lamp_at`),o.flatMap(({at:e,reach:t})=>[...e,t])),e.uniform3fv(t(`u_lamp`),o.flatMap(({color:e,strength:t})=>e.map(e=>e*t))),e.uniform1f(t(`u_lamps`),a.length)}var ct=`
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_seen = u_projector * vec4(a_position, 1.0); }`,Z=`
uniform vec4 u_light;
vec3 lit(vec4 color, vec3 seen) { return min(mix(seen, vec3(dot(seen, vec3(0.3, 0.59, 0.11))), u_light.a) * u_light.rgb, color.a); }`,lt=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_sheet;
uniform float u_fade;
${Z}
varying vec4 v_seen;
void main() {
    vec2 at = v_seen.xy / v_seen.w;
    // beside and above the picture it goes on as its own mirror image: a wide screen sees farther than the picture reaches
    float down = abs(u_sheet.z - (at.y - u_sheet.w) / u_sheet.y);
    float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge, from u_fade on
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(u_fade, u_fade + 0.2, down));
    gl_FragColor = vec4(lit(color, color.rgb), color.a);
}`,ut=`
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
}`,dt=`
precision mediump float;
uniform sampler2D u_picture, u_shape;
uniform float u_shaped, u_much, u_side, u_tinted; // it has a form; how much light falls anew; -1: the picture is mirrored; 1: it is lit already and only takes on the colours of the place
uniform vec3 u_from_up, u_from_down, u_from_left, u_from_right;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
uniform vec4 u_foot; // share of its height, wobbles across, softness: over so much of it it runs out into the ground, not in a straight line; below the last share nothing is seen of it
${Z}
${it}
${K}
varying vec2 v_uv;
varying vec3 v_at;
void main() {
    vec4 color = texture2D(u_picture, v_uv, -0.5); // a little sharper than the copies would be
    if (u_foot.x > 0.0) {
        float across = v_uv.x * u_foot.y, tuft = 0.5 + 0.3 * sin(across) + 0.2 * sin(across * 2.7 + 1.3);
        color *= smoothstep(0.0, u_foot.z, (1.0 - v_uv.y - u_foot.w) / u_foot.x - tuft * (1.0 - u_foot.z));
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
}`,en=`
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
varying vec2 v_uv;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_uv = a_uv; }`,tn=`
precision mediump float;
uniform sampler2D u_picture;
${Z}
varying vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(lit(color, color.rgb), color.a); }`,nn=`
attribute vec3 a_position;
attribute vec2 a_uv;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_move;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec3 v_at;
void main() { v_at = a_position + u_move; gl_Position = u_matrix * vec4(v_at, 1.0); v_uv = a_uv; v_color = a_color; v_far = gl_Position.w; }`,rn=`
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
uniform vec2 u_step;
uniform vec3 u_eye;
uniform sampler2D u_shape; // which way every spot faces, and in blue how much it shines by itself, where the painting has such a picture (scripts/shape-places.py)
uniform float u_shaped; // 1: it has one. Then the painting is as it was painted while the sun stands where the painter had it, and is lit anew when it does not
uniform float u_pulse; // how strongly what shines by itself does so right now, around 1
${it}
float high(vec2 uv) { return brightness(texture2D(u_picture, uv).rgb); }
vec3 formed(vec4 color, vec2 uv, vec3 at) {
    if (u_forms.x <= 0.0) return color.rgb;
    if (u_shaped > 0.5) {
        vec3 faces = facesOf(texture2D(u_shape, uv).rg);
        float spark = pow(max(0.0, dot(faces, normalize(u_sun + normalize(u_eye - at)))), u_forms.z), bright = brightness(color.rgb) / max(color.a, 0.01);
        return color.rgb * turned(color.rgb, faces, u_forms.x) + color.a * u_forms.y * spark * smoothstep(0.1, 0.5, bright) * (1.0 - bright);
    }
    vec2 x = vec2(u_step.x, 0.0), y = vec2(0.0, u_step.y);
    vec3 normal = normalize(vec3((vec2(high(uv - x), high(uv + y)) - vec2(high(uv + x), high(uv - y))) * u_forms.x, 1.0));
    float shine = pow(max(0.0, dot(normal, normalize(u_sun + normalize(u_eye - at)))), u_forms.z);
    return color.rgb * (1.0 + clamp(dot(normal, u_sun) - u_sun.z, -0.34, 0.42)) + color.a * u_forms.y * shine * smoothstep(0.3, 0.75, dot(color.rgb, vec3(0.3, 0.59, 0.11)));
}
${K}
varying vec2 v_uv;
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
}`,an=[`round`,`tint`],on=[0,0,0,0],sn=1.5,cn=Object.fromEntries([`up`,`down`,`left`,`right`].map(e=>[e,[1,1,1]])),Q=[1,1,1,0],ln=([e,t,n,r=0])=>[e,t,n,r];function $(e,t,n){let r=e.createProgram(),i=[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]].map(([t,n])=>{let i=e.createShader(t);return e.shaderSource(i,n),e.compileShader(i),e.attachShader(r,i),i});e.linkProgram(r);let a=new Map,o=(e,t)=>(a.has(e)||a.set(e,t()),a.get(e));return{made:r,shaders:i,uniform:t=>o(t,()=>e.getUniformLocation(r,t)),attribute:t=>o(t,()=>e.getAttribLocation(r,t))}}function un(e,{made:t,shaders:n}){if(!(e.isContextLost()||e.getProgramParameter(t,e.LINK_STATUS)))throw Error([...n.map(t=>e.getShaderInfoLog(t)),e.getProgramInfoLog(t)].filter(Boolean).join(`
`))}var dn=4,er=15,tr=4e3;function nr(t,{patient:r=!1}={}){let i={alpha:!0,premultipliedAlpha:!0,antialias:!0},a=t.getContext(`webgl2`,i),o=a??t.getContext(`webgl`,i);if(!o)return null;let s=o.getParameter(o.SAMPLES),c=r&&o.getExtension(`KHR_parallel_shader_compile`),u=$(o,ct,lt),d=$(o,en,tn),f=$(o,ut,dt),p=$(o,nn,rn),m=[u,d,f,p];if(!r)for(let e of m.slice(0,3))un(o,e);let h=!1,g=r,_=null,v=!1,y=[],b=new WeakSet,x=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,x),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,.5,.5,.5,-.5,1,.5,1]),o.STATIC_DRAW);let w=new Map,T=new Map,E=new Map,D=new Map,O=new Map,k=e=>O.get(e)??O.set(e,U(e)).get(e),A=new Map,te=e=>A.get(e)??A.set(e,l(e)).get(e),j=null,M=null,N=Q,P={color:[1,1,1],reach:[1e6,1e7]},F=null,I=cn,L=[],R=1,z=0,B=n;function V({made:e,picture:t,small:n}){o.bindTexture(o.TEXTURE_2D,e),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,t),n&&o.generateMipmap(o.TEXTURE_2D)}let H=e=>{let t=y.findIndex(t=>t.made===e);t>=0&&y.splice(t,1)};function U(e,t=!1,n=t){let r=o.createTexture(),i={made:r,picture:e,small:t};return t&&b.add(r),o.bindTexture(o.TEXTURE_2D,r),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,t?o.LINEAR_MIPMAP_LINEAR:o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,n?o.REPEAT:o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,n?o.REPEAT:o.CLAMP_TO_EDGE),g?y.push(i):V(i),r}let W=e=>e>0&&!(e&e-1),G=e=>U(e,W(e.width)&&W(e.height));function K(){for(let e of m)un(o,e);for(h=!0;y.length;)V(y.shift());g=!1}let q=e=>(O.has(e)||O.set(e,G(e)),O.get(e));function J(){if(!E.size)return;o.useProgram(p.made),o.uniformMatrix4fv(p.uniform(`u_matrix`),!1,j.matrix),o.uniform3f(p.uniform(`u_haze`),...P.color),o.uniform2f(p.uniform(`u_air`),...P.reach),o.uniform4f(p.uniform(`u_field`),...P.mist?.field??[0,0,0,0]),o.uniform3f(p.uniform(`u_mist`),...P.mist?[P.mist.near,P.mist.far,P.mist.soft]:[...P.reach,1]);let t=F&&e()!==`light`;t&&(st(o,p.uniform,F,L),o.uniform3f(p.uniform(`u_eye`),...j.eye),o.uniform1i(p.uniform(`u_shape`),1),o.uniform1f(p.uniform(`u_pulse`),R),o.uniform1f(p.uniform(`u_white`),z)),o.enable(o.DEPTH_TEST);let r=[[`a_position`,3,0],[`a_uv`,2,12],[`a_color`,4,20]].map(([e,t,n])=>[p.attribute(e),t,n]);for(let[e]of r)o.enableVertexAttribArray(e);let i=[...E.values()].filter(e=>e.at),a=i.some(e=>e.edges),c=i.some(e=>e.front||e.back);for(let[e,l,u]of a||c?[[!1,!1],[!0,!1],[!1,!0],[!1,!0,!0]]:[[!1,!1],[!0,!1]]){c&&l&&!u&&(o.depthMask(!0),o.clear(o.DEPTH_BUFFER_BIT)),o.depthFunc(e?o.LEQUAL:o.LESS),o.depthMask(!e&&(!l||!!u)),o.colorMask(!u,!u,!u,!u),u&&s>1&&o.enable(o.SAMPLE_ALPHA_TO_COVERAGE),o.uniform1f(p.uniform(`u_solid`),u?s>1?.1:.5:0);for(let a of i)if(a.soft===e&&a.edges===l){o.uniform4f(p.uniform(`u_light`),...a.glow?Q:a.light??N),o.uniform1f(p.uniform(`u_glow`),+!!a.glow),o.uniform4f(p.uniform(`u_season`),...a.glow?n:B),o.uniform3f(p.uniform(`u_move`),...a.at),o.uniform4f(p.uniform(`u_forms`),...t&&!a.glow&&!u?F.how:on),o.uniform2f(p.uniform(`u_step`),...a.step),o.uniform1f(p.uniform(`u_shaped`),+!!a.shape),a.shape&&t&&(o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,a.shape),o.activeTexture(o.TEXTURE0)),o.bindTexture(o.TEXTURE_2D,a.texture),o.bindBuffer(o.ARRAY_BUFFER,a.buffer);for(let[e,t,n]of r)o.vertexAttribPointer(e,t,o.FLOAT,!1,36,n);o.drawArrays(o.TRIANGLES,0,a.count)}}o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.depthFunc(o.LESS),o.depthMask(!0),o.colorMask(!0,!0,!0,!0);for(let[e]of r)o.disableVertexAttribArray(e)}function Y(){o.useProgram(u.made),o.uniformMatrix4fv(u.uniform(`u_matrix`),!1,j.matrix),o.uniform4f(u.uniform(`u_light`),...N),o.depthMask(!0),o.enable(o.DEPTH_TEST);let e=u.attribute(`a_position`);for(let t of w.values()){let{sheet:n}=t.projector;o.uniformMatrix4fv(u.uniform(`u_projector`),!1,t.projector.view.matrix),o.uniform4f(u.uniform(`u_sheet`),n.width,n.height,n.floor,n.lineY),o.uniform1f(u.uniform(`u_fade`),t.projector.fade??.8),o.bindTexture(o.TEXTURE_2D,t.texture),o.bindBuffer(o.ARRAY_BUFFER,t.buffer),o.enableVertexAttribArray(e),o.vertexAttribPointer(e,3,o.FLOAT,!1,0,0),o.drawArrays(o.TRIANGLE_STRIP,0,4)}}function ne(){o.useProgram(d.made),o.uniformMatrix4fv(d.uniform(`u_matrix`),!1,j.matrix),o.depthMask(!0),o.enable(o.DEPTH_TEST);let e=d.attribute(`a_position`),t=d.attribute(`a_uv`);for(let n of T.values())o.uniform4f(d.uniform(`u_light`),...n.light??N),o.bindTexture(o.TEXTURE_2D,n.texture),o.bindBuffer(o.ARRAY_BUFFER,n.buffer),o.enableVertexAttribArray(e),o.enableVertexAttribArray(t),o.vertexAttribPointer(e,3,o.FLOAT,!1,20,0),o.vertexAttribPointer(t,2,o.FLOAT,!1,20,12),o.drawArrays(o.TRIANGLE_STRIP,0,4);o.disableVertexAttribArray(t)}function re(t){o.useProgram(f.made),o.uniformMatrix4fv(f.uniform(`u_matrix`),!1,j.matrix);let r=C(j);o.bindBuffer(o.ARRAY_BUFFER,x);let i=f.attribute(`a_corner`);o.enableVertexAttribArray(i),o.vertexAttribPointer(i,2,o.FLOAT,!1,0,0),o.depthMask(!1);let a=!t&&F&&e()!==`light`;if(a){st(o,f.uniform,F,L),o.uniform1i(f.uniform(`u_shape`),1);for(let[e,t]of Object.entries(I))o.uniform3f(f.uniform(`u_from_${e}`),...t)}let s=!t&&[...E.values()].some(e=>e.front&&e.at),c=[...D.values()].filter(e=>!t||e.always).sort((e,t)=>e.over-t.over||S(j,t.at).depth-S(j,e.at).depth);for(let e of c){e.over||e.onTop&&!s?o.disable(o.DEPTH_TEST):o.enable(o.DEPTH_TEST);let t=P.mist&&!e.haze[3]&&!e.glow&&!e.over;o.uniform3f(f.uniform(`u_at`),...e.at),o.uniform3f(f.uniform(`u_right`),...ee(e,r,M)),o.uniform3f(f.uniform(`u_size`),e.width,e.height,e.below),o.uniform4f(f.uniform(`u_lies`),...j.eye,+!!e.lies),o.uniform4f(f.uniform(`u_haze`),...t?[...P.color,rt(P,S(j,e.at).depth,e.at[0],e.at[2])]:e.haze),o.uniform1f(f.uniform(`u_glow`),e.glow),o.uniform4f(f.uniform(`u_foot`),e.foot/e.height,e.width*(e.tufts?34:9),e.tufts?.35:e.soft,e.cut),o.uniform4f(f.uniform(`u_light`),...e.glow?Q:e.light??N),o.uniform1f(f.uniform(`u_much`),a&&e.form?F.how[0]:0),o.uniform1f(f.uniform(`u_shaped`),+!!e.shape),o.uniform1f(f.uniform(`u_tinted`),+(e.form===`tint`)),o.uniform1f(f.uniform(`u_white`),a&&e.outside&&e.shape?z:0);let i=e.grown?B:n;o.uniform4f(f.uniform(`u_season`),i[0],i[1],i[2],+(e.grown===`grass`)),o.uniform1f(f.uniform(`u_side`),Math.sign(e.width)),e.shape&&a&&(o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,e.shape),o.activeTexture(o.TEXTURE0)),o.bindTexture(o.TEXTURE_2D,e.texture),o.drawArrays(o.TRIANGLE_STRIP,0,6)}o.depthMask(!0)}return{look(e){j=e},rest(e){M=e&&C(e)},light(e){N=ln(e)},forms({sun:e,painted:t=e,deep:n,sheen:r=0,gloss:i=20}){F={...ot(e,t),how:[n,r,i,0]}},around(e){I=e},snow(e){z=e},season(e){B=e},lamps(e,t=1){L=e,R=t},surface(e,t,n,r){let i=w.get(e)?.buffer??o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,i),o.bufferData(o.ARRAY_BUFFER,new Float32Array(t.flat()),o.STATIC_DRAW),w.set(e,{buffer:i,texture:k(n),projector:r})},panel(e,t,n,[r,i,a,s]=[0,0,1,1]){let c=[[r,s],[a,s],[r,i],[a,i]],l=T.get(e)?.buffer??o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,l),o.bufferData(o.ARRAY_BUFFER,new Float32Array(t.flatMap((e,t)=>[...e,...c[t]])),o.STATIC_DRAW),T.set(e,{buffer:l,texture:k(n),light:T.get(e)?.light??null})},mesh(e,{positions:t,uvs:n,colors:r},i,{soft:a=!1,edges:s=!1,front:c=!1,back:l=!1,glow:u=!1,shape:d=null}={}){!g&&!h&&(un(o,p),h=!0);let f=t.length/3,m=new Float32Array(f*9);for(let e=0,i=0;e<f;e++){for(let n=0;n<3;n++)m[i++]=t[e*3+n];for(let t=0;t<2;t++)m[i++]=n[e*2+t];for(let t=0;t<4;t++)m[i++]=r?r[e*4+t]:1}let _=E.get(e),v=_?.buffer??o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,v),o.bufferData(o.ARRAY_BUFFER,m,o.STATIC_DRAW);let[y,b]=te(i);E.set(e,{step:[sn/y,sn/b],shape:d&&q(d),buffer:v,count:f,soft:a,edges:s,front:c,back:l,glow:u,at:_?.at??[0,0,0],light:_?.light??null,texture:q(i)})},move(e,t){let n=E.get(e);n&&(n.at=t)},lightOn(e,t){let n=E.get(e)??T.get(e);n&&(n.light=t&&ln(t))},air(e,t,n,r=null){P={color:e,reach:[t,n],mist:r}},sheet(e,{at:t,width:n,height:r,below:i=0,picture:s,onTop:c=!1,always:l=!1,haze:u=[0,0,0,0],glow:d=0,foot:f=0,cut:p=0,tufts:m=!1,soft:h=.7,light:g=null,shared:_=!1,form:v=null,over:y=!1,turn:b=null,turns:x=!1,outside:S=!1,grown:C=null,lies:ee=!1}){let w=D.get(e),T=_?q(s):w?.picture===s?w.texture:U(s,!!a,!1);w&&w.texture!==T&&!w.shared&&(H(w.texture),o.deleteTexture(w.texture)),D.set(e,{at:t,width:n,height:r,below:i,picture:s,onTop:c,always:l,haze:u,glow:d,foot:f,cut:p,tufts:m,soft:h,light:g&&ln(g),shared:_,over:y,across:b===null?null:[Math.cos(b),0,-Math.sin(b)],turns:x,outside:S,grown:C,lies:ee,form:v,shape:v&&!an.includes(v)?k(v):null,texture:T})},remove(e){let t=D.get(e);t&&!t.shared&&(H(t.texture),o.deleteTexture(t.texture)),D.delete(e);for(let t of[T,E]){let n=t.get(e);n&&(o.deleteBuffer(n.buffer),t.delete(e))}},forget(e){let t=O.get(e);t&&(H(t),o.deleteTexture(t),O.delete(e),A.delete(e))},repaint(e){let t=D.get(e);t&&(H(t.texture),o.bindTexture(o.TEXTURE_2D,t.texture),b.delete(t.texture)&&o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,t.picture))},ready(){return _??=new Promise(e=>{let t=performance.now(),n=t=>{g=!1,e(t)};setTimeout(function e(){if(v||o.isContextLost())return n(!1);let r=performance.now();for(;y.length&&(V(y.shift()),!(performance.now()-r>=dn)););if(!(!c||r-t>tr||m.every(e=>o.getProgramParameter(e.made,c.COMPLETION_STATUS_KHR)))||y.length)return void setTimeout(e,y.length?0:er);try{K()}catch(e){return console.warn(e),n(!1)}return n(!0)},0)})},draw(e=!1){j&&(g&&K(),o.viewport(0,0,t.width,t.height),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT|o.DEPTH_BUFFER_BIT),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE_MINUS_SRC_ALPHA),e||(ne(),Y(),J()),re(e))},dispose(){v=!0,o.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{Y as a,x as c,w as d,E as f,ce as i,T as l,nt as n,z as o,tt as r,V as s,nr as t,S as u};