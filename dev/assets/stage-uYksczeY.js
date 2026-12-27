import{in as e,rn as t,rt as n}from"./index-D4Zq-FFc.js";import{r}from"./unpacked-D-LA39b9.js";import{r as i,s as a,t as o,u as s}from"./kinds-Dwe4OLkP.js";function c(e,t){let n=Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++){let a=0;for(let n=0;n<4;n++)a+=e[n*4+i]*t[r*4+n];n[r*4+i]=a}return n}var l=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],u=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],d=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],f=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function p(e,t){let n=f(l(e,t)),r=f(u([0,1,0],n)),i=u(n,r);return[r[0],i[0],n[0],0,r[1],i[1],n[1],0,r[2],i[2],n[2],0,-d(r,e),-d(i,e),-d(n,e),1]}function m({eye:e,target:t,fovY:n,aspect:r,near:i=.1,far:a=200}){let o=f(l(t,e)),s=f(u(o,[0,1,0]));return{eye:e,target:t,fovY:n,aspect:r,forward:o,right:s,up:u(s,o),matrix:c(function(e,t,n,r){let i=1/Math.tan(e/2),a=n-r;return[i/t,0,0,0,0,i,0,0,0,0,(r+n)/a,-1,0,0,2*r*n/a,0]}(n,r,i,a),p(e,t))}}function h(e,[t,n,r]){let i=e.matrix,a=i[3]*t+i[7]*n+i[11]*r+i[15];return{x:(i[0]*t+i[4]*n+i[8]*r+i[12])/a,y:(i[1]*t+i[5]*n+i[9]*r+i[13])/a,depth:a}}function g(e,t,n){let r=Math.tan(e.fovY/2);return f([0,1,2].map(i=>e.forward[i]+e.right[i]*t*r*e.aspect+e.up[i]*n*r))}function _(e,t,n){let{window:r,eye:i}=e,a=(e,t,n)=>e+(t-e)*(n+1)/2,o=r?[a(r.left,r.right,t)-i[0],a(r.bottom,r.top,n)-i[1],-i[2]]:g(e,t,n);if(o[1]>=-1e-6)return null;let s=-e.eye[1]/o[1];return[e.eye[0]+o[0]*s,0,e.eye[2]+o[2]*s]}function v({eye:e,window:t,near:n=1,far:r=2e4}){let[i,a,o]=e,s=n/o,l=(t.left-i)*s,u=(t.right-i)*s,d=(t.bottom-a)*s,f=(t.top-a)*s;return{eye:e,window:t,right:[1,0,0],up:[0,1,0],forward:[0,0,-1],matrix:c([2*n/(u-l),0,0,0,0,2*n/(f-d),0,0,(u+l)/(u-l),(f+d)/(f-d),(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0],[1,0,0,0,0,1,0,0,0,0,1,0,-i,-a,-o,1])}}var y=e=>e*Math.PI/180,b=e=>Math.max(-1,Math.min(1,e));function x({alpha:e,beta:t,gamma:n}){let[r,i,a]=[e??0,t,n].map(y),[o,s,c,l,u,d]=[Math.cos(r),Math.sin(r),Math.cos(i),Math.sin(i),Math.cos(a),Math.sin(a)];return(e,t,n)=>[e*(o*u-s*l*d)-t*s*c+n*(o*d+s*l*u),e*(s*u+o*l*d)+t*o*c+n*(s*d-o*l*u),-e*c*d+t*l+n*c*u]}var S=18,C=.08,w=8,T=e=>Math.sign(e)*b(Math.max(0,Math.abs(e)-C)/.92);function E(){let e=null;return(t,n,r=0)=>{let i=x(t),a=y(r),o=i(Math.cos(a),-Math.sin(a),0),s=i(Math.sin(a),Math.cos(a),0),c=i(0,0,1);e=e?.map((e,t)=>e+(c[t]-e)*Math.min(1,n/w))??c;let l=Math.hypot(...e)||1;return[o,s].map(t=>T(Math.asin(b(-t.reduce((t,n,r)=>t+n*e[r]/l,0)))*180/Math.PI/S))}}var D=5;function O(){let e=[0,0],t=E(),r=[0,0],i=0,a=(e,t)=>Math.max(-1,Math.min(1,e/t*2-1)),o=e=>{r=[a(e.clientX,window.innerWidth),-a(e.clientY,window.innerHeight)]},s=e=>{e.gamma!=null&&e.beta!=null&&(r=t(e,Math.min(1,(e.timeStamp-i)/1e3),screen.orientation?.angle??0),i=e.timeStamp)};return window.addEventListener(`pointermove`,o,{passive:!0}),window.addEventListener(`deviceorientation`,s,{passive:!0}),{at(t){for(let i of[0,1])e[i]+=((n()?0:r[i])-e[i])*Math.min(1,t*D);return e[0]},up:()=>e[1],stop(){window.removeEventListener(`pointermove`,o),window.removeEventListener(`deviceorientation`,s)}}}var k=96,A=.95,j=[`lamp`,`star`,`firefly`,`dust`,`glint`,`flake`,`spark`,`drop`],M=(e,t,n)=>{let r=document.createElement(`canvas`);return r.width=r.height=k,o(r,e,t,n),r},N=({kind:e,tint:t})=>({shines:j.includes(e),cells:Array.from({length:i[e]},(n,r)=>M(e,r,t))});function P(e,n,{pointAt:r,depth:i,across:o}){if(t(`scene`)>=3)return()=>{};let c=((typeof n==`string`?s[n]:n)??[]).map((e,t)=>({thing:e,key:`ambient${t}`,away:e.away??Math.min(...e.at.map(([e,t])=>i(e,t)))*A,...N(e)}));return t=>{for(let{thing:n,key:i,shines:s,away:l,cells:u}of c){let c=t===null?null:a(n,t);if(!c||c.show<=0){e.remove(i);continue}let d=n.size*o*l*c.size*(s?1:Math.min(1,c.show*1.2)),[f,p,m]=r(...c.at,l);e.sheet(i,{at:[f,p-d/2,m],width:d,height:d,picture:u[c.cell],shared:!0,glow:+!!s,haze:[0,0,0,s?1-c.show:0]})}}}var F=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function I({reach:e,mist:t=null},n,r,i){if(!t)return F(e[0],e[1],n);let[a,o,s,c]=t.field,l=Math.hypot(Math.max(a-r,r-s,0),Math.max(o-i,i-c,0)),u=F(0,t.soft,l);return F(e[0]+(t.near-e[0])*u,e[1]+(t.far-e[1])*u,n)}var L=`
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
}`,R=e=>{let t=Math.hypot(...e);return e.map(e=>e/t)},z=(e,t=e)=>({sun:R(e),painted:R(t)});function B(e,t,{sun:n,painted:r},i){let a=i.slice(0,3),o=Array.from({length:3},(e,t)=>a[t]??{at:[0,0,0],color:[0,0,0],strength:0,reach:1});e.uniform3f(t(`u_sun`),...n),e.uniform3f(t(`u_painted`),...r),e.uniform4fv(t(`u_lamp_at`),o.flatMap(({at:e,reach:t})=>[...e,t])),e.uniform3fv(t(`u_lamp`),o.flatMap(({color:e,strength:t})=>e.map(e=>e*t))),e.uniform1f(t(`u_lamps`),a.length)}var V=`
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_seen = u_projector * vec4(a_position, 1.0); }`,H=`
uniform vec4 u_light;
vec3 lit(vec4 color, vec3 seen) { return min(mix(seen, vec3(dot(seen, vec3(0.3, 0.59, 0.11))), u_light.a) * u_light.rgb, color.a); }`,U=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_sheet;
uniform float u_fade;
${H}
varying vec4 v_seen;
void main() {
    vec2 at = v_seen.xy / v_seen.w;
    // beside and above the picture it goes on as its own mirror image: a wide screen sees farther than the picture reaches
    float down = abs(u_sheet.z - (at.y - u_sheet.w) / u_sheet.y);
    float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge, from u_fade on
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(u_fade, u_fade + 0.2, down));
    gl_FragColor = vec4(lit(color, color.rgb), color.a);
}`,W=`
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
}`,G=`
precision mediump float;
uniform sampler2D u_picture, u_shape;
uniform float u_shaped, u_much, u_side, u_tinted; // it has a form; how much light falls anew; -1: the picture is mirrored; 1: it is lit already and only takes on the colours of the place
uniform vec3 u_from_up, u_from_down, u_from_left, u_from_right;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
uniform vec4 u_foot; // share of its height, wobbles across, softness: over so much of it it runs out into the ground, not in a straight line; below the last share nothing is seen of it
${H}
${L}
varying vec2 v_uv;
varying vec3 v_at;
void main() {
    vec4 color = texture2D(u_picture, v_uv);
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
}`,ee=`
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
varying vec2 v_uv;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_uv = a_uv; }`,te=`
precision mediump float;
uniform sampler2D u_picture;
${H}
varying vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(lit(color, color.rgb), color.a); }`,ne=`
attribute vec3 a_position;
attribute vec2 a_uv;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_move;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec3 v_at;
void main() { v_at = a_position + u_move; gl_Position = u_matrix * vec4(v_at, 1.0); v_uv = a_uv; v_color = a_color; v_far = gl_Position.w; }`,re=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec3 u_haze;
uniform vec2 u_air;
uniform vec4 u_field;
uniform vec3 u_mist;
uniform float u_solid; // what is more see-through than this is not there
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
${H}

uniform vec4 u_forms;
uniform vec2 u_step;
uniform vec3 u_eye;
uniform sampler2D u_shape; // which way every spot faces, and in blue how much it shines by itself, where the painting has such a picture (scripts/shape-places.py)
uniform float u_shaped; // 1: it has one. Then the painting is as it was painted while the sun stands where the painter had it, and is lit anew when it does not
uniform float u_pulse; // how strongly what shines by itself does so right now, around 1
${L}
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
    gl_FragColor = vec4(mix(seen, u_haze * color.a, smoothstep(reach.x, reach.y, v_far)), color.a * (1.0 - u_glow));
}`,ie=[`round`,`tint`],ae=[0,0,0,0],K=1.5,oe=Object.fromEntries([`up`,`down`,`left`,`right`].map(e=>[e,[1,1,1]])),q=[1,1,1,0],J=([e,t,n,r=0])=>[e,t,n,r];function Y(e,t,n){let r=e.createProgram(),i=[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]].map(([t,n])=>{let i=e.createShader(t);return e.shaderSource(i,n),e.compileShader(i),e.attachShader(r,i),i});e.linkProgram(r);let a=new Map,o=(e,t)=>(a.has(e)||a.set(e,t()),a.get(e));return{made:r,shaders:i,uniform:t=>o(t,()=>e.getUniformLocation(r,t)),attribute:t=>o(t,()=>e.getAttribLocation(r,t))}}function X(e,{made:t,shaders:n}){if(!(e.isContextLost()||e.getProgramParameter(t,e.LINK_STATUS)))throw Error([...n.map(t=>e.getShaderInfoLog(t)),e.getProgramInfoLog(t)].filter(Boolean).join(`
`))}var se=4,ce=15,le=4e3;function Z(t,{patient:n=!1}={}){let i=t.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!0});if(!i)return null;let a=i.getParameter(i.SAMPLES),o=n&&i.getExtension(`KHR_parallel_shader_compile`),s=Y(i,V,U),c=Y(i,ee,te),l=Y(i,W,G),u=Y(i,ne,re),d=[s,c,l,u];if(!n)for(let e of d.slice(0,3))X(i,e);let f=!1,p=n,m=null,g=!1,_=[],v=i.createBuffer();i.bindBuffer(i.ARRAY_BUFFER,v),i.bufferData(i.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,.5,.5,.5,-.5,1,.5,1]),i.STATIC_DRAW);let y=new Map,b=new Map,x=new Map,S=new Map,C=new Map,w=e=>C.get(e)??C.set(e,R(e)).get(e),T=new Map,E=e=>T.get(e)??T.set(e,r(e)).get(e),D=null,O=q,k={color:[1,1,1],reach:[1e6,1e7]},A=null,j=oe,M=[],N=1,P=0;function F({made:e,picture:t,small:n}){i.bindTexture(i.TEXTURE_2D,e),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,t),n&&i.generateMipmap(i.TEXTURE_2D)}let L=e=>{let t=_.findIndex(t=>t.made===e);t>=0&&_.splice(t,1)};function R(e,t=!1){let n=i.createTexture(),r={made:n,picture:e,small:t};return i.bindTexture(i.TEXTURE_2D,n),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,t?i.LINEAR_MIPMAP_LINEAR:i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,t?i.REPEAT:i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,t?i.REPEAT:i.CLAMP_TO_EDGE),p?_.push(r):F(r),n}let H=e=>e>0&&!(e&e-1),Z=e=>R(e,H(e.width)&&H(e.height));function Q(){for(let e of d)X(i,e);for(f=!0;_.length;)F(_.shift());p=!1}let $=e=>(C.has(e)||C.set(e,Z(e)),C.get(e));function ue(){if(!x.size)return;i.useProgram(u.made),i.uniformMatrix4fv(u.uniform(`u_matrix`),!1,D.matrix),i.uniform3f(u.uniform(`u_haze`),...k.color),i.uniform2f(u.uniform(`u_air`),...k.reach),i.uniform4f(u.uniform(`u_field`),...k.mist?.field??[0,0,0,0]),i.uniform3f(u.uniform(`u_mist`),...k.mist?[k.mist.near,k.mist.far,k.mist.soft]:[...k.reach,1]);let t=A&&e()!==`light`;t&&(B(i,u.uniform,A,M),i.uniform3f(u.uniform(`u_eye`),...D.eye),i.uniform1i(u.uniform(`u_shape`),1),i.uniform1f(u.uniform(`u_pulse`),N),i.uniform1f(u.uniform(`u_white`),P)),i.enable(i.DEPTH_TEST);let n=[[`a_position`,3,0],[`a_uv`,2,12],[`a_color`,4,20]].map(([e,t,n])=>[u.attribute(e),t,n]);for(let[e]of n)i.enableVertexAttribArray(e);let r=[...x.values()].filter(e=>e.at),o=r.some(e=>e.edges),s=r.some(e=>e.front||e.back);for(let[e,c,l]of o||s?[[!1,!1],[!0,!1],[!1,!0],[!1,!0,!0]]:[[!1,!1],[!0,!1]]){s&&c&&!l&&(i.depthMask(!0),i.clear(i.DEPTH_BUFFER_BIT)),i.depthFunc(e?i.LEQUAL:i.LESS),i.depthMask(!e&&(!c||!!l)),i.colorMask(!l,!l,!l,!l),l&&a>1&&i.enable(i.SAMPLE_ALPHA_TO_COVERAGE),i.uniform1f(u.uniform(`u_solid`),l?a>1?.1:.5:0);for(let a of r)if(a.soft===e&&a.edges===c){i.uniform4f(u.uniform(`u_light`),...a.glow?q:a.light??O),i.uniform1f(u.uniform(`u_glow`),+!!a.glow),i.uniform3f(u.uniform(`u_move`),...a.at),i.uniform4f(u.uniform(`u_forms`),...t&&!a.glow&&!l?A.how:ae),i.uniform2f(u.uniform(`u_step`),...a.step),i.uniform1f(u.uniform(`u_shaped`),+!!a.shape),a.shape&&t&&(i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,a.shape),i.activeTexture(i.TEXTURE0)),i.bindTexture(i.TEXTURE_2D,a.texture),i.bindBuffer(i.ARRAY_BUFFER,a.buffer);for(let[e,t,r]of n)i.vertexAttribPointer(e,t,i.FLOAT,!1,36,r);i.drawArrays(i.TRIANGLES,0,a.count)}}i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.depthFunc(i.LESS),i.depthMask(!0),i.colorMask(!0,!0,!0,!0);for(let[e]of n)i.disableVertexAttribArray(e)}function de(){i.useProgram(s.made),i.uniformMatrix4fv(s.uniform(`u_matrix`),!1,D.matrix),i.uniform4f(s.uniform(`u_light`),...O),i.depthMask(!0),i.enable(i.DEPTH_TEST);let e=s.attribute(`a_position`);for(let t of y.values()){let{sheet:n}=t.projector;i.uniformMatrix4fv(s.uniform(`u_projector`),!1,t.projector.view.matrix),i.uniform4f(s.uniform(`u_sheet`),n.width,n.height,n.floor,n.lineY),i.uniform1f(s.uniform(`u_fade`),t.projector.fade??.8),i.bindTexture(i.TEXTURE_2D,t.texture),i.bindBuffer(i.ARRAY_BUFFER,t.buffer),i.enableVertexAttribArray(e),i.vertexAttribPointer(e,3,i.FLOAT,!1,0,0),i.drawArrays(i.TRIANGLE_STRIP,0,4)}}function et(){i.useProgram(c.made),i.uniformMatrix4fv(c.uniform(`u_matrix`),!1,D.matrix),i.uniform4f(c.uniform(`u_light`),...O),i.depthMask(!0),i.enable(i.DEPTH_TEST);let e=c.attribute(`a_position`),t=c.attribute(`a_uv`);for(let n of b.values())i.bindTexture(i.TEXTURE_2D,n.texture),i.bindBuffer(i.ARRAY_BUFFER,n.buffer),i.enableVertexAttribArray(e),i.enableVertexAttribArray(t),i.vertexAttribPointer(e,3,i.FLOAT,!1,20,0),i.vertexAttribPointer(t,2,i.FLOAT,!1,20,12),i.drawArrays(i.TRIANGLE_STRIP,0,4);i.disableVertexAttribArray(t)}function tt(t){i.useProgram(l.made),i.uniformMatrix4fv(l.uniform(`u_matrix`),!1,D.matrix);let n=Math.hypot(D.right[0],D.right[2]),r=[D.right[0]/n,0,D.right[2]/n];i.bindBuffer(i.ARRAY_BUFFER,v);let a=l.attribute(`a_corner`);i.enableVertexAttribArray(a),i.vertexAttribPointer(a,2,i.FLOAT,!1,0,0),i.depthMask(!1);let o=!t&&A&&e()!==`light`;if(o){B(i,l.uniform,A,M),i.uniform1i(l.uniform(`u_shape`),1);for(let[e,t]of Object.entries(j))i.uniform3f(l.uniform(`u_from_${e}`),...t)}let s=!t&&[...x.values()].some(e=>e.front&&e.at),c=[...S.values()].filter(e=>!t||e.always).sort((e,t)=>e.over-t.over||h(D,t.at).depth-h(D,e.at).depth);for(let e of c){e.over||e.onTop&&!s?i.disable(i.DEPTH_TEST):i.enable(i.DEPTH_TEST);let t=k.mist&&!e.haze[3]&&!e.glow&&!e.over;i.uniform3f(l.uniform(`u_at`),...e.at),i.uniform3f(l.uniform(`u_right`),...e.across??r),i.uniform3f(l.uniform(`u_size`),e.width,e.height,e.below),i.uniform4f(l.uniform(`u_lies`),...D.eye,+!!e.lies),i.uniform4f(l.uniform(`u_haze`),...t?[...k.color,I(k,h(D,e.at).depth,e.at[0],e.at[2])]:e.haze),i.uniform1f(l.uniform(`u_glow`),e.glow),i.uniform4f(l.uniform(`u_foot`),e.foot/e.height,e.width*(e.tufts?34:9),e.tufts?.35:e.soft,e.cut),i.uniform4f(l.uniform(`u_light`),...e.glow?q:e.light??O),i.uniform1f(l.uniform(`u_much`),o&&e.form?A.how[0]:0),i.uniform1f(l.uniform(`u_shaped`),+!!e.shape),i.uniform1f(l.uniform(`u_tinted`),+(e.form===`tint`)),i.uniform1f(l.uniform(`u_white`),o&&e.outside&&e.shape?P:0),i.uniform1f(l.uniform(`u_side`),Math.sign(e.width)),e.shape&&o&&(i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,e.shape),i.activeTexture(i.TEXTURE0)),i.bindTexture(i.TEXTURE_2D,e.texture),i.drawArrays(i.TRIANGLE_STRIP,0,6)}i.depthMask(!0)}return{look(e){D=e},light(e){O=J(e)},forms({sun:e,painted:t=e,deep:n,sheen:r=0,gloss:i=20}){A={...z(e,t),how:[n,r,i,0]}},around(e){j=e},snow(e){P=e},lamps(e,t=1){M=e,N=t},surface(e,t,n,r){let a=y.get(e)?.buffer??i.createBuffer();i.bindBuffer(i.ARRAY_BUFFER,a),i.bufferData(i.ARRAY_BUFFER,new Float32Array(t.flat()),i.STATIC_DRAW),y.set(e,{buffer:a,texture:w(n),projector:r})},panel(e,t,n,[r,a,o,s]=[0,0,1,1]){let c=[[r,s],[o,s],[r,a],[o,a]],l=b.get(e)?.buffer??i.createBuffer();i.bindBuffer(i.ARRAY_BUFFER,l),i.bufferData(i.ARRAY_BUFFER,new Float32Array(t.flatMap((e,t)=>[...e,...c[t]])),i.STATIC_DRAW),b.set(e,{buffer:l,texture:w(n)})},mesh(e,{positions:t,uvs:n,colors:r},a,{soft:o=!1,edges:s=!1,front:c=!1,back:l=!1,glow:d=!1,shape:m=null}={}){!p&&!f&&(X(i,u),f=!0);let h=t.length/3,g=new Float32Array(h*9);for(let e=0,i=0;e<h;e++){for(let n=0;n<3;n++)g[i++]=t[e*3+n];for(let t=0;t<2;t++)g[i++]=n[e*2+t];for(let t=0;t<4;t++)g[i++]=r?r[e*4+t]:1}let _=x.get(e),v=_?.buffer??i.createBuffer();i.bindBuffer(i.ARRAY_BUFFER,v),i.bufferData(i.ARRAY_BUFFER,g,i.STATIC_DRAW);let[y,b]=E(a);x.set(e,{step:[K/y,K/b],shape:m&&$(m),buffer:v,count:h,soft:o,edges:s,front:c,back:l,glow:d,at:_?.at??[0,0,0],light:_?.light??null,texture:$(a)})},move(e,t){let n=x.get(e);n&&(n.at=t)},lightOn(e,t){let n=x.get(e);n&&(n.light=t&&J(t))},air(e,t,n,r=null){k={color:e,reach:[t,n],mist:r}},sheet(e,{at:t,width:n,height:r,below:a=0,picture:o,onTop:s=!1,always:c=!1,haze:l=[0,0,0,0],glow:u=0,foot:d=0,cut:f=0,tufts:p=!1,soft:m=.7,light:h=null,shared:g=!1,form:_=null,over:v=!1,turn:y=null,outside:b=!1,lies:x=!1}){let C=S.get(e),T=g?$(o):C?.picture===o?C.texture:R(o);C&&C.texture!==T&&!C.shared&&(L(C.texture),i.deleteTexture(C.texture)),S.set(e,{at:t,width:n,height:r,below:a,picture:o,onTop:s,always:c,haze:l,glow:u,foot:d,cut:f,tufts:p,soft:m,light:h&&J(h),shared:g,over:v,across:y===null?null:[Math.cos(y),0,-Math.sin(y)],outside:b,lies:x,form:_,shape:_&&!ie.includes(_)?w(_):null,texture:T})},remove(e){let t=S.get(e);t&&!t.shared&&(L(t.texture),i.deleteTexture(t.texture)),S.delete(e);let n=b.get(e);n&&(i.deleteBuffer(n.buffer),b.delete(e))},repaint(e){let t=S.get(e);t&&(L(t.texture),i.bindTexture(i.TEXTURE_2D,t.texture),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,t.picture))},ready(){return m??=new Promise(e=>{let t=performance.now(),n=t=>{p=!1,e(t)};setTimeout(function e(){if(g||i.isContextLost())return n(!1);let r=performance.now();for(;_.length&&(F(_.shift()),!(performance.now()-r>=se)););if(!(!o||r-t>le||d.every(e=>i.getProgramParameter(e.made,o.COMPLETION_STATUS_KHR)))||_.length)return void setTimeout(e,_.length?0:ce);try{Q()}catch(e){return console.warn(e),n(!1)}return n(!0)},0)})},draw(e=!1){D&&(p&&Q(),i.viewport(0,0,t.width,t.height),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT|i.DEPTH_BUFFER_BIT),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA),e||(et(),de(),ue()),tt(e))},dispose(){g=!0,i.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{x as a,h as c,O as i,g as l,P as n,m as o,N as r,_ as s,Z as t,v as u};