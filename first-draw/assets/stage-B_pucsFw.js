import{Di as e,Ei as t,Oi as n,Si as r,Ti as i,ki as a}from"./main-B_AQgwHi.js";import{Hn as o,Un as s}from"./dragonWingTypes-CTy1q_Xj.js";import{r as c}from"./unpacked-D-LA39b9.js";import{h as l,i as u,o as d,p as f,t as p,u as m}from"./now-C0z5iMDP.js";function h(e,t){let n=Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++){let a=0;for(let n=0;n<4;n++)a+=e[n*4+i]*t[r*4+n];n[r*4+i]=a}return n}var g=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],_=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],v=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],y=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function b(e,t){let n=y(g(e,t)),r=y(_([0,1,0],n)),i=_(n,r);return[r[0],i[0],n[0],0,r[1],i[1],n[1],0,r[2],i[2],n[2],0,-v(r,e),-v(i,e),-v(n,e),1]}function x({eye:e,target:t,fovY:n,aspect:r,near:i=.1,far:a=200}){let o=y(g(t,e)),s=y(_(o,[0,1,0]));return{eye:e,target:t,fovY:n,aspect:r,forward:o,right:s,up:_(s,o),matrix:h(function(e,t,n,r){let i=1/Math.tan(e/2),a=n-r;return[i/t,0,0,0,0,i,0,0,0,0,(r+n)/a,-1,0,0,2*r*n/a,0]}(n,r,i,a),b(e,t))}}function S(e,[t,n,r]){let i=e.matrix,a=i[3]*t+i[7]*n+i[11]*r+i[15];return{x:(i[0]*t+i[4]*n+i[8]*r+i[12])/a,y:(i[1]*t+i[5]*n+i[9]*r+i[13])/a,depth:a}}function ee(e){let t=Math.hypot(e.right[0],e.right[2]);return[e.right[0]/t,0,e.right[2]/t]}var te=({across:e,turns:t},n,r)=>e??(t?n:r??n);function C(e,t,n){let r=Math.tan(e.fovY/2);return y([0,1,2].map(i=>e.forward[i]+e.right[i]*t*r*e.aspect+e.up[i]*n*r))}function w(e,t,n){let{window:r,eye:i}=e,a=(e,t,n)=>e+(t-e)*(n+1)/2,o=r?[a(r.left,r.right,t)-i[0],a(r.bottom,r.top,n)-i[1],-i[2]]:C(e,t,n);if(o[1]>=-1e-6)return null;let s=-e.eye[1]/o[1];return[e.eye[0]+o[0]*s,0,e.eye[2]+o[2]*s]}function T({eye:e,window:t,near:n=1,far:r=2e4}){let[i,a,o]=e,s=n/o,c=(t.left-i)*s,l=(t.right-i)*s,u=(t.bottom-a)*s,d=(t.top-a)*s;return{eye:e,window:t,right:[1,0,0],up:[0,1,0],forward:[0,0,-1],matrix:h([2*n/(l-c),0,0,0,0,2*n/(d-u),0,0,(l+c)/(l-c),(d+u)/(d-u),(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0],[1,0,0,0,0,1,0,0,0,0,1,0,-i,-a,-o,1])}}var E=1.25,D=[.3,.59,.11],O=e=>e.reduce((e,t,n)=>e+t*D[n],0),k=e=>{let t=O(e);return e.map(e=>e/t)},[A,,ne]=e,j={spring:{leaves:k(a),grass:k(a),much:[.3,.2]},autumn:{leaves:k(A),shade:k(ne),grass:k(r.autumn.tone),much:[.7,.42]},winter:{leaves:k(n.map((e,t)=>(e+i[t])/2)),grass:k([1.12,1.04,.66]),much:[.85,.9]}},M=[.06,.4],N=[-.02,.14],P=[.15,.5],F={from:[.28,.4],much:.6},I={from:[.01,.08],much:.85},L=([e,t],n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},R=(e,t,n)=>e.map((e,r)=>e+(t[r]-e)*n);function z(e,t,[n,r,i]){let[a,o,s]=e,c=Math.max(o,.001),l=O(e),u=L(M,(o-s)/c)*(1-L(N,(a-o)/c)),d=L(I.from,(Math.min(a,s)-o)/c)*I.much,f=F.much+(1-F.much)*L(F.from,(o-s)/c),p=(e,{leaves:n,shade:r=n,grass:i,much:a},o)=>R(e,R(R(r,n,L(P,l)),i,t).map(e=>e*l),u*o*(a[0]+(a[1]-a[0])*t));return R(p(p(p(e,j.spring,n),j.autumn,r*f),j.winter,i),j.winter.grass.map(e=>e*l),d*i)}var B=8;function V(e){let t=[0,1].map(()=>new Map),n=(n,r)=>{if(!t[r].has(n)){let i=[n>>10,n>>5&31,n&31].map(e=>(e+.5)*B/255),a=z(i,r,e);t[r].set(n,a.map((e,t)=>(e-i[t])*255))}return t[r].get(n)};return(e,t,r)=>{let i=e[t]/B<<10|e[t+1]/B<<5|e[t+2]/B,a=r<1?n(i,0):null,o=r>0?n(i,1):null;for(let n=0;n<3;n++)e[t+n]+=(a?a[n]*(1-r):0)+(o?o[n]*r:0)}}var H=e=>e.toFixed(4),U=e=>`vec3(${e.map(H).join(`, `)})`,W=e=>e.map(H).join(`, `),G=({leaves:e,shade:t=e,grass:n,much:r},i)=>`own = mix(own, light * mix(mix(${U(t)}, ${U(e)}, sunny), ${U(n)}, grass), leaf * ${i} * mix(${W(r)}, grass));`,re=`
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
}`,ie=96,K=160,ae=.95,oe=[`lamp`,`shine`,`star`,`firefly`,`dust`,`glint`,`flake`,`spark`,`drop`],q=e=>({shines:oe.includes(e.kind),cells:Array.from({length:d[e.kind]},(t,n)=>u(e,e.kind===`shine`?K:ie,n))});function se(e,t,{pointAt:n,depth:r,across:i}){let a=o(`scene`)>=3,s=p((typeof t==`string`?l[t]:t)??[]).map((e,t)=>({thing:e,key:`ambient${t}`,away:e.away??Math.min(...e.at.map(([e,t])=>r(e,t)))*ae,...q(e)}));return t=>{for(let{thing:r,key:o,shines:c,away:l,cells:u}of s){let s=t===null||a?f(r):m(r,t);if(!s||s.show<=0){e.remove(o);continue}let d=r.size*i*l*s.size*(c?1:Math.min(1,s.show*1.2)),[p,h,g]=n(...s.at,l);e.sheet(o,{at:[p,h-d/2,g],width:d,height:d,picture:u[s.cell],shared:!0,glow:+!!c,haze:[0,0,0,c?1-s.show:0]})}}}var ce=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function le({reach:e,mist:t=null},n,r,i){if(!t)return ce(e[0],e[1],n);let[a,o,s,c]=t.field,l=Math.hypot(Math.max(a-r,r-s,0),Math.max(o-i,i-c,0)),u=ce(0,t.soft,l);return ce(e[0]+(t.near-e[0])*u,e[1]+(t.far-e[1])*u,n)}var ue=`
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
}`,de=e=>{let t=Math.hypot(...e);return e.map(e=>e/t)},et=(e,t=e)=>({sun:de(e),painted:de(t)});function tt(e,t,{sun:n,painted:r},i){let a=i.slice(0,3),o=Array.from({length:3},(e,t)=>a[t]??{at:[0,0,0],color:[0,0,0],strength:0,reach:1});e.uniform3f(t(`u_sun`),...n),e.uniform3f(t(`u_painted`),...r),e.uniform4fv(t(`u_lamp_at`),o.flatMap(({at:e,reach:t})=>[...e,t])),e.uniform3fv(t(`u_lamp`),o.flatMap(({color:e,strength:t})=>e.map(e=>e*t))),e.uniform1f(t(`u_lamps`),a.length)}var J=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define FINE highp
#else
#define FINE mediump
#endif`,Y=`
uniform vec3 u_walk;
vec4 walked(vec4 at, float to) { at.xy *= 1.0 - u_walk.xy * (1.0 - u_walk.z / clamp(at.w, 0.1 * u_walk.z + 0.001, to * u_walk.z + 0.002)); return at; }
vec4 walked(vec4 at) { return walked(at, ${E}); }`,nt=`${Y}
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = walked(u_matrix * vec4(a_position, 1.0)); v_seen = u_projector * vec4(a_position, 1.0); }`,X=`
uniform vec4 u_light;
vec3 lit(vec4 color, vec3 seen) { return min(mix(seen, vec3(dot(seen, vec3(0.3, 0.59, 0.11))), u_light.a) * u_light.rgb, color.a); }`,rt=`${J}
precision mediump float;
uniform sampler2D u_picture;
uniform FINE vec4 u_sheet;
uniform float u_fade;
${X}
varying FINE vec4 v_seen;
void main() {
    FINE vec2 at = v_seen.xy / v_seen.w;
    // beside and above the picture it goes on as its own mirror image: a wide screen sees farther than the picture reaches
    FINE float down = abs(u_sheet.z - (at.y - u_sheet.w) / u_sheet.y);
    FINE float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge, from u_fade on
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(u_fade, u_fade + 0.2, down));
    gl_FragColor = vec4(lit(color, color.rgb), color.a);
}`,it=`${Y}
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
    gl_Position = walked(u_matrix * vec4(place, 1.0));
    v_uv = vec2(a_corner.x + 0.5, 1.0 - up);
    v_at = place;
}`,at=`${J}
precision mediump float;
uniform sampler2D u_picture, u_shape;
uniform float u_shaped, u_much, u_side, u_tinted; // it has a form; how much light falls anew; -1: the picture is mirrored; 1: it is lit already and only takes on the colours of the place
uniform vec3 u_from_up, u_from_down, u_from_left, u_from_right;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
uniform vec4 u_foot; // share of its height, wobbles across, softness: over so much of it it runs out into the ground, not in a straight line; below the last share nothing is seen of it
uniform float u_blades; // it stands in grass: so many blades before its foot, from one side to the other
${X}
${ue}
${re}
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
}`,ot=`${Y}
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
uniform float u_to;
varying vec2 v_uv;
void main() { gl_Position = walked(u_matrix * vec4(a_position, 1.0), u_to); v_uv = a_uv; }`,st=`${J}
precision mediump float;
uniform sampler2D u_picture;
${X}
varying FINE vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(lit(color, color.rgb), color.a); }`,ct=`${Y}
attribute vec3 a_position;
attribute vec2 a_uv;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_move;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec2 v_on;
varying vec3 v_at;
void main() { v_at = a_position + u_move; gl_Position = walked(u_matrix * vec4(v_at, 1.0)); v_uv = a_uv; v_color = a_color; v_far = gl_Position.w; v_on = gl_Position.xy; }`,lt=`${J}
precision mediump float;
uniform sampler2D u_picture;
uniform vec3 u_haze;
uniform vec2 u_air;
uniform vec4 u_field;
uniform vec3 u_mist;
uniform float u_solid; // what is more see-through than this is not there
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
// A painting lives (living.js): u_moves says what of it moves, red water, green what the wind moves, blue sky, red and blue at once water that
// falls (scripts/living-places.py). u_waves:
// angles that go round, two for the ripples, the sway of what stands, the gusts; u_airs: the angle of the clouds' shadows, how strong the wind is,
// how dark those shadows are, how much the clouds billow; u_dot: one dot of the painting. What does not move itself is never pulled along: a shore, a trunk, a rock stay.
uniform sampler2D u_moves;
uniform FINE vec2 u_dot;
uniform float u_living; // 1: this picture has one, and time goes on
uniform FINE vec4 u_waves;
uniform FINE vec4 u_airs;
${X}

uniform vec4 u_forms;
uniform FINE vec2 u_step;
uniform vec3 u_eye;
uniform sampler2D u_shape; // which way every spot faces, and in blue how much it shines by itself, where the painting has such a picture (scripts/shape-places.py)
uniform float u_shaped; // 1: it has one. Then the painting is as it was painted while the sun stands where the painter had it, and is lit anew when it does not
uniform float u_pulse; // how strongly what shines by itself does so right now, around 1
${ue}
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
${re}
varying FINE vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec2 v_on;
varying vec3 v_at;
void main() {
    FINE vec2 uv = v_uv;
    vec3 moves = vec3(0.0);
    float crest = 0.0, falls = 0.0;
    if (u_living > 0.5) {
        moves = texture2D(u_moves, uv).rgb;
        FINE vec2 px = uv / u_dot; // where this spot lies, in dots of the painting
        float fall = min(moves.r, moves.b);
        moves.rb -= fall;
        falls = fall * sin(px.y * 0.05 - 5.0 * u_waves.x + 2.3 * sin(px.x * 0.37) + 1.7 * sin(px.x * 0.113)); // bands of light run down it, every thread of it for itself
        // No two crests are alike: they lie unevenly far apart, bend in long and in short waves, and each is a row of short strokes that taper,
        // other ones in every row. On calm water without strokes of its own they were ruled lines else.
        FINE float rows = px.y * 0.21 + 2.3 * sin(px.y * 0.033 + 1.3) + 1.1 * sin(px.y * 0.071 - px.x * 0.004);
        FINE float ripple = sin(rows + u_waves.x + 1.7 * sin(px.x * 0.013 + u_waves.y) + 0.9 * sin(px.x * 0.047 - px.y * 0.023 - u_waves.y)), swell = sin(px.y * 0.083 - px.x * 0.017 - u_waves.y);
        FINE float stroke = sin(px.x * 0.041 + 5.0 * sin(rows * 0.37 + 0.6) + u_waves.y) * (0.6 + 0.4 * sin(px.x * 0.0173 - 3.0 * sin(rows * 0.23) - u_waves.y));
        float gust = 0.55 + 0.45 * sin(u_waves.w - v_at.x * 0.9 - v_at.z * 0.5);
        FINE vec2 off = moves.r * vec2(2.2 * ripple + 1.6 * swell, 0.5 * swell)
            + moves.g * u_airs.y * vec2((1.5 + 5.0 * gust) * sin(u_waves.z + v_at.x * 1.7 + px.y * 0.006) + 3.0 * gust, 0.0)
            + moves.b * u_airs.w * 1.6 * vec2(sin(px.y * 0.027 + u_waves.w), cos(px.x * 0.021 - u_waves.w));
        vec3 there = texture2D(u_moves, uv + off * u_dot).rgb;
        uv += off * u_dot * min(1.0, (there.r + there.g + there.b) / max(0.02, moves.r + moves.g + moves.b));
        crest = moves.r * pow(max(0.0, ripple), 6.0) * smoothstep(0.0, 0.55, stroke);
    }
    vec4 color = texture2D(u_picture, uv) * v_color;
    if (color.a < u_solid) discard;
    if (u_season.x + u_season.y + u_season.z > 0.0) color.rgb = inSeason(color.rgb, color.a, 1.0 - smoothstep(0.3, 1.0, v_at.y)); // near the ground it is grass;
    vec3 seen = lit(color, formed(color, uv, v_at));
    if (u_shaped > 0.5 && u_forms.x > 0.0) {
        vec3 shape = texture2D(u_shape, uv).rgb;
        vec3 faces = facesOf(shape.rg);
        if (u_white > 0.0) seen = snowed(seen, color.rgb, faces, color.a, u_light.rgb);
        seen = mix(seen + lamplight(color.rgb, faces, v_at) * color.a, color.rgb * u_pulse, shape.b);
    }
    if (u_living > 0.5) { // light on the crests, in the colour of the hour; and the shadows of the clouds, which drift over all that is not sky at all
        seen += crest * 0.09 * u_light.rgb * color.a;
        seen *= 1.0 + 0.08 * falls;
        FINE vec2 on = v_on / v_far; // where it is seen in the window, not where it stands: the net of a painting is coarse, and a shadow that went by its depth would show every piece of it between a near trunk and the far haze
        seen *= 1.0 - u_airs.z * (1.0 - smoothstep(0.0, 0.05, moves.b)) * smoothstep(0.25, 0.9, 0.5 + 0.5 * sin(on.x * 2.6 + on.y * 1.7 - u_airs.x)) * (0.5 + 0.5 * sin(on.x * 1.1 - on.y * 2.3 + 1.3));
    }
    vec2 reach = mix(u_air, u_mist.xy, smoothstep(0.0, u_mist.z, length(max(max(u_field.xy - v_at.xz, v_at.xz - u_field.zw), 0.0))));
    gl_FragColor = vec4(mix(seen, u_haze * color.a * (1.0 - u_glow), smoothstep(reach.x, reach.y, v_far)), color.a * (1.0 - u_glow));
}`,ut=[`round`,`tint`],dt=24,en=[0,0,0,0],tn=1.5,nn=Object.fromEntries([`up`,`down`,`left`,`right`].map(e=>[e,[1,1,1]])),Z=[0,0,0],rn=[1,1,1,0],an=([e,t,n,r=0])=>[e,t,n,r];function Q(e,t,n){let r=e.createProgram(),i=[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]].map(([t,n])=>{let i=e.createShader(t);return e.shaderSource(i,n),e.compileShader(i),e.attachShader(r,i),i});e.linkProgram(r);let a=new Map,o=(e,t)=>(a.has(e)||a.set(e,t()),a.get(e));return{made:r,shaders:i,uniform:t=>o(t,()=>e.getUniformLocation(r,t)),attribute:t=>o(t,()=>e.getAttribLocation(r,t))}}function on(e,t){let n=new Map;return(r,i,a,o,s)=>{let c=n.get(r);if(!c)n.set(r,[i,a,o,s]);else if(c[0]===i&&c[1]===a&&c[2]===o&&c[3]===s)return;else c[0]=i,c[1]=a,c[2]=o,c[3]=s;a===void 0?e.uniform1f(t.uniform(r),i):e.uniform4f(t.uniform(r),i,a,o,s)}}function $(e,{made:t,shaders:n}){if(!(e.isContextLost()||e.getProgramParameter(t,e.LINK_STATUS)))throw Error([...n.map(t=>e.getShaderInfoLog(t)),e.getProgramInfoLog(t)].filter(Boolean).join(`
`))}var sn=640,cn=4,ln=15,un=4e3;function dn(e,{patient:n=!1}={}){let r={alpha:!0,premultipliedAlpha:!0,antialias:!0},i=e.getContext(`webgl2`,r),a=i??e.getContext(`webgl`,r);if(!a)return null;let o=a.getParameter(a.SAMPLES),l=n&&a.getExtension(`KHR_parallel_shader_compile`),u=Q(a,nt,rt),d=Q(a,ot,st),f=Q(a,it,at),p=Q(a,ct,lt),m=[u,d,f,p];if(!n)for(let e of m.slice(0,3))$(a,e);let h=!1,g=n,_=null,v=!1,y=[],b=new WeakSet,x=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,x),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,.5,.5,.5,-.5,1,.5,1]),a.STATIC_DRAW);let C=new Map,w=new Map,T=new Map,D=new Map,O=new Map,k=e=>O.get(e)??O.set(e,W(e)).get(e),A=new Map,ne=e=>A.get(e)??A.set(e,c(e)).get(e),j=null,M=null,N=rn,P={color:[1,1,1],reach:[1e6,1e7]},F=null,I=nn,L=[],R=1,z=0,B=t,V=null;function H({made:e,picture:t,small:n}){a.bindTexture(a.TEXTURE_2D,e),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,a.RGBA,a.UNSIGNED_BYTE,t),n&&a.generateMipmap(a.TEXTURE_2D)}let U=e=>{let t=y.findIndex(t=>t.made===e);t>=0&&y.splice(t,1)};function W(e,t=!1,n=t){let r=a.createTexture(),i={made:r,picture:e,small:t};return t&&b.add(r),a.bindTexture(a.TEXTURE_2D,r),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,t?a.LINEAR_MIPMAP_LINEAR:a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,n?a.REPEAT:a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,n?a.REPEAT:a.CLAMP_TO_EDGE),g?y.push(i):H(i),r}let G=e=>e>0&&!(e&e-1),re=e=>{let t=G(e.width)&&G(e.height);return W(e,t||!!i&&Math.max(e.width,e.height)<=sn,t)};function ie(){for(let e of m)$(a,e);for(h=!0;y.length;)H(y.shift());g=!1}let K=e=>(O.has(e)||O.set(e,re(e)),O.get(e));function ae(){if(!T.size)return;a.useProgram(p.made),a.uniformMatrix4fv(p.uniform(`u_matrix`),!1,j.matrix),a.uniform3fv(p.uniform(`u_walk`),j.walk??Z),a.uniform3f(p.uniform(`u_haze`),...P.color),a.uniform2f(p.uniform(`u_air`),...P.reach),a.uniform4f(p.uniform(`u_field`),...P.mist?.field??[0,0,0,0]),a.uniform3f(p.uniform(`u_mist`),...P.mist?[P.mist.near,P.mist.far,P.mist.soft]:[...P.reach,1]);let e=s()!==`light`,n=F&&e;V&&(a.uniform4f(p.uniform(`u_waves`),...V.waves),a.uniform4f(p.uniform(`u_airs`),...V.air)),n&&(tt(a,p.uniform,F,L),a.uniform3f(p.uniform(`u_eye`),...j.eye),a.uniform1i(p.uniform(`u_shape`),1),a.uniform1f(p.uniform(`u_pulse`),R),a.uniform1f(p.uniform(`u_white`),z)),a.enable(a.DEPTH_TEST);let r=[[`a_position`,3,0],[`a_uv`,2,12],[`a_color`,4,20]].map(([e,t,n])=>[p.attribute(e),t,n]);for(let[e]of r)a.enableVertexAttribArray(e);let i=[...T.values()].filter(e=>e.at),c=i.some(e=>e.edges),l=i.some(e=>e.front||e.back);for(let[s,u,d]of c||l?[[!1,!1],[!0,!1],[!1,!0],[!1,!0,!0]]:[[!1,!1],[!0,!1]]){l&&u&&!d&&(a.depthMask(!0),a.clear(a.DEPTH_BUFFER_BIT)),a.depthFunc(s?a.LEQUAL:a.LESS),a.depthMask(!s&&(!u||!!d)),a.colorMask(!d,!d,!d,!d),d&&o>1&&a.enable(a.SAMPLE_ALPHA_TO_COVERAGE),a.uniform1f(p.uniform(`u_solid`),d?o>1?.1:.5:0);for(let o of i){if(o.soft!==s||o.edges!==u)continue;a.uniform4f(p.uniform(`u_light`),...o.glow?rn:o.light??N),a.uniform1f(p.uniform(`u_glow`),+!!o.glow),a.uniform4f(p.uniform(`u_season`),...o.glow?t:B),a.uniform3f(p.uniform(`u_move`),...o.at),a.uniform4f(p.uniform(`u_forms`),...n&&!o.glow&&!d?F.how:en),a.uniform2f(p.uniform(`u_step`),...o.step),a.uniform1f(p.uniform(`u_shaped`),+!!o.shape),o.shape&&n&&(a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,o.shape),a.activeTexture(a.TEXTURE0));let i=!!(e&&V&&o.living);a.uniform1f(p.uniform(`u_living`),+!!i),a.uniform1i(p.uniform(`u_moves`),i?2:0),i&&(a.uniform2f(p.uniform(`u_dot`),...o.dot),a.activeTexture(a.TEXTURE2),a.bindTexture(a.TEXTURE_2D,o.living),a.activeTexture(a.TEXTURE0)),a.bindTexture(a.TEXTURE_2D,o.texture),a.bindBuffer(a.ARRAY_BUFFER,o.buffer);for(let[e,t,n]of r)a.vertexAttribPointer(e,t,a.FLOAT,!1,36,n);a.drawArrays(a.TRIANGLES,0,o.count)}}a.disable(a.SAMPLE_ALPHA_TO_COVERAGE),a.depthFunc(a.LESS),a.depthMask(!0),a.colorMask(!0,!0,!0,!0);for(let[e]of r)a.disableVertexAttribArray(e)}function oe(){a.useProgram(u.made),a.uniformMatrix4fv(u.uniform(`u_matrix`),!1,j.matrix),a.uniform3fv(u.uniform(`u_walk`),j.walk??Z),a.uniform4f(u.uniform(`u_light`),...N),a.depthMask(!0),a.enable(a.DEPTH_TEST);let e=u.attribute(`a_position`);for(let t of C.values()){let{sheet:n}=t.projector;a.uniformMatrix4fv(u.uniform(`u_projector`),!1,t.projector.view.matrix),a.uniform4f(u.uniform(`u_sheet`),n.width,n.height,n.floor,n.lineY),a.uniform1f(u.uniform(`u_fade`),t.projector.fade??.8),a.bindTexture(a.TEXTURE_2D,t.texture),a.bindBuffer(a.ARRAY_BUFFER,t.buffer),a.enableVertexAttribArray(e),a.vertexAttribPointer(e,3,a.FLOAT,!1,0,0),a.drawArrays(a.TRIANGLE_STRIP,0,4)}}function q(){a.useProgram(d.made),a.uniformMatrix4fv(d.uniform(`u_matrix`),!1,j.matrix),a.uniform3fv(d.uniform(`u_walk`),j.walk??Z),a.depthMask(!0),a.enable(a.DEPTH_TEST);let e=d.attribute(`a_position`),t=d.attribute(`a_uv`);for(let n of w.values())a.uniform4f(d.uniform(`u_light`),...n.light??N),a.uniform1f(d.uniform(`u_to`),n.to),a.bindTexture(a.TEXTURE_2D,n.texture),a.bindBuffer(a.ARRAY_BUFFER,n.buffer),a.enableVertexAttribArray(e),a.enableVertexAttribArray(t),a.vertexAttribPointer(e,3,a.FLOAT,!1,20,0),a.vertexAttribPointer(t,2,a.FLOAT,!1,20,12),a.drawArrays(a.TRIANGLE_STRIP,0,4);a.disableVertexAttribArray(t)}function se(e){a.useProgram(f.made),a.uniformMatrix4fv(f.uniform(`u_matrix`),!1,j.matrix),a.uniform3fv(f.uniform(`u_walk`),j.walk??Z);let n=ee(j);a.bindBuffer(a.ARRAY_BUFFER,x);let r=f.attribute(`a_corner`);a.enableVertexAttribArray(r),a.vertexAttribPointer(r,2,a.FLOAT,!1,0,0),a.depthMask(!1);let i=!e&&F&&s()!==`light`;if(i){tt(a,f.uniform,F,L),a.uniform1i(f.uniform(`u_shape`),1);for(let[e,t]of Object.entries(I))a.uniform3f(f.uniform(`u_from_${e}`),...t)}let o=!e&&[...T.values()].some(e=>e.front&&e.at),c=[],l=on(a,f),[u,d,p]=j.eye;for(let t of D.values())(!e||t.always)&&c.push({one:t,depth:S(j,t.at).depth});c.sort((e,t)=>e.one.over-t.one.over||t.depth-e.depth);let m=null;for(let{one:e,depth:r}of c){e.over||e.onTop&&!o?a.disable(a.DEPTH_TEST):a.enable(a.DEPTH_TEST);let s=P.mist&&!e.haze[3]&&!e.glow&&!e.over;a.uniform3f(f.uniform(`u_at`),...e.at),a.uniform3f(f.uniform(`u_right`),...te(e,n,M)),a.uniform3f(f.uniform(`u_size`),e.width,e.height,e.below),l(`u_lies`,u,d,p,+!!e.lies),s?l(`u_haze`,P.color[0],P.color[1],P.color[2],le(P,r,e.at[0],e.at[2])):l(`u_haze`,e.haze[0],e.haze[1],e.haze[2],e.haze[3]),l(`u_glow`,e.glow),a.uniform4f(f.uniform(`u_foot`),e.foot/e.height,e.width*9,e.soft,e.cut),l(`u_blades`,e.tufts?Math.abs(e.width)*dt:0);let c=e.glow?rn:e.light??N,h=e.grown?B:t;l(`u_light`,c[0],c[1],c[2],c[3]),l(`u_much`,i&&e.form?F.how[0]:0),l(`u_shaped`,+!!e.shape),l(`u_tinted`,+(e.form===`tint`)),l(`u_white`,i&&e.outside&&e.shape?z:0),l(`u_season`,h[0],h[1],h[2],+(e.grown===`grass`)),l(`u_side`,Math.sign(e.width)),e.shape&&i&&(a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,e.shape),a.activeTexture(a.TEXTURE0)),e.texture!==m&&(m=e.texture,a.bindTexture(a.TEXTURE_2D,m)),a.drawArrays(a.TRIANGLE_STRIP,0,6)}a.depthMask(!0)}return{look(e){j=e},rest(e){M=e&&ee(e)},light(e){N=an(e)},forms({sun:e,painted:t=e,deep:n,sheen:r=0,gloss:i=20}){F={...et(e,t),how:[n,r,i,0]}},around(e){I=e},snow(e){z=e},season(e){B=e},lamps(e,t=1){L=e,R=t},alive(e){V=e},surface(e,t,n,r){let i=C.get(e)?.buffer??a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,i),a.bufferData(a.ARRAY_BUFFER,new Float32Array(t.flat()),a.STATIC_DRAW),C.set(e,{buffer:i,texture:k(n),projector:r})},panel(e,t,n,[r,i,o,s]=[0,0,1,1],c=E){let l=[[r,s],[o,s],[r,i],[o,i]],u=w.get(e)?.buffer??a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,u),a.bufferData(a.ARRAY_BUFFER,new Float32Array(t.flatMap((e,t)=>[...e,...l[t]])),a.STATIC_DRAW),w.set(e,{buffer:u,texture:k(n),light:w.get(e)?.light??null,to:c})},mesh(e,{positions:t,uvs:n,colors:r},i,{soft:o=!1,edges:s=!1,front:c=!1,back:l=!1,glow:u=!1,plain:d=!1,shape:f=null,living:m=null}={}){!g&&!h&&($(a,p),h=!0);let _=t.length/3,v=new Float32Array(_*9);for(let e=0,i=0;e<_;e++){for(let n=0;n<3;n++)v[i++]=t[e*3+n];for(let t=0;t<2;t++)v[i++]=n[e*2+t];for(let t=0;t<4;t++)v[i++]=r?r[e*4+t]:1}let y=T.get(e),b=y?.buffer??a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,b),a.bufferData(a.ARRAY_BUFFER,v,a.STATIC_DRAW);let[x,S]=ne(i);T.set(e,{step:d?[0,0]:[tn/x,tn/S],dot:[1/x,1/S],shape:f&&K(f),living:m&&K(m),buffer:b,count:_,soft:o,edges:s,front:c,back:l,glow:u,at:y?.at??[0,0,0],light:y?.light??null,texture:K(i)})},move(e,t){let n=T.get(e);n&&(n.at=t)},lightOn(e,t){let n=T.get(e)??w.get(e);n&&(n.light=t&&an(t))},air(e,t,n,r=null){P={color:e,reach:[t,n],mist:r}},sheet(e,{at:t,width:n,height:r,below:o=0,picture:s,onTop:c=!1,always:l=!1,haze:u=[0,0,0,0],glow:d=0,foot:f=0,cut:p=0,tufts:m=!1,soft:h=.7,light:g=null,shared:_=!1,form:v=null,over:y=!1,turn:b=null,turns:x=!1,outside:S=!1,grown:ee=null,lies:te=!1}){let C=D.get(e),w=_?K(s):C?.picture===s?C.texture:W(s,!!i,!1);C&&C.texture!==w&&!C.shared&&(U(C.texture),a.deleteTexture(C.texture)),D.set(e,{at:t,width:n,height:r,below:o,picture:s,onTop:c,always:l,haze:u,glow:d,foot:f,cut:p,tufts:m,soft:h,light:g&&an(g),shared:_,over:y,across:b===null?null:[Math.cos(b),0,-Math.sin(b)],turns:x,outside:S,grown:ee,lies:te,form:v,shape:v&&!ut.includes(v)?k(v):null,texture:w})},remove(e){let t=D.get(e);t&&!t.shared&&(U(t.texture),a.deleteTexture(t.texture)),D.delete(e);for(let t of[w,T]){let n=t.get(e);n&&(a.deleteBuffer(n.buffer),t.delete(e))}},forget(e){let t=O.get(e);t&&(U(t),a.deleteTexture(t),O.delete(e),A.delete(e))},repaint(e){let t=D.get(e);t&&(U(t.texture),a.bindTexture(a.TEXTURE_2D,t.texture),b.delete(t.texture)&&a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,a.RGBA,a.UNSIGNED_BYTE,t.picture))},ready(){return _??=new Promise(e=>{let t=performance.now(),n=t=>{g=!1,e(t)};setTimeout(function e(){if(v||a.isContextLost())return n(!1);let r=performance.now();for(;y.length&&(H(y.shift()),!(performance.now()-r>=cn)););if(!(!l||r-t>un||m.every(e=>a.getProgramParameter(e.made,l.COMPLETION_STATUS_KHR)))||y.length)return void setTimeout(e,y.length?0:ln);try{ie()}catch(e){return console.warn(e),n(!1)}return n(!0)},0)})},draw(t=!1){j&&(g&&ie(),a.viewport(0,0,e.width,e.height),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),t||(q(),oe(),ae()),se(t))},dispose(){v=!0,a.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{V as a,w as c,T as d,z as i,S as l,se as n,E as o,q as r,x as s,dn as t,C as u};