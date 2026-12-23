import{t as e}from"./fidelity-D7O1F-ez.js";import{r as t}from"./unpacked-DAAazIF5.js";function n(e,t){let n=Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++){let a=0;for(let n=0;n<4;n++)a+=e[n*4+i]*t[r*4+n];n[r*4+i]=a}return n}var r=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],i=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],a=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],o=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function s(e,t){let n=o(r(e,t)),s=o(i([0,1,0],n)),c=i(n,s);return[s[0],c[0],n[0],0,s[1],c[1],n[1],0,s[2],c[2],n[2],0,-a(s,e),-a(c,e),-a(n,e),1]}function c({eye:e,target:t,fovY:a,aspect:c,near:l=.1,far:u=200}){let d=o(r(t,e)),f=o(i(d,[0,1,0]));return{eye:e,target:t,fovY:a,aspect:c,forward:d,right:f,up:i(f,d),matrix:n(function(e,t,n,r){let i=1/Math.tan(e/2),a=n-r;return[i/t,0,0,0,0,i,0,0,0,0,(r+n)/a,-1,0,0,2*r*n/a,0]}(a,c,l,u),s(e,t))}}function l(e,[t,n,r]){let i=e.matrix,a=i[3]*t+i[7]*n+i[11]*r+i[15];return{x:(i[0]*t+i[4]*n+i[8]*r+i[12])/a,y:(i[1]*t+i[5]*n+i[9]*r+i[13])/a,depth:a}}function u(e,t,n){let r=Math.tan(e.fovY/2);return o([0,1,2].map(i=>e.forward[i]+e.right[i]*t*r*e.aspect+e.up[i]*n*r))}function d(e,t,n){let{window:r,eye:i}=e,a=(e,t,n)=>e+(t-e)*(n+1)/2,o=r?[a(r.left,r.right,t)-i[0],a(r.bottom,r.top,n)-i[1],-i[2]]:u(e,t,n);if(o[1]>=-1e-6)return null;let s=-e.eye[1]/o[1];return[e.eye[0]+o[0]*s,0,e.eye[2]+o[2]*s]}function f({eye:e,window:t,near:r=1,far:i=2e4}){let[a,o,s]=e,c=r/s,l=(t.left-a)*c,u=(t.right-a)*c,d=(t.bottom-o)*c,f=(t.top-o)*c;return{eye:e,window:t,right:[1,0,0],up:[0,1,0],forward:[0,0,-1],matrix:n([2*r/(u-l),0,0,0,0,2*r/(f-d),0,0,(u+l)/(u-l),(f+d)/(f-d),(i+r)/(r-i),-1,0,0,2*i*r/(r-i),0],[1,0,0,0,0,1,0,0,0,0,1,0,-a,-o,-s,1])}}var p=`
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
}`,m=e=>{let t=Math.hypot(...e);return e.map(e=>e/t)},h=(e,t=e)=>({sun:m(e),painted:m(t)});function g(e,t,{sun:n,painted:r},i){let a=i.slice(0,3),o=Array.from({length:3},(e,t)=>a[t]??{at:[0,0,0],color:[0,0,0],strength:0,reach:1});e.uniform3f(t(`u_sun`),...n),e.uniform3f(t(`u_painted`),...r),e.uniform4fv(t(`u_lamp_at`),o.flatMap(({at:e,reach:t})=>[...e,t])),e.uniform3fv(t(`u_lamp`),o.flatMap(({color:e,strength:t})=>e.map(e=>e*t))),e.uniform1f(t(`u_lamps`),a.length)}var _=`
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_seen = u_projector * vec4(a_position, 1.0); }`,v=`
uniform vec4 u_light;
vec3 lit(vec4 color, vec3 seen) { return min(mix(seen, vec3(dot(seen, vec3(0.3, 0.59, 0.11))), u_light.a) * u_light.rgb, color.a); }`,y=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_sheet;
uniform float u_fade;
${v}
varying vec4 v_seen;
void main() {
    vec2 at = v_seen.xy / v_seen.w;
    // beside and above the picture it goes on as its own mirror image: a wide screen sees farther than the picture reaches
    float down = abs(u_sheet.z - (at.y - u_sheet.w) / u_sheet.y);
    float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge, from u_fade on
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(u_fade, u_fade + 0.2, down));
    gl_FragColor = vec4(lit(color, color.rgb), color.a);
}`,b=`
attribute vec2 a_corner;
uniform mat4 u_matrix;
uniform vec3 u_at, u_right;
uniform vec3 u_size; // width, height, share of the height that hangs below the feet
varying vec2 v_uv;
varying vec3 v_at;
void main() {
    vec3 place = u_at + u_right * a_corner.x * u_size.x + vec3(0.0, 1.0, 0.0) * (a_corner.y - u_size.z) * u_size.y;
    gl_Position = u_matrix * vec4(place, 1.0);
    v_uv = vec2(a_corner.x + 0.5, 1.0 - a_corner.y);
    v_at = place;
}`,x=`
precision mediump float;
uniform sampler2D u_picture, u_shape;
uniform float u_shaped, u_much, u_side, u_tinted; // it has a form; how much light falls anew; -1: the picture is mirrored; 1: it is lit already and only takes on the colours of the place
uniform vec3 u_from_up, u_from_down, u_from_left, u_from_right;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
uniform vec3 u_foot; // share of its height, wobbles across, softness: so high up it runs out into the ground, not in a straight line
${v}
${p}
varying vec2 v_uv;
varying vec3 v_at;
void main() {
    vec4 color = texture2D(u_picture, v_uv);
    if (u_foot.x > 0.0) {
        float across = v_uv.x * u_foot.y, tuft = 0.5 + 0.3 * sin(across) + 0.2 * sin(across * 2.7 + 1.3);
        color *= smoothstep(0.0, u_foot.z, (1.0 - v_uv.y) / u_foot.x - tuft * (1.0 - u_foot.z));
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
}`,S=`
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
varying vec2 v_uv;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_uv = a_uv; }`,C=`
precision mediump float;
uniform sampler2D u_picture;
${v}
varying vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(lit(color, color.rgb), color.a); }`,w=`
attribute vec3 a_position;
attribute vec2 a_uv;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_move;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec3 v_at;
void main() { v_at = a_position + u_move; gl_Position = u_matrix * vec4(v_at, 1.0); v_uv = a_uv; v_color = a_color; v_far = gl_Position.w; }`,T=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec3 u_haze;
uniform vec2 u_air;
uniform float u_solid; // what is more see-through than this is not there
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
${v}

uniform vec4 u_forms;
uniform vec2 u_step;
uniform vec3 u_eye;
uniform sampler2D u_shape; // which way every spot faces, and in blue how much it shines by itself, where the painting has such a picture (scripts/shape-places.py)
uniform float u_shaped; // 1: it has one. Then the painting is as it was painted while the sun stands where the painter had it, and is lit anew when it does not
uniform float u_pulse; // how strongly what shines by itself does so right now, around 1
${p}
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
    gl_FragColor = vec4(mix(seen, u_haze * color.a, smoothstep(u_air.x, u_air.y, v_far)), color.a * (1.0 - u_glow));
}`,E=[`round`,`tint`],D=[0,0,0,0],O=1.5,k=Object.fromEntries([`up`,`down`,`left`,`right`].map(e=>[e,[1,1,1]])),A=[1,1,1,0],j=([e,t,n,r=0])=>[e,t,n,r];function M(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);if(e.shaderSource(t,a),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(t));e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));let i=new Map,a=(e,t)=>(i.has(e)||i.set(e,t()),i.get(e));return{made:r,uniform:t=>a(t,()=>e.getUniformLocation(r,t)),attribute:t=>a(t,()=>e.getAttribLocation(r,t))}}function N(n){let r=n.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!0});if(!r)return null;let i=M(r,_,y),a=M(r,S,C),o=M(r,b,x),s=null,c=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,c),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,1,.5,1]),r.STATIC_DRAW);let u=new Map,d=new Map,f=new Map,p=new Map,m=new Map,v=e=>m.get(e)??m.set(e,V(e)).get(e),N=null,P=A,F={color:[1,1,1],reach:[1e6,1e7]},I=null,L=k,R=[],z=1,B=0;function V(e){let t=r.createTexture();return r.bindTexture(r.TEXTURE_2D,t),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,e),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),t}function H(e){let t=V(e),n=e=>e>0&&!(e&e-1);return!n(e.width)||!n(e.height)||(r.generateMipmap(r.TEXTURE_2D),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.REPEAT),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.REPEAT)),t}let U=e=>(m.has(e)||m.set(e,H(e)),m.get(e));function W(){if(!f.size)return;r.useProgram(s.made),r.uniformMatrix4fv(s.uniform(`u_matrix`),!1,N.matrix),r.uniform3f(s.uniform(`u_haze`),...F.color),r.uniform2f(s.uniform(`u_air`),...F.reach);let t=I&&e()!==`light`;t&&(g(r,s.uniform,I,R),r.uniform3f(s.uniform(`u_eye`),...N.eye),r.uniform1i(s.uniform(`u_shape`),1),r.uniform1f(s.uniform(`u_pulse`),z),r.uniform1f(s.uniform(`u_white`),B)),r.enable(r.DEPTH_TEST);let n=[[`a_position`,3,0],[`a_uv`,2,12],[`a_color`,4,20]].map(([e,t,n])=>[s.attribute(e),t,n]);for(let[e]of n)r.enableVertexAttribArray(e);let i=[...f.values()].filter(e=>e.at),a=i.some(e=>e.edges),o=i.some(e=>e.front);for(let[e,c,l]of a?[[!1,!1],[!0,!1],[!1,!0],[!1,!0,!0]]:[[!1,!1],[!0,!1]]){o&&c&&!l&&(r.depthMask(!0),r.clear(r.DEPTH_BUFFER_BIT)),r.depthFunc(e?r.LEQUAL:r.LESS),r.depthMask(!e&&(!c||!!l)),r.colorMask(!l,!l,!l,!l),r.uniform1f(s.uniform(`u_solid`),l?.5:0);for(let a of i)if(a.soft===e&&a.edges===c){r.uniform4f(s.uniform(`u_light`),...a.glow?A:P),r.uniform1f(s.uniform(`u_glow`),+!!a.glow),r.uniform3f(s.uniform(`u_move`),...a.at),r.uniform4f(s.uniform(`u_forms`),...t&&!a.glow&&!l?I.how:D),r.uniform2f(s.uniform(`u_step`),...a.step),r.uniform1f(s.uniform(`u_shaped`),+!!a.shape),a.shape&&t&&(r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,a.shape),r.activeTexture(r.TEXTURE0)),r.bindTexture(r.TEXTURE_2D,a.texture),r.bindBuffer(r.ARRAY_BUFFER,a.buffer);for(let[e,t,i]of n)r.vertexAttribPointer(e,t,r.FLOAT,!1,36,i);r.drawArrays(r.TRIANGLES,0,a.count)}}r.depthFunc(r.LESS),r.depthMask(!0),r.colorMask(!0,!0,!0,!0);for(let[e]of n)r.disableVertexAttribArray(e)}function G(){r.useProgram(i.made),r.uniformMatrix4fv(i.uniform(`u_matrix`),!1,N.matrix),r.uniform4f(i.uniform(`u_light`),...P),r.depthMask(!0),r.enable(r.DEPTH_TEST);let e=i.attribute(`a_position`);for(let t of u.values()){let{sheet:n}=t.projector;r.uniformMatrix4fv(i.uniform(`u_projector`),!1,t.projector.view.matrix),r.uniform4f(i.uniform(`u_sheet`),n.width,n.height,n.floor,n.lineY),r.uniform1f(i.uniform(`u_fade`),t.projector.fade??.8),r.bindTexture(r.TEXTURE_2D,t.texture),r.bindBuffer(r.ARRAY_BUFFER,t.buffer),r.enableVertexAttribArray(e),r.vertexAttribPointer(e,3,r.FLOAT,!1,0,0),r.drawArrays(r.TRIANGLE_STRIP,0,4)}}function K(){r.useProgram(a.made),r.uniformMatrix4fv(a.uniform(`u_matrix`),!1,N.matrix),r.uniform4f(a.uniform(`u_light`),...P),r.depthMask(!0),r.enable(r.DEPTH_TEST);let e=a.attribute(`a_position`),t=a.attribute(`a_uv`);for(let n of d.values())r.bindTexture(r.TEXTURE_2D,n.texture),r.bindBuffer(r.ARRAY_BUFFER,n.buffer),r.enableVertexAttribArray(e),r.enableVertexAttribArray(t),r.vertexAttribPointer(e,3,r.FLOAT,!1,20,0),r.vertexAttribPointer(t,2,r.FLOAT,!1,20,12),r.drawArrays(r.TRIANGLE_STRIP,0,4);r.disableVertexAttribArray(t)}function q(t){r.useProgram(o.made),r.uniformMatrix4fv(o.uniform(`u_matrix`),!1,N.matrix);let n=Math.hypot(N.right[0],N.right[2]);r.uniform3f(o.uniform(`u_right`),N.right[0]/n,0,N.right[2]/n),r.bindBuffer(r.ARRAY_BUFFER,c);let i=o.attribute(`a_corner`);r.enableVertexAttribArray(i),r.vertexAttribPointer(i,2,r.FLOAT,!1,0,0),r.depthMask(!1);let a=!t&&I&&e()!==`light`;if(a){g(r,o.uniform,I,R),r.uniform1i(o.uniform(`u_shape`),1);for(let[e,t]of Object.entries(L))r.uniform3f(o.uniform(`u_from_${e}`),...t)}let s=!t&&[...f.values()].some(e=>e.front&&e.at),u=[...p.values()].filter(e=>!t||e.always).sort((e,t)=>e.over-t.over||l(N,t.at).depth-l(N,e.at).depth);for(let e of u)e.over||e.onTop&&!s?r.disable(r.DEPTH_TEST):r.enable(r.DEPTH_TEST),r.uniform3f(o.uniform(`u_at`),...e.at),r.uniform3f(o.uniform(`u_size`),e.width,e.height,e.below),r.uniform4f(o.uniform(`u_haze`),...e.haze),r.uniform1f(o.uniform(`u_glow`),e.glow),r.uniform3f(o.uniform(`u_foot`),e.foot/e.height,e.width*(e.tufts?34:9),e.tufts?.35:.7),r.uniform4f(o.uniform(`u_light`),...e.glow?A:e.light??P),r.uniform1f(o.uniform(`u_much`),a&&e.form?I.how[0]:0),r.uniform1f(o.uniform(`u_shaped`),+!!e.shape),r.uniform1f(o.uniform(`u_tinted`),+(e.form===`tint`)),r.uniform1f(o.uniform(`u_white`),a&&e.outside&&e.shape?B:0),r.uniform1f(o.uniform(`u_side`),Math.sign(e.width)),e.shape&&a&&(r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,e.shape),r.activeTexture(r.TEXTURE0)),r.bindTexture(r.TEXTURE_2D,e.texture),r.drawArrays(r.TRIANGLE_STRIP,0,4);r.depthMask(!0)}return{look(e){N=e},light(e){P=j(e)},forms({sun:e,painted:t=e,deep:n,sheen:r=0,gloss:i=20}){I={...h(e,t),how:[n,r,i,0]}},around(e){L=e},snow(e){B=e},lamps(e,t=1){R=e,z=t},surface(e,t,n,i){let a=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,a),r.bufferData(r.ARRAY_BUFFER,new Float32Array(t.flat()),r.STATIC_DRAW),u.set(e,{buffer:a,texture:v(n),projector:i})},panel(e,t,n,[i,a,o,s]=[0,0,1,1]){let c=[[i,s],[o,s],[i,a],[o,a]],l=d.get(e)?.buffer??r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,l),r.bufferData(r.ARRAY_BUFFER,new Float32Array(t.flatMap((e,t)=>[...e,...c[t]])),r.STATIC_DRAW),d.set(e,{buffer:l,texture:v(n)})},mesh(e,{positions:n,uvs:i,colors:a},o,{soft:c=!1,edges:l=!1,front:u=!1,glow:d=!1,shape:p=null}={}){s??=M(r,w,T);let m=n.length/3,h=new Float32Array(m*9);for(let e=0,t=0;e<m;e++){for(let r=0;r<3;r++)h[t++]=n[e*3+r];for(let n=0;n<2;n++)h[t++]=i[e*2+n];for(let n=0;n<4;n++)h[t++]=a?a[e*4+n]:1}let g=f.get(e),_=g?.buffer??r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,_),r.bufferData(r.ARRAY_BUFFER,h,r.STATIC_DRAW);let[v,y]=t(o);f.set(e,{step:[O/v,O/y],shape:p&&U(p),buffer:_,count:m,soft:c,edges:l,front:u,glow:d,at:g?.at??[0,0,0],texture:U(o)})},move(e,t){let n=f.get(e);n&&(n.at=t)},air(e,t,n){F={color:e,reach:[t,n]}},sheet(e,{at:t,width:n,height:i,below:a=0,picture:o,onTop:s=!1,always:c=!1,haze:l=[0,0,0,0],glow:u=0,foot:d=0,tufts:f=!1,light:m=null,shared:h=!1,form:g=null,over:_=!1,outside:y=!1}){let b=p.get(e),x=h?U(o):b?.picture===o?b.texture:V(o);b&&b.texture!==x&&!b.shared&&r.deleteTexture(b.texture),p.set(e,{at:t,width:n,height:i,below:a,picture:o,onTop:s,always:c,haze:l,glow:u,foot:d,tufts:f,light:m&&j(m),shared:h,over:_,outside:y,form:g,shape:g&&!E.includes(g)?v(g):null,texture:x})},remove(e){let t=p.get(e);t&&!t.shared&&r.deleteTexture(t.texture),p.delete(e)},repaint(e){let t=p.get(e);t&&(r.bindTexture(r.TEXTURE_2D,t.texture),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,t.picture))},draw(e=!1){N&&(r.viewport(0,0,n.width,n.height),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT|r.DEPTH_BUFFER_BIT),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA),e||(K(),G(),W()),q(e))},dispose(){r.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{u as a,l as i,c as n,f as o,d as r,N as t};