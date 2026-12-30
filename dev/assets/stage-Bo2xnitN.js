import{bo as e,lc as t,uc as n}from"./index-C9cLDG8R.js";import{r}from"./unpacked-D-LA39b9.js";import{i,m as a,o,t as s,u as c}from"./now-DuDW8byD.js";function l(e,t){let n=Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++){let a=0;for(let n=0;n<4;n++)a+=e[n*4+i]*t[r*4+n];n[r*4+i]=a}return n}var u=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],d=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],f=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],p=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function m(e,t){let n=p(u(e,t)),r=p(d([0,1,0],n)),i=d(n,r);return[r[0],i[0],n[0],0,r[1],i[1],n[1],0,r[2],i[2],n[2],0,-f(r,e),-f(i,e),-f(n,e),1]}function h({eye:e,target:t,fovY:n,aspect:r,near:i=.1,far:a=200}){let o=p(u(t,e)),s=p(d(o,[0,1,0]));return{eye:e,target:t,fovY:n,aspect:r,forward:o,right:s,up:d(s,o),matrix:l(function(e,t,n,r){let i=1/Math.tan(e/2),a=n-r;return[i/t,0,0,0,0,i,0,0,0,0,(r+n)/a,-1,0,0,2*r*n/a,0]}(n,r,i,a),m(e,t))}}function g(e,[t,n,r]){let i=e.matrix,a=i[3]*t+i[7]*n+i[11]*r+i[15];return{x:(i[0]*t+i[4]*n+i[8]*r+i[12])/a,y:(i[1]*t+i[5]*n+i[9]*r+i[13])/a,depth:a}}function _(e){let t=Math.hypot(e.right[0],e.right[2]);return[e.right[0]/t,0,e.right[2]/t]}var v=({across:e,turns:t},n,r)=>e??(t?n:r??n);function y(e,t,n){let r=Math.tan(e.fovY/2);return p([0,1,2].map(i=>e.forward[i]+e.right[i]*t*r*e.aspect+e.up[i]*n*r))}function b(e,t,n){let{window:r,eye:i}=e,a=(e,t,n)=>e+(t-e)*(n+1)/2,o=r?[a(r.left,r.right,t)-i[0],a(r.bottom,r.top,n)-i[1],-i[2]]:y(e,t,n);if(o[1]>=-1e-6)return null;let s=-e.eye[1]/o[1];return[e.eye[0]+o[0]*s,0,e.eye[2]+o[2]*s]}function x({eye:e,window:t,near:n=1,far:r=2e4}){let[i,a,o]=e,s=n/o,c=(t.left-i)*s,u=(t.right-i)*s,d=(t.bottom-a)*s,f=(t.top-a)*s;return{eye:e,window:t,right:[1,0,0],up:[0,1,0],forward:[0,0,-1],matrix:l([2*n/(u-c),0,0,0,0,2*n/(f-d),0,0,(u+c)/(u-c),(f+d)/(f-d),(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0],[1,0,0,0,0,1,0,0,0,0,1,0,-i,-a,-o,1])}}var S=e=>e*Math.PI/180,C=e=>Math.max(-1,Math.min(1,e));function w({alpha:e,beta:t,gamma:n}){let[r,i,a]=[e??0,t,n].map(S),[o,s,c,l,u,d]=[Math.cos(r),Math.sin(r),Math.cos(i),Math.sin(i),Math.cos(a),Math.sin(a)];return(e,t,n)=>[e*(o*u-s*l*d)-t*s*c+n*(o*d+s*l*u),e*(s*u+o*l*d)+t*o*c+n*(s*d-o*l*u),-e*c*d+t*l+n*c*u]}var T=14,E=.08,D=8,O=e=>Math.sign(e)*C(Math.max(0,Math.abs(e)-E)/.92);function k(){let e=null;return(t,n,r=0)=>{let i=w(t),a=S(r),o=i(Math.cos(a),-Math.sin(a),0),s=i(Math.sin(a),Math.cos(a),0),c=i(0,0,1);e=e?.map((e,t)=>e+(c[t]-e)*Math.min(1,n/D))??c;let l=Math.hypot(...e)||1;return[o,s].map(t=>O(Math.asin(C(-t.reduce((t,n,r)=>t+n*e[r]/l,0)))*180/Math.PI/T))}}var A=5;function j(){let t=[0,0],n=k(),r=[0,0],i=0,a=(e,t)=>Math.max(-1,Math.min(1,e/t*2-1)),o=e=>{r=[a(e.clientX,window.innerWidth),-a(e.clientY,window.innerHeight)]},s=e=>{e.gamma!=null&&e.beta!=null&&(r=n(e,Math.min(1,(e.timeStamp-i)/1e3),screen.orientation?.angle??0),i=e.timeStamp)};return window.addEventListener(`pointermove`,o,{passive:!0}),window.addEventListener(`deviceorientation`,s,{passive:!0}),{at(n){for(let i of[0,1])t[i]+=((e()?0:r[i])-t[i])*Math.min(1,n*A);return t[0]},up:()=>t[1],stop(){window.removeEventListener(`pointermove`,o),window.removeEventListener(`deviceorientation`,s)}}}var M=96,N=160,P=.95,F=[`lamp`,`shine`,`star`,`firefly`,`dust`,`glint`,`flake`,`spark`,`drop`],I=e=>({shines:F.includes(e.kind),cells:Array.from({length:o[e.kind]},(t,n)=>i(e,e.kind===`shine`?N:M,n))});function L(e,n,{pointAt:r,depth:i,across:o}){if(t(`scene`)>=3)return()=>{};let l=s((typeof n==`string`?a[n]:n)??[]).map((e,t)=>({thing:e,key:`ambient${t}`,away:e.away??Math.min(...e.at.map(([e,t])=>i(e,t)))*P,...I(e)}));return t=>{for(let{thing:n,key:i,shines:a,away:s,cells:u}of l){let l=t===null?null:c(n,t);if(!l||l.show<=0){e.remove(i);continue}let d=n.size*o*s*l.size*(a?1:Math.min(1,l.show*1.2)),[f,p,m]=r(...l.at,s);e.sheet(i,{at:[f,p-d/2,m],width:d,height:d,picture:u[l.cell],shared:!0,glow:+!!a,haze:[0,0,0,a?1-l.show:0]})}}}var R=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function z({reach:e,mist:t=null},n,r,i){if(!t)return R(e[0],e[1],n);let[a,o,s,c]=t.field,l=Math.hypot(Math.max(a-r,r-s,0),Math.max(o-i,i-c,0)),u=R(0,t.soft,l);return R(e[0]+(t.near-e[0])*u,e[1]+(t.far-e[1])*u,n)}var B=`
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
}`,V=e=>{let t=Math.hypot(...e);return e.map(e=>e/t)},ee=(e,t=e)=>({sun:V(e),painted:V(t)});function H(e,t,{sun:n,painted:r},i){let a=i.slice(0,3),o=Array.from({length:3},(e,t)=>a[t]??{at:[0,0,0],color:[0,0,0],strength:0,reach:1});e.uniform3f(t(`u_sun`),...n),e.uniform3f(t(`u_painted`),...r),e.uniform4fv(t(`u_lamp_at`),o.flatMap(({at:e,reach:t})=>[...e,t])),e.uniform3fv(t(`u_lamp`),o.flatMap(({color:e,strength:t})=>e.map(e=>e*t))),e.uniform1f(t(`u_lamps`),a.length)}var te=`
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_seen = u_projector * vec4(a_position, 1.0); }`,U=`
uniform vec4 u_light;
vec3 lit(vec4 color, vec3 seen) { return min(mix(seen, vec3(dot(seen, vec3(0.3, 0.59, 0.11))), u_light.a) * u_light.rgb, color.a); }`,ne=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_sheet;
uniform float u_fade;
${U}
varying vec4 v_seen;
void main() {
    vec2 at = v_seen.xy / v_seen.w;
    // beside and above the picture it goes on as its own mirror image: a wide screen sees farther than the picture reaches
    float down = abs(u_sheet.z - (at.y - u_sheet.w) / u_sheet.y);
    float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge, from u_fade on
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(u_fade, u_fade + 0.2, down));
    gl_FragColor = vec4(lit(color, color.rgb), color.a);
}`,re=`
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
}`,ie=`
precision mediump float;
uniform sampler2D u_picture, u_shape;
uniform float u_shaped, u_much, u_side, u_tinted; // it has a form; how much light falls anew; -1: the picture is mirrored; 1: it is lit already and only takes on the colours of the place
uniform vec3 u_from_up, u_from_down, u_from_left, u_from_right;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
uniform vec4 u_foot; // share of its height, wobbles across, softness: over so much of it it runs out into the ground, not in a straight line; below the last share nothing is seen of it
${U}
${B}
varying vec2 v_uv;
varying vec3 v_at;
void main() {
    vec4 color = texture2D(u_picture, v_uv, -0.5); // a little sharper than the copies would be
    if (u_foot.x > 0.0) {
        float across = v_uv.x * u_foot.y, tuft = 0.5 + 0.3 * sin(across) + 0.2 * sin(across * 2.7 + 1.3);
        color *= smoothstep(0.0, u_foot.z, (1.0 - v_uv.y - u_foot.w) / u_foot.x - tuft * (1.0 - u_foot.z));
    }
    if (color.a < 0.02) discard;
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
}`,ae=`
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
varying vec2 v_uv;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_uv = a_uv; }`,oe=`
precision mediump float;
uniform sampler2D u_picture;
${U}
varying vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(lit(color, color.rgb), color.a); }`,se=`
attribute vec3 a_position;
attribute vec2 a_uv;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_move;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec3 v_at;
void main() { v_at = a_position + u_move; gl_Position = u_matrix * vec4(v_at, 1.0); v_uv = a_uv; v_color = a_color; v_far = gl_Position.w; }`,ce=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec3 u_haze;
uniform vec2 u_air;
uniform vec4 u_field;
uniform vec3 u_mist;
uniform float u_solid; // what is more see-through than this is not there
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
${U}

uniform vec4 u_forms;
uniform vec2 u_step;
uniform vec3 u_eye;
uniform sampler2D u_shape; // which way every spot faces, and in blue how much it shines by itself, where the painting has such a picture (scripts/shape-places.py)
uniform float u_shaped; // 1: it has one. Then the painting is as it was painted while the sun stands where the painter had it, and is lit anew when it does not
uniform float u_pulse; // how strongly what shines by itself does so right now, around 1
${B}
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
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec3 v_at;
void main() {
    vec4 color = texture2D(u_picture, v_uv) * v_color;
    if (color.a < u_solid) discard;
    vec3 seen = lit(color, formed(color, v_uv, v_at));
    if (u_shaped > 0.5 && u_forms.x > 0.0) {
        vec3 shape = texture2D(u_shape, v_uv).rgb;
        vec3 faces = facesOf(shape.rg);
        if (u_white > 0.0) seen = snowed(seen, color.rgb, faces, color.a, u_light.rgb);
        seen = mix(seen + lamplight(color.rgb, faces, v_at) * color.a, color.rgb * u_pulse, shape.b);
    }
    vec2 reach = mix(u_air, u_mist.xy, smoothstep(0.0, u_mist.z, length(max(max(u_field.xy - v_at.xz, v_at.xz - u_field.zw), 0.0))));
    gl_FragColor = vec4(mix(seen, u_haze * color.a * (1.0 - u_glow), smoothstep(reach.x, reach.y, v_far)), color.a * (1.0 - u_glow));
}`,le=[`round`,`tint`],ue=[0,0,0,0],W=1.5,de=Object.fromEntries([`up`,`down`,`left`,`right`].map(e=>[e,[1,1,1]])),G=[1,1,1,0],K=([e,t,n,r=0])=>[e,t,n,r];function q(e,t,n){let r=e.createProgram(),i=[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]].map(([t,n])=>{let i=e.createShader(t);return e.shaderSource(i,n),e.compileShader(i),e.attachShader(r,i),i});e.linkProgram(r);let a=new Map,o=(e,t)=>(a.has(e)||a.set(e,t()),a.get(e));return{made:r,shaders:i,uniform:t=>o(t,()=>e.getUniformLocation(r,t)),attribute:t=>o(t,()=>e.getAttribLocation(r,t))}}function J(e,{made:t,shaders:n}){if(!(e.isContextLost()||e.getProgramParameter(t,e.LINK_STATUS)))throw Error([...n.map(t=>e.getShaderInfoLog(t)),e.getProgramInfoLog(t)].filter(Boolean).join(`
`))}var et=4,tt=15,nt=4e3;function Y(e,{patient:t=!1}={}){let i={alpha:!0,premultipliedAlpha:!0,antialias:!0},a=e.getContext(`webgl2`,i),o=a??e.getContext(`webgl`,i);if(!o)return null;let s=o.getParameter(o.SAMPLES),c=t&&o.getExtension(`KHR_parallel_shader_compile`),l=q(o,te,ne),u=q(o,ae,oe),d=q(o,re,ie),f=q(o,se,ce),p=[l,u,d,f];if(!t)for(let e of p.slice(0,3))J(o,e);let m=!1,h=t,y=null,b=!1,x=[],S=new WeakSet,C=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,C),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,.5,.5,.5,-.5,1,.5,1]),o.STATIC_DRAW);let w=new Map,T=new Map,E=new Map,D=new Map,O=new Map,k=e=>O.get(e)??O.set(e,X(e)).get(e),A=new Map,j=e=>A.get(e)??A.set(e,r(e)).get(e),M=null,N=null,P=G,F={color:[1,1,1],reach:[1e6,1e7]},I=null,L=de,R=[],B=1,V=0;function U({made:e,picture:t,small:n}){o.bindTexture(o.TEXTURE_2D,e),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,t),n&&o.generateMipmap(o.TEXTURE_2D)}let Y=e=>{let t=x.findIndex(t=>t.made===e);t>=0&&x.splice(t,1)};function X(e,t=!1,n=t){let r=o.createTexture(),i={made:r,picture:e,small:t};return t&&S.add(r),o.bindTexture(o.TEXTURE_2D,r),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,t?o.LINEAR_MIPMAP_LINEAR:o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,n?o.REPEAT:o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,n?o.REPEAT:o.CLAMP_TO_EDGE),h?x.push(i):U(i),r}let Z=e=>e>0&&!(e&e-1),rt=e=>X(e,Z(e.width)&&Z(e.height));function Q(){for(let e of p)J(o,e);for(m=!0;x.length;)U(x.shift());h=!1}let $=e=>(O.has(e)||O.set(e,rt(e)),O.get(e));function it(){if(!E.size)return;o.useProgram(f.made),o.uniformMatrix4fv(f.uniform(`u_matrix`),!1,M.matrix),o.uniform3f(f.uniform(`u_haze`),...F.color),o.uniform2f(f.uniform(`u_air`),...F.reach),o.uniform4f(f.uniform(`u_field`),...F.mist?.field??[0,0,0,0]),o.uniform3f(f.uniform(`u_mist`),...F.mist?[F.mist.near,F.mist.far,F.mist.soft]:[...F.reach,1]);let e=I&&n()!==`light`;e&&(H(o,f.uniform,I,R),o.uniform3f(f.uniform(`u_eye`),...M.eye),o.uniform1i(f.uniform(`u_shape`),1),o.uniform1f(f.uniform(`u_pulse`),B),o.uniform1f(f.uniform(`u_white`),V)),o.enable(o.DEPTH_TEST);let t=[[`a_position`,3,0],[`a_uv`,2,12],[`a_color`,4,20]].map(([e,t,n])=>[f.attribute(e),t,n]);for(let[e]of t)o.enableVertexAttribArray(e);let r=[...E.values()].filter(e=>e.at),i=r.some(e=>e.edges),a=r.some(e=>e.front||e.back);for(let[n,c,l]of i||a?[[!1,!1],[!0,!1],[!1,!0],[!1,!0,!0]]:[[!1,!1],[!0,!1]]){a&&c&&!l&&(o.depthMask(!0),o.clear(o.DEPTH_BUFFER_BIT)),o.depthFunc(n?o.LEQUAL:o.LESS),o.depthMask(!n&&(!c||!!l)),o.colorMask(!l,!l,!l,!l),l&&s>1&&o.enable(o.SAMPLE_ALPHA_TO_COVERAGE),o.uniform1f(f.uniform(`u_solid`),l?s>1?.1:.5:0);for(let i of r)if(i.soft===n&&i.edges===c){o.uniform4f(f.uniform(`u_light`),...i.glow?G:i.light??P),o.uniform1f(f.uniform(`u_glow`),+!!i.glow),o.uniform3f(f.uniform(`u_move`),...i.at),o.uniform4f(f.uniform(`u_forms`),...e&&!i.glow&&!l?I.how:ue),o.uniform2f(f.uniform(`u_step`),...i.step),o.uniform1f(f.uniform(`u_shaped`),+!!i.shape),i.shape&&e&&(o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,i.shape),o.activeTexture(o.TEXTURE0)),o.bindTexture(o.TEXTURE_2D,i.texture),o.bindBuffer(o.ARRAY_BUFFER,i.buffer);for(let[e,n,r]of t)o.vertexAttribPointer(e,n,o.FLOAT,!1,36,r);o.drawArrays(o.TRIANGLES,0,i.count)}}o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.depthFunc(o.LESS),o.depthMask(!0),o.colorMask(!0,!0,!0,!0);for(let[e]of t)o.disableVertexAttribArray(e)}function at(){o.useProgram(l.made),o.uniformMatrix4fv(l.uniform(`u_matrix`),!1,M.matrix),o.uniform4f(l.uniform(`u_light`),...P),o.depthMask(!0),o.enable(o.DEPTH_TEST);let e=l.attribute(`a_position`);for(let t of w.values()){let{sheet:n}=t.projector;o.uniformMatrix4fv(l.uniform(`u_projector`),!1,t.projector.view.matrix),o.uniform4f(l.uniform(`u_sheet`),n.width,n.height,n.floor,n.lineY),o.uniform1f(l.uniform(`u_fade`),t.projector.fade??.8),o.bindTexture(o.TEXTURE_2D,t.texture),o.bindBuffer(o.ARRAY_BUFFER,t.buffer),o.enableVertexAttribArray(e),o.vertexAttribPointer(e,3,o.FLOAT,!1,0,0),o.drawArrays(o.TRIANGLE_STRIP,0,4)}}function ot(){o.useProgram(u.made),o.uniformMatrix4fv(u.uniform(`u_matrix`),!1,M.matrix),o.uniform4f(u.uniform(`u_light`),...P),o.depthMask(!0),o.enable(o.DEPTH_TEST);let e=u.attribute(`a_position`),t=u.attribute(`a_uv`);for(let n of T.values())o.bindTexture(o.TEXTURE_2D,n.texture),o.bindBuffer(o.ARRAY_BUFFER,n.buffer),o.enableVertexAttribArray(e),o.enableVertexAttribArray(t),o.vertexAttribPointer(e,3,o.FLOAT,!1,20,0),o.vertexAttribPointer(t,2,o.FLOAT,!1,20,12),o.drawArrays(o.TRIANGLE_STRIP,0,4);o.disableVertexAttribArray(t)}function st(e){o.useProgram(d.made),o.uniformMatrix4fv(d.uniform(`u_matrix`),!1,M.matrix);let t=_(M);o.bindBuffer(o.ARRAY_BUFFER,C);let r=d.attribute(`a_corner`);o.enableVertexAttribArray(r),o.vertexAttribPointer(r,2,o.FLOAT,!1,0,0),o.depthMask(!1);let i=!e&&I&&n()!==`light`;if(i){H(o,d.uniform,I,R),o.uniform1i(d.uniform(`u_shape`),1);for(let[e,t]of Object.entries(L))o.uniform3f(d.uniform(`u_from_${e}`),...t)}let a=!e&&[...E.values()].some(e=>e.front&&e.at),s=[...D.values()].filter(t=>!e||t.always).sort((e,t)=>e.over-t.over||g(M,t.at).depth-g(M,e.at).depth);for(let e of s){e.over||e.onTop&&!a?o.disable(o.DEPTH_TEST):o.enable(o.DEPTH_TEST);let n=F.mist&&!e.haze[3]&&!e.glow&&!e.over;o.uniform3f(d.uniform(`u_at`),...e.at),o.uniform3f(d.uniform(`u_right`),...v(e,t,N)),o.uniform3f(d.uniform(`u_size`),e.width,e.height,e.below),o.uniform4f(d.uniform(`u_lies`),...M.eye,+!!e.lies),o.uniform4f(d.uniform(`u_haze`),...n?[...F.color,z(F,g(M,e.at).depth,e.at[0],e.at[2])]:e.haze),o.uniform1f(d.uniform(`u_glow`),e.glow),o.uniform4f(d.uniform(`u_foot`),e.foot/e.height,e.width*(e.tufts?34:9),e.tufts?.35:e.soft,e.cut),o.uniform4f(d.uniform(`u_light`),...e.glow?G:e.light??P),o.uniform1f(d.uniform(`u_much`),i&&e.form?I.how[0]:0),o.uniform1f(d.uniform(`u_shaped`),+!!e.shape),o.uniform1f(d.uniform(`u_tinted`),+(e.form===`tint`)),o.uniform1f(d.uniform(`u_white`),i&&e.outside&&e.shape?V:0),o.uniform1f(d.uniform(`u_side`),Math.sign(e.width)),e.shape&&i&&(o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,e.shape),o.activeTexture(o.TEXTURE0)),o.bindTexture(o.TEXTURE_2D,e.texture),o.drawArrays(o.TRIANGLE_STRIP,0,6)}o.depthMask(!0)}return{look(e){M=e},rest(e){N=e&&_(e)},light(e){P=K(e)},forms({sun:e,painted:t=e,deep:n,sheen:r=0,gloss:i=20}){I={...ee(e,t),how:[n,r,i,0]}},around(e){L=e},snow(e){V=e},lamps(e,t=1){R=e,B=t},surface(e,t,n,r){let i=w.get(e)?.buffer??o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,i),o.bufferData(o.ARRAY_BUFFER,new Float32Array(t.flat()),o.STATIC_DRAW),w.set(e,{buffer:i,texture:k(n),projector:r})},panel(e,t,n,[r,i,a,s]=[0,0,1,1]){let c=[[r,s],[a,s],[r,i],[a,i]],l=T.get(e)?.buffer??o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,l),o.bufferData(o.ARRAY_BUFFER,new Float32Array(t.flatMap((e,t)=>[...e,...c[t]])),o.STATIC_DRAW),T.set(e,{buffer:l,texture:k(n)})},mesh(e,{positions:t,uvs:n,colors:r},i,{soft:a=!1,edges:s=!1,front:c=!1,back:l=!1,glow:u=!1,shape:d=null}={}){!h&&!m&&(J(o,f),m=!0);let p=t.length/3,g=new Float32Array(p*9);for(let e=0,i=0;e<p;e++){for(let n=0;n<3;n++)g[i++]=t[e*3+n];for(let t=0;t<2;t++)g[i++]=n[e*2+t];for(let t=0;t<4;t++)g[i++]=r?r[e*4+t]:1}let _=E.get(e),v=_?.buffer??o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,v),o.bufferData(o.ARRAY_BUFFER,g,o.STATIC_DRAW);let[y,b]=j(i);E.set(e,{step:[W/y,W/b],shape:d&&$(d),buffer:v,count:p,soft:a,edges:s,front:c,back:l,glow:u,at:_?.at??[0,0,0],light:_?.light??null,texture:$(i)})},move(e,t){let n=E.get(e);n&&(n.at=t)},lightOn(e,t){let n=E.get(e);n&&(n.light=t&&K(t))},air(e,t,n,r=null){F={color:e,reach:[t,n],mist:r}},sheet(e,{at:t,width:n,height:r,below:i=0,picture:s,onTop:c=!1,always:l=!1,haze:u=[0,0,0,0],glow:d=0,foot:f=0,cut:p=0,tufts:m=!1,soft:h=.7,light:g=null,shared:_=!1,form:v=null,over:y=!1,turn:b=null,turns:x=!1,outside:S=!1,lies:C=!1}){let w=D.get(e),T=_?$(s):w?.picture===s?w.texture:X(s,!!a,!1);w&&w.texture!==T&&!w.shared&&(Y(w.texture),o.deleteTexture(w.texture)),D.set(e,{at:t,width:n,height:r,below:i,picture:s,onTop:c,always:l,haze:u,glow:d,foot:f,cut:p,tufts:m,soft:h,light:g&&K(g),shared:_,over:y,across:b===null?null:[Math.cos(b),0,-Math.sin(b)],turns:x,outside:S,lies:C,form:v,shape:v&&!le.includes(v)?k(v):null,texture:T})},remove(e){let t=D.get(e);t&&!t.shared&&(Y(t.texture),o.deleteTexture(t.texture)),D.delete(e);for(let t of[T,E]){let n=t.get(e);n&&(o.deleteBuffer(n.buffer),t.delete(e))}},forget(e){let t=O.get(e);t&&(Y(t),o.deleteTexture(t),O.delete(e),A.delete(e))},repaint(e){let t=D.get(e);t&&(Y(t.texture),o.bindTexture(o.TEXTURE_2D,t.texture),S.delete(t.texture)&&o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,t.picture))},ready(){return y??=new Promise(e=>{let t=performance.now(),n=t=>{h=!1,e(t)};setTimeout(function e(){if(b||o.isContextLost())return n(!1);let r=performance.now();for(;x.length&&(U(x.shift()),!(performance.now()-r>=et)););if(!(!c||r-t>nt||p.every(e=>o.getProgramParameter(e.made,c.COMPLETION_STATUS_KHR)))||x.length)return void setTimeout(e,x.length?0:tt);try{Q()}catch(e){return console.warn(e),n(!1)}return n(!0)},0)})},draw(t=!1){M&&(h&&Q(),o.viewport(0,0,e.width,e.height),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT|o.DEPTH_BUFFER_BIT),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE_MINUS_SRC_ALPHA),t||(ot(),at(),it()),st(t))},dispose(){b=!0,o.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{w as a,g as c,j as i,y as l,L as n,h as o,I as r,b as s,Y as t,x as u};