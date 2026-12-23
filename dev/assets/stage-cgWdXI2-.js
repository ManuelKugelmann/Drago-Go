import{t as e}from"./fidelity-DFaVJUAS.js";import{n as t}from"./unpacked-m8leEC6j.js";function n(e,t){let n=Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++){let a=0;for(let n=0;n<4;n++)a+=e[n*4+i]*t[r*4+n];n[r*4+i]=a}return n}var r=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],i=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],a=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],o=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function s(e,t){let n=o(r(e,t)),s=o(i([0,1,0],n)),c=i(n,s);return[s[0],c[0],n[0],0,s[1],c[1],n[1],0,s[2],c[2],n[2],0,-a(s,e),-a(c,e),-a(n,e),1]}function c({eye:e,target:t,fovY:a,aspect:c,near:l=.1,far:u=200}){let d=o(r(t,e)),f=o(i(d,[0,1,0]));return{eye:e,target:t,fovY:a,aspect:c,forward:d,right:f,up:i(f,d),matrix:n(function(e,t,n,r){let i=1/Math.tan(e/2),a=n-r;return[i/t,0,0,0,0,i,0,0,0,0,(r+n)/a,-1,0,0,2*r*n/a,0]}(a,c,l,u),s(e,t))}}function l(e,[t,n,r]){let i=e.matrix,a=i[3]*t+i[7]*n+i[11]*r+i[15];return{x:(i[0]*t+i[4]*n+i[8]*r+i[12])/a,y:(i[1]*t+i[5]*n+i[9]*r+i[13])/a,depth:a}}function u(e,t,n){let r=Math.tan(e.fovY/2);return o([0,1,2].map(i=>e.forward[i]+e.right[i]*t*r*e.aspect+e.up[i]*n*r))}function d({eye:e,window:t,near:r=1,far:i=2e4}){let[a,o,s]=e,c=r/s,l=(t.left-a)*c,u=(t.right-a)*c,d=(t.bottom-o)*c,f=(t.top-o)*c;return{eye:e,window:t,right:[1,0,0],up:[0,1,0],forward:[0,0,-1],matrix:n([2*r/(u-l),0,0,0,0,2*r/(f-d),0,0,(u+l)/(u-l),(f+d)/(f-d),(i+r)/(r-i),-1,0,0,2*i*r/(r-i),0],[1,0,0,0,0,1,0,0,0,0,1,0,-a,-o,-s,1])}}var f=null;function p(){return(f??=globalThis.window?.matchMedia?.(`(prefers-reduced-motion: reduce)`)??{matches:!1}).matches}var m=`
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_seen = u_projector * vec4(a_position, 1.0); }`,h=`
uniform vec4 u_light;
vec3 lit(vec4 color, vec3 seen) { return min(mix(seen, vec3(dot(seen, vec3(0.3, 0.59, 0.11))), u_light.a) * u_light.rgb, color.a); }`,g=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_sheet;
uniform float u_fade;
${h}
varying vec4 v_seen;
void main() {
    vec2 at = v_seen.xy / v_seen.w;
    // beside and above the picture it goes on as its own mirror image: a wide screen sees farther than the picture reaches
    float down = abs(u_sheet.z - (at.y - u_sheet.w) / u_sheet.y);
    float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge, from u_fade on
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(u_fade, u_fade + 0.2, down));
    gl_FragColor = vec4(lit(color, color.rgb), color.a);
}`,_=`
attribute vec2 a_corner;
uniform mat4 u_matrix;
uniform vec3 u_at, u_right;
uniform vec3 u_size; // width, height, share of the height that hangs below the feet
varying vec2 v_uv;
void main() {
    vec3 place = u_at + u_right * a_corner.x * u_size.x + vec3(0.0, 1.0, 0.0) * (a_corner.y - u_size.z) * u_size.y;
    gl_Position = u_matrix * vec4(place, 1.0);
    v_uv = vec2(a_corner.x + 0.5, 1.0 - a_corner.y);
}`,v=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
uniform vec3 u_foot; // share of its height, wobbles across, softness: so high up it runs out into the ground, not in a straight line
${h}
varying vec2 v_uv;
void main() {
    vec4 color = texture2D(u_picture, v_uv);
    if (u_foot.x > 0.0) {
        float across = v_uv.x * u_foot.y, tuft = 0.5 + 0.3 * sin(across) + 0.2 * sin(across * 2.7 + 1.3);
        color *= smoothstep(0.0, u_foot.z, (1.0 - v_uv.y) / u_foot.x - tuft * (1.0 - u_foot.z));
    }
    if (color.a < 0.02) discard;
    gl_FragColor = vec4(lit(color, mix(color.rgb, u_haze.rgb * color.a, u_haze.a)), color.a * (1.0 - u_glow));
}`,y=`
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
varying vec2 v_uv;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_uv = a_uv; }`,b=`
precision mediump float;
uniform sampler2D u_picture;
${h}
varying vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(lit(color, color.rgb), color.a); }`,x=`
attribute vec3 a_position;
attribute vec2 a_uv;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_move;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec3 v_at;
void main() { v_at = a_position + u_move; gl_Position = u_matrix * vec4(v_at, 1.0); v_uv = a_uv; v_color = a_color; v_far = gl_Position.w; }`,S=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec3 u_haze;
uniform vec2 u_air;
uniform float u_solid; // what is more see-through than this is not there
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
${h}

uniform vec4 u_forms;
uniform vec2 u_step;
uniform vec3 u_sun;
uniform vec3 u_eye;
uniform sampler2D u_shape; // which way every spot faces, where the painting has such a picture (scripts/shape-places.py)
uniform vec3 u_painted; // where the painter's own light comes from
uniform float u_shaped; // 1: it has one. Then the painting is as it was painted while the sun stands where the painter had it, and is lit anew when it does not
float high(vec2 uv) { return dot(texture2D(u_picture, uv).rgb, vec3(0.3, 0.59, 0.11)); }
vec3 formed(vec4 color, vec2 uv, vec3 at) {
    if (u_forms.x <= 0.0) return color.rgb;
    if (u_shaped > 0.5) {
        vec3 faces = normalize(texture2D(u_shape, uv).rgb * 2.0 - 1.0);
        float spark = pow(max(0.0, dot(faces, normalize(u_sun + normalize(u_eye - at)))), u_forms.z);
        // only what faces sideways: ground and sky have the colour of the hour already
        float more = clamp(1.0 + 0.5 * u_forms.x * faces.x * (u_sun.x - u_painted.x), 0.7, 1.4), bright = dot(color.rgb, vec3(0.3, 0.59, 0.11)) / max(color.a, 0.01);
        if (more > 1.0) more = 1.0 + (more - 1.0) * (1.0 - smoothstep(0.35, 0.95, bright)); // what is bright already does not burn out
        return color.rgb * more + color.a * u_forms.y * spark * smoothstep(0.1, 0.5, bright) * (1.0 - bright);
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
    gl_FragColor = vec4(mix(seen, u_haze * color.a, smoothstep(u_air.x, u_air.y, v_far)), color.a * (1.0 - u_glow));
}`,C=e=>{let t=Math.hypot(...e);return e.map(e=>e/t)},w=[0,0,0,0],T=1.5,E=[1,1,1,0],D=([e,t,n,r=0])=>[e,t,n,r];function O(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);if(e.shaderSource(t,a),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(t));e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));let i=new Map,a=(e,t)=>(i.has(e)||i.set(e,t()),i.get(e));return{made:r,uniform:t=>a(t,()=>e.getUniformLocation(r,t)),attribute:t=>a(t,()=>e.getAttribLocation(r,t))}}function k(n){let r=n.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!0});if(!r)return null;let i=O(r,m,g),a=O(r,y,b),o=O(r,_,v),s=null,c=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,c),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,1,.5,1]),r.STATIC_DRAW);let u=new Map,d=new Map,f=new Map,p=new Map,h=new Map,k=e=>h.get(e)??h.set(e,P(e)).get(e),A=null,j=E,M={color:[1,1,1],reach:[1e6,1e7]},N=null;function P(e){let t=r.createTexture();return r.bindTexture(r.TEXTURE_2D,t),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,e),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),t}function F(e){let t=P(e),n=e=>e>0&&!(e&e-1);return!n(e.width)||!n(e.height)||(r.generateMipmap(r.TEXTURE_2D),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.REPEAT),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.REPEAT)),t}let I=e=>(h.has(e)||h.set(e,F(e)),h.get(e));function L(){if(!f.size)return;r.useProgram(s.made),r.uniformMatrix4fv(s.uniform(`u_matrix`),!1,A.matrix),r.uniform3f(s.uniform(`u_haze`),...M.color),r.uniform2f(s.uniform(`u_air`),...M.reach);let t=N&&e()!==`light`;t&&(r.uniform3f(s.uniform(`u_sun`),...N.sun),r.uniform3f(s.uniform(`u_painted`),...N.painted),r.uniform3f(s.uniform(`u_eye`),...A.eye),r.uniform1i(s.uniform(`u_shape`),1)),r.enable(r.DEPTH_TEST);let n=[[`a_position`,3,0],[`a_uv`,2,12],[`a_color`,4,20]].map(([e,t,n])=>[s.attribute(e),t,n]);for(let[e]of n)r.enableVertexAttribArray(e);let i=[...f.values()].filter(e=>e.at),a=i.some(e=>e.edges),o=i.some(e=>e.front);for(let[e,c,l]of a?[[!1,!1],[!0,!1],[!1,!0],[!1,!0,!0]]:[[!1,!1],[!0,!1]]){o&&c&&!l&&(r.depthMask(!0),r.clear(r.DEPTH_BUFFER_BIT)),r.depthFunc(e?r.LEQUAL:r.LESS),r.depthMask(!e&&(!c||!!l)),r.colorMask(!l,!l,!l,!l),r.uniform1f(s.uniform(`u_solid`),l?.5:0);for(let a of i)if(a.soft===e&&a.edges===c){r.uniform4f(s.uniform(`u_light`),...a.glow?E:j),r.uniform1f(s.uniform(`u_glow`),+!!a.glow),r.uniform3f(s.uniform(`u_move`),...a.at),r.uniform4f(s.uniform(`u_forms`),...t&&!a.glow&&!l?N.how:w),r.uniform2f(s.uniform(`u_step`),...a.step),r.uniform1f(s.uniform(`u_shaped`),+!!a.shape),a.shape&&t&&(r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,a.shape),r.activeTexture(r.TEXTURE0)),r.bindTexture(r.TEXTURE_2D,a.texture),r.bindBuffer(r.ARRAY_BUFFER,a.buffer);for(let[e,t,i]of n)r.vertexAttribPointer(e,t,r.FLOAT,!1,36,i);r.drawArrays(r.TRIANGLES,0,a.count)}}r.depthFunc(r.LESS),r.depthMask(!0),r.colorMask(!0,!0,!0,!0);for(let[e]of n)r.disableVertexAttribArray(e)}function R(){r.useProgram(i.made),r.uniformMatrix4fv(i.uniform(`u_matrix`),!1,A.matrix),r.uniform4f(i.uniform(`u_light`),...j),r.depthMask(!0),r.enable(r.DEPTH_TEST);let e=i.attribute(`a_position`);for(let t of u.values()){let{sheet:n}=t.projector;r.uniformMatrix4fv(i.uniform(`u_projector`),!1,t.projector.view.matrix),r.uniform4f(i.uniform(`u_sheet`),n.width,n.height,n.floor,n.lineY),r.uniform1f(i.uniform(`u_fade`),t.projector.fade??.8),r.bindTexture(r.TEXTURE_2D,t.texture),r.bindBuffer(r.ARRAY_BUFFER,t.buffer),r.enableVertexAttribArray(e),r.vertexAttribPointer(e,3,r.FLOAT,!1,0,0),r.drawArrays(r.TRIANGLE_STRIP,0,4)}}function z(){r.useProgram(a.made),r.uniformMatrix4fv(a.uniform(`u_matrix`),!1,A.matrix),r.uniform4f(a.uniform(`u_light`),...j),r.depthMask(!0),r.enable(r.DEPTH_TEST);let e=a.attribute(`a_position`),t=a.attribute(`a_uv`);for(let n of d.values())r.bindTexture(r.TEXTURE_2D,n.texture),r.bindBuffer(r.ARRAY_BUFFER,n.buffer),r.enableVertexAttribArray(e),r.enableVertexAttribArray(t),r.vertexAttribPointer(e,3,r.FLOAT,!1,20,0),r.vertexAttribPointer(t,2,r.FLOAT,!1,20,12),r.drawArrays(r.TRIANGLE_STRIP,0,4);r.disableVertexAttribArray(t)}function B(e){r.useProgram(o.made),r.uniformMatrix4fv(o.uniform(`u_matrix`),!1,A.matrix);let t=Math.hypot(A.right[0],A.right[2]);r.uniform3f(o.uniform(`u_right`),A.right[0]/t,0,A.right[2]/t),r.bindBuffer(r.ARRAY_BUFFER,c);let n=o.attribute(`a_corner`);r.enableVertexAttribArray(n),r.vertexAttribPointer(n,2,r.FLOAT,!1,0,0),r.depthMask(!1);let i=!e&&[...f.values()].some(e=>e.front&&e.at),a=[...p.values()].filter(t=>!e||t.always).sort((e,t)=>l(A,t.at).depth-l(A,e.at).depth);for(let e of a)e.onTop&&!i?r.disable(r.DEPTH_TEST):r.enable(r.DEPTH_TEST),r.uniform3f(o.uniform(`u_at`),...e.at),r.uniform3f(o.uniform(`u_size`),e.width,e.height,e.below),r.uniform4f(o.uniform(`u_haze`),...e.haze),r.uniform1f(o.uniform(`u_glow`),e.glow),r.uniform3f(o.uniform(`u_foot`),e.foot/e.height,e.width*(e.tufts?34:9),e.tufts?.35:.7),r.uniform4f(o.uniform(`u_light`),...e.glow?E:e.light??j),r.bindTexture(r.TEXTURE_2D,e.texture),r.drawArrays(r.TRIANGLE_STRIP,0,4);r.depthMask(!0)}return{look(e){A=e},light(e){j=D(e)},forms({sun:e,painted:t=e,deep:n,sheen:r=0,gloss:i=20}){N={sun:C(e),painted:C(t),how:[n,r,i,0]}},surface(e,t,n,i){let a=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,a),r.bufferData(r.ARRAY_BUFFER,new Float32Array(t.flat()),r.STATIC_DRAW),u.set(e,{buffer:a,texture:k(n),projector:i})},panel(e,t,n,[i,a,o,s]=[0,0,1,1]){let c=[[i,s],[o,s],[i,a],[o,a]],l=d.get(e)?.buffer??r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,l),r.bufferData(r.ARRAY_BUFFER,new Float32Array(t.flatMap((e,t)=>[...e,...c[t]])),r.STATIC_DRAW),d.set(e,{buffer:l,texture:k(n)})},mesh(e,{positions:n,uvs:i,colors:a},o,{soft:c=!1,edges:l=!1,front:u=!1,glow:d=!1,shape:p=null}={}){s??=O(r,x,S);let m=n.length/3,h=new Float32Array(m*9);for(let e=0,t=0;e<m;e++){for(let r=0;r<3;r++)h[t++]=n[e*3+r];for(let n=0;n<2;n++)h[t++]=i[e*2+n];for(let n=0;n<4;n++)h[t++]=a?a[e*4+n]:1}let g=f.get(e),_=g?.buffer??r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,_),r.bufferData(r.ARRAY_BUFFER,h,r.STATIC_DRAW);let[v,y]=t(o);f.set(e,{step:[T/v,T/y],shape:p&&I(p),buffer:_,count:m,soft:c,edges:l,front:u,glow:d,at:g?.at??[0,0,0],texture:I(o)})},move(e,t){let n=f.get(e);n&&(n.at=t)},air(e,t,n){M={color:e,reach:[t,n]}},sheet(e,{at:t,width:n,height:i,below:a=0,picture:o,onTop:s=!1,always:c=!1,haze:l=[0,0,0,0],glow:u=0,foot:d=0,tufts:f=!1,light:m=null,shared:h=!1}){let g=p.get(e),_=h?I(o):g?.picture===o?g.texture:P(o);g&&g.texture!==_&&!g.shared&&r.deleteTexture(g.texture),p.set(e,{at:t,width:n,height:i,below:a,picture:o,onTop:s,always:c,haze:l,glow:u,foot:d,tufts:f,light:m&&D(m),shared:h,texture:_})},repaint(e){let t=p.get(e);t&&(r.bindTexture(r.TEXTURE_2D,t.texture),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,t.picture))},draw(e=!1){A&&(r.viewport(0,0,n.width,n.height),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT|r.DEPTH_BUFFER_BIT),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA),e||(z(),R(),L()),B(e))},dispose(){r.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{u as a,l as i,p as n,d as o,c as r,k as t};