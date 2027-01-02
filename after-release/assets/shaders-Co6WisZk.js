import{B as e,F as t,I as n,L as r,M as i,N as a,O as o,Q as s,S as c,T as l,V as u,W as d,X as f,Y as p,Z as m,_ as h,a as g,b as _,c as v,h as y,j as b,k as x,l as S,m as ee,p as C,q as te,s as w,t as ne,u as re,v as ie,w as ae,x as T,z as oe}from"./wing-shade-BW2OV5Ng.js";import{Gc as se,Xc as ce,Yc as E,Zc as D,c as le,cc as ue,d as O,f as de,g as fe,h as pe,l as me,lc as k,m as he,p as ge,u as _e}from"./index-CeIHmSGJ.js";import{t as et}from"./hollowWorld-DQLgpOG3.js";import{n as tt,t as nt}from"./palette-CN3DC8Ni.js";import{t as rt}from"./letters-CLt8X7yE.js";import{t as it}from"./drawn-Dr0xwge2.js";import{i as at}from"./unpacked-D-LA39b9.js";var ot={day:{light:[1.02,1,.94],faded:0,haze:[.72,.83,.82],mist:[.64,.77,.79],sky:[.22,.5,.68],glow:[1,.91,.66],lamps:0},dusk:{light:[1.02,.9,.76],faded:.2,haze:[.95,.74,.6],mist:[.78,.68,.62],sky:[.55,.54,.64],glow:[1,.8,.48],lamps:.7},night:{light:[.42,.54,.77],faded:.28,haze:[.22,.36,.58],mist:[.2,.31,.47],sky:[.07,.15,.36],glow:[.36,.54,.78],lamps:1}},st={day:{light:[.99,1,.93],faded:.04,haze:[.8,.86,.74],mist:[.62,.76,.69],sky:[.4,.51,.49],glow:[1,.93,.68],lamps:.25},dusk:{light:[.98,.87,.74],faded:.2,haze:[.88,.69,.54],mist:[.68,.6,.54],sky:[.4,.37,.39],glow:[1,.76,.44],lamps:.75},night:{light:[.42,.56,.72],faded:.28,haze:[.2,.37,.48],mist:[.18,.31,.41],sky:[.07,.14,.23],glow:[.38,.66,.72],lamps:1}},ct=[.86,.9,.95],lt=[.97,1,1.03],ut=.5,dt=.7,ft=e=>{let t=.3*e[0]+.55*e[1]+.15*e[2];return lt.map(e=>t*e)};function pt(e,{clouds:t,fog:n,white:r},i=!1){let a=i?st:ot,o=ue(e,e=>a[e],1-dt*r),s=Math.max(Math.min(1,Math.max(0,(t-.45)/.5)),n),c=k(o.haze,ft(o.haze),.7*s),l=k(o.sky,c,Math.min(1,.72*s+.28*n)),[u,d,f]=k(o.light,o.light.map((e,t)=>e*ct[t]),s*(1-.6*r));return{light:[u,d,f+ut*r*Math.max(0,u-f)],faded:o.faded,haze:c,sky:l,glow:k(o.glow,c,s),mist:k(k(o.mist,ft(o.mist),.4*s),c,n),lamps:o.lamps,weather:[1-.65*s,t,n,r]}}var mt={phone:{dragon:24,bush:11,lure:13,door:30,find:13,work:64,sign:30,gate:46,spring:27,bait:7,me:17,less:.64},large:{dragon:16,bush:7,lure:9,door:21,find:9,work:46,sign:20,gate:32,spring:18,bait:5,me:13,less:.3}},ht=(e,t)=>Math.min(e,t)<700,gt=(e,t)=>ht(e,t)?mt.phone:mt.large,_t=e=>e<=8?e:Math.min(32,8+(e-8)*.3),en={distance:270,nearest:90,farthest:320,pitch:65,vaulted:80,flattest:87,angle:48},tn=(e,t)=>Math.min(1,(e/230)**t),nn={from:610,to:720},rn=[330,420],an=[115,165],on={motorway:15,trunk:12,primary:9.5,secondary:8.5,tertiary:7.5,minor:6,service:4,track:3.4,path:2.6,rail:3,transit:3,pier:3},sn={every:36,house:32},cn={every:44,house:15};[...Object.keys({primary:sn,secondary:sn,tertiary:sn,minor:sn,path:cn,track:cn})];function ln(e,t,n){let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)}function un(e,{fog:t,rain:n,snow:r}){let i=Math.min(1,t+.4*n+.4*r),a=Math.max(e,.6*ln(.25,.7,i)),o=.35+.65*e;return{head:ln(0,.5,a),halo:a*o*(.7+.3*i),reach:5.5+7*i,cone:a*o*(.42+.46*i),pool:a*o*(.8-.3*i)}}var A={sky:[.7,.93,1.06],ground:[.92,.98,.72],ambient:.56,around:.42,edge:[.32,1.26],through:[1.04,1,.6],shines:.2,pocket:.3,painted:.5,full:.62},dn=[[2.0404,-.3324],[-4.7951,.6417],[2.7552,.6903]];function fn(e,t,n){let r=e[0]*t[0]+e[1]*t[1],i=e[0]*n[0]+e[1]*n[1]+e[2]*n[2],a=e[0]*t[1]*n[2]-e[1]*t[0]*n[2]+e[2]*(t[0]*n[1]-t[1]*n[0]),o=[r-.22,.35+.65*i,.22+.38*a],s=Math.hypot(...o);return o.map(e=>e/s)}var j=e=>e.toFixed(4),pn=e=>`vec3(${e.map(j).join(`, `)})`,mn=([e,t])=>`own * ${j(e)} + ${j(t)}`,hn=`vec3 bounced(float open, vec3 own) {
        vec3 a = ${mn(dn[0])}, b = ${mn(dn[1])}, c = ${mn(dn[2])};
        return max(vec3(open), ((open * a + b) * open + c) * open);
    }
    vec3 leavesOf(vec3 own, vec3 dim, float sun, float open, float up, float through) {
        vec3 shade = mix(dim, own * ${j(A.ambient)} * mix(${pn(A.ground)}, ${pn(A.sky)}, up), ${j(A.around)});
        return mix(shade, own, smoothstep(${A.edge.map(j).join(`, `)}, sun)) * bounced(open, own) + own * ${pn(A.through)} * ${j(A.shines)} * through;
    }
    vec3 softened(vec3 c, float through) {
        float open = clamp(c.g / ${j(A.full)}, 0.2, 1.0); vec3 own = min(c / open, vec3(0.9));
        return mix(c, own * bounced(open, own), ${j(A.painted)}) + c * ${pn(A.through)} * ${j(A.shines)} * through;
    }`,gn=(()=>{let e=[-.5,-.45,.74],t=Math.hypot(...e);return e.map(e=>e/t)})();function _n(e){for(let t of[0,1,2])gn[t]=e[t]}var er=e=>e*Math.PI/180;function tr({x:e,y:t,distance:n,pitch:r,bearing:i}){let a=er(r),o=er(i),s=Math.sin(a)*n;return{at:[e-Math.sin(o)*s,t-Math.cos(o)*s,Math.cos(a)*n],up:[Math.sin(o)*Math.cos(a),Math.cos(o)*Math.cos(a),Math.sin(a)],right:[Math.cos(o),-Math.sin(o)]}}var nr=1.5,rr=`vec3 uprightAt(vec3 foot) {
        float x = foot.x - cameraPosition.x, y = foot.y - cameraPosition.y, z = foot.z - cameraPosition.z;
        float beside = max(0.01, sqrt(x * x + y * y)), level = beside / sqrt(beside * beside + z * z);
        if (level >= ${(1/nr).toFixed(5)}) return vec3(0.0, 0.0, 1.0 / level);
        float steep = sqrt(1.0 - level * level), lean = ${nr.toFixed(2)} * (${(1/nr).toFixed(5)} * steep - ${Math.sqrt(1-1/nr**2).toFixed(5)} * level), high = ${nr.toFixed(2)} * (${Math.sqrt(1-1/nr**2).toFixed(5)} * steep + ${(1/nr).toFixed(5)} * level);
        return vec3(x / beside * lean, y / beside * lean, high);
    }`,ir=34,ar=39,or=(e,t=!1)=>e<(t?ar:ir),sr=45;function cr(e,t){let{at:[n,r,i]}=tr(e),a=t(e.x,e.y),o=0;for(let i=.125;i<=1;i+=.125)o=Math.max(o,(t(e.x+(n-e.x)*i,e.y+(r-e.y)*i)-a)/i);return a+Math.max(i,o+Math.min(i,sr))}var lr=(e,t,n)=>n/2/Math.tan(er(t)/2)/e;function ur(e,t,n){if(ht(e,t))return dr.phone;let r=gt(e,t).dragon*lr(en.nearest,en.angle,t)*n;return Math.round(Math.min(dr.most,Math.max(dr.phone,r*fr)))}var dr={phone:256,most:320},fr=1.4;function pr(e,t,n){return e+(((t-e)%360+540)%360-180)*n}function mr(e,t,n){return((Math.atan2(t-e.x,n-e.y)*180/Math.PI-e.bearing)%360+540)%360-180}var hr=130;function gr(e,t){let n=t=>Math.hypot(t.x-e.x,t.y-e.y),r=t.filter(e=>e.free),i=r.length?r:t;return i.some(e=>e.seen&&n(e)<=hr)?null:i.reduce((e,t)=>e&&n(e)<=n(t)?e:t,null)}var _r={grass:0,flowers:1,crumbs:2,pebbles:3,leaves:4,cobbles:5,bank:6,foam:7},ei=[9e3,2300],ti={eaves:{row:0,from:.06,to:.8,metres:8},gable:{row:1,from:.25,to:.78,metres:8},ridge:{row:2,from:.18,to:.8,metres:7},moss:{row:3,from:.22,to:.8,metres:6},board:{row:4,from:.08,to:.92,metres:7},metal:{row:5,from:.08,to:.92,metres:6},grass:{row:6,from:.03,to:.97,metres:7},ivy:{row:7,from:.05,to:.97,metres:22}},ni=80,ri=18500,ii=1.05,ai=34,oi=(()=>{let e=[ni];for(;e.at(-1)<ri;)e.push(Math.max(e.at(-1)*ii,e.at(-1)+ai));return e})(),si=.08,ci=.25,li=(oi.length-1)*6;function ui(e=0,t=480,n=new Uint16Array(li*t)){let r=0;for(let i=0;i<oi.length-1;i++){let a=i*480,o=a+480;for(let i=0;i<t;i++){let t=(e+i)%480,s=(t+1)%480;n[r++]=a+t,n[r++]=o+t,n[r++]=o+s,n[r++]=a+t,n[r++]=o+s,n[r++]=a+s}}return n}var di=300;function fi(){let e=null,t=(e,t)=>Math.max(0,Math.min(127,e/45-t));function n(t,n){if(!e)return 0;let r=Math.max(0,Math.min(126.999,t/45-e.col)),i=Math.max(0,Math.min(126.999,n/45-e.row)),a=Math.floor(r),o=Math.floor(i),s=r-a,c=i-o,l=o*128+a,{heights:u}=e,d=u[l],f=u[l+128+1],p=u[s>=c?l+1:l+128];return s>=c?d+(p-d)*s+(f-p)*c:d+(f-p)*s+(p-d)*c}return{share:1,take(t){e=t},clear(){e=null},at(e,t){return this.share*n(e,t)},rise(e,t){let r=0;for(let i=0;i<8;i++)r+=n(e+di*Math.cos(i*Math.PI/4),t+di*Math.sin(i*Math.PI/4))/8;return n(e,t)-r},range(n,r,i){if(!e)return[0,0];let a=1/0,o=-1/0,s=Math.floor(t(n,e.col)),c=Math.ceil(t(n+i,e.col)),l=Math.ceil(t(r+i,e.row));for(let n=Math.floor(t(r,e.row));n<=l;n++)for(let t=s;t<=c;t++){let r=e.heights[n*128+t];r<a&&(a=r),r>o&&(o=r)}return[a*this.share,o*this.share]}}}function pi(e,t,n,r){let i=Math.hypot(...n),a=n.map(e=>e/i),o=n=>t[2]+a[2]*n-e(t[0]+a[0]*n,t[1]+a[1]*n),s=0;for(let e=0;e<=r;e+=Math.max(2,e*.02)){if(o(e)>0){s=e;continue}let n=e;for(let e=0;e<12;e++){let e=(s+n)/2;o(e)>0?s=e:n=e}return[t[0]+a[0]*n,t[1]+a[1]*n]}return null}var M=e=>`vec3(${e.map(e=>e.toFixed(3)).join(`, `)})`,mi=`uniform vec4 season;
    float lush(vec3 c) { return smoothstep(0.0, 0.10, c.g - max(c.b, c.r * 0.96)); }
    vec3 inSeason(vec3 c) {
        float tone = dot(c, vec3(0.30, 0.59, 0.11));
        vec3 now = mix(c, c * ${M(me.spring)}, season.x);
        now = mix(now, tone * ${M(me.autumn.tone)}, ${me.autumn.much.toFixed(2)} * season.y);
        return mix(c, mix(now, tone * ${M(me.winter.tone)}, ${me.winter.much.toFixed(2)} * season.z), lush(c));
    }
    vec3 turnedTo(vec3 c, vec3 now, float much) { return mix(c, now * (0.22 + 1.42 * dot(c, vec3(0.30, 0.59, 0.11))), much); }
    vec3 leafIn(float own) {
        const vec3 turned[${he.length}] = vec3[${he.length}](${he.map(M).join(`, `)});
        return turned[int(own * ${(he.length-.001).toFixed(3)})];
    }
    vec3 dried(vec3 c) { return turnedTo(c, ${M(de)}, max(0.35 * season.y, 0.72 * season.z)); }
    // a wood from afar: broad: how much of it is broad trees there, own: which colour they have in autumn
    vec3 woodIn(vec3 c, float broad, float own) { return turnedTo(turnedTo(c, leafIn(own), 0.85 * broad * season.y * (1.0 - season.w)), ${M(pe)}, 0.85 * broad * season.w); }`,hi=({trees:e,conifers:t,bushes:n,dry:r})=>`vec4 leavesNow(int kind) {
        float own = chance(43.0), when = 0.5 * chance(47.0); // one tree turns earlier than the next one
        float now = smoothstep(when, when + 0.45, season.y);
        if (kind < ${e}) {
            if (${t.map(e=>`kind == ${e}`).join(` || `)}) return vec4(0.0);
            return season.w > 0.5 ? vec4(${M(pe)} * (0.92 + 0.16 * own), 1.0) : season.y > 0.0 ? vec4(leafIn(own), 0.92 * now) : vec4(${M(fe)}, 0.30 * season.x);
        }
        if (kind >= ${n[0]} && kind <= ${n[1]}) {
            if (own < ${le.evergreen.toFixed(2)}) return vec4(0.0);
            return season.w > 0.5 ? vec4(${M(pe)}, ${le.much.toFixed(2)}) : season.y > 0.0 ? vec4(leafIn(own), ${le.much.toFixed(2)} * now) : vec4(${M(fe)}, 0.25 * season.x);
        }
        if (kind >= ${r[0]} && kind <= ${r[1]}) return vec4(${M(de)}, max(0.45 * season.y, 0.80 * season.z));
        return vec4(0.0);
    }`,gi=M(_e),_i=`vec3 bare(vec2 looks) {
        float sun = dot(vec3(looks, sqrt(max(0.0, 1.0 - dot(looks, looks)))), vBall);
        vec3 wood = mix(vDim * ${O.shade.toFixed(2)}, vLit * ${M(O.lit)}, smoothstep(${O.edge.map(e=>e.toFixed(2)).join(`, `)}, sun)) * mix(${O.line.toFixed(2)}, 1.0, smoothstep(-0.75, -0.35, sun));
        return mix(wood, vec3(0.92, 0.96, 1.0), 0.94 * weather.w * smoothstep(0.05, 0.45, dot(looks, vSoft.xy) + 0.12));
    }`,ea=E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.Dictionary=e.HashSet=e.List=void 0;function t(e,t,n){let r=Array.prototype.slice.call(arguments,2);return[].concat(e.slice(0,t),r,e.slice(t))}e.List=class extends Array{constructor(e=0){super()}Add(e){this.push(e)}Insert(e,n){let r=t(this,e,n);this.length=r.length;for(let e=0;e<r.length;e++)this[e]=r[e]}Reverse(){this.reverse()}Clear(){this.length=0}get Count(){return this.length}Any(e){e||=e=>!0;for(let t of this)if(e(t))return!0;return!1}RemoveAt(e){this.splice(e,1)}Remove(e){let t=this.filter(t=>t!==e);this.length=t.length;for(let e=0;e<t.length;e++)this[e]=t[e]}AddRange(e){for(let t of e)this.Add(t)}Sort(e){this.sort(e.Compare.bind(e))}},e.HashSet=class{constructor(){this.Set=new Set}Add(e){this.Set.add(e)}Remove(e){this.Set.delete(e)}RemoveWhere(e){for(let t of this.Set.values())e(t)&&this.Set.delete(t)}Contains(e){return this.Set.has(e)}Clear(){this.Set.clear()}*[Symbol.iterator](){for(let e of this.Set.values())yield e}},e.Dictionary=class extends Map{ContainsKey(e){return this.has(e)}Add(e,t){return this.set(e,t)}}})),ta=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=class e{constructor(e,t){this.X=0,this.Y=0,this.X=e,this.Y=t}Negate(){this.X=-this.X,this.Y=-this.Y}DistanceTo(e){let t=this.X-e.X,n=this.Y-e.Y;return Math.sqrt(t*t+n*n)}Normalized(){let t=1/Math.sqrt(this.X*this.X+this.Y*this.Y);return new e(this.X*t,this.Y*t)}Dot(e){return this.X*e.X+this.Y*e.Y}DistanceSquared(e){let t=this.X-e.X,n=this.Y-e.Y;return t*t+n*n}Add(t){return new e(this.X+t.X,this.Y+t.Y)}Sub(t){return new e(this.X-t.X,this.Y-t.Y)}MultiplyScalar(t){return new e(this.X*t,this.Y*t)}Equals(e){return this.X===e.X&&this.Y===e.Y}NotEquals(e){return!this.Equals(e)}ToString(){return`${this.X}, ${this.Y}`}};e.default=t,t.Empty=new t(Number.MIN_VALUE,Number.MIN_VALUE)})),na=E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.Skeleton=void 0,e.Skeleton=class{constructor(e,t){this.Edges=null,this.Distances=null,this.Edges=e,this.Distances=t}}})),ra=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=ea();e.default=class{constructor(e,n){this._comparer=null,this._heap=null,this._heap=new t.List(e),this._comparer=n}Clear(){this._heap.Clear()}Add(e){let t=this._heap.Count;for(this._heap.Add(e);t!==0;){let e=Math.floor(t/2);if(this._comparer.Compare(this._heap[t],this._heap[e])>=0)break;let n=this._heap[t];this._heap[t]=this._heap[e],this._heap[e]=n,t=e}}get Count(){return this._heap.Count}get Empty(){return this._heap.Count===0}Peek(){return this._heap.Any()?this._heap[0]:null}Next(){let e=this._heap[0],t=this._heap.Count-1;this._heap[0]=this._heap[t],this._heap.RemoveAt(t);let n=0;for(;;){let e=n*2;if(e>=t||(e+1<t&&this._comparer.Compare(this._heap[e+1],this._heap[e])<0&&e++,this._comparer.Compare(this._heap[n],this._heap[e])<=0))break;let r=this._heap[n];this._heap[n]=this._heap[e],this._heap[e]=r,n=e}return e}}})),ia=E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(){this.List=null,this.Next=null,this.Previous=null}AddNext(e){this.List.AddNext(this,e)}AddPrevious(e){this.List.AddPrevious(this,e)}Remove(){this.List.Remove(this)}}})),aa=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=ta();e.default=class e{constructor(e=t.default.Empty,n=t.default.Empty){this.A=e.Y-n.Y,this.B=n.X-e.X,this.C=e.X*n.Y-n.X*e.Y}SetFromCoefficients(e,t,n){return this.A=e,this.B=t,this.C=n,this}Collide(t){return e.Collide(this,t)}static Collide(t,n){return e.CollideCoeff(t.A,t.B,t.C,n.A,n.B,n.C)}static CollideCoeff(e,n,r,i,a,o){let s=e*a-i*n,c=n*o-a*r,l=r*i-o*e;return s===0?t.default.Empty:new t.default(c/s,l/s)}Contains(e){return Math.abs(e.X*this.A+e.Y*this.B+this.C)<2**-52}}})),oa=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=ia(),n=aa();e.default=class extends t.default{constructor(e,t){super(),this.BisectorNext=null,this.BisectorPrevious=null,this.Begin=e,this.End=t,this.LineLinear2d=new n.default(e,t),this.Norm=t.Sub(e).Normalized()}ToString(){return`Edge [p1=${this.Begin}, p2=${this.End}]`}}})),sa=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=ia();e.default=class extends t.default{constructor(e,t,n,r,i){super(),this.RoundDigitCount=5,this.Point=null,this.Bisector=null,this.NextEdge=null,this.PreviousEdge=null,this.LeftFace=null,this.RightFace=null,this.Point=e,this.Distance=+t.toFixed(this.RoundDigitCount),this.Bisector=n,this.PreviousEdge=r,this.NextEdge=i,this.IsProcessed=!1}ToString(){return`Vertex [v=`+this.Point+`, IsProcessed=`+this.IsProcessed+`, Bisector=`+this.Bisector+`, PreviousEdge=`+this.PreviousEdge+`, NextEdge=`+this.NextEdge}}})),ca=E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(){this._first=null,this._size=0}AddNext(e,t){if(t.List!==null)throw Error(`Node is already assigned to different list!`);t.List=this,t.Previous=e,t.Next=e.Next,e.Next.Previous=t,e.Next=t,this._size++}AddPrevious(e,t){if(t.List!==null)throw Error(`Node is already assigned to different list!`);t.List=this,t.Previous=e.Previous,t.Next=e,e.Previous.Next=t,e.Previous=t,this._size++}AddLast(e){if(e.List!==null)throw Error(`Node is already assigned to different list!`);this._first===null?(this._first=e,e.List=this,e.Next=e,e.Previous=e,this._size++):this.AddPrevious(this._first,e)}Remove(e){if(e.List!==this)throw Error(`Node is not assigned to this list!`);if(this._size<=0)throw Error(`List is empty can't remove!`);e.List=null,this._size===1?this._first=null:(this._first===e&&(this._first=this._first.Next),e.Previous.Next=e.Next,e.Next.Previous=e.Previous),e.Previous=null,e.Next=null,this._size--}get Size(){return this._size}First(){return this._first}*Iterate(){let e=this._first,t=0;for(;e!==null;){if(yield e,++t===this.Size)return;e=e.Next}}}})),la=E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(){this.Size=0,this.First=null}AddPush(e,t){if(t.List!==null)throw Error(`Node is already assigned to different list!`);if(e.Next!==null&&e.Previous!==null)throw Error(`Can't push new node. Node is inside a Quere. New node can by added only at the end of queue.`);t.List=this,this.Size++,e.Next===null?(t.Previous=e,t.Next=null,e.Next=t):(t.Previous=null,t.Next=e,e.Previous=t)}AddFirst(e){if(e.List!==null)throw Error(`Node is already assigned to different list!`);if(this.First===null)this.First=e,e.List=this,e.Next=null,e.Previous=null,this.Size++;else throw Error(`First element already exist!`)}Pop(e){if(e.List!==this)throw Error(`Node is not assigned to this list!`);if(this.Size<=0)throw Error(`List is empty can't remove!`);if(!e.IsEnd)throw Error(`Can pop only from end of queue!`);e.List=null;let t=null;if(this.Size===1)this.First=null;else{if(this.First===e){if(e.Next!==null)this.First=e.Next;else if(e.Previous!==null)this.First=e.Previous;else throw Error(`Ups ?`)}e.Next===null?e.Previous!==null&&(e.Previous.Next=null,t=e.Previous):(e.Next.Previous=null,t=e.Next)}return e.Previous=null,e.Next=null,this.Size--,t}*Iterate(){let e=this.First===null?null:this.First.FindEnd(),t=0;for(;e!==null;){if(yield e,++t===this.Size)return;e=e.Next}}}})),ua=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=la();e.default=class extends t.default{constructor(){super(...arguments),this.Edge=null,this.Closed=!1}get IsUnconnected(){return this.Edge===null}AddPush(e,t){if(this.Closed)throw Error(`Can't add node to closed FaceQueue`);super.AddPush(e,t)}Close(){this.Closed=!0}}})),da=E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{static ConnectQueues(e,t){if(e.List===null)throw Error(`firstFace.list cannot be null.`);if(t.List===null)throw Error(`secondFace.list cannot be null.`);if(e.List===t.List){if(!e.IsEnd||!t.IsEnd)throw Error(`try to connect the same list not on end nodes`);if(e.IsQueueUnconnected||t.IsQueueUnconnected)throw Error(`can't close node queue not conected with edges`);e.QueueClose()}else{if(!e.IsQueueUnconnected&&!t.IsQueueUnconnected)throw Error(`can't connect two diffrent queues if each of them is connected to edge`);if(e.IsQueueUnconnected){let n=e.FaceQueue;this.MoveNodes(t,e),n.Close()}else{let n=t.FaceQueue;this.MoveNodes(e,t),n.Close()}}}static MoveNodes(e,t){e.AddQueue(t)}}})),fa=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=ea();e.default=class{static IsSameLav(e,t){return e.List===null||t.List===null?!1:e.List===t.List}static RemoveFromLav(e){e!==null&&e.List!==null&&e.Remove()}static CutLavPart(e,n){let r=new t.List,i=e.List.Size,a=e;for(let e=0;e<i;e++){let e=a;if(a=e.Next,e.Remove(),r.Add(e),e===n)return r}throw Error(`End vertex can't be found in start vertex lav`)}static MergeBeforeBaseVertex(e,t){let n=t.List.Size;for(let r=0;r<n;r++){let n=t.Next;n.Remove(),e.AddPrevious(n)}}static MoveAllVertexToLavEnd(e,t){let n=e.List.Size;for(let r=0;r<n;r++){let n=e;e=e.Next,n.Remove(),t.AddLast(n)}}}})),pa=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=ta(),n=class{constructor(e,n){this.Intersect=null,this.IntersectEnd=null,e||=t.default.Empty,n||=t.default.Empty,this.Intersect=e,this.IntersectEnd=n}},r=class e{static FromTo(e,n){return new t.default(n.X-e.X,n.Y-e.Y)}static OrthogonalLeft(e){return new t.default(-e.Y,e.X)}static OrthogonalRight(e){return new t.default(e.Y,-e.X)}static OrthogonalProjection(e,n){let r=new t.default(e.X,e.Y).Normalized(),i=n.X,a=n.Y,o=r.X,s=r.Y;return new t.default(i*o*o+a*o*s,i*o*s+a*s*s)}static BisectorNormalized(n,r){let i=e.OrthogonalLeft(n),a=e.OrthogonalLeft(r);if(n.Dot(r)>0)return i.Add(a);let o=new t.default(n.X,n.Y);return o.Negate(),o=o.Add(r),i.Dot(r)<0&&o.Negate(),o}static IsPointOnRay(e,n,r){let i=new t.default(n.U.X,n.U.Y).Normalized(),a=e.Sub(n.A),o=i.Dot(a);if(o<r)return!1;let s=i.X;return i.X=i.Y,i.Y=-s,o=i.Dot(a),-r<o&&o<r}static IntersectRays2D(r,i){let a=r.A,o=r.A.Add(r.U),s=i.A,c=r.U,l=i.U,u=a.Sub(s),d=e.Perp(c,l);if(Math.abs(d)<e.SmallNum){if(e.Perp(c,u)!==0||e.Perp(l,u)!==0)return e.Empty;let r=e.Dot(c,c),i=e.Dot(l,l),d,p;if(r===0&&i===0)return a.NotEquals(s)?e.Empty:new n(a);if(r===0)return e.InCollinearRay(a,s,l)?new n(a):e.Empty;if(i===0)return e.InCollinearRay(s,a,c)?new n(s):e.Empty;var f=o.Sub(s);if(l.X===0?(d=u.Y/l.Y,p=f.Y/l.Y):(d=u.X/l.X,p=f.X/l.X),d>p){let e=d;d=p,p=e}if(p<0)return e.Empty;if((d=d<0?0:d)===p){let e=new t.default(l.X,l.Y);return e=e.MultiplyScalar(d),e=e.Add(s),new n(e)}let m=new t.default(l.X,l.Y);m=m.MultiplyScalar(d),m=m.Add(s);let h=new t.default(l.X,l.Y);return h=h.MultiplyScalar(p),h=h.Add(s),new n(m,h)}let p=e.Perp(l,u)/d;if(p<0||e.Perp(c,u)/d<0)return e.Empty;let m=new t.default(c.X,c.Y);return m=m.MultiplyScalar(p),m=m.Add(a),new n(m)}static InCollinearRay(e,t,n){let r=e.Sub(t);return!(n.Dot(r)<0)}static Dot(e,t){return e.Dot(t)}static Perp(e,t){return e.X*t.Y-e.Y*t.X}static IsClockwisePolygon(t){return e.Area(t)<0}static Area(e){let t=e.Count,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].X*e[i].Y-e[i].X*e[r].Y;return n*.5}static MakeCounterClockwise(t){return e.IsClockwisePolygon(t)&&t.Reverse(),t}static IsPointInsidePolygon(e,t){let n=t.Count;if(n<3)return!1;let r=0,i=t[r],a=!1;for(let o=0;o<n;o++){let s=t[r];r++;let c=o===n-1?i:t[r],l=e.X,u=e.Y;(s.Y<u&&c.Y>=u||c.Y<u&&s.Y>=u)&&s.X+(u-s.Y)/(c.Y-s.Y)*(c.X-s.X)<l&&(a=!a)}return a}};e.default=r,r.SmallNum=1e-8,r.Empty=new n})),ma=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=ta(),n=aa(),r=pa(),i=class{constructor(e,t){this.A=null,this.U=null,this.A=e,this.U=t}CreateLinearForm(){let e=this.A.X,t=this.A.Y,r=-this.U.X,i=this.U.Y,a=-(i*e+r*t);return new n.default().SetFromCoefficients(i,r,a)}static Collide(e,r,i){let a=n.default.Collide(e.CreateLinearForm(),r);if(a.Equals(t.default.Empty))return t.default.Empty;let o=a.Sub(e.A);return e.U.Dot(o)<i?t.default.Empty:a}IsOnLeftSite(e,t){let n=e.Sub(this.A);return r.default.OrthogonalRight(this.U).Dot(n)<t}IsOnRightSite(e,t){let n=e.Sub(this.A);return r.default.OrthogonalRight(this.U).Dot(n)>-t}};e.default=i,i.Empty=new i(t.default.Empty,t.default.Empty)})),ha=E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(){this.List=null,this.Next=null,this.Previous=null}get IsEnd(){return this.Next===null||this.Previous===null}AddPush(e){this.List.AddPush(this,e)}AddQueue(e){if(this.List===e.List)return null;let t=this,n=e;for(;n!==null;){let e=n.Pop();t.AddPush(n),t=n,n=e}return t}FindEnd(){if(this.IsEnd)return this;let e=this;for(;e.Previous!==null;)e=e.Previous;return e}Pop(){return this.List.Pop(this)}}})),ga=E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.FaceNode=void 0;var t=ha();e.FaceNode=class extends t.default{constructor(e){super(),this.Vertex=null,this.Vertex=e}get FaceQueue(){return this.List}get IsQueueUnconnected(){return this.FaceQueue.IsUnconnected}QueueClose(){this.FaceQueue.Close()}}})),_a=E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(e,t){this.V=null,this.V=e,this.Distance=t}ToString(){return`IntersectEntry [V=`+this.V+`, Distance=`+this.Distance+`]`}GetType(){return this.constructor.name}}})),eo=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=_a();e.default=class extends t.default{constructor(e,t,n){super(e,t),this.Chain=n}get IsObsolete(){return!1}}})),to=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=_a();e.default=class extends t.default{constructor(e,t,n,r){super(e,t),this.PreviousVertex=n,this.NextVertex=r}get IsObsolete(){return this.PreviousVertex.IsProcessed||this.NextVertex.IsProcessed}ToString(){return`EdgeEvent [V=`+this.V+`, PreviousVertex=`+(this.PreviousVertex===null?`null`:this.PreviousVertex.Point.ToString())+`, NextVertex=`+(this.NextVertex===null?`null`:this.NextVertex.Point.ToString())+`, Distance=`+this.Distance+`]`}}})),no=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=_a();e.default=class extends t.default{constructor(e,t,n){super(e,t),this.Chain=n}get IsObsolete(){return!1}}})),ro=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=_a();e.default=class extends t.default{constructor(e,t,n){super(e,t),this.Chains=n}get IsObsolete(){return!1}}})),io=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t;{let e=t||={};e[e.Edge=0]=`Edge`,e[e.ClosedEdge=1]=`ClosedEdge`,e[e.Split=2]=`Split`}e.default=t})),ao=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=io();e.default=class{constructor(e,t){this._oppositeEdge=e,this._nextVertex=t,this._previousVertex=t.Previous}get PreviousEdge(){return this._oppositeEdge}get NextEdge(){return this._oppositeEdge}get PreviousVertex(){return this._previousVertex}get NextVertex(){return this._nextVertex}get CurrentVertex(){return null}get ChainType(){return t.default.Split}}})),oo=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=_a();e.default=class extends t.default{constructor(e,t,n,r){super(e,t),this.OppositeEdge=null,this.Parent=null,this.Parent=n,this.OppositeEdge=r}get IsObsolete(){return this.Parent.IsProcessed}ToString(){return`SplitEvent [V=`+this.V+`, Parent=`+(this.Parent===null?`null`:this.Parent.Point.ToString())+`, Distance=`+this.Distance+`]`}}})),so=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=oo();e.default=class extends t.default{constructor(e,t,n){super(e,t,n,null)}ToString(){return`VertexSplitEvent [V=`+this.V+`, Parent=`+(this.Parent===null?`null`:this.Parent.Point.ToString())+`, Distance=`+this.Distance+`]`}}})),co=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=io(),n=so();e.default=class{constructor(e){this._splitEvent=e}get OppositeEdge(){return this._splitEvent instanceof n.default?null:this._splitEvent.OppositeEdge}get PreviousEdge(){return this._splitEvent.Parent.PreviousEdge}get NextEdge(){return this._splitEvent.Parent.NextEdge}get PreviousVertex(){return this._splitEvent.Parent.Previous}get NextVertex(){return this._splitEvent.Parent.Next}get CurrentVertex(){return this._splitEvent.Parent}get ChainType(){return t.default.Split}}})),lo=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=io();e.default=class{constructor(e){this.EdgeList=e,this._closed=this.PreviousVertex===this.NextVertex}get PreviousEdge(){return this.EdgeList[0].PreviousVertex.PreviousEdge}get NextEdge(){return this.EdgeList[this.EdgeList.Count-1].NextVertex.NextEdge}get PreviousVertex(){return this.EdgeList[0].PreviousVertex}get NextVertex(){return this.EdgeList[this.EdgeList.Count-1].NextVertex}get CurrentVertex(){return null}get ChainType(){return this._closed?t.default.ClosedEdge:t.default.Edge}}})),uo=E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.default=class{constructor(e,t){this.Edge=e,this.Polygon=t}}})),fo=E((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=na(),n=ea(),r=ta(),i=ra(),a=oa(),o=sa(),s=ca(),c=ua(),l=da(),u=fa(),d=pa(),f=ma(),p=ga(),m=eo(),h=to(),g=no(),_=ro(),v=ao(),y=co(),b=oo(),x=so(),S=lo(),ee=uo(),C=io(),te=class{static BuildFromGeoJSON(e){let r=new n.List,i=new n.Dictionary;for(let t of e)if(t.length>0){let e=this.ListFromCoordinatesArray(t[0]),a=new n.List;for(let e=1;e<t.length;e++)a.Add(this.ListFromCoordinatesArray(t[e]));let o=this.Build(e,a);for(let e of o.Edges)r.Add(e);for(let[e,t]of o.Distances.entries())i.Add(e,t)}return new t.Skeleton(r,i)}static ListFromCoordinatesArray(e){let t=new n.List;for(let[n,i]of e)t.Add(new r.default(n,i));return t}static Build(e,t=null){e=this.InitPolygon(e),t=this.MakeClockwise(t);let r=new i.default(3,new w),a=new n.HashSet,o=new n.List,s=new n.List;if(this.InitSlav(e,a,s,o),t!==null)for(let e of t)this.InitSlav(e,a,s,o);this.InitEvents(a,r,s);let c=0;for(;!r.Empty;){c=this.AssertMaxNumberOfInteraction(c);let e=r.Peek().Distance;for(let e of this.LoadAndGroupLevelEvents(r))if(!e.IsObsolete){if(e instanceof h.default)throw Error(`All edge@events should be converted to MultiEdgeEvents for given level`);if(e instanceof b.default)throw Error(`All split events should be converted to MultiSplitEvents for given level`);if(e instanceof _.default)this.MultiSplitEvent(e,a,r,s);else if(e instanceof g.default)this.PickEvent(e);else if(e instanceof m.default)this.MultiEdgeEvent(e,r,s);else throw Error(`Unknown event type: `+e.GetType())}this.ProcessTwoNodeLavs(a),this.RemoveEventsUnderHeight(r,e),this.RemoveEmptyLav(a)}return this.AddFacesToOutput(o)}static InitPolygon(e){if(e===null)throw Error(`polygon can't be null`);if(e[0].Equals(e[e.Count-1]))throw Error(`polygon can't start and end with the same point`);return this.MakeCounterClockwise(e)}static ProcessTwoNodeLavs(e){for(let t of e)if(t.Size===2){let e=t.First(),n=e.Next;l.default.ConnectQueues(e.LeftFace,n.RightFace),l.default.ConnectQueues(e.RightFace,n.LeftFace),e.IsProcessed=!0,n.IsProcessed=!0,u.default.RemoveFromLav(e),u.default.RemoveFromLav(n)}}static RemoveEmptyLav(e){e.RemoveWhere(e=>e.Size===0)}static MultiEdgeEvent(e,t,n){let r=e.V,i=e.Chain.EdgeList,a=e.Chain.PreviousVertex;a.IsProcessed=!0;let s=e.Chain.NextVertex;s.IsProcessed=!0;let c=this.CalcBisector(r,a.PreviousEdge,s.NextEdge),l=new o.default(r,e.Distance,c,a.PreviousEdge,s.NextEdge);this.AddFaceLeft(l,a),this.AddFaceRight(l,s),a.AddPrevious(l),this.AddMultiBackFaces(i,l),this.ComputeEvents(l,t,n)}static AddMultiBackFaces(e,t){for(let n of e){let e=n.PreviousVertex;e.IsProcessed=!0,u.default.RemoveFromLav(e);let r=n.NextVertex;r.IsProcessed=!0,u.default.RemoveFromLav(r),this.AddFaceBack(t,e,r)}}static PickEvent(e){let t=e.V,n=e.Chain.EdgeList,r=new o.default(t,e.Distance,f.default.Empty,null,null);r.IsProcessed=!0,this.AddMultiBackFaces(n,r)}static MultiSplitEvent(e,t,n,r){let i=e.Chains,a=e.V;this.CreateOppositeEdgeChains(t,i,a),i.Sort(new ne(a));let o=null,c=i.Count;for(let l=0;l<c;l++){let d=i[l],f=i[(l+1)%c],p=this.CreateMultiSplitVertex(d.NextEdge,f.PreviousEdge,a,e.Distance),m=d.NextVertex,h=f.PreviousVertex;if(this.CorrectBisectorDirection(p.Bisector,m,h,d.NextEdge,f.PreviousEdge),u.default.IsSameLav(m,h)){let e=u.default.CutLavPart(m,h),n=new s.default;t.Add(n),n.AddLast(p);for(let t of e)n.AddLast(t)}else u.default.MergeBeforeBaseVertex(m,h),h.AddNext(p);this.ComputeEvents(p,n,r),o=this.AddSplitFaces(o,d,f,p)}c=i.Count;for(let e=0;e<c;e++){let t=i[e],n=i[(e+1)%c];u.default.RemoveFromLav(t.CurrentVertex),u.default.RemoveFromLav(n.CurrentVertex),t.CurrentVertex!==null&&(t.CurrentVertex.IsProcessed=!0),n.CurrentVertex!==null&&(n.CurrentVertex.IsProcessed=!0)}}static CorrectBisectorDirection(e,t,n,r,i){let a=t.PreviousEdge,o=n.NextEdge;if(r!==a||i!==o)throw Error();if(r.Norm.Dot(i.Norm)<-.97){let r=d.default.FromTo(n.Point,e.A).Normalized(),i=d.default.FromTo(e.A,t.Point).Normalized(),a=this.CalcVectorBisector(r,i);e.U.Dot(a)<0&&e.U.Negate()}}static AddSplitFaces(e,t,n,r){if(t instanceof v.default){if(e===null){let t=this.CreateOppositeEdgeVertex(r);r.RightFace=t.RightFace,e=t.LeftFace}else{if(r.RightFace!==null)throw Error(`newVertex.RightFace should be null`);r.RightFace=e,e=null}}else{let e=t.CurrentVertex;this.AddFaceRight(r,e)}if(n instanceof v.default){if(e===null){let t=this.CreateOppositeEdgeVertex(r);r.LeftFace=t.LeftFace,e=t.LeftFace}else{if(r.LeftFace!==null)throw Error(`newVertex.LeftFace should be null.`);r.LeftFace=e,e=null}}else{let e=n.CurrentVertex;this.AddFaceLeft(r,e)}return e}static CreateOppositeEdgeVertex(e){let t=new o.default(e.Point,e.Distance,e.Bisector,e.PreviousEdge,e.NextEdge),n=new p.FaceNode(t);return t.LeftFace=n,t.RightFace=n,new c.default().AddFirst(n),t}static CreateOppositeEdgeChains(e,t,r){let i=new n.HashSet,a=new n.List,o=new n.List;for(let n of t)if(n instanceof y.default){let t=n.OppositeEdge;if(t!==null&&!i.Contains(t)){let s=this.FindOppositeEdgeLav(e,t,r);s===null?(this.FindOppositeEdgeLav(e,t,r),o.Add(n)):a.Add(new v.default(t,s)),i.Add(t)}}for(let e of o)t.Remove(e);t.AddRange(a)}static CreateMultiSplitVertex(e,t,n,r){let i=this.CalcBisector(n,t,e);return new o.default(n,r,i,t,e)}static CreateChains(e){let t=new n.List,r=new n.List,i=new n.HashSet;for(let n of e)if(n instanceof h.default)t.Add(n);else if(!(n instanceof x.default)&&n instanceof b.default){let e=n;i.Add(e.Parent),r.Add(e)}for(let t of e)if(t instanceof x.default){let e=t;i.Contains(e.Parent)||(i.Add(e.Parent),r.Add(e))}let a=new n.List;for(;t.Count>0;)a.Add(new S.default(this.CreateEdgeChain(t)));let o=new n.List(a.Count);for(let e of a)o.Add(e);e:for(;r.Any();){let e=r[0];r.RemoveAt(0);for(let t of a)if(this.IsInEdgeChain(e,t))continue e;o.Add(new y.default(e))}return o}static IsInEdgeChain(e,t){let n=e.Parent;return t.EdgeList.Any(e=>e.PreviousVertex===n||e.NextVertex===n)}static CreateEdgeChain(e){let t=new n.List;t.Add(e[0]),e.RemoveAt(0);e:for(;;){let n=t[0].PreviousVertex,r=t[t.Count-1].NextVertex;for(let i=0;i<e.Count;i++){let a=e[i];if(a.PreviousVertex===r){e.RemoveAt(i),t.Add(a);continue e}if(a.NextVertex===n){e.RemoveAt(i),t.Insert(0,a);continue e}}break}return t}static RemoveEventsUnderHeight(e,t){for(;!e.Empty&&!(e.Peek().Distance>t+this.SplitEpsilon);)e.Next()}static LoadAndGroupLevelEvents(e){let t=this.LoadLevelEvents(e);return this.GroupLevelEvents(t)}static GroupLevelEvents(e){let t=new n.List,r=new n.HashSet;for(;e.Count>0;){r.Clear();let i=e[0];e.RemoveAt(0);let a=i.V,o=i.Distance;this.AddEventToGroup(r,i);let s=new n.List;s.Add(i);for(let t=0;t<e.Count;t++){let n=e[t];if(this.IsEventInGroup(r,n)){let i=e[t];e.RemoveAt(t),s.Add(i),this.AddEventToGroup(r,n),t--}else if(a.DistanceTo(n.V)<this.SplitEpsilon){let i=e[t];e.RemoveAt(t),s.Add(i),this.AddEventToGroup(r,n),t--}}t.Add(this.CreateLevelEvent(a,o,s))}return t}static IsEventInGroup(e,t){return t instanceof b.default?e.Contains(t.Parent):t instanceof h.default?e.Contains(t.PreviousVertex)||e.Contains(t.NextVertex):!1}static AddEventToGroup(e,t){t instanceof b.default?e.Add(t.Parent):t instanceof h.default&&(e.Add(t.PreviousVertex),e.Add(t.NextVertex))}static CreateLevelEvent(e,t,n){let r=this.CreateChains(n);if(r.Count===1){let n=r[0];if(n.ChainType===C.default.ClosedEdge)return new g.default(e,t,n);if(n.ChainType===C.default.Edge)return new m.default(e,t,n);if(n.ChainType===C.default.Split)return new _.default(e,t,r)}if(r.Any(e=>e.ChainType===C.default.ClosedEdge))throw Error(`Found closed chain of events for single point, but found more then one chain`);return new _.default(e,t,r)}static LoadLevelEvents(e){let t=new n.List,r;do r=e.Empty?null:e.Next();while(r!==null&&r.IsObsolete);if(r===null||r.IsObsolete)return t;let i=r.Distance,a;for(t.Add(r);(a=e.Peek())!==null&&Math.abs(a.Distance-i)<this.SplitEpsilon;){let n=e.Next();n.IsObsolete||t.Add(n)}return t}static AssertMaxNumberOfInteraction(e){if(++e>1e4)throw Error(`Too many interaction: bug?`);return e}static MakeClockwise(e){if(e===null)return null;let t=new n.List(e.Count);for(let n of e)d.default.IsClockwisePolygon(n)||n.Reverse(),t.Add(n);return t}static MakeCounterClockwise(e){return d.default.MakeCounterClockwise(e)}static InitSlav(e,t,n,r){let i=new s.default,l=e.Count;for(let t=0;t<l;t++){let n=(t+1)%l;i.AddLast(new a.default(e[t],e[n]))}for(let e of i.Iterate()){let t=e.Next,r=this.CalcBisector(e.End,e,t);e.BisectorNext=r,t.BisectorPrevious=r,n.Add(e)}let u=new s.default;t.Add(u);for(let e of i.Iterate()){let t=e.Next,n=new o.default(e.End,0,e.BisectorNext,e,t);u.AddLast(n)}for(let e of u.Iterate()){let t=e.Next,n=new p.FaceNode(e),i=new c.default;i.Edge=e.NextEdge,i.AddFirst(n),r.Add(i),e.RightFace=n;let a=new p.FaceNode(t);n.AddPush(a),t.LeftFace=a}}static AddFacesToOutput(e){let r=new n.List,i=new n.Dictionary;for(let t of e)if(t.Size>0){let e=new n.List;for(let n of t.Iterate()){let t=n.Vertex.Point;e.Add(t),i.ContainsKey(t)||i.Add(t,n.Vertex.Distance)}r.Add(new ee.default(t.Edge,e))}return new t.Skeleton(r,i)}static InitEvents(e,t,n){for(let r of e)for(let e of r.Iterate())this.ComputeSplitEvents(e,n,t,-1);for(let n of e)for(let e of n.Iterate()){let n=e.Next;this.ComputeEdgeEvents(e,n,t)}}static ComputeSplitEvents(e,t,n,i){let a=e.Point,o=this.CalcOppositeEdges(e,t);for(let t of o){let o=t.Point;Math.abs(i- -1)>this.SplitEpsilon&&a.DistanceSquared(o)>i+this.SplitEpsilon||(t.OppositePoint.NotEquals(r.default.Empty)?n.Add(new x.default(o,t.Distance,e)):n.Add(new b.default(o,t.Distance,e,t.OppositeEdge)))}}static ComputeEvents(e,t,n){let r=this.ComputeCloserEdgeEvent(e,t);this.ComputeSplitEvents(e,n,t,r)}static ComputeCloserEdgeEvent(e,t){let n=e.Next,i=e.Previous,a=e.Point,o=this.ComputeIntersectionBisectors(e,n),s=this.ComputeIntersectionBisectors(i,e);if(o.Equals(r.default.Empty)&&s.Equals(r.default.Empty))return-1;let c=Number.MAX_VALUE,l=Number.MAX_VALUE;return o.NotEquals(r.default.Empty)&&(c=a.DistanceSquared(o)),s.NotEquals(r.default.Empty)&&(l=a.DistanceSquared(s)),Math.abs(c-this.SplitEpsilon)<l&&t.Add(this.CreateEdgeEvent(o,e,n)),Math.abs(l-this.SplitEpsilon)<c&&t.Add(this.CreateEdgeEvent(s,i,e)),c<l?c:l}static CreateEdgeEvent(e,t,n){return new h.default(e,this.CalcDistance(e,t.NextEdge),t,n)}static ComputeEdgeEvents(e,t,n){let i=this.ComputeIntersectionBisectors(e,t);i.NotEquals(r.default.Empty)&&n.Add(this.CreateEdgeEvent(i,e,t))}static CalcOppositeEdges(e,t){let r=new n.List;for(let n of t){let t=n.LineLinear2d;if(this.EdgeBehindBisector(e.Bisector,t))continue;let i=this.CalcCandidatePointForSplit(e,n);i!==null&&r.Add(i)}return r.Sort(new re),r}static EdgeBehindBisector(e,t){return f.default.Collide(e,t,this.SplitEpsilon).Equals(r.default.Empty)}static CalcCandidatePointForSplit(e,t){let n=this.ChoseLessParallelVertexEdge(e,t);if(n===null)return null;let i=n.Norm,a=this.CalcVectorBisector(i,t.Norm),o=n.LineLinear2d.Collide(t.LineLinear2d);if(o.Equals(r.default.Empty))throw Error(`Ups this should not happen`);let s=new f.default(o,a).CreateLinearForm(),c=f.default.Collide(e.Bisector,s,this.SplitEpsilon);if(c.Equals(r.default.Empty))return null;if(t.BisectorPrevious.IsOnRightSite(c,this.SplitEpsilon)&&t.BisectorNext.IsOnLeftSite(c,this.SplitEpsilon)){let e=this.CalcDistance(c,t);return t.BisectorPrevious.IsOnLeftSite(c,this.SplitEpsilon)||t.BisectorNext.IsOnRightSite(c,this.SplitEpsilon)?new ie(c,e,null,t.Begin):new ie(c,e,t,r.default.Empty)}return null}static ChoseLessParallelVertexEdge(e,t){let n=e.PreviousEdge,r=e.NextEdge,i=n,a=Math.abs(t.Norm.Dot(n.Norm)),o=Math.abs(t.Norm.Dot(r.Norm));return a+o>=2-this.SplitEpsilon?null:(a>o&&(i=r),i)}static ComputeIntersectionBisectors(e,t){let n=e.Bisector,i=t.Bisector,a=d.default.IntersectRays2D(n,i).Intersect;return e.Point.Equals(a)||t.Point.Equals(a)?r.default.Empty:a}static FindOppositeEdgeLav(e,t,n){let r=this.FindEdgeLavs(e,t,null);return this.ChooseOppositeEdgeLav(r,t,n)}static ChooseOppositeEdgeLav(e,t,r){if(!e.Any())return null;if(e.Count===1)return e[0];let i=t.Begin,a=t.Norm,o=r.Sub(i),s=a.Dot(o);for(let t of e){let e=t.Previous.Point.Sub(i),n=t.Point.Sub(i),r=a.Dot(e),o=a.Dot(n);if(r<s&&s<o||r>s&&s>o)return t}for(let t of e){let e=t.List.Size,i=new n.List(e),a=t;for(let t=0;t<e;t++)i.Add(a.Point),a=a.Next;if(d.default.IsPointInsidePolygon(r,i))return t}throw Error(`Could not find lav for opposite edge, it could be correct but need some test data to check.`)}static FindEdgeLavs(e,t,r){let i=new n.List;for(let n of e){if(n===r)continue;let e=this.GetEdgeInLav(n,t);e!==null&&i.Add(e)}return i}static GetEdgeInLav(e,t){for(let n of e.Iterate())if(t===n.PreviousEdge||t===n.Previous.Next)return n;return null}static AddFaceBack(e,t,n){let r=new p.FaceNode(e);t.RightFace.AddPush(r),l.default.ConnectQueues(r,n.LeftFace)}static AddFaceRight(e,t){let n=new p.FaceNode(e);t.RightFace.AddPush(n),e.RightFace=n}static AddFaceLeft(e,t){let n=new p.FaceNode(e);t.LeftFace.AddPush(n),e.LeftFace=n}static CalcDistance(e,t){let n=t.End.Sub(t.Begin),r=e.Sub(t.Begin),i=d.default.OrthogonalProjection(n,r);return r.DistanceTo(i)}static CalcBisector(e,t,n){let r=t.Norm,i=n.Norm,a=this.CalcVectorBisector(r,i);return new f.default(e,a)}static CalcVectorBisector(e,t){return d.default.BisectorNormalized(e,t)}};e.default=te,te.SplitEpsilon=1e-10;var w=class{Compare(e,t){return e.Distance>t.Distance?1:e.Distance<t.Distance?-1:0}},ne=class e{constructor(e){this._center=e}Compare(t,n){return t===n?0:e.Angle(this._center,t.PreviousEdge.Begin)>e.Angle(this._center,n.PreviousEdge.Begin)?1:-1}static Angle(e,t){let n=t.X-e.X,r=t.Y-e.Y;return Math.atan2(r,n)}},re=class{Compare(e,t){return e.Distance>t.Distance?1:e.Distance<t.Distance?-1:0}},ie=class{constructor(e,t,n,r){this.OppositeEdge=null,this.OppositePoint=null,this.Point=null,this.Point=e,this.Distance=t,this.OppositeEdge=n,this.OppositePoint=r}}})),{SkeletonBuilder:po}=D(E((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.Vertex=e.Edge=e.EdgeResult=e.Skeleton=e.Vector2d=e.List=e.SkeletonBuilder=void 0;var t=ea();Object.defineProperty(e,"List",{enumerable:!0,get:function(){return t.List}}),e.Vector2d=ta().default,e.SkeletonBuilder=fo().default;var n=na();Object.defineProperty(e,"Skeleton",{enumerable:!0,get:function(){return n.Skeleton}}),e.EdgeResult=uo().default,e.Edge=oa().default,e.Vertex=sa().default}))(),1).default,mo=.7,ho=()=>[-gn[0]/gn[2]*mo,-gn[1]/gn[2]*mo],go=Math.PI/12,_o=.45,es=.5;function ts(e,t){if(e.length<3)return e;let n=[e[0]];for(let r=1;r+1<e.length;r++){let[i,a]=e[r],o=i-e[r-1][0],s=a-e[r-1][1],c=e[r+1][0]-i,l=e[r+1][1]-a,u=Math.hypot(o,s),d=Math.hypot(c,l),f=Math.atan2(o*l-s*c,o*c+s*l),p=Math.tan(Math.abs(f)/2),m=Math.min(t*p,u*_o,d*_o),h=m/p;if(Math.abs(f)<go||!(u>0&&d>0)||h<es){n.push(e[r]);continue}let g=Math.sign(f),_=i-o/u*m,v=a-s/u*m,y=_-s/u*h*g,b=v+o/u*h*g,x=Math.atan2(v-b,_-y),S=Math.ceil(Math.abs(f)/go);for(let e=0;e<=S;e++)n.push([y+Math.cos(x+f*e/S)*h,b+Math.sin(x+f*e/S)*h])}return n.push(e.at(-1)),n}var N={plain:0,grass:1,wood:2,field:3,water:4,gravel:5,paving:6,earth:7,tiles:8,wall:9,lid:10,sky:11,church:12,rock:13,timber:14,lodge:15,brick:16,masonry:17,shingles:18,border:19,edging:20,terrace:21,swabs:22},ns=[N.timber,N.masonry],rs=[16,11,11,20,30,7,7,12,5,12,8,1,12,14,12,12,12,12,6,1,1,5.5,1],is=2.24,as=e=>[parseInt(e.slice(1,3),16)/255,parseInt(e.slice(3,5),16)/255,parseInt(e.slice(5,7),16)/255],os=(e,t)=>e.map(e=>e*(1-t)),P=Object.fromEntries(Object.entries(nt).map(([e,t])=>[e,as(t)])),ss=as(`#a2b457`);as(`#a87d4c`),as(`#f5c98c`),as(`#8b7571`),P.wood,N.wood,P.grass,N.grass,N.field,N.earth,P.ice,N.plain,P.wetland,N.grass,P.rail,N.gravel,N.gravel,P.road,N.paving,P.path,N.gravel,os(P.grass,.16),N.grass,os(P.path,.12),N.earth,P.water.map((e,t)=>e*.68+P.sand[t]*.32);var cs=360,ls=65535,us=63e3,ds=2e3;function fs(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}function ps(e,t){let n=parseInt(e.slice(1),16),r=e=>Math.round(Math.max(0,Math.min(255,t>0?e+(255-e)*t:e*(1+t))));return`rgb(${r(n>>16)},${r(n>>8&255)},${r(n&255)})`}function F(e){let t=parseInt(e.slice(1),16);return[(t>>16)/255,(t>>8&255)/255,(t&255)/255]}function ms(e,t,{read:n=!1}={}){let r=typeof document>`u`?new OffscreenCanvas(e,t):document.createElement(`canvas`);return r.width=e,r.height=t,[r,r.getContext(`2d`,{willReadFrequently:n})]}function hs(e){let[t,n]=ms(96,120),r=fs(900+e*31),i=[`#6fb457`,`#58a650`,`#3f8f5a`,`#79b658`][e],a=[`#fbf3ee`,`#f3cdd0`];n.fillStyle=`rgba(60, 70, 40, 0.28)`,n.beginPath(),n.ellipse(50,112,26,7,0,0,Math.PI*2),n.fill(),n.fillStyle=`#8a6238`,n.beginPath(),n.roundRect(43,74,10,38,4),n.fill(),n.fillStyle=`#6d4a28`,n.fillRect(43,78,4,32);let o=(e,t,i,a,o=1)=>{n.globalAlpha=o,n.fillStyle=a,n.beginPath(),n.ellipse(e,t,i,i*(.78+r()*.3),r()*3,0,Math.PI*2),n.fill(),n.globalAlpha=1},s=[];if(e===2){for(let e=0;e<3;e++){let t=82-e*24,n=30-e*8;for(let e=0;e<7;e++)s.push([48+(e/6-.5)*2*n,t-Math.abs(e/6-.5)*-6-r()*6,9+r()*4]);s.push([48,t-14,11])}s.push([48,20,7])}else for(let e=0;e<16;e++){let e=r()*Math.PI*2,t=r()*22;s.push([48+Math.cos(e)*t*1.15,48+Math.sin(e)*t*.9,13+r()*9])}for(let[e,t,n]of s)o(e,t,n+2.5,ps(i,-.45));for(let[e,t,n]of s)o(e,t,n,ps(i,(r()-.5)*.16));for(let[e,t,n]of s)o(e-n*.3,t+n*.35,n*.6,ps(i,-.22),.5);for(let[e,t,n]of s)o(e+n*.3,t-n*.38,n*.5,ps(i,.32),.6);for(let t=0;t<(e===3?26:9);t++){let[n,c,l]=s[Math.floor(r()*s.length)];e===3?o(n+(r()-.5)*1.6*l,c+(r()-.6)*1.4*l,2.4+r(),a[t%2]):o(n+l*.25,c-l*.45,2.5+r()*2,ps(i,.55),.8)}return n.getImageData(0,0,96,120)}function gs(e){let[t,n]=ms(56,48),r=fs(500+e*17);if(n.lineCap=`round`,e===3){n.fillStyle=`rgba(60, 70, 40, 0.25)`,n.beginPath(),n.ellipse(28,43,18,4,0,0,Math.PI*2),n.fill();for(let e of[-.4,0,.25])for(let t=0;t<7;t++){n.fillStyle=ps(`#5aa558`,e+(r()-.5)*.1),n.beginPath();let i=e<0?2:0,a=e>0?-4:0;n.ellipse(12+t*5.2+r()*3,32-Math.sin(t/6*Math.PI)*9+a,8+i-(e>0?4:0),7+i-(e>0?3:0),0,0,Math.PI*2),n.fill()}return n.getImageData(0,0,56,48)}for(let e=0;e<11;e++){let e=12+r()*32,t=(r()-.5)*12,i=12+r()*14;n.strokeStyle=ps(`#5f9f48`,(r()-.5)*.5),n.lineWidth=2+r()*1.5,n.beginPath(),n.moveTo(e,44),n.quadraticCurveTo(e+t*.3,44-i*.6,e+t,44-i),n.stroke()}if(e>0){let t=e===1?`#ffd84d`:`#ffffff`,i=e===1?`#e8892b`:`#ffd84d`;for(let e=0;e<4;e++){let e=14+r()*28,a=18+r()*14;n.fillStyle=t;for(let t=0;t<5;t++)n.beginPath(),n.arc(e+Math.cos(t/5*Math.PI*2)*3.2,a+Math.sin(t/5*Math.PI*2)*3.2,2.6,0,Math.PI*2),n.fill();n.fillStyle=i,n.beginPath(),n.arc(e,a,2,0,Math.PI*2),n.fill()}}return n.getImageData(0,0,56,48)}var _s=(...e)=>e.map(F);_s(`#fbeccb`,`#f7ecd6`,`#f3d79c`,`#eec39c`,`#eab9ae`,`#c9d9e2`,`#efe2cf`,`#cfdcc6`),_s(`#fbf0d8`,`#f5e6c8`,`#f0d9b4`,`#f3e3da`),_s(`#fff4e0`,`#f6e8d2`,`#f3dfc0`),_s(`#fff2e6`,`#f4dfd0`,`#ffe6d2`,`#eadbd4`),_s(`#d3c6b0`,`#c6c0b4`,`#d9c39e`,`#bfc2c0`);var ec=_s(`#4f8a5b`,`#2f6b57`,`#4a7fa6`,`#b5483a`,`#8a5a36`,`#c98b2e`,`#6d7f8c`,`#7a4a6b`),tc=[1,0,0,0],nc={alphaToCoverage:!0,blending:5,blendSrc:201,blendDst:200,blendSrcAlpha:200,blendDstAlpha:201},rc={stencilWrite:!0,stencilRef:128,stencilFuncMask:128,stencilFunc:517},ic={...rc,stencilWriteMask:128,stencilZPass:oe},ac={...rc,stencilWriteMask:0,depthWrite:!1},oc=`gl_Position.z = 0.999999 * gl_Position.w;`,I={time:{value:0},haze:{value:new m},mist:{value:new m},light:{value:new m},faded:{value:0},blue:{value:new m},glow:{value:new m},sunAt:{value:new m(...gn)},falls:{value:new f(...ho())},lamps:{value:0},weather:{value:new s(1,0,0,0)},season:{value:new s(...ge)},ends:{value:new f(600,700)},net:{value:null},netAt:{value:new f},risen:{value:0},lie:{value:null},reach:{value:new m},comingUp:{value:new f(...an)},child:{value:new m(0,0,-270)},opened:{value:0},right:{value:new f(1,0)},sunny:{value:new m(0,0,1)},cover:{value:null},coverAt:{value:new m},vault:{value:new s},realm:{value:null},worked:{value:1},bodies:{value:0},fine:{value:0}},L=`varying vec3 vSeen;`,R=`vec4 seen = viewMatrix * vec4(place, 1.0); vSeen = seen.xyz; gl_Position = projectionMatrix * seen;`,z=`uniform highp sampler2D net; uniform vec2 netAt; uniform float risen;
    float land(vec2 at) {
        vec2 p = clamp(at / 45.0 - netAt, 0.0, 127.0 - 0.001);
        ivec2 i = ivec2(p); vec2 f = p - vec2(i); bool east = f.x >= f.y;
        float low = texelFetch(net, i, 0).r, high = texelFetch(net, i + 1, 0).r, side = texelFetch(net, i + (east ? ivec2(1, 0) : ivec2(0, 1)), 0).r;
        return risen * (east ? low + (side - low) * f.x + (high - side) * f.y : low + (high - side) * f.x + (side - low) * f.y);
    }
    uniform vec2 ends;
    // where the built land ends, houses and trees are lower and lower, until there are none
    float stands(vec2 at) { return 1.0 - smoothstep(ends.x, ends.y, distance(at, cameraPosition.xy)); }
    float grown() { return modelMatrix[2][2]; }`,sc={each:.108,from:330,blue:.46},cc=`uniform vec3 haze, mist, blue; uniform vec4 weather, vault; vec3 veil(float rise) { return mix(mist, haze, smoothstep(-0.075, 0.0, rise)); }
    float airAt(float away) { return min(0.94, ${sc.each} * log2(1.0 + away / ${sc.from}.0) * (1.0 + 0.8 * smoothstep(0.5, 1.0, weather.y) + 0.6 * vault.w)); }
    vec3 airy(vec3 c, float away) { return mix(c, mix(mix(haze, blue, ${sc.blue}), haze, smoothstep(0.0, 0.9, weather.z)), max(airAt(away), weather.z * smoothstep(90.0, 900.0, away))); }`,B=`${cc} ${mi} uniform vec3 light; uniform float faded; uniform vec2 ends; varying vec3 vSeen;
    vec3 veil() { return veil(dot(vSeen, viewMatrix[2].xyz) / length(vSeen)); }
    // 1 where the built land ends: what is small is gone there
    float far() { return smoothstep(0.66 * ends.x, ends.x, length(vSeen)); }
    float clear() { return smoothstep(35.0, 65.0, length(vSeen)); }
    vec3 calmer(vec3 c) {
        float strong = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
        float tone = dot(c, vec3(0.30, 0.59, 0.11));
        c = mix(c, vec3(tone), ${.3.toFixed(2)} * smoothstep(0.04, 0.60, strong) + faded);
        return mix(mix(vec3(0.07, 0.12, 0.16), c, smoothstep(-0.12, 0.34, tone)), c * mix(vec3(1.04, 1.0, 0.90), vec3(1.0), weather.w), smoothstep(0.42, 0.85, tone));
    }
    vec3 hazed(vec3 c) { return airy(calmer(c) * light, length(vSeen)); }`,lc=et.afar,uc=`uniform sampler2D cover, realm; uniform vec3 coverAt;
    float homes = 0.0; // so much of a town lies at the place country() was asked about last
    float tossed(vec2 n) { return fract(sin(dot(n, vec2(127.1, 311.7))) * 43758.5453); }
    // fine: how much of a field a point of the screen is, times: how much larger these fields are than the smallest ones
    vec3 fieldsAfar(vec2 at, vec2 fine, float times) {
        at.x += 0.5 * mod(floor(at.y), 2.0) + tossed(vec2(floor(at.y), 3.0));
        vec2 one = floor(at), part = fract(at), rim = min(part, 1.0 - part) / max(fine * 1.5, vec2(0.018, 0.032) / times); float own = tossed(one), edge = smoothstep(0.0, 1.0, min(rim.x, rim.y));
        vec3 c = own < 0.52 ? vec3(0.46, 0.58, 0.31) : own < 0.76 ? vec3(0.51, 0.61, 0.33) : own < 0.92 ? vec3(0.62, 0.61, 0.38) : vec3(0.52, 0.49, 0.35);
        // between some of them is a hedge, six metres wide however large they are
        return c * mix(tossed(one + 5.0) < 0.3 ? 0.80 : 0.96, 1.0, edge);
    }
    // A town from afar is roughly laid in: dabs of roofs, whole groups of them in one tone, and gardens between them, green as the land around.
    vec3 townAfar(vec3 by) {
        vec3 roofs = mix(mix(vec3(0.50, 0.40, 0.37), vec3(0.66, 0.45, 0.35), smoothstep(0.42, 0.50, by.r)), vec3(0.74, 0.63, 0.50), smoothstep(0.58, 0.66, by.r));
        return mix(vec3(0.42, 0.55, 0.32), roofs, smoothstep(0.34, 0.46, by.b)) * (0.90 + 0.28 * by.b);
    }
    // Inside the hollow world: valleys, each with a ground of its own, and around them walls of rock, worn by water from above; moss grows on them in groves, the less the higher.
    float pastAt(vec2 at) { vec2 on = clamp((at - vault.xy) / vault.z * vec2(0.5, -0.5) + 0.5, 0.004, 0.996); return textureLod(realm, vec2(on.x, 0.5 + 0.5 * on.y), 0.0).r * ${(255*lc.step).toFixed(1)} + ${lc.least.toFixed(1)}; }
    vec3 hollowAfar(vec2 at, vec3 by, vec3 small) {
        float rim = pastAt(at), past = rim + 90.0 * (by.r - 0.5);
        vec2 up = vec2(pastAt(at + vec2(70.0, 0.0)) - rim, pastAt(at + vec2(0.0, 70.0)) - rim) / 70.0, foot = at - up * rim;
        float worn = sin(foot.x / 26.0 + foot.y / 31.0 + 2.6 * sin(foot.y / 113.0)) * (0.6 + 0.4 * sin(foot.x / 71.0)) * step(rim, 700.0), stroke = 0.55 * by.r + 0.45 * small.r + 0.045 * worn;
        float grove = sin(at.x / 330.0 + 1.7 * sin(at.y / 410.0)) * sin(at.y / 290.0 + 1.3 * sin(at.x / 370.0));
        vec3 stone = mix(mix(vec3(0.33, 0.37, 0.39), vec3(0.50, 0.51, 0.49), smoothstep(0.36, 0.50, stroke)), vec3(0.66, 0.65, 0.57), smoothstep(0.52, 0.66, stroke));
        vec3 moss = mix(vec3(0.25, 0.38, 0.27), vec3(0.45, 0.56, 0.31), smoothstep(0.38, 0.62, small.b));
        vec2 on = clamp((at - vault.xy + 60.0 * (by.rb - 0.5)) / vault.z * vec2(0.5, -0.5) + 0.5, 0.004, 0.996);
        vec3 lies = textureLod(realm, vec2(on.x, 0.5 * on.y), 0.0).rgb * (0.94 + 0.12 * smoothstep(0.42, 0.58, by.b));
        return mix(lies, mix(stone, moss, smoothstep(0.44, 0.62, 0.35 * by.b + 0.65 * small.b + 0.12 * grove + 0.26 * exp(-max(past, 0.0) / 380.0) - 0.07)), smoothstep(0.0, 110.0, past));
    }
    vec3 country(vec2 at, vec2 steps, vec3 by, vec3 small, float high) {
        float dab = by.r - 0.5;
        vec2 turned = mat2(0.94, 0.34, -0.34, 0.94) * at / vec2(330.0, 190.0), fine = fwidth(mat2(0.94, 0.34, -0.34, 0.94) * steps / vec2(330.0, 190.0));
        // the farther, the wider the fields: their edges stay as far apart on the screen
        float level = max(0.0, log2(max(fine.x, fine.y) * 14.0) * 0.5), low = floor(level), times = pow(4.0, low);
        turned += vec2(0.03, 0.05) * (by.rb - 0.5); // drawn by hand
        vec3 c = mix(fieldsAfar(turned / times + low * 7.0, fine / times, times), fieldsAfar(turned / times * 0.25 + low * 7.0 + 7.0, fine / times * 0.25, times * 4.0), smoothstep(0.35, 0.65, level - low));
        vec2 on = (at - coverAt.xy) / ${ei[0]}.0, close = (at - coverAt.xy) / ${ei[1]}.0; float known = coverAt.z > 0.0 ? 1.0 - smoothstep(0.86, 0.98, max(abs(on.x), abs(on.y))) : 0.0;
        float wild = smoothstep(0.30, 0.42, sin(at.x / 610.0 + 1.3 * sin(at.y / 870.0)) * sin(at.y / 540.0 + 0.9 * sin(at.x / 1130.0)) + 0.12 * sin(at.x / 97.0) * sin(at.y / 83.0));
        vec2 there = vec2(smoothstep(0.3, 0.7, wild + 0.7 * dab), 0.0);
        if (known > 0.0) there = mix(there, smoothstep(0.38, 0.62, mix(textureLod(cover, close * 0.5 + 0.5, 0.0).ba, textureLod(cover, on * 0.5 + 0.5, 0.0).rg, smoothstep(0.80, 0.93, max(abs(close.x), abs(close.y)))) + 0.8 * dab), known);
        if (vault.w > 0.5) { c = hollowAfar(at, by, small); if (known == 0.0) there.x = 0.0; }
        // what stands high up is a wood, down to its foot; it ends in dabs of the brush
        there.x = max(there.x, smoothstep(2.4, 3.6, high + 6.0 * dab) * (1.0 - there.y));
        homes = there.y;
        if (homes > 0.0) {
            // near by single houses stand there, and gardens lie between them; the farther, the more of them are only dabs
            vec3 garden = mix(vec3(0.47, 0.59, 0.32), vec3(0.41, 0.54, 0.31), smoothstep(0.52, 0.60, by.r));
            c = mix(c, mix(garden, townAfar(small), smoothstep(1500.0, 2500.0, distance(at, coverAt.xy))), 0.9 * homes);
        }
        c = inSeason(c * (1.0 + dab * vec3(0.56, 0.44, 0.24)));
        // crowns, some of them warmer; the wide dabs make groves of them, and between them the ground shows: the trees near by stand loosely, too
        float lit = clamp(by.b * 1.25 - 0.18 + 0.9 * dab, 0.0, 1.0);
        c = mix(c, woodIn(mix(vec3(0.23, 0.38, 0.27), vec3(0.42, 0.55, 0.30), lit), smoothstep(0.10, 0.75, 0.6 * lit + 0.4 * small.g), clamp(2.0 * small.r - 0.5, 0.0, 1.0)), there.x * (0.66 + 0.34 * smoothstep(0.42, 0.54, by.b)));
        // snow lies on the tops of a wood, and between them the twigs show
        return mix(c, vec3(0.93, 0.96, 1.0) * (0.80 + 0.2 * (1.0 - there.x)), 0.93 * weather.w * (1.0 - there.x * mix(0.62, 0.12, smoothstep(0.30, 0.62, lit))));
    }`,dc=`precision highp sampler2DArray; uniform sampler2DArray skins; uniform float repeat[${rs.length}], worked;
    float halves() { return log2(512.0 / float(textureSize(skins, 0).x)); } // 1 where the paintings are half as large (skins.js): so much less deep their small pictures lie
    // The strokes stand out a little: what is painted light is high, and its side towards the sun catches the light. sun: a step that way in metres, much: 0 to 1.
    // The hand that painted it: dabs of paint, hatching and crowns that keep their size on the screen, whatever is painted there and however far away it is (skins/swabs.js).
    // place: 1 is once across the painting; right, down: how it changes from point to point.
    // finer: 1 makes everything half as large. How deep in the small pictures it lies is worked out here: a read that is told right and down takes a phone's chip several times as long (textureGrad),
    // and what is a soft dab needs no more. On ground seen at a slant it lies between what right and what down ask for.
    vec3 hand(vec2 place, vec2 right, vec2 down, float finer) {
        float level = clamp(log2(max(length(right), length(down)) * ${(512/1.3).toFixed(1)}) - finer, 0.0, 7.0), low = floor(level), size = exp2(-low);
        float deep = 0.5 * log2(max(length(right) * length(down), 1e-12)) + ${Math.log2(512).toFixed(1)} - halves() - low;
        vec3 one = textureLod(skins, vec3(place * size + low * 0.37, ${N.swabs}.0), deep).rgb;
        if (worked > 0.0) one = mix(one, textureLod(skins, vec3(place * size * 0.5 + low * 0.37 + 0.37, ${N.swabs}.0), deep - 1.0).rgb, smoothstep(0.2, 0.8, level - low));
        return one;
    }
    vec3 hand(vec2 place, vec2 right, vec2 down) { return hand(place, right, down, 0.0); }
    vec3 hand(vec2 at) { at /= 9.0; return hand(at, dFdx(at), dFdy(at)); }
    // near: how much of the surface's own painting is seen, that lies on top
    vec3 byHand(vec2 at, float near) {
        return 1.0 + (hand(at).r - 0.5) * mix(0.62, 0.34, near) * vec3(1.12, 1.0, 0.76);
    }
    // sun: a step towards the sun, metres; much: how far what is painted light stands out, 0 to 1
    vec3 skin(float surface, vec2 at, vec2 sun, float much) {
        float size = repeat[int(surface)]; vec2 fine = at / size;
        // a little blurred: a wide brush. From farther away only its mean colour is left of it
        vec2 right = dFdx(fine), down = dFdy(fine); float near = 1.0 - smoothstep(1.0, 3.2, log2(max(length(right), length(down)) * 512.0));
        vec3 painted = texture(skins, vec3(fine, surface), ${Math.log2(1.5).toFixed(3)}).rgb;
        float high = 1.0, tone = dot(painted, vec3(0.3333));
        if (much * worked * near > 0.0) high += 0.6 * near * much * clamp(1.5 * (painted.g - texture(skins, vec3(fine + sun / size, surface)).g), -0.30, 0.34);
        // opaque paint: patches in a few tones with soft edges, and a little of the fine strokes in them
        float patches = mix(1.0, 0.76 + 0.24 * smoothstep(0.33, 0.41, tone) + 0.10 * smoothstep(0.56, 0.66, tone), near);
        return max(vec3(0.0), patches * (1.0 + (painted - tone) * 1.6) * mix(2.0 * tone, 1.0 + (tone - 0.5) * 0.35, near)) * high * byHand(at, near);
    }
    vec3 skin(float surface, vec2 at) { return skin(surface, at, vec2(0.0), 0.0); }`,fc=e=>({...I,skins:{value:e},repeat:{value:rs}}),pc=`uniform sampler2D lie; uniform vec2 netAt; uniform float risen;
    vec2 lying(vec2 at) { vec2 seen = texture2D(lie, (at / 45.0 - netAt) / 128.0).rg; return vec2(seen.r * 2.0 - 1.0, seen.g * ${1.5.toFixed(1)}) * risen; }
    vec3 sunlit(float sun) { return sun > 0.0 ? mix(vec3(1.0), mix(vec3(1.26, 1.18, 0.98), vec3(1.10, 1.07, 1.02), weather.w), sun) : mix(vec3(1.0), mix(vec3(0.52, 0.61, 0.80), vec3(0.66, 0.72, 0.86), weather.w), -sun); }`,mc=`vec3 blocks(vec2 on, float large) {
        vec2 at = on + vec2(3.1 * sin(on.y / 7.3 + 1.7 * sin(on.x / 19.0)), 2.3 * sin(on.x / 9.1 + 1.3 * sin(on.y / 23.0)));
        return mix(skin(${N.rock}.0, at), skin(${N.rock}.0, at.yx * vec2(0.23, -0.23) + 5.3), large);
    }
    vec3 slopes(vec3 grown, vec2 at, float steep, vec3 down, vec3 earth) {
        if (steep < 0.30) return grown;
        vec3 soil = skin(${N.earth}.0, at);
        float torn = steep + 0.5 * (soil.g - 1.0), dry = smoothstep(0.46, 0.80, torn), bare = smoothstep(0.80, 1.06, torn);
        vec3 c = mix(grown, mix(grown * vec3(1.10, 0.98, 0.78), earth * soil, 0.60), dry);
        if (bare <= 0.0) return c;
        // its layers lie level: across the slope the painting goes by the height
        float wild = skin(${N.earth}.0, at * 0.17).g - 1.0, large = smoothstep(0.35, 0.65, smoothstep(60.0, 330.0, length(vSeen)) + 0.9 * wild + 0.25);
        vec3 stone = mix(blocks(vec2(at.x, down.z * 1.3), large), blocks(vec2(at.y, down.z * 1.3), large), smoothstep(-0.12, 0.12, abs(down.x) - abs(down.y)));
        stone = mix(soil, stone, 0.25 + 0.6 * smoothstep(-0.10, 0.12, wild));
        return mix(c, mix(vec3(0.72, 0.69, 0.62), earth, 0.35) * stone, bare);
    }`,hc=`float dice(vec2 n) { return fract(sin(dot(n, vec2(127.1, 311.7))) * 43758.5453); }
    vec2 along(vec2 at, vec2 way) { return vec2(dot(at, way), dot(at, vec2(-way.y, way.x))); }
    vec3 fields(vec2 at, vec3 color) {
        vec2 wide = vec2(560.0, 390.0), p = along(at, vec2(0.94, 0.34));
        p += vec2(26.0 * sin(p.y * 0.011), 20.0 * sin(p.x * 0.008));
        float line = floor(p.y / wide.y);
        p.x += dice(vec2(line, 3.0)) * wide.x;
        vec2 block = vec2(floor(p.x / wide.x), line), inside = p - block * wide, edge = min(inside, wide - inside);
        float turn = 0.35 + (floor(dice(block + 11.0) * 5.0) - 2.0) * 0.38;
        vec2 turned = along(at, vec2(cos(turn), sin(turn))), size = mix(vec2(170.0, 46.0), vec2(118.0, 74.0), dice(block + 5.0));
        float row = floor(turned.y / size.y);
        turned.x += dice(vec2(row, block.x + 7.0)) * size.x;
        vec2 one = vec2(floor(turned.x / size.x), row), within = turned - one * size;
        float kind = dice(one + 3.0), rim = min(min(edge.x, edge.y), min(min(within.x, size.x - within.x), min(within.y, size.y - within.y)));
        vec3 tint = kind < 0.35 ? vec3(0.90, 0.86, 0.84) : kind < 0.6 ? vec3(1.10, 1.12, 0.92) : kind < 0.8 ? vec3(0.86, 1.06, 0.72) : vec3(1.0);
        vec3 soil = color * tint * skin(${N.field}.0, dice(one) < 0.5 ? turned : turned.yx);
        return mix(vec3(0.62, 0.72, 0.42) * skin(${N.grass}.0, at), soil, smoothstep(0.8, 2.0, rim));
    }`,gc=[1,.7,.28],_c=[330,520],el=64,tl=`invariant gl_Position; ${L} ${z}
    vec3 onLand(vec2 at) { return vec3(at, land(at) - max(0.0, distance(at, cameraPosition.xy) - ends.x)); }`,nl={polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:8},rl={along:[.92,.39],long:260,broad:74,shade:[.64,.76,.8],sunny:[1.15,1.08,.8],snowy:{shade:[.79,.86,.93],sunny:[1.07,1.05,.98]}},V=`uniform float time, lamps; vec3 clouds(vec2 at, float snow) {
        vec2 way = vec2(${rl.along.join(`, `)}), p = vec2(dot(at, way) / ${rl.long}.0, dot(at, vec2(-way.y, way.x)) / ${rl.broad}.0) * (1.0 - vault.w * vec2(0.60, 0.80)) - vec2(time * 0.018, time * 0.012);
        p.y += 0.55 * sin(p.x * 2.1 + 0.7) + 0.16 * sin(p.x * 7.3 + p.y);
        float n = 0.62 * sin(p.y * 1.9 + 0.8 * sin(p.x * 1.3)) + 0.38 * sin(p.y * 4.3 + p.x * 2.6 + 1.0) + (0.05 - 0.04 * vault.w) * sin(at.x * 0.37 + 2.1 * sin(at.y * 0.19 + at.x * 0.07)) * sin(at.y * 0.43 + 1.7 * sin(at.x * 0.13)), even = smoothstep(0.035, 0.13, fwidth(p.y));
        vec3 shade = mix(vec3(${rl.shade.join(`, `)}), vec3(${rl.snowy.shade.join(`, `)}), snow), warm = mix(vec3(${rl.sunny.join(`, `)}), vec3(${rl.snowy.sunny.join(`, `)}), snow);
        return mix(vec3(1.0), mix(mix(shade, vec3(1.0), smoothstep(-0.50, -0.18, n)), warm, smoothstep(0.34, 0.46, n)), (0.25 + 0.75 * weather.x) * (1.0 - 0.6 * smoothstep(0.7, 1.0, lamps)) * (1.0 - even));
    }
    vec3 clouds(vec2 at) { return clouds(at, weather.w); }`,il=`vec3 snowed(vec3 c, float bed, float bare) { return mix(c, vec3(0.95, 0.99, 1.04) * (0.84 + 0.16 * bed), weather.w * (1.0 - bare) * smoothstep(0.50, 0.85, bed)); }
    // how far a face looks up, for snow: 1 on a roof, 0 on what stands upright and on what is seen from below
    float upward() { vec3 face = cross(dFdx(vSeen), dFdy(vSeen)); return smoothstep(0.34, 0.52, -sign(dot(face, vSeen)) * dot(face, viewMatrix[2].xyz) / max(length(face), 0.000001)); }`;function al(e,t=!1){return new u({uniforms:fc(e),vertexShader:`attribute vec4 look; ${t?``:`attribute vec2 on;`} varying vec3 vColor, vOn, vDown; varying vec2 vAt; varying float vSurface; ${tl}
            void main() {
                vAt = (modelMatrix * vec4(position.xy, 0.0, 1.0)).xy; vColor = look.rgb / 255.0; vSurface = look.a;
                vOn = ${t?`vec3(vAt, 0.0)`:`on.x > ${ls-1}.5 ? vec3(vAt, 0.0) : on.x > ${us-ds-1}.0 ? vec3((on - ${us}.0) / ${ds}.0, 2.0) : vec3(on / 16.0, 1.0)`};
                vec3 place = onLand(vAt); ${R}
                vDown = vec3(land(vAt + vec2(20.0, 0.0)) - land(vAt - vec2(20.0, 0.0)), land(vAt + vec2(0.0, 20.0)) - land(vAt - vec2(0.0, 20.0)), place.z) * vec3(0.025, 0.025, 1.0);
                ${t?``:`if (look.a > ${N.border}.0 - 0.5 && look.a < ${N.border}.0 + 0.5 && length(vSeen) > ${_c[1]+el}.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`}
            }`,fragmentShader:`uniform vec3 reach, sunAt; varying vec3 vColor, vOn, vDown; varying vec2 vAt; varying float vSurface; ${B} ${dc} ${V} ${il} ${hc} ${pc} ${mc} ${uc}
            void main() {
                float surface = floor(vSurface + 0.5);
                vec2 hill = lying(vAt);
                vec3 c; float there = 1.0;
                if (surface == ${N.border}.0) {
                    // a painted strip: what is half clear takes the colour of its own ground, the rest keeps its own; no deeper into the small pictures than a strip stays apart from its neighbours
                    vec2 at = vec2(vOn.x / 16.0, 1.0 - vOn.y / ${4*Object.keys(_r).length}.0), fine = fwidth(at) * 512.0;
                    vec4 strip = textureLod(skins, vec3(at, surface), max(0.0, min(log2(max(fine.x, fine.y)), 2.6) - halves()));
                    there = clamp((strip.a - 0.45) / max(fwidth(strip.a), 0.05) + 0.5, 0.0, 1.0) * (1.0 - smoothstep(${_c[0]}.0, ${_c[1]}.0, length(vSeen)));
                    if (there < 0.05) discard;
                    c = mix(vColor * strip.rgb * 2.0, strip.rgb, smoothstep(0.84, 0.97, strip.a));
                } else if (surface == ${N.water}.0) {
                    // two layers of ripples: a stream carries them along, on a lake they drift past each other
                    vec2 one = vOn.xy + (vOn.z > 0.5 ? vec2(-1.7, 0.0) : vec2(0.35, 0.12)) * time, two = (vOn.xy + (vOn.z > 0.5 ? vec2(-1.1, 0.0) : vec2(-0.22, 0.30)) * time) * 0.63 + 11.0;
                    float share = 0.45;
                    // on a pond the ripples are short and cross each other
                    if (vOn.z < 0.5) { one = vec2(one.x * 2.1, one.y * 0.9); two = vec2(two.x * 1.5 + two.y * 0.8, two.y * 1.1 - two.x * 0.6); }
                    if (vOn.z > 1.5) {
                        // the current of a river turns with its bends: each layer runs with it for a while and begins anew while the other one is seen
                        float beat = time / 7.0 + dot(vAt, vec2(0.011, 0.017)), a = fract(beat), b = fract(beat + 0.5);
                        one = vAt - vOn.xy * a * 11.0; two = vAt + 7.3 - vOn.xy * b * 11.0; share = abs(1.0 - 2.0 * a);
                    }
                    vec3 near = skin(surface, one), wide = skin(surface, two);
                    float glint = smoothstep(1.16, 1.42, vOn.z > 1.5 ? mix(near.g, wide.g, share) * 1.12 : near.g * wide.g) * (1.0 - far());
                    c = vColor * mix(near, wide, share) + glint * vec3(0.20, 0.22, 0.20);
                } else if (surface == ${N.field}.0) c = fields(vAt, vColor);
                else if (surface == ${N.earth}.0 && vOn.z > 0.5) {
                    // a track: two worn lanes, and grass between them
                    float side = abs(vOn.y - ${(on.track/2).toFixed(2)}), near = 1.0 - smoothstep(200.0, 380.0, length(vSeen)), wild = skin(${N.grass}.0, vAt).g;
                    c = vColor * skin(${N.gravel}.0, vOn.yx) * (1.0 - 0.24 * near * (1.0 - smoothstep(0.16, 0.36, abs(side - 0.78))));
                    c = mix(c, vec3(0.55, 0.70, 0.30) * wild, near * (1.0 - smoothstep(0.18, 0.42, side + 0.3 * (1.0 - wild))));
                }
                // the rows of stones lie across the street
                else c = vColor * skin(surface, vOn.z > 0.5 ? vOn.yx : vAt, normalize(sunAt.xy) * 0.113, surface == ${N.border}.0 ? 0.0 : 1.0 - smoothstep(110.0, 170.0, length(vSeen)));
                // far away the brush strokes grow calm, or a wide meadow looks woven
                c = mix(c, vColor, 0.6 * smoothstep(170.0, 480.0, length(vSeen)));
                if (surface == ${N.grass}.0 || surface == ${N.wood}.0 || (surface == ${N.gravel}.0 && vOn.z < 0.5)) c = slopes(c, vAt, hill.y, vDown, surface == ${N.gravel}.0 ? vColor : vec3(0.72, 0.60, 0.43));
                if (surface != ${N.water}.0) c = inSeason(c);
                if (weather.w > 0.01 && surface != ${N.water}.0) c = snowed(c, skin(${N.grass}.0, vAt * 0.7).g, surface == ${N.border}.0 ? 0.2 : surface == ${N.paving}.0 || surface == ${N.gravel}.0 || surface == ${N.earth}.0 ? 0.5 : 0.05);
                // where the built land ends it looks like the country behind it
                { float gone = far(); if (gone > 0.0) c = mix(c, country(vAt, vAt, hand(vAt), vec3(0.5), 0.0), gone); }
                // the foreground lies deeper and cooler, as in a painting
                c *= mix(vec3(0.70, 0.79, 0.80), vec3(1.0), smoothstep(15.0, 95.0, length(vSeen)));
                // the ice of the hollow world is white all year: it keeps that in warm light, as lying snow does (daylight.js)
                float snow = surface == ${N.plain}.0 ? max(weather.w, smoothstep(0.72, 0.84, vColor.b)) : weather.w;
                c.b *= 1.0 + (snow - weather.w) * ${ut} * max(0.0, light.r / light.b - 1.0);
                c = hazed(c * clouds(vAt, snow) * sunlit(surface == ${N.water}.0 ? 0.3 * hill.x : hill.x));
                // the ring: how far the child reaches
                float off = length(vAt - reach.xy) - reach.z, soft = fwidth(off);
                float ring = max(0.13 * step(off, 0.0), 0.85 * (1.0 - smoothstep(0.9, 0.9 + soft, abs(off))));
                gl_FragColor = vec4(mix(c, vec3(${gc.map(e=>e.toFixed(2)).join(`, `)}), ring * (1.0 - far())), there);
            }`,...t?{...ac,...nl}:{...nc,...ic},depthWrite:!1})}var ol={metres:8,share:.06,rim:7},sl=ol.metres+ol.share*en.farthest*1.5,cl=`uniform vec3 child; uniform float opened;
    float whole() {
        if (opened <= 0.0) return 1.0;
        float way = length(child), along = dot(vSeen, child) / way;
        vec2 beside = (vSeen.xy - child.xy * along / way) * way / max(along, 1.0);
        float wide = opened * (${ol.metres.toFixed(1)} + ${ol.share.toFixed(2)} * way), brush = texture(skins, vec3(beside / 26.0, ${N.earth}.0)).g - 0.5;
        return max(${.28.toFixed(2)}, max(smoothstep(wide - ${ol.rim}.0, wide, length(beside) + 9.0 * brush), smoothstep(way - 6.0, way - 1.0, along)));
    }`,ll=2;function ul(e,t=!1){return new u({uniforms:{...fc(e),trims:{value:ec.map(e=>new m(...e))}},vertexShader:`attribute vec3 color; attribute float surface; attribute vec4 mark; attribute vec2 stand; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; varying vec4 vMark; ${L} ${z}
            void main() {
                float base = land(stand), foot = position.z < 0.01 ? min(land(position.xy) - base, 0.0) - ${ll}.0 : 0.0;
                vColor = color; vUv = uv + vec2(0.0, foot); vAt = position.xy; vSurface = surface; vMark = mark;
                vec3 place = vec3(position.xy, base + foot + position.z * grown() * stands(stand)); ${R}
                if (stands(stand) < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            }`,fragmentShader:`uniform vec3 trims[${ec.length}]; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; varying vec4 vMark; ${B} ${dc} ${V} ${il} ${t?cl:``}
            const float WINDOW = 3.0;
            // the thin line of a drawing along an edge that is so far away, metres, in a deep tone of the colour beside it
            vec3 drawnLine(vec3 c, float off) { float px = off / max(fwidth(off), 0.0001); return mix(c, c * vec3(0.36, 0.38, 0.46), 0.8 * (1.0 - smoothstep(0.9, 1.9, px)) * (1.0 - smoothstep(180.0, 420.0, length(vSeen)))); }
            // how far leaves, blossoms, shutters and doors hang before the wall they are painted on, and bricks before their mortar (side: 1; on a timbered house -1, there the dark things stand out by themselves)
            float jut(vec3 paint, float side) {
                float most = max(paint.r, max(paint.g, paint.b)), hue = most - min(paint.r, min(paint.g, paint.b)), green = paint.g - max(paint.r, paint.b);
                return max(0.42 * max(smoothstep(0.02, 0.045, green), smoothstep(0.24, 0.28, hue)), 0.13 * smoothstep(0.13, 0.18, hue) * step(0.0, side));
            }
            // in winter twigs of fir stick in the boxes under the windows, where red and yellow flowers were; while snow lies, some of it lies on them
            vec3 boxed(vec3 paint) {
                vec3 seen = paint * ${is.toFixed(2)};
                float red = smoothstep(0.34, 0.46, seen.r - seen.g), yellow = smoothstep(0.54, 0.64, seen.r - seen.b) * (1.0 - red);
                return mix(paint, mix(vec3(0.26, 0.36, 0.25), vec3(0.92, 0.95, 1.00), yellow * step(0.01, weather.w)) / ${is.toFixed(2)}, season.z * max(red, yellow));
            }
            // rows of hewn stones, wide and narrow ones: each of them sandy, ochre or a blue grey, with its joints and its lit upper edge
            vec3 hewn(vec2 at, vec2 size, float near) {
                vec2 one = at / size; float row = floor(one.y);
                one.x += 0.5 * mod(row, 2.0) + 0.28 * sin(one.x * 1.7 + row * 2.4);
                vec2 part = fract(one), soft = max(vec2(0.04), fwidth(at) / size);
                float own = fract(sin(dot(floor(one), vec2(78.2, 37.7))) * 437.5), joint = max(1.0 - smoothstep(0.03, 0.05 + soft.x, min(part.x, 1.0 - part.x)), 1.0 - smoothstep(0.06, 0.11 + soft.y, part.y)) * near;
                vec3 tone = own < 0.45 ? vec3(1.06, 1.00, 0.88) : own < 0.72 ? vec3(1.04, 0.95, 0.80) : vec3(0.90, 0.95, 1.02);
                return 1.1 * mix(vec3(1.02, 0.98, 0.90), tone, 0.35 + 0.65 * near) * (0.95 + 0.10 * fract(own * 7.0)) * (1.0 - 0.17 * joint + 0.10 * near * smoothstep(0.75, 0.9, part.y));
            }
            void main() {
                float there = ${t?`whole()`:`1.0`};
                float surface = floor(vSurface + 0.5);
                bool church = surface == ${N.church}.0;
                // what is small on a house is seen from near by only
                float near = 1.0 - smoothstep(150.0, 300.0, length(vSeen));
                if (surface != ${N.wall}.0 && !church && (surface < ${ns[0]}.0 || surface > ${ns[1]}.0)) {
                    vec3 paint = skin(surface, vUv, vec2(-0.03, 0.06), near), c = vColor * paint;
                    // a roof is darker towards the eaves, and its ridge catches the light
                    if (surface == ${N.tiles}.0 || surface == ${N.shingles}.0) { float up = vMark.w / 255.0; c *= 0.86 + 0.2 * smoothstep(0.0, 0.5, up) + 0.3 * near * smoothstep(0.94, 0.99, up); c = drawnLine(snowed(c, paint.g, 0.1), min(up, 1.0 - up)); }
                    else if (surface == ${N.paving}.0 || surface == ${N.lid}.0 || surface == ${N.terrace}.0) c = snowed(c, paint.g, surface == ${N.lid}.0 ? 0.05 : 0.3);
                    else if (surface == ${N.plain}.0) c = snowed(c, paint.g, distance(vMark, vec4(${tc.join(`.0, `)}.0)) < 0.5 ? 1.0 : 1.0 - 0.9 * upward()); // stalls, benches, boxes
                    gl_FragColor = vec4(hazed(c * clouds(vAt)), there); return;
                }
                // the painting has four floors; above them the upper three come again, for there is only one ground floor
                // a church has its foot below the ground again and again
                vec2 at = vUv; float wide = floor(vMark.z + 0.5); bool gable = wide > 254.0;
                if (gable && vMark.y > 2.0 - 0.5) { gl_FragColor = vec4(hazed(vColor * hewn(vUv, vec2(0.8, 0.42), near) * clouds(vAt)), there); return; }
                if (church) at.y = max(at.y, 0.15);
                else if (gable) {
                    // one window in the middle where there is room, beside it the strip between two windows to and fro
                    float off = abs(vUv.x); bool open = vMark.y > 0.5 && off < WINDOW * 0.5 && vUv.y < WINDOW;
                    at = vec2(open ? WINDOW * 0.5 + vUv.x : abs(mod(off - WINDOW * 0.5 + 0.42, 0.84) - 0.42), WINDOW + mod(vUv.y, WINDOW * 3.0));
                } else if (at.y >= 12.0) at.y = WINDOW + mod(at.y - WINDOW, WINDOW * 3.0);
                vec2 grain = vUv / 12.0;
                vec4 painted = textureGrad(skins, vec3(at / 12.0, surface), dFdx(grain), dFdy(grain));
                painted.rgb = boxed(painted.rgb);
                // in the evening somebody is at home behind every other window
                float home = church ? 1.0 : fract(sin(dot(floor(vUv / 3.0), vec2(12.99, 78.23))) * 4375.5);
                float lamp = painted.a * lamps * step(0.45, home) * (1.0 - far());
                // pure green is the colour of the shutters and doors of this house
                float key = church ? 0.0 : max(0.0, painted.g - max(painted.r, painted.b)), light = dot(vColor, vec3(0.333));
                vec3 c = vColor * vec3(painted.r, painted.g - key, painted.b) * ${is.toFixed(2)} + trims[int(vMark.x + 0.5)] * key * 1.35 * (0.3 + 0.75 * light);
                // what is painted light stands out, only of timbered houses it is the dark beams, and in front of every wall its plants, shutters and doors (jut()): their side towards the sun catches the light, joints and corners lie deeper and are dark. Glass is flat.
                if (near * worked > 0.0) {
                    vec2 px = dFdx(grain), py = dFdy(grain), toSun = vec2(-0.045, 0.07) / 12.0;
                    const vec3 grey = vec3(0.45, 0.45, 0.10);
                    vec3 beside = textureGrad(skins, vec3(at / 12.0 + toSun, surface), px, py).rgb;
                    float side = surface == ${N.timber}.0 ? -1.0 : 1.0, here = side * dot(painted.rgb, grey), out_ = jut(painted.rgb, side), about = side * dot(textureLod(skins, vec3(at / 12.0, surface), 4.0 - halves()).rgb, grey);
                    float catches = clamp(1.7 * (here + out_ - side * dot(beside, grey) - jut(beside, side)), -0.26, 0.30), deep = max(clamp(2.2 * (here - about), -1.0, 1.0), min(0.0, 3.0 * out_ - 1.0));
                    c *= 1.0 + near * (1.0 - painted.a) * catches;
                    c *= mix(vec3(1.0), deep < 0.0 ? vec3(0.84, 0.82, 0.88) : vec3(1.07, 1.05, 1.00), near * (1.0 - painted.a) * abs(deep));
                }
                if (!gable) {
                    float high = mod(floor(vMark.w + 0.5), 64.0) * WINDOW, down = high - vUv.y, corner = min(vMark.y, wide - vMark.y) * WINDOW;
                    if (near > 0.0 && wide > 0.5 && !church) {
                        if (vMark.w > 63.5) {
                            // large stones at the corners, a long one and a short one in turn
                            float row = floor(vUv.y / 0.6), part = fract(vUv.y / 0.6), broad = 0.30 + 0.20 * mod(row, 2.0), soft = max(0.02, fwidth(corner));
                            float stone = (1.0 - smoothstep(broad - soft, broad + soft, corner)) * near;
                            vec3 grey = vec3(0.90, 0.85, 0.75) * (0.92 + 0.16 * fract(sin(row * 12.9) * 437.5)) * light * 1.12;
                            c = mix(c, grey * (1.0 + 0.14 * smoothstep(0.80, 0.90, part) - 0.32 * (1.0 - smoothstep(0.04, 0.12, part))), stone * 0.92);
                        } else c *= 1.0 + 0.16 * near * (1.0 - smoothstep(0.05, 0.16, corner));
                    }
                    // the house stands on a plinth of stones, a step before its door; on a slope more rows of them are seen
                    float plinth = 0.0;
                    if (!church && vUv.y < 0.6) {
                        plinth = 1.0 - smoothstep(0.44, 0.44 + max(0.0132, fwidth(vUv.y)), vUv.y);
                        c = mix(c, vec3(0.80, 0.76, 0.68) * (0.62 + 0.45 * light) * hewn(vUv, vec2(0.95, 0.44), near), plinth);
                    }
                    // age: rain has drawn streaks down from the eaves and up from the foot, and the corners are worn light
                    if (near * worked > 0.0 && !church) {
                        float streak = texture(skins, vec3(vUv.x * 0.083, vUv.y * 0.012 + 0.37 * floor(vMark.x + 0.5), ${N.earth}.0)).g, wet = exp(-0.45 * max(0.0, down)) + 0.8 * exp(-0.9 * max(0.0, vUv.y));
                        c *= 1.0 - near * wet * 0.42 * smoothstep(0.46, 0.60, streak) * (1.0 - plinth);
                        c = mix(c, c * 1.22 + 0.03, near * (1.0 - smoothstep(0.04, 0.10 + 0.5 * max(0.0, streak - 0.45), corner)) * step(0.5, wide) * 0.7);
                    }
                    // the shade of the eaves, and what splashes up from the ground
                    c *= 1.0 - 0.36 * exp(-1.9 * max(0.0, down));
                    c = mix(c, c * vec3(0.72, 0.74, 0.60), 0.55 * exp(-2.2 * max(0.0, vUv.y)) * near * (1.0 - 0.6 * plinth));
                }
                if (!gable && wide > 0.5) c = drawnLine(c, min(min(vMark.y, wide - vMark.y) * WINDOW, mod(floor(vMark.w + 0.5), 64.0) * WINDOW - vUv.y));
                gl_FragColor = vec4(mix(hazed(c * clouds(vAt)), vec3(1.0, 0.84, 0.50), lamp), there);
            }`,side:0,...t?nc:{}})}var dl={stencilWrite:!0,stencilFunc:514,stencilRef:0,stencilFuncMask:127,stencilWriteMask:127,stencilZPass:_};function fl(e,t,n,r){return new u({uniforms:{...fc(t),picture:{value:e},cells:{value:new f(...n)},metres:{value:new f(...r)}},vertexShader:`attribute vec4 spot; attribute vec3 lie; uniform vec2 cells, metres, right; varying vec2 vUv, vAt; ${L} ${z}
            void main() {
                vec2 way = vec2(cos(lie.x), sin(lie.x)); float reads = dot(way, right) < 0.0 ? -1.0 : 1.0; way *= reads;
                float s = position.x * metres.x * lie.z, bend = lie.y * reads;
                vec2 up = vec2(-way.y, way.x), at = spot.xy + way * s + up * bend * s * s * 0.5 + normalize(up - way * bend * s) * (position.y - 0.5) * metres.y * lie.z;
                vUv = vec2((spot.z + 0.5 + position.x) / cells.x, 1.0 - (spot.w + 1.0 - position.y) / cells.y);
                vAt = at;
                vec3 place = vec3(at, land(at)); ${R}
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.997, 1.0);
            }`,fragmentShader:`uniform sampler2D picture; varying vec2 vUv, vAt; ${B} ${dc} ${V}
            void main() {
                vec4 c = texture2D(picture, vUv);
                if (c.a < 0.02) discard;
                // the joints of the stones and the strokes of the brush show in the paint; from afar it is whole, or nobody could read it
                float near = 1.0 - smoothstep(140.0, 320.0, length(vSeen)), stones = dot(texture(skins, vec3(vAt / repeat[${N.paving}], ${N.paving}.0)).rgb, vec3(0.333)), brush = hand(vAt * 1.7).g;
                float worn = near * (0.75 * smoothstep(0.42, 0.24, stones) + 0.40 * smoothstep(0.52, 0.78, brush)), paint = c.r * (0.90 - 0.8 * worn), rim = (c.a - c.r) * 0.85;
                vec3 umber = vec3(0.30, 0.19, 0.13) * (0.80 + 0.5 * stones), lime = vec3(0.97, 0.91, 0.76);
                float a = paint + rim * (1.0 - paint);
                gl_FragColor = vec4(hazed(mix(lime, umber, paint / max(a, 0.01)) * clouds(vAt)), a * (1.0 - far()));
            }`,side:2,transparent:!0,depthWrite:!1})}function pl(){return new u({uniforms:I,vertexShader:`attribute vec4 blob; attribute float deck; uniform vec2 right, falls; varying vec3 vBlob; ${L} ${z}
            void main() {
                vBlob = vec3(position.xy * 2.0, blob.w);
                vec2 at = blob.xy + falls * 0.12 * blob.z + (right * position.x + vec2(-right.y, right.x) * position.y * 0.42) * blob.z; vec3 place = vec3(at, land(at) + deck); ${R}
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.995, 1.0);
            }`,fragmentShader:`varying vec3 vBlob; ${B}
            void main() { float a = 0.42 * vBlob.z * (1.0 - smoothstep(0.25, 1.0, length(vBlob.xy))) * (1.0 - far()); if (a < 0.01) discard; gl_FragColor = vec4(0.10, 0.14, 0.18, a); }`,transparent:!0,depthWrite:!1})}function ml(e){return new u({uniforms:{...I,...e,foot:{value:0},deck:{value:0},there:{value:0}},vertexShader:`#include <common>
            #include <skinning_pars_vertex>
            attribute float rough; attribute vec4 tone; varying vec2 vUv, vCut;
            uniform float foot, deck; uniform vec2 falls; ${L} ${z}
            void main() {
                vUv = uv; vCut = vec2(rough, tone.a);
                vec3 transformed = position;
                #include <skinbase_vertex>
                #include <skinning_vertex>
                vec3 body = (modelMatrix * vec4(transformed, 1.0)).xyz;
                vec2 at = body.xy + falls * max(0.0, body.z - foot);
                vec3 place = vec3(at, land(at) + deck); ${R} gl_Position = projectionMatrix * vec4(seen.xyz * 0.996, 1.0);
            }`,fragmentShader:`uniform float lamps, there; uniform sampler2D map, growths; varying vec2 vUv, vCut; ${B} ${ne}
            void main() { if (cutAway(vUv, vCut.x, vCut.y)) discard; float a = 0.40 * there * (0.35 + 0.65 * weather.x) * (1.0 - 0.6 * lamps) * (1.0 - far()); if (a < 0.01) discard; gl_FragColor = vec4(0.05, 0.18, 0.24, a); }`,transparent:!0,depthWrite:!1,side:2,...dl})}function hl(e){return new u({uniforms:fc(e),vertexShader:`attribute vec3 color; attribute vec2 stand; varying vec3 vColor; varying vec2 vUv, vAt; ${L} ${z}
            void main() { vColor = color; vUv = uv; vAt = position.xy; vec3 place = vec3(position.xy, land(stand) + position.z * grown() * stands(stand)); ${R} }`,fragmentShader:`varying vec3 vColor; varying vec2 vUv, vAt; ${B} ${dc} ${V} ${il} ${cl}
            void main() {
                vec2 fine = fwidth(vUv) * 512.0;
                vec4 strip = textureLod(skins, vec3(vUv, ${N.edging}.0), max(0.0, min(log2(max(fine.x, fine.y)), 3.0) - halves()));
                float there = clamp((strip.a - 0.5) / max(fwidth(strip.a), 0.05) + 0.5, 0.0, 1.0) * (1.0 - smoothstep(${rn[0]}.0, ${rn[1]}.0, length(vSeen))) * smoothstep(16.0, 34.0, length(vSeen)) * whole();
                float up = upward();
                if (there < 0.05) discard;
                // the grass at the foot of the walls dries like all high grass; snow lies on what faces up, not on pipes and boards
                vec3 c = vColor * strip.rgb * 2.0;
                if (floor((1.0 - vUv.y) * 8.0) == ${ti.grass.row}.0) c = dried(c);
                gl_FragColor = vec4(hazed(snowed(c, strip.g * 2.0, 1.0 - 0.85 * up) * clouds(vAt)), there);
            }`,side:2,...nc,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4})}var gl=4;function _l(e,t=!1){return new u({defines:t?{GLOWS:gl}:{},uniforms:{...I,...t&&{glows:{value:Array.from({length:gl},()=>new m)}},picture:{value:e},film:{value:new f(0,1)},foot:{value:0},bounce:{value:new f(1,0)},side:{value:1},seen:{value:1},own:{value:new f(1,1)},lies:{value:new m}},vertexShader:`uniform vec2 right, film, bounce; uniform vec3 lies; uniform float foot, side; varying vec2 vUv; ${L} ${rr}
            void main() {
                // bounce: how high it is stretched, and how far it hops off the ground (share of its height); side: 1 looks to the right, -1 to the left
                // lies: x, y where its head points when it is laid flat on the ground, z so high above it; 0: it stands
                float wide = position.x * side / sqrt(bounce.x);
                vec3 off = lies.z > 0.0 ? vec3((vec2(lies.y, -lies.x) * wide + lies.xy * (position.y - 0.5)) * 1.3, lies.z + bounce.y) : vec3(right * wide, 0.0) + uprightAt(modelMatrix[3].xyz) * ((position.y - foot) * bounce.x + bounce.y);
                vec3 place = (modelMatrix * vec4(off, 1.0)).xyz;
                vUv = vec2((film.x + 0.5 + position.x) / film.y, position.y);
                ${R}
            }`,fragmentShader:`uniform sampler2D picture; uniform float seen; uniform vec2 own; varying vec2 vUv; ${B}
            #ifdef GLOWS
                uniform vec3 glows[GLOWS]; uniform float lamps;
            #endif
            void main() {
                vec4 c = texture2D(picture, vUv);
                float a = c.a * seen;
                if (a < 0.02) discard;
                vec3 lit = c.rgb / max(c.a, 0.01);
                #ifdef GLOWS
                    float glow = 0.0;
                    for (int i = 0; i < GLOWS; i++) { float near = 1.0 - min(1.0, distance(vUv, glows[i].xy) / max(glows[i].z, 0.001)); glow += near * near; }
                    gl_FragColor = vec4(airy(mix(lit * light, vec3(1.0, 0.78, 0.42) * (0.55 + 0.6 * lit), min(glow, 1.0) * lamps), length(vSeen)), a);
                #else
                    lit = mix(vec3(dot(lit, vec3(0.3, 0.59, 0.11))), lit, own.x) * own.y;
                    // a dragon stays clear to see, also at night
                    gl_FragColor = vec4(airy(lit * mix(vec3(1.0), light, 0.4), 0.6 * length(vSeen) * (1.0 - weather.z)), a);
                #endif
            }`,side:2,transparent:!0,depthWrite:!1})}var eu=900,tu=5;function nu(e){return new u({uniforms:{...I,skins:{value:e},heaped:{value:0}},vertexShader:`varying vec3 vTo; void main() { vTo = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); `+oc+` }`,fragmentShader:`precision highp sampler2DArray; uniform sampler2DArray skins; uniform vec3 haze, blue, light, glow, sunAt; uniform vec4 weather; uniform vec4 vault; uniform float time, lamps, heaped; varying vec3 vTo;
            void main() {
                vec3 to = normalize(vTo); float up = max(to.z, 0.0);
                // a glow lies low over the land, most of it on the side of the sun; above it the air grows deep
                float sunny = 0.5 + 0.5 * dot(normalize(to.xy + 0.0001), normalize(sunAt.xy)), low = 1.0 - smoothstep(0.0, 0.16 + 0.20 * sunny * sunny, up);
                vec3 c = mix(mix(haze, blue, smoothstep(0.0, 0.52, up)), glow, low * (0.35 + 0.65 * sunny * sunny * sunny) * weather.x);
                vec2 at = to.xy / (up + 0.18);
                float cloud = texture(skins, vec3(at * 0.34 + time * 0.0006, ${N.sky}.0)).r;
                c = mix(c, light, min(1.0, cloud * (mix(0.7, 0.16, heaped) + 1.2 * weather.y)) * (1.0 - weather.z) * smoothstep(0.02, 0.2, up) * mix(0.85, 0.25, lamps));
                // over the hollow world: a vault of rock in the haze, laid in with the brush, with openings all around where light falls in
                if (vault.w > 0.5) {
                    vec2 on = to.xy / (up + 0.34); vec3 wide = texture(skins, vec3(on * 0.31 + 0.2, ${N.swabs}.0)).rgb, fine = texture(skins, vec3(on * 1.07, ${N.swabs}.0)).rgb;
                    float around = atan(to.x, to.y) * ${(tu/(2*Math.PI)).toFixed(4)} + 0.5, one = floor(around), own = fract(sin(one * 41.3 + 2.0) * 43.75);
                    vec2 off = vec2((fract(around) - 0.35 - 0.3 * own) * ${(2*Math.PI/tu).toFixed(4)}, (up - 0.21 - 0.09 * own) * 1.8); float far = length(off) + 0.16 * (wide.r - 0.5) + 0.07 * (fine.r - 0.5);
                    vec3 stone = blue * mix(0.88, 1.15, smoothstep(0.36, 0.64, 0.75 * wide.r + 0.25 * fine.r)); stone = mix(stone, stone * vec3(0.84, 1.05, 0.80), 0.5 * smoothstep(0.44, 0.60, wide.b));
                    stone += glow * (0.46 * exp(-far * far * 9.0) + 0.12 * smoothstep(0.52, 0.62, fine.r) * exp(-far * far * 5.0));
                    c = mix(c, stone, 0.88 * smoothstep(0.03, 0.50, up));
                    c = mix(c, mix(light, glow, smoothstep(0.0, 0.16, far)) * mix(1.03, 0.85, lamps), 1.0 - smoothstep(0.07, 0.21, far));
                }
                // stars come out with the lamps, many fine ones and a few larger, as over the hill of the start screen, none behind closed clouds; none is finer than a point of the screen
                vec2 field = vec2(atan(to.y, to.x), asin(up)) * 44.0, one = floor(field);
                vec3 own = fract(sin(vec3(dot(one, vec2(41.3, 289.1)), dot(one, vec2(12.9, 78.2)), dot(one, vec2(269.5, 183.3)))) * 4375.5);
                float large = own.z * own.z * own.z, size = max(mix(0.02, 0.075, large), 0.8 * fwidth(field.y));
                float star = step(0.84, own.x) * mix(0.45, 1.0, large) * (1.0 - smoothstep(0.5 * size, 1.5 * size, length((fract(field) - 0.2 - 0.6 * own.yz) * vec2(sqrt(1.0 - up * up), 1.0))));
                c += vec3(1.0, 0.95, 0.8) * star * max(smoothstep(0.7, 1.0, lamps), 0.45 * vault.w) * smoothstep(0.05, 0.25, up) * (1.0 - smoothstep(0.4, 0.9, max(weather.y, weather.z)));
                gl_FragColor = vec4(c, 1.0);
            }`,side:1,...ac})}var ru=new f(.36,.385),iu={above:.06,sways:.012},au=new f(.57,.57),ou=`uniform sampler2D picture; uniform vec2 halfOf, sees;
    const vec3 COLD = vec3(0.70, 0.97, 0.90), WARM = vec3(1.0, 0.90, 0.62), GLOW = vec3(0.80, 1.0, 0.93), DEEP = vec3(0.05, 0.20, 0.25);
    // at: 1 is its rim -> its colour, already weighed with how much of it there is
    vec4 portal(vec2 at) {
        float far = length(at), turn = atan(at.y, at.x);
        if (far > 1.37) return vec4(0.0);
        float rim = 1.0 + 0.030 * sin(turn * 3.0 + time * 0.5) + 0.022 * sin(turn * 5.0 + 1.0 - time * 0.8) + 0.012 * sin(turn * 9.0 + 2.0 + time * 1.3);
        // the world behind: nearer to the rim it is drawn along with the threads
        float drag = far * far * 0.10 * sin(time * 0.5) + 0.02 * sin(far * 9.0 - time * 1.1);
        vec2 way = mat2(cos(drag), sin(drag), -sin(drag), cos(drag)) * at * ${.8.toFixed(2)} * (1.0 + 0.012 * sin(time * 0.7 - far * 6.0));
        vec3 seen = texture2D(picture, 0.5 + way * sees).rgb;
        seen = mix(seen, DEEP, smoothstep(0.7, 1.05, far) * 0.5);
        float cover = smoothstep(0.0, -0.05, far - rim), band = smoothstep(0.13, 0.02, abs(far - rim)) * 0.62;
        for (int i = 0; i < 5; i++) {
            float n = float(i), in_ = fract(time * (0.10 + 0.015 * n) + n * 0.37), round_ = n * 2.4 + time * 0.35 + in_ * 2.2;
            vec2 apart = at - vec2(cos(round_), sin(round_)) * (1.15 - in_);
            seen += vec3(0.95, 1.0, 0.82) * smoothstep(0.06, 0.0, length(apart)) * sin(in_ * 3.1416);
        }
        vec3 made = seen * cover;
        made = made * (1.0 - band) + DEEP * band;
        cover = cover * (1.0 - band) + band;
        for (int i = 0; i < 4; i++) {
            float n = float(i), side = mod(n, 2.0) * 2.0 - 1.0;
            float line = rim + (n - 1.5) * 0.045 + 0.045 * sin(turn * (2.0 + n) + n * 1.7 + side * time * (0.55 + 0.12 * n));
            float thick = 0.012 + 0.020 * (0.5 + 0.5 * sin(turn * 2.0 + n * 2.1 - time * 0.9));
            float bright = sin(turn + n * 1.3 - side * time * 0.6), thread = smoothstep(1.0, 0.25, abs(far - line) / thick) * (0.4 + 0.6 * bright * bright);
            vec3 colour = mix(COLD, WARM, 0.5 + 0.5 * sin(turn + n * 1.9 + time * 0.3));
            made = made * (1.0 - thread) + colour * thread;
            cover = cover * (1.0 - thread) + thread;
        }
        float halo = smoothstep(1.36, 1.0, far) * (0.22 + 0.04 * sin(time * 1.1)) * (1.0 - cover);
        return vec4(made + GLOW * halo, cover + halo);
    }`,su=(e,t)=>new u({uniforms:{time:I.time,picture:{value:e},halfOf:{value:ru},sees:{value:ru}},vertexShader:t,fragmentShader:`uniform float time; varying vec2 vUv; ${ou} void main() { gl_FragColor = portal((vUv - 0.5) / halfOf); }`,transparent:!0,premultipliedAlpha:!0,depthTest:!1,depthWrite:!1}),cu={size:.36,foot:.05,motes:7},lu=null;function uu(){if(lu)return lu;let e=Object.assign(document.createElement(`canvas`),{width:128,height:128}),t=e.getContext(`2d`),n=it[`ember-crystal`]();return t.drawImage(n,15,0,98,128),lu=new S(e),lu.premultiplyAlpha=!0,at(se(`things/material-crystal`)).then(e=>{t.clearRect(0,0,128,128),t.drawImage(e,0,0,128,128),lu.needsUpdate=!0}).catch(()=>{}),lu}var du=e=>new u({uniforms:{...I,picture:{value:e},crystal:{value:uu()},halfOf:{value:ru},sees:{value:au},open:{value:0},awake:{value:1},seen:{value:1},turn:{value:0}},vertexShader:`uniform vec2 right; uniform float time, turn, open; varying vec2 vUv; ${L} ${rr}
        void main() {
            vec3 place = (modelMatrix * vec4(vec3(right * position.x, 0.0) + uprightAt(modelMatrix[3].xyz) * (position.y - ${iu.above} + ${iu.sways} * open * sin(time * 0.9 + turn)), 1.0)).xyz;
            vUv = vec2(position.x + 0.5, position.y);
            ${R}
        }`,fragmentShader:`uniform float time, open, seen, awake, turn; uniform sampler2D crystal; varying vec2 vUv; ${B} ${ou}
        // the crystal stands on the ground, whatever the hole does; light goes slowly up and down in it
        vec4 shut(vec2 at) {
            vec2 on = vec2(at.x / ${cu.size} + 0.5, at.y / ${cu.size} + ${cu.foot});
            vec4 c = on.x > 0.0 && on.x < 1.0 && on.y > 0.0 && on.y < 1.0 ? texture2D(crystal, on) : vec4(0.0);
            float beat = 0.5 + 0.5 * sin(time * 0.9 + turn), heart = smoothstep(0.42, 0.0, distance(on, vec2(0.47, 0.5))) * awake;
            vec3 paint = c.rgb / max(c.a, 0.01) * vec3(0.80, 0.97, 0.93) * mix(vec3(1.0), light, 0.75);
            vec4 made = vec4(airy(paint + GLOW * heart * (0.10 + 0.16 * beat), length(vSeen)) * c.a, c.a);
            for (int i = 0; i < ${cu.motes}; i++) {
                float n = float(i), up = fract(time * (0.055 + 0.012 * mod(n, 3.0)) + n * 0.37 + turn), away = distance(at, vec2((0.06 + 0.10 * up) * sin(n * 2.4 + time * 0.45), 0.10 + 0.52 * up));
                float mote = smoothstep(0.021, 0.004, away) * sin(up * 3.1416) * awake;
                made += vec4(mix(COLD, WARM, 0.5 + 0.5 * sin(n * 1.9)) * mote, 0.6 * mote);
            }
            return made;
        }
        void main() {
            float shuts = 1.0 - smoothstep(0.2, 0.75, open);
            vec4 c = open > 0.02 ? portal((vUv - 0.5) / halfOf / open) : vec4(0.0);
            c = vec4(airy(c.rgb / max(c.a, 0.01), 0.35 * length(vSeen) * (1.0 - weather.z)) * c.a, c.a);
            if (shuts > 0.0) { vec4 low = shut(vec2(vUv.x - 0.5, vUv.y - ${iu.above})) * shuts; c = low + c * (1.0 - min(low.a, 1.0)); }
            if (c.a < 0.004) discard;
            gl_FragColor = c * seen;
        }`,side:2,transparent:!0,premultipliedAlpha:!0,depthWrite:!1}),fu=`uniform float time; varying vec2 vUv;
    void main() {
        float far = length((vUv - 0.5) * 2.0), light = smoothstep(1.0, 0.0, far) * (0.34 + 0.05 * sin(time * 1.1));
        gl_FragColor = vec4(vec3(0.80, 1.0, 0.93) * light, light * 0.45);
    }`,pu=e=>new u({uniforms:{time:I.time},vertexShader:e,fragmentShader:fu,transparent:!0,premultipliedAlpha:!0,depthTest:!1,depthWrite:!1}),mu={share:.11,more:.9,most:4.6},hu=24,gu=.1,_u=e=>e.reduce((t,n,r)=>r?t+Math.hypot(n[0]-e[r-1][0],n[1]-e[r-1][1]):0,0);function ed({line:e,width:t,cut:n=[!1,!1]}){let r=ts(e,t),i=_u(r),a=n[0]||n[1],o=a?mu.most:Math.min(mu.most,i*mu.share+mu.more),s=a?Math.min(i,hu):i/2,c=e=>1-Math.max(0,1-e/s)**2.4,l=e=>gu+o*Math.min(n[0]?1:c(e*i),n[1]?1:c((1-e)*i)),u=t/2,d=r.map(([e])=>e),f=r.map(([,e])=>e);return{middle:r,long:i,half:u,box:[Math.min(...d)-u,Math.min(...f)-u,Math.max(...d)+u,Math.max(...f)+u],high:l}}function td(e,t,n){for(let{middle:r,long:i,half:a,box:o,high:s}of e)if(!(t<o[0]||n<o[1]||t>o[2]||n>o[3]))for(let e=1,o=0;e<r.length;e++){let[c,l]=r[e-1],u=r[e][0]-c,d=r[e][1]-l,f=Math.hypot(u,d),p=f&&((t-c)*u+(n-l)*d)/f;if(p>=0&&p<=f&&Math.abs((t-c)*d-(n-l)*u)<=a*f)return s((o+p)/i);o+=f}return 0}var nd=(e,t,n)=>Object.fromEntries(Array.from({length:t},(t,r)=>[r?`${e}-${r+1}`:e,n+r])),rd=[0,2],H={oak:0,linden:1,fir:2,blossom:3,spruce:4,poplar:5,apple:6,grass:7,flowers:8,tall:9,clover:10,poppies:11,bells:12,fern:13,reeds:14,bush:15,shrub:16,roses:17,berries:18,signpost:19,boughs:20,tip:21,...nd(`leaves`,5,22),...nd(`sprigs`,2,27),needles:29,...nd(`fruit`,2,30),...nd(`petals`,2,32),trunk:34,skirt:35,palm:36,fanPalm:37,windPine:38,willow:39,emberThorn:40,cactus:41,pricklyPear:42,greatMushroom:43,mushrooms:44,iceCrystals:45,basalt:46,crag:47,standingStone:48},id=(e,t,n)=>Object.fromEntries(Array.from({length:t},(t,r)=>[r?`${e}-${r+1}`:e,`${n}-${r+1}`])),ad=(e,...t)=>Object.fromEntries(rd.map((n,r)=>[r?`${e}-${r+1}`:e,[`tree-card-${n+1}`,...t]])),od={oak:`tree-afar-oak`,linden:`tree-afar-linden`,fir:`tree-afar-fir`,blossom:`tree-afar-blossom`,spruce:`tree-afar-spruce`,poplar:`tree-afar-poplar`,apple:`tree-afar-apple`,grass:`grass`,flowers:`flowers`,tall:`grass-tall`,clover:`clover`,poppies:`flowers-poppy`,bells:`flowers-blue`,fern:`fern`,reeds:`reeds`,bush:`tree-afar-bush`,shrub:`tree-afar-shrub`,roses:`tree-afar-roses`,berries:`tree-afar-berries`,signpost:`signpost`,boughs:`tree-boughs-1`,tip:`tree-boughs-3`,...id(`leaves`,5,`tree-card`),...id(`sprigs`,2,`tree-leaves`),needles:`tree-needles`,...ad(`fruit`),...ad(`petals`,`tree-petals`),trunk:`tree-trunk`,skirt:`tree-boughs-2`,palm:`valley-palm`,fanPalm:`valley-fan-palm`,windPine:`valley-pine`,willow:`valley-willow`,emberThorn:`valley-thorn`,cactus:`valley-cactus`,pricklyPear:`valley-pear`,greatMushroom:`valley-mushroom`,mushrooms:`valley-mushrooms`,iceCrystals:`valley-ice`,basalt:`valley-basalt`,crag:`valley-crag`,standingStone:`valley-stone`},sd={side:6,foot:4},U=[{cards:4,low:.1,high:.43,foot:.2,head:.09,wide:.47,cell:H.boughs,cut:[1,.72]},{cards:4,low:.235,high:.54,foot:.17,head:.07,wide:.4,cell:H.skirt,cut:[1,.72]},{cards:4,low:.375,high:.665,foot:.14,head:.05,wide:.33,cell:H.boughs,cut:[1,.72]},{cards:4,low:.505,high:.775,foot:.11,head:.03,wide:.265,cell:H.skirt,cut:[1,.72]},{cards:2,low:.62,high:1,foot:.08,head:0,wide:.22,cell:H.tip,cut:[.63,1]}],cd=U.reduce((e,{cards:t})=>e+t,0);function ld({cut:[e,t]}){let n=(256-sd.side*2)/256;return[.5-e*n/2,sd.foot/256,e*n,t*n]}var ud=.45,dd={wide:.28,conifer:.62,poplar:.7,out:.045},fd=[{at:[0,.07,.28,.62],half:[.139,.06,.028,.012]},{at:[0,.043,.174,.7],half:[.086,.037,.017,.01]}],W={count:3,low:.17,climb:.035,foot:.027,elbow:.018,tip:.007,uneven:.65,out:.1},G={low:.22,top:.61,steep:.62,beyond:1.05,wide:.92,held:1.9,fine:1.35,back:.02,end:.006,wood:[.47,.37,.3],behind:.55,veil:{size:.47,high:.66,much:.3,dark:.92}},pd={least:.07,most:.17,conifer:.25,back:.6},md={dim:[.72,.73,.84],lit:[1.38,1.3,1.16]},hd={round:[[200,.17,.03,.203,1],[344,.17,.04,.193,2],[128,.17,0,.203,0],[272,.18,.01,.193,0],[56,.18,.02,.193,1],[20,.27,-.07,.15,3],[0,0,.12,.225,0],[110,.28,-.07,.15,4],[200,.29,-.08,.139,3],[290,.28,-.07,.15,4],[240,.13,.17,.107,3],[0,0,-.02,.225,2]],spread:[[140,.21,.13,.182,1],[255,.22,.15,.171,0],[335,.26,.04,.193,4],[78,.27,.01,.193,3],[195,.27,-.02,.193,1],[292,.28,-.09,.161,4],[20,.05,.18,.203,0],[32,.29,-.12,.161,3],[132,.29,-.13,.161,3],[232,.25,-.16,.15,2],[300,.08,.03,.182,2],[0,0,-.04,.182,2]],tall:[[60,.12,.17,.171,1],[190,.13,.14,.182,0],[310,.13,.1,.182,2],[20,.18,0,.182,0],[135,.19,.01,.182,1],[250,.19,-.02,.182,2],[0,.02,.27,.15,2],[325,.16,-.12,.161,4],[85,.17,-.13,.161,3],[205,.18,-.13,.161,4],[95,.22,.09,.096,3],[0,0,0,.203,2]],twin:[[180,.22,-.06,.171,0],[40,.12,.05,.193,1],[300,.13,.06,.182,2],[100,.14,.08,.182,0],[215,.28,-.1,.139,3],[150,.28,-.08,.139,3],[10,.05,.18,.193,0],[345,.21,-.08,.161,4],[70,.19,-.1,.15,3],[275,.19,-.11,.15,4],[200,.1,.1,.128,3],[0,.04,-.01,.203,2]],column:[[30,.05,.2,.1,1],[210,.05,.14,.11,0],[120,.06,.06,.12,2],[300,.06,.01,.12,1],[60,.06,-.08,.12,0],[240,.06,-.13,.12,2],[0,0,.29,.09,2],[340,.06,-.2,.11,4],[160,.06,-.23,.1,4],[90,.07,.24,.05,3],[270,.08,-.03,.08,3],[0,0,-.04,.14,2]]},gd=Object.keys(hd),_d=Math.max(cd,12+2*W.count),ef=e=>[16,8,0].map(t=>(e>>t&255)/255),tf={oak:{middle:.61,forms:[`spread`,`round`],lit:0xbcc964,dim:2445898},linden:{middle:.57,forms:[`tall`,`twin`],lit:0xbfcb6e,dim:2579018},blossom:{middle:.62,forms:[`round`,`twin`],hung:`petals`,lit:0xc2d072,dim:2907978},apple:{middle:.62,forms:[`round`,`spread`],hung:`fruit`,lit:0xb5c45e,dim:2380862},poplar:{middle:.56,forms:[`column`,`column`],lit:0xbec45e,dim:2840642},fir:{lit:9939290,dim:2377278},spruce:{lit:8824183,dim:2378316}},nf=Array.from({length:7},(e,t)=>Object.entries(tf).find(([e])=>H[e]===t)[1]),rf=Math.PI/180,af={body:nf.map(({middle:e=0,forms:t=gd,hung:n})=>[e,gd.indexOf(t[0]),gd.indexOf(t[1]),n?H[n]:-1]),lit:nf.map(({lit:e})=>[...ef(e),1]),dim:nf.map(({dim:e})=>[...ef(e),1]),masses:Object.values(hd).flat().map(([e,t,n,r,i])=>[Math.cos(e*rf)*t,Math.sin(e*rf)*t,n,i+r])};function of(){let e=[],t=[],n=[];for(let r=-1;r<3+_d+6;r++){let i=t.length;e.push(-.5,0,0,.5,0,0,.5,1,0,-.5,1,0),t.push(r,r,r,r),n.push(i,i+1,i+2,i,i+2,i+3)}return{corners:Float32Array.from(e),parts:Float32Array.from(t),indices:n}}var sf=(e,t)=>e.map(e=>e*t),cf={maxHeight:14,minArea:30,large:700,pitch:38,maxCorners:90};H.linden,H.oak,H.apple,[tt.wall,`#f7ecd6`,`#eed3ae`,`#e9d9c6`].map(F),[`#e58f55`,`#d57f4d`,`#bf6a47`,`#a87150`,`#6d8090`].map(F),F(`#7da394`),[...[`#77808c`,`#77808c`,`#b5573c`].map(F)],[`#cdbd97`,`#c2b18c`,`#cdac84`,`#b9b6a2`].map(F),[`#5f809a`,`#c9683f`,`#5b8f82`,`#7d6d8f`,`#c98246`].map(F),F(`#cdbf9f`);var lf=2.5;function uf([e,t],[n,r],[i,a],[o,s]){let c=n-e,l=r-t,u=o-i,d=s-a,f=c*d-l*u;if(!f)return null;let p=((i-e)*d-(a-t)*u)/f,m=((i-e)*l-(a-t)*c)/f;return p>=0&&p<=1&&m>=0&&m<=1?p:null}function df(e,t,n,r){let i=Math.min(t[0],n[0]),a=Math.max(t[0],n[0]),o=Math.min(t[1],n[1]),s=Math.max(t[1],n[1]);return e.some(({kind:e,box:c,parts:l,props:u})=>{if(e!==`area`||c[2]<i||c[0]>a||c[3]<o||c[1]>s)return!1;let d=_t(Number(u.render_min_height)||0),f=_t(Number(u.render_height)||5)+lf;return l.some(e=>e.some(e=>e.some((i,a)=>{let o=uf(t,n,i,e[(a+1)%e.length]);if(o===null)return!1;let s=t[2]+(n[2]-t[2])*o-r(t[0]+(n[0]-t[0])*o,t[1]+(n[1]-t[1])*o);return s>=d&&s<=f})))})}function ff({min:e,max:t},n,r,i){let a=0,o=1;for(let[s,c]of[`x`,`y`].entries()){let l=e[c]-i-n[s],u=t[c]+i-n[s],d=r[s]-n[s];if(d)a=Math.max(a,Math.min(l/d,u/d)),o=Math.min(o,Math.max(l/d,u/d));else if(l>0||u<0)return!1}return a<=o}var pf=(e,t,n)=>Math.floor((Math.atan2(e,t)/(2*Math.PI)+1)*n)%n;function mf(e,t,{from:n,to:r,low:i,high:a,spare:o=0}){let s=Math.PI/t,c=(e*2+1)*s,l=[Math.sin(c),Math.cos(c)],u=[l[1],-l[0]],d=[];for(let[e,t]of[[Math.max(0,n*Math.cos(s)-o),n*Math.sin(s)+o],[r+o,(r+o)*Math.tan(s)+o]])for(let n of[-1,1])for(let r of[i,a])d.push([l[0]*e+u[0]*t*n,l[1]*e+u[1]*t*n,r]);return d}function hf(e,t,n,r,i){return t.every(({normal:t,constant:a})=>e.some(e=>t.x*(e[0]+n)+t.y*(e[1]+r)+t.z*(e[2]+i)+a>=0))}var gf=(e,t,n,r)=>e.every(e=>Math.hypot(e[0]-t,e[1]-n)<r),_f=[250,340,420,640,1e3,1700,4e3,1/0];function ep(e,{spare:t=0,share:n=0}={}){let r=Array.from({length:e},()=>_f.map(()=>null));return{add(t,n,i,a){let o=Math.hypot(t,n),s=_f.findIndex(e=>o<e),c=r[pf(t,n,e)],l=c[s]??={from:o,to:o,low:i,high:a};l.from=Math.min(l.from,o),l.to=Math.max(l.to,o),l.low=Math.min(l.low,i),l.high=Math.max(l.high,a)},done:()=>r.map((r,i)=>r.filter(Boolean).map(({from:r,to:a,low:o,high:s})=>mf(i,e,{from:r*(1-n),to:a*(1+n),low:o,high:s,spare:t})))}}function tp(e){let t=e.length;if(!e.includes(!0))return[0,0];let n=0,r=0;for(let i=0;i<t;i++){let a=0;for(;a<t&&!e[(i+a)%t];)a++;a>n&&(n=a,r=i+a)}return[r%t,t-n]}var np=([e,t],[n,r],i)=>r===0||(n-e+i)%i+r<=t||t>=i,rp=[1300,2700];[`#fbeccb`,`#f7ecd6`,`#f3d79c`,`#eec39c`,`#eab9ae`,`#efe2cf`,`#d9c39e`].map(F),F(`#77808c`);var ip=4,ap=2.5,op=50,sp=`uniform float up; uniform vec2 ends;
    float there(vec2 at, float lasting) {
        float away = distance(at, cameraPosition.xy), last = lasting > 1.0 ? 1.0e6 : mix(${rp[0]}.0, ${rp[1]}.0, lasting);
        return up * smoothstep(0.80 * ends.x, 0.92 * ends.x, away) * (1.0 - smoothstep(last - 260.0, last, away));
    }
    float larger(vec2 at) { return 1.0 + min(1.5, distance(at, cameraPosition.xy) / 6000.0); }`;function cp(){let e=[],t=[],n=[],r=(r,...i)=>{let a=e.length/3;for(let n of r)e.push(...n),t.push(...i);for(let e=2;e<r.length;e++)n.push(a,a+e-1,a+e)};for(let e of[1,-1]){let[t,n]=[e/2,-e/2];r([[t,n,0],[t,t,0],[t,t,1],[t,n,1]],e,0,0),r([[t,t,0],[n,t,0],[n,t,1],[t,t,1]],0,e,0),r([[t,n,1],[t,t,1],[0,t,2],[0,n,2]],e,0,1),r([[t,t,1],[n,t,1],[0,t,2]],0,e,.5)}return{points:e,faces:t,indices:n}}var lp=[[0,1.3],[.2,.9],[.55,1],[.88,.6]],K=7,up=[[0,.9],[.14,.86],[.5,.46],[.84,.27]],dp=1.3,fp=up.map(([e,t],n)=>`position.z < ${(lp[n][0]+.01).toFixed(2)} ? vec2(${e.toFixed(2)}, ${t.toFixed(2)})`).join(` : `),pp=3.5,mp=`step(0.30, fract(vOwn * 7.3))`;function hp(){let e=[],t=[];for(let[t,n]of lp)for(let r=0;r<K;r++){let i=r/K*2*Math.PI;e.push(Math.cos(i)*n,Math.sin(i)*n,t)}e.push(0,0,1);let n=lp.length*K;for(let e=0;e<K;e++){let r=(e+1)%K;for(let n=0;n+1<lp.length;n++){let[i,a]=[n*K,(n+1)*K];t.push(i+e,i+r,a+r,i+e,a+r,a+e)}t.push(n-K+e,n-K+r,n)}return{points:e,indices:t}}function gp({points:e,faces:t,indices:n},r){let i=new c;i.setAttribute(`position`,new w(Float32Array.from(e),3)),t&&i.setAttribute(`face`,new w(Float32Array.from(t),3)),i.setIndex(n);for(let[e,t]of Object.entries(r))i.setAttribute(e,t);return i}function _p(e){let t=[new Uint8Array(e.length/2),new Uint8Array(e.length/2)];for(let n=0;n<e.length;n++)t[n>>2&1][(n>>3<<2)+(n&3)]=e[n];return{roofs:new T(t[0],4,!0),walls:new T(t[1],4,!0)}}var em=({spots:e,sizes:t,looks:n},r,i)=>gp(cp(),{spot:new T(e.subarray(r*4,(r+i)*4),4),size:new T(t.subarray(r*4,(r+i)*4),4),..._p(n.subarray(r*8,(r+i)*8))}),tm=({spots:e,sizes:t},n,r)=>gp(hp(),{spot:new T(e.subarray(n*4,(n+r)*4),4),size:new T(t.subarray(n*2,(n+r)*2),2)});function nm(e,t,n){let r=ep(8,{spare:op});for(let{spots:i,sizes:a}of n){let n=a.length/(i.length/4);for(let o=0;o<i.length/4;o++){let s=n===4?a[o*4+2]+a[o*4+3]:a[o*2+1]*1.1*dp,c=i[o*4+2];r.add(i[o*4]-e,i[o*4+1]-t,c-ip*ap,c+s*ap)}}return r.done()}function rm(e,{skins:t,relief:n,order:r,up:i}){let a=[function(e,t){return new u({uniforms:{...fc(e),up:t},vertexShader:`attribute vec3 face; attribute vec4 spot, size, roofs, walls; uniform vec3 sunAt; varying vec3 vColor, vOn; varying vec2 vAt; ${sp} ${L}
            void main() {
                float high = there(spot.xy, walls.a * 1.02), times = larger(spot.xy), ridge = step(1.5, position.z), foot = step(position.z, 0.5);
                if (high < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vec2 along = vec2(cos(spot.w), sin(spot.w)), across = vec2(along.y, -along.x), at = vec2(position.x * (1.0 - ridge), position.y * mix(1.0, roofs.a, ridge)) * size.xy;
                bool sloped = face.z > 0.75 || (face.z > 0.25 && roofs.a < 0.9);
                // the roof stands out over the walls a little
                if (sloped && ridge < 0.5) at += sign(position.xy) * 0.6;
                float z = (1.0 - foot) * size.z + ridge * size.w - (sloped ? 0.3 * (1.0 - ridge) : 0.0);
                vec3 out_ = vec3(across * face.x + along * face.y, 0.0);
                if (sloped) out_ = normalize(vec3(out_.xy * size.w, max(0.05, abs(face.x) > 0.5 ? size.x * 0.5 : size.y * 0.5 * (1.0 - roofs.a))));
                if (size.w < 0.1 && face.z > 0.25) out_ = vec3(0.0, 0.0, 1.0);
                float lit = 0.68 + 0.44 * max(0.0, dot(out_, sunAt));
                vColor = (face.z > 0.25 && (sloped || size.w < 0.1) ? roofs.rgb * (0.88 + 0.2 * ridge) : walls.rgb * (1.0 - 0.16 * foot)) * lit;
                vOn = vec3(abs(face.x) > 0.5 ? at.y + size.y * 0.5 : at.x + size.x * 0.5, z, sloped ? 0.0 : 1.0);
                vAt = spot.xy + (across * at.x + along * at.y) * times;
                vec3 place = vec3(vAt, modelMatrix[3].z + spot.z * up + (z * high - foot * ${ip}.0) * times); ${R}
            }`,fragmentShader:`varying vec3 vColor, vOn; varying vec2 vAt; ${B} ${dc} ${V}
            void main() {
                vec3 by = hand(vOn.xy * vec2(1.0, 1.3) + vAt * 0.05), c = vColor * (1.0 + 0.55 * (by.r - 0.5));
                float lamp = 0.0;
                if (vOn.z > 0.5) {
                    // windows are dabs, too, as long as there is room for them
                    vec2 at = vOn.xy / vec2(2.6, 3.0), off = abs(fract(at) - 0.5), fine = fwidth(at);
                    float pane = (1.0 - smoothstep(0.17, 0.17 + fine.x, off.x)) * (1.0 - smoothstep(0.22, 0.22 + fine.y, off.y)) * (1.0 - smoothstep(0.35, 0.9, max(fine.x, fine.y))) * step(0.0, vOn.y);
                    c = mix(c, vec3(0.32, 0.38, 0.44), 0.62 * pane);
                    lamp = lamps * pane * step(0.55, fract(sin(dot(floor(at) + floor(vAt / 40.0), vec2(12.99, 78.23))) * 4375.5));
                } else c = mix(c, vec3(0.93, 0.97, 1.0) * (0.9 + 0.2 * by.r), 0.8 * weather.w);
                c = hazed(c * clouds(vAt));
                gl_FragColor = vec4(mix(c, airy(vec3(1.0, 0.82, 0.48), length(vSeen)), 0.9 * lamp), 1.0);
            }`})}(t,i),function(e,t){return new u({uniforms:{...fc(e),up:t},vertexShader:`attribute vec4 spot; attribute vec2 size; uniform vec2 right; varying vec3 vOut; varying vec2 vOn, vAt; varying float vOwn, vUp; ${sp} ${L}
            void main() {
                float high = there(spot.xy, spot.w), times = larger(spot.xy);
                if (high < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vOwn = fract(sin(dot(spot.xy, vec2(0.71, 1.93))) * 437.5); float around = atan(position.y, position.x + 0.0001) + 6.2832 * vOwn;
                float bulge = 1.0 + (0.17 * sin(3.0 * around + 9.0 * vOwn) + 0.10 * sin(5.0 * around + 4.0 * position.z + 21.0 * vOwn)) * step(position.z, 0.95);
                // conifers are cones, and higher
                float cone = 1.0 - ${mp}, tall = size.y * mix(1.0, ${dp}, cone); vec2 ring = mix(vec2(position.z, 1.0), ${fp} : vec2(1.0), cone);
                vec2 off = mat2(cos(6.2832 * vOwn), sin(6.2832 * vOwn), -sin(6.2832 * vOwn), cos(6.2832 * vOwn)) * position.xy * bulge * ring.y * 0.5 * size.x * high;
                vOut = normalize(vec3(off / size.x * 2.0, 0.15 + 1.1 * position.z)); vUp = position.z;
                vAt = spot.xy + off * times;
                vec3 place = vec3(vAt, modelMatrix[3].z + spot.z * up + ring.x * tall * (0.92 + 0.16 * sin(2.0 * around + 5.0 * vOwn)) * high * times); ${R}
                // the leaves lie on it as they are seen: across, and up and away
                vOn = vec2(dot(vAt, right), place.z + dot(vAt, vec2(-right.y, right.x)) * 0.6);
            }`,fragmentShader:`uniform vec3 sunAt; varying vec3 vOut; varying vec2 vOn, vAt; varying float vOwn, vUp; ${B} ${dc} ${V}
            void main() {
                vec2 on = vOn / 9.0; vec3 by = hand(on, dFdx(on), dFdy(on), 1.3), out_ = normalize(vOut);
                // no edge of a crown is smooth: where it turns away the leaves end in dabs
                float facing = dot(out_, normalize(cameraPosition - vec3(vAt, 0.0)));
                float broad = ${mp}, bare = season.w * broad;
                if (vUp < ${lp[1][0]}) {
                    float shade = 0.7 * smoothstep(0.0, ${lp[1][0]}, vUp) * (1.0 - 0.6 * bare);
                    if (shade < 0.12) discard;
                    gl_FragColor = vec4(hazed(mix(vec3(0.16, 0.26, 0.24), vec3(0.50, 0.58, 0.66), weather.w)), shade);
                    return;
                }
                float dabs = 0.31 * (1.0 - smoothstep(ends.x, ${pp} * ends.x, length(vSeen)));
                if (facing < 0.75 * (by.b - 0.24)) discard;
                // the land shines through bare twigs, most of all at the edge, where there are few
                float held = mix(1.0, smoothstep(-0.10, 0.75, facing) * (0.62 + 0.36 * smoothstep(0.24, 0.66, by.b)), bare);
                if (held < 0.2) discard;
                float tone = 0.24 + 0.46 * dot(out_, sunAt) + dabs * (by.b - 0.36) - 0.16 * (1.0 - smoothstep(0.2, 0.6, vUp)); tone = mix(tone, 0.5, 0.6 * bare);
                vec3 warm = mix(vec3(1.0), vec3(1.10, 1.0, 0.84), step(0.76, vOwn));
                vec3 c = mix(vec3(0.15, 0.29, 0.26), vec3(0.27, 0.42, 0.28), smoothstep(0.24, 0.46, tone));
                c = woodIn(mix(c, vec3(0.52, 0.64, 0.38), smoothstep(0.50, 0.82, tone)) * warm, broad, fract(vOwn * 13.7)) * mix(vec3(1.0), vec3(0.70, 0.82, 0.88), season.w * (1.0 - broad));
                c = mix(c, vec3(0.92, 0.96, 1.0), 0.85 * weather.w * smoothstep(0.55, 0.8, tone));
                gl_FragColor = vec4(hazed(c * clouds(vAt)), held);
            }`,...nc})}(t,i)],o=a.map(t=>Array.from({length:8},()=>{let n=new x(new c,t);return n.renderOrder=r,n.frustumCulled=n.visible=!1,e.add(n),n})),s=1,l=null,d=[],f=({geometry:e})=>e.attributes.spot?.count??0,p=()=>{for(let e of o.flat())e.geometry.instanceCount=Math.ceil(f(e)*s)};return{materials:a,take({x:e,y:t,houses:n,clumps:r}){l=[e,t],d=nm(e,t,[n,r]);for(let[e,[t,i]]of[[n,em],[r,tm]].entries()){let n=0;for(let[r,a]of o[e].entries())a.geometry.dispose(),a.geometry=i(t,n,t.many[r]),n+=t.many[r]}p()},thin(e){s=e,p()},look(e){if(!l)return;let t=n.at(...l);for(let n=0;n<8;n++){let r=d[n].some(n=>hf(n,e,...l,t));for(let e of o)e[n].position.z=t,e[n].visible=r&&f(e[n])>0}},clear(){l=null;for(let e of o.flat())e.visible=!1}}}var im=[66,92];H.fir,H.spruce;var am=[[1.03,1.02,.85],[1,1.01,.92],[.91,.97,.98],[.79,.91,1]],om={tone:[1.12,.5,.66],oneIn:45},sm={roses:[[.98,.95,.9],[.93,.66,.7],[.96,.84,.5],[.78,.64,.86]],bells:[[.45,.58,.92],[.64,.5,.86],[.95,.95,.98],[.9,.62,.74]]},cm=`float wind(vec2 at) { float gust = 0.55 + 0.45 * sin(time * 0.33 - dot(at, vec2(0.016, 0.009))); return (0.004 + 0.012 * gust) * sin(time * 1.1 + at.x * 0.21 + at.y * 0.17) + 0.007 * gust; }`,lm=`vec3 snowy(vec3 c) { return mix(c, vec3(0.92, 0.96, 1.0), 0.8 * weather.w * smoothstep(0.35, 0.72, c.g)); }`,um=e=>`vec3(${e.map(e=>e.toFixed(3)).join(`, `)})`,dm=e=>`vec3[${e.length}](${e.map(um).join(`, `)})`,fm=`const vec3 greens[${am.length}] = ${dm(am)};
    vec3 toneOf(vec2 at, float own, float light) {
        float place = 0.5 + 0.25 * (sin(at.x * 0.021 + 1.3 * sin(at.y * 0.013)) + sin(at.y * 0.027 - at.x * 0.009));
        float t = clamp((mix(own, place, 0.55) - 0.5) * 1.6 + 0.5, 0.0, 0.999) * ${am.length-1}.0; int i = int(t);
        return mix(greens[i], greens[i + 1], t - float(i)) * (1.0 + 0.09 * (2.0 * light - 1.0));
    }`,pm=`float leafy(vec3 c) { return smoothstep(0.0, 0.1, c.g - max(c.b, c.r * 0.92)); }`,mm=`uniform vec3 sunAt; float against(vec2 foot) { return smoothstep(-0.1, 0.95, dot(normalize(cameraPosition.xy - foot), -normalize(sunAt.xy))); }`,hm=`float chance(float n) { return fract(sin(n * 12.9898 + mod(spot.x, 97.0) * 0.731 + mod(spot.y, 89.0) * 1.377) * 43758.5453); }`,gm=`uniform vec3 child;
    float stoop(vec2 at) { return mix(0.42, 1.0, smoothstep(0.22, 0.80, distance(cameraPosition, vec3(at, land(at) + 5.0)) / length(child))); }
    vec3 middleOf(vec3 foot, float tall) { return (viewMatrix * vec4(foot + vec3(0.0, 0.0, tall * 0.55), 1.0)).xyz; }
    float apart(vec3 foot, float tall) { return smoothstep(5.0 + 0.62 * tall, 9.0 + 0.66 * tall, length(middleOf(foot, tall))); }
float open(vec3 foot, float tall) { return apart(foot, tall); }`,_m=`uniform vec3 reach; uniform vec2 comingUp;
    float coming(vec4 plant) { return plant.w > ${H.grass-1}.5 && plant.w < ${H.reeds}.5 ? 1.0 - smoothstep(comingUp.x, comingUp.y, distance(plant.xy, reach.xy)) : 1.0; }`,eh=`float sided(float x) { return 0.91 * (1.0 + 0.6 * x * (sunny.x + 0.53)); }`,th=`vec3 ownTone(int kind) { return kind <= ${H.linden} && chance(41.0) * ${om.oneIn}.0 < 1.0 ? ${um(om.tone)} : toneOf(spot.xy, chance(31.0), chance(37.0)); }
    float girthOf() { return mix(0.86, 1.16, chance(71.0)); }`,nh=`${mi} ${hi({trees:7,conifers:[H.fir,H.spruce],bushes:[H.bush,H.berries],dry:[H.grass,H.reeds]})}
    float faded(int kind) { return kind == ${H.blossom} || kind == ${H.roses} ? min(1.0, 1.6 * season.y + season.z) : kind == ${H.apple} ? max(season.x, season.z) : 0.0; }
    // flowers of the meadow: few in autumn, none in winter
    bool withered(int kind) { return (kind == ${H.flowers} || kind >= ${H.clover} && kind <= ${H.bells}) && chance(53.0) < 0.75 * season.y + season.z; }`;function rh(e,t){return new u({uniforms:{...I,sheet:{value:e}},vertexShader:`attribute vec4 spot; uniform vec3 sunny; uniform vec2 right; uniform float time; varying vec2 vUv; varying float vThere; varying vec3 vTone; varying vec4 vPetals, vNow; varying vec2 vThrough; ${eh} ${L} ${z} ${rr} ${cm} ${_m} ${gm} ${hm} ${fm} ${th} ${nh} ${mm}
            const vec3 roses[${sm.roses.length}] = ${dm(sm.roses)}, bells[${sm.bells.length}] = ${dm(sm.bells)};
            void main() { float treeM = spot.z * stoop(spot.xy);
                float sway = spot.w > ${H.cactus}.0 - 0.5 ? 0.0 : wind(spot.xy) * position.y, tall = treeM * coming(spot); // from the cactus on they are stiff
                vec3 foot = vec3(spot.xy, land(spot.xy));
                int kind = int(spot.w + 0.5);
                vThere = open(foot, tall);
                if (vThere <= 0.0 || withered(kind)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vNow = leavesNow(kind);
                vThrough = vec2(against(foot.xy) * position.y, faded(kind)); // through the upper leaves
                int which = int(chance(3.0) * ${sm.roses.length}.0);
                vTone = kind < 7 ? ownTone(kind) : toneOf(spot.xy, chance(1.0), chance(2.0));
                if (kind < 7 || kind >= ${H.bush} && kind <= ${H.berries} || kind >= ${H.palm}) vTone *= sided(position.x);
                vPetals = kind == ${H.roses} ? vec4(roses[which], 1.0) : kind == ${H.bells} ? vec4(bells[which], 1.0) : vec4(0.0);
                vec3 place = foot + vec3(right * (position.x * (kind < 7 ? girthOf() : 1.0) + sway) * tall, 0.0) + uprightAt(foot) * position.y * tall * grown() * stands(foot.xy);
                // what is wide at its foot follows the slope to either side
                if (kind >= ${H.grass} && kind <= ${H.berries} || kind >= ${H.emberThorn}) place.z += land(spot.xy + right * position.x * tall) - foot.z;
                vec2 cell = vec2(mod(spot.w, ${t}.0), floor(spot.w / ${t}.0));
                vUv = vec2((cell.x + 0.5 + position.x) / ${t}.0, 1.0 - (cell.y + 1.0 - position.y) / ${t}.0);
                ${R}
            }`,fragmentShader:`uniform sampler2D sheet; varying vec2 vUv; varying float vThere; varying vec3 vTone; varying vec4 vPetals, vNow; varying vec2 vThrough; ${B} ${lm} ${pm} ${hn}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = mix(clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0), min(1.0, 1.2 * c.a), step(0.99, vNow.a)) * vThere; // between bare twigs the air is seen
                // in the full haze nothing is left to be seen of it
                if (a < 0.05 || length(vSeen) > ends.y) discard;
                vec3 paint = c.rgb / max(c.a, 0.01); float leaf = leafy(paint);
                // petals of another colour keep the painted light and the dark line around them
                float bloom = (1.0 - leaf) * smoothstep(0.4, 0.6, max(paint.r, max(paint.g, paint.b))), petal = vPetals.a * bloom;
                leaf = max(leaf, vThrough.y * bloom);
                paint = mix(mix(paint, vPetals.rgb * (0.38 + 0.76 * dot(paint, vec3(0.3, 0.55, 0.15))), petal), softened(turnedTo(paint * vTone, vNow.rgb, vNow.a), vThrough.x * weather.x), leaf);
                gl_FragColor = vec4(hazed(snowy(paint)), a);
            }`,side:2,...nc})}var q=e=>e.toFixed(4),ih=e=>`float[${e.length}](${e.map(q).join(`, `)})`,ah={mass:.38,crown:.42,dabs:.85,near:.45,cone:[1.7,1,.7]},oh={size:[.62,.86],out:.5,hem:[.72,.1]},sh=1-2*sd.side/256;function ch(e,t){let n=e=>({value:e.map(e=>new s(...e))}),r=U.map((e,t)=>U.slice(0,t).reduce((e,{cards:t})=>e+t,0));return new u({uniforms:{...I,sheet:{value:e},body:n(af.body),lit:n(af.lit),dim:n(af.dim),masses:n(af.masses),tier:n(U.map(({low:e,high:t,foot:n,head:r})=>[e,t,n,r])),cut:n(U.map(ld)),card:n(U.map(({wide:e,cell:t,cards:n},i)=>[e,t,n,r[i]]))},vertexShader:`attribute vec4 spot; attribute float part; uniform vec3 sunny; uniform vec2 right; uniform float time, bodies; uniform float fine; uniform vec4 body[7], lit[7], dim[7], masses[${af.masses.length}], tier[${U.length}], cut[${U.length}], card[${U.length}];
            varying vec2 vUv; varying vec3 vLit, vDim, vSoft, vBall; varying float vSun, vThere, vWhat; ${eh} ${L} ${z} ${rr} ${cm} ${gm} ${hm} ${fm} ${th} ${nh} ${mm}
            const float stemAt[8] = ${ih(fd.flatMap(({at:e})=>e))}, stemHalf[8] = ${ih(fd.flatMap(({half:e})=>e))};
            // the stem leans at its foot and bends back further up
            vec2 bent; vec2 bow(float h) { return bent * h * (1.0 - ${q(pd.back)} * h); }
            // across a strip on the screen; one that points at the eye does not spin
            vec2 across(vec2 along, float treeM) { along = normalize(along + vec2(0.0, 0.01 * treeM)); return vec2(along.y, -along.x); }
            // a point of the painted trunk: beside its middle, and up from its foot, 0 to 1
            vec2 trunkAt(float x, float up) { return vec2(x * ${q(sh)}, ${q(sd.foot/256)} + up * ${q(sh)}); }
            void main() { float treeM = spot.z * stoop(spot.xy);
                vec3 foot = vec3(spot.xy, land(spot.xy));
                int kind = int(spot.w + 0.5);
                float away = length((viewMatrix * vec4(foot, 1.0)).xyz) + 30.0 * chance(1.0), afar = smoothstep(bodies, bodies + 40.0, away), near = 1.0 - smoothstep(${q(ud)} * fine, fine + 1.0, away), cell = spot.w;
                vThere = (part < -0.5 ? afar : 1.0 - afar) * open(foot, treeM);
                if (vThere <= 0.0 || part > ${3+_d}.0 - 0.5 && near <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                // what it is: 0 the painted tree, 1 bark, 2 leaves, up to 3 near by; how open to the sky, how much it faces up, how much light comes through; where on its own ball it is, and how round that is
                vWhat = part < -0.5 ? 0.0 : 1.0; vSoft = vec3(1.0, 1.0, 0.0); vBall = vec3(0.0); vSun = 0.5;
                vec3 tone = ownTone(kind);
                vec4 now = leavesNow(kind);
                vLit = mix(lit[kind].rgb * tone, now.rgb, now.a); vDim = mix(dim[kind].rgb * tone, now.rgb * ${gi}, now.a);
                vec4 form = body[kind]; bool conifer = form.x == 0.0;
                // no tree has the growth of the next one: broad and low, or narrow and high, and its stem is bent a little
                float broad = chance(71.0), girth = girthOf(), high = mix(1.12, 0.90, broad);
                vec2 at = position.xy; float leans = 6.2832 * chance(81.0), thick = mix(0.9, 1.15, broad) * (kind == ${H.poplar} ? ${q(dd.poplar)} : 1.0);
                bent = vec2(cos(leans), sin(leans)) * mix(${q(pd.least)}, ${q(pd.most)}, chance(82.0)) * (conifer ? ${q(pd.conifer)} : 1.0);
                float faces_ = 6.2832 * chance(6.0); vec2 own = vec2(cos(faces_), sin(faces_)); // the way a conifer stands
                float sway = wind(spot.xy), tall = treeM * grown() * stands(spot.xy), sunward = against(foot.xy), n = part - 3.0, up = min(1.0, grown()) * stands(spot.xy);
                vec4 seen;
                if (part < -0.5) {
                    // the picture needs no light for its body: there its season is told
                    vLit = tone * sided(at.x); vDim = now.rgb; vSun = now.a; vSoft = vec3(1.0, faded(kind), sunward * at.y);
                    seen = viewMatrix * vec4(foot + vec3(right * (at.x * girth + sway * at.y) * treeM, 0.0) + uprightAt(foot) * at.y * tall, 1.0);
                } else if (n < -0.5) {
                    // a piece of the stem: twice the painted trunk, then only its bark up into the crown. Its foot comes out towards the eye, on the ground
                    int i = int(part + 0.5) + (conifer ? 4 : 0); bool last = part > 2.0 - 0.5; float small = thick * (conifer ? ${q(dd.conifer)} : 1.0), wood = mix(stemHalf[i], last && !conifer && season.w > 0.5 ? ${q(G.end)} : stemHalf[i + 1], at.y) * thick;
                    float h = mix(stemAt[i], stemAt[i + 1], at.y), wide = last ? wood : ${q(dd.wide/2)} * small;
                    vec3 place = foot + vec3((bow(h) + right * (at.x * 2.0 * wide + sway * h * h)) * treeM, h * tall);
                    if (h == 0.0) { place.xy += normalize(cameraPosition.xy - foot.xy + 0.01) * ${q(dd.out)} * small * treeM; place.z = land(place.xy); }
                    seen = viewMatrix * vec4(place, 1.0);
                    // the crown throws its shade on it, and so does the grass at its foot
                    vBall = vec3(2.0 * at.x * wide / wood, 0.0, 1.0); vSoft.x = (conifer ? mix(1.0, 0.6, smoothstep(0.08, 0.2, h)) : mix(1.0, 0.72, smoothstep(0.20, 0.46, h))) * mix(0.72, 1.0, smoothstep(0.0, 0.06, h));
                    cell = ${H.trunk}.0; at = trunkAt((chance(5.0) > 0.5 ? -at.x : at.x) * (last ? 0.2 : 1.0), 0.98 * (last ? 1.0 - 0.6 * at.y : h / stemAt[conifer ? 6 : 2]));
                } else if (conifer && n > ${_d}.0 - 0.5) {
                    // crisp tips of boughs, at the hem of the tiers that are turned to the eye
                    float k = n - ${_d}.0, side = mod(k, 2.0) * 2.0 - 1.0; int row = int(k * 0.5 + 0.1);
                    // on the card that shows itself to the eye just now; where another one takes over they are drawn in
                    vec2 ahead = normalize(cameraPosition.xy - foot.xy + 0.01); float lies = faces_ + 0.5 * (chance(float(row) + 2.0) - 0.5), off = (atan(ahead.y, ahead.x) - lies) / 1.5708, card_ = floor(off + 0.5);
                    near *= 1.0 - smoothstep(0.38, 0.5, abs(off - card_));
                    vec4 lie = tier[row]; float turned = lies + 1.5708 * card_ + side * mix(0.30, 0.75, chance(k + 131.0));
                    vec2 way = vec2(cos(turned), sin(turned)), across_ = vec2(-way.y, way.x);
                    float wide = card[row].x * ${q(oh.hem[0])} * mix(0.85, 1.15, chance(k + 137.0)), high = wide * 0.5, h = lie.x + high * (${q(1-oh.hem[1])} - near * (1.0 - at.y));
                    float out_ = mix(lie.z, lie.w, clamp((h - lie.x) / (lie.y - lie.x), 0.0, 1.0)) + near * mix(0.020, 0.006, at.y);
                    seen = viewMatrix * vec4(foot + vec3((bow(h) + (way * out_ + across_ * at.x * wide * near) * mix(0.90, 1.16, broad) + right * sway * h * 1.4) * treeM, h * tall), 1.0);
                    vWhat = 2.0 + near; vSun = 0.44 + 0.80 * dot(mat3(viewMatrix) * normalize(vec3(way + across_ * at.x * 1.4, 0.45)), sunny * ${um(ah.cone)});
                    vSoft = vec3(1.0, 0.75, sunward * smoothstep(0.2, 0.9, abs(at.x) + 0.45 * (1.0 - at.y)));
                    cell = ${H.needles}.0; if (chance(k + 141.0) > 0.5) at.x = -at.x;
                    at = trunkAt(at.x, 0.5 * (at.y + (chance(k + 143.0) > 0.5 ? 1.0 : 0.0)));
                } else if (conifer) {
                    if (n > ${cd}.0 - 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                    // a card with boughs: it leans against the stem
                    int row = ${U.slice(1).map((e,t)=>`n < card[${t+1}].w - 0.5 ? ${t} : `).join(``)}${U.length-1};
                    vec4 lie = tier[row], piece = cut[row];
                    // seen from high above every other tier stands across the one below, so that the tree is a star and no square
                    float steep = smoothstep(0.66, 0.92, normalize(cameraPosition - foot).z), side = n - card[row].w, turned = 6.2832 * side / card[row].z + 0.5 * (chance(float(row) + 2.0) - 0.5) + mod(float(row), 2.0) * 0.7854 * steep;
                    // round the stem, each with its own place in the world: who walks past sees another side of the tree. Only the tip turns to the eye, it has no other side
                    vec2 ahead = row == ${U.length-1} ? normalize(cameraPosition.xy - foot.xy + 20.0 * vec2(right.y, -right.x)) : own, way = ahead * cos(turned) + vec2(-ahead.y, ahead.x) * sin(turned), across = vec2(-way.y, way.x);
                    float h = mix(lie.x, lie.y, at.y);
                    vec2 off = bow(h) + (way * mix(lie.z, lie.w, at.y) + across * at.x * card[row].x) * mix(0.90, 1.16, broad) + right * sway * h * 1.4;
                    seen = viewMatrix * vec4(foot + vec3(off * treeM, h * tall), 1.0);
                    // a card that is seen from its edge or from behind is left out
                    vec3 faces = normalize(vec3(way * (lie.y - lie.x), lie.z - lie.w)); float facing = dot(faces, normalize(cameraPosition - foot - vec3(way * lie.z * treeM, 0.5 * (lie.x + lie.y) * tall)));
                    vThere *= smoothstep(0.10, 0.30, facing);
                    if (vThere <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                    vec3 outward = normalize(vec3(way + across * at.x * 2.2, 0.30 + 0.9 * steep));
                    vWhat = 2.0 + near; vSun = 0.44 + 0.80 * dot(mat3(viewMatrix) * outward, sunny * ${um(ah.cone)});
                    vSoft = vec3(row == ${U.length-1} ? 1.0 : mix(1.0, 0.36, smoothstep(0.32, 0.78, at.y)), 0.60 + 0.20 * at.y, sunward * smoothstep(0.2, 0.9, abs(at.x) + 0.45 * (1.0 - at.y)));
                    cell = card[row].y;
                    if ((row > 1) != (chance(5.0) > 0.5)) at.x = -at.x; // no picture is there twice the same way round
                    at = vec2(piece.x + (at.x + 0.5) * piece.z - 0.5, piece.y + at.y * piece.w);
                } else {
                    float strip = n - 12.0, k = n - ${_d}.0; bool sprig = k > -0.5, limb = !sprig && strip > -0.5;
                    if (limb && strip > ${2*W.count}.0 - 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                    // a fine card comes out of every other mass
                    float m = sprig ? (season.w > 0.5 && kind != ${H.poplar} ? mod(k, ${W.count}.0) : mod(2.0 * k + 1.0, 11.0)) : limb ? floor(strip * 0.5 + 0.1) : n;
                    vec4 mass = masses[int((chance(61.0) < 0.5 ? form.y : form.z) * 12.0 + m + 0.5)];
                    float turned = 6.2832 * chance(2.0), which = floor(mass.w), size = fract(mass.w) * mix(0.92, 1.12, chance(m + 3.0));
                    vec3 out_ = vec3((mat2(cos(turned), sin(turned), -sin(turned), cos(turned)) * mass.xy + (vec2(chance(m + 91.0), chance(m + 97.0)) - 0.5) * 0.05) * girth, mass.z * high);
                    float h = form.x + out_.z;
                    // the limb that holds it: where it leaves the stem, its elbow, its tip
                    bool held = length(mass.xy) >= ${q(W.out)} && m < ${W.count}.0 - 0.5; vec3 size3 = vec3(treeM, treeM, tall);
                    float low = ${q(W.low)} + ${q(W.climb)} * (m + 0.8 * chance(m + 121.0) - 0.4), end = h - 0.25 * size, knee = mix(low, end, 0.42);
                    vec3 leaves = vec3(bow(low) + right * sway * low * low, low), elbow = vec3(out_.xy * 0.52 + bow(knee) + right * sway * knee, knee), tip = vec3(out_.xy * 0.9 + bow(end) + right * sway * end * 1.4, end);
                    if (limb) {
                        if (!held) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                        // in two pieces: out of the stem, over an elbow, up into its mass
                        float t = mod(strip, 2.0) + at.y;
                        vec4 from = viewMatrix * vec4(foot + leaves * size3, 1.0), mid = viewMatrix * vec4(foot + elbow * size3, 1.0), to = viewMatrix * vec4(foot + tip * size3, 1.0);
                        vec2 side = across(t < 0.5 ? mid.xy - from.xy : t > 1.5 ? to.xy - mid.xy : to.xy - from.xy, treeM) * at.x * 2.0; bool first = t < 0.5;
                        // one that comes towards the eye grows out of the front of the stem, the others from behind it
                        float ahead = smoothstep(-0.1, 0.5, (mid.z - from.z) / distance(mid, from)), half_ = mix(${q(W.uneven)}, 1.08, chance(m + 111.0)) * (first ? ${q(W.foot)} * (1.0 - 0.9 * ahead) : t < 1.5 ? ${q(W.elbow)} : ${q(W.tip)});
                        from.z += mix(-0.03, 0.004, ahead) * treeM; seen = first ? from : t < 1.5 ? mid : to; seen.xy += side * half_ * treeM * up;
                        float on = clamp(side.x * half_ / ${q(fd[0].half[2])}, -1.0, 1.0);
                        vBall = vec3(first ? vec2(on, 0.0) : side, 1.0); vSoft.x = first ? 0.86 : 0.78;
                        cell = ${H.trunk}.0; at = trunkAt(0.2 * at.x, 0.40 + 0.28 * t);
                    } else if (season.w > 0.5 && !sprig && m > 12.0 - 1.5) {
                        // the heart of the crown becomes the soft tone behind it all
                        seen = viewMatrix * vec4(foot + vec3(bow(${q(G.veil.high)}), ${q(G.veil.high)}) * size3, 1.0);
                        seen.xy += vec2(2.0 * at.x * girth, (2.0 * at.y - 1.0) * high) * ${q(G.veil.size)} * treeM * up; seen.z -= 0.30 * treeM;
                        vWhat = 4.0; vBall = vec3(2.0 * at.x, 2.0 * at.y - 1.0, ${q(G.veil.much)} * (1.0 - near)); vSun = 1.0; vSoft = vec3(0.0); vLit *= ${q(G.veil.dark)};
                    } else if (season.w > 0.5) {
                        // without leaves it is a bough on a card that lies along it, rooted in the wood
                        vec3 root = tip, way = normalize(tip - elbow); float long_ = size * ${q(G.held)};
                        if (held && sprig) {
                            root = mix(elbow, tip, k < ${W.count}.0 - 0.5 ? 0.06 : 0.52); long_ = size * ${q(G.fine)} * near;
                            way = normalize(way + 0.9 * (mod(k + m, 2.0) < 0.5 ? 1.0 : -1.0) * normalize(vec3(-way.y, way.x, 0.0)) + vec3(0.0, 0.0, 0.35));
                        } else if (held) way = normalize(way + vec3(0.0, 0.0, 0.25));
                        else {
                            float from_ = clamp(h - ${q(G.steep)} * length(out_.xy), ${q(G.low)}, ${q(G.top)});
                            root = vec3(bow(from_) + right * sway * from_ * from_, from_);
                            vec3 to_ = vec3(out_.xy + bow(h) + right * sway * h * 1.4, max(h, from_ + 0.12)) - root;
                            if (sprig) to_.xy += 0.30 * (vec2(chance(k + 151.0), chance(k + 157.0)) - 0.5);
                            way = normalize(to_); long_ = (length(to_) + ${q(G.beyond)} * size) * (sprig ? 0.8 * near : 1.0);
                        }
                        vec4 from = viewMatrix * vec4(foot + (root - way * ${q(G.back)}) * size3, 1.0), to = viewMatrix * vec4(foot + (root + way * long_) * size3, 1.0);
                        // as with the limbs: one that comes towards the eye grows out of the front of the wood, the others from behind it
                        float ahead = smoothstep(-0.1, 0.5, (to.z - from.z) / max(distance(to, from), 0.001)); from.z += mix(-0.02, 0.004, ahead) * treeM;
                        seen = mix(from, to, at.y); seen.xy += across(to.xy - from.xy, treeM) * at.x * long_ * ${q(G.wide)} * treeM * up;
                        // where the sun and the sky are, as its picture has it: across and along the card, mirrored as that is
                        vec2 along = normalize(to.xy - from.xy + vec2(0.0, 0.0001)), aside = across(along, treeM); float turned = chance(m + 83.0) > 0.5 ? -1.0 : 1.0;
                        aside = normalize(aside) * turned;
                        vWhat = 2.0 + near; vBall = vec3(dot(sunny.xy, aside), dot(sunny.xy, along), sunny.z); vSun = 1.0; vSoft = vec3(aside.y, along.y, sunward);
                        vLit = mix(${um(G.wood)}, vLit, at.y); vDim = mix(${um(G.wood)} * ${gi}, vDim, at.y);
                        vec3 pale = mix(vDim, vLit, 0.55); vDim = mix(vDim, pale, (1.0 - ahead) * ${q(G.behind)}); vLit = mix(vLit, pale, (1.0 - ahead) * ${q(G.behind)});
                        cell = sprig ? ${H.sprigs}.0 + mod(k, 2.0) : ${H.leaves}.0 + which;
                        at.x *= turned;
                    } else {
                        bool heart = !sprig && m > 12.0 - 1.5;
                        // every mass moves a little on its own
                        float stir = heart ? 0.0 : 0.008 * sin(time * (1.6 + chance(m + 7.0)) + 6.2832 * chance(m + 11.0));
                        vec2 off = vec2(at.x, at.y - 0.5) * 2.0;
                        float hangs = dot(out_.xy, right) * -1.3 + (chance(m + 20.0) - 0.5) * 0.35; // the masses at the sides hang outwards
                        vec2 ball = vec2(off.x * cos(hangs) - off.y * sin(hangs), off.x * sin(hangs) + off.y * cos(hangs));
                        seen = viewMatrix * vec4(foot + vec3((out_.xy + bow(h) + right * (sway * h * 1.4 + stir)) * treeM, (h + stir * 0.7) * tall), 1.0);
                        if (sprig) {
                            // towards the rim of the crown and the light, before the mass it belongs to
                            vec2 rim = vec2(dot(out_.xy, right), out_.z) + vec2(0.12, 0.30) * sunny.xy + 0.08 * (vec2(chance(k + 151.0), chance(k + 157.0)) - 0.5);
                            seen.xyz += vec3(normalize(rim) * ${q(oh.out)}, 0.35) * size * near * treeM * up;
                            size *= mix(${oh.size.map(q)}, chance(k + 161.0)) * near;
                        }
                        seen.xy += ball * size * treeM * up;
                        vec3 outward = normalize(vec3(out_.xy, out_.z * 0.9 + 0.05));
                        vWhat = 2.0 + near; vBall = vec3(ball, ${q(ah.mass)}); vSun = 0.42 + ${q(ah.crown)} * dot(mat3(viewMatrix) * outward, sunny);
                        // underneath and in the heart little light comes in; at the rim of the crown it shines through the leaves
                        vec2 aside = vec2(dot(out_.xy, right) + ball.x * size, out_.z + ball.y * size) / 0.36;
                        vSoft = heart ? vec3(0.40, 0.3, 0.0) : vec3(mix(0.40, 1.0, smoothstep(-0.85, 0.35, aside.y)), 0.5 + 0.35 * outward.z + 0.15 * ball.y, sunward * smoothstep(0.45, 1.05, length(aside)));
                        if (heart) vSun = 0.02;
                        // some of them are hung with fruit or petals; mirrored, every card is two
                        cell = sprig ? ${H.sprigs}.0 + mod(k, 2.0) : form.w > 0.0 && (kind == ${H.apple} || faded(kind) < 0.5) && mod(m, 2.0) < 0.5 ? (faded(kind) > 0.5 ? ${H.petals}.0 : form.w) + mod(m * 0.5, 2.0) : ${H.leaves}.0 + which;
                        if (chance(m + 83.0) > 0.5) at.x = -at.x;
                    }
                }
                vec2 place = vec2(mod(cell, ${t}.0), floor(cell / ${t}.0));
                vUv = vec2((place.x + 0.5 + at.x) / ${t}.0, 1.0 - (place.y + 1.0 - at.y) / ${t}.0);
                vSeen = seen.xyz; gl_Position = projectionMatrix * seen;
            }`,fragmentShader:`uniform sampler2D sheet; uniform vec3 sunny; varying vec2 vUv; varying vec3 vLit, vDim, vSoft, vBall; varying float vSun, vThere, vWhat; ${B} ${lm} ${pm} ${hn} ${_i}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = mix(clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0), min(1.0, 1.2 * c.a), season.w * (vWhat < 0.5 ? step(0.99, vSun) : step(1.5, vWhat) * step(0.01, vBall.z))) * vThere; // between bare twigs the air is seen
                if (vWhat > 3.5) { // the soft tone behind a bare crown: uneven at its rim, as the twigs are
                    vec2 o = vBall.xy; float rim = length(o) + 0.07 * sin(7.0 * atan(o.y, o.x) + 9.0 * vUv.x) + 0.05 * sin(15.0 * atan(o.y, o.x));
                    a = vBall.z * (1.0 - smoothstep(0.45, 1.0, rim)) * vThere;
                    if (a < 0.02 || length(vSeen) > ends.y) discard;
                    gl_FragColor = vec4(hazed(mix(vLit, vec3(0.92, 0.96, 1.0), 0.35 * weather.w)), a); return;
                }
                if (a < 0.05 || length(vSeen) > ends.y) discard;
                vec3 paint = c.rgb / max(c.a, 0.01);
                float ball = dot(vec3(vBall.xy, sqrt(max(0.0, 1.0 - dot(vBall.xy, vBall.xy)))), sunny) * vBall.z;
                if (vWhat > 1.5) {
                    float tone = paint.g, sun = vSun + ball;
                    if (season.w > 0.5 && paint.b < 0.10) paint = bare(paint.rg * 2.0 - 1.0);
                    else if (paint.r - paint.b > 0.08) paint = mix(paint * mix(vec3(0.62, 0.66, 0.80), vec3(1.05, 1.02, 0.96), smoothstep(0.2, 0.9, sun)), vec3(0.92, 0.96, 1.0), 0.3 * weather.w * smoothstep(0.5, 0.8, sun)); // fruit and petals
                    else {
                        paint = leavesOf(vLit, vDim, sun + (tone - 0.52) * (${q(ah.dabs)} + ${q(ah.near)} * (vWhat - 2.0)), vSoft.x * mix(${A.pocket.toFixed(2)}, 1.0, smoothstep(0.10, 0.40, tone)), vSoft.y, vSoft.z * tone * weather.x);
                        // snow lies where the light falls on it
                        paint = mix(paint, vec3(0.92, 0.96, 1.0), 0.88 * weather.w * smoothstep(0.50, 0.72, vSoft.y * 0.75 + (tone - 0.5) * 0.9));
                    }
                }
                else if (vWhat > 0.5) paint = mix(paint * mix(${um(md.dim)}, ${um(md.lit)}, smoothstep(-0.1, 0.9, ball)) * vSoft.x, vec3(0.92, 0.96, 1.0), 0.8 * weather.w * smoothstep(0.35, 0.65, vBall.y));
                else paint = snowy(mix(paint, softened(turnedTo(paint * vLit, vDim, vSun), vSoft.z * weather.x), max(leafy(paint), vSoft.y * smoothstep(0.4, 0.6, max(paint.r, max(paint.g, paint.b))))));
                gl_FragColor = vec4(hazed(paint), a);
            }`,side:2,...nc})}var lh={round:.36,long:.22};function uh(e,t){return new u({uniforms:{...I,sheet:{value:e}},vertexShader:`attribute vec4 spot; uniform vec2 falls; uniform vec4 season; varying vec2 vUv, vShade; varying vec3 vBush; ${L} ${z} ${_m} ${gm}
            void main() { float treeM = spot.z * stoop(spot.xy);
                float tall = treeM * coming(spot) * min(1.0, grown());
                // a ghost has a faint one; and the foot of the painting is cut off straight
                vShade = vec2(max(apart(vec3(spot.xy, land(spot.xy)), tall), 0.0), position.y);
                vBush = vec3(position.x, mix(-0.5, ${(.5+lh.long).toFixed(2)}, position.y), spot.w > ${H.bush}.0 - 0.5 && spot.w < ${H.berries}.5 ? 1.0 : spot.w < 6.5 && abs(spot.w - ${H.fir}.0) > 0.5 && abs(spot.w - ${H.spruce}.0) > 0.5 ? -season.w : 0.0);
                float long_ = length(falls); vec2 at = spot.xy + (vec2(-falls.y, falls.x) / long_ * position.x + falls * (vBush.z > 0.5 ? vBush.y / long_ : position.y)) * tall; vec3 place = vec3(at, land(at)); ${R}
                vec2 cell = vec2(mod(spot.w, ${t}.0), floor(spot.w / ${t}.0));
                vUv = vec2((cell.x + 0.5 + position.x) / ${t}.0, 1.0 - (cell.y + 1.0 - position.y) / ${t}.0);
                // a hair nearer to the eye at the same point of the screen: the land under it may bend
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.996, 1.0);
            }`,fragmentShader:`uniform sampler2D sheet; uniform float lamps; varying vec2 vUv, vShade; varying vec3 vBush; ${B}
            float bushy() { return smoothstep(0.0, 0.04, ${lh.round} - length(vec2(vBush.x, vBush.y - clamp(vBush.y, 0.0, ${lh.long}))) + 0.012 * (sin(vBush.x * 47.0) + sin(vBush.y * 43.0))); }
            // that of bare twigs is thin
            float painted() { float there = texture2D(sheet, vUv, 1.0).a; return smoothstep(0.0, 0.07, vShade.y) * (vBush.z < -0.5 ? 0.75 * there : smoothstep(0.25, 0.75, there)); }
            void main() { float a = 0.42 * vShade.x * (vBush.z > 0.5 ? bushy() : painted()) * weather.x * (1.0 - 0.6 * lamps) * (1.0 - far()); if (a < 0.06) discard; gl_FragColor = vec4(0.05, 0.18, 0.24, a); }`,transparent:!0,depthWrite:!1,side:2,...dl})}var dh=3,fh=.5,ph=[1,4,7,0,10,5,9,2,8,3,6],mh=1.4,hh=3,J=e=>e.toFixed(3),gh=`attribute vec4 spot; attribute vec4 blade; uniform float time; uniform vec3 reach; uniform vec4 season; uniform vec2 right, less; varying vec3 vOn; varying float vOwn, vKind; varying vec2 vAt; ${L} ${z} ${rr} ${cm}
    float dice(float n) { return fract(sin(n * 12.9898 + spot.w * 78.233 + dot(spot.xy, vec2(0.37, 0.71))) * 43758.5453); }
    void main() {
        // blade: which one, how far along it, -1 to 1 across, and 1 for a flower; less: how far the grass reaches, as a share, and how much wider a blade is, on a slow phone
        float n = blade.x, up = min(blade.y, 1.0), there = 1.0 - smoothstep(${J(im[0])}, ${J(im[1])}, distance(spot.xy, reach.xy) / less.x + 34.0 * dice(77.0)); vKind = floor(spot.w); vOwn = dice(n + 31.0);
        // in autumn few of them still bloom, in winter none
        if (there < 0.02 || (blade.w > 0.5 && (vKind < 0.5 || dice(83.0) < 0.75 * season.y + season.z))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float scale = spot.z * there * mix(${J(.6)}, 1.0, smoothstep(80.0, 260.0, distance(cameraPosition.xy, spot.xy))), tall = ${J(2.7)} * scale * (0.5 + 0.5 * dice(n));
        // they spread out of one foot, the outer ones bend more, and all give way to the wind
        float side = (n + 0.5) / 11.0 * 2.0 - 1.0, lean = side * (0.55 + 0.5 * dice(n + 5.0)) + 14.0 * wind(spot.xy + side) * up;
        vec2 away = vec2(-right.y, right.x) * (dice(n + 9.0) - 0.5) * 0.7 * scale;
        float along = (side * 0.22 * scale + lean * up * up * tall * 0.75), high = tall * (up - 0.18 * abs(lean) * up * up);
        vec3 place = vec3(spot.xy + right * along + away * (0.4 + up), 0.0); place.z = land(place.xy) - 0.05; vec3 upright = uprightAt(place); place += upright * high;
        if (blade.w > 0.5) { place.xy += right * blade.z * ${J(fh)} * scale; place += upright * ((blade.y > 1.5 ? 1.0 : -1.0) * ${J(fh)} * scale - (high - tall * 0.86)); vOn = vec3(blade.z, blade.y > 1.5 ? 1.0 : -1.0, 1.0); }
        else { place.xy += right * blade.z * ${J(.095)} * less.y * scale * (1.0 - up * up); vOn = vec3(blade.z, up, 0.0); }
        vAt = spot.xy; ${R}
    }`,_h=`varying vec3 vOn; varying float vOwn, vKind; varying vec2 vAt; ${B} ${V}
    void main() {
        vec3 c;
        if (vOn.z > 0.5) {
            float far = length(vOn.xy), turn = atan(vOn.y, vOn.x);
            if (far > 0.66 + 0.34 * cos(5.0 * turn + 6.0 * vOwn)) discard;
            c = vKind < 1.5 ? vec3(0.97, 0.95, 0.88) : vKind < 2.5 ? vec3(0.95, 0.80, 0.42) : vKind < 3.5 ? vec3(0.70, 0.66, 0.86) : vec3(0.90, 0.60, 0.52);
            c = mix(vec3(0.93, 0.76, 0.36), c * (0.86 + 0.14 * far), smoothstep(0.22, 0.30, far));
        } else {
            // two of three blades are drawn dark, as with a brush, the others stand in the light
            c = vOwn < 0.55 ? mix(vec3(0.22, 0.36, 0.20), vec3(0.32, 0.48, 0.26), vOn.y) : mix(vec3(0.30, 0.45, 0.23), vec3(0.68, 0.75, 0.42), vOn.y);
            // from afar they are only a little darker or lighter than the meadow
            c = mix(c, vec3(0.40, 0.53, 0.28), 0.8 * smoothstep(90.0, 210.0, length(vSeen)));
            c = mix(dried(c), vec3(0.90, 0.94, 0.98), 0.8 * weather.w * vOn.y);
        }
        gl_FragColor = vec4(hazed(c * clouds(vAt)), 1.0);
    }`,eg=`attribute vec4 spot; uniform float time; uniform vec4 season; varying vec2 vOn; varying float vOwn, vLight; ${L} ${z} ${cm}
    float dice(float n) { return fract(sin(n * 12.9898 + spot.w * 78.233 + dot(spot.xy, vec2(0.37, 0.71))) * 43758.5453); }
    void main() {
        // one round after the other, each from another twig
        float n = position.z, clock = time / ${J(9)} + dice(n), round_ = floor(clock), t = fract(clock), turn = 6.2832 * dice(n + round_), p = 6.2832 * dice(n + round_ + 0.5);
        vOwn = dice(n + round_ + 3.0); vOn = position.xy;
        // on some rounds nothing falls: on none of them in autumn, on all of them from bare trees
        float there = step(0.35 * (1.0 - season.y) + 2.0 * season.w, dice(n + round_ + 7.0)) * smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.94, 1.0, t)) * smoothstep(0.0, 0.2, 200.0 - length((viewMatrix * vec4(spot.xy, 0.0, 1.0)).xyz) * 0.5);
        if (there < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        vec2 at = spot.xy + vec2(cos(turn), sin(turn)) * spot.z * 0.28 + vec2(0.86, 0.5) * ${J(7)} * t * (0.6 + vOwn) + vec2(sin(time * 1.7 + p), cos(time * 1.3 + p)) * 0.9 * t;
        float high = spot.z * 0.62 * (1.0 - t) + 0.35 * sin(time * 2.4 + p) * (1.0 - t);
        // it rocks to and fro and turns over
        float rock = 0.9 * sin(time * 2.2 + p), roll = time * (0.8 + vOwn) + p;
        vec3 a = vec3(cos(roll), sin(roll), 0.0), b = vec3(-sin(roll) * sin(rock), cos(roll) * sin(rock), cos(rock)); vLight = 0.75 + 0.35 * abs(cos(rock));
        // near the eye it is seen no larger than from 45 m, and right before it there is none
        vec3 middle = vec3(at, land(at) + high + 0.2); float away = length((viewMatrix * vec4(middle, 1.0)).xyz);
        there *= min(1.0, away / ${J(45)}) * smoothstep(4.0, 12.0, away);
        vec3 place = middle + (a * position.x + b * position.y) * ${J(.62)} * there; ${R}
    }`,tg=`varying vec2 vOn; varying float vOwn, vLight; ${B}
    void main() {
        float wide = 0.52 * (1.0 - vOn.y * vOn.y) * (1.0 - 0.25 * vOn.y);
        if (abs(vOn.x) > wide) discard;
        vec3 c = vOwn < 0.45 ? vec3(0.52, 0.62, 0.30) : vOwn < 0.8 ? vec3(0.72, 0.64, 0.32) : vec3(0.70, 0.46, 0.28);
        c = mix(c, leafIn(fract(vOwn * 7.7)), season.y);
        gl_FragColor = vec4(hazed(c * vLight * (vOn.x > 0.0 ? 1.0 : 0.86)), 1.0);
    }`;function ng(){let e=[],t=[],n=(...t)=>e.push(...t)/4-1;for(let e of ph.slice(0,dh)){let[r,i,a,o]=[n(e,1,-1,1),n(e,1,1,1),n(e,2,1,1),n(e,2,-1,1)];t.push(r,i,a,r,a,o)}for(let e of ph){let[r,i,a,o,s]=[n(e,0,-1,0),n(e,0,1,0),n(e,.55,-1,0),n(e,.55,1,0),n(e,1,0,0)];t.push(r,i,o,r,o,a,a,o,s)}return{name:`blade`,size:4,corners:e,indices:t}}function rg(){let e=[],t=[];for(let n=0;n<hh;n++){let r=n*4;e.push(-1,-1,n,1,-1,n,1,1,n,-1,1,n),t.push(r,r+1,r+2,r,r+2,r+3)}return{name:`position`,size:3,corners:e,indices:t}}function ig(e,t){let n={value:new f(1,1)},r=[[ng(),gh,_h],[rg(),eg,tg]].map(([r,i,a])=>{let o=new x(new c,new u({uniforms:{...I,less:n},vertexShader:i,fragmentShader:a,side:2}));return o.renderOrder=t,o.frustumCulled=o.visible=!1,e.add(o),{shape:r,mesh:o}}),i=1,a=!0,o=()=>r.forEach(({mesh:e},t)=>{let n=e.geometry.attributes.spot?.count??0;e.geometry.instanceCount=t?n:Math.ceil(n*i),e.visible=n>0&&(t===0||a),t||e.geometry.setDrawRange(0,i<1?81:1/0)});return{materials:r.map(({mesh:e})=>e.material),take(e){for(let[t,{shape:n,mesh:i}]of r.entries()){let r=new c;r.setAttribute(n.name,new w(Float32Array.from(n.corners),n.size)),n.name!==`position`&&r.setAttribute(`position`,new w(new Float32Array(n.corners.length/n.size*3),3)),r.setIndex(n.indices),r.setAttribute(`spot`,new T([e.tufts,e.leaves][t],4)),i.geometry.dispose(),i.geometry=r}o()},show(e,t){a=e,i=t,n.value.set(Math.sqrt(i),i<1?mh:1),o()},clear(){for(let{mesh:e}of r)e.visible=!1}}}var ag=128e3,og=[1e3,1e3,1200,1600,2e3,2400,2700,2800,2600,2100,1600,1200],sg=e=>og[e],cg=1400,lg=96,ug=65e3;function dg(e){return new u({uniforms:{...fc(e),up:{value:0},drawn:{value:null},point:{value:new f(1,1)},snowy:{value:sg(new Date().getMonth())}},vertexShader:`uniform float up; varying vec2 vUv; varying float vRise;
            void main() {
                vUv = uv; vec3 place = (modelMatrix * vec4(position.xy, mix(115.0, position.z, up), 1.0)).xyz;
                vRise = (place.z - cameraPosition.z) / distance(place.xy, cameraPosition.xy);
                gl_Position = projectionMatrix * viewMatrix * vec4(place, 1.0); ${oc}
            }`,fragmentShader:`uniform sampler2D drawn; uniform vec2 point; uniform vec3 light; uniform float snowy; varying vec2 vUv; varying float vRise; ${cc} ${dc}
            void main() {
                // laid in with a brush: nothing ends where it was measured, but where the stroke does
                vec3 by = hand(vUv / point * vec2(0.5, 0.8)), wide = hand(vUv / point * vec2(0.17, 0.3) + 31.0); float dab = by.r - 0.5, sweep = wide.r - 0.5;
                vec2 at = vUv + point * vec2(5.0 * dab + 4.0 * sweep, 2.6 * dab);
                vec4 seen = texture2D(drawn, at);
                if (seen.a < 0.02) discard;
                vec4 over = texture2D(drawn, at + vec2(0.0, point.y));
                float lit = seen.r + 0.20 * dab + 0.22 * sweep, sun = 0.42 * smoothstep(0.50, 0.55, lit) + 0.58 * smoothstep(0.64, 0.70, lit), high = seen.g * 3825.0 + 900.0 * dab + 500.0 * sweep;
                vec3 wood = mix(vec3(0.25, 0.37, 0.43), vec3(0.40, 0.53, 0.50), sun), rock = mix(vec3(0.42, 0.49, 0.61), vec3(0.70, 0.71, 0.71), sun), snow = mix(vec3(0.68, 0.77, 0.90), vec3(0.98, 0.97, 0.95), sun);
                vec3 c = mix(mix(wood, rock, smoothstep(1250.0, 1700.0, high)), snow, max(smoothstep(snowy, snowy + 400.0, high + 500.0 * (sun - 0.5)), 0.7 * weather.w)) * (1.0 + (0.7 * dab + 0.5 * sweep) * vec3(0.52, 0.40, 0.26));
                // a thin line that breaks off, in a deep tone of the mountain itself: at its edge before the sky and before what is farther
                float line = max(smoothstep(0.012, 0.035, over.b - seen.b), 0.8 * (1.0 - over.a));
                c = mix(c, c * vec3(0.50, 0.58, 0.72), 0.55 * line * smoothstep(-0.20, 0.15, sweep + 0.5 * dab));
                // the more air the farther; the feet stand in the mist of the plain, and behind clouds little is left
                c = airy(c * light, seen.b * ${ag}.0);
                // the feet stand in the haze of the plain, and behind clouds little is left
                gl_FragColor = vec4(mix(c, veil(vRise), max(0.35 * (1.0 - smoothstep(0.0, 0.022, vRise)), 0.6 * smoothstep(0.4, 1.0, weather.y))), seen.a);
            }`,...ac,blending:5,blendSrc:204,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201})}function fg({from:e,wide:t,low:n,high:r}){let i=[],a=[],o=[];for(let s=0;s<=lg;s++){let c=e+s/lg*t;for(let e of[0,1])i.push(Math.sin(c)*ug,Math.cos(c)*ug,115+Math.tan(n+(r-n)*e)*ug),a.push(s/lg,e);if(s<lg){let e=s*2;o.push(e,e+2,e+3,e,e+3,e+1)}}let s=new v;return s.setAttribute(`position`,new w(new Float32Array(i),3)),s.setAttribute(`uv`,new w(new Float32Array(a),2)),s.setIndex(o),s}function pg(e,{skins:n,relief:r,order:i,still:a}){let o=dg(n),{uniforms:s}=o,c=new x(new v,o);c.renderOrder=i,c.frustumCulled=c.visible=!1,e.add(c);let l=null,u=()=>{c.visible=!1,c.geometry.dispose(),s.drawn.value?.dispose(),s.drawn.value=null};return{material:o,take({x:e,y:n,panorama:r}){if(u(),!r)return;let{columns:i,rows:a,data:o}=r,l=new ee(o,i,a,t);l.minFilter=l.magFilter=ae,l.needsUpdate=!0,s.drawn.value=l,s.point.value.set(1/i,1/a),c.geometry=fg(r),c.position.set(e,n,0),c.visible=!0},step(e){if(!c.visible)return!1;c.position.z=r.at(c.position.x,c.position.y),l??=e;let t=a?1:Math.min(1,(e-l)/cg),n=s.up.value;return s.up.value=1-(1-t)**3,n<1},clear(e){u(),l=null,s.up.value=0,s.snowy.value=e?1/0:sg(new Date().getMonth())}}}var mg=1400,hg=24,gg=1,_g=.9;function e_(e,{skins:n,relief:r,order:i,still:a}){let o=function(e){return new u({uniforms:{...fc(e),up:{value:0},middle:{value:new f}},vertexShader:`attribute vec2 on; uniform float up; uniform vec2 ends; varying vec2 vAt, vOn; varying float vRise; ${L}
            void main() {
                vec3 place = (modelMatrix * vec4(position.xy, position.z * up, 1.0)).xyz; vAt = place.xy; vOn = on * vec2(1.0, ${(255*ci).toFixed(2)});
                place.z += vOn.y * up * smoothstep(1.05, 1.5, distance(place.xy, cameraPosition.xy) / ends.y); vRise = place.z; ${R}
                // where the built land is, that one is seen
                if (distance(place.xy, cameraPosition.xy) < 1.05 * ends.y) ${oc}
            }`,fragmentShader:`uniform vec2 middle; varying vec2 vAt, vOn; varying float vRise; ${B} ${dc} ${V} ${pc} ${uc}
            void main() {
                // the strokes lie as they are seen from an eye over the child, or on a slope they would be drawn out into waves: 2^10 times around it, so the painting closes
                vec2 way = vAt - middle; float turn = atan(way.x, way.y), other = atan(-way.x, -way.y);
                vec2 place = vec2(turn, (vRise - 110.0) / length(way)) * 162.9747, right = dFdx(place), down = dFdy(place);
                if (abs(turn) > 1.6) { right.x = dFdx(other) * 162.9747; down.x = dFdy(other) * 162.9747; }
                vec3 by = hand(place, right, down);
                // light and shade meet in the strokes of the brush
                float lit = vOn.x + 0.34 * (by.r - 0.5); lit = mix(vOn.x, 0.18 + 0.44 * smoothstep(0.36, 0.44, lit) + 0.38 * smoothstep(0.58, 0.68, lit), 0.55);
                // where it begins it has the light of the built land, or the end of that one is a line across the fields
                vec3 shine = vec3(0.62 + 0.52 * lit); float own = smoothstep(0.0, ${eu}.0, distance(vAt, cameraPosition.xy) - 1.1 * ends.y);
                if (own < 1.0) shine = mix(sunlit(clamp(lying(vAt).x + 0.2 * (by.r - 0.5), -1.0, 1.0)), shine, own);
                // the foot of a wood lies in the shade, its crowns in the light; a town, as high as such a foot, has none of it
                float crown = 0.90 + 0.20 * smoothstep(3.0, 14.0, vOn.y) - 0.12 * smoothstep(0.5, 3.0, vOn.y) * (1.0 - smoothstep(3.0, 9.0, vOn.y));
                vec3 land = country(vAt, vAt, by, hand(place, right, down, 1.0), vOn.y);
                gl_FragColor = vec4(hazed(land * mix(1.0, crown, smoothstep(1.2, 3.2, vOn.y) * (1.0 - homes)) * shine * clouds(vAt)), 1.0);
            }`,...ac})}(n),s=new v,c=new x(s,o),l=oi.length*480;s.setAttribute(`position`,new w(new Float32Array(l*3),3)),s.setAttribute(`on`,new w(new Uint8Array(l*2),2,!0)),s.setIndex(new w(ui(),1).setUsage(y)),c.renderOrder=i,c.frustumCulled=c.visible=!1,e.add(c);let d=null,p=[],m=[0,hg],h=()=>{I.cover.value?.dispose(),I.cover.value=null,I.coverAt.value.set(0,0,0)};return{material:o,up:o.uniforms.up,take({x:e,y:t,points:n,on:r}){for(let[e,t]of[[`position`,n],[`on`,r]])s.attributes[e].array.set(t),s.attributes[e].needsUpdate=!0;c.position.set(e,t,0),o.uniforms.middle.value.set(e,t),c.visible=!0;let i=ep(hg,{share:si});for(let e=0;e<l;e++)i.add(n[e*3],n[e*3+1],n[e*3+2],n[e*3+2]+r[e*2+1]*ci);p=i.done()},cover({x:e,y:n,cover:r}){h();let i=new ee(r,384,384,t);i.minFilter=i.magFilter=ae,i.needsUpdate=!0,I.cover.value=i,I.coverAt.value.set(e,n,1)},step(e){if(!c.visible)return!1;c.position.z=r.at(c.position.x,c.position.y),d??=e;let t=a?1:Math.min(1,(e-d)/mg),n=o.uniforms.up.value;return o.uniforms.up.value=1-(1-t)**3,n<1},look(e,t){if(!c.visible)return;let{x:n,y:r,z:i}=c.position,a=tp(p.map(a=>a.some(a=>!gf(a,t.x-n,t.y-r,_g*I.ends.value.x)&&hf(a,e,n,r,i))));if(np(m,a,hg)&&m[1]<=a[1]+4)return;let o=a[1]&&Math.min(hg,a[1]+2),l=480/hg,{index:u}=s;m=[(a[0]-gg+hg)%hg,o],ui(m[0]*l,o*l,u.array),s.setDrawRange(0,o*l*li),u.clearUpdateRanges(),u.addUpdateRange(0,o*l*li),u.needsUpdate=!0},clear(){c.visible=!1,d=null,o.uniforms.up.value=0,h()}}}var t_=[.29,.31,.35],n_=[.46,.46,.47],r_=[.44,.33,.25],i_={plain:0,glass:1,lid:2};function a_(){let e=[],t=[];return{corners:e,indices:t,face(n,r,i=i_.plain){let[a,o,s]=n,c=o.map((e,t)=>e-a[t]),l=s.map((e,t)=>e-a[t]),u=[c[1]*l[2]-c[2]*l[1],c[2]*l[0]-c[0]*l[2],c[0]*l[1]-c[1]*l[0]],d=Math.hypot(...u)||1,f=e.length/11;n.forEach((t,n)=>e.push(...t,...u.map(e=>e/d),...r,i,n===0||n===3?-1:1)),t.push(f,f+1,f+2),n.length>3&&t.push(f,f+2,f+3)}}}function Y(e,t,n,r,i,a){let o=({at:[e,n,r],r:i},a)=>{let o=(a+.5)/t*Math.PI*2;return[e+Math.cos(o)*i,n+Math.sin(o)*i,r]};for(let s=0;s<t;s++)e.face([o(n,s),o(n,s+1),o(r,s+1),...r.r?[o(r,s)]:[]],i,a)}var o_=(e,...t)=>t.map(([t,n])=>({at:[e,0,t],r:n}));function s_(){let e=a_(),[t,n,r,i,a,o,s,c]=o_(0,[-.6,.44],[.5,.34],[.55,.17],[4.5,.12],[4.72,.32],[5.62,.52],[6.12,.11],[6.45,0]);return Y(e,6,t,n,n_),Y(e,6,n,r,sf(n_,1.1),i_.lid),Y(e,4,r,i,t_),Y(e,6,i,a,t_),Y(e,4,a,o,t_,i_.glass),Y(e,4,{...o,r:.7},s,sf(t_,1.15),i_.lid),Y(e,4,s,c,t_),{...e,lamp:[0,5.2]}}function c_(){let e=a_(),t=[[0,-.6,.2],[-.08,1.5,.17],[.06,3.2,.14],[.42,4.5,.12],[1.02,5,.1],[1.5,4.72,.08],[1.56,4.4,.06]].map(([e,t,n])=>({at:[e,0,t],r:n}));t.slice(1).forEach((n,r)=>{let i=e=>{let[n,r]=[t[Math.max(0,e-1)],t[Math.min(t.length-1,e+1)]].map(({at:e})=>e),i=Math.hypot(r[0]-n[0],r[2]-n[2]),{at:a,r:o}=t[e];return[0,1,2].map(e=>{let t=e/3*Math.PI*2,s=Math.cos(t)*o;return[a[0]+s*(r[2]-n[2])/i,Math.sin(t)*o,a[2]-s*(r[0]-n[0])/i]})},a=i(r),o=i(r+1);for(let t=0;t<3;t++)e.face([a[t],a[(t+1)%3],o[(t+1)%3],o[t]],sf(r_,.92+r%3*.05))});let[n,r,i,a,o]=o_(1.56,[3.12,.14],[3.34,.36],[3.98,.42],[3.98,.56],[4.42,0]);return Y(e,5,n,r,sf(t_,.9)),Y(e,5,r,i,t_,i_.glass),Y(e,5,a,o,sf(r_,1.1),i_.lid),{...e,lamp:[1.56,3.66]}}var l_=e=>e?c_():s_(),u_=50,d_=[.3,2.3],f_=5.2,p_=3,m_=1.5,h_=700,g_=e=>e.toFixed(3),__=`attribute vec4 spot; uniform vec3 reach; uniform vec2 shown; uniform float up; ${L} ${z}
    float there() { return up * stands(spot.xy) * (1.0 - smoothstep(shown.x, shown.y, distance(spot.xy, reach.xy))); }
    float size() { return 0.94 + 0.12 * spot.w; }
    vec2 way() { return vec2(cos(spot.z), sin(spot.z)); }`,e1=e=>`float before = max(gl_Position.w - ${g_(e)}, gl_Position.w * 0.5); gl_Position.z = (projectionMatrix[3][2] - projectionMatrix[2][2] * before) / before * gl_Position.w;`,t1=`gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return;`,n1=e=>new u({uniforms:{...I,...e},vertexShader:`attribute vec3 face, color; attribute vec2 part; uniform vec3 sunAt; varying vec3 vColor; varying vec2 vPart, vAt; varying float vUp; ${__}
        void main() {
            float much = there(); if (much < 0.01) { ${t1} }
            vec2 to = way(), side = vec2(-to.y, to.x);
            vec3 out_ = vec3(to * face.x + side * face.y, face.z);
            vColor = color * (0.74 + 0.42 * max(0.0, dot(out_, sunAt))); vPart = part; vAt = spot.xy; vUp = face.z;
            vec3 place = vec3(spot.xy + (to * position.x + side * position.y) * size(), land(spot.xy) + position.z * size() * much); ${R}
        }`,fragmentShader:`uniform vec4 shine; varying vec3 vColor; varying vec2 vPart, vAt; varying float vUp; ${B} ${V}
        void main() {
            vec3 c = vColor; float lit = 0.0;
            if (vPart.x > ${i_.lid-.5}) c = mix(c, vec3(0.92, 0.95, 1.0), weather.w * smoothstep(0.2, 0.6, vUp));
            else if (vPart.x > ${i_.glass-.5}) {
                // panes between iron bars
                float bar = smoothstep(0.74, 0.80, abs(vPart.y));
                c = mix(vec3(0.60, 0.68, 0.70), c, bar); lit = shine.x * (1.0 - 0.8 * bar);
            }
            gl_FragColor = vec4(mix(hazed(c * clouds(vAt)), vec3(1.0, 0.86, 0.56), lit), 1.0);
        }`}),r1=e=>new u({uniforms:{...I,...e},vertexShader:`attribute vec3 on; uniform vec4 shine; uniform vec2 lamp, right; uniform float halo; varying vec3 vOn; varying vec2 vMetres; varying float vReach, vMuch; ${cc} ${__}
        void main() {
            float much = there(); if (much * shine.x < 0.01) { ${t1} }
            vec3 head = vec3(spot.xy + way() * lamp.x * size(), land(spot.xy) + lamp.y * size());
            float away = distance(head, cameraPosition), wide = halo * mix(1.0, 0.45, smoothstep(260.0, 620.0, away));
            vOn = on; vMetres = on.xy * wide; vReach = wide; vec3 place = head;
            if (on.z > 0.5) {
                // the light that falls is a sheet that faces the eye; from high above it is not to be seen
                float down = 0.5 - 0.5 * on.y;
                vMetres.x = on.x * mix(${g_(d_[0])}, ${g_(d_[1])}, down); // the sheet is narrow above and wide below: only metres run evenly over it
                place = vec3(head.xy + right * vMetres.x, mix(head.z - 0.15, land(head.xy) + 0.05, down));
                much *= smoothstep(0.25, 0.75, length(cameraPosition.xy - head.xy) / away) * (1.0 - smoothstep(300.0, 460.0, away));
            }
            ${R}
            if (on.z < 0.5) { seen.xy += on.xy * wide; gl_Position = projectionMatrix * seen; }
            ${e1(p_)}
            vMuch = much * (1.0 - 0.7 * airAt(away)) * (1.0 - 0.75 * weather.z * smoothstep(120.0, 700.0, away));
        }`,fragmentShader:`uniform vec4 shine; uniform vec4 weather; varying vec3 vOn; varying vec2 vMetres; varying float vReach, vMuch;
        void main() {
            const vec3 amber = vec3(1.0, 0.66, 0.31), flame = vec3(1.0, 0.90, 0.64);
            if (vOn.z > 0.5) {
                float down = 0.5 - 0.5 * vOn.y, x = vMetres.x / mix(${g_(d_[0])}, ${g_(d_[1])}, down), across = max(0.0, 1.0 - x * x);
                gl_FragColor = vec4(mix(flame, amber, smoothstep(0.0, 0.5, down)), vMuch * shine.z * across * across * (1.0 - smoothstep(0.45, 1.0, down)) * (1.0 - 0.4 * down)); return;
            }
            float metres = length(vMetres), far = metres / vReach; if (far > 1.0) discard;
            float core = shine.x * exp(-metres * metres * 1.2), around = shine.y * (0.46 * pow(1.0 - far, 3.2) + 0.34 * weather.z * pow(1.0 - far, 1.6));
            gl_FragColor = vec4(mix(amber, flame, core), vMuch * (0.55 * core + around));
        }`,transparent:!0,depthWrite:!1,blending:2}),i1=e=>new u({uniforms:{...I,...e},vertexShader:`attribute vec3 on; uniform vec4 shine; uniform vec2 lamp; varying vec2 vOn; varying float vMuch; ${__}
        void main() {
            float much = there() * shine.w; if (much < 0.01) { ${t1} }
            vec2 at = spot.xy + way() * (lamp.x * size() + 0.6) + on.xy * ${g_(f_)};
            vec3 place = vec3(at, land(at) + 0.12); ${R}
            ${e1(m_)}
            vOn = on.xy; vMuch = much * (1.0 - smoothstep(330.0, 480.0, length(vSeen)));
        }`,fragmentShader:`varying vec2 vOn; varying float vMuch; void main() { float in_ = max(0.0, 1.0 - dot(vOn, vOn)); gl_FragColor = vec4(1.0, 0.59, 0.20, vMuch * in_ * in_ * 0.62); }`,transparent:!0,depthWrite:!1,blending:2}),a1=e=>new u({uniforms:{...I,...e},vertexShader:`attribute vec3 on; uniform vec2 falls, lamp; varying vec2 vOn; varying float vMuch; ${__}
        void main() {
            float much = there(); if (much < 0.01) { ${t1} }
            float along = 0.5 + 0.5 * on.y; vec2 to = normalize(falls), at = spot.xy + falls * along * (lamp.y + 0.5) * size() - to * 0.35 + vec2(to.y, -to.x) * on.x * 0.55;
            vec3 place = vec3(at, land(at) + 0.12); ${R}
            ${e1(m_)}
            vOn = vec2(on.x, along); vMuch = much * (1.0 - smoothstep(200.0, 330.0, length(vSeen)));
        }`,fragmentShader:`uniform vec4 weather; uniform float lamps; varying vec2 vOn; varying float vMuch;
        void main() {
            // thin as the post, wider at its foot and where the lamp is
            float wide = 0.30 + 0.42 * smoothstep(0.80, 0.84, vOn.y) * (1.0 - smoothstep(0.96, 1.0, vOn.y)) + 0.35 * (1.0 - smoothstep(0.03, 0.12, vOn.y));
            float a = 0.42 * (1.0 - smoothstep(0.75 * wide, wide, abs(vOn.x))) * weather.x * (1.0 - 0.6 * lamps) * vMuch; if (a < 0.06) discard; gl_FragColor = vec4(0.05, 0.18, 0.24, a);
        }`,transparent:!0,depthWrite:!1,...dl}),o1=e=>Array.from({length:e},(e,t)=>[-1,-1,t,1,-1,t,1,1,t,-1,1,t]).flat();function s1(e,t,n){let r={shine:{value:new s},halo:{value:6},lamp:{value:new f},up:{value:0}},i={...r,shown:{value:new f(280-u_,280)}},a={...r,shown:{value:new f(500-u_,500)}},o=(t,n)=>{let r=new x(new c,t);return r.renderOrder=n,r.frustumCulled=r.visible=!1,e.add(r),r},l=o(n1(i),t.post),u=o(i1(a),t.ground),d=o(a1(i),t.ground),p=o(r1(a),t.light),m=[l,u,d,p],h=null,g=null,_=[],v=1,y=null;function b(e,t){t.setAttribute(`spot`,new T(g,4)),e.geometry.dispose(),e.geometry=t}function S(e){let t=new c,n=Float32Array.from(o1(e));return t.setAttribute(`position`,new w(n,3)),t.setAttribute(`on`,t.attributes.position),t.setIndex(Array.from({length:e},(e,t)=>[0,1,2,0,2,3].map(e=>t*4+e)).flat()),t}function ee(){let e=new c,{corners:t,indices:n}=h,r=t.length/11,i=(e,n)=>new w(Float32Array.from({length:r*n},(r,i)=>t[Math.floor(i/n)*11+e+i%n]),n);for(let[t,n,r]of[[`position`,0,3],[`face`,3,3],[`color`,6,3],[`part`,9,2]])e.setAttribute(t,i(n,r));return e.setIndex(n),e}function C(){let e=Math.ceil(_.length*v),t=e===0?0:e<_.length||e===240?_[e-1]:500,n=Math.max(u_,t-45),o=r.shine.value.x>.01,s=Math.min(e,_.filter(e=>e<325).length);for(let t of[u,p])t.geometry.instanceCount=e;for(let e of[l,d])e.geometry.instanceCount=s;l.visible=s>0,d.visible=s>0&&!o,u.visible=p.visible=e>0&&o,a.shown.value.set(n-u_,n),i.shown.value.set(Math.min(n,280)-u_,Math.min(n,280))}return{materials:m.map(e=>e.material),take(e){g=e.spots;let{x:t,y:n}=I.reach.value;_=Array.from({length:g.length/4},(e,r)=>Math.hypot(g[r*4]-t,g[r*4+1]-n)),b(l,ee()),b(u,S(1)),b(d,S(1)),b(p,S(2)),C()},thin(e){v=e,C()},light({head:e,halo:t,reach:n,cone:i,pool:a}){r.shine.value.set(e,t,i,a),r.halo.value=n,C()},step(e){return!g||r.up.value===1?!1:(y??=e,r.up.value=n?1:Math.min(1,(e-y)/h_),!0)},clear(e){h=l_(e),r.lamp.value.set(...h.lamp),[g,_,y,r.up.value]=[null,[],null,0],C()}}}function c1(e,t){let n=new Set(e);for(let e of[...t.keys()])n.has(e)||t.delete(e);let r=new Set(t.values()),i=[...n].filter(e=>!t.has(e)),a=0;for(let e of i){for(;r.has(a);)a++;t.set(e,a++)}return i}var l1=512,u1=64,d1=2,f1=24/d1,p1=7.2,m1=42,h1={turn:.045,off:1.3,grown:.05},g1=`Georgia, 'Noto Serif', 'Droid Serif', serif`,_1=(e,t,n)=>{let r=Math.sin(e.charCodeAt(t)*12.99+t*78.23+n*37.7)*4375.85;return 2*(r-Math.floor(r))-1},e0=10,t0=()=>{let e=new c,t=Array.from({length:11},(e,t)=>t/e0-.5);return e.setAttribute(`position`,new w(Float32Array.from(t.flatMap(e=>[e,0,0,e,1,0])),3)),e.setIndex(t.slice(1).flatMap((e,t)=>[t*2,t*2+2,t*2+3,t*2,t*2+3,t*2+1])),e};function n0(e,t){let[n,r]=ms(l1*d1,u1*f1),i=new S(n);i.premultiplyAlpha=!0,i.magFilter=ae,i.minFilter=l;let a=new x(t0(),fl(i,t,[d1,f1],[p1*l1/u1,p1]));a.renderOrder=X.shadow+.5,a.frustumCulled=!1,a.visible=!1,e.add(a);let o=new Map,s=[],c=[],u=!1,d=e=>{let t=o.get(e);return[t%d1,Math.floor(t/d1)]};function f(e){let[t,n]=d(e),i=t*l1,a=n*u1;r.clearRect(i,a,l1,u1);let o=e=>`700 ${e}px ${g1}`;r.font=o(rt(r,o,[e],{most:m1,least:18,room:472,step:2})),r.textAlign=`center`,r.textBaseline=`alphabetic`,r.lineJoin=`round`;let s=i+(l1-r.measureText(e).width)/2,c=[...e].map((t,n)=>({letter:t,i:n,at:s+r.measureText(e.slice(0,n)).width+r.measureText(t).width/2})),l=t=>{for(let{letter:n,i,at:o}of c){let s=1+h1.grown*_1(e,i,1);r.save(),r.translate(o,a+u1*.69+h1.off*_1(e,i,2)),r.rotate(h1.turn*_1(e,i,3)),r.scale(s,s),t(n),r.restore()}};for(let[e,t]of[[11,.22],[6,.45]])r.lineWidth=e,r.strokeStyle=`rgb(0 0 0 / ${t})`,l(e=>r.strokeText(e,0,0));r.fillStyle=`#fff`,l(e=>r.fillText(e,0,0))}function p(){u&&(i.needsUpdate=!0),u=!1,a.geometry.dispose(),a.geometry=t0(),a.geometry.setAttribute(`spot`,new T(Float32Array.from(s.flatMap(({name:e,x:t,y:n})=>[t,n,...d(e)])),4)),a.geometry.setAttribute(`lie`,new T(Float32Array.from(s.flatMap(e=>[e.turn,e.bend,e.size])),3)),a.visible=s.length>0}return{material:a.material,show(e){s=e;let t=c1(e.map(e=>e.name),o);c=[...c.filter(e=>o.has(e)&&!t.includes(e)),...t],c.length||p()},step(){return!c.length||(f(c.shift()),u=!0,c.length)?!1:(p(),!0)}}}var r0=6e5,i0=650,a0=900,o0=17,X={depth:0,house:1,plant:2,ground:3,land:4,sky:5,country:6,shadow:7,figure:8};function s0({positions:e,colors:t,uvs:n,stands:r,indices:i}){let a=new v;return a.setAttribute(`position`,new w(e,3)),a.setAttribute(`color`,new w(t,3,!0)),a.setAttribute(`uv`,new w(n,2)),a.setAttribute(`stand`,new w(r,2)),a.setIndex(new w(i,1)),a}function c0({points:e,darks:t,indices:n}){let r=new v;return r.setAttribute(`position`,new w(e,2)),r.setAttribute(`dark`,new w(t,1,!0)),r.setIndex(new w(n,1)),r}function l0({points:e,looks:t,ons:n,indices:r}){let i=new v;return i.setAttribute(`position`,new w(e,2,e instanceof Uint16Array)),i.setAttribute(`look`,new w(t,4)),n&&i.setAttribute(`on`,new w(n,2)),i.setIndex(new w(r,1)),i}function u0(){let e=o0*2+1,t=[],n=[],r=[];for(let i=0;i<e;i++)for(let a=0;a<e;a++){let o=i*e+a;t.push(a-o0,i-o0),n.push(...ss.map(e=>Math.round(e*255)),N.grass),a<e-1&&i<e-1&&r.push(o,o+1,o+e+1,o,o+e+1,o+e)}return l0({points:Float32Array.from(t),looks:Uint8Array.from(n),indices:Uint16Array.from(r)})}var d0=({mesh:e,spots:t})=>e?Object.values(e).reduce((e,t)=>e+t.byteLength,0):t?.byteLength??0,f0=e=>1+2.2*(e-1)**3+1.2*(e-1)**2;function p0(e,{skins:t,sheet:i,relief:a,still:s}){let l=al(t),f=al(t,!0),g=new u({uniforms:I,vertexShader:`varying vec2 vAt; ${tl} void main() { vAt = (modelMatrix * vec4(position.xy, 0.0, 1.0)).xy; vec3 place = onLand(vAt); ${R} }`,fragmentShader:`void main() { gl_FragColor = vec4(0.0); }`,colorWrite:!1,...nl}),_=ul(t),v=ul(t,!0),y=hl(t),b=rh(i,7),S=uh(i,7),C=new u({uniforms:I,vertexShader:`attribute float dark; varying float vDark; ${L} ${z}
            void main() { vDark = dark * min(1.0, grown()); vec3 place = vec3(position.xy, land(position.xy)); ${R} gl_Position = projectionMatrix * vec4(seen.xyz * 0.997, 1.0); }`,fragmentShader:`uniform float lamps; varying float vDark; ${B}
            void main() { float a = 0.46 * smoothstep(0.0, 1.0, vDark) * weather.x * (1.0 - 0.6 * lamps) * (1.0 - far()); if (a < 0.01) discard; gl_FragColor = vec4(0.05, 0.18, 0.24, a); }`,transparent:!0,depthWrite:!1,side:2,...dl}),te=ch(i,7),ne=ig(e,X.plant),re=s1(e,{post:X.house+.5,ground:X.shadow+.6,light:X.figure+1.5},s),oe=n0(e,t),se=e_(e,{skins:t,relief:a,order:X.country,still:s}),ce=pg(e,{skins:t,relief:a,order:X.country-.5,still:s}),E=rm(e,{skins:t,relief:a,order:X.house,up:se.up}),D=new Map,le=new Map,ue=new Map,O=[],de=1,fe=null,pe=new ie,me=new o,k=(t,n,r)=>{let i=new x(t,n);return i.renderOrder=r,i.matrixAutoUpdate=!1,e.add(i),i};function he(t){for(let n of D.get(t)?.meshes??[])e.remove(n),n.geometry.dispose();D.delete(t),le.delete(t),ue.delete(t)}let ge=(e,t,n,r)=>(e.position.set(t,n,0),e.scale.set(r,r,1),e.updateMatrix(),e.matrixWorldNeedsUpdate=!0,e),_e=k(u0(),f,X.land),et=k(_e.geometry,g,X.depth);_e.frustumCulled=et.frustumCulled=!1,_e.geometry.boundingSphere=new d(new m,o0);let tt=new ee(new Float32Array(128**2),128,128,r,h);tt.needsUpdate=!0,I.net.value=tt;let nt=new ee(new Uint8Array(new Uint16Array(448**2).fill(128).buffer),448,448,n,p);nt.magFilter=nt.minFilter=ae,nt.needsUpdate=!0,I.lie.value=nt;function rt({meshes:e,box:{x:t,y:n,side:r,tall:i,unit:o}}){let[s,c]=a.range(t,n,r),l=Math.hypot(r,r,c-s+i)/2+45,u=new d(o?new m(.5,.5,(s+c)/2):new m(t+r/2,n+r/2,(s+c+i)/2),o?l/r:l);for(let t of e)t.geometry.boundingSphere=u}let it=()=>{for(let e of D.values())e.box&&rt(e)};function at(e,t){let n=new c;if(n.setAttribute(`spot`,e),t===`body`){let{corners:e,parts:t,indices:r}=of();return n.setAttribute(`position`,new w(e,3)),n.setAttribute(`part`,new w(t,1)),n.setIndex(r),n}return n.setAttribute(`position`,new w(new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),3)),n.setIndex([0,1,2,0,2,3]),n}let ot=e=>{for(let t of e.meshes)t.geometry.instanceCount=Math.ceil(e.plants*de)};function st(e,t){let n=!D.has(e);if(he(e),!t.length)return;let r=new T(t,4),i=[1/0,1/0],a=[-1/0,-1/0,0];for(let e=0;e<t.length;e+=4){for(let n of[0,1])i[n]=Math.min(i[n],t[e+n]),a[n]=Math.max(a[n],t[e+n]);a[2]=Math.max(a[2],t[e+2])}let o=k(at(r,`picture`),b,X.plant),s=k(at(r,`picture`),S,X.shadow),c=t[3]<7?k(at(r,`body`),te,X.plant):null,l={x:i[0],y:i[1],side:Math.max(a[0]-i[0],a[1]-i[1]),tall:a[2]*1.5},u={meshes:[o,s,...c?[c]:[]],picture:o,body:c,plants:t.length/4,box:l};D.set(e,u),rt(u),ot(u),n&&ct(e,c?[o,s,c]:[o,s])}function ct(e,t){if(!s){for(let e of t)e.scale.z=.001;le.set(e,{meshes:t,start:null})}}let lt={net({net:e}){a.take(e),tt.image.data.set(e.heights),tt.needsUpdate=!0,nt.image.data.set(e.shade),nt.needsUpdate=!0,I.netAt.value.set(e.col,e.row),fe??={start:null},it()},ground({key:e,x:t,y:n,mesh:r}){let i={meshes:[ge(k(l0(r),l,X.ground),t,n,cs)],box:{x:t,y:n,side:cs,tall:0,unit:!0}};D.set(e,i),rt(i)},block({key:e,x:t,y:n,mesh:r,edging:i,shadow:a,bridges:o}){var s;let c={house:k(((s=s0(r)).setAttribute(`surface`,new w(r.surfaces,1)),s.setAttribute(`mark`,new w(r.marks,4)),s),_,X.house),box:{x:t-160,y:n-160,side:320,tall:40}};c.meshes=[c.house,k(c0(a),C,X.shadow)],i.indices.length&&c.meshes.push(c.edging=k(s0(i),y,X.house+.5)),o.length&&ue.set(e,o.map(ed)),D.set(e,c),c.house.geometry.computeBoundingBox(),rt(c),ct(e,c.meshes)},grove:({key:e,spots:t})=>st(e,t),signs:({list:e})=>oe.show(e),country:se.take,cover:se.cover,afar:E.take,blades:ne.take,lanterns:re.take,panorama:ce.take,drop({key:e}){for(let t of[...D.keys()])(t===e||t.startsWith(`${e} `))&&he(t)}};return{materials:()=>[l,f,g,_,y,b,S,C,oe.material,se.material,ce.material,te,...E.materials,...ne.materials,...re.materials],later:v,take(e){O.push(e)},stands:()=>!!fe,deck(e,t){for(let n of ue.values()){let r=td(n,e,t);if(r)return r}return 0},build(e){let t=0,n=0;for(;n<O.length&&(n===0||t+d0(O[n])<r0);n++)t+=d0(O[n]),lt[O[n].what](O[n]);O.splice(0,n);let r=le.size>0||fe&&a.share<1;if(r&&fe){fe.start??=e;let t=s?1:Math.min(1,(e-fe.start)/a0);I.risen.value=a.share=t*t*(3-2*t),t===1&&it()}for(let[t,n]of le){n.start??=e;let r=Math.min(1,(e-n.start)/i0);for(let e of n.meshes)e.scale.z=Math.max(.001,f0(r)),e.updateMatrix(),e.matrixWorldNeedsUpdate=!0;r===1&&le.delete(t)}return se.step(e)|ce.step(e)|re.step(e)|oe.step()||n>0||r},plant:st,shine:re.light,around(e,t,n,r){let i=n.position;pe.setFromProjectionMatrix(me.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse)),se.look(pe.planes,i),E.look(pe.planes);for(let n of[_e,et])ge(n,Math.round(e/45)*45,Math.round(t/45)*45,45);for(let{picture:n,body:a,meshes:o,edging:s,house:c}of D.values()){if(c&&(c.material=r&&ff(c.geometry.boundingBox,[e,t],[i.x,i.y],sl)?v:_),s&&(s.visible=I.worked.value>0&&s.geometry.boundingSphere.center.distanceTo(i)<rn[1]+128),!n)continue;let{center:l,radius:u}=n.geometry.boundingSphere,d=l.distanceTo(i)-u;for(let e of o)e.visible=d<I.ends.value.y;a&&(a.visible=I.bodies.value>0&&d<I.bodies.value+40,n.visible&&=!a.visible)}},thin(e,t){de=e,ne.show(t,e),re.thin(e),E.thin(e);for(let e of D.values())e.plants&&ot(e)},clear({vault:e}){O=[],oe.show([]),se.clear(),ce.clear(e),E.clear(),ne.clear(),re.clear(!!e),fe=null,a.clear(),I.risen.value=a.share=0;for(let e of[...D.keys()])he(e)}}}var m0=48,Z=128,h0=[[.13,0,0],[.18,.12,.12],[.25,.3,.29]],g0=[.17,.4];function _0(){let e=Object.assign(document.createElement(`canvas`),{width:Z,height:Z}),t=e.getContext(`2d`);t.font=`bold ${Z*.92}px Georgia, serif`,t.textAlign=`center`,t.textBaseline=`alphabetic`,t.lineJoin=`round`,t.lineWidth=7,t.strokeStyle=`#3d3350`;for(let e=6;e>=0;e--)t.strokeText(`Z`,Z/2-3+e,Z*.8+e);t.fillStyle=`#b59a72`;for(let e=6;e>0;e--)t.fillText(`Z`,Z/2-3+e,Z*.8+e);t.fillStyle=`#fff4da`,t.fillText(`Z`,Z/2-3,Z*.8);let n=new S(e);return n.premultiplyAlpha=!0,n.minFilter=l,n}function ev(e=!1){return new u({defines:e?{STILL:``}:{},uniforms:{...I,picture:{value:null}},vertexShader:`attribute vec4 sleeper; attribute float heads; attribute vec4 one; uniform vec2 right; uniform float time; varying vec2 vUv; varying float vThere; ${L} ${rr}
            void main() {
                #ifdef STILL
                    float gone = 0.4;
                #else
                    float gone = fract(time / 4.2 + fract(dot(sleeper.xy, vec2(0.137, 0.271))) - 0.13 * one.w);
                #endif
                // each comes out of the head small and tilted, stands over it for a while, and drifts on
                float comes = smoothstep(0.0, 0.22, gone), goes = smoothstep(0.62, 0.90, gone), tilt = 0.12 * (goes + 1.5 * comes - 1.5) * heads; vThere = comes * (1.0 - goes);
                vec2 on = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * position.xy * one.x * mix(0.6, 1.0, comes);
                on += vec2((${g0[0].toFixed(2)} + one.y) * heads, ${g0[1].toFixed(2)} + one.z + one.x * (0.5 - 0.35 * (1.0 - comes) + 0.45 * goes));
                vec3 place = sleeper.xyz + (vec3(right * on.x, 0.0) + uprightAt(sleeper.xyz) * on.y) * sleeper.w;
                vUv = position.xy + 0.5; ${R}
            }`,fragmentShader:`uniform sampler2D picture; varying vec2 vUv; varying float vThere; ${B}
            void main() {
                vec4 c = texture2D(picture, vUv); float a = c.a * vThere;
                if (a < 0.02) discard;
                gl_FragColor = vec4(airy(c.rgb / max(c.a, 0.01) * mix(vec3(1.0), light, 0.4), 0.6 * length(vSeen) * (1.0 - weather.z)), a);
            }`,side:2,transparent:!0,depthWrite:!1})}function tv(e,t){let n=new c,r=e=>new T(new Float32Array(m0*e),e).setUsage(y),i=r(4),a=r(1),o=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];n.setAttribute(`position`,new w(new Float32Array(h0.flatMap(()=>o.flatMap(([e,t])=>[e,t,0]))),3)),n.setAttribute(`one`,new w(new Float32Array(h0.flatMap(([e,t,n],r)=>o.flatMap(()=>[e,t,n,r]))),4)),n.setAttribute(`sleeper`,i),n.setAttribute(`heads`,a),n.setIndex(h0.flatMap((e,t)=>[0,1,2,0,2,3].map(e=>t*4+e))),n.instanceCount=0;let s=new x(n,ev(t));return s.renderOrder=X.figure+1.5,s.frustumCulled=s.visible=!1,e.add(s),{lay(e){if(s.visible=e.length>0,s.visible){s.material.uniforms.picture.value??=_0(),n.instanceCount=Math.min(m0,e.length);for(let t=0;t<n.instanceCount;t++){let{x:n,y:r,z:o,size:s,heads:c}=e[t];i.setXYZW(t,n,r,o,s),a.setX(t,c)}i.needsUpdate=a.needsUpdate=!0}}}}var nv=.95,rv=[[1.12,0,0,.02],[.92,.07,.07,.05],[.72,.15,.15,.07],[.3,.2,.21,0],[-.25,.17,.16,-.01],[-.8,.05,.05,.03]],iv=[[.1,.4,-.3],[.5,.52,-.3],[nv,.6,-.16],[1.5,.34,-.2],[2.15,-.32,-.36]];function av(){let e=[],t=(...t)=>t.forEach(t=>e.push(...t)),n=(e,n,r,i)=>{t(e,n,r),t(e,r,i)},r=rv.map(([e,t,n,r])=>[[0,r+n,0],[t,r,.5],[0,r-n,1],[-t,r,.5]].map(([t,n,r])=>[t,e,n,r]));for(let e=1;e<r.length;e++)for(let t=0;t<4;t++)n(r[e-1][t],r[e-1][(t+1)%4],r[e][(t+1)%4],r[e][t]);for(let e of[-1,1]){t([0,-.7,.04,0],[e*.34,-1.55,.04,3],[0,-1.18,.04,0]);for(let t=1;t<iv.length;t++){let[[r,i,a],[o,s,c]]=[iv[t-1],iv[t]],l=e=>2+Math.max(0,(e-nv)/1.2);n([e*r,i,.08,l(r)],[e*o,s,.08,l(o)],[e*o,c,.08,l(o)],[e*r,a,.08,l(r)])}}return e}var ov=[130,175],sv={side:58,share:.55,high:[4,9],size:3.4},cv={side:40,share:.75,high:[4,9],size:8,before:4},Q=(e,t,n)=>{let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)};function lv(e,t,{side:n,share:r,high:[i,a]}){let o=[],s=Math.ceil(ov[1]/n),c=Math.floor(e/n),l=Math.floor(t/n);for(let u=c-s;u<=c+s;u++)for(let c=l-s;c<=l+s;c++){if(Q(u,c,n)>=r)continue;let s=[(u+.2+.6*Q(u,c,1))*n,(c+.2+.6*Q(u,c,2))*n];Math.hypot(s[0]-e,s[1]-t)<ov[1]+n*1.5&&o.push(...s,i+(a-i)*Q(u,c,3),Q(u,c,4))}return o.slice(0,384)}var $={every:46,speed:21,from:280,high:44,aside:60,bend:90,birds:7};function uv(e){let t=Math.floor(e/$.every),n=(e-t*$.every)*$.speed-$.from;if(n>$.from)return null;let r=Q(t,5,1)*Math.PI*2,i=Math.cos(r),a=Math.sin(r),o=Q(t,5,4)*2-1,s=n/$.from,c=(Q(t,5,2)*2-1)*$.aside*(1-s*s)+o*$.bend*s*s,l=Math.atan2(2*s*(o*$.bend-(Q(t,5,2)*2-1)*$.aside),$.from);return{nth:t,x:i*n-a*c,y:a*n+i*c,way:[Math.cos(r+l),Math.sin(r+l)],lean:o,birds:3+Math.floor(Q(t,5,3)*($.birds-2))}}function dv(e,{rain:t,snow:n,white:r,fog:i},a=0){let o=1-Math.min(1,Math.max(0,(Math.max(t,n,r,i)-.2)/.3)),s=o*(1-a);return{butterflies:e===`day`?s:0,fireflies:e===`day`?0:s,birds:e===`night`?0:o}}var fv=1.35,pv=e=>e.toFixed(2),mv=`attribute vec2 own; uniform float time, much, high; uniform vec3 reach; ${L} ${z}
    float size(float metres) { return metres * much * smoothstep(${pv(ov[1])}, ${pv(ov[0])}, distance(position.xy, reach.xy)) * projectionMatrix[1][1] * 0.5 * high / max(${pv(60)}, gl_Position.w); }
    void shown(float px) { gl_PointSize = px; if (px < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,hv=`vec2 p = gl_PointCoord * 2.0 - 1.0;`;function gv(e){return new u({uniforms:e,vertexShader:`${mv} varying vec2 vTurn; varying float vOpen, vSoft; varying vec3 vHue;
            const vec3 hues[5] = vec3[5](vec3(0.95, 0.93, 0.86), vec3(0.93, 0.80, 0.38), vec3(0.87, 0.53, 0.27), vec3(0.50, 0.63, 0.84), vec3(0.93, 0.88, 0.72));
            void main() {
                float p = own.y * 40.0;
                vec2 at = position.xy + vec2(sin(time * 0.37 + p) * 9.0 + sin(time * 0.91 + p * 2.0) * 3.0, cos(time * 0.29 + p * 1.7) * 9.0 + sin(time * 0.83 + p * 2.6) * 3.0);
                vec3 place = vec3(at, land(at) + own.x + 1.6 * sin(time * 1.3 + p) + 0.6 * abs(sin(time * 7.0 + p)));
                ${R}
                float turn = 0.7 * sin(time * 0.61 + p * 3.0);
                vTurn = vec2(cos(turn), sin(turn)); vOpen = 0.25 + 0.75 * abs(sin(time * 8.0 + p * 5.0)); vHue = hues[int(own.y * 4.99)];
                float px = size(${pv(sv.size)});
                vSoft = clamp(3.0 / max(px, 1.0), 0.03, 0.2);
                shown(px);
            }`,fragmentShader:`varying vec2 vTurn; varying float vOpen, vSoft; varying vec3 vHue; ${B}
            void main() {
                ${hv}
                p = vec2(dot(p, vTurn), dot(p, vec2(-vTurn.y, vTurn.x)));
                // one side, seen from the root of its wings, up is positive; how far out on the upper and on the lower wing, 1 is the edge
                vec2 q = vec2(abs(p.x) / vOpen - 0.04, -p.y - 0.04);
                float r = length(q), a = atan(q.y, q.x);
                float fore = r / max(0.001, 0.98 * pow(max(0.0, cos((a - 0.62) * 1.5)), 0.55) * (1.0 - 0.10 * sin((a - 0.62) * 2.4)));
                float hind = r / max(0.001, 0.72 * sqrt(max(0.0, cos((a + 0.80) * 1.55))) * (1.0 + 0.035 * cos(a * 15.0)));
                float wing = min(fore, hind), body = length((p - vec2(0.0, 0.02)) / vec2(0.065, 0.44));
                float there = smoothstep(1.0 + vSoft, 1.0 - vSoft, min(wing, body));
                if (there < 0.05) discard;
                // dark at the edge and at the tips, with a light spot there; veins, the line where the wings meet, and a spot on the lower one
                float tip = fore < hind ? smoothstep(0.62, 0.80, r) * smoothstep(0.25, 0.75, a) : 0.0;
                float dark = max(max(0.75 * smoothstep(0.80, 0.94, wing), 0.85 * tip), max(0.35 * smoothstep(0.10, 0.0, abs(fore - hind)) * smoothstep(0.2, 0.5, r), max(0.18 * smoothstep(0.16, 0.0, abs(sin(a * 6.0))) * smoothstep(0.35, 0.6, wing), 0.45 * smoothstep(0.10, 0.07, length(q - vec2(0.30, -0.36))))));
                vec3 c = mix(vHue * (0.86 + 0.2 * smoothstep(0.9, 0.1, wing)), mix(vec3(0.27, 0.21, 0.19), vHue * 0.5, 0.25), dark);
                c = mix(c, vec3(0.97, 0.95, 0.90), tip * smoothstep(0.075, 0.045, length(q - vec2(0.60, 0.52))));
                gl_FragColor = vec4(hazed(mix(vec3(0.24, 0.18, 0.16), c, smoothstep(0.8, 1.1, body))), there);
            }`,...nc})}function _v(e){return new u({uniforms:e,vertexShader:`${mv} varying float vGlow;
            void main() {
                float p = own.y * 40.0;
                vec2 at = position.xy + vec2(sin(time * 0.23 + p) * 7.0 + sin(time * 0.61 + p * 2.0) * 2.0, cos(time * 0.19 + p * 1.7) * 7.0);
                vec3 place = vec3(at, land(at) + own.x + 1.2 * sin(time * 0.7 + p));
                ${R}
                float before = max(gl_Position.w - ${pv(cv.before)}, gl_Position.w * 0.5); // tested as if it were so much nearer: the ground must not cut its light off
                gl_Position.z = (projectionMatrix[3][2] - projectionMatrix[2][2] * before) / before * gl_Position.w;
                vGlow = smoothstep(-0.6, 0.6, sin(time * 1.1 + p * 3.0)) * (1.0 - smoothstep(320.0, 460.0, length(vSeen)));
                shown(size(${pv(cv.size)}));
            }`,fragmentShader:`varying float vGlow;
            void main() {
                ${hv}
                float far = length(p), light = 0.75 * pow(max(0.0, 1.0 - far), 2.0) + smoothstep(0.24, 0.10, far);
                gl_FragColor = vec4(mix(vec3(0.86, 0.95, 0.42), vec3(1.0, 0.96, 0.66), smoothstep(0.28, 0.08, far)), light * vGlow);
            }`,transparent:!0,depthWrite:!1,blending:2})}function ey(e){let t=()=>({...I,much:{value:0},high:{value:1}}),n=(t,n)=>(t.renderOrder=n,t.frustumCulled=t.visible=!1,e.add(t),t),r=(e,r,i)=>{let o=new v,s=new w(new Float32Array(288),3),c=new w(new Float32Array(192),2);o.setAttribute(`position`,s),o.setAttribute(`own`,c);let l=null;return{points:n(new a(o,r(t())),i),around(t,n){let r=`${Math.floor(t/e.side)},${Math.floor(n/e.side)}`;if(r===l)return;l=r;let i=lv(t,n,e);for(let e=0;e<i.length/4;e++){let[t,n,r,a]=i.slice(e*4,e*4+4);s.setXYZ(e,t,n,0),c.setXY(e,r,a)}s.needsUpdate=c.needsUpdate=!0,o.setDrawRange(0,i.length/4)}}},i=r(sv,gv,X.figure-.5),o=r(cv,_v,X.figure+2),c=av(),l=c.length/4,d=new v,f=function(e){return Array.from({length:e},(e,t)=>{let n=Math.ceil(t/2),r=t%2?1:-1,i=t*.37%1;return[r*n*7.5+3*(i-.5),n*6.5+4*(t*.61%1),3.5*Math.sin(t*2.4),i]})}($.birds);d.setAttribute(`position`,new w(new Float32Array(f.flatMap(()=>c.filter((e,t)=>t%4<3))),3)),d.setAttribute(`tone`,new w(new Float32Array(f.flatMap(()=>c.filter((e,t)=>t%4==3))),1)),d.setAttribute(`at`,new w(new Float32Array(f.flatMap(e=>Array(l).fill(e).flat())),4));let p=n(new x(d,function(e){return new u({uniforms:e,vertexShader:`attribute float tone; attribute vec4 at; uniform vec4 flock; uniform float time, much, lean; varying float vTone; varying vec3 vPlace; ${L}
            void main() {
                float p = at.w * 6.28, wing = abs(position.x), wrist = ${pv(nv)}, side = sign(position.x);
                // a few beats, then it glides with its wings a little raised; the outer half of the wing follows the inner one
                float beats = smoothstep(-0.35, 0.15, sin(time * 0.8 + p)), beat = time * 9.0 + p * 3.0;
                float inner = 0.14 + beats * 0.55 * sin(beat), outer = inner - 0.10 + beats * 0.55 * sin(beat - 1.1);
                vec3 q = position;
                if (tone > 1.5 && wing > 0.0) {
                    float within = min(wing, wrist), rest = wing - within;
                    q.x = side * (within * cos(inner) + rest * cos(outer)); q.z += within * sin(inner) + rest * sin(outer);
                }
                q.z -= beats * 0.10 * sin(beat); // the trunk rises as the wings press down
                float tilt = -0.45 * lean + 0.12 * sin(time * 0.7 + p), way = flock.w + 0.07 * sin(time * 0.5 + p * 2.0);
                q.xz = vec2(q.x * cos(tilt) + q.z * sin(tilt), q.z * cos(tilt) - q.x * sin(tilt));
                vec2 ahead = vec2(cos(way), sin(way)), right = vec2(ahead.y, -ahead.x), lead = vec2(cos(flock.w), sin(flock.w));
                vec3 place = flock.xyz + vec3(vec2(lead.y, -lead.x) * at.x - lead * at.y, at.z + 1.5 * sin(time * 0.9 + p)) + ${pv(fv)} * much * vec3(right * q.x + ahead * q.y, q.z);
                vTone = tone; vPlace = place;
                ${R}
            }`,fragmentShader:`varying float vTone; varying vec3 vPlace; ${B}
            void main() {
                // dark above, light below; the wings from below are lit through a little, darker towards their tips
                vec3 normal = normalize(cross(dFdx(vPlace), dFdy(vPlace))); // it looks towards the eye
                float under = smoothstep(0.25, -0.25, normal.z);
                vec3 back = vec3(0.27, 0.29, 0.34), belly = vec3(0.80, 0.77, 0.71);
                vec3 c = vTone < 1.5 ? mix(back, belly, smoothstep(0.35, 0.75, vTone)) : mix(mix(vec3(0.33, 0.35, 0.40), vec3(0.58, 0.57, 0.57), under), back, 0.85 * smoothstep(2.0, 2.7, vTone));
                gl_FragColor = vec4(hazed(c * (0.88 + 0.2 * max(normal.z, 0.0))), 1.0);
            }`,side:2})}({...t(),flock:{value:new s},lean:{value:0}})),X.figure-.5),m=!0,h=null;return{materials:[i.points.material,o.points.material,p.material],show(e){m=e},update({seconds:e,x:t,y:n,floor:r,daytime:a,weather:s,icy:c,high:u}){let f=dv(a,s,c?1:I.season.value.z),g=(e,t)=>(e.visible=m&&t>0,e.material.uniforms.much.value=t,e.material.uniforms.high.value=u,e.visible);g(i.points,f.butterflies)&&i.around(t,n),g(o.points,f.fireflies)&&o.around(t,n);let _=uv(e);g(p,_?f.birds:0)&&(h?.nth!==_.nth&&(h={nth:_.nth,x:t,y:n,floor:r}),p.material.uniforms.flock.value.set(h.x+_.x,h.y+_.y,h.floor+$.high,Math.atan2(_.way[1],_.way[0])),p.material.uniforms.lean.value=_.lean,d.setDrawRange(0,_.birds*l))}}}var ty=`/Drago-Go/after-release/art/map/player.svg`,ny=256,ry=320,iy=.025,ay=.8,oy=[.18,.49,.96],sy=[1,1,1],cy=[.1,.14,.12];function ly(e,t){let n=(t,n,r,i=1)=>{let a=new x(new re(t,40),function(e,t){return new u({uniforms:{...I,color:{value:new s(...e,t)}},vertexShader:`${L} ${z} void main() { vec2 at = (modelMatrix * vec4(position, 1.0)).xy; vec3 place = vec3(at, land(at) + modelMatrix[3].z); ${R} gl_Position = projectionMatrix * vec4(seen.xyz * 0.995, 1.0); }`,fragmentShader:`uniform vec4 color; ${B} void main() { gl_FragColor = vec4(airy(color.rgb, length(vSeen)), color.a); }`,side:2,transparent:!0,depthWrite:!1})}(n,i));return a.renderOrder=X.shadow+.6+r/10,a.frustumCulled=!1,e.add(a),a},r=n(2.5,cy,0,.3),a=n(5,oy,1),o=[n(4.25,sy,2),n(3.1,oy,3)];r.visible=!1;let[c,d]=ms(ny,ry),f=new S(c),p=gt(window.innerWidth,window.innerHeight).me;f.premultiplyAlpha=!0,f.minFilter=l,f.magFilter=ae;let m=new i(1,1).translate(0,.5,0),h=_l(f);h.uniforms.foot.value=iy;let g=[h,function(e,t){let n=_l(null);return n.uniforms={...e.uniforms,seen:{value:t}},n.depthFunc=6,n}(h,ay)].map(t=>{let n=new x(m,t);return n.frustumCulled=n.visible=!1,e.add(n),n}),_=new Image;return _.onload=()=>{d.drawImage(_,0,0,ny,ry),f.needsUpdate=!0;for(let e of[r,...g])e.visible=!0;for(let e of o)e.visible=!1;t()},_.src=ty,{materials:[r.material],height:p,update(e,t,n,i,s,c,l,u){a.position.set(e,t,0);for(let n of[r,...o])n.position.set(e,t,i);let d=l===null?.5:l%2/2,f=l===null?0:u?Math.abs(Math.sin(l*6)):.25+.25*Math.sin(l*2);a.scale.setScalar(1+d*1.2),a.material.uniforms.color.value.w=.35*(1-d),r.scale.setScalar(c*(1-.25*f)),h.uniforms.bounce.value.set(1,.1*f);for(let r of g)r.position.set(e,t,n),r.scale.set(p*c*ny/ry,p*c*ny/ry,p*c),r.renderOrder=X.figure+1-Math.min(.999,s/1e4)}}}var uy=ce({warmUp:()=>py});async function dy(t,n,r,{normals:a=!1,may:o=()=>!0}={}){let s=[],c=new i;a||c.deleteAttribute(`normal`);for(let i of r){if(!o())break;let r=new e;r.add(new x(c,i)),s.push(t.compileAsync(r,n)),await new Promise(e=>{setTimeout(e)})}return Promise.all(s)}var fy=({world:e,sky:t,marker:n,fliers:r})=>[[...e.materials(),pl(),ev(),...r?.materials??[]],[t,_l(null),du(null),...n.materials]];async function py(t){if(!t())return;let n=new g({canvas:document.createElement(`canvas`),powerPreference:`low-power`}),r=new e,i=new b;n.debug.checkShaderErrors=!1;try{let e=new C,[a,o]=fy({world:p0(r,{skins:e,sheet:new te,relief:fi(),still:!0}),sky:nu(e),marker:ly(r,()=>{}),fliers:ey(r)});await dy(n,i,a,{may:t}),await dy(n,i,o,{normals:!0,may:t})}finally{n.dispose(),n.forceContextLoss()}}export{N as A,mr as B,ml as C,ms as D,nu as E,tr as F,un as G,gn as H,gr as I,en as J,nn as K,or as L,fi as M,pi as N,gs as O,ur as P,pt as Q,cr as R,pl as S,I as T,_n as U,pr as V,fn as W,tn as X,ht as Y,gt as Z,pu as _,ey as a,ac as b,p0 as c,U as d,sd as f,su as g,du as h,ly as i,ho as j,hs as k,df as l,od as m,dy as n,tv as o,H as p,an as q,uy as r,X as s,fy as t,cf as u,oc as v,_l as w,cc as x,nc as y,lr as z};