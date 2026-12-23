function e(e,t){let n=Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++){let a=0;for(let n=0;n<4;n++)a+=e[n*4+i]*t[r*4+n];n[r*4+i]=a}return n}var t=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],n=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],r=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],i=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function a(e,a){let o=i(t(e,a)),s=i(n([0,1,0],o)),c=n(o,s);return[s[0],c[0],o[0],0,s[1],c[1],o[1],0,s[2],c[2],o[2],0,-r(s,e),-r(c,e),-r(o,e),1]}function o({eye:r,target:o,fovY:s,aspect:c,near:l=.1,far:u=200}){let d=i(t(o,r)),f=i(n(d,[0,1,0]));return{eye:r,target:o,fovY:s,aspect:c,forward:d,right:f,up:n(f,d),matrix:e(function(e,t,n,r){let i=1/Math.tan(e/2),a=n-r;return[i/t,0,0,0,0,i,0,0,0,0,(r+n)/a,-1,0,0,2*r*n/a,0]}(s,c,l,u),a(r,o))}}function s(e,[t,n,r]){let i=e.matrix,a=i[3]*t+i[7]*n+i[11]*r+i[15];return{x:(i[0]*t+i[4]*n+i[8]*r+i[12])/a,y:(i[1]*t+i[5]*n+i[9]*r+i[13])/a,depth:a}}function c(e,t,n){let r=Math.tan(e.fovY/2);return i([0,1,2].map(i=>e.forward[i]+e.right[i]*t*r*e.aspect+e.up[i]*n*r))}function l({eye:t,window:n,near:r=1,far:i=2e4}){let[a,o,s]=t,c=r/s,l=(n.left-a)*c,u=(n.right-a)*c,d=(n.bottom-o)*c,f=(n.top-o)*c;return{eye:t,window:n,right:[1,0,0],up:[0,1,0],forward:[0,0,-1],matrix:e([2*r/(u-l),0,0,0,0,2*r/(f-d),0,0,(u+l)/(u-l),(f+d)/(f-d),(i+r)/(r-i),-1,0,0,2*i*r/(r-i),0],[1,0,0,0,0,1,0,0,0,0,1,0,-a,-o,-s,1])}}var u=null;function d(){return(u??=globalThis.window?.matchMedia?.(`(prefers-reduced-motion: reduce)`)??{matches:!1}).matches}var f=`
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_seen = u_projector * vec4(a_position, 1.0); }`,p=`
uniform vec4 u_light;
vec3 lit(vec4 color, vec3 seen) { return min(mix(seen, vec3(dot(seen, vec3(0.3, 0.59, 0.11))), u_light.a) * u_light.rgb, color.a); }`,m=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_sheet;
uniform float u_fade;
${p}
varying vec4 v_seen;
void main() {
    vec2 at = v_seen.xy / v_seen.w;
    // beside and above the picture it goes on as its own mirror image: a wide screen sees farther than the picture reaches
    float down = abs(u_sheet.z - (at.y - u_sheet.w) / u_sheet.y);
    float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge, from u_fade on
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(u_fade, u_fade + 0.2, down));
    gl_FragColor = vec4(lit(color, color.rgb), color.a);
}`,h=`
attribute vec2 a_corner;
uniform mat4 u_matrix;
uniform vec3 u_at, u_right;
uniform vec3 u_size; // width, height, share of the height that hangs below the feet
varying vec2 v_uv;
void main() {
    vec3 place = u_at + u_right * a_corner.x * u_size.x + vec3(0.0, 1.0, 0.0) * (a_corner.y - u_size.z) * u_size.y;
    gl_Position = u_matrix * vec4(place, 1.0);
    v_uv = vec2(a_corner.x + 0.5, 1.0 - a_corner.y);
}`,g=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
uniform vec3 u_foot; // share of its height, wobbles across, softness: so high up it runs out into the ground, not in a straight line
${p}
varying vec2 v_uv;
void main() {
    vec4 color = texture2D(u_picture, v_uv);
    if (u_foot.x > 0.0) {
        float across = v_uv.x * u_foot.y, tuft = 0.5 + 0.3 * sin(across) + 0.2 * sin(across * 2.7 + 1.3);
        color *= smoothstep(0.0, u_foot.z, (1.0 - v_uv.y) / u_foot.x - tuft * (1.0 - u_foot.z));
    }
    if (color.a < 0.02) discard;
    gl_FragColor = vec4(lit(color, mix(color.rgb, u_haze.rgb * color.a, u_haze.a)), color.a * (1.0 - u_glow));
}`,_=`
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
varying vec2 v_uv;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_uv = a_uv; }`,v=`
precision mediump float;
uniform sampler2D u_picture;
${p}
varying vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(lit(color, color.rgb), color.a); }`,y=`
attribute vec3 a_position;
attribute vec2 a_uv;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_move;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
void main() { gl_Position = u_matrix * vec4(a_position + u_move, 1.0); v_uv = a_uv; v_color = a_color; v_far = gl_Position.w; }`,b=`
precision mediump float;
uniform sampler2D u_picture;
uniform vec3 u_haze;
uniform vec2 u_air;
uniform float u_solid; // what is more see-through than this is not there
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
${p}
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
void main() {
    vec4 color = texture2D(u_picture, v_uv) * v_color;
    if (color.a < u_solid) discard;
    vec3 seen = lit(color, color.rgb);
    gl_FragColor = vec4(mix(seen, u_haze * color.a, smoothstep(u_air.x, u_air.y, v_far)), color.a * (1.0 - u_glow));
}`,x=[1,1,1,0],S=([e,t,n,r=0])=>[e,t,n,r];function C(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);if(e.shaderSource(t,a),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(t));e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));let i=new Map,a=(e,t)=>(i.has(e)||i.set(e,t()),i.get(e));return{made:r,uniform:t=>a(t,()=>e.getUniformLocation(r,t)),attribute:t=>a(t,()=>e.getAttribLocation(r,t))}}function w(e){let t=e.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!0});if(!t)return null;let n=C(t,f,m),r=C(t,_,v),i=C(t,h,g),a=null,o=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,o),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,1,.5,1]),t.STATIC_DRAW);let c=new Map,l=new Map,u=new Map,d=new Map,p=new Map,w=e=>p.get(e)??p.set(e,O(e)).get(e),T=null,E=x,D={color:[1,1,1],reach:[1e6,1e7]};function O(e){let n=t.createTexture();return t.bindTexture(t.TEXTURE_2D,n),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),n}function k(e){let n=O(e),r=e=>e>0&&!(e&e-1);return!r(e.width)||!r(e.height)||(t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.REPEAT),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.REPEAT)),n}let A=e=>(p.has(e)||p.set(e,k(e)),p.get(e));function j(){if(!u.size)return;t.useProgram(a.made),t.uniformMatrix4fv(a.uniform(`u_matrix`),!1,T.matrix),t.uniform3f(a.uniform(`u_haze`),...D.color),t.uniform2f(a.uniform(`u_air`),...D.reach),t.enable(t.DEPTH_TEST);let e=[[`a_position`,3,0],[`a_uv`,2,12],[`a_color`,4,20]].map(([e,t,n])=>[a.attribute(e),t,n]);for(let[n]of e)t.enableVertexAttribArray(n);let n=[...u.values()].filter(e=>e.at),r=n.some(e=>e.edges),i=n.some(e=>e.front);for(let[o,s,c]of r?[[!1,!1],[!0,!1],[!1,!0],[!1,!0,!0]]:[[!1,!1],[!0,!1]]){i&&s&&!c&&(t.depthMask(!0),t.clear(t.DEPTH_BUFFER_BIT)),t.depthFunc(o?t.LEQUAL:t.LESS),t.depthMask(!o&&(!s||!!c)),t.colorMask(!c,!c,!c,!c),t.uniform1f(a.uniform(`u_solid`),c?.5:0);for(let r of n)if(r.soft===o&&r.edges===s){t.uniform4f(a.uniform(`u_light`),...r.glow?x:E),t.uniform1f(a.uniform(`u_glow`),+!!r.glow),t.uniform3f(a.uniform(`u_move`),...r.at),t.bindTexture(t.TEXTURE_2D,r.texture),t.bindBuffer(t.ARRAY_BUFFER,r.buffer);for(let[n,r,i]of e)t.vertexAttribPointer(n,r,t.FLOAT,!1,36,i);t.drawArrays(t.TRIANGLES,0,r.count)}}t.depthFunc(t.LESS),t.depthMask(!0),t.colorMask(!0,!0,!0,!0);for(let[n]of e)t.disableVertexAttribArray(n)}function M(){t.useProgram(n.made),t.uniformMatrix4fv(n.uniform(`u_matrix`),!1,T.matrix),t.uniform4f(n.uniform(`u_light`),...E),t.depthMask(!0),t.enable(t.DEPTH_TEST);let e=n.attribute(`a_position`);for(let r of c.values()){let{sheet:i}=r.projector;t.uniformMatrix4fv(n.uniform(`u_projector`),!1,r.projector.view.matrix),t.uniform4f(n.uniform(`u_sheet`),i.width,i.height,i.floor,i.lineY),t.uniform1f(n.uniform(`u_fade`),r.projector.fade??.8),t.bindTexture(t.TEXTURE_2D,r.texture),t.bindBuffer(t.ARRAY_BUFFER,r.buffer),t.enableVertexAttribArray(e),t.vertexAttribPointer(e,3,t.FLOAT,!1,0,0),t.drawArrays(t.TRIANGLE_STRIP,0,4)}}function N(){t.useProgram(r.made),t.uniformMatrix4fv(r.uniform(`u_matrix`),!1,T.matrix),t.uniform4f(r.uniform(`u_light`),...E),t.depthMask(!0),t.enable(t.DEPTH_TEST);let e=r.attribute(`a_position`),n=r.attribute(`a_uv`);for(let r of l.values())t.bindTexture(t.TEXTURE_2D,r.texture),t.bindBuffer(t.ARRAY_BUFFER,r.buffer),t.enableVertexAttribArray(e),t.enableVertexAttribArray(n),t.vertexAttribPointer(e,3,t.FLOAT,!1,20,0),t.vertexAttribPointer(n,2,t.FLOAT,!1,20,12),t.drawArrays(t.TRIANGLE_STRIP,0,4);t.disableVertexAttribArray(n)}function P(e){t.useProgram(i.made),t.uniformMatrix4fv(i.uniform(`u_matrix`),!1,T.matrix);let n=Math.hypot(T.right[0],T.right[2]);t.uniform3f(i.uniform(`u_right`),T.right[0]/n,0,T.right[2]/n),t.bindBuffer(t.ARRAY_BUFFER,o);let r=i.attribute(`a_corner`);t.enableVertexAttribArray(r),t.vertexAttribPointer(r,2,t.FLOAT,!1,0,0),t.depthMask(!1);let a=!e&&[...u.values()].some(e=>e.front&&e.at),c=[...d.values()].filter(t=>!e||t.always).sort((e,t)=>s(T,t.at).depth-s(T,e.at).depth);for(let e of c)e.onTop&&!a?t.disable(t.DEPTH_TEST):t.enable(t.DEPTH_TEST),t.uniform3f(i.uniform(`u_at`),...e.at),t.uniform3f(i.uniform(`u_size`),e.width,e.height,e.below),t.uniform4f(i.uniform(`u_haze`),...e.haze),t.uniform1f(i.uniform(`u_glow`),e.glow),t.uniform3f(i.uniform(`u_foot`),e.foot/e.height,e.width*(e.tufts?34:9),e.tufts?.35:.7),t.uniform4f(i.uniform(`u_light`),...e.glow?x:e.light??E),t.bindTexture(t.TEXTURE_2D,e.texture),t.drawArrays(t.TRIANGLE_STRIP,0,4);t.depthMask(!0)}return{look(e){T=e},light(e){E=S(e)},surface(e,n,r,i){let a=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,a),t.bufferData(t.ARRAY_BUFFER,new Float32Array(n.flat()),t.STATIC_DRAW),c.set(e,{buffer:a,texture:w(r),projector:i})},panel(e,n,r,[i,a,o,s]=[0,0,1,1]){let c=[[i,s],[o,s],[i,a],[o,a]],u=l.get(e)?.buffer??t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,u),t.bufferData(t.ARRAY_BUFFER,new Float32Array(n.flatMap((e,t)=>[...e,...c[t]])),t.STATIC_DRAW),l.set(e,{buffer:u,texture:w(r)})},mesh(e,{positions:n,uvs:r,colors:i},o,{soft:s=!1,edges:c=!1,front:l=!1,glow:d=!1}={}){a??=C(t,y,b);let f=n.length/3,p=new Float32Array(f*9);for(let e=0,t=0;e<f;e++){for(let r=0;r<3;r++)p[t++]=n[e*3+r];for(let n=0;n<2;n++)p[t++]=r[e*2+n];for(let n=0;n<4;n++)p[t++]=i?i[e*4+n]:1}let m=u.get(e),h=m?.buffer??t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,h),t.bufferData(t.ARRAY_BUFFER,p,t.STATIC_DRAW),u.set(e,{buffer:h,count:f,soft:s,edges:c,front:l,glow:d,at:m?.at??[0,0,0],texture:A(o)})},move(e,t){let n=u.get(e);n&&(n.at=t)},air(e,t,n){D={color:e,reach:[t,n]}},sheet(e,{at:n,width:r,height:i,below:a=0,picture:o,onTop:s=!1,always:c=!1,haze:l=[0,0,0,0],glow:u=0,foot:f=0,tufts:p=!1,light:m=null,shared:h=!1}){let g=d.get(e),_=h?A(o):g?.picture===o?g.texture:O(o);g&&g.texture!==_&&!g.shared&&t.deleteTexture(g.texture),d.set(e,{at:n,width:r,height:i,below:a,picture:o,onTop:s,always:c,haze:l,glow:u,foot:f,tufts:p,light:m&&S(m),shared:h,texture:_})},repaint(e){let n=d.get(e);n&&(t.bindTexture(t.TEXTURE_2D,n.texture),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,n.picture))},draw(n=!1){T&&(t.viewport(0,0,e.width,e.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),n||(N(),M(),j()),P(n))},dispose(){t.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{c as a,s as i,d as n,l as o,o as r,w as t};