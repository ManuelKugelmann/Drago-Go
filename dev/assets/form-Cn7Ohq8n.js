import{$o as e,A as t,B as n,Bn as r,C as i,Cn as a,D as o,Dn as s,E as c,F as l,I as u,In as d,J as f,Jt as p,Kt as m,L as h,Ln as g,M as _,Mn as v,N as y,O as b,On as x,P as S,R as C,S as w,W as T,Wt as E,X as D,Xt as O,Y as k,Yt as A,bn as j,dt as M,et as N,hn as P,kn as F,mn as I,mt as ee,ta as te,tn as ne,w as re,wn as L,xn as R,yt as ie,z as ae,zn as oe}from"./index-B9ueoI2i.js";import{_ as se,a as ce,c as le,d as ue,f as de,g as fe,l as pe,p as me,r as he,t as ge,y as _e}from"./marks-xh5o8Vha.js";import{t as ve}from"./ribbons-BSarshGs.js";import{t as z}from"./surroundings-DdSUlnM7.js";import{C as B,a as ye,b as be,f as xe,h as V,i as Se,m as H,n as U,o as Ce,u as we,v as Te,x as Ee}from"./dragonWingRoots-Bt1CxRe2.js";var et=`attached`,tt=1e3,nt=1001,rt=1002,it=1003,at=1004,ot=1005,st=1006,ct=1007,lt=1008,ut=1009,dt=1010,ft=1011,pt=1012,mt=1013,ht=1014,gt=1015,_t=1016,vt=1017,yt=1018,bt=1020,W=35902,xt=35899,St=1021,Ct=1022,wt=1023,Tt=1026,Et=1027,en=1028,tn=1029,nn=1030,rn=1031,an=1033,on=33776,sn=33777,cn=33778,ln=33779,un=35840,dn=35841,fn=35842,pn=35843,mn=36196,hn=37492,gn=37496,_n=37488,vn=37489,yn=37490,bn=37491,xn=37808,Sn=37809,Cn=37810,wn=37811,Tn=37812,En=37813,er=37814,tr=37815,nr=37816,rr=37817,ir=37818,ar=37819,or=37820,sr=37821,cr=36492,lr=36494,ur=36495,dr=36283,fr=36284,pr=36285,mr=36286,hr=2300,gr=2301,_r=2302,vr=2303,yr=2400,br=2401,xr=2402,Sr=3200,Cr=`srgb`,wr=`srgb-linear`,Tr=`linear`,Er=`srgb`,ei=7680,ti=7681,ni=7682,ri=35044,ii=35048,ai=2e3;function oi(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function si(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function ci(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function li(){let e=ci(`canvas`);return e.style.display=`block`,e}var ui={};function di(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function fi(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function G(...e){e=fi(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function K(...e){e=fi(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function pi(...e){let t=e.join(` `);t in ui||(ui[t]=!0,G(...e))}function mi(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var hi={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},gi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},_i=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),vi=Math.PI/180,yi=180/Math.PI;function bi(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(_i[e&255]+_i[e>>8&255]+_i[e>>16&255]+_i[e>>24&255]+`-`+_i[t&255]+_i[t>>8&255]+`-`+_i[t>>16&15|64]+_i[t>>24&255]+`-`+_i[n&63|128]+_i[n>>8&255]+`-`+_i[n>>16&255]+_i[n>>24&255]+_i[r&255]+_i[r>>8&255]+_i[r>>16&255]+_i[r>>24&255]).toLowerCase()}function xi(e,t,n){return Math.max(t,Math.min(n,e))}function Si(e,t){return(e%t+t)%t}function Ci(e,t,n){return(1-n)*e+n*t}function wi(e){return 2**Math.floor(Math.log2(e))}function Ti(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function Ei(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=Ti(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function ea(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=Ti(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var q=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=xi(this.x,e.x,t.x),this.y=xi(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=xi(this.x,e,t),this.y=xi(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xi(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(xi(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ta=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:G(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(xi(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},J=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ra.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ra.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=xi(this.x,e.x,t.x),this.y=xi(this.y,e.y,t.y),this.z=xi(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=xi(this.x,e,t),this.y=xi(this.y,e,t),this.z=xi(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xi(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return na.copy(this).projectOnVector(e),this.sub(na)}reflect(e){return this.sub(na.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(xi(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},na=new J,ra=new ta,Y=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return pi(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(ia.makeScale(e,t)),this}rotate(e){return pi(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(ia.makeRotation(-e)),this}translate(e,t){return pi(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(ia.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ia=new Y,aa=new Y().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),oa=new Y().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),sa=function(){let e={enabled:!0,workingColorSpace:wr,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=ca(e.r),e.g=ca(e.g),e.b=ca(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=la(e.r),e.g=la(e.g),e.b=la(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Tr:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[wr]:{primaries:t,whitePoint:r,transfer:Tr,toXYZ:aa,fromXYZ:oa,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Cr},outputColorSpaceConfig:{drawingBufferColorSpace:Cr}},[Cr]:{primaries:t,whitePoint:r,transfer:Er,toXYZ:aa,fromXYZ:oa,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Cr}}}),e}();function ca(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function la(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var ua,da=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ua===void 0&&(ua=ci(`canvas`)),ua.width=e.width,ua.height=e.height;let t=ua.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ua}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=ci(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=ca(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(ca(t[e]/255)*255):t[e]=ca(t[e]);return{data:t,width:e.width,height:e.height}}return G(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},fa=0,pa=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:fa++}),this.uuid=bi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(ma(r[t].image)):e.push(ma(r[t]))}else e=ma(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function ma(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?da.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(G(`Texture: Unable to serialize Texture.`),{})}var ha=0,ga=new J,_a=class e extends gi{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=nt,i=nt,a=st,o=lt,s=wt,c=ut,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ha++}),this.uuid=bi(),this.name=``,this.source=new pa(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new q(0,0),this.repeat=new q(1,1),this.center=new q(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Y,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ga).x}get height(){return this.source.getSize(ga).y}get depth(){return this.source.getSize(ga).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){G(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?G(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case tt:e.x-=Math.floor(e.x);break;case nt:e.x=e.x<0?0:1;break;case rt:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case tt:e.y-=Math.floor(e.y);break;case nt:e.y=e.y<0?0:1;break;case rt:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};_a.DEFAULT_IMAGE=null,_a.DEFAULT_MAPPING=300,_a.DEFAULT_ANISOTROPY=1;var X=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=xi(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=xi(this.x,e.x,t.x),this.y=xi(this.y,e.y,t.y),this.z=xi(this.z,e.z,t.z),this.w=xi(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=xi(this.x,e,t),this.y=xi(this.y,e,t),this.z=xi(this.z,e,t),this.w=xi(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xi(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},va=class extends gi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:st,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new X(0,0,e,t),this.scissorTest=!1,this.viewport=new X(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new _a({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:st,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new pa(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},ya=class extends va{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ba=class extends _a{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=it,this.minFilter=it,this.wrapR=nt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},xa=class extends _a{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=it,this.minFilter=it,this.wrapR=nt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Sa=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Ca.setFromMatrixColumn(e,0).length(),i=1/Ca.setFromMatrixColumn(e,1).length(),a=1/Ca.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ta,e,Ea)}lookAt(e,t,n){let r=this.elements;return no.subVectors(e,t),no.lengthSq()===0&&(no.z=1),no.normalize(),eo.crossVectors(n,no),eo.lengthSq()===0&&(Math.abs(n.z)===1?no.x+=1e-4:no.z+=1e-4,no.normalize(),eo.crossVectors(n,no)),eo.normalize(),to.crossVectors(no,eo),r[0]=eo.x,r[4]=to.x,r[8]=no.x,r[1]=eo.y,r[5]=to.y,r[9]=no.y,r[2]=eo.z,r[6]=to.z,r[10]=no.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Ca.set(r[0],r[1],r[2]).length(),o=Ca.set(r[4],r[5],r[6]).length(),s=Ca.set(r[8],r[9],r[10]).length();i<0&&(a=-a),wa.copy(this);let c=1/a,l=1/o,u=1/s;return wa.elements[0]*=c,wa.elements[1]*=c,wa.elements[2]*=c,wa.elements[4]*=l,wa.elements[5]*=l,wa.elements[6]*=l,wa.elements[8]*=u,wa.elements[9]*=u,wa.elements[10]*=u,t.setFromRotationMatrix(wa),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=ai,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=ai,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Ca=new J,wa=new Sa,Ta=new J(0,0,0),Ea=new J(1,1,1),eo=new J,to=new J,no=new J,ro=new Sa,io=new ta,ao=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(xi(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-xi(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(xi(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-xi(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(xi(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-xi(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:G(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ro.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ro,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return io.setFromEuler(this),this.setFromQuaternion(io,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ao.DEFAULT_ORDER=`XYZ`;var oo=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},so=0,co=new J,lo=new ta,uo=new Sa,fo=new J,po=new J,mo=new J,ho=new ta,go=new J(1,0,0),_o=new J(0,1,0),vo=new J(0,0,1),yo={type:`added`},bo={type:`removed`},xo={type:`childadded`,child:null},So={type:`childremoved`,child:null},Co=!0,wo=!0,To=class e extends gi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:so++}),this.uuid=bi(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new J,n=new ao,r=new ta,i=new J(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Sa},normalMatrix:{value:new Y}}),this.matrix=new Sa,this.matrixWorld=new Sa,this.matrixAutoUpdate=Co,this.matrixWorldAutoUpdate=wo,this.matrixWorldNeedsUpdate=!1,this.layers=new oo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return lo.setFromAxisAngle(e,t),this.quaternion.multiply(lo),this}rotateOnWorldAxis(e,t){return lo.setFromAxisAngle(e,t),this.quaternion.premultiply(lo),this}rotateX(e){return this.rotateOnAxis(go,e)}rotateY(e){return this.rotateOnAxis(_o,e)}rotateZ(e){return this.rotateOnAxis(vo,e)}translateOnAxis(e,t){return co.copy(e).applyQuaternion(this.quaternion),this.position.add(co.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(go,e)}translateY(e){return this.translateOnAxis(_o,e)}translateZ(e){return this.translateOnAxis(vo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(uo.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?fo.copy(e):fo.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),po.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?uo.lookAt(po,fo,this.up):uo.lookAt(fo,po,this.up),this.quaternion.setFromRotationMatrix(uo),r&&(uo.extractRotation(r.matrixWorld),lo.setFromRotationMatrix(uo),this.quaternion.premultiply(lo.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(K(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(yo),xo.child=e,this.dispatchEvent(xo),xo.child=null):K(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(bo),So.child=e,this.dispatchEvent(So),So.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),uo.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),uo.multiply(e.parent.matrixWorld)),e.applyMatrix4(uo),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(yo),xo.child=e,this.dispatchEvent(xo),xo.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(po,e,mo),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(po,ho,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return pi(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),Co}static set DEFAULT_MATRIX_AUTO_UPDATE(e){pi(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),Co=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return pi(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),wo}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){pi(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),wo=e}};To.DEFAULT_UP=new J(0,1,0);var Eo=class extends To{constructor(){super(),this.isGroup=!0,this.type=`Group`}},es={type:`move`},ts=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Eo,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Eo,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new J,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new J),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Eo,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new J,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new J,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(es)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Eo;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ns={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},rs={h:0,s:0,l:0},is={h:0,s:0,l:0};function as(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var os=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Cr){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,sa.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=sa.workingColorSpace){return this.r=e,this.g=t,this.b=n,sa.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=sa.workingColorSpace){if(e=Si(e,1),t=xi(t,0,1),n=xi(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=as(i,r,e+1/3),this.g=as(i,r,e),this.b=as(i,r,e-1/3)}return sa.colorSpaceToWorking(this,r),this}setStyle(e,t=Cr){function n(t){t!==void 0&&parseFloat(t)<1&&G(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:G(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);G(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Cr){let n=ns[e.toLowerCase()];return n===void 0?G(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ca(e.r),this.g=ca(e.g),this.b=ca(e.b),this}copyLinearToSRGB(e){return this.r=la(e.r),this.g=la(e.g),this.b=la(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Cr){return sa.workingToColorSpace(ss.copy(this),e),Math.round(xi(ss.r*255,0,255))*65536+Math.round(xi(ss.g*255,0,255))*256+Math.round(xi(ss.b*255,0,255))}getHexString(e=Cr){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=sa.workingColorSpace){sa.workingToColorSpace(ss.copy(this),t);let n=ss.r,r=ss.g,i=ss.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=sa.workingColorSpace){return sa.workingToColorSpace(ss.copy(this),t),e.r=ss.r,e.g=ss.g,e.b=ss.b,e}getStyle(e=Cr){sa.workingToColorSpace(ss.copy(this),e);let t=ss.r,n=ss.g,r=ss.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(rs),this.setHSL(rs.h+e,rs.s+t,rs.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(rs),e.getHSL(is),rs.s===0&&(rs.h=is.h),is.s===0&&(is.h=rs.h);let n=Ci(rs.h,is.h,t),r=Ci(rs.s,is.s,t),i=Ci(rs.l,is.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ss=new os;os.NAMES=ns;var cs=class extends To{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ao,this.environmentIntensity=1,this.environmentRotation=new ao,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ls=new J,us=new J,ds=new J,fs=new J,ps=new J,ms=new J,hs=new J,gs=new J,_s=new J,vs=new J,ys=new X,bs=new X,xs=new X,Ss=class e{constructor(e=new J,t=new J,n=new J){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),ls.subVectors(e,t),r.cross(ls);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){ls.subVectors(r,t),us.subVectors(n,t),ds.subVectors(e,t);let a=ls.dot(ls),o=ls.dot(us),s=ls.dot(ds),c=us.dot(us),l=us.dot(ds),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,fs)!==null&&fs.x>=0&&fs.y>=0&&fs.x+fs.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,fs)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,fs.x),s.addScaledVector(a,fs.y),s.addScaledVector(o,fs.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ys.setScalar(0),bs.setScalar(0),xs.setScalar(0),ys.fromBufferAttribute(e,t),bs.fromBufferAttribute(e,n),xs.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ys,i.x),a.addScaledVector(bs,i.y),a.addScaledVector(xs,i.z),a}static isFrontFacing(e,t,n,r){return ls.subVectors(n,t),us.subVectors(e,t),ls.cross(us).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ls.subVectors(this.c,this.b),us.subVectors(this.a,this.b),ls.cross(us).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;ps.subVectors(r,n),ms.subVectors(i,n),gs.subVectors(e,n);let s=ps.dot(gs),c=ms.dot(gs);if(s<=0&&c<=0)return t.copy(n);_s.subVectors(e,r);let l=ps.dot(_s),u=ms.dot(_s);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(ps,a);vs.subVectors(e,i);let f=ps.dot(vs),p=ms.dot(vs);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(ms,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return hs.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(hs,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(ps,a).addScaledVector(ms,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Cs=class{constructor(e=new J(1/0,1/0,1/0),t=new J(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ts.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ts.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ts.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Ts):Ts.fromBufferAttribute(r,t),Ts.applyMatrix4(e.matrixWorld),this.expandByPoint(Ts);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Es.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Es.copy(e.boundingBox)),Es.applyMatrix4(e.matrixWorld),this.union(Es)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,Ts),Ts.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(oc),sc.subVectors(this.max,oc),ec.subVectors(e.a,oc),tc.subVectors(e.b,oc),nc.subVectors(e.c,oc),!dc(uc,ec,tc,nc,sc)))return!1;rc.subVectors(tc,ec),ic.subVectors(nc,tc),ac.subVectors(ec,nc);let t=[0,-rc.z,rc.y,0,-ic.z,ic.y,0,-ac.z,ac.y,rc.z,0,-rc.x,ic.z,0,-ic.x,ac.z,0,-ac.x,-rc.y,rc.x,0,-ic.y,ic.x,0,-ac.y,ac.x,0];return dc(t,ec,tc,nc,sc)?(cc.crossVectors(rc,ic),t=[cc.x,cc.y,cc.z],dc(t,ec,tc,nc,sc)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ts).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ts).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(ws[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ws[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ws[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ws[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ws[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ws[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ws[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ws[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ws)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ws=[new J,new J,new J,new J,new J,new J,new J,new J],Ts=new J,Es=new Cs,ec=new J,tc=new J,nc=new J,rc=new J,ic=new J,ac=new J,oc=new J,sc=new J,cc=new J,lc=new J,uc=[1,0,0,0,1,0,0,0,1];function dc(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){lc.fromArray(e,a);let o=i.x*Math.abs(lc.x)+i.y*Math.abs(lc.y)+i.z*Math.abs(lc.z),s=t.dot(lc),c=n.dot(lc),l=r.dot(lc);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var fc=new J,pc=new q,mc=0,hc=class extends gi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:mc++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=ri,this.updateRanges=[],this.gpuType=gt,this.version=0,this._normalizationScale=e===void 0?void 0:Ti(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)pc.fromBufferAttribute(this,t),pc.applyMatrix3(e),this.setXY(t,pc.x,pc.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)fc.fromBufferAttribute(this,t),fc.applyMatrix3(e),this.setXYZ(t,fc.x,fc.y,fc.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)fc.fromBufferAttribute(this,t),fc.applyMatrix4(e),this.setXYZ(t,fc.x,fc.y,fc.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)fc.fromBufferAttribute(this,t),fc.applyNormalMatrix(e),this.setXYZ(t,fc.x,fc.y,fc.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)fc.fromBufferAttribute(this,t),fc.transformDirection(e),this.setXYZ(t,fc.x,fc.y,fc.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?Ei(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ea(e,this.array):Math.round(e*t)}},gc=class extends hc{constructor(e,t,n){super(new Uint16Array(e),t,n)}},_c=class extends hc{constructor(e,t,n){super(new Uint32Array(e),t,n)}},vc=class extends hc{constructor(e,t,n){super(new Float32Array(e),t,n)}},yc=new Cs,bc=new J,xc=new J,Sc=class{constructor(e=new J,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?yc.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;bc.subVectors(e,this.center);let t=bc.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(bc,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(xc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(bc.copy(e.center).add(xc)),this.expandByPoint(bc.copy(e.center).sub(xc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Cc=0,wc=new Sa,Tc=new To,Ec=new J,el=new Cs,tl=new Cs,nl=new J,rl=new J,il=new J,al=class e extends gi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Cc++}),this.uuid=bi(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(oi(e)?_c:gc)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Y().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return wc.makeRotationFromQuaternion(e),this.applyMatrix4(wc),this}rotateX(e){return wc.makeRotationX(e),this.applyMatrix4(wc),this}rotateY(e){return wc.makeRotationY(e),this.applyMatrix4(wc),this}rotateZ(e){return wc.makeRotationZ(e),this.applyMatrix4(wc),this}translate(e,t,n){return wc.makeTranslation(e,t,n),this.applyMatrix4(wc),this}scale(e,t,n){return wc.makeScale(e,t,n),this.applyMatrix4(wc),this}lookAt(e){return Tc.lookAt(e),Tc.updateMatrix(),this.applyMatrix4(Tc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ec).negate(),this.translate(Ec.x,Ec.y,Ec.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new vc(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&G(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Cs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)K(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new J(-1/0,-1/0,-1/0),new J(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];el.setFromBufferAttribute(n),this.morphTargetsRelative?(rl.addVectors(this.boundingBox.min,el.min),il.addVectors(this.boundingBox.max,el.max),this.boundingBox.expandByPoint(rl),this.boundingBox.expandByPoint(il)):(this.boundingBox.expandByPoint(el.min),this.boundingBox.expandByPoint(el.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&K(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Sc);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)K(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new J,1/0);else if(e){let n=this.boundingSphere.center;if(el.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];tl.setFromBufferAttribute(n),this.morphTargetsRelative?(rl.addVectors(el.min,tl.min),il.addVectors(el.max,tl.max),el.expandByPoint(rl),el.expandByPoint(il)):(el.expandByPoint(tl.min),el.expandByPoint(tl.max))}el.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)nl.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(nl));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)nl.fromBufferAttribute(a,t),o&&(Ec.fromBufferAttribute(e,t),nl.add(Ec)),r=Math.max(r,n.distanceToSquared(nl))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&K(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){K(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new hc(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new J,s[e]=new J;let l=new J,u=new J,d=new J,f=new q,p=new q,m=new q,h=new J,g=new J;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new J,b=new J,x=new J,S=new J;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new hc(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new J,i=new J,a=new J,o=new J,s=new J,c=new J,l=new J,u=new J;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)nl.fromBufferAttribute(e,t),nl.normalize(),e.setXYZ(t,nl.x,nl.y,nl.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new hc(a,r,i)}if(this.index===null)return G(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ol=new J,sl=new J,cl=new Y,ll=class{constructor(e=new J(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ol.subVectors(n,t).cross(sl.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(ol),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||cl.getNormalMatrix(e),r=this.coplanarPoint(ol).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},ul=0,dl=class extends gi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ul++}),this.uuid=bi(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new os(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ei,this.stencilZFail=ei,this.stencilZPass=ei,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){G(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?G(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new os().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new ll().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new q().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new q().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},fl=new J,pl=new J,ml=new J,hl=new J,gl=class{constructor(e=new J,t=new J(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,fl)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=fl.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(fl.copy(this.origin).addScaledVector(this.direction,t),fl.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){pl.copy(e).add(t).multiplyScalar(.5),ml.copy(t).sub(e).normalize(),hl.copy(this.origin).sub(pl);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ml),o=hl.dot(this.direction),s=-hl.dot(ml),c=hl.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(pl).addScaledVector(ml,d),f}intersectSphere(e,t){if(e.radius<0)return null;fl.subVectors(e.center,this.origin);let n=fl.dot(this.direction),r=fl.dot(fl)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,fl)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,ee=T-P*D,te=E-F*D,ne=O-P*A,re=k-F*A,L=j-P*N,R=M-F*N,ie=L*re-R*ne,ae=ee*R-te*L,oe=ne*te-re*ee;if(r){if(ie<0||ae<0||oe<0)return null}else if((ie<0||ae<0||oe<0)&&(ie>0||ae>0||oe>0))return null;let se=ie+ae+oe;if(se===0)return null;let ce=I*(ie*D+ae*A+oe*N);return(se>0?ce<0:ce>0)?null:this.at(ce/se,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},_l=class extends dl{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new os(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ao,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},vl=new Sa,yl=new gl,bl=new Sc,xl=new J,Sl=new J,Cl=new J,wl=new J,Tl=new J,El=new J,eu=new J,tu=new q,nu=new q,ru=new q,iu=new X,au=new X,ou=new J,su=new J,cu=class extends To{constructor(e=new al,t=new _l){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){au.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(iu.fromBufferAttribute(a[e],t),o?au.addScaledVector(iu,r):au.addScaledVector(iu.sub(n),r))}n.add(au)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),bl.copy(n.boundingSphere),bl.applyMatrix4(i),yl.copy(e.ray).recast(e.near),bl.containsPoint(yl.origin)===!1&&(yl.intersectSphere(bl,xl)===null||yl.origin.distanceToSquared(xl)>(e.far-e.near)**2)||(vl.copy(i).invert(),yl.copy(e.ray).applyMatrix4(vl),(n.boundingBox===null||yl.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,yl)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=uu(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=uu(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=uu(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=uu(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function lu(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;su.copy(s),su.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(su);return c<n.near||c>n.far?null:{distance:c,point:su.clone(),object:e}}function uu(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,Sl),e.getVertexAttribute(`position`,c,Cl),e.getVertexAttribute(`position`,l,wl);let u=lu(e,t,n,r,Sl,Cl,wl,ou);if(u){let t=new J;Ss.getBarycoord(ou,Sl,Cl,wl,t),i&&(e.getVertexAttribute(`uv`,s,tu),e.getVertexAttribute(`uv`,c,nu),e.getVertexAttribute(`uv`,l,ru),u.uv=new q().addScaledVector(tu,t.x).addScaledVector(nu,t.y).addScaledVector(ru,t.z)),a&&(e.getVertexAttribute(`uv1`,s,tu),e.getVertexAttribute(`uv1`,c,nu),e.getVertexAttribute(`uv1`,l,ru),u.uv1=new q().addScaledVector(tu,t.x).addScaledVector(nu,t.y).addScaledVector(ru,t.z)),o&&(e.getVertexAttribute(`normal`,s,Tl),e.getVertexAttribute(`normal`,c,El),e.getVertexAttribute(`normal`,l,eu),u.normal=new J().addScaledVector(Tl,t.x).addScaledVector(El,t.y).addScaledVector(eu,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new J,materialIndex:0};Ss.getNormal(Sl,Cl,wl,n.normal),u.face=n,u.barycoord=t}return u}var du=new X,fu=new X,pu=new X,mu=new X,hu=new X,gu=new J,_u=new Sc,vu=new Sa,yu=new gl,bu=class extends cu{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=et,this.bindMatrix=new Sa,this.bindMatrixInverse=new Sa,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Cs),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,gu),this.boundingBox.expandByPoint(gu)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Sc),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,gu),this.boundingSphere.expandByPoint(gu)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),_u.copy(this.boundingSphere),_u.applyMatrix4(r),e.ray.intersectsSphere(_u)!==!1&&(vu.copy(r).invert(),yu.copy(e.ray).applyMatrix4(vu),this.boundingBox===null||yu.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,yu))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e===`position`?this.applyBoneTransform(t,n):(e===`normal`||e===`tangent`)&&(hu.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,hu),n.x=hu.x,n.y=hu.y,n.z=hu.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new X,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():G(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;fu.fromBufferAttribute(r.attributes.skinIndex,e),pu.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(du.copy(t),t.set(0,0,0,0)):(du.set(t.x,t.y,t.z,1),t.set(0,0,0)),du.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=pu.getComponent(e);if(r!==0){let i=fu.getComponent(e);mu.copy(du).applyMatrix4(n.boneInverses[i]).applyMatrix4(n.bones[i].matrixWorld),t.addScaledVector(mu,r)}}return t.isVector4&&(t.w=du.w),t.applyMatrix4(this.bindMatrixInverse)}},xu=class extends To{constructor(){super(),this.isBone=!0,this.type=`Bone`}},Su=class extends _a{constructor(e=null,t=1,n=1,r,i,a,o,s,c=it,l=it,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Cu=new Sa,wu=new Sa,Tu=class e{constructor(e=[],t=[]){this.uuid=bi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){G(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new Sa)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new Sa;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:wu;Cu.multiplyMatrices(i,t[r]),Cu.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Su(t,e,e,wt,gt);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(G(`Skeleton: No bone found with UUID:`,r),i=new xu),this.bones.push(i),this.boneInverses.push(new Sa().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},Eu=class extends hc{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ed=new Sa,td=new Sa,nd=[],rd=new Cs,id=new Sa,ad=new cu,od=new Sc,sd=class extends cu{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Eu(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,id)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Cs),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ed),rd.copy(e.boundingBox).applyMatrix4(ed),this.boundingBox.union(rd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Sc),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ed),od.copy(e.boundingSphere).applyMatrix4(ed),this.boundingSphere.union(od)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(ad.geometry=this.geometry,ad.material=this.material,ad.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),od.copy(this.boundingSphere),od.applyMatrix4(n),e.ray.intersectsSphere(od)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ed),td.multiplyMatrices(n,ed),ad.matrixWorld=td,ad.raycast(e,nd);for(let e=0,n=nd.length;e<n;e++){let n=nd[e];n.instanceId=i,n.object=this,t.push(n)}nd.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Eu(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Su(new Float32Array(r*this.count),r,this.count,en,gt));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},cd=new Sc,ld=new q(.5,.5),ud=new J,dd=class{constructor(e=new ll,t=new ll,n=new ll,r=new ll,i=new ll,a=new ll){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ai,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),cd.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),cd.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(cd)}intersectsSprite(e){return cd.center.set(0,0,0),cd.radius=.7071067811865476+ld.distanceTo(e.center),cd.applyMatrix4(e.matrixWorld),this.intersectsSphere(cd)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(ud.x=r.normal.x>0?e.max.x:e.min.x,ud.y=r.normal.y>0?e.max.y:e.min.y,ud.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(ud)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},fd=new Sa,pd=class e{constructor(){this.coordinateSystem=ai,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];fd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new dd),n[e].setFromProjectionMatrix(fd,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new dd),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},md=class extends dl{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new os(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},hd=new Sa,gd=new gl,_d=new Sc,vd=new J,yd=class extends To{constructor(e=new al,t=new md){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),_d.copy(n.boundingSphere),_d.applyMatrix4(r),_d.radius+=i,e.ray.intersectsSphere(_d)===!1)return;hd.copy(r).invert(),gd.copy(e.ray).applyMatrix4(hd);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);vd.fromBufferAttribute(l,n),bd(vd,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)vd.fromBufferAttribute(l,a),bd(vd,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function bd(e,t,n,r,i,a,o){let s=gd.distanceSqToPoint(e);if(s<n){let n=new J;gd.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var xd=class extends _a{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Sd=class extends _a{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Cd=class extends _a{constructor(e,t,n=ht,r,i,a,o=it,s=it,c,l=Tt,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new pa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},wd=class extends Cd{constructor(e,t=ht,n=301,r,i,a=it,o=it,s,c=Tt){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Td=class extends _a{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ed=class e extends al{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new vc(c,3)),this.setAttribute(`normal`,new vc(l,3)),this.setAttribute(`uv`,new vc(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new J;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},ef=class e extends al{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new J,l=new q;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new vc(a,3)),this.setAttribute(`normal`,new vc(o,3)),this.setAttribute(`uv`,new vc(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},tf=class e extends al{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new J,r=new J,i=new J;for(let a=0;a<t.length;a+=3)l(t[a+0],n),l(t[a+1],r),l(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new J;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new J;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=f(e)/2/Math.PI+.5,r=p(e)/Math.PI+.5;a.push(n,1-r)}u(),s()}(),this.setAttribute(`position`,new vc(i,3)),this.setAttribute(`normal`,new vc(i.slice(),3)),this.setAttribute(`uv`,new vc(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(c(a[e][n+1]),c(a[e+1][n]),c(a[e][n])):(c(a[e][n+1]),c(a[e+1][n+1]),c(a[e+1][n]))}}function s(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function c(e){i.push(e.x,e.y,e.z)}function l(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function u(){let e=new J,t=new J,n=new J,r=new J,o=new q,s=new q,c=new q;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=f(r);d(o,u+0,e,p),d(s,u+2,t,p),d(c,u+4,n,p)}}function d(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function f(e){return Math.atan2(e.z,-e.x)}function p(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},nf=class e extends al{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new vc(p,3)),this.setAttribute(`normal`,new vc(m,3)),this.setAttribute(`uv`,new vc(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},rf=class e extends al{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new J,d=new J,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new vc(p,3)),this.setAttribute(`normal`,new vc(m,3)),this.setAttribute(`uv`,new vc(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},af=class e extends tf{constructor(e=1,t=0){super([1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],[2,1,0,0,3,2,1,3,0,2,3,1],e,t),this.type=`TetrahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}};function of(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(cf(i))i.isRenderTargetTexture?(G(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(cf(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function sf(e){let t={};for(let n=0;n<e.length;n++){let r=of(e[n]);for(let e in r)t[e]=r[e]}return t}function cf(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function lf(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function uf(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:sa.workingColorSpace}var df={clone:of,merge:sf},ff=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,pf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,mf=class extends dl{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ff,this.fragmentShader=pf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=of(e.uniforms),this.uniformsGroups=lf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new os().setHex(r.value);break;case`v2`:this.uniforms[n].value=new q().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new J().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new X().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Y().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Sa().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},hf=class extends mf{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},gf=class extends dl{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Sr,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},_f=class extends dl{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function vf(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function yf(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var bf=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},xf=class extends bf{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:yr,endingEnd:yr}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case br:i=e,o=2*t-n;break;case xr:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case br:a=e,s=2*n-t;break;case xr:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Sf=class extends bf{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Cf=class extends bf{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},wf=class extends bf{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=ep(n,t,g,y,r);i[p]=Tf(x,o,_,b,m)}return i}};function Tf(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Ef(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function ep(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Tf(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Ef(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var tp=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=vf(t,this.TimeBufferType),this.values=vf(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:vf(e.times,Array),values:vf(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),yf(e.settings)&&(n.settings={inTangents:vf(e.settings.inTangents,Array),outTangents:vf(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Cf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Sf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new xf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new wf(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case hr:t=this.InterpolantFactoryMethodDiscrete;break;case gr:t=this.InterpolantFactoryMethodLinear;break;case _r:t=this.InterpolantFactoryMethodSmooth;break;case vr:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return G(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return hr;case this.InterpolantFactoryMethodLinear:return gr;case this.InterpolantFactoryMethodSmooth:return _r;case this.InterpolantFactoryMethodBezier:return vr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;yf(this.settings)&&(np(this.settings.inTangents,e),np(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;yf(this.settings)&&(rp(this.settings.inTangents,e),rp(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(K(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(K(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){K(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){K(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&si(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){K(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===_r,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,yf(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function np(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function rp(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}tp.prototype.ValueTypeName=``,tp.prototype.TimeBufferType=Float32Array,tp.prototype.ValueBufferType=Float32Array,tp.prototype.DefaultInterpolation=gr;var ip=class extends tp{constructor(e,t,n){super(e,t,n)}};ip.prototype.ValueTypeName=`bool`,ip.prototype.ValueBufferType=Array,ip.prototype.DefaultInterpolation=hr,ip.prototype.InterpolantFactoryMethodLinear=void 0,ip.prototype.InterpolantFactoryMethodSmooth=void 0;var ap=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}};ap.prototype.ValueTypeName=`color`;var op=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}};op.prototype.ValueTypeName=`number`;var sp=class extends bf{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)ta.slerpFlat(i,0,a,c-o,a,c,s);return i}},cp=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new sp(this.times,this.values,this.getValueSize(),e)}};cp.prototype.ValueTypeName=`quaternion`,cp.prototype.InterpolantFactoryMethodSmooth=void 0;var lp=class extends tp{constructor(e,t,n){super(e,t,n)}};lp.prototype.ValueTypeName=`string`,lp.prototype.ValueBufferType=Array,lp.prototype.DefaultInterpolation=hr,lp.prototype.InterpolantFactoryMethodLinear=void 0,lp.prototype.InterpolantFactoryMethodSmooth=void 0;var up=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}};up.prototype.ValueTypeName=`vector`;var dp={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(fp(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!fp(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function fp(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var pp=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},mp=class{constructor(e){this.manager=e===void 0?pp:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};mp.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var hp=new WeakMap,gp=class extends mp{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=dp.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=hp.get(a);e===void 0&&(e=[],hp.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=ci(`img`);function s(){l(),t&&t(this);let n=hp.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}hp.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),dp.remove(`image:${e}`);let n=hp.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}hp.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),dp.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},_p=class extends mp{constructor(e){super(e)}load(e,t,n,r){let i=new _a,a=new gp(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},vp=new J,yp=new ta,bp=new J,xp=class extends To{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Sa,this.projectionMatrix=new Sa,this.projectionMatrixInverse=new Sa,this.coordinateSystem=ai,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(vp,yp,bp),bp.x===1&&bp.y===1&&bp.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(vp,yp,bp.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(vp,yp,bp),bp.x===1&&bp.y===1&&bp.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(vp,yp,bp.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},Sp=new J,Cp=new q,wp=new q,Tp=class extends xp{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=yi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(vi*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return yi*2*Math.atan(Math.tan(vi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Sp.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Sp.x,Sp.y).multiplyScalar(-e/Sp.z),Sp.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Sp.x,Sp.y).multiplyScalar(-e/Sp.z)}getViewSize(e,t){return this.getViewBounds(e,Cp,wp),t.subVectors(wp,Cp)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(vi*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ep=class extends xp{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},em=class extends al{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},tm=-90,nm=1,rm=class extends To{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Tp(tm,nm,e,t);r.layers=this.layers,this.add(r);let i=new Tp(tm,nm,e,t);i.layers=this.layers,this.add(i);let a=new Tp(tm,nm,e,t);a.layers=this.layers,this.add(a);let o=new Tp(tm,nm,e,t);o.layers=this.layers,this.add(o);let s=new Tp(tm,nm,e,t);s.layers=this.layers,this.add(s);let c=new Tp(tm,nm,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},im=class extends Tp{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},am=RegExp(`[\\[\\]\\.:\\/]`,`g`),om=`[^\\[\\]\\.:\\/]`,sm=`((?:WC+[\\/:])*)`.replace(`WC`,om),cm=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,om),lm=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,om),um=RegExp(`^`+sm+`([^\\[\\]:\\/]+)?`+cm+lm+`$`),dm=[`material`,`materials`,`bones`,`map`],fm=[`__proto__`,`constructor`,`prototype`],pm=class{constructor(e,t,n){let r=n||mm.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},mm=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(am,``)}static parseTrackName(e){let t=um.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);dm.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){G(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(fm.includes(r)||fm.includes(n.objectIndex)||fm.includes(i)||fm.includes(a)){K(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){K(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){K(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){K(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){K(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){K(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){K(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){K(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){K(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){K(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){K(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){K(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};mm.Composite=pm,mm.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},mm.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},mm.prototype.GetterByBindingType=[mm.prototype._getValue_direct,mm.prototype._getValue_array,mm.prototype._getValue_arrayElement,mm.prototype._getValue_toArray],mm.prototype.SetterByBindingTypeAndVersioning=[[mm.prototype._setValue_direct,mm.prototype._setValue_direct_setNeedsUpdate,mm.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[mm.prototype._setValue_array,mm.prototype._setValue_array_setNeedsUpdate,mm.prototype._setValue_array_setMatrixWorldNeedsUpdate],[mm.prototype._setValue_arrayElement,mm.prototype._setValue_arrayElement_setNeedsUpdate,mm.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[mm.prototype._setValue_fromArray,mm.prototype._setValue_fromArray_setNeedsUpdate,mm.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function hm(e,t,n,r){let i=gm(r);switch(n){case St:return e*t;case en:case tn:return e*t/i.components*i.byteLength;case nn:case rn:return e*t*2/i.components*i.byteLength;case Ct:return e*t*3/i.components*i.byteLength;case wt:case an:return e*t*4/i.components*i.byteLength;case on:case sn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case cn:case ln:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case dn:case pn:return Math.max(e,16)*Math.max(t,8)/4;case un:case fn:return Math.max(e,8)*Math.max(t,8)/2;case mn:case hn:case _n:case vn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case gn:case yn:case bn:case xn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Sn:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case Cn:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case wn:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Tn:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case En:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case er:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case tr:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case nr:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case rr:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case ir:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case ar:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case or:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case sr:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case cr:case lr:case ur:return Math.ceil(e/4)*Math.ceil(t/4)*16;case dr:case fr:return Math.ceil(e/4)*Math.ceil(t/4)*8;case pr:case mr:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function gm(e){switch(e){case ut:case dt:return{byteLength:1,components:1};case pt:case ft:case _t:return{byteLength:2,components:1};case vt:case yt:return{byteLength:2,components:4};case ht:case mt:case gt:return{byteLength:4,components:1};case W:case xt:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?G(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function _m(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function vm(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var Z={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},ym=class extends ya{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new xd(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ed(5,5,5),i=new mf({name:`CubemapFromEquirect`,uniforms:of(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new cu(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=st),new rm(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},bm=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new rm(1,10,null),this._boxMesh=new cu(new Ed(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=wm(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Cm(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=wm(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Cm(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function xm(e,t,n){return new ym(e,{minFilter:lt,generateMipmaps:t,type:_t,colorSpace:wr,depthBuffer:n})}function Sm(e,t,n){return new mf({name:e,uniforms:t,vertexShader:Z.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Cm(e){return Sm(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function wm(e){return Sm(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Tm=256,Em=256,eh=512,th=class{constructor(e){this._cubeMapGenerator=new bm(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(wi(6/i),16),Tm),o=Math.min(2*a,Em),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=xm(a,!1,!1),n.texture.minFilter=st);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=nh());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(wi(n),Em),eh);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=xm(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function nh(){return Sm(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Q={common:{diffuse:{value:new os(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new Y},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Y}},envmap:{envMap:{value:null},envMapRotation:{value:new Y},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Y}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Y}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Y},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Y},normalScale:{value:new q(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Y},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Y}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Y}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Y}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new os(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new os(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0},uvTransform:{value:new Y}},sprite:{diffuse:{value:new os(0xffffff)},opacity:{value:1},center:{value:new q(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Y},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0}}},rh={basic:{uniforms:sf([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:Z.meshbasic_vert,fragmentShader:Z.meshbasic_frag},lambert:{uniforms:sf([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new os(0)},envMapIntensity:{value:1}}]),vertexShader:Z.meshlambert_vert,fragmentShader:Z.meshlambert_frag},phong:{uniforms:sf([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new os(0)},specular:{value:new os(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Z.meshphong_vert,fragmentShader:Z.meshphong_frag},standard:{uniforms:sf([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new os(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag},toon:{uniforms:sf([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new os(0)}}]),vertexShader:Z.meshtoon_vert,fragmentShader:Z.meshtoon_frag},matcap:{uniforms:sf([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:Z.meshmatcap_vert,fragmentShader:Z.meshmatcap_frag},points:{uniforms:sf([Q.points,Q.fog]),vertexShader:Z.points_vert,fragmentShader:Z.points_frag},dashed:{uniforms:sf([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Z.linedashed_vert,fragmentShader:Z.linedashed_frag},depth:{uniforms:sf([Q.common,Q.displacementmap]),vertexShader:Z.depth_vert,fragmentShader:Z.depth_frag},normal:{uniforms:sf([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:Z.meshnormal_vert,fragmentShader:Z.meshnormal_frag},sprite:{uniforms:sf([Q.sprite,Q.fog]),vertexShader:Z.sprite_vert,fragmentShader:Z.sprite_frag},background:{uniforms:{uvTransform:{value:new Y},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Z.background_vert,fragmentShader:Z.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Y}},vertexShader:Z.backgroundCube_vert,fragmentShader:Z.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Z.cube_vert,fragmentShader:Z.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Z.equirect_vert,fragmentShader:Z.equirect_frag},distance:{uniforms:sf([Q.common,Q.displacementmap,{referencePosition:{value:new J},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Z.distance_vert,fragmentShader:Z.distance_frag},shadow:{uniforms:sf([Q.lights,Q.fog,{color:{value:new os(0)},opacity:{value:1}}]),vertexShader:Z.shadow_vert,fragmentShader:Z.shadow_frag}};rh.physical={uniforms:sf([rh.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Y},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Y},clearcoatNormalScale:{value:new q(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Y},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Y},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Y},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Y},sheen:{value:0},sheenColor:{value:new os(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Y},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Y},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Y},transmissionSamplerSize:{value:new q},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Y},attenuationDistance:{value:0},attenuationColor:{value:new os(0)},specularColor:{value:new os(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Y},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Y},anisotropyVector:{value:new q},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Y}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag};var ih={r:0,b:0,g:0},ah=new Sa,oh=new Y;oh.set(-1,0,0,0,1,0,0,0,1);function sh(e,t,n,r,i,a){let o=new os(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?g(e):t.get(n)}return n}function g(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new th(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function _(t,r){t.getRGB(ih,uf(e)),n.buffers.color.setClear(ih.r,ih.g,ih.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,_(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,_(o,s)},render:function(t){let r=!1,i=h(t);i===null?_(o,s):i&&i.isColor&&(_(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new cu(new Ed(1,1,1),new mf({name:`BackgroundCubeMaterial`,uniforms:of(rh.backgroundCube.uniforms),vertexShader:rh.backgroundCube.vertexShader,fragmentShader:rh.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(ah.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(oh),l.material.toneMapped=sa.getTransfer(i.colorSpace)!==Er,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new cu(new nf(2,2),new mf({name:`BackgroundMaterial`,uniforms:of(rh.background.uniforms),vertexShader:rh.background.vertexShader,fragmentShader:rh.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=sa.getTransfer(i.colorSpace)!==Er,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function ch(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function lh(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function uh(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(G(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&G(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&G(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function dh(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ll,s=new Y,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var fh=256,ph=3,mh=20,hh=256,gh=16,_h=3,vh=new J,yh=new os,bh=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new bm(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=vh}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(yh));let h=new rm(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(fh,wi(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?fh:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=xm(e,!1,!1),n=Math.log2(e)-ph;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=xm(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=xh(),this._integrationMaterial=Sh());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/gh);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-_h)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(hh*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Ch());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function xh(){return Sm(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${hh}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Sh(){return Sm(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:gh}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ch(){return Sm(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${mh}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function wh(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new ym(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new bh(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new bh(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function Th(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&pi(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Eh(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?_c:gc)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function eg(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function tg(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:K(`WebGLInfo: Unknown draw mode:`,r)}}}}function ng(e,t,n){let r=new WeakMap,i=new X;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new ba(h,p,m,u);g.type=gt,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new q(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function rg(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var ig={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function ag(e,t,n,r,i,a){let o=new ya(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new al;u.setAttribute(`position`,new vc([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new vc([0,2,0,0,2,0],2));let d=new hf({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new cu(u,d),p=new Ep(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new ya(t,n,{type:_t,depthBuffer:!1,stencilBuffer:!1}),c=new ya(t,n,{type:_t,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Cd(t,n),a===!0&&(l.format=Et,l.type=bt)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},sa.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=ig[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var og=new _a,sg=new Cd(1,1),cg=new wd(1),lg=new ba,ug=new xa,dg=new xd,fg=[],pg=[],mg=new Float32Array(16),hg=new Float32Array(9),gg=new Float32Array(4);function _g(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=fg[i];if(a===void 0&&(a=new Float32Array(i),fg[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function vg(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function yg(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function bg(e,t){let n=pg[t];n===void 0&&(n=new Int32Array(t),pg[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function xg(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Sg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(vg(n,t))return;e.uniform2fv(this.addr,t),yg(n,t)}}function Cg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(vg(n,t))return;e.uniform3fv(this.addr,t),yg(n,t)}}function wg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(vg(n,t))return;e.uniform4fv(this.addr,t),yg(n,t)}}function Tg(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(vg(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),yg(n,t)}else{if(vg(n,r))return;gg.set(r),e.uniformMatrix2fv(this.addr,!1,gg),yg(n,r)}}function Eg(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(vg(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),yg(n,t)}else{if(vg(n,r))return;hg.set(r),e.uniformMatrix3fv(this.addr,!1,hg),yg(n,r)}}function e_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(vg(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),yg(n,t)}else{if(vg(n,r))return;mg.set(r),e.uniformMatrix4fv(this.addr,!1,mg),yg(n,r)}}function t_(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function n_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(vg(n,t))return;e.uniform2iv(this.addr,t),yg(n,t)}}function r_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(vg(n,t))return;e.uniform3iv(this.addr,t),yg(n,t)}}function i_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(vg(n,t))return;e.uniform4iv(this.addr,t),yg(n,t)}}function a_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function o_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(vg(n,t))return;e.uniform2uiv(this.addr,t),yg(n,t)}}function s_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(vg(n,t))return;e.uniform3uiv(this.addr,t),yg(n,t)}}function c_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(vg(n,t))return;e.uniform4uiv(this.addr,t),yg(n,t)}}function l_(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function u_(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?l_(sg):og,n.setTexture2D(t||a,i)}function d_(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||ug,i)}function f_(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?l_(cg):dg,n.setTextureCube(t||a,i)}function p_(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||lg,i)}function m_(e){switch(e){case 5126:return xg;case 35664:return Sg;case 35665:return Cg;case 35666:return wg;case 35674:return Tg;case 35675:return Eg;case 35676:return e_;case 5124:case 35670:return t_;case 35667:case 35671:return n_;case 35668:case 35672:return r_;case 35669:case 35673:return i_;case 5125:return a_;case 36294:return o_;case 36295:return s_;case 36296:return c_;case 35678:case 36198:case 36298:case 36306:case 35682:return u_;case 35679:case 36299:case 36307:return d_;case 35680:case 36300:case 36308:case 36293:return f_;case 36289:case 36303:case 36311:case 36292:return p_}}function h_(e,t){e.uniform1fv(this.addr,t)}function g_(e,t){let n=_g(t,this.size,2);e.uniform2fv(this.addr,n)}function __(e,t){let n=_g(t,this.size,3);e.uniform3fv(this.addr,n)}function v_(e,t){let n=_g(t,this.size,4);e.uniform4fv(this.addr,n)}function y_(e,t){let n=_g(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function b_(e,t){let n=_g(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function x_(e,t){let n=_g(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function S_(e,t){e.uniform1iv(this.addr,t)}function C_(e,t){e.uniform2iv(this.addr,t)}function w_(e,t){e.uniform3iv(this.addr,t)}function T_(e,t){e.uniform4iv(this.addr,t)}function E_(e,t){e.uniform1uiv(this.addr,t)}function e1(e,t){e.uniform2uiv(this.addr,t)}function t1(e,t){e.uniform3uiv(this.addr,t)}function n1(e,t){e.uniform4uiv(this.addr,t)}function r1(e,t,n){let r=this.cache,i=t.length,a=bg(n,i),o;vg(r,a)||(e.uniform1iv(this.addr,a),yg(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?l_(sg):og;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function i1(e,t,n){let r=this.cache,i=t.length,a=bg(n,i);vg(r,a)||(e.uniform1iv(this.addr,a),yg(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||ug,a[e])}function a1(e,t,n){let r=this.cache,i=t.length,a=bg(n,i),o;vg(r,a)||(e.uniform1iv(this.addr,a),yg(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?l_(cg):dg;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function o1(e,t,n){let r=this.cache,i=t.length,a=bg(n,i);vg(r,a)||(e.uniform1iv(this.addr,a),yg(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||lg,a[e])}function s1(e){switch(e){case 5126:return h_;case 35664:return g_;case 35665:return __;case 35666:return v_;case 35674:return y_;case 35675:return b_;case 35676:return x_;case 5124:case 35670:return S_;case 35667:case 35671:return C_;case 35668:case 35672:return w_;case 35669:case 35673:return T_;case 5125:return E_;case 36294:return e1;case 36295:return t1;case 36296:return n1;case 35678:case 36198:case 36298:case 36306:case 35682:return r1;case 35679:case 36299:case 36307:return i1;case 35680:case 36300:case 36308:case 36293:return a1;case 36289:case 36303:case 36311:case 36292:return o1}}var c1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=m_(t.type)}},l1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=s1(t.type)}},u1=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},d1=/(\w+)(\])?(\[|\.)?/g;function f1(e,t){e.seq.push(t),e.map[t.id]=t}function p1(e,t,n){let r=e.name,i=r.length;for(d1.lastIndex=0;;){let a=d1.exec(r),o=d1.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){f1(n,l===void 0?new c1(s,e,t):new l1(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new u1(s),f1(n,e)),n=e}}}var m1=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);p1(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function h1(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var g1=37297,_1=0;function v1(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var y1=new Y;function b1(e){sa._getMatrix(y1,sa.workingColorSpace,e);let t=`mat3( ${y1.elements.map(e=>e.toFixed(4))} )`;switch(sa.getTransfer(e)){case Tr:return[t,`LinearTransferOETF`];case Er:return[t,`sRGBTransferOETF`];default:return G(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function x1(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+v1(e.getShaderSource(t),r)}return i}var S1={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},C1=new J;function w1(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function T1(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function E1(e){return e!==``}function e0(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function t0(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var n0=/^[ \t]*#include +<([\w\d./]+)>/gm;function r0(e){return e.replace(n0,i0)}function i0(e,t){let n=Z[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return r0(n)}var a0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function o0(e){return e.replace(a0,s0)}function s0(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function c0(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var l0={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},u0={302:`ENVMAP_MODE_REFRACTION`},d0={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function f0(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return l0[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:u0[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:d0[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(E1).join(`
`),p=w1(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(E1).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(E1).join(`
`)).length>0&&(g+=`
`)):(h=[c0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(E1).join(`
`),g=[c0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Z.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=S1[t];return n===void 0?(G(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Z.colorspace_pars_fragment,function(e,t){let n=b1(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(sa.getLuminanceCoefficients(C1),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${C1.x.toFixed(4)}, ${C1.y.toFixed(4)}, ${C1.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(E1).join(`
`)),o=r0(o),o=e0(o,n),o=t0(o,n),s=r0(s),s=e0(s,n),s=t0(s,n),o=o0(o),s=o0(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=h1(i,i.VERTEX_SHADER,v),x=h1(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=x1(i,b,`vertex`),n=x1(i,x,`fragment`);K(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):G(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new m1(i,m),w=T1(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,g1)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=_1++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var p0=0,m0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new h0(e),t.set(e,n)),n}},h0=class{constructor(e){this.id=p0++,this.code=e,this.usedTimes=0}};function g0(e,t,n,r,i,a){let o=new oo,s=new m0,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&G(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=rh[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,P=m.isBatchedMesh===!0,F=!!i.map,I=!!i.matcap,ee=!!x,te=ee&&x.isPMREMTexture===!0,ne=!!i.aoMap,re=!!i.lightMap,L=!!i.bumpMap&&i.wireframe===!1,R=!!i.normalMap,ie=!!i.displacementMap,ae=!!i.emissiveMap,oe=!!i.metalnessMap,se=!!i.roughnessMap,ce=i.anisotropy>0,le=i.clearcoat>0,ue=i.diffuseRoughness>0,de=i.dispersion>0,fe=i.retroreflectivity>0,pe=i.iridescence>0,me=i.sheen>0,he=i.transmission>0,ge=ce&&!!i.anisotropyMap,_e=le&&!!i.clearcoatMap,ve=le&&!!i.clearcoatNormalMap,z=le&&!!i.clearcoatRoughnessMap,B=ue&&!!i.diffuseRoughnessMap,ye=pe&&!!i.iridescenceMap,be=pe&&!!i.iridescenceThicknessMap,xe=me&&!!i.sheenColorMap,V=me&&!!i.sheenRoughnessMap,Se=!!i.specularMap,H=!!i.specularColorMap,U=!!i.specularIntensityMap,Ce=he&&!!i.transmissionMap,we=he&&!!i.thicknessMap,Te=!!i.gradientMap,Ee=!!i.alphaMap,et=i.alphaTest>0,tt=!!i.alphaHash,nt=!!i.extensions,rt=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(rt=e.toneMapping);let it=te?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,at={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:P,batchingColor:P&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:sa.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:F,matcap:I,envMap:ee,envMapMode:ee&&x.mapping,envMapPMREM:te,envMapMaxLod:te?it.length-1:null,envMapSize:te?it[0].width:null,aoMap:ne,lightMap:re,bumpMap:L,normalMap:R,displacementMap:ie,emissiveMap:ae,normalMapObjectSpace:R&&i.normalMapType===1,normalMapTangentSpace:R&&i.normalMapType===0,packedNormalMap:R&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:oe,roughnessMap:se,anisotropy:ce,anisotropyMap:ge,clearcoat:le,clearcoatMap:_e,clearcoatNormalMap:ve,clearcoatRoughnessMap:z,diffuseRoughness:ue,diffuseRoughnessMap:B,dispersion:de,retroreflection:fe,iridescence:pe,iridescenceMap:ye,iridescenceThicknessMap:be,sheen:me,sheenColorMap:xe,sheenRoughnessMap:V,specularMap:Se,specularColorMap:H,specularIntensityMap:U,transmission:he,transmissionMap:Ce,thicknessMap:we,gradientMap:Te,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ee,alphaTest:et,alphaHash:tt,combine:i.combine,mapUv:F&&p(i.map.channel),aoMapUv:ne&&p(i.aoMap.channel),lightMapUv:re&&p(i.lightMap.channel),bumpMapUv:L&&p(i.bumpMap.channel),normalMapUv:R&&p(i.normalMap.channel),displacementMapUv:ie&&p(i.displacementMap.channel),emissiveMapUv:ae&&p(i.emissiveMap.channel),metalnessMapUv:oe&&p(i.metalnessMap.channel),roughnessMapUv:se&&p(i.roughnessMap.channel),anisotropyMapUv:ge&&p(i.anisotropyMap.channel),clearcoatMapUv:_e&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ve&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:B&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:ye&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:be&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:xe&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:V&&p(i.sheenRoughnessMap.channel),specularMapUv:Se&&p(i.specularMap.channel),specularColorMapUv:H&&p(i.specularColorMap.channel),specularIntensityMapUv:U&&p(i.specularIntensityMap.channel),transmissionMapUv:Ce&&p(i.transmissionMap.channel),thicknessMapUv:we&&p(i.thicknessMap.channel),alphaMapUv:Ee&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(R||ce),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(F||Ee),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&R===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:rt,decodeVideoTexture:F&&i.map.isVideoTexture===!0&&sa.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ae&&i.emissiveMap.isVideoTexture===!0&&sa.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:nt&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(nt&&i.extensions.multiDraw===!0||P)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return at.vertexUv1s=c.has(1),at.vertexUv2s=c.has(2),at.vertexUv3s=c.has(3),c.clear(),at},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(m(t,e),h(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=rh[t];n=df.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new f0(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function _0(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function v0(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function y0(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function b0(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||v0),r.length>1&&r.sort(t||y0),i.length>1&&i.sort(t||y0)}}}function x0(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new b0,e.set(t,[i])):n>=r.length?(i=new b0,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function S0(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new J,color:new os};break;case`SpotLight`:n={position:new J,direction:new J,color:new os,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new J,color:new os,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new J,skyColor:new os,groundColor:new os};break;case`RectAreaLight`:n={color:new os,position:new J,halfWidth:new J,halfHeight:new J}}return e[t.id]=n,n}}}function C0(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var w0=0;function T0(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function E0(e){let t=new S0,n=C0(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new J,a=new Sa,o=new Sa;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(T0);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=w0++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function ev(e){let t=new E0(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function tv(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new ev(e),t.set(n,[a])):r>=i.length?(a=new ev(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var nv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,rv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,iv=[new J(1,0,0),new J(-1,0,0),new J(0,1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1)],av=[new J(0,-1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1),new J(0,-1,0),new J(0,-1,0)],ov=new Sa,sv=new J,cv=new J;function lv(e,t,n){let r=new dd,i=new q,a=new q,o=new X,s=new gf,c=new _f,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new mf({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new q},radius:{value:4}},vertexShader:nv,fragmentShader:rv}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new al;m.setAttribute(`position`,new hc(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new cu(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(G(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){G(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){G(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new ya(i.x,i.y,{format:nn,type:_t,minFilter:st,magFilter:st,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Cd(i.x,i.y,gt),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=Tt,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=it,d.map.depthTexture.magFilter=it}else l.isPointLight?(d.map=new ym(i.x),d.map.depthTexture=new wd(i.x,ht)):(d.map=new ya(i.x,i.y),d.map.depthTexture=new Cd(i.x,i.y,ht)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=Tt,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=st,d.map.depthTexture.magFilter=st):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=it,d.map.depthTexture.magFilter=it);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),sv.setFromMatrixPosition(l.matrixWorld),e.position.copy(sv),cv.copy(e.position),cv.add(iv[t]),e.up.copy(av[t]),e.lookAt(cv),e.updateMatrixWorld(),n.makeTranslation(-sv.x,-sv.y,-sv.z),ov.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(ov,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new ya(i.x,i.y,{format:nn,type:_t}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function uv(e,t){let n=new function(){let t=!1,n=new X,r=null,i=new X(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?L(e.DEPTH_TEST):R(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=hi[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?L(e.STENCIL_TEST):R(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new os(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},F=e.getParameter(e.SCISSOR_BOX),I=e.getParameter(e.VIEWPORT),ee=new X().fromArray(F),te=new X().fromArray(I);function ne(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let re={};re[e.TEXTURE_2D]=ne(e.TEXTURE_2D,e.TEXTURE_2D,1),re[e.TEXTURE_CUBE_MAP]=ne(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),re[e.TEXTURE_2D_ARRAY]=ne(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),re[e.TEXTURE_3D]=ne(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),L(e.DEPTH_TEST),r.setFunc(3),se(!1),ce(1),L(e.CULL_FACE),oe(0);function L(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function R(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ie={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ie[103]=e.MIN,ie[104]=e.MAX;let ae={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function oe(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(R(e.BLEND),p=!1);else if(p===!1&&(L(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:K(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:K(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:K(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:K(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ie[n],ie[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ae[r],ae[i],ae[o],ae[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function se(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function ce(t){t===0?R(e.CULL_FACE):(L(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function le(t,n,i){t?(L(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):R(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:L,disable:R,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:oe,setMaterial:function(t,a){t.side===2?R(e.CULL_FACE):L(e.CULL_FACE);let o=t.side===1;a&&(o=!o),se(o),t.blending===1&&t.transparent===!1?oe(0):oe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),le(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?L(e.SAMPLE_ALPHA_TO_COVERAGE):R(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:se,setCullFace:ce,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:le,setScissorTest:function(t){t?L(e.SCISSOR_TEST):R(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||re[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){K(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){K(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){K(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){K(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){K(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){K(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){K(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){K(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){K(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){K(`WebGLState:`,e)}},scissor:function(t){ee.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ee.copy(t))},viewport:function(t){te.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),te.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,P={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new os(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ee.set(0,0,e.canvas.width,e.canvas.height),te.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function dv(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new q,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):ci(`canvas`)}function v(e,t,n){let r=1,i=ge(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),G(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&G(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];G(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||G(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Tr:sa.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,G(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function F(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function I(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)G(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)G(`WebGLRenderer: Texture marked for update but image is incomplete`);else{oe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ee(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?se(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let te={[tt]:e.REPEAT,[nt]:e.CLAMP_TO_EDGE,[rt]:e.MIRRORED_REPEAT},ne={[it]:e.NEAREST,[at]:e.NEAREST_MIPMAP_NEAREST,[ot]:e.NEAREST_MIPMAP_LINEAR,[st]:e.LINEAR,[ct]:e.LINEAR_MIPMAP_NEAREST,[lt]:e.LINEAR_MIPMAP_LINEAR},re={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function L(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&pi(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=it,s=s!==1003&&s!==1006&&a.mipmaps.length>0?at:it),e.texParameteri(n,e.TEXTURE_WRAP_S,te[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,te[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,te[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ne[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ne[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,re[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function R(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=F(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ie(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ae(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ie(n.start,r.width,4),c=ie(t.start,r.width,4);n.start<=i+1&&a===c&&ie(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function oe(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=R(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=sa.getPrimaries(sa.workingColorSpace),r=o.colorSpace===``?null:sa.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=he(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);L(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===Et,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&ae(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=hm(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else G(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?G(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=hm(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=ge(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=ge(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function se(t,o,s){if(o.image.length!==6)return;let c=R(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=sa.getPrimaries(sa.workingColorSpace),r=o.colorSpace===``?null:sa.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=he(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(L(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===Et,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?G(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=ge(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ce(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),me(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,pe(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function le(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;me(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,pe(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,pe(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);me(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,pe(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,pe(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ue(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ee(i.depthTexture,0):I(i.depthTexture,0);let u=c.__webglTexture,d=pe(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)me(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)me(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function de(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ue(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ue(i.__webglFramebuffer[0],t,0):ue(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),le(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),le(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let fe=[];function pe(e){return Math.min(i.maxSamples,e.samples)}function me(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function he(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(sa.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&G(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):K(`WebGLTextures: Unsupported texture color space:`,n)),t}function ge(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&G(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=I,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?oe(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?oe(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ee,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ce(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&de(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&me(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=pe(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),le(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),L(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ce(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ce(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),L(c,a),ce(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),L(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ce(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ce(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&de(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(me(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(fe.length=0,fe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&fe.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,fe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=de,this.setupFrameBufferTexture=ce,this.useMultisampledRTT=me,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function fv(e,t){return{convert:function(n,r=``){let i,a=sa.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var pv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,mv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,hv=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Td(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new mf({vertexShader:pv,fragmentShader:mv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new cu(new nf(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},gv=class extends gi{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new hv,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new q,C=null,w=null,T=new Tp;T.viewport=new X;let E=new Tp;E.viewport=new X;let D=[T,E],O=new im,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new ts,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new ts,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new ts,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ee.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&G(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&G(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?Et:Tt,a=_.stencil?bt:ht);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new ya(d.textureWidth,d.textureHeight,{format:wt,type:ut,depthTexture:new Cd(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new ya(f.framebufferWidth,f.framebufferHeight,{format:wt,type:ut,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ee.setContext(r),ee.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),F(e,O,i)};function F(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=yi*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let I=null,ee=new _m;ee.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new Tp,o.layers.enable(n),o.viewport=new X,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Td,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}I&&I(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){I=e},this.dispose=function(){}}},_v=new Sa,vv=new Y;vv.set(-1,0,0,0,1,0,0,0,1);function yv(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(_v.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(vv),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,uf(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function bv(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?G(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):G(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var xv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Sv=null;function Cv(){return Sv===null&&(Sv=new Su(xv,16,16,nn,_t),Sv.name=`DFG_LUT`,Sv.minFilter=st,Sv.magFilter=st,Sv.wrapS=nt,Sv.wrapT=nt,Sv.generateMipmaps=!1,Sv.needsUpdate=!0),Sv}var wv=class{constructor(e={}){let{canvas:t=li(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=ut}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([an,rn,tn]),g=new Set([ut,ht,pt,bt,vt,yt]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=Cr;let j=0,M=0,N=null,P=-1,F=null,I=new X,ee=new X,te=null,ne=new os(0),re=0,L=t.width,R=t.height,ie=1,ae=null,oe=null,se=new X(0,0,L,R),ce=new X(0,0,L,R),le=!1,ue=new dd,de=new pd,fe=!1,pe=!1,me=new Sa,he=new J,ge=new X,_e={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ve=!1;function z(){return N===null?ie:1}let B=n;function ye(e,n){return t.getContext(e,n)}let be,xe,V,Se,H,U,Ce,we,Te,Ee,et,tt,nt,rt,it,at,ot,st,ct,dt,ft,mt,gt;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,St,!1),t.addEventListener(`webglcontextrestored`,Ct,!1),t.addEventListener(`webglcontextcreationerror`,wt,!1),B===null){let t=`webgl2`;if((B=ye(t,e))===null)throw ye(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}W()}catch(e){throw t.removeEventListener(`webglcontextlost`,St,!1),t.removeEventListener(`webglcontextrestored`,Ct,!1),t.removeEventListener(`webglcontextcreationerror`,wt,!1),K(`WebGLRenderer: `+e.message),e}function W(){be=new Th(B),be.init(),ft=new fv(B,be),xe=new uh(B,be,e,ft),V=new uv(B,be),xe.reversedDepthBuffer&&d&&V.buffers.depth.setReversed(!0),O=B.createFramebuffer(),k=B.createFramebuffer(),A=B.createFramebuffer(),Se=new tg(B),H=new _0,U=new dv(B,be,V,H,xe,ft,Se),Ce=new wh(T),we=new vm(B),mt=new ch(B,we),Te=new Eh(B,we,Se,mt),Ee=new rg(B,Te,we,mt,Se),st=new ng(B,xe,U),it=new dh(H),et=new g0(T,Ce,be,xe,mt,it),tt=new yv(T,H),nt=new x0,rt=new tv(be),ot=new sh(T,Ce,V,Ee,p,s),at=new lv(T,Ee,xe),gt=new bv(B,Se,xe,V),ct=new lh(B,be,Se),dt=new eg(B,be,Se),Se.programs=et.programs,T.capabilities=xe,T.extensions=be,T.properties=H,T.renderLists=nt,T.shadowMap=at,T.state=V,T.info=Se}m!==1009&&(w=new ag(m,t.width,t.height,o,r,i));let xt=new gv(T,B);this.xr=xt,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let e=be.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=be.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ie},this.setPixelRatio=function(e){e!==void 0&&e!==ie&&(ie=e,this.setSize(L,R,!1))},this.getSize=function(e){return e.set(L,R)},this.setSize=function(e,n,r=!0){xt.isPresenting?G(`WebGLRenderer: Can't change size while VR device is presenting.`):(L=e,R=n,t.width=Math.floor(e*ie),t.height=Math.floor(n*ie),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(L*ie,R*ie).floor()},this.setDrawingBufferSize=function(e,n,r){L=e,R=n,ie=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)K(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){G(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(I)},this.getViewport=function(e){return e.copy(se)},this.setViewport=function(e,t,n,r){e.isVector4?se.set(e.x,e.y,e.z,e.w):se.set(e,t,n,r),V.viewport(I.copy(se).multiplyScalar(z()).round())},this.getScissor=function(e){return e.copy(ce)},this.setScissor=function(e,t,n,r){e.isVector4?ce.set(e.x,e.y,e.z,e.w):ce.set(e,t,n,r),V.scissor(ee.copy(ce).multiplyScalar(z()).round())},this.getScissorTest=function(){return le},this.setScissorTest=function(e){V.setScissorTest(le=e)},this.setOpaqueSort=function(e){ae=e},this.setTransparentSort=function(e){oe=e},this.getClearColor=function(e){return e.copy(ot.getClearColor())},this.setClearColor=function(){ot.setClearColor(...arguments)},this.getClearAlpha=function(){return ot.getClearAlpha()},this.setClearAlpha=function(){ot.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=ot.getClearColor(),r=ot.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,B.clearBufferuiv(B.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,B.clearBufferiv(B.COLOR,0,v))}else r|=B.COLOR_BUFFER_BIT}t&&(r|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&B.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,St,!1),t.removeEventListener(`webglcontextrestored`,Ct,!1),t.removeEventListener(`webglcontextcreationerror`,wt,!1),w!==null&&w.dispose(),ot.dispose(),nt.dispose(),rt.dispose(),U.dispose(),H.dispose(),Ce.dispose(),Ee.dispose(),Te.dispose(),mt.dispose(),gt.dispose(),et.dispose(),xt.dispose(),xt.removeEventListener(`sessionstart`,nn),xt.removeEventListener(`sessionend`,on),sn.stop()};function St(e){e.preventDefault(),di(`WebGLRenderer: Context Lost.`),E=!0}function Ct(){di(`WebGLRenderer: Context Restored.`),E=!1;let e=Se.autoReset,t=at.enabled,n=at.autoUpdate,r=at.needsUpdate,i=at.type;W(),Se.autoReset=e,at.enabled=t,at.autoUpdate=n,at.needsUpdate=r,at.type=i}function wt(e){K(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Tt(e){let t=e.target;t.removeEventListener(`dispose`,Tt),function(e){(function(e){let t=H.get(e).programs;t!==void 0&&(t.forEach(function(e){et.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&et.releaseShaderCache(e)})(e),H.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=_e);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=vn(e,t,n,r,i);V.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=Te.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;mt.setup(i,r,s,n,c);let h,g=ct;if(c!==null&&(h=we.get(c),(g=dt).setIndex(h)),i.isMesh)r.wireframe===!0?(V.setLineWidth(r.wireframeLinewidth*z()),g.setMode(B.LINES)):g.setMode(B.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),V.setLineWidth(e*z()),i.isLineSegments?g.setMode(B.LINES):i.isLineLoop?g.setMode(B.LINE_LOOP):g.setMode(B.LINE_STRIP)}else i.isPoints?g.setMode(B.POINTS):i.isSprite&&g.setMode(B.TRIANGLES);if(i.isBatchedMesh){if(be.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?we.get(c).bytesPerElement:1,o=H.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(B,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function Et(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),fe===!0&&it.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,mn(e,t,r),e.side=0,e.needsUpdate=!0,mn(e,t,r),e.side=2):mn(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=rt.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),pe=this.localClippingEnabled,(fe=it.init(this.clippingPlanes,pe))===!0&&it.setGlobalState(this.clippingPlanes,t),D!==null&&at.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];Et(o,n,t,e),r.add(o)}else Et(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=H.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}be.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let en=null;function nn(){sn.stop()}function on(){sn.start()}let sn=new _m;sn.setAnimationLoop(function(e){en&&en(e)}),typeof self<`u`&&sn.setContext(self),this.setAnimationLoop=function(e){en=e,xt.setAnimationLoop(e),e===null?sn.stop():sn.start()},xt.addEventListener(`sessionstart`,nn),xt.addEventListener(`sessionend`,on),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){K(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=xt.enabled===!0&&xt.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),xt.enabled===!0&&xt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(xt.cameraAutoUpdate===!0&&xt.updateCamera(t),t=xt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=rt.get(e,C.length),x.init(t),x.state.textureUnits=U.getTextureUnits(),C.push(x),me.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?de.setFromArrayCamera(t):ue.setFromProjectionMatrix(me,ai,t.reversedDepth),pe=this.localClippingEnabled,fe=it.init(this.clippingPlanes,pe),b=nt.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,xt.enabled===!0&&xt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&cn(e,t,-1/0,T.sortObjects)}cn(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ae,oe),(ve=xt.enabled===!1||xt.isPresenting===!1||xt.hasDepthSensing()===!1)&&ot.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),fe===!0&&it.beginShadows();let i=x.state.shadowsArray;if(at.render(i,e,t),fe===!0&&it.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)un(n,r,e,i[t]);ve&&ot.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];ln(b,e,n,n.viewport)}}else r.length>0&&un(n,r,e,t),ve&&ot.render(e),ln(b,e,t)}N!==null&&M===0&&(U.updateMultisampleRenderTarget(N),U.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),mt.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],U.setTextureUnits(x.state.textureUnits),fe===!0&&it.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function cn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?de:ue;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ge.setFromMatrixPosition(e.matrixWorld).applyMatrix4(me);let i=Ee.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ge.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?de:ue;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ee.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ge.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ge.copy(e.boundingSphere.center)),ge.applyMatrix4(e.matrixWorld).applyMatrix4(me)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ge.z,s,t)}}else a.visible&&b.push(e,i,a,n,ge.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)cn(i[e],t,n,r)}function ln(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),fe===!0&&it.setGlobalState(T.clippingPlanes,n),r&&V.viewport(I.copy(r)),i.length>0&&dn(i,t,n),a.length>0&&dn(a,t,n),o.length>0&&dn(o,t,n),V.buffers.depth.setTest(!0),V.buffers.depth.setMask(!0),V.buffers.color.setMask(!0),V.setPolygonOffset(!1)}function un(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=be.has(`EXT_color_buffer_half_float`)||be.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new ya(1,1,{generateMipmaps:!0,type:e?_t:ut,minFilter:lt,samples:Math.max(4,xe.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:sa.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||I;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ne),(re=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),ve&&ot.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),fe===!0&&it.setGlobalState(T.clippingPlanes,r),dn(e,n,r),U.updateMultisampleRenderTarget(a),U.updateRenderTargetMipmap(a),be.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,fn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(U.updateMultisampleRenderTarget(a),U.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ne,re),d!==void 0&&(r.viewport=d),T.toneMapping=u}function dn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&fn(o,t,n,s,l,c)}}function fn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function pn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function mn(e,t,n){t.isScene!==!0&&(t=_e);let r=H.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=et.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=et.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ce.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Tt),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return _n(e,s),d}else s.uniforms=et.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=et.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=it.uniform),_n(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=pn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function hn(e,t,n,r,i){let a=H.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=mn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function gn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=m1.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function _n(e,t){let n=H.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function vn(e,t,n,r,i){t.isScene!==!0&&(t=_e),U.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:sa.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ce.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=H.get(r),b=x.state.lights;if(fe===!0&&(pe===!0||e!==F)){let t=e===F&&r.id===P;it.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==it.numPlanes||v.numIntersection!==it.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===pn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?hn(r,t,i,s,h):mn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(V.useProgram(w.program)&&(k=O=E=!0),r.id!==P&&(P=r.id,O=!0),E||F!==e){V.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(B,`projectionMatrix`,e.projectionMatrix),A.setValue(B,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(B,he.setFromMatrixPosition(e.matrixWorld)),xe.logarithmicDepthBuffer&&A.setValue(B,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(B,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(B,`sunShadowMap`,b.state.sunShadowMap,U),b.state.directionalShadowMap.length>0&&A.setValue(B,`directionalShadowMap`,b.state.directionalShadowMap,U),b.state.spotShadowMap.length>0&&A.setValue(B,`spotShadowMap`,b.state.spotShadowMap,U),b.state.pointShadowMap.length>0&&A.setValue(B,`pointShadowMap`,b.state.pointShadowMap,U)),i.isSkinnedMesh){A.setOptional(B,i,`bindMatrix`),A.setOptional(B,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(B,`boneTexture`,e.boneTexture,U))}i.isBatchedMesh&&(A.setOptional(B,i,`batchingTexture`),A.setValue(B,`batchingTexture`,i._matricesTexture,U),A.setOptional(B,i,`batchingIdTexture`),A.setValue(B,`batchingIdTexture`,i._indirectTexture,U),A.setOptional(B,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(B,`batchingColorTexture`,i._colorsTexture,U));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&st.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(B,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Cv()),O){if(A.setValue(B,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&yn(j,k),a&&r.fog===!0&&tt.refreshFogUniforms(j,a),tt.refreshMaterialUniforms(j,r,ie,R,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}m1.upload(B,gn(v),j,U)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(m1.upload(B,gn(v),j,U),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(B,`center`,i.center),A.setValue(B,`modelViewMatrix`,i.modelViewMatrix),A.setValue(B,`normalMatrix`,i.normalMatrix),A.setValue(B,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];gt.update(n,w),gt.bind(n,w)}}return w}function yn(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=H.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),H.get(e.texture).__webglTexture=t,H.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=H.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=H.get(e);if(o.__useDefaultFramebuffer!==void 0){V.bindFramebuffer(B.FRAMEBUFFER,o.__webglFramebuffer),I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest,V.viewport(I),V.scissor(ee),V.setScissorTest(te),P=-1;return}if(o.__webglFramebuffer===void 0)U.setupRenderTarget(e);else if(o.__hasExternalTextures)U.rebindTextures(e,H.get(e.texture).__webglTexture,H.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&H.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);U.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=H.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&U.useMultisampledRTT(e)===!1?H.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest}else I.copy(se).multiplyScalar(ie).round(),ee.copy(ce).multiplyScalar(ie).round(),te=le;if(n!==0&&(r=O),V.bindFramebuffer(B.FRAMEBUFFER,r)&&V.drawBuffers(e,r),V.viewport(I),V.scissor(ee),V.setScissorTest(te),i){let r=H.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=H.get(e.textures[t]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=H.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,t.__webglTexture,n)}P=-1};function bn(e){let t=H.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=xe.textureFormatReadable(e.format),t.__typeReadable=xe.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){K(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=H.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=V.getBoundFramebuffer(B.READ_FRAMEBUFFER);V.bindFramebuffer(B.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s);let u=bn(o);if(u.__formatReadable===!1){K(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){K(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&B.readPixels(t,n,r,i,ft.convert(c),ft.convert(l),a)}finally{V.bindFramebuffer(B.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=H.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=V.getBoundFramebuffer(B.READ_FRAMEBUFFER);V.bindFramebuffer(B.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s);let f=bn(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,p),B.bufferData(B.PIXEL_PACK_BUFFER,a.byteLength,B.STREAM_READ),B.readPixels(t,n,r,i,ft.convert(u),ft.convert(d),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),V.bindFramebuffer(B.READ_FRAMEBUFFER,o);let m=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await mi(B,m,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,p),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,a),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(p),B.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;U.setTexture2D(e,0),V.activeTexture(B.TEXTURE0),B.copyTexSubImage2D(B.TEXTURE_2D,n,0,0,o,s,i,a),V.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=ft.convert(t.format),_=ft.convert(t.type),v;t.isData3DTexture?(U.setTexture3D(t,0),v=B.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(U.setTexture2DArray(t,0),v=B.TEXTURE_2D_ARRAY):(U.setTexture2D(t,0),v=B.TEXTURE_2D),V.activeTexture(B.TEXTURE0),V.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,t.flipY),V.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),V.pixelStorei(B.UNPACK_ALIGNMENT,t.unpackAlignment);let y=V.getParameter(B.UNPACK_ROW_LENGTH),b=V.getParameter(B.UNPACK_IMAGE_HEIGHT),x=V.getParameter(B.UNPACK_SKIP_PIXELS),S=V.getParameter(B.UNPACK_SKIP_ROWS),C=V.getParameter(B.UNPACK_SKIP_IMAGES);V.pixelStorei(B.UNPACK_ROW_LENGTH,h.width),V.pixelStorei(B.UNPACK_IMAGE_HEIGHT,h.height),V.pixelStorei(B.UNPACK_SKIP_PIXELS,l),V.pixelStorei(B.UNPACK_SKIP_ROWS,u),V.pixelStorei(B.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=H.get(e),r=H.get(t),h=H.get(n.__renderTarget),g=H.get(r.__renderTarget);V.bindFramebuffer(B.READ_FRAMEBUFFER,h.__webglFramebuffer),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,H.get(e).__webglTexture,i,d+n),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,H.get(t).__webglTexture,a,m+n)),B.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,B.DEPTH_BUFFER_BIT,B.NEAREST);V.bindFramebuffer(B.READ_FRAMEBUFFER,null),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||H.has(e)){let n=H.get(e),r=H.get(t);V.bindFramebuffer(B.READ_FRAMEBUFFER,k),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,n.__webglTexture,i),T?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,r.__webglTexture,a),i===0?T?B.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):B.copyTexSubImage2D(v,a,f,p,l,u,o,s):B.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,B.COLOR_BUFFER_BIT,B.NEAREST);V.bindFramebuffer(B.READ_FRAMEBUFFER,null),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?B.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h);V.pixelStorei(B.UNPACK_ROW_LENGTH,y),V.pixelStorei(B.UNPACK_IMAGE_HEIGHT,b),V.pixelStorei(B.UNPACK_SKIP_PIXELS,x),V.pixelStorei(B.UNPACK_SKIP_ROWS,S),V.pixelStorei(B.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&B.generateMipmap(v),V.unbindTexture()},this.initRenderTarget=function(e){H.get(e).__webglFramebuffer===void 0&&U.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?U.setTextureCube(e,0):e.isData3DTexture?U.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?U.setTexture2DArray(e,0):U.setTexture2D(e,0),V.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,V.reset(),mt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=sa._getDrawingBufferColorSpace(e),t.unpackColorSpace=sa._getUnpackColorSpace()}},Tv=.31,Ev=.055,ey={horn:{wide:1.2,high:.02,uneven:.013,folds:3},tail:{wide:1.05,high:.022,uneven:.014,folds:3}},ty={flackerschweif:[0,.05,.15,.1,-.75,-1.25]},ny={pilzhuetchen:{grown:[.3,.38],curls:[.2,.5,.2,-.4,-1.2,-1.6]}};function ry(e,t=1){let n=ny[e],r=n?Math.min(1,Math.max(0,(n.grown[1]-t)/(n.grown[1]-n.grown[0]))):0;return r>0?n.curls.map(e=>e*r):ty[e]}var iy={buds:{long:.105,wide:.86,blunt:.9,collar:{wide:1.03,high:-.006,uneven:.003,folds:2}}},ay={others:[.38,.3],big:[.45,.5],ram:[.75,.5],ibex:[.3,.42],antelope:[.24,.5],bull:[1.5,.7],antlers:[.55,.7],buds:[.4,.3],storm:[.42,.34,1.1],moon:[1.05,-.75]},oy={ahead:.09,size:.85},sy={ribs:9,to:114,root:.05,long:.25,sides:.28,behind:.09,lean:.55,thick:.007,bay:[[0,1,0],[.16,.93,.85],[.5,.84,1],[.84,.93,.85]],pale:[[.95,.92,.88],.34]},cy={core:[[-.03,.03],[.012,.066],[.06,.077],[.1,.056],[.122,.004]],knobs:[[.022,6,0,.82],[.058,6,.5,1],[.092,5,0,.9]],knob:[[.055,.037],[.084,.026],[.098,.002]]},ly={from:[.17,-.03,.045],to:[.13,.12,.05],turn:[-38,50],long:.19,out:.75},uy={pilzhuetchen:[.531,.043,.041]},dy={bend:46,grain:{frostling:`faceted`,zapfenzahn:`faceted`,glitzerfirn:`faceted`}},fy={round:{hip:-.15,tail1:-.15,tail2:-.1,hind1:-.08,chest:.05,fore1:.16,fore2:.16,fore3:.1},arms:.15},py={snout:[-.012,.022],horns:[.46,1.12],brow:[.7,1.3],eye:[.02,-.05],lid:[-.05,.09],browLong:[.58,1],hollows:[.5,1],skin:[.9,1]},my={neck:[-26,-12],head:[.06,.02],belly:[.2,.12],wings:[-.3,.05],tail:[.2,0],arms:[.2,0],horns:[0,.28]},hy={faces:[.62,.78],bend:14,long:.017,wide:.0078,blunt:.3,lit:[.86,.79,.65],dark:[.62,.52,.4]},gy={eye:-.04,lid:.1,browLong:.2,hollows:-.2,skin:.35,grey:.75,sprouts:.2},_y={frostling:1.3,glutnase:1.8},vy={calm:.045,happy:.054,proud:.041,curious:.049,shy:.042},yy={long:{long:1.75,wide:1.1},webbed:{reach:.9,back:.05},hooves:{long:.07,wide:.036,back:.3}},by={bold:{slant:.12,fierce:.14,lid:.04},dreamy:{slant:-.08,lid:.18},gentle:{slant:-.15,lid:.05},almond:{slant:.17,point:.75,high:.14,low:.06},narrow:{slant:.02,lid:.09,low:.1,high:.11,point:.4},drooping:{slant:-.3,lid:.12,low:.05,point:.2},slanted:{slant:.36,fierce:.1,point:.35},heavy:{slant:-.06,lid:.18,heavy:1}},xy=[`grass`,`flower`],Sy={ice:[[.8,.92,1],[.62,.74,.86],[.9,.95,1]],desert:[[.86,.92,.96],[.78,.58,.4],[.92,.74,.5]],forest:[[.84,.95,.86],[.2,.34,.22],[.34,.42,.22]],water:[[.76,.92,1],[.34,.56,.62],[.3,.62,.68]],fire:[[.86,.76,.74],[.42,.24,.22],[.96,.46,.2]],mountain:[[.8,.9,1],[.44,.48,.56],[.52,.5,.46]],sky:[[.78,.9,1],[.96,.96,1],[.9,.93,1]]},Cy=Object.fromEntries(te.map(({id:e,category:t})=>[e,t])),wy=({species:e},t=Cy[e])=>Object.hasOwn(Sy,t??``)?Sy[t]:Sy.mountain,Ty={frostling:{back:[`#486a90`,.55],ends:[`#68588d`,.5]},schneeflitz:{back:[`#67728e`,.5],ends:[`#485376`,.5]},zapfenzahn:{back:[`#344e5b`,.55],ends:[`#2d3b45`,.5]},glitzerfirn:{back:[`#98afb9`,.45],ends:[`#aa99ab`,.45]},sandschnauz:{back:[`#8c5a3d`,.5],ends:[`#693d2f`,.55]},duenenhuepfer:{back:[`#9e5030`,.5],ends:[`#4c4337`,.6]},sonnenschuppe:{back:[`#ac6a3a`,.5],ends:[`#8b4038`,.5]},kaktuskralle:{back:[`#48664e`,.55],ends:[`#b9894b`,.45]},moosruecken:{back:[`#6d5235`,.45],ends:[`#39352d`,.55]},blattwedel:{back:[`#4d6f46`,.55],ends:[`#958453`,.5]},pilzhuetchen:{back:[`#c39179`,.4],ends:[`#a04c42`,.5]},farnfluegel:{back:[`#28453d`,.5],ends:[`#715a3c`,.45]},plitschling:{back:[`#3d7788`,.55],ends:[`#615867`,.5]},wellenwusel:{back:[`#2b4167`,.55],ends:[`#647770`,.5]},perlenauge:{back:[`#855b74`,.5],ends:[`#51576d`,.5]},seerosenschweif:{back:[`#38555a`,.5],ends:[`#5e6653`,.5]},glutnase:{back:[`#541e26`,.55],ends:[`#362323`,.6]},funkenfloh:{back:[`#b77038`,.5],ends:[`#554e62`,.45]},kohlebauch:{back:[`#262431`,.4],ends:[`#653621`,.45]},flackerschweif:{back:[`#9c4433`,.5],ends:[`#55313c`,.55]},kieselkopf:{back:[`#5d6173`,.5],ends:[`#646044`,.5]},gipfelgucker:{back:[`#545e74`,.5],ends:[`#535b53`,.5]},felsenpurzel:{back:[`#71372e`,.5],ends:[`#453b3c`,.55]},echohorn:{back:[`#84553a`,.5],ends:[`#53392d`,.55]}},Ey={back:[`#808080`,0],ends:[`#808080`,0]},e2=e=>Object.hasOwn(Ty,e)?Ty[e]:Ey,t2=Math.PI*2,n2=/^(wing|fore|hind)/,r2=(e,t,n)=>Math.min(1,e/t,(1-e)/n);function i2({from:e,many:t,around:n,size:i}){let a=r(Math.round(i*1e5)+t),o=()=>(a()-.5)*2*n;return Array.from({length:t},(t,n)=>{let[r,[s,c,l]]=e[n%e.length],u=(n+Math.floor(n/e.length))%2?-1:1;return{bone:n2.test(r)?`${r}${u>0?`L`:`R`}`:r,at:[s+o(),c+o(),l*u+o()],late:(n*.618034+Math.floor(n/e.length)*.37+.1*a())%1,size:i*(.7+.6*a()),turn:a()*.5-.25}})}function a2({goes:e,falls:t,sways:n,rounds:r,shape:i},{late:a,size:o,turn:s},c){let l=((c*r+a)%1+1)%1,u=l*(1-t)+l*l*t,d=n*Math.sin(t2*(l+a*3)),f=!e.some(Boolean);return{off:[e[0]*l+d,e[1]*u,e[2]*l+n*Math.sin(t2*(l*.7+a))],share:l,size:o*(f?.4+.6*Math.sin(Math.PI*l):t?1:1-.45*l),light:f?Math.max(0,Math.sin(Math.PI*l)*2-1)**.8:Math.max(0,r2(l,.15,.4)),turn:i===1?s:0}}var o2=.055,s2=.6,c2=1.4,l2={many:12,lasts:1.5},u2={many:36,lasts:1.05},d2=32,f2=1.45,p2=.34,m2=3.4,h2=.07,g2=2,_2=.12,v2=l2.many+u2.many,y2=(e,t,n)=>Math.max(0,Math.min(1,e/t,(1-e)/n));function b2({size:e,goes:t,falls:n,shape:i}){let a=r(Math.round(e*1e5)),o=Array.from({length:v2},()=>({age:1/0})),s=[0,0],c=[0,0],l=null,u=(t,n,r)=>{let{many:c,lasts:l}=t?u2:l2,u=o[(t?l2.many:0)+s[t]++%c],d=t===1&&s[t]%g2===0;Object.assign(u,{age:0,lasts:l*(.75+.5*a()),at:n,way:r,cloud:d,size:(d?_2:e*(t?1.25:1.05))*(.6+.6*a()),turn:i===1?a()*.6-.3:0})};return{step(e,{tip:t,wind:n=[0,0,0],mouth:r=t,way:i=[1,0,0],blows:s=0}){for(let t of o)t.age+=e;let d=l&&Math.hypot(...t.map((e,t)=>e-l[t]))<s2?l:t,f=Math.hypot(...t.map((t,r)=>t-d[r]-n[r]*e));for(l=[...t],c[0]+=e?f/o2+e/c2:0,c[1]=s>0?c[1]+s*d2*e:0;c[0]>=1;c[0]--){let e=a();u(0,t.map((t,n)=>d[n]+(t-d[n])*e+(a()-.5)*.03),n.map(e=>e+(a()-.5)*2*h2))}for(;c[1]>=1;c[1]--){let e=f2*(.6+.6*a());u(1,r.map(e=>e+(a()-.5)*.02),i.map(t=>(t+(a()-.5)*p2)*e))}},each(e){o.forEach((r,i)=>{let a=r.age/r.lasts;if(!(a<1))return e({at:[0,0,0],size:0,light:0,turn:0,share:0},i);let o=i>=l2.many,s=o?(1-Math.exp(-3.4*r.age))/m2:r.age,c=.6*(a*(1-n)+a*a*n);e({at:r.at.map((e,n)=>e+r.way[n]*s+t[n]*c),size:r.size*(r.cloud?.35+1.1*Math.sqrt(a):o?1-.3*a:1-.5*a),light:y2(a,.12,.6)*(r.cloud?.7:1),turn:r.turn,share:a+(r.cloud?2:0)},i)})}}}var x2=[1,.8,.42],S2=.05,C2=6,w2=.1,T2=`
attribute vec3 middle; attribute vec4 state; // size, light, turn, how far on its way
uniform float large; varying vec2 at; varying vec2 now;
void main() {
    at = position.xy * 2.; now = state.yw;
    float c = cos(state.z), s = sin(state.z);
    vec4 seen = viewMatrix * vec4(middle, 1.); seen.xy += mat2(c, s, -s, c) * position.xy * 2. * state.x * large;
    gl_Position = projectionMatrix * seen;
}`,E2=`
uniform vec3 tone, last; uniform float shape, own; varying vec2 at; varying vec2 now;
void main() {
    bool cloud = now.y >= ${2 .toFixed(1)};
    float r = length(at), a, heart = 0.; vec3 c = mix(tone, last, cloud ? now.y - ${2 .toFixed(1)} : now.y);
    if (cloud) { float turn = atan(at.y, at.x); a = smoothstep(1., .15, r * (1. + .13 * sin(turn * 3. + now.y * 5.) + .08 * sin(turn * 7. - now.y * 4.))); a *= a * .75; c = mix(c, vec3(1.), .5 * (1. - own)); }
    else if (shape < .5) { a = .85 * smoothstep(.50, .22, r) + .30 * smoothstep(1., .2, r); heart = smoothstep(.40, .0, r); }
    else if (shape < 1.5) { vec2 b = abs(at); a = smoothstep(1., .0, r) * smoothstep(.16, .0, min(b.x, b.y) + .10 * r) + .8 * smoothstep(.30, .06, r); heart = smoothstep(.30, .08, r); }
    else if (shape < 2.5) { float wide = at.y < -.25 ? length(at + vec2(0., .25)) / .62 : abs(at.x) / max(.62 * (1. - (at.y + .25) / 1.2), .01); a = .8 * smoothstep(1., .7, wide) * step(at.y, .95); heart = .85 * smoothstep(.46, .05, length(at - vec2(.04, -.30))); c = mix(c, vec3(1.), .75 * smoothstep(.22, .05, length(at - vec2(-.18, -.25)))); }
    else { a = smoothstep(.95, .6, r); heart = .7 * smoothstep(.8, .1, r); }
    c = mix(c, mix(vec3(${x2.join()}), vec3(1., .98, .9), heart * heart * .6), heart); // warm, and nearly white in its very middle
    a = min(a, 1.) * now.x; if (a < .01) discard;
    gl_FragColor = vec4(mix(airOver(c), c, max(own, heart)), 1.) * a;
}`;function e4(e,t,n){let r=t?i2(e):[],i=r.length+v2,a=new em,o=new nf(1,1),s=new Eu(new Float32Array(i*3),3),c=new Eu(new Float32Array(i*4),4);a.index=o.index,a.setAttribute(`position`,o.attributes.position),a.setAttribute(`middle`,s),a.setAttribute(`state`,c);let l={tone:{value:new J(...e.tone)},last:{value:new J(...e.last)},shape:{value:e.shape},own:{value:e.own},large:{value:1},...n.uniforms},u=new mf({vertexShader:T2,fragmentShader:`${n.code}
${E2}`,uniforms:l,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:205}),d=new cu(a,u);d.frustumCulled=d.visible=!1,d.renderOrder=1;let f=(e,t,n)=>Math.min(1,Math.max(0,(e-t)/(S2*n))),p=b2(e),m=null;return{mesh:d,show(t,n,i,a=-1/0,o=null){l.large.value=i,r.forEach((r,o)=>{let{off:[l,u,d],size:p,light:m,turn:h,share:g}=a2(e,r,t),_=n(r.bone,r.at),v=_.y+u*i;s.setXYZ(o,_.x+l*i,v,_.z+d*i),c.setXYZW(o,p,m*f(v,a,i),h,g)}),o&&(p.step(m===null?0:Math.min(w2,((t-m)%1+1)%1*C2),o),m=t,p.each(({at:[e,t,n],size:o,light:l,turn:u,share:d},p)=>{s.setXYZ(r.length+p,e*i,t*i,n*i),c.setXYZW(r.length+p,o,l*f(t*i,a,i),u,d)})),s.needsUpdate=c.needsUpdate=!0,d.visible=!0},clear(){d.visible=!1,m!==null&&(p=b2(e)),m=null},dispose(){a.dispose(),o.dispose(),u.dispose()}}}var t4={size:256,wide:.34,reach:.05},n4=[.032,.048],r4=[.008,.014],i4=.45,a4=4,o4=9;function s4({size:e,wide:t,reach:n}=t4,i=11){let a=r(i),o=new Uint8Array(e*e*4).fill(128),s=e/t,c=Math.round(a4*t*t/(Math.PI*((n4[0]+n4[1])/2)*((r4[0]+r4[1])/2))),l=([e,t])=>e+(t-e)*a();for(let t=0;t<c;t++){let t=a()*e,r=a()*e,i=l(n4)*s,c=l(r4)*s,u=(a()+a()-1)*i4,d=Math.cos(u),f=Math.sin(u),p=Math.round(a()*255),m=Array.from({length:10},()=>a()),h=(a()-.5)*.5,g=Math.ceil(i*Math.abs(d)+c*Math.abs(f)+1),_=Math.round(t),v=Math.round(r),y=Math.ceil(i*Math.abs(f)+c*(1+Math.abs(h))+1);for(let t=-y;t<=y;t++){let r=((v+t)%e+e)%e*e,a=128-Math.round(t/s/n*127);for(let l=-g;l<=g;l++){let u=(l*d+t*f)/i,g=(t*d-l*f)/c-h*u*u,v=Math.abs(g),y=Math.abs(u);if(v>1||y>1)continue;let b=(g*.5+.5)*o4,x=Math.floor(b),S=m[x]+(m[Math.min(o4,x+1)]-m[x])*(b-x);if(y>Math.sqrt(1-v*v*.7)-.22*S)continue;let C=(r+((_+l)%e+e)%e)*4;o[C]=128-Math.round(l/s/n*127),o[C+1]=a,o[C+2]=Math.round(255*(.35+.4*S+.25*v*v*v*v)),o[C+3]=p}}}return o}var c4={declare:`attribute vec4 laid; attribute vec2 limb; varying vec4 vLaid; varying vec2 vPart;`,pass:`vLaid = laid; vPart = limb;`,known:`
varying vec4 vLaid; // along the spine, down from the back, along its limb or its head, round that; heights
varying vec2 vPart; // how much it is limb or head, and belly
#define vLimb vPart.x
`},l4=.17,u4=`
#define DAB_WIDE ${t4.wide.toFixed(3)}
uniform sampler2D dabs;
uniform vec3 dabHow; // how much of its colour comes from strokes, how unlike these are, how thick the paint is
uniform float hideBack; // how much of the first there is where a wing grows out of it
uniform vec4 backTone, endTone; // what the middle of its back and the ends of its limbs and its tail are painted over with, and how much
vec4 dab; // the stroke that is seen here, as dabs.js says
vec3 backed(vec3 c, float much) { return mix(c, backTone.rgb * lightOf(c) / max(lightOf(backTone.rgb), .05) * .80, backTone.a * much); }
// The tones of a body: deep along the back, another one towards the ends.
vec3 toned(vec3 c) {
    float leg = vLimb * smoothstep(.62, .52, vAt.y), away = smoothstep(-.12, -.80, vLaid.x), back = smoothstep(${l4.toFixed(2)}, .0, vLaid.y + .05 * (dab.a - .5)) * (1. - leg) * (1. - vLimb * smoothstep(-.10, .02, vAt.x - eyeSpot.x)); // its face keeps its own
    float ends = max(smoothstep(.10, .34, vLaid.z + .06 * (dab.a - .5)) * leg, away * away);
    float light = lightOf(c);
    return mix(backed(c, back), endTone.rgb * light / max(lightOf(endTone.rgb), .05) * .90, endTone.a * ends);
}
// The colour of its picture c in strokes: each has the one colour that is painted at its middle, and what is drawn there finely stays.
vec3 dabbed(vec3 c, float much) {
    vec2 way = vLimb > .5 ? vLaid.zw : vLaid.xy, a = dFdx(way), b = dFdy(way), u = dFdx(vUv), v = dFdy(vUv);
    dab = textureGrad(dabs, (way + step(vAt.z, 0.) * vec2(.137, .071)) / ${t4.wide.toFixed(3)}, a / ${t4.wide.toFixed(3)}, b / ${t4.wide.toFixed(3)});
    float area = a.x * b.y - b.x * a.y, most = max(dot(a, a), dot(b, b));
    if (most > .0009) { dab = vec4(.5); return c; } // where a limb begins the way there leaps
    vec2 off = (dab.rg - .5) * ${(t4.reach*2).toFixed(3)}, px = vec2(b.y * off.x - b.x * off.y, a.x * off.y - a.y * off.x) * sign(area) / max(abs(area), most * .06), move = u * px.x + v * px.y;
    move *= min(1., .035 / max(length(move), 1e-6));
    vec2 dots = vec2(textureSize(map, 0)); float level = max(log2(dots.x / 1024.) + 2.8, .5 * log2(max(dot(u * dots, u * dots), dot(v * dots, v * dots))) + 1.);
    vec3 plain = textureLod(map, vUv, level).rgb, one = textureLod(map, vUv + move, level).rgb;
    one = mix(one, plain, smoothstep(.16, .30, distance(one, plain))); // over there something else begins, or another part of the sheet
    one *= 1. + dabHow.y * (dab.a - .5) * vec3(1.15, 1., .8);
    dab.ba = mix(vec2(.5), dab.ba, much);
    return mix(c, clamp(one + (c - plain), 0., 1.), much * dabHow.x);
}`,d4=.1,f4=[`neck2`,`head`],p4={body:0,horns:1,claws:2,fins:3,wing:4},m4=e=>/^(hind|fore|wing)/.test(e);function h4(e){let t=e.filter(({name:e})=>!m4(e)).map(({name:e,up:t,at:n})=>({key:e,up:t,at:n})),n=[[`L`,1],[`R`,-1]].flatMap(([t,n])=>e.filter(({name:e})=>m4(e)).map(({name:e,up:r,at:[i,a,o]})=>({key:e+t,up:m4(r)?r+t:r,at:[i,a,o*n]})));return[...t,...n]}function g4(e,t=!1){let n=new e.constructor(e.length*2);n.set(e);for(let r=0;r<e.length;r++)n[e.length+r]=t&&r%3==2?-e[r]:e[r];return n}function _4({points:e,triangles:t,bones:n,fins:r=[],grow:i},a){let o=0,s=(e,t)=>{let n=new e(a,o,t);return o+=n.byteLength,n},c=s(Float32Array,e*3),l=s(Float32Array,e*3),u=s(Float32Array,e*2),d=s(Float32Array,e*4),f=s(Float32Array,e),p=s(Uint16Array,e*4),m=s(Uint16Array,t*3),h=i?s(Uint8Array,e):new Uint8Array(e),g=Object.fromEntries(h4(n).map(({key:e},t)=>[e,t])),_=e=>n.map(({name:t})=>g[m4(t)?t+e:t]),v=_(`L`),y=_(`R`),b=[],x=[],S=0;return[t-r.reduce((e,t)=>e+t,0),...r].forEach((t,n)=>{let r=xy.includes(i?.fins?.[n-1]),a=[];for(let n=0;n<t;n++){let[t,i,o]=m.subarray((S+n)*3);b.push(t,i,o),r||a.push(t+e,o+e,i+e)}for(let e of a)b.push(e);S+=t,x.push(b.length)}),{positions:g4(c,!0),normals:g4(l,!0),uvs:g4(u),weights:g4(d),rough:g4(Float32Array.from(f,(e,t)=>i&&h[t]===p4.wing?-2:e)),pieces:g4(h),bones:Uint16Array.from([...p].map(e=>v[e]).concat([...p].map(e=>y[e]))),index:Uint16Array.from(b),ends:x}}var v4=.042,y4=1.3,b4=1.23,x4=[.5,1],S4=14,C4=[.55,1.05,1.45],w4=10,T4=.93,E4=.98,e3=[1.25,1.35,1.15,1.3,1.45,1.2,1.05,1.55,1.1,1.65,1,.95,1.75,.9,.85,1.85],t3=.34,n3=1.1,r3=2.6,i3=5,a3=2.2,o3=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],s3=e=>{let t=Math.hypot(...e)||1;return e.map(e=>e/t)},c3=(...e)=>[0,1,2].map(t=>e.reduce((e,[n,r])=>e+n[t]*r,0)),l3=([e,t,n])=>[e,t,-n];function u3({at:e,seat:t=e,to:n,size:r,form:[i,a]}){let o=v4*r,s=s3(n),c=s3(c3([[0,1,0],1],[s,-s[1]])),l=[s[1]*c[2]-s[2]*c[1],s[2]*c[0]-s[0]*c[2],s[0]*c[1]-s[1]*c[0]];return{half:o,at:e,seat:t,middle:c3([e,1],[s,-1.27*o*i]),axes:[s,c,l],form:[i,a,1]}}var d3=(e,t)=>[Math.cos(e),Math.sin(e)*Math.cos(t),Math.sin(e)*Math.sin(t)],f3=({half:e,middle:t,axes:n,form:r},i,a)=>c3([t,1],...n.map((t,n)=>[t,i[n]*r[n]*a*e])),p3=({axes:e,form:t},n)=>s3(c3(...e.map((e,r)=>[e,n[r]/t[r]])));function m3(e,t){let n=[[0,0]],r=[],i=(e,n)=>e?1+(e-1)*t+n%t:0;return e.forEach((e,a)=>{for(let o=0;o<t;o++)n.push([e,o/t*Math.PI*2]),r.push(i(a,o),i(a+1,o),i(a+1,o+1)),a&&r.push(i(a,o),i(a+1,o+1),i(a,o+1))}),{turns:n,corners:r}}function h3(e,t){let{turns:n,corners:r}=m3(C4,w4),i=n.map(([e,t])=>d3(e,t)),a=t&&{positions:t.at.slice(0,t.at.length/2).flat(),index:t.corners.slice(0,t.corners.length/2)},o=a&&Array.from({length:a.index.length/3},(e,t)=>t*3),s=n.map(([t],n)=>{let r=b4*(t===C4.at(-1)?T4:1);return!a||t<x4.at(-1)?r:Math.min(r,E4*S3(a,e,o,i[n]).far)}),c=i.map((t,n)=>f3(e,t,s[n])),l=i.map(t=>p3(e,t));return{at:[...c,...c.map(l3)],out:[...l,...l.map(l3)],corners:[...r,...g3(r,c.length)]}}var g3=(e,t)=>e.map((n,r)=>e[r-r%3+[0,2,1][r%3]]+t),_3={from:.62,rises:.22,rest:.3,ends:[1.7,2.9]};function v3(e,{pieces:t,rough:n},{half:r,middle:i,axes:a,form:o}){for(let s=0;s<t.length;s++){if(t[s]!==p4.body||n[s]<0||n[s]>=5)continue;let c=e[s*3+2],l=c<0?-1:1,u=[e[s*3]-i[0],e[s*3+1]-i[1],c*l-i[2]];if(Math.hypot(...u)>_3.ends[1]*1.5*r)continue;let[d,f,p]=a.map((e,t)=>o3(u,e)/o[t]/r),m=Math.hypot(f,p),h=d-_3.from-_3.rises*m;if(h<=0)continue;let g=Math.min(1,Math.max(0,(_3.ends[1]-m)/(_3.ends[1]-_3.ends[0]))),_=h*(1-_3.rest)*g*g*(3-2*g)*o[0]*r;e[s*3]-=a[0][0]*_,e[s*3+1]-=a[0][1]*_,e[s*3+2]=l*Math.max(c*l*.6,c*l-a[0][2]*_)}}function y3(e,t){let n=new Map;for(let r of e)t(r).forEach((e,t,i)=>{let a=i[(t+1)%3];e!==a&&n.set(`${e} ${a}`,[e,a,r,t])});return[...n.values()].filter(([e,t])=>!n.has(`${t} ${e}`))}function b3(e,t,n,r){let i=new Map,a=new Set(e.filter(e=>!t.has(e)));for(let e of a)n(e).forEach((t,n,r)=>{let a=r[(n+1)%3],o=t<a?`${t} ${a}`:`${a} ${t}`;i.set(o,[...i.get(o)??[],e])});let o=[...a].filter(r);for(o.forEach(e=>a.delete(e));o.length;)n(o.pop()).forEach((e,t,n)=>{let r=n[(t+1)%3];for(let t of i.get(e<r?`${e} ${r}`:`${r} ${e}`)??[])a.delete(t)&&o.push(t)});return a}function x3({positions:e,pieces:t,rough:n,index:r,ends:i},{half:a,at:o,seat:s,axes:c,form:l}){let u=new Map,d=[],f=t.length/2,p=new Float32Array(f).fill(1/0);for(let r=0;r<f;r++){if(t[r]!==p4.body||n[r]<0||n[r]>1.5)continue;let i=e.subarray(r*3,r*3+3),o=[0,1,2].map(e=>i[e]-s[e]);if(p[r]=Math.hypot(...c.map((e,t)=>o3(o,e)/(t?l[t]:a3)))/a,p[r]>4)continue;let f=`${i[0].toFixed(5)} ${i[1].toFixed(5)} ${i[2].toFixed(5)}`;u.has(f)||u.set(f,r),d[r]=u.get(f)}let m=null,h=1+t3*Math.hypot(...s.map((e,t)=>e-o[t]))/a,g=[],_=e=>[d[r[e]],d[r[e+1]],d[r[e+2]]];for(let e=0;e<i[0]/2;e+=3)_(e).every(e=>e!==void 0)&&g.push(e);for(let e of e3.map(e=>e*h)){let t=new Set(g.filter(t=>[0,1,2].some(n=>p[r[t+n]]<e))),n=[];for(let e=0;e<i3;e++){b3(g,t,_,e=>[0,1,2].some(t=>p[r[e+t]]>r3*h)).forEach(e=>t.add(e)),n=y3(t,_);let e=new Set,i=new Set(n.map(([e])=>e).filter(t=>e.has(t)||!e.add(t)));if(!i.size)break;for(let e of g)_(e).some(e=>i.has(e))&&t.add(e)}let i=new Map(n.map(e=>[e[0],e])),a=[];for(;i.size;){let[t]=i.keys(),n=[],o=t;for(;i.has(o);){let[,e,t,a]=i.get(o);i.delete(o),n.push([r[t+a],r[t+(a+1)%3],r[t+(a+2)%3]]),o=e}n.some(([t])=>p[t]>=e)&&a.push({ring:n,whole:o===t})}let{ring:o,whole:s}=a.reduce((e,t)=>t.whole&&(!e.whole||t.ring.length>e.ring.length)?t:e,{}),c=a.reduce((e,t)=>e+t.ring.length,0)-(o?.length??0);if(s&&(!m||c<m.left)&&(m={patch:[...t],rim:o,left:c}),m?.left===0)return m}return m}function S3({positions:e,index:t},{middle:n,axes:r,form:i,half:a},o,s){let c=c3(...r.map((e,t)=>[e,s[t]*i[t]*a])),l=null,u=1/0,d=1/0;for(let r of o){let i=[t[r],t[r+1],t[r+2]],[a,o,s]=i.map(t=>[0,1,2].map(r=>e[t*3+r]-n[r])),f=c3([o,1],[a,-1]),p=c3([s,1],[a,-1]),m=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],h=m(c,p),g=o3(f,h);if(Math.abs(g)<1e-14)continue;let _=m(a,f),v=-o3(a,h)/g,y=-o3(c,_)/g,b=-o3(p,_)/g,x=Math.max(0,-v,-y,v+y-1),S=x*9+Math.abs(b-y4)*(x?1:.2);if(b>.3&&!x&&(d=Math.min(d,b)),b>.3&&S<u){u=S;let e=[1-v-y,v,y].map(e=>Math.min(1,Math.max(0,e))),t=e[0]+e[1]+e[2];l=i.map((n,r)=>[n,e[r]/t])}}return{mixed:l??[[t[o[0]],1]],far:d}}function C3(e,t){let n=x3(e,t);if(!n)return null;let{patch:r,rim:i}=n,{positions:a,normals:o,uvs:s,index:c,ends:l,pieces:u}=e,d=u.length/2,f=l[0]/2,p=[],m=[],h=[],g=[],_=[],{turns:v,corners:y}=m3(x4,S4),b=(e,t,n)=>[...e.subarray(t*n,t*n+n)],x=(e,t,n,r,i)=>(p.push(e),m.push(t),h.push(...n),g.push(r),_.push(i),p.length-1);for(let[n,i]of v){let a=d3(n,i),{mixed:c}=S3(e,t,r,a),l=p3(t,a),u=n===x4.at(-1)?.5:0;x(f3(t,a,y4),s3(c3([l,1-u],...c.map(([e,t])=>[b(o,e,3),t*u]))),b(s,c[0][0],2),1,c)}let S=p.length-S4,C=e=>{let n=b(a,e,3).map((e,n)=>e-t.middle[n]),[,r,i]=t.axes.map((e,r)=>o3(n,e)/t.form[r]);return Math.atan2(i,r)},w=i.map(([e])=>C(e)),T=Math.PI*2/S4,E=(e,t)=>e-Math.round((e-t)/(Math.PI*2))*Math.PI*2,D=Math.round(w[0]/T);for(let e=1;e<w.length;e++)w[e]=E(w[e],w[e-1]);w.push(w[0]+Math.PI*2);for(let e=1;e<w.length;e++)w[e]=Math.min(w.at(-1),Math.max(w[e],w[e-1]));let O=e=>x(b(a,e,3),b(o,e,3),b(s,e,2),0,[[e,1]]),k=(e,t)=>{let n=S+((D+e)%S4+S4)%S4;return x(p[n],m[n],b(s,t,2),1,_[n])};for(let e=0,t=0;e<i.length||t<S4;){let[n,r,a]=i[e%i.length];t===S4||e<i.length&&Math.abs(w[e+1]-(D+t)*T)<=Math.abs(w[e]-(D+t+1)*T)?(y.push(O(n),O(r),k(t,a)),e++):(y.push(O(n),k(t+1,a),k(t,a)),t++)}let A=e=>c3([t.at,1],[t.axes[1],e*n3*t.half],[t.axes[0],-.3*t.half]),j=e=>i.reduce((t,[n])=>Math.hypot(...b(a,n,3).map((t,n)=>t-e[n]))<Math.hypot(...b(a,t,3).map((t,n)=>t-e[n]))?n:t,i[0][0]);return{left:n.left,gone:new Set(r.flatMap(e=>[e,e+f])),at:[...p,...p.map(l3)],out:[...m,...m.map(l3)],uvs:[...h,...h],lid:[...g,...g],from:[..._,..._.map(e=>e.map(([e,t])=>[e+d,t]))],corners:[...y,...g3(y,p.length)],tones:[1,-1].flatMap(e=>b(s,j(A(e)),2))}}var w3=Math.PI/180,T3=38,E3=30,e6=[.017,-.005],t6=1.42,n6=.4,r6=.6,i6=[-1.15,-.6],a6={places:6,from:-.72,to:1.02,nose:1.5,high:1.86,ear:1.36,top:.42};function o6({at:e,to:t},n,r,i){let a=(e,t,n)=>[...e,t,n,0,0];return[a([0,1,2].map(n=>e[n]-t[n]*r),r*1.7,-.3),a([e[0]+r*.6,e[1]+r*.3,0],e[2]*1.35,-.3*i),a([n[0],n[1],0],n[2]*1.3,.12*i)]}var s6=1e-6;function c6(e,t,n,{positions:r,pieces:i,index:a,ends:o}){let s=Math.cos(n),c=Math.sin(n),l=0;for(let n=0;n<o[0]/2;n+=3){let o=a[n]*3,u=a[n+1]*3,d=a[n+2]*3,f=r[o+1]-t,p=r[u+1]-t,m=r[d+1]-t;if(f>s6&&p>s6&&m>s6||f<-1e-6&&p<-1e-6&&m<-1e-6||i[o/3]!==p4.body||i[u/3]!==p4.body||i[d/3]!==p4.body)continue;let h=(r[o]-e)*s+r[o+2]*c,g=(r[u]-e)*s+r[u+2]*c,_=(r[d]-e)*s+r[d+2]*c,v=r[o+2]*s-(r[o]-e)*c,y=r[u+2]*s-(r[u]-e)*c,b=r[d+2]*s-(r[d]-e)*c,x=(y-v)*(m-f)-(b-v)*(p-f);if(Math.abs(x)<1e-12)continue;let S=(f*(b-v)-v*(m-f))/x,C=(v*(p-f)-f*(y-v))/x;S>=-1e-6&&C>=-1e-6&&S+C<=1.000001&&(l=Math.max(l,h+(g-h)*S+(_-h)*C))}return l}function l6(e,t,n){let r=Math.hypot(t[0],t[2]),i=[-t[2]/r,0,t[0]/r];return Array.from({length:a6.places},(t,r)=>{let a=r/(a6.places-1),o=a<a6.top?a6.nose:a6.ear,s=(a-a6.top)/(a<a6.top?a6.top:1-a6.top),c=(a6.from+(a6.to-a6.from)*a)*n;return[e[0]+i[0]*c,e[1]+(a6.high-(a6.high-o)*s*s)*n,e[2]+i[2]*c]})}function u6(e,[t,n],r,i,a){let o=h4(e.bones).find(({key:e})=>e===`jaw`);if(!e.cut||!o)return 0;let[s,c]=[o.at[0]+e6[0]-t,n+r-o.at[1]-e6[1]].map(e=>e/i),l=Math.min(1,Math.max(0,(s-i6[0])/(i6[1]-i6[0])));return Math.max(0,a-c)*l*i}function d6(e,t,n,r=1,i=1){let{eyeL:a}=e.sockets,[o,s,c]=a.to,l=Math.atan2(c,o),{side:u,dome:d}=Te(n),f=u*w3,p=v4*r,[h,g,_]=d.map(e=>e*p*(1-r6*m(i))),v=h+u6(e,a.at,h+g,p,t6+n6*m(i)),[y,b,x]=a.at,S=y-x*o/c,C=Math.hypot(o,c),w=c6(S,b,l,t)||Math.hypot(y-S,x),T=Math.hypot(y-S,x),E=e=>(c6(S,b+v,e,t)||w)/w,D=e=>Math.sin(e)*T*E(e)/p-Math.cos(f)*C,O=D(f),k=f;for(let e=1;e<=E3&&(O<V[0]?D(k)<V[0]:D(k)>V[1]);e++)k=f+(O<V[0]?e:-e)*w3;if(Math.abs(f-l)<.03&&Math.abs(k-l)<.03&&!g&&!v)return{...e,...e.brow&&{brow:l6(a.at,a.to,p)}};let A=E(k),j=([e,t,n])=>{let r=Math.atan2(n,e-S)+k-l,i=Math.hypot(e-S,n)*A;return[S+Math.cos(r)*i,t+v,Math.sin(r)*i]},M=[Math.cos(f)*C,s,Math.sin(f)*C],N=j(a.at),P=[N[0]+M[0]*_,N[1]+g,N[2]+M[2]*_];return{...e,eyeWas:{at:a.at,spots:o6(a,N,p,(u-T3)/20)},sockets:{...e.sockets,eyeL:{...a,at:P,seat:N,to:M}},...e.brow&&{brow:l6(P,M,p)},grow:{...e.grow,anchor:e.grow.anchor??a.at}}}var f6=.045,p6={ahead:.035,wide:.1,much:.85,gone:.16},m6={wide:.3,much:.95,gone:.75},h6={wide:.12,much:.4,gone:.42},g6={ahead:.1,wide:.17,much:.8,gone:.34},_6=(e,t)=>[`hind4L`,`hind4R`,...e.fore4L[1]>.1&&!t?[]:[`fore4L`,`fore4R`],`hip`,`tail2`,`tail4`,`head`],v6=(e,t)=>Math.max(0,1-Math.max(0,e)/t)**1.5;function y6(e,t,n=0,r=!1){let i=_6(e,r),a=i.includes(`fore4L`)?Math.max(0,Math.min(1,2.5*(t(`fore1L`)[1]-n)/e.fore1L[1]-1.25)):0;return i.map(r=>{let[i,o,s]=t(r),c=r[4]===`4`&&r.length===6,l=c?p6:{hip:m6,head:g6}[r]??h6,u=v6(o-n-(c?Math.min(e[r][1],f6):0),l.gone);return[i+(l.ahead??0),s,l.wide*(1.5-.5*u),l.much*u*(r.startsWith(`fore`)?a:1)]})}var b6=.44,x6=.13,S6=.15,C6=[1,.985,.955],w6=[1,.8,.5],T6=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],E6=e=>{let t=Math.hypot(...e)||1;return e.map(e=>e/t)};function eb(e,t,n=!1){let r=E6(e),i=E6([r[2],0,-r[0]]),a=[r[1]*i[2]-r[2]*i[1],r[2]*i[0]-r[0]*i[2],r[0]*i[1]-r[1]*i[0]],o=E6(E6(t).map((e,t)=>e+r[t])),[s,c]=[-T6(o,i)*y4,T6(o,a)*y4],l=Math.min(1,b6/Math.max(1e-6,Math.hypot(s,c)));return[s*l,n?Math.max(x6,c*l):c*l]}function tb(e,t){let n=E6(e),r=E6([n[2],0,-n[0]]),i=[n[1]*r[2]-n[2]*r[1],n[2]*r[0]-n[0]*r[2],n[0]*r[1]-n[1]*r[0]],[a,o]=[-T6(t,r),T6(t,i)],s=Math.hypot(a,o);return s<1e-6?[0,1]:[a/s,o/s]}var nb=([e,t],[n,r])=>[e*r+t*n,t*r-e*n],rb=e=>{let t=Math.hypot(...e)||1;return e.map(e=>e/t)},ib=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function ab(e,t){let n=rb(e),r=rb(t),i=[n[1]*r[2]-n[2]*r[1],n[2]*r[0]-n[0]*r[2],n[0]*r[1]-n[1]*r[0]],a=ib(n,r),o=1/Math.max(1+a,1e-4);return[[i[0]*i[0]*o+a,i[0]*i[1]*o-i[2],i[0]*i[2]*o+i[1]],[i[1]*i[0]*o+i[2],i[1]*i[1]*o+a,i[1]*i[2]*o-i[0]],[i[2]*i[0]*o-i[1],i[2]*i[1]*o+i[0],i[2]*i[2]*o+a]]}var ob=e=>[Math.atan2(-e[1][2],e[2][2]),Math.asin(Math.max(-1,Math.min(1,e[0][2]))),Math.atan2(-e[0][1],e[0][0])],sb=(e,t)=>[0,1,2].map(n=>e[0][n]*t[0]+e[1][n]*t[1]+e[2][n]*t[2]),cb=(e,t)=>e.map(e=>[0,1,2].map(n=>e[0]*t[0][n]+e[1]*t[1][n]+e[2]*t[2][n])),lb=e=>[0,1,2].map(t=>e.map(e=>e[t]));function ub(e,t,n=null){let r=[],i=t.map((t,n)=>{let i=ab(e[n+1].map((t,r)=>t-e[n][r]),r.reduce((e,t)=>sb(t,e),t));return r.push(i),ob(i)});if(!n)return i;let[a,o,s,c]=[Math.cos(n.trunk),Math.sin(n.trunk),Math.cos(n.round),Math.sin(n.round)],l=cb([[a,o,0],[-o,a,0],[0,0,1]],[[s,0,-c],[0,1,0],[c,0,s]]);return[...i,ob(r.reduce((e,t)=>cb(lb(t),e),l))]}function db(e,t,n){let r=Math.cos(e),i=-Math.sin(e),a=Math.sin(t),o=Math.cos(t),s=Math.cos(n),c=Math.sin(n);return[Math.atan2(-i*a,o),Math.asin(r*a),Math.atan2(r*o*c+i*s,r*o*s-i*c)]}function fb(...e){let t=[[1,0,0],[0,1,0],[0,0,1]];for(let[n,r]of e){let e=Math.cos(r),i=Math.sin(r),a={x:[[1,0,0],[0,e,-i],[0,i,e]],y:[[e,0,i],[0,1,0],[-i,0,e]],z:[[e,-i,0],[i,e,0],[0,0,1]]}[n];t=t.map(e=>[0,1,2].map(t=>e[0]*a[0][t]+e[1]*a[1][t]+e[2]*a[2][t]))}return[Math.asin(Math.min(1,Math.max(-1,-t[1][2]))),Math.atan2(t[0][2],t[2][2]),Math.atan2(t[1][0],t[1][1]),`YXZ`]}var pb=-.1,mb=[[-.7,.4],[-.9,.2],[-.9,.2]],hb=.1,gb=[.5,.5,.8],_b=.72,vb=30,yb=[-.95,-.62,.8],bb=[1,.35,-.12],xb=[-.35,-.8,.5],Sb=.03,Cb=.03,wb=(e,t,n=1)=>e.map((e,r)=>e+t[r]*n),Tb=e=>Math.hypot(...e),Eb=e=>{let t=Tb(e)||1;return e.map(e=>e/t)},e8=(e,t)=>e.reduce((e,n,r)=>e+n*t[r],0),t8=([e,t],n)=>{let r=Math.cos(n),i=Math.sin(n);return[e*r-t*i,e*i+t*r]};function n8({positions:e,made:t,rough:n},{head:r,lips:i,face:a=[1,1,1]}){let o=r[1]-i[4]*a[1],s=null;for(let i=0;i<n.length;i++)n[i]<0||n[i]>1.5||t[3*i]<r[0]||Math.abs(t[3*i+1]-o)>Sb||Math.abs(t[3*i+2])>Cb||(!s||e[3*i]>s[0])&&(s=[e[3*i],e[3*i+1]]);return s??[r[0]+.2,o]}function r8(e,t,n){let[,...r]=[e.chest,e.neck1,e.neck2,e.head],i=e.fore1L,a=Tb(wb(e.fore2L,i,-1)),o=Tb(wb(e.fore3L,e.fore2L,-1)),s=(a+o)*_b;function c(e){let i=r[0].slice(0,2),a=0;[r[1],r[2],t].forEach((t,n)=>{a+=e[n];let o=t8([t[0]-r[n][0],t[1]-r[n][1]],a);i=[i[0]+o[0],i[1]+o[1]]});let[o,s]=t8([n*.38,-.055],a);return{food:[i[0]+o,i[1]+s,0],way:a}}let l=e=>wb(e,yb,n),u=([e,t])=>Array.from({length:Math.round((t-e)/hb)+1},(t,n)=>e+n*hb),d=null;for(let e of u(mb[0]))for(let t of u(mb[1]))for(let n of u(mb[2])){let{food:r,way:a}=c([e,t,n]),o=vb*Math.max(0,Tb(wb(l(r),i,-1))-s)+gb[0]*e*e+gb[1]*t*t+gb[2]*n*n;(!d||o<d.cost)&&(d={cost:o,food:r,way:a,bends:[e,t,n]})}let{food:f,way:p,bends:m}=d,h=wb(l(f),i,-1),g=Math.min(Tb(h),(a+o)*.995),_=Eb(h),v=(a**2-o**2+g**2)/(2*g),y=Eb(wb(xb,_,-e8(xb,_))),b=wb(_.map(e=>e*v),y,Math.sqrt(Math.max(0,a**2-v**2))),x=_.map(e=>e*g);return{turns:{chest:pb,neck1:m[0],neck2:m[1],head:m[2]},ways:[b,wb(x,b,-1),bb],food:wb(f,[e.chest[0],e.chest[1],0],-1),bite:t8([-1,0],p)}}var i8=(e,t,n)=>e+(t-e)*n;function a8(e,t,{turns:n,ways:r},{holds:i,dips:a,chews:o=0,gulp:s=0}){for(let[t,r]of Object.entries(n)){let n=e[t]??=[0,0,0],o=t===`chest`?i:a;n[0]*=1-o,n[1]*=1-o,n[2]=i8(n[2],r,o)}e.head[2]+=.03*o+.09*s;for(let[n,a]of[[`L`,1],[`R`,-1]]){let o=[1,2,3].map(e=>`fore${e}${n}`);ub([...o,`fore4${n}`].map(e=>t[e]),r.map(([e,t,n])=>[e,t,n*a])).forEach((t,n)=>{let r=e[o[n]]??[0,0,0];e[o[n]]=t.map((e,t)=>r[t]+Math.atan2(Math.sin(e-r[t]),Math.cos(e-r[t]))*i)})}}var o8=60,s8=1e-7,c8=4,l8=(e,t,n)=>`${Math.round(e*2e4)} ${Math.round(t*2e4)} ${Math.round(n*2e4)}`;function u8({positions:e,normals:t,corners:n,half:r},{first:i,ways:a,from:o,firm:s,much:c,kind:l,turned:u,top:d}){let f=new Map,p=new Int32Array(r);for(let t=0;t<r;t++){let n=l8(e[t*3],e[t*3+1],e[t*3+2]);f.has(n)||f.set(n,f.size),p[t]=f.get(n)}let m=f.size,h=[new Float64Array(m),new Float64Array(m)],g=[new Float64Array(m),new Float64Array(m)],_=[new Float64Array(m),new Float64Array(m)],v=[];for(let e=0;e<r;e++)for(let t of[0,1])h[t][p[e]]=i[e*4+o*2+t];let y=0;for(let r=0;r<n.length;r+=3){let[s,d,f]=[n[r],n[r+1],n[r+2]],m=s*3,h=d*3,_=f*3,b=l(s),x=e[h]-e[m],S=e[h+1]-e[m+1],C=e[h+2]-e[m+2],w=e[_]-e[m],T=e[_+1]-e[m+1],E=e[_+2]-e[m+2],D=S*E-C*T,O=C*w-x*E,k=x*T-S*w,A=Math.hypot(D,O,k),j=D*t[m]+O*t[m+1]+k*t[m+2]<0?-1:1,M=u(b)?-1:1,N=[s,d,f].map(e=>i[e*4+o*2+1]);if(A<1e-9||l(d)!==b||l(f)!==b)continue;D/=A,O/=A,k/=A;let P=0,F=0,I=0;for(let e of[s,d,f])P+=a[e*6+o*3],F+=a[e*6+o*3+1],I+=a[e*6+o*3+2];let ee=P*D+F*O+I*k;P-=D*ee,F-=O*ee,I-=k*ee;let te=Math.hypot(P,F,I);if(te<.3)continue;P/=te,F/=te,I/=te;let ne=j*M,re=[[P,F,I],[ne*(F*k-I*O),ne*(I*D-P*k),ne*(P*O-F*D)]],L=[[d,f],[f,s],[s,d]].map(([t,n])=>{let r=e[n*3]-e[t*3],i=e[n*3+1]-e[t*3+1],a=e[n*3+2]-e[t*3+2];return[(O*a-k*i)/A,(k*r-D*a)/A,(D*i-O*r)/A]}),R=A/2*Math.min(1,(c(s)+c(d)+c(f))/3),ie=[p[s],p[d],p[f]],ae=M<0&&Math.max(...N)-Math.min(...N)>2.5*Math.sqrt(A)+.03,oe=(e,t)=>R*(L[e][0]*L[t][0]+L[e][1]*L[t][1]+L[e][2]*L[t][2]);v.push([...ie,oe(0,0),oe(1,1),oe(2,2),oe(0,1),oe(1,2),oe(2,0),ae]),y+=R;for(let e of[0,1])e&&ae||ie.forEach((t,n)=>{g[e][t]+=R*(L[n][0]*re[e][0]+L[n][1]*re[e][1]+L[n][2]*re[e][2])})}let b=v.length?v.reduce((e,t)=>e+t[3]+t[4]+t[5],0)/m:1;for(let e=0;e<r;e++)for(let t of[0,1])_[t][p[e]]=Math.max(_[t][p[e]],b*(t&&d(e)?c8:s*s));for(let e of[0,1])for(let t=0;t<m;t++)g[e][t]+=_[e][t]*h[e][t];for(let e=0;e<r;e++)d(e)&&(g[1][p[e]]-=_[1][p[e]]*h[1][p[e]],h[1][p[e]]=0);let x=Float64Array.from(v.flat()),S=[0,1].map(e=>d8(x,v.length,_[e],g[e],h[e],e===1)),C=new Float32Array(r*2);for(let e=0;e<r;e++)C[e*2]=S[0][p[e]],C[e*2+1]=S[1][p[e]];return C}function d8(e,t,n,r,i,a){let o=i.length,s=new Float64Array(o),c=Float64Array.from(n),l=new Float64Array(o),u=new Float64Array(o),d=new Float64Array(o);for(let n=0;n<t*10;n+=10)if(!a||!e[n+9])for(let t=0;t<3;t++)c[e[n+t]]+=e[n+3+t];let f=(r,i)=>{for(let e=0;e<o;e++)i[e]=n[e]*r[e];for(let n=0;n<t*10;n+=10){if(a&&e[n+9])continue;let t=e[n],o=e[n+1],s=e[n+2],c=r[t],l=r[o],u=r[s];i[t]+=e[n+3]*c+e[n+6]*l+e[n+8]*u,i[o]+=e[n+6]*c+e[n+4]*l+e[n+7]*u,i[s]+=e[n+8]*c+e[n+7]*l+e[n+5]*u}};f(i,s);let p=0;for(let e=0;e<o;e++)l[e]=r[e]-s[e],u[e]=l[e]/c[e],p+=l[e]*u[e];let m=p;for(let e=0;e<o8&&p>m*s8;e++){f(u,d);let e=0,t=0;for(let t=0;t<o;t++)e+=u[t]*d[t];e=p/e;for(let n=0;n<o;n++)i[n]+=e*u[n],l[n]-=e*d[n],t+=l[n]*l[n]/c[n];for(let e=0;e<o;e++)u[e]=l[e]/c[e]+t/p*u[e];p=t}return i}var f8=[`tail6`,`tail5`,`tail4`,`tail3`,`tail2`,`tail1`,`hip`,`chest`,`neck1`,`neck2`,`head`],p8=[`fore`,`hind`],m8=[`head`,`jaw`],h8=0,g8=3,_8=6,v8=5,y8=.07,b8=3,x8=[.5,.85],S8=[[.04,.09],[0,.05]],C8=[.78,.86],w8=.03,T8=.02,E8=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)};function ex(e){let t=[],n=(t,n)=>e[t].map((t,r)=>2*t-e[n][r]);for(let r=0;r<e.length-1;r++){let i=e[r],a=e[r+1],o=e[r-1]??n(r,r+1),s=e[r+2]??n(r+1,r);for(let n=0;n<_8+ +(r===e.length-2);n++){let e=n/_8;t.push([...[0,1,2].map(t=>.5*(2*i[t]+(a[t]-o[t])*e+(2*o[t]-5*i[t]+4*a[t]-s[t])*e*e+(3*i[t]-o[t]-3*a[t]+s[t])*e**3)),r+e])}}let r=new Float32Array(t.length*8),i=0;return t.forEach(([e,n,a,o],s)=>{let c=t[Math.max(0,s-1)],l=t[Math.min(s+1,t.length-1)],u=[l[0]-c[0],l[1]-c[1],l[2]-c[2]],d=Math.hypot(...u);s&&(i+=Math.hypot(e-c[0],n-c[1],a-c[2])),r.set([e,n,a,...u.map(e=>e/d),i,o],s*8)}),r}function tx(e,t,n,r,i,a,o,s){let c=r.length/8,l=1/0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=-1,b=-1;for(let o=0;o<c;o++){let s=o*8;r[s+7]<i||r[s+7]>a||(y<0&&(y=o),b=o,l=Math.min(l,(r[s]-e)**2+(r[s+1]-t)**2+(r[s+2]-n)**2))}for(let i=y;i<=b;i++){let a=i*8,o=(l-(r[a]-e)**2-(r[a+1]-t)**2-(r[a+2]-n)**2)/y8**2;if(o<-9)continue;let s=Math.exp(o);(i<y+b8||i>b-b8)&&(d+=s),u+=s,f+=r[a+6]*s,p+=r[a]*s,m+=r[a+1]*s,h+=r[a+2]*s,g+=r[a+3]*s,_+=r[a+4]*s,v+=r[a+5]*s}let x=Math.hypot(g,_,v);g/=x,_/=x,v/=x,p=e-p/u,m=t-m/u,h=n-h/u;let S=p*g+m*_+h*v;p-=g*S,m-=_*S,h-=v*S;let C=-_,w=g,T=0;o&&(C=-g*v,w=-_*v,T=1-v*v);let E=Math.hypot(p,m,h)||1,D=Math.acos(Math.min(1,Math.max(-1,(p*C+m*w+h*T)/(E*(Math.hypot(C,w,T)||1))))),O=o&&p*(w*v-T*_)+m*(T*g-C*v)+h*(C*_-w*g)<0?-1:1;s[0]=f/u+S*d/u,s[1]=E*D*O,s[2]=D,s[3]=g,s[4]=_,s[5]=v}function nx({positions:e,normals:t,weights:n,bones:r,pieces:i,rough:a,index:o,ends:s},c,{tail:l,lips:u}){let d=h4(c),f=e.length/3,p=f/2,m=Object.fromEntries(d.map(e=>[e.key,e.at])),h=d.map(({key:e})=>f8.indexOf(e)+1),g=d.map(({key:e})=>m8.includes(e)?g8:p8.indexOf(e.slice(0,4))+1),_=e=>e<p&&i[e]===p4.body&&a[e]>=0&&a[e]<1.5,v=ex([l,...f8.map(e=>m[e]),u]),y=v[(f8.indexOf(`hip`)+1)*_8*8+6],b=v[f8.length*_8*8+6],x=m.head[0];for(let t=0;t<p;t++)_(t)&&g[r[t*4]]===g8&&n[t*4]>.5&&(x=Math.min(x,e[t*3]));let S=[v,...p8.map(e=>ex([1,2,3,4].map(t=>m[`${e}${t}L`]))),ex([[x,m.head[1]+(m.head[0]-x)*.3,0],[(x+u[0])/2,(m.head[1]+u[1])/2,0],u])],C=new Float32Array(p*4),w=new Float32Array(p*6),T=new Uint8Array(p),E=new Float32Array(p),D=new Float32Array(p),O=new Float32Array(6),k=[0,0,0,0];for(let t=0;t<p;t++){let[i,a,o]=[e[t*3],e[t*3+1],e[t*3+2]],s=0,c=0;k.fill(0);for(let e=t*4;e<t*4+4;e++){let t=r[e];k[g[t]]+=n[e],h[t]&&n[e]>c&&(c=n[e],s=h[t])}let l=k[1]>k[2]||k[1]===k[2]&&i>(m.hip[0]+m.chest[0])/2?1:2,u=T[t]=k[g8]>k[l]?g8:l,d=s&&s<=v8;tx(i,a,o,v,d?0:4,d?8:1/0,!1,O),C.set([O[0]-y,O[1]],t*4),w.set(O.subarray(3),t*6),D[t]=E8((O[2]/Math.PI-C8[0])/(C8[1]-C8[0])),tx(i,a,o,S[u],0,1/0,u!==g8,O),C.set([O[0],O[1]],t*4+2),w.set(O.subarray(3),t*6+3),E[t]=E8((k[1]+k[2]+k[g8]-x8[0])/(x8[1]-x8[0]))*(u===g8?1:E8((O[0]-S8[u-1][0])/(S8[u-1][1]-S8[u-1][0])))}let A=[];for(let e=0;e<s[0];e+=3)_(o[e])&&_(o[e+1])&&_(o[e+2])&&A.push(o[e],o[e+1],o[e+2]);let j={positions:e,normals:t,corners:A,half:p},M=new Float32Array(f*4),N=new Float32Array(f*2);[h8,1].forEach(t=>{let n=u8(j,{first:C,ways:w,from:t,firm:w8,much:e=>(t?E[e]:1-E[e])+T8,kind:e=>t?T[e]:h8,turned:e=>e===1||e===2,top:n=>e[n*3+2]<.001&&C[n*4+t*2+1]<.02&&(!t||T[n]===g8)});for(let e=0;e<p;e++)for(let r of[e,e+p])M[r*4+t*2]=n[e*2],M[r*4+t*2+1]=n[e*2+1]});for(let e=0;e<p;e++)for(let t of[e,e+p])N[t*2]=E[e],N[t*2+1]=D[e];return{laid:M,limb:N,head:b-y}}var rx=2,ix=4;function ax(e,t){let n=t/2;if(e.byteLength!==ix+n*10)return null;let r=(e,t)=>new Float32Array(e.length*2).map((n,r)=>e[r%e.length]*t);return{laid:r(new Int16Array(e,ix,n*4),rx/32767),limb:r(new Uint8Array(e,ix+n*8),1/255),head:new Float32Array(e,0,1)[0]}}var ox=16,sx=()=>new Promise(e=>setTimeout(e,ox)),cx=Promise.resolve();function lx(e){let t=cx.then(e);return cx=t.then(sx,sx),t}var ux={calm:{lean:0,chest:0,neck:0,head:0,tail:0,wings:0,arms:[[-.1,-.82,.5],[.88,-.36,-.16],[.72,-.66,-.14]]},proud:{lean:5,chest:4,neck:5,head:-11,tail:-8,wings:.16,arms:[[-.25,-.85,.5],[.9,-.25,-.14],[.7,-.7,-.1]]},happy:{lean:2,chest:2,neck:0,head:4,tail:-12,wings:.1,arms:[[.1,-.8,.5],[.9,.05,-.15],[.85,-.45,-.05]]},curious:{lean:-7,chest:-4,neck:-8,head:17,tail:-10,wings:.05,arms:[[.15,-.85,.46],[.85,-.3,-.22],[.6,-.75,-.14]]},shy:{lean:-2,chest:-5,neck:-9,head:5,tail:8,wings:-.16,arms:[[-.05,-.86,.5],[.8,-.32,-.3],[.5,-.78,-.24]]}},dx=.6,fx=.2,px=.64,mx=.27,hx={hindL:0,foreL:.25,hindR:.5,foreR:.75},gx=e=>e*e*(3-2*e);function _x(e){let t=(e%1+1)%1;if(t<px)return[.5-t/px,0,Math.max(0,t/px-.75)*1.6];let n=(t-px)/.36;return[gx(n)-.5,Math.sin(Math.PI*n),(1-n)*.4]}var vx=e=>Math.hypot(e[1][0]-e[0][0],e[1][1]-e[0][1])+Math.hypot(e[2][0]-e[1][0],e[2][1]-e[1][1]),yx=(e,t,n)=>[1,2,3].map(r=>e[t+r+n]),bx=e=>Math.min(fx,vx(e)*dx),xx=e=>bx(yx(e,`hind`,`L`))/px,Sx=Math.PI*2,Cx=Math.PI/180,wx=.86,Tx=.056,Ex=.07,e5=.035,t5=.95,n5=.012,r5=.96,i5=[-1.36,-.75],a5={neck1:.62,neck2:.92},o5=[200,188,166,138,112,98],s5={stands:.06,walks:.12},c5=[.08,.08,.05,0,-.03,-.05],l5=.9,u5={fore:.045,hind:-.05},d5=.82,f5=[-1,.1,.45],p5=[1,.1,.12],m5=(e,t,n=1)=>e.map((e,r)=>e+t[r]*n),h5=(e,t)=>e.reduce((e,n,r)=>e+n*t[r],0),g5=(e,t)=>Math.hypot(...m5(e,t,-1)),_5=([e,t,n],r)=>{let i=Math.cos(r),a=Math.sin(r);return[e*i-t*a,e*a+t*i,n]},v5=(e,t)=>Math.atan2(t[1]-e[1],t[0]-e[0]),y5=(e,[t,n])=>Math.max(t,Math.min(n,e));function b5(e,t,n,r){let i=g5(e[0],e[1]),a=g5(e[1],e[2]),o=m5(n,t,-1),s=Math.min(Math.hypot(...o),(i+a)*.998),c=o.map(e=>e/Math.hypot(...o)),l=(i**2+s**2-a**2)/(2*s),u=Math.sqrt(Math.max(0,i**2-l**2)),d=m5(r,c,-h5(r,c)),f=Math.hypot(...d)||1,p=c.map((e,t)=>e*l+d[t]/f*u);return[p,m5(c.map(e=>e*s),p,-1)]}function x5(e){let[t,n,r]=yx(e,`fore`,`L`),i=g5(t,n)+g5(n,r),a=t[1]-e.hip[1],o=t[0]-e.hip[0],s=m5(e.hind1L,e.hip,-1),c=-1.1,l=0;for(let t=0;t<6;t++)l=e.hind1L[1]*r5-_5(s,c)[1],c=y5(Math.atan2(o,a)-Math.acos(y5((i*wx+Tx-l)/Math.hypot(a,o),[-1,1])),i5);return{pitch:c,high:l}}function S5(e,t){let[n,r,i]=yx(e,`fore`,`L`),a=n[1]-e.hip[1],o=n[0]-e.hip[0],s=(g5(n,r)+g5(r,i))*t5+Tx-t;return Math.min(0,Math.asin(y5(s/Math.hypot(a,o),[-1,1]))-Math.atan2(a,o))}function C5(e,t,n,r){let i={},a=m5(t,_5(m5(e.chest,e.hip,-1),n));for(let[t,n]of[[`L`,1],[`R`,-1]]){let o=yx(e,`fore`,t),s=m5(a,_5(m5(o[0],e.chest,-1),r)),c=[...b5(o,s,[s[0]+n5,Tx,o[2][2]*d5],[f5[0],f5[1],f5[2]*n]),[1,-.12,0]];ub([...o,e[`fore4${t}`]],c.map(e=>_5(e,-r))).forEach((e,n)=>{i[`fore${n+1}${t}`]=e})}return i}function w5({at:e,tip:t,wings:n,folded:r,curls:i=[]},a,o,s,c,l,{breath:u,wag:d,swing:f=1}){let{pitch:p,high:m}=x5(e),h=u??Math.sin(o*Sx*.35),g=a*Math.cos(o*Sx*2),_=a*Math.sin(o*Sx),v=bx(yx(e,`hind`,`L`)),y=p+.012*a*Math.sin(o*Sx*2+.8),b=y-.006*h,x=r&&n?n.map((e,t)=>r[t]+(e-r[t])*l):n,S=_5(m5(e.chest,e.hip,-1),y),C=(t,n)=>n===`hind`?_5(m5(t,e.hip,-1),y):m5(S,_5(m5(t,e.chest,-1),b)),w=[Ex-(C(e.fore1L,`fore`)[0]+C(e.hind1L,`hind`)[0])/2,m-a*.008-.006*g,0],T=b*(1-a5.neck1)+.015*h+.03*g+c*.3,E=b*(1-a5.neck2)+c*.5,D={hip:[.03*_,0,y],chest:[-.05*_,0,b-y],neck1:[0,0,T-b],neck2:[0,-s*.35,E-T],head:[0,-s*.65,c-E-.03*g]},O=y;o5.forEach((n,r)=>{let s=`tail${r+1}`,c=n*Cx-v5(e[s],e[`tail${r+2}`]??t),l=Math.atan2(Math.sin(c),Math.cos(c))+(i[r]??0);D[s]=db(O,c5[r]*(a?.5:1)+(a?s5.walks:s5.stands*f)*Math.sin((d??o*Sx*(a?1:.3))-r*.55),l),O=l});for(let[t,n]of[[`L`,1],[`R`,-1]]){let r=x??[.5,0,0];D[`wing1${t}`]=fb([`z`,-b*l5],[`y`,r[1]*n],[`x`,(r[0]+.04*h)*n],[`z`,r[2]]);for(let r of[`fore`,`hind`]){let i=yx(e,r,t),s=e[r+4+t],c=m5(w,C(i[0],r)),l=r===`fore`?b:y,u=a?0:u5[r]*n,[d,f,p]=a?_x(o-hx[r+t]):[0,0,0],m=(f*mx+p*.17)*v,h=r===`fore`?[c[0]-e5+d*v+u,Tx+m,i[2][2]*d5]:[c[0]+i[2][0]-i[0][0]+d*v+u,i[2][1]+m,i[2][2]],g=_5(r===`fore`?[1,-.12,0]:m5(s,i[2],-1),-p),_=[...b5(i,c,h,(r===`fore`?f5:p5).map((e,t)=>t===2?e*n:e)),g];ub([...i,s],_.map(e=>_5(e,-l))).forEach((e,n)=>{D[r+(n+1)+t]=e}),D[r+4+t]=[0,0,p]}}return{hip:w,wide:1,turns:D}}var T5=Math.PI*2,E5=Math.PI/180,e7=.05,t7=[.1,.1,.06,0,-.03,-.05],n7=.5,r7=[.24,-.1,-.16],i7=1.3,a7=2.1,o7=e=>Math.min(a7,Math.max(1,1/e)),s7=[[`L`,1],[`R`,-1]],c7=(e,t)=>Math.atan2(t[1]-e[1],t[0]-e[0]);function l7(e,t,n,r,i){let[a,o,s]=e,c=Math.hypot(o[0]-a[0],o[1]-a[1]),l=Math.hypot(s[0]-o[0],s[1]-o[1]),u=n[0]-t[0],d=n[1]-t[1],f=Math.min(Math.hypot(u,d),(c+l)*.999),p=Math.sign((o[0]-a[0])*(s[1]-a[1])-(o[1]-a[1])*(s[0]-a[0])),m=Math.acos(Math.max(-1,Math.min(1,(c**2+f**2-l**2)/(2*c*f)))),h=Math.atan2(d,u)-p*m,g=c7([t[0]+c*Math.cos(h),t[1]+c*Math.sin(h)],n),_=h-c7(a,o),v=g-c7(o,s);return[_-i,v-_,-r-v]}function u7(e,t,n,r={}){let{look:i=0,nod:a=0,spread:o=0}=r,s=t===`fly`?E7(e,n,i,r.behind):Object.hasOwn(e9,t)?i9(e,e9[t],e.settle?.[t]??n9,n,i,a,o,r):(e.fours?w5:m7)(e,+(t===`walk`),n,i,a,o,r);return e.neck&&!d7.includes(t)&&p7(s.turns,e.neck),e.lift&&[`stand`,`walk`].includes(t)&&f7.forEach((t,n)=>{s.turns[`tail${n+1}`][2]-=e.lift*t}),s}var d7=[`fly`,`lie`,`slide`],f7=[.45,.35,.2];function p7(e,{bends:[t,n],head:r}){for(let[i,a]of[[`neck1`,t],[`neck2`,n],[`head`,r-t-n]])e[i][2]+=a*E5}function m7({at:e,wings:t,folded:n,curls:r=[]},i,a,o,s,c,{breath:l,wag:u,swing:d=1,lean:f=0,near:p=1,arms:m=ux.calm.arms}){let h=n&&t?t.map((e,t)=>n[t]+(e-n[t])*c):t,g=n&&t?r7.map(e=>e*c):r7,_=l??Math.sin(a*T5*.35),v=i*Math.sin(a*T5),y=i*Math.sin(a*T5*2+1),b=e.fore3L[1]>d4,x=i*(.012+.008*Math.cos(a*T5*2))-.003*_*(1-i),S=i*.012*Math.sin(a*T5*2)+f,C=[e.hip[0],e.hip[1]-x,0],w={hip:[.03*v,0,S],chest:[-.06*v,0,0],neck1:[0,-o*.3,s*.3+.02*_+.03*y],neck2:[0,-o*.3,s*.2],head:[0,-o*.4,s*.5-.03*y-.02*_]};for(let e=1;e<=6;e++)w[`tail${e}`]=[0,t7[e-1]*(i?.5:1)+(i?.13:.06*d)*Math.sin((u??a*T5*(i?1:.3))-e*.55),r[e-1]??0];for(let[t,n]of s7)w[`wing1${t}`]=h?[(h[0]+g[0]+.04*_)*n,(h[1]+g[1])*n,h[2]+g[2],`YXZ`]:[(n7+.04*_)*n,0,0],b&&ub(yx(e,`fore`,t).concat([e[`fore4${t}`]]),m.map(([e,t,r])=>[e+.16*v*n,t+.03*_,r*n])).forEach((e,n)=>{w[`fore${n+1}${t}`]=e});for(let t of Object.keys(hx)){if(b&&t.startsWith(`fore`))continue;let n=t.slice(0,4),r=t[4],[o,s,c]=i?_x(a-hx[t]):[0,0,0],l=yx(e,n,r),u=[l[0][0]-e.hip[0],l[0][1]-e.hip[1]],d=Math.cos(S),f=Math.sin(S),m=i?-.02:(n===`hind`?-1:1)*(r===`L`?1:-1)*(b?p:.5)*e7,h=bx(l),g=e[n+4+r],_=[g[0]-l[2][0],g[1]-l[2][1]],v=Math.cos(c),y=Math.sin(c),x=n===`hind`?[g[0]+o*h+m-_[0]*v-_[1]*y,g[1]+s*mx*h+_[0]*y-_[1]*v]:[l[2][0]+o*h+m,l[2][1]+(s*mx+c*.17)*h];n===`hind`&&(w[n+4+r]=[0,0,c*(1-.5*s)]),l7(l,[C[0]+d*u[0]-f*u[1],C[1]+f*u[0]+d*u[1]],x,c,S).forEach((e,t)=>{w[n+(t+1)+r]=[0,0,e]})}return{hip:C,wide:1,turns:w}}var h7=[187,184,180,175,170,166],g7={hind:[198,181,180,178],fore:[226,206,192,186]},_7=7,v7=22,y7=[.5,.5],b7=1.15,x7=[.055,.045],S7=-.4,C7={back:.5,beats:e=>1.1-.34*e},w7={hind:-.16,fore:.05},T7={high:[.6,.4,.8,1.4,2.6,4,5.4,6.8,8,9],late:.62};function E7({at:e,tip:t,airy:n=1},r,i,a){let o=Math.sin(r*T5-.9),s=Math.sin(r*T5),c=e=>T7.high[e]*Math.sin(r*T5-e*T7.late),l={},u=(t,n,r,{round:i=0,before:a=0}={})=>(t.forEach((t,o)=>{let s=r[o]*E5-c7(e[t],n[o]),c=Math.atan2(Math.sin(s),Math.cos(s));l[t]=!o&&i?db(a,i,c):[0,0,c-a],a=c}),a),d=(_7+c(3))*E5-c7(e.hip,e.neck1),f=(v7+c(1))*E5-c7(e.neck1,e.neck2),p=d+(f-d)*y7[0],m=f*y7[1]+c(0)*E5,h=Math.cos(m),g=Math.sin(m),_=[h*x7[0]+g*x7[1],h*x7[1]-g*x7[0]];Object.assign(l,{hip:[0,0,d],chest:[0,0,p-d],neck1:[0,0,f-p],neck2:[0,0,m-f]}),Object.assign(l,{head:[0,-i*.5,.03*s-m]});for(let e of[`neck1`,`neck2`])l[e][1]=-i*.25;let v=h7.map((e,t)=>`tail${t+1}`);u(v,[...v.slice(1).map(t=>e[t]),t],h7.map((e,t)=>e-c(4+t)),{before:d});for(let[t,n]of s7){for(let r of[`hind`,`fore`]){let i=[1,2,3,4].map(e=>r+e+t),[a,s]=e[i[3]];u(i,[...i.slice(1).map(t=>e[t]),[a+.075,s-.008]],g7[r].map((e,t)=>e-c(4)-t*.7*o),{round:w7[r]*n,before:r===`fore`?p:d})}l[`wing1${t}`]=fb([`z`,(a?C7.back:S7)-p],[`y`,-.12*n],[`x`,(a?C7.beats(s):.92-.52*s)*n],[`z`,.33999999999999997]),l[`wing2${t}`]=[-.38*o*n,0,-.6,`ZXY`]}return{hip:[e.hip[0],e.hip[1]+.32-.035*Math.cos(r*T5+.3),0],wide:i7*n,neck:b7,skull:_,turns:l}}var e9={lie:{high:.118,back:.14,bends:{hip:-50,chest:-52,neck1:-80,neck2:-46,head:-2},haunch:{thigh:[.86,.16,.4],shin:2.95,toes:.12},tail:[192,190,181,175,169,161],arms:[-98,-62,-10,0],curl:[.35,.75,.75,.65,.5,.4],roof:{open:[1.3,.1,.84],folded:[.6,.5,.5]},wide:.66,breath:1.2,stretch:.54},sit:{high:.135,back:0,bends:{hip:10,chest:6,neck1:2,neck2:0,head:0},foot:.11,tail:[188,184,180,176,170,164],arms:null,curl:[.35,.75,.7,.6,.45,.35],wings:[.2,0,-.28],wide:.92,breath:.6},slide:{high:.125,back:.1,bends:{hip:-52,chest:-48,neck1:-26,neck2:-10,head:4},foot:-.2,tail:[184,181,179,176,172,168],arms:[-24,-12,-4,0],curl:[0,0,0,0,0,0],wings:[.15,.1,-.28],wide:1,breath:0}},t9=.22,n9={hip:0,back:0,lean:0,neck:0,head:0,arms:0,tail:0,wings:1};function r9(e,t,n,r,{thigh:i,shin:a,toes:o}){let s=t===`L`?1:-1,c=yx(e,`hind`,t),[l,u,d]=c,f=(e,t)=>Math.hypot(...e.map((e,n)=>e-t[n])),p=Math.cos(r),m=Math.sin(r),h=n+f(l,u)*i[1]/Math.hypot(...i),g=Math.max(-.95,Math.min(.95,(d[1]-h)/f(u,d))),_=Math.sqrt(1-g*g);return ub(c,[[i[0],i[1],i[2]*s],[Math.cos(a)*_,g,Math.sin(a)*_*s]].map(([e,t,n])=>[p*e+m*t,p*t-m*e,n]),{trunk:r,round:o*s})}function i9({at:e,tip:t,wings:n,folded:r,fours:i},{high:a,back:o,bends:s,foot:c,haunch:l,tail:u,arms:d,curl:f,wings:p,roof:m,wide:h,breath:g,stretch:_},v,y,b,x,S,{breath:C,wag:w,swing:T=1,side:E=1}){let D=(C??Math.sin(y*T5*t9))*g*E5,O=r&&n?n.map((e,t)=>r[t]+(e-r[t])*S):n,k=[e.hip[0]-o-v.back,a*(e.hip[1]/.27)+v.hip,0],A=i&&!d,j=A?S5(e,k[1])-s.hip*E5:0,M={hip:s.hip*E5+v.lean+D+j,chest:s.chest*E5+v.lean+D*2+j,neck1:s.neck1*E5+v.neck+j*.3,neck2:s.neck2*E5+v.neck,head:s.head*E5+v.head+x},N={hip:[0,0,M.hip],chest:[0,0,M.chest-M.hip],neck1:[0,-b*.2,M.neck1-M.chest],neck2:[0,-b*.2,M.neck2-M.neck1],head:[0,-b*.6,M.head-M.neck2]},P=(t,n,r,i,a=()=>0)=>t.forEach((t,o)=>{let s=r[o]*E5-c7(e[t],n[o]),c=Math.atan2(Math.sin(s),Math.cos(s));N[t]=db(i,a(o),c),i=c});A&&Object.assign(N,C5(e,k,M.hip,M.chest));let F=u.map((e,t)=>`tail${t+1}`);P(F,[...F.slice(1).map(t=>e[t]),t],u.map((e,t)=>e+(t<2?v.tail/E5:0)),M.hip,e=>E*f[e]+.02*T*Math.sin((w??y*T5*.13)-e*.5));for(let[t,n]of s7){let i=yx(e,`hind`,t),a=Math.cos(M.hip),o=Math.sin(M.hip),s=[i[0][0]-e.hip[0],i[0][1]-e.hip[1]],u=[k[0]+a*s[0]-o*s[1],k[1]+o*s[0]+a*s[1]];if((l?r9(e,t,u[1],M.hip,l):l7(i,u,[k[0]+c,i[2][1]],0,M.hip).map(e=>[0,0,e])).forEach((e,n)=>{N[`hind${n+1}${t}`]=e}),d){let n=[1,2,3,4].map(e=>`fore${e}${t}`),[r,i]=e[n[3]];P(n,[...n.slice(1).map(t=>e[t]),[r+.075,i-.008]],d.map((e,t)=>e+(t<3?v.arms/E5:0)),M.chest)}let[f,h,g]=m?r?m.folded:m.open:[];N[`wing1${t}`]=m?fb([`z`,-M.chest],[`y`,h*n],[`x`,(D-g)*n],[`z`,f]):O?[(O[0]+p[0]+D)*n,(O[1]+p[1])*n,O[2]+p[2]-M.chest*a9,`YXZ`]:[(n7+D)*n,0,-M.chest*a9]}return{hip:k,wide:h*v.wings,neck:_?Math.min(1.4,Math.max(1,_/Math.hypot(e.head[0]-e.chest[0],e.head[1]-e.chest[1]))):1,turns:N}}var a9=.6,o9=3.7,s9=.22;function c9(e){let t=e%o9;return t<s9?1-(1-Math.sin(t/s9*Math.PI))**3:0}var l9=.94,u9=.014;function d9({positions:e,normals:t,weights:n,held:r,index:i},a,o){let s=e.length/3,c=new Map,l=[],u=[];function d(n,r){let i=n<r?n*65536+r:r*65536+n,a=c.get(i);if(a!==void 0)return a;let u=-1;return o(n)&&o(r)&&t[n*3]*t[r*3]+t[n*3+1]*t[r*3+1]+t[n*3+2]*t[r*3+2]<l9&&Math.hypot(e[n*3]-e[r*3],e[n*3+1]-e[r*3+1],e[n*3+2]-e[r*3+2])>u9&&(u=s+l.length,l.push([n,r])),c.set(i,u),u}for(let e=0;e<i.length;e+=3){let t=[i[e],i[e+1],i[e+2]],n=t.map((e,n)=>d(e,t[(n+1)%3])),r=n.filter(e=>e>=0).length;if(!r){u.push(...t);continue}if(r===3){u.push(t[0],n[0],n[2],n[0],t[1],n[1],n[2],n[1],t[2],...n);continue}let a=r===1?n.findIndex(e=>e>=0):(n.findIndex(e=>e<0)+1)%3,[o,s,c]=[0,1,2].map(e=>t[(a+e)%3]),[l,f]=[n[a],n[(a+1)%3]];r===1?u.push(o,l,c,l,s,c):u.push(l,s,f,o,l,f,o,f,c)}let f=s+l.length,p=(e,t)=>{let n=new e.constructor(f*t);return n.set(e),n},m={positions:p(e,3),normals:p(t,3),weights:p(n,4),held:p(r,4),index:Uint16Array.from(u),more:{}};for(let[e,[t,n]]of Object.entries(a)){let r=m.more[e]=p(t,n);l.forEach(([e,i],a)=>{for(let o=0;o<n;o++)r[(s+a)*n+o]=(t[e*n+o]+t[i*n+o])/2})}return l.forEach(([i,a],o)=>{let c=(s+o)*3,l=[0,1,2].map(t=>e[a*3+t]-e[i*3+t]),u=e=>l[0]*t[e*3]+l[1]*t[e*3+1]+l[2]*t[e*3+2],d=u(i),f=-u(a),p=[0,1,2].map(e=>t[i*3+e]+t[a*3+e]),h=Math.hypot(...p)||1;for(let n=0;n<3;n++)m.positions[c+n]=(e[i*3+n]+e[a*3+n])/2-(d*t[i*3+n]+f*t[a*3+n])/8,m.normals[c+n]=p[n]/h;let g=new Map;for(let e of[i,a])for(let t=e*4;t<e*4+4;t++)n[t]&&g.set(r[t],(g.get(r[t])??0)+n[t]);let _=[...g].sort(([e,t],[n,r])=>r-t||e-n).slice(0,4),v=_.reduce((e,[,t])=>e+t,0);_.forEach(([e,t],n)=>{m.held[(s+o)*4+n]=e,m.weights[(s+o)*4+n]=t/v})}),m}var f9=[`inner`,`skin`,`worn`,`winged`],p9=1.5,m9=-.5,h9=.5,g9=19;function _9(e,t,n,r){let i=e=>t[e]>p9||t[e]===5?`inner`:t[e]>m9&&n[e*4+3]<=h9?`skin`:r[e*2+1]>g9?`winged`:`worn`,a=Object.fromEntries(f9.map(e=>[e,[]])),o={},s=new e.constructor(e.length);for(let t=0;t<e.length;t+=3)a[i(e[t])].push(e[t],e[t+1],e[t+2]);let c=0;for(let e of f9)a[e].length&&(s.set(a[e],c),o[e]=[c,a[e].length],c+=a[e].length);return{index:s,portions:o}}var v9=e=>Math.min(1,Math.max(0,e)),y9=(e=1)=>v9(e-1);function b9(e,t,n){let r=m(n),i=y9(n),a=e=>my[e][0]*r+my[e][1]*i,{neck:o,legs:s}=O(e),c=A(ne.spots,(1-ne.painted)*m(n,ne.until));return{...t,spots:t.spots.concat(c),neck:t.neck-Math.max(0,o)*r+a(`neck`),short:t.short+Math.max(0,s)*r*.5,head:t.head+a(`head`),belly:t.belly+a(`belly`),wings:t.wings*(1+a(`wings`)),tail:a(`tail`),arms:a(`arms`),horns:1+a(`horns`)}}var x9=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],S9=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],C9=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],$=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},w9=(e,t,n)=>e.map((e,r)=>e+(t[r]-e)*n);function T9(e,t){let n=Math.min(1,Math.max(0,t))*(e.length-1),r=Math.min(e.length-2,Math.floor(n));return Array.isArray(e[0])?w9(e[r],e[r+1],n-r):e[r]+(e[r+1]-e[r])*(n-r)}function E9(e,t,{flat:n=1,across:r=[0,0,1],tones:i,around:a=6,rings:o=0}){let s=[],c=[],l=[],u=[],d=e.length-1;return e.forEach((f,p)=>{let m=$(x9(e[Math.min(d,p+1)],e[Math.max(0,p-1)],-1)),h=$(x9(r,m,-C9(r,m))),g=S9(m,h);for(let e=0;e<a;e++){let r=e/a*Math.PI*2,u=Math.cos(r),m=Math.sin(r);s.push(...x9(x9(f,h,u*t[p]),g,m*t[p]*n)),c.push(...$(x9(x9([0,0,0],h,u*n),g,m))),l.push(...i[p],p/d*o)}if(p)for(let e=0;e<a;e++){let t=(p-1)*a+e,n=(p-1)*a+(e+1)%a;u.push(t,n,t+a,n,n+a,t+a)}}),nS({at:s,out:c,tone:l,corners:u})}function eS(e,t,n,r){let i=[],a=[],o=[],s=[],c=e.length;for(let s of[1,-1])e.forEach((l,u)=>{let d=Math.min(c-1,u+1),f=Math.max(0,u-1),p=$(S9(x9(e[d],e[f],-1),x9(t[u],l,-1))).map(e=>e*s);for(let[e,s,c]of[[l,1,0],[t[u],.25,1]])i.push(...x9(e,p,n*s)),a.push(...p),o.push(...r[u][c],0)});let l=c*2,u=e=>{for(let t=0;t+1<c;t++){let n=e+t*2;s.push(n,n+2,n+1,n+2,n+3,n+1)}};u(0),u(l);for(let e=0;e+1<c;e++)s.push(e*2+1,e*2+3,l+e*2+1,e*2+3,l+e*2+3,l+e*2+1);for(let e of[0,(c-1)*2])s.push(e,e+1,l+e,e+1,l+e+1,l+e);return nS({at:i,out:a,tone:o,corners:s})}function tS(e,t,n){let r=[],i=[],a=[],o=[],s=e.length,c=e[0].length,l=s-1;for(let o of[1,-1])e.forEach((s,u)=>s.forEach((d,f)=>{let p=e[Math.min(l,u+1)],m=e[Math.max(0,u-1)],h=Math.max(1,f),g=$(S9(x9(p[h],m[h],-1),x9(s[h],s[h-1],-1))).map(e=>e*o);r.push(...x9(d,g,t*(f===c-1?.3:1))),i.push(...g),a.push(...n[u][f],0)}));let u=s*c,d=(e,t,n,r)=>o.push(e,t,n,t,r,n);for(let e=0;e<l;e++)for(let t=0;t<c-1;t++)for(let n of[0,u]){let r=n+e*c+t;d(r,r+c,r+1,r+c+1)}for(let e=0;e<l;e++){let t=e*c+c-1;d(t,t+c,u+t,u+t+c)}for(let e of[0,l*c])for(let t=0;t<c-1;t++)d(e+t,e+t+1,u+e+t,u+e+t+1);return nS({at:r,out:i,tone:a,corners:o})}function nS(e){let{at:t,out:n,corners:r}=e,i=(e,t)=>[e[t*3],e[t*3+1],e[t*3+2]];for(let e=0;e<r.length;e+=3){let[a,o,s]=r.slice(e,e+3);C9(S9(x9(i(t,o),i(t,a),-1),x9(i(t,s),i(t,a),-1)),x9(x9(i(n,a),i(n,o)),i(n,s)))<0&&([r[e+1],r[e+2]]=[s,o])}return e}function rS({at:e,out:t,tone:n,corners:r,rounds:i,grain:a,cut:o,folded:s}){let c=e=>e.map((e,t)=>t%3==2?-e:e);return{at:c(e),out:c(t),tone:n,rounds:i,grain:a,cut:o,folded:s&&{at:c(s.at),out:c(s.out)},corners:r.map((e,t)=>r[t-t%3+[0,2,1][t%3]])}}var iS=[[.5,.86],[.85,.5],[1,.06]],aS=.004,oS=Math.PI/180,sS=11,cS=.03;function lS({root:e,lean:t,bend:n,long:r,wide:i,spread:a,seat:o=0,blunt:s=0,grain:c,lit:l,dark:u,tines:d=[],steps:f=sS}){let p=[e],m=[],h=[],g=r/f;for(let e=0;e<=f;e++){let c=e/f,d=Math.max(0,c*r-o)/(r-o),_=(t+n*d)*oS;e<f&&p.push(x9(p[e],$([-Math.sin(_),Math.cos(_),a[0]+(a[1]-a[0])*c]),g)),m.push(i*(s*.6+(1-s*.6)*(1-c)**.75+.02)*(c*r<o*.5?.6:1)),h.push(w9(u,l,Math.min(1,d*1.7)))}let _=m.at(-1),v=$(x9(p.at(-1),p.at(-2),-1)),y=_>aS?iS:[],b=[E9([...p,...y.map(([e])=>x9(p.at(-1),v,e*_))],[...m,...y.map(([,e])=>e*_)],{tones:[...h,...y.map(()=>h.at(-1))],around:c===`faceted`?4:6,rings:c===`ringed`?Math.round(r/cS):0})];for(let{t:e,turn:i,long:o,wide:s,bend:h=0}of d)b.push(...lS({root:T9(p,e),lean:t+n*e+i,bend:h,long:r*o,wide:T9(m,e)*s,spread:[a[0]*.7+(a[2]??0),a[1]+(a[2]??0)*.6],grain:c,lit:l,dark:u,steps:Math.ceil(f*.6)}).pieces);return{line:p,pieces:b}}function uS([e,t],n,{wide:r,high:i,uneven:a,folds:o},{lit:s,dark:c}){let l=$(x9(t,e,-1)),u=[0,.45,.8,1].map(n=>x9(e,x9(t,e,-1),n*(1+i/Math.hypot(...x9(t,e,-1))))),d=E9(u,[.55,r*1.02,r*.97,1.02].map(e=>n*e),{tones:[s,w9(s,c,.05),w9(s,c,.2),w9(s,c,.75)],around:7,rings:o});d.rounds=u.flatMap(()=>Array.from({length:7},(e,t)=>1-Math.abs(t/7*2-1)));for(let e=2;e<4;e++)for(let t=0;t<7;t++){let n=a*(e-1.4)*[.6,-.5,.2,.9,-.2,-.8,.4][t];for(let r=0;r<3;r++)d.at[(e*7+t)*3+r]+=l[r]*n}return d}var dS=Math.PI/180,fS=.012,pS=.9,mS=38,hS=[.98,.97,.93],gS=.09,_S=.4,vS=1.5,yS=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],bS=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],xS=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],SS=(e,t)=>$(bS(e,t,-yS(e,t))),CS=(e,t,n)=>bS(bS(e.map(e=>e*Math.cos(n)),xS(t,e),Math.sin(n)),t,yS(t,e)*(1-Math.cos(n)));function wS(e,t,n,r,i,a=i.out){let o=[],s=[],c=[],l=[],d=[],f=[],p=n%4,m=Math.floor(n/4),h=.5-u;return e.forEach(([n,g,_],v)=>{let y=v/(e.length-1);for(let e=0;e<t;e++){let b=e/(t-1)*2-1;if(o.push(...bS(bS(n,g,b),_,b*b)),s.push(...a),c.push(...r),d.push([(p+.5+b*h)/4,(m+1-u-y*(1-2*u))/13]),f.push([8+i.uv[0],8+i.uv[1],y]),e&&v){let n=(v-1)*t+e-1,r=n+t;l.push(n,n+1,r,n+1,r+1,r)}}}),{at:o,out:s,tone:c,corners:l,grain:d,places:f}}function TS({spot:e,up:t,way:n,across:r,lean:i,bend:a=16,long:o,broad:s,cell:c,tone:l,faces:u,sweeps:d=!1}){let f=d?3:2,p=[],m=r.map(e=>e*o*s/2),h=bS(e.at,e.out,-.012);for(let e=0;e<=f;e++){let r=(i+a*e/f)*dS;e&&(h=bS(bS(h,t,Math.cos(r)*(o+fS)/f),n,Math.sin(r)*(o+fS)/f));let s=d?r*e/f:0;p.push([h,s?bS(m.map(e=>e*Math.cos(s)),t,-Math.sin(s)*Math.hypot(...m)):m,[0,0,0]])}return wS(p,2,c,l,e,u)}function ES(e,t,n,r,i){let a=[],o=[],s=[],c=[],l=[],d=r%4,f=Math.floor(r/4),p=Math.cos(n*dS),m=Math.sin(n*dS);for(let n of[0,1])e.forEach(({spot:e,long:r,way:h},g)=>{a.push(...n?bS(bS(e.at,e.out,p*r),h,m*r):bS(e.at,e.out,-.012)),o.push(...e.out),s.push(...i),c.push([(d+u+(t%4+g)/4*(1-2*u))/4,(f+1-u-n*(1-2*u))/13]),l.push([8+e.uv[0],8+e.uv[1],n])});return{at:a,out:o,tone:s,corners:[0,1,2,1,3,2],grain:c,places:l}}var eC=.45;function tC({cell:e,long:t,wide:n,up:r,face:i,bend:a,cup:o,falls:s=0},c,l,u){let d=$([-r[0],r[1],r[2]]),f=SS(i,d),p=$(xS(d,f)),m=[],h=t*u;for(let e=0;e<=4;e++){let r=e/4,i=e?0:fS*1.6,l=bS(bS(bS(c.at,d,h*r-i),f,-a*t*r*r),[0,-1,0],s*h*r*r);m.push([l,p.map(e=>e*n*u/2),f.map((e,t)=>e*o*n*(.5+.5*r)-d[t]*h*o*eC*r**3)])}return wS(m,3,e,l,c,$(bS(c.out,f,.7)))}function nC({cell:e,long:t,wide:n},r,i,a,o){let s=SS([-1,0,0],r.out),c=$(xS(r.out,s)),l=c[1]<0?c.map(e=>-e):c,u=[],d=(e,t)=>{let n=bS(bS(bS(r.at,s,e),l,t),r.out,-.05);return bS(i.hit(n,r.out,.12)?.at??bS(n,r.out,.05),r.out,.007)};for(let e=0;e<=4;e++){let r=(e/4-.5)*t*o,[i,a,s]=[-.5,0,.5].map(e=>d(e*n*o,r));u.push([a,bS(s,i,-1).map(e=>e/2),bS(bS(i,s),a,-2).map(e=>e/2)])}let f=wS(u,3,e,a,r);return{...f,corners:f.corners.map((e,t)=>f.corners[t-t%3+[0,2,1][t%3]]),places:f.places.map(([e,t])=>[e,t,vS])}}var rC=e=>({...rS(e),places:e.places});function iC({of:e=`hide`,tone:t,tints:n,hide:r=.15,pale:i=0},a,o){let s=n?C[Object.hasOwn(C,o??``)?o:n[0]]:t;return s?[...s,r]:e===`hide`?[...hS,1-i]:[...w9(w9(a[e].lit,a[e].dark,.12),hS,i),0]}var aC=e=>new Set([`tooth`,...Object.keys(n(e)).flatMap(e=>S[e])]);function oC(e,t,i,a,o=1,s=0){let c=[],u=r((oe(e.species)^20973)>>>0),d=e=>(u()-.5)*2*e,f=n(e,s),p=e.look?.sortTint,{at:m}=i,h=(e,t,n)=>{c.push({piece:e,seat:t,right:!1}),n||c.push({piece:rC(e),seat:t,right:!0})},g=e=>{let{tone:t,tints:n}=l[e],[r,i,o,c]=iC(l[e],a,p);return t||n?[r,i,o,c]:[...w9([r,i,o],hS,.6*s),c*(1-.6*s)]};function _(e,{spot:t,up:n=t.out,way:r,across:i,lean:a,long:s,alone:c=!1,bend:u,faces:f,slim:p=1,sweeps:m}){let{cell:_,broad:v,wild:y}=l[e],b=d(y*pS),x=o*(1+d(y*.25));h(TS({spot:t,up:n,way:CS(r,n,b),across:CS(i,n,b),lean:a+d(y*14),bend:u,sweeps:m,long:s*x,cell:_,faces:f,broad:p*v*(1+d(y*.15)),tone:g(e)}),t.seat,c)}function v(e,n,r){let{ribbon:i,big:a=1,few:s=1}=l[r],c=g(r);for(let{aside:u,count:d,long:f,over:p,from:m,to:g,lean:v,locks:y}of e){let e=null,b=Math.max(2,Math.round(d*s));for(let s=0;s<b;s++){let d=m+(g-m)*(s+.5)/b,[x,S,C,w]=T9(n,d),[T,E]=T9(n,d-.02),[D,O]=T9(n,d+.02),k=$([C,w,0]),A=u*dS,j=t.last([x-k[0]*gS,S-k[1]*gS,.002],k,.14);if(!j)continue;let M=t.hit(bS(j.at,k,-.004),k.map(e=>-e),_S),N=Math.min(gS,M?Math.hypot(...bS(M.at,j.at,-1))/2:gS),P=u?t.hit(bS(j.at,k,-N),$([k[0]*Math.cos(A),k[1]*Math.cos(A),Math.sin(A)]),_S):{...j,out:k};if(!P){e=null;continue}let F=SS([D-T,O-E,0],P.out),I=f*a*T9(p,s/Math.max(1,b-1));if(i!==void 0&&!y){let t={spot:P,way:F,long:I*o};e&&h(ES([e,t],s,v,i,c),[e.spot.seat,P.seat,e.spot.seat,P.seat],!u),e=t;continue}let ee=l[r].wild>.3&&s%2?mS*dS*(s%4>1?1:-1):0;_(r,{spot:P,way:F,across:u&&l[r].flat?$(xS(P.out,F)):CS(F,P.out,ee),lean:v,long:I,alone:!u,sweeps:y})}}}let b={ridge:(e,t)=>v(e,i.back,t),crest(e,t){let[n]=i.back,r=Math.min(m.head[0]+.1,i.eye[0]+.01),a=[0,1,2,3,4].map(e=>i.brow(r+(n[0]-r)*e/4)),o=a.length-1;v(e,a.map(([e,t],n)=>{let[r,i]=a[Math.max(0,n-1)],[s,c]=a[Math.min(o,n+1)],[l,u]=$([c-i,r-s,0]);return[e,t,l,u]}),t)},plume(e,t){let{end:n,way:r,seat:a,uv:o}=i.tail,s=$([-r[1],r[0],0]);for(let[i,c,l]of e){let e=$(bS(r.map(e=>e*Math.cos(i*dS)),l?[0,0,1]:s,Math.sin(i*dS))),u=$(xS(e,l?s:[0,0,1]));_(t,{spot:{at:bS(n,r,-.02),out:s,uv:o,seat:a},up:e,way:l?s:u,across:u,lean:0,bend:l?0:10*Math.sign(i),long:c,alone:!0})}},spurs(e,n){for(let[r,i,a,o,s,c]of e){let e=m[`${r}${i}L`],u=m[`${r}${a}L`],d=$(bS(u,e,-1)),f=SS([-1,0,.25],d),p=t.hit(w9(e,u,o),f,_S);p&&_(n,{spot:p,up:f,way:d,across:l[n].flat?$(xS(f,d)):d,lean:c,long:s})}},skirt(e,n){for(let[r,i,a,o,s,c,l]of e){let e=!m[r],u=m[r]??m[`${r}L`],d=m[i]??m[`${i}L`],f=$(bS(d,u,-1)),p=r.startsWith(`neck`)?f.map(e=>-e):f,h=SS(r.startsWith(`tail`)?[0,1,0]:[-1,.2,0],f),g=SS([0,0,1],f),v=w9(u,d,a),y=null;for(let r=0;r<o;r++)for(let i of e?[1,-1]:[1]){let e=(r+.5)/o*l*dS*i,a=bS(h.map(t=>t*Math.cos(e)),g,Math.sin(e)),u=t.hit([v[0],v[1],Math.max(.002,v[2])],a,_S);y??=u?.uv,u&&_(n,{spot:{...u,out:a,uv:y},way:p,across:$(xS(a,p)),lean:c+r%2*5,long:s*(1-r%2*.08)})}}},beard({chin:n,brows:r},a){let{eye:o}=i,c=(f.beard&&e.look?.beard?1:.45+.55*s)*(l[a].flat?.85:1),u=t.last([o[0],o[1]-.09,.002],[1,0,0],_S)?.at[0]??o[0]+.15,d=m.jaw?.[0]??o[0]-.1;for(let[e,r,i,s]of n){let n=r*dS,l=t.last([d+(u-d)*e,o[1]-.08,.002],[0,-Math.cos(n),Math.sin(n)],.2);if(!l)continue;let f=$([0,-1,r?.12:0]),p=[-1,0,0];for(let e of r?[$([-.8,0,.6])]:[p,[0,0,1]])_(a,{spot:l,up:f,way:p,across:e,lean:s,long:i*c,bend:22,alone:!r,faces:$([.35,.3,r?.8:0])})}for(let[e,n,o,s]of i.brows?r:[]){let[r,l]=T9(i.brows,e),u=t.last([r,l-.012,.002],$([0,.2,1]),_S);u&&_(a,{spot:u,up:$([-.35,.75,.55]),way:$([-.95,.05,.3]),across:$([-.2,.75,-.6]),lean:o,long:n*c,bend:s,slim:.42})}},coat({on:e,apart:n,up:a,long:o,lean:s},c){let{flat:u}=l[c],d={hip:`tail1`,chest:`hip`,neck2:`neck1`,neck1:`chest`,head:`neck2`},f=e=>m[e]??m[`${e}L`],p=e=>d[e]??e.replace(/\d/,e=>Number(e)+1),h=e=>f(p(e))?bS(f(p(e)),f(e),-1):[-1,-.3,0];for(let l of t.spots(e.join(),n,t=>e.includes(i.holds(t)),({out:e})=>e[1]>a,r(n*1e4))){let e=SS(h(i.holds(l.seat)),l.out);_(c,{spot:l,way:e,across:CS($(xS(l.out,e)),l.out,u?0:.5),lean:s,long:o})}}};for(let e of Object.keys(b))f[e]&&b[e](y[e][f[e][0]],f[e][1]);let x=ae(e);if(x)for(let e=0;e<(x.many??1);e++){let[n,r]=x.away,s=(r-e*24)*dS,c=t.hit([i.eye[0]-n-e*.012,i.eye[1],.002],[0,Math.sin(s),Math.cos(s)],_S),l=iC(x,a,p);c&&h(x.flat?nC(x,c,t,l,o):tC({...x,up:[x.up[0],x.up[1]-e*.55,x.up[2]]},c,l,o),c.seat)}return c}var sC=.24,cC=`
#define PAINTED_AT .41 // so much of the painting is one height of the body
#define PATCH .028 // so much of it round a place is the same hide: to and fro over that it goes on over the wing
// The skin of its body goes on over the root of its wing, drawn as there, then come the rows of its roots. raised: how high the skin is, once that is known -> how much is hide
float socketed(inout vec3 c, inout vec3 n, inout float raised) {
    vec2 at = vec2(vUv.y * 1.66, (1. - vTone.g) * ${sC.toFixed(3)}), about = PATCH * (2. * abs(fract(at * PAINTED_AT / (2. * PATCH)) - .5) - .5);
    if (at.y > rootHow.y * 1.1) return 0.;
    n *= dot(n, vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])) < 0. ? -1. : 1.; // a wing has two sides
    raised = skinDeep > 0. ? skinAt(normalize(cross(dFdx(vAt), dFdy(vAt)))) : .5;
    float far = .42, h = raised, rows;
    vec3 skin = mix(texture2D(map, hideAt.xy + about, -.4).rgb, texture2D(map, hideAt.zw + about, -.4).rgb, .5 + .5 * sin(at.x * 23. + 3. * sin(at.y * 37.)));
#ifdef LAID
    dab = texture2D(dabs, at / DAB_WIDE); skin = backed(skin, hideBack) * (1. + dabHow.y * (dab.a - .5) * vec3(1.15, 1., .8));
#endif
    skin = colourOf(skin).rgb;
#ifdef HIDED
    vec4 one = vec4(.5); float shown = 0.;
    if (!MOSSY) { one = hideOver(at, 1.); shown = clearly(at); h = mix(h, one.x, min(1., shown)); far = mix(far, .74, min(1., shown)); } // a skin of scales ends by itself, others in the rows of its roots
#endif
    c = rooted(c, skin, at.y, at.x, rows);
    vec2 over = overgrown(at, h, far);
#ifdef HIDED
    skin = hided(skin, n, shown * over.x, one);
#endif
    c = mix(c * (1. - .20 * over.y), skin, over.x);
    return max(over.x, rows);
}`,lC=`
#define MOSSY (hideForm.x > 2.5 && hideForm.x < 3.5)
uniform vec4 hideForm; // which, how large one is, how deep, how much of what is painted goes away
uniform vec3 hideMore; // how unlike they are, how much darker some groups are, where its head begins
uniform float tall; // of a height, in the world
uniform sampler2D mossy; // moss from above, a tile: red: light and shade, green: how high
float chanceAt(vec2 id) { return fract(sin(dot(floor(id * 2. + .5), vec2(127.1, 311.7))) * 43758.5453); }
// Of each: how high the skin is there, 0..1, by chance how light, where its middle is
vec4 beadAt(vec2 q, float round_) {
    vec2 r = vec2(1., 1.7320508), a = mod(q + .5 * r, r) - .5 * r, b = mod(q, r) - .5 * r, g = dot(a, a) < dot(b, b) ? a : b, id = q - g;
    float d = dot(g, g) / .27; // one touches the next
    return vec4(mix(smoothstep(1.02, .45, d), sqrt(max(0., 1. - d)), round_), chanceAt(id), id);
}
vec4 plateAt(vec2 q) { // a rectangle with a keel that rises to its end
    vec2 id = floor(q) + .5, f = q - id, e = abs(f) - vec2(.36, .37);
    float box = length(max(e, 0.)) + min(max(e.x, e.y), 0.);
    return vec4(smoothstep(.12, -.05, box) * (.55 + .45 * smoothstep(.30, .02, abs(f.y)) * smoothstep(.55, -.45, f.x)), chanceAt(id), id);
}
vec4 hideOver(vec2 at, float limb) {
    float s = hideForm.y * mix(1., .78, limb);
    if (hideForm.x < 1.5) return beadAt(at / s, 1.);
    if (hideForm.x > 3.5) { // here and there a larger one lies among the small ones
        vec4 big = beadAt(at / (s * 2.7) + .37, 1.), small = beadAt(at / s, 1.);
        return big.y > .70 && big.x > .05 ? vec4(big.x, 1.3, big.zw * 2.7) : small;
    }
    float rows = 3. * step(at.x, hideMore.z - .02) * (1. - limb), wide = s * 1.45;
    return rows > .5 && at.y < rows * wide ? plateAt(vec2(at.x / (s * 1.75), at.y / wide)) : beadAt(vec2(at.x * .86, at.y - rows * wide) / s, .35);
}
// The bands of a chameleon, over its back and round its limbs, narrow towards the belly; a broken pale line along its side, pale grains. grain: how light this one is, by chance
vec3 banded(vec3 c, vec2 at, float limb, float grain) {
    float skull = limb * smoothstep(-.06, .02, vAt.x - headAt.x) * step(headAt.y - .22, vAt.y), wide = mix(.150, mix(.068, .105, skull), limb), u = (at.x + .022 * sin(at.y * 27. + at.x * 5.) + .009 * sin(at.y * 71. + at.x * 23.)) / wide, id = floor(u), own = chanceAt(vec2(id, 3.)), low = mix(.21 + .10 * own, 9., limb);
    float half_ = mix(.52 + .16 * own, mix(.44, .30, skull), limb) * (1. - .80 * smoothstep(.03, low, at.y)), off = abs(fract(u) - .5) * 2. - half_, band = smoothstep(.07, -.05, off + .06 * (min(grain, 1.) - .5));
    float side = (1. - limb) * smoothstep(.021, .010, abs(at.y - .118 - .010 * sin(at.x * 17.)) + .008 * sin(at.x * 63.)) * smoothstep(-.45, .15, sin(at.x * 31. + 2. * sin(at.x * 11.)));
    float light = lightOf(c); vec3 second = mix(c, endTone.rgb * light / max(lightOf(endTone.rgb), .05), .75), pale = mix(c, vec3(1., .95, .80) * (.35 + .62 * light), .62);
    vec3 dark = second * mix(.46, .62, own);
    c = mix(c, dark, band * hideMore.y);
    c = mix(c, pale, max(side * .85, smoothstep(.20, .02, abs(off - .10)) * .26) * hideMore.y); // the rim of each band is lit
    c = mix(c, second * 1.25, smoothstep(.62, .70, grain) * smoothstep(.78, .70, grain) * smoothstep(-.1, .5, off) * .55); // freckles between the bands
    return mix(c, pale, step(.90, grain) * step(grain, 1.01) * .6);
}
// How much of a place is under moss, 0..1. paint: what is painted there
float mossAt(vec3 paint) {
    float ragged = .020 * sin(vLaid.x * 41.) + .013 * sin(vLaid.x * 97. + 1.);
    return min(1., smoothstep(-.02, .06, paint.g - paint.r) + smoothstep(.10, .04, vLaid.y + ragged) * smoothstep(.45, .15, vLimb) * smoothstep(.05, .0, vAt.x - headAt.x)); // its throat is as near to the spine as its nape
}
vec3 mossed(vec3 c, inout vec3 n, float cover) {
    vec2 at = (vLimb > .5 ? vLaid.zw : vLaid.xy) / hideForm.y; vec4 m = texture2D(mossy, at);
    float bed = cover * 1.3 - (1. - m.g) * .55, there = smoothstep(.22, .34, bed), green = smoothstep(-.02, .06, c.g - c.r);
    vec3 moss = mix(vec3(.40, .49, .27) * (.55 + .6 * dot(c, vec3(.34))), c, green) * (.34 + 1.22 * m.r) + vec3(.10, .09, .0) * smoothstep(.62, .95, m.r);
    // a small flower here and there
    vec2 cell = floor(at * 5.5) + .5, off = at * 5.5 - cell - (vec2(chanceAt(cell), chanceAt(cell + 7.)) - .5) * .6; float far = length(off), petals = .15 * (.72 + .28 * cos(5. * atan(off.y, off.x) + 9. * chanceAt(cell + 3.))), w = max(fwidth(far), .001) * 1.5;
    float bloom = step(.78, chanceAt(cell + 13.)) * smoothstep(w, -w, far - petals) * smoothstep(.12, .05, w);
    moss = mix(moss, mix(vec3(.93, .76, .28), vec3(.96, .95, .88) * (.86 + .14 * smoothstep(.0, .12, far)), smoothstep(.035, .035 + w, far)), bloom);
    n = bent(n, m.r * there * (1. - bloom) * hideForm.y * .045 * tall);
    return mix(c * (1. - .38 * smoothstep(.02, .22, bed)), moss, there); // it throws its shade on the hide beside it
}
// Too small to be seen they would only flicker. at: of vLaid
float clearly(vec2 at) { vec2 step_ = fwidth(at); return hideForm.z * smoothstep(.50, .16, max(step_.x, step_.y) / hideForm.y); }
// How the colour and the slope of its skin change. much: 0..1, one: of hideOver()
vec3 hided(vec3 c, inout vec3 n, float much, vec4 one) {
    vec2 id = one.zw; float dapple = smoothstep(.15, .55, sin(id.x * .62 + 1.3 * sin(id.y * .8)) * sin(id.y * .58 + 1.1 * sin(id.x * .47)));
    c *= 1. + much * (hideMore.x * (one.y - .5) * 2.);
    c = mix(c, c * c * .9 + c * .12, much * hideMore.y * dapple);
    c = mix(c * c * .55 + c * .18, c, mix(1., smoothstep(.0, .42, one.x), much * .8)); // the deep seam between them
    c += c * much * .20 * smoothstep(.62, 1., one.x);
    n = bent(n, one.x * much * hideForm.y * .30 * tall);
    return c;
}`,uC=`
uniform vec3 eyeSpot, eyeFace, eyeView; uniform float grey;
uniform vec2 eyeBall; // data/dragonEyeballs.js
uniform float eyeLean; // how far its plane turns towards who looks at it
uniform vec2 gaze;
uniform float shut, glad, eyeSize; // glad: 1 for eyes that shut for joy
uniform vec4 pupil; // data/dragonPupils.js; how far it is open: round and large then
uniform vec3 irisTone, seen[3], glintTone[3]; // seen: data/dragonReflections.js
uniform vec2 glintAt[3], upright; // glints.js: of the sun and of two lamps; what is up in the world
uniform vec3 browLine[6];
uniform float browCock; // so much higher is the left one, and the right one lower
uniform float browWide;
uniform vec4 eyeForm; // how far the lower lid is up; how pointed the corners are; how much less high it is; a heavy lid: 0 or 1

uniform int lashKind; // 0: nothing
uniform vec4 lashes; // how many in half an eye, how long at the inner and at the outer corner, how far they lean outwards
uniform float lashFrom;
vec4 lashesAt(vec2 p, float lid, vec3 skin, vec3 ink, float point) { // point: how large a dot of the picture is there
    if (lashKind == 0) return vec4(0.);
    float up = p.y - (lashKind == 3 ? 1.30 - .34 * p.x * p.x : lid), root = p.x - max(up, 0.) * lashes.w * (lashKind == 1 ? .45 + .9 * max(up, 0.) : 1.), reach = mix(lashes.y, lashes.z, smoothstep(-.8, .95, root));
    if (up < -.02 || up > reach + .1 || root < lashFrom - .1 || root > 1.05) return vec4(0.);
    float cell = root * lashes.x, own = fract(sin(floor(cell) * 12.9898) * 43758.5453);
    if (lashKind == 1) reach *= mix(1., .66, mod(floor(cell), 2.)) * (.86 + .14 * own); // fine ones, a long and a short one in turn
    float way = up / reach, w = 1.4 * point * lashes.x + .02, side = abs(fract(cell) - .5);
    if (lashKind == 2) { // a row of small scales, each with its own rim
        float edge = length(vec2(side * 1.9, max(way - .35, 0.) * 1.35)) - .88, inside = 1. - smoothstep(-w, w, edge);
        return vec4(mix(skin * .74, skin * .34, smoothstep(-.34, -.10, edge)), inside * step(lashFrom, root));
    }
    float stroke = 1. - smoothstep(-w, w, side - (lashKind == 3 ? .47 : .27) * (1. - pow(max(way, 0.), lashKind == 1 ? 1.1 : 1.4))), there = stroke * smoothstep(1.02, .94, way);
    return vec4(lashKind == 3 ? mix(skin * .30, skin * .62, way) : ink, there);
}
uniform vec3 eyeInk; // how thick the line of the lid is; a short brow over the eye; how rosy the cheek under it
uniform vec4 eyeLook; // slant: how much higher the outer corner is; fierce: how far the brow comes down at the nose; how far the lid hangs; long lashes: 0 or 1
float point; // how large a dot of the picture is there, halves of an eye: known before anything is asked, so whoever is far from its eyes does none of this
float edged(float d) { return smoothstep(point, -point, d); }
// The opening between the lids, x: -1 at the nose .. 1 at the ear: two bows from corner to corner (data/dragonEyeCuts.js). All that is drawn on the lids goes along them.
uniform vec4 cutTop, cutLow; // how each leaves the corner at the nose and at the ear, how high it is; how much higher the corner at the ear is
float bow(float x, vec2 ends) { float t = clamp(x * .4902 + .5, 1e-4, .9999); vec2 much = pow(vec2(t, 1. - t), ends); float high = ends.x / (ends.x + ends.y); return much.x * much.y / (pow(high, ends.x) * pow(1. - high, ends.y)); }
float corners(float x) { return cutTop.w * .5 * x; }
float upperLid(float x) { float high = bow(x, cutTop.xy + eyeForm.y * vec2(.14, .20)); return corners(x) + cutTop.z * high - eyeLook.y * .62 * smoothstep(.7, -1., x) * min(1., high * 2.); }
float lowerLid(float x) { return corners(x) - cutLow.z * bow(x, cutLow.xy + eyeForm.y * vec2(.14, .16)) * (1. - 1.6 * eyeForm.x); }
float closed(float x) { return mix(-.34 - .30 * (1. - x * x), -.52 + .66 * (1. - x * x), glad); } // a sleeping eye is one calm bow, a laughing one a bow upwards
// All of it is drawn by the way from the middle of its ball (eyeballs.js), so no dent of the skin gets into it. The lids lean a little towards who looks at it, so they stay wide from the front and from the side; the iris turns behind them.
vec3 to, up0, side0, across, up, way; vec2 p; float side, near_, lid_, low, lid; // to: who looks at it; p: halves of an eye from its middle, x grows towards the ear; low, lid: how high the edges of its lids are there
// within: on the eyeball itself. -> false: this is no part of an eye
bool eyed(bool within, vec3 d) {
    side = vAt.z < 0. ? -1. : 1.;
    to = normalize(vec3(eyeView.xy, eyeView.z * side)); vec3 n = normalize(mix(eyeFace, to, .6 * eyeLean * smoothstep(.05, .80, dot(eyeFace, to))));
    up0 = normalize(vec3(0., 1., 0.) - eyeFace * eyeFace.y); side0 = cross(eyeFace, up0); vec3 off = d / eyeSize + eyeFace * ${1.27.toFixed(2)} * eyeBall.x; way = vec3(dot(off, eyeFace) / eyeBall.x, dot(off, up0) / eyeBall.y, dot(off, side0));
    float far = length(way), size_ = within ? ${b4.toFixed(2)} : ${y4.toFixed(2)};
#ifdef OWN
    if ((within || vTone.b > .995) && far < size_) { vec3 sight = vec3(dot(to, eyeFace) / eyeBall.x, dot(to, up0) / eyeBall.y, dot(to, side0)); float a = dot(sight, sight), b = dot(way, sight); way += sight * (sqrt(max(0., b * b + a * (size_ * size_ - far * far))) - b) / a; far = length(way); } // its net has flat sides: where who sees it from there would meet the round
#endif
    near_ = within ? 1. : smoothstep(${(y4*1.45).toFixed(3)}, ${(y4*1.18).toFixed(3)}, far); way /= max(far, 1e-4); if (near_ < .01) return false; // not on the bridge of the nose, which lies in the same direction
#ifdef OWN
    lid_ = within ? 1. : vTone.b; // the rest is drawn on its lids only
#else
    lid_ = near_;
#endif
    across = normalize(cross(vec3(0., 1., 0.), n)); up = cross(n, across); vec3 ball_ = eyeFace * way.x + up0 * way.y + side0 * way.z;
    if (dot(ball_, n) < .05) return false;
    p = vec2(-dot(ball_, across), dot(ball_, up)) * mix(far, ${y4.toFixed(2)}, smoothstep(.8, 1., lid_)); // halves of an eye; p.x grows towards the ear
    if (lid_ < .999) { float out_ = length(p), beside = smoothstep(.92, 1.10, out_); near_ *= beside; p *= max(1., (1.10 + .15 * (1. - lid_)) / max(out_, .01)); lid_ = smoothstep(.0, .55, lid_) * beside; if (near_ < .01) return false; } // skin round the lids is never open, though it may lie in the same direction
    p.y = (p.y - eyeLook.x * p.x) * eyeForm.z;
    low = lowerLid(p.x); lid = mix(mix(upperLid(p.x), low + .10 * bow(p.x, vec2(.5)), eyeLook.z), closed(p.x), shut);
    low = mix(low, closed(p.x), shut);
    return true;
}
`,dC=`
float near2(float a, float b) { float both = max(.10 - abs(a - b), 0.) / .10; return min(a, b) - both * both * .025; } // the smaller one, without a corner where they meet
vec2 asSeen(vec2 off) { return vec2(off.x * upright.y - off.y * upright.x, dot(off, upright)); } // beside the world instead of beside its head
// A light in its eye is never cut by a lid: it goes as far down or up as it needs, and is smaller in a narrow eye; seen aslant the opening is narrower for it. at: as in glintAt, high: half of it -> [where, how large, times]
vec3 keptAt(vec2 at, float high) {
    vec3 right = normalize(cross(vec3(0., 1., 0.), to)); vec2 on_ = at / ${y4.toFixed(2)};
    vec3 faces = right * (-side * on_.x) + cross(to, right) * on_.y + to * sqrt(max(0., 1. - dot(on_, on_))), way_ = normalize(vec3(dot(faces, eyeFace) * eyeBall.x, dot(faces, up0) * eyeBall.y, dot(faces, side0))), ball_ = eyeFace * way_.x + up0 * way_.y + side0 * way_.z;
    vec2 is_ = vec2(-dot(ball_, across), dot(ball_, up)) * ${y4.toFixed(2)}; is_.y = (is_.y - eyeLook.x * is_.x) * eyeForm.z;
    float turned = clamp(dot(cross(up, across), to), .4, 1.), wide = min(.62, high * .85 / turned), most_ = max(.1, .94 - wide - .6 * (1. - max(0., dot(eyeFace, to)))), x = clamp(is_.x, -most_, most_), edge = x + .6 * wide * sign(x), least = lowerLid(edge), most = mix(mix(upperLid(edge), least + .10 * bow(edge, vec2(.5)), eyeLook.z), closed(edge), shut), size_ = clamp((most - least - .10) / (2. * high), .3, 1.);
    float y = clamp(is_.y, least + .05 + high * size_, max(least + .05 + high * size_, most - .05 - high * size_));
    return vec3(at + vec2(side * (x - is_.x) * turned, (y - is_.y) / eyeForm.z), size_);
}
vec3 ballAt() {
    // the iris is a disc on the ball, always round: it turns with the ball, and the lids only cover it
    vec2 look = vec2(-gaze.x * side, gaze.y) * vec2(.42, .30) + vec2(-.08, .0), q;
    vec3 on_ = normalize(eyeFace * way.x * eyeBall.x + up0 * way.y * eyeBall.y + side0 * way.z), ahead = normalize(normalize(mix(eyeFace, to, eyeLean * smoothstep(.05, .80, dot(eyeFace, to)))) * ${y4.toFixed(2)} + up * look.y - across * look.x), aside = normalize(-across + ahead * dot(across, ahead)), over = up - ahead * dot(up, ahead); over = normalize(over - aside * dot(over, aside));
    q = vec2(dot(on_, aside), dot(on_, over)) * ${y4.toFixed(2)} / cutLow.w; if (dot(on_, ahead) < 0.) q = normalize(q + 1e-4) * 2.;
    float h = length(q), round2 = atan(q.y, q.x), pupils = cutLow.w / .86; // a large iris has no larger pupil
    vec3 hole_ = mix(pupil.xyz, vec3(.62, .66, 2.), pupil.w); vec2 in_ = max(abs(q * pupils - vec2(0., .02)) / hole_.xy, 1e-3); float hole = pow(pow(in_.x, hole_.z) + pow(in_.y, hole_.z), 1. / hole_.z);
    float thread_ = .5 + .5 * sin(round2 * 41. + 2.4 * sin(round2 * 5.) + 3. * h), second_ = .5 + .5 * sin(round2 * 67. - 1.7 * sin(round2 * 7.) - 5. * h); // its fibres run from the pupil outwards
    vec3 iris = mix(irisTone * .50, irisTone * 1.10 + .04, smoothstep(.75, -.75, q.y)); // light falls in from above and gathers below
    iris *= 1. + (.20 * thread_ * second_ - .07) * smoothstep(1.0, 1.35, hole) * smoothstep(1., .72, h);
    iris = mix(iris, min(irisTone * vec3(1.28, 1.16, .98) + .10, 1.), .55 * smoothstep(1.75, 1.08, hole)); // a lighter wreath round the pupil
    iris = mix(iris, irisTone * vec3(.34, .30, .36), .85 * smoothstep(.76, 1., h)); // and a deep rim of its own colour
    iris = mix(iris, mix(vec3(.13, .08, .09), vec3(.05, .035, .055), smoothstep(-.5, .2, q.y)), smoothstep(1.06, .92, hole));
    vec3 c = mix(vec3(.95, .935, .925), vec3(.88, .80, .79), smoothstep(.45, 1., abs(p.x))); // the white is no paper: warmer towards its corners
    c = mix(c, vec3(.80, .52, .50), .75 * smoothstep(-.84, -.98, p.x)); // the little red corner at the nose
    c = mix(c, iris, edged((h - 1.) * cutLow.w));
    // little light gets in where the lids lie on the ball: most under the upper one, a little over the lower one and in the corners
    float deep_ = mix(1., .40, smoothstep(.46, .0, lid - p.y) * (1. - shut)) * mix(1., .66, smoothstep(.20, .0, p.y - low)) * mix(1., .70, smoothstep(.62, 1.02, abs(p.x)));
    c *= mix(vec3(.30, .20, .27), vec3(1.), deep_);
    // it is wet: it mirrors the place it is in, most along its edge, the sun with a small echo across from it, lamps near by, and a line of light lies on the lower lid. They do not turn with the eye and lie on the same side in both
    vec3 right = normalize(cross(vec3(0., 1., 0.), to)), faces = normalize(eyeFace * way.x / eyeBall.x + up0 * way.y / eyeBall.y + side0 * way.z); vec2 lit = vec2(-side * dot(faces, right), dot(faces, cross(to, right))) * ${y4.toFixed(2)};
    float away_ = 1. - clamp(dot(faces, to), 0., 1.);
    c *= mix(1., .80, smoothstep(.25, .75, away_)); // it is round
    vec3 back_ = reflect(-to, faces); float turns_ = atan(back_.z, back_.x), high_ = back_.y - .05 * sin(turns_ * 7.) - .03 * sin(turns_ * 17. + 1.);
    c = mix(c, mix(seen[2] * .8, mix(seen[1], seen[0], smoothstep(.02, .42, high_)), smoothstep(-.04, .04, high_)), .045 + .52 * away_ * away_ + .06 * smoothstep(.15, .9, high_) + .15 * smoothstep(.40, .47, high_)); // the open sky ends in a clear bow
    vec3 looks_ = normalize(eyeFace * dot(ahead, eyeFace) / (eyeBall.x * eyeBall.x) + up0 * dot(ahead, up0) / (eyeBall.y * eyeBall.y) + side0 * dot(ahead, side0)); vec2 middle_ = vec2(-side * dot(looks_, right), dot(looks_, cross(to, right))) * ${y4.toFixed(2)}, sunAt = glintAt[0]; // where its pupil is in the same measure: the sun never covers the middle of it, it goes over it at its upper edge
    sunAt.y = max(sunAt.y, middle_.y + .36 - 3.4 * (sunAt.x - middle_.x) * (sunAt.x - middle_.x));
    vec3 sun_ = keptAt(sunAt, .27), echo_ = keptAt(-glintAt[0] * .80 - vec2(.10, 0.) * sign(glintAt[0].x), .09); vec2 pane = mat2(.94, .34, -.34, .94) * asSeen(lit - sun_.xy) / (vec2(.21, .27) * sun_.z);
    c = mix(c, irisTone * .5 + vec3(.52, .50, .47), .22 * smoothstep(1.9, .7, length(pane)) * smoothstep(1.02, .94, h)); // the glow round it
    c = mix(c, glintTone[0], .88 * smoothstep(1.08, .82, length(pane)) * mix(.74, 1., smoothstep(-1., .5, pane.y))); // a little of the eye is seen through it
    float bent_ = -dot(normalize(lit + 1e-4), normalize(glintAt[0] + 1e-4)), inside_ = near2((1. - h) * cutLow.w, near2(p.y - low, lid - p.y)); // and across from it the light that went through gathers in a bow, which runs along the rim of the iris and of the lids
    c = mix(c, mix(glintTone[0], irisTone * 1.5 + .25, .45), .55 * smoothstep(.40, .92, bent_) * smoothstep(1., .35, abs(inside_ - .19) / (.075 * smoothstep(.35, 1., bent_) + .004)));
    c = mix(c, mix(glintTone[0], seen[2], .35), .72 * smoothstep(1.15, .7, length(lit - echo_.xy) / (.085 * echo_.z)));
    for (int i = 1; i < 3; i++) { float much = max(glintTone[i].r, max(glintTone[i].g, glintTone[i].b)); if (much > .004) { vec3 lamp_ = keptAt(glintAt[i], .13); c = mix(c, glintTone[i] / much, min(.7, 2. * much) * smoothstep(1.2, .5, length(lit - lamp_.xy) / (.12 * lamp_.z))); } }
    c += vec3(.55, .50, .48) * smoothstep(.05, .02, abs(p.y - low - .07)) * smoothstep(.85, .2, abs(p.x)) * .45 * (1. - shut);
    return c;
}`,fC=e=>`
vec3 betweenLids(vec3 skin) { vec3 rim = mix(skin, vec3(.93, .74, .72), .45); return ${e?`mix(ballAt(), rim, .8 * smoothstep(.10, .045, p.y - low) * (1. - shut))`:`rim`}; } // the rim of the lower lid
// Its brow lies on the ridge over the eye, a line in space: broad at the nose, thin at its end. A mood moves it off the skin: how far in front or behind counts little.
float browAt(vec3 at) {
    if (eyeInk.y < .01) return 0.;
    float best = 1.;
    vec3 out_ = normalize(eyeFace + vec3(0., .55, 0.)); // seen along this way the line lies on the brow, however the mood has moved it
    for (int i = 0; i < 5; i++) { vec3 a = at - browLine[i], b = browLine[i + 1] - browLine[i]; float deep = dot(a, out_); a -= out_ * deep * step(abs(deep), .12) * .96; b -= out_ * dot(b, out_); float t = clamp(dot(a, b) / dot(b, b), 0., 1.), k = (float(i) + t) / ${5 .toFixed(1)}; vec3 off = a - b * t; best = min(best, length(off) - browWide * mix(.0068, .0034, k) * smoothstep(-.02, .28, k)); }
    return eyeInk.y * smoothstep(.0009, -.0022, best); // one stroke of the brush
}
float gap = 0.; // how much of the skin is open here
// skin: its colour here, brow: how much of that is brow. a: how much is drawn on it
vec4 lidsAt(vec3 skin, float brow) {
    float open = edged(max(max(p.y - lid, low - p.y), abs(p.x) - 1.02));
    vec3 c = betweenLids(skin);
    float thick = (1. + .5 * eyeForm.w) * mix(.045, .105, smoothstep(-.9, .7, p.x)) * (1. - .75 * smoothstep(.75, 1.08, p.x)) * mix(.8, 1., eyeLook.w) * eyeInk.x;
    float lash = edged(max(abs(p.y - lid - .04) - thick * mix(1., .72 * sqrt(max(0., 1.05 - p.x * p.x)), shut), abs(p.x) - .985 - .115 * eyeLook.w * smoothstep(0., 1., p.x)));
    float flick = eyeLook.w * edged(length((p - vec2(1.0, mix(.16, -.30, shut))) * mat2(.86, .5, -.5, .86) / vec2(.26, .085)) - 1.);
    float under = edged(max(abs(p.y - low) - mix(.016, .040, smoothstep(-.9, .5, p.x)), abs(p.x) - .92)), crease = (1. - max(1. - eyeInk.y, eyeForm.w)) * (1. - shut) * smoothstep(1.0, .45, abs(p.x)), upper = crease * smoothstep(.0, .10, p.y - lid) * smoothstep(.34, .28, p.y - lid); // the lid itself, and the fold it slides into
    crease *= .55 * edged(abs(p.y - lid - .31 + .05 * p.x * p.x) - .020);
    float fold = max(1. - eyeInk.y, eyeForm.w) * edged(max(abs(p.y - mix(upperLid(p.x) + .40, lid + .34, eyeForm.w) + .10 * p.x * p.x) - mix(.025, .045, eyeForm.w), abs(p.x) - mix(.62, .86, eyeForm.w)));
    vec3 ink = mix(vec3(.11, .09, .13), skin * .24, .5);
    float along_ = clamp(p.x, -.90, .90), rim_ = mix(upperLid(along_), lowerLid(along_), eyeLook.z) - .55 * max(abs(p.x) - .90, 0.);
    rim_ = mix(rim_, closed(p.x), shut);
    vec4 grown = lashesAt(p, rim_ + .10, skin, ink, point);
    c = mix(c, mix(skin * .55, ink, .35), under * (1. - open) * .8);
    float line_ = max(lash, flick);
    c = mix(c, ink, line_);
    gap = open * (1. - line_) * step(.5, lid_);
    float whole = max(max(open, under * .8), line_), lidded = max(crease, upper * .5);
    c = mix(c, mix(skin * vec3(.80, .74, .82), skin * .50, crease), lidded * (1. - whole));
    whole = max(whole, lidded);
    c = mix(c, skin * .62, fold * (1. - whole));
    whole = max(whole, fold * .7) * mix(lid_, near_, smoothstep(.0, .3, p.y));
    // where the cheek pushes up when it is glad: a soft fold under its eye, and three fine lines that run out from the corner at the ear
    float laughs = max(glad, .8 * smoothstep(.030, .055, mouthEnd.y)), from_ = length(p - vec2(.62, .04)), turn_ = atan(p.y - .04, p.x - .62) - .85 * (from_ - .5), ray = turn_ * 2.6 + .35, nth = clamp(floor(ray + .5), -1., 1.), run = (from_ - .50) / (.36 - .07 * nth * nth), wrinkle = laughs * step(0., run) * step(run, 1.) * edged(abs(ray - nth) * from_ / 2.6 - .024 * sqrt(max(0., run * (1. - run) * 4.)));
    wrinkle = max((.38 + .35 * grey) * wrinkle, .45 * laughs * smoothstep(.95, .45, abs(p.x - .12)) * edged(abs(p.y - min(low, -.30) + .24 + .06 * p.x) - .014)) * (1. - whole) * (1. - brow);
    c = mix(c, skin * vec3(.50, .40, .44), wrinkle * (1. - whole)); whole = max(whole, wrinkle);
    c = mix(c, grown.rgb, grown.a * (1. - open)); whole = max(whole, grown.a * near_);
    return vec4(c, whole * step(0., dot(eyeFace, to) + .35) * (1. - brow));
}
// All that is drawn on its skin round an eye. d: from the middle of its opening
vec4 eyeAt(vec3 skin, vec3 d) {
    float brow = lashKind > 1 ? 0. : browAt(vec3(vAt.x, vAt.y - browCock * sign(vAt.z), abs(vAt.z))), whole = 0.; vec3 c = skin;
    if (eyed(false, d)) { vec4 lids = lidsAt(skin, brow); c = lids.rgb; whole = lids.a; }
    float all = brow + whole;
    return vec4(mix(c, skin * skin * .34, brow / max(all, 1e-4)), all); // a brow is dark in the colour of its skin
}`,pC=[0,.3,.55,.66,.75,.83,.9,.96,1],mC=pC.length,hC=[-1,0,1,2,3],gC=.055,_C=3,vC=9,yC=Math.PI*2,bC=e=>e>2.5&&e<3.5,xC=e=>e>1.5&&e<2.5,SC=.02;function CC(e,t,n){let r=null,i=null,a=0;for(let n=0;n<t.length;n++){if(!bC(t[n]))continue;let[o,s,c]=e.subarray(n*3,n*3+3);a=Math.max(a,Math.abs(c)),Math.abs(c)>.001||((!r||o<r[0])&&(r=[o,s]),(!i||o>i[0])&&(i=[o,s]))}if(!r)return null;let o=[],s=[],c=[];for(let e=0;e<mC;e++)for(let t of hC){let c=pC[e];o.push(r[0]+(i[0]-r[0])*c,r[1]+(i[1]-r[1])*c,(t>1?2-t:t)*Math.min(gC,a*n)),s.push(c,t)}for(let e=0;e<mC-1;e++)for(let t=0;t<hC.length-1;t++){let n=e*hC.length+t,r=n+hC.length;c.push(n,n+1,r+1,n,r+1,r)}return{at:o,uvs:s,corners:c}}function wC({index:e,lists:t},n,{wide:r,tint:i}){let a=CC(t.position[0],t.rough[0],r);if(!a)return{index:e,lists:t};let o=t.rough[0].length,s=a.uvs.length/2,c=e=>Array.from({length:s},()=>e).flat(),l={position:a.at,uv:a.uvs,rough:c([_C]),normal:c([0,1,0]),made:c([vC,vC,vC]),tone:c([...i,1]),skinIndex:c([n,0,0,0]),skinWeight:c([1,0,0,0])},u=[];for(let n=0;n<e.length;n+=3)bC(t.rough[0][e[n]])||u.push(e[n],e[n+1],e[n+2]);for(let e of a.corners)u.push(o+e);return{index:e.constructor.from(u),lists:Object.fromEntries(Object.entries(t).map(([e,[t,n]])=>{let r=new t.constructor((o+s)*n);return r.set(t),l[e]&&r.set(l[e],o*n),[e,[r,n]]}))}}function TC({position:e,rough:t,uv:n}){let r=t.length-mC*hC.length,i=null,a=null,o=0,s=null;for(let c=0;c<t.length;c++){let[l,u,d]=e.subarray(c*3,c*3+3);xC(t[c])&&Math.abs(d)<SC&&!(s?.[0]>=l)&&(s=[l,u]),c<r||(o=Math.max(o,d),n[c*2+1]||(n[c*2]<.01&&(i=[l,u]),n[c*2]>.99&&(a=[l,u])))}return i&&a&&s?{root:i,tip:a,half:o,lip:s}:null}var EC=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},ew={mouth:.42,out:.9,bend:2.8,aside:.75},tw={mouth:.08,times:3,bend:.5,swings:.5},nw={out:.62,bend:-1.1},rw={out:.3,bend:1.5};function iw({lick:e=null,pant:t=0,talk:n=0,yawns:r=!1,tastes:i=!1}){if(e!==null){if(i){let t=e*tw.times%1;return{out:Math.sin(Math.PI*t)**1.5,bend:tw.bend*Math.sin(yC*t*2),aside:.3*Math.sin(yC*e*tw.swings),mouth:tw.mouth*EC(Math.min(e,1-e)*8)}}let t=EC(e/.22)*EC((1-e)/.22),n=Math.min(1,Math.max(0,(e-.2)/.6));return{out:ew.out*t,bend:ew.bend*t,aside:ew.aside*Math.cos(Math.PI*n)*t,mouth:ew.mouth*t}}if(r)return{out:rw.out*EC((n-.5)/.4),bend:rw.bend,aside:0,mouth:0};let a=i?0:nw.out*t*EC((n-.15)/.3);return{out:a,bend:nw.bend,aside:.12*a,mouth:0}}var aw=`
uniform vec4 tongueForm; // from where on it gets narrower, how full, how round, how much of it is split
float tongueEdge(float s) {
    float wide = mix(.86, 1., smoothstep(.0, .4, s)), t = clamp((s - tongueForm.x) / (1. - tongueForm.x), 0., 1.);
    return wide * (tongueForm.w > 0. ? mix(1., .84, t) : pow(max(0., 1. - pow(t, tongueForm.y)), 1. / tongueForm.z));
}
`,ow=`${aw}
uniform vec4 tongueAt; // its root and its tip at rest, x and y
uniform vec4 tongueLips; // x and y of its lips in front, half its width, how far it comes out
uniform vec3 tongueMoves; // how much of that, how far it bends up over its length, how far aside
vec3 tongued(inout vec2 uv, out vec3 way) {
    float below = step(1.5, uv.y) * (1. - step(2.5, uv.y)), side = uv.y > 1.5 ? 2. - uv.y : uv.y, edge = tongueEdge(uv.x), wide = min(1., edge + .015 + .25 * smoothstep(.75, 1., uv.x)); uv.y = side * wide; // near its tip the drawing alone makes it round
    vec2 tip = mix(tongueAt.zw, tongueLips.xy, smoothstep(.0, .22, tongueMoves.x)), along = tip - tongueAt.xy;
    float rest = length(along), more = tongueLips.w * tongueMoves.x, d = uv.x * (rest + more), over = max(0., d - rest), k = tongueMoves.y / max(more, 1e-3), first = atan(along.y, along.x) * .5; k = abs(k) < 1e-2 ? 1e-2 : k;
    vec2 at = tongueAt.xy + along * min(1., d / rest); at.y += rest * .10 * sin(3.1416 * min(1., d / rest)) * (1. - .6 * smoothstep(.0, .22, tongueMoves.x));
    float turn = first + k * over;
    if (over > 0.) at += vec2(sin(turn) - sin(first), cos(first) - cos(turn)) / k;
    vec2 up = vec2(-sin(turn), cos(turn));
    way = vec3(up * (below > .5 ? -1. : 1. - .8 * abs(side)), side); // it is round
    at += up * tongueLips.z * edge * (below > .5 ? -.62 : -.22 * abs(side));
    return vec3(at, uv.y * tongueLips.z + tongueMoves.z * over * over / max(more, 1e-3));
}`,sw=`${aw}uniform float line;
vec2 dotted = vec2(0.); // how far along it and across it goes from one dot to the next
// How far inside its outline: 1 is half its width
float tongueInside(float s, float off) {
    float u = (s - 1. + tongueForm.w) / max(tongueForm.w, 1e-3);
    if (tongueForm.w > 0. && u > 0.) return mix(.44, .05, u * u) - abs(off - mix(.44, .80, u));
    return tongueEdge(s) - off;
}
vec4 tongueSkin(vec3 n, vec3 eyeward) {
    float s = vUv.x, side = vUv.y, off = abs(side), inside = tongueInside(s, off), px = inside / max(abs(tongueInside(s + dotted.x, off) - inside) + abs(tongueInside(s, off + dotted.y) - inside), 1e-4);
    vec3 c = vTone.rgb;
    c *= mix(vec3(1.), vec3(.66, .52, .58), exp(-pow(side / .13, 2.)) * smoothstep(.05, .3, s) * smoothstep(.96, .70, s)); // the furrow along its middle
    vec2 cell = vec2(s * 30., side * 6.5); cell.y += .5 * mod(floor(cell.x), 2.); float bud = length(fract(cell) - .5);
    c *= 1. + .10 * smoothstep(.34, .16, bud) * smoothstep(.10, .35, off) * smoothstep(1.1, .5, dotted.x * 30. + dotted.y * 6.5); // small buds on both sides of that
    c = mix(c, c * vec3(.80, .66, .78), smoothstep(.45, .0, inside) * .55);
    if (!gl_FrontFacing) n = -n;
    c *= mix(.42, 1., smoothstep(.0, .45, s)) * mix(vec3(.80, .72, .78), vec3(1.08), smoothstep(-.5, .7, dot(n, sun)));
    c += .42 * pow(max(0., dot(n, normalize(sun + eyeward))), 36.) * vec3(1., .97, .94); // it is wet
    float facing = abs(dot(n, eyeward)), edged = (1. - smoothstep(-.5, .5, px - line * .9)) * smoothstep(.90, .55, facing); // its edge has a line where it ends against what lies behind
    c = mix(c, c * c * .45 + vec3(.05, .02, .05), .85 * max(edged, smoothstep(.26, .10, facing)));
    return vec4(c, clamp(px + .5, 0., 1.) * smoothstep(.0, .16, s));
}`,cw=`
uniform vec4 beakTone, beakAt; // colour of the horn, how much there is of it; from there to there ahead, the height of its lips, how high it is over them
float beak = 0.;
vec3 beaked(vec3 c, vec3 n) {
    float high = (vAt.y - beakAt.z) / beakAt.w, u = (vAt.x - beakAt.x) / (beakAt.y - beakAt.x) - .42 * smoothstep(.15, 1.1, abs(high)) + .05 * sin(high * 5.), soft = fwidth(u) + 1e-4;
    beak = smoothstep(-soft, soft, u) * beakTone.a;
    vec3 horn = beakTone.rgb * mix(1.10, .50, smoothstep(.30, 1.05, u + .12 * high)) * (1. + .022 * sin(u * 30. + high));
    horn = mix(horn, vec3(1., .97, .92), .26 * smoothstep(.42, .40, abs(high - .62 + .35 * u)) * smoothstep(.10, .0, abs(high - .80 + .45 * u)) * smoothstep(.02, .16, u) * smoothstep(.95, .6, u)); // a soft light along it
    float hole = length((vec2(u, high) - vec2(.20, .46)) * vec2(1., .62) * mat2(.94, -.34, .34, .94) * vec2(1., 2.1)) - .085;
    horn = mix(horn, horn * .22, 1. - smoothstep(-soft, soft, hole));
    c = mix(c, c * .62, smoothstep(-.16, 0., u) * (1. - beak) * beakTone.a * .7); // the skin sinks in where it meets the horn
    return mix(c, mix(horn, horn * .45, smoothstep(.05, .0, u)), beak);
}`,lw={frostling:{was:[.4168,.8017,.028,.0084],tone:[.87,.96,.98],at:[.4322,.782,.0206]},glutnase:{was:[.3636,.8221,.0389,.0084],tone:[.87,.61,.49],at:[.3847,.7886,.0279]},farnfluegel:{was:[.323,.8683,.0236,.0061],tone:[.7,.74,.63],at:[.3325,.8623,.0186]},moosruecken:{was:[.3753,.8199,.0401,.0098],tone:[.89,.74,.61],at:[.3943,.7874,.0276]},blattwedel:{was:[.3468,.827,.0246,.0067],tone:[.86,.89,.7],at:[.3593,.8153,.0199]},pilzhuetchen:{was:[.3261,.7775,.0563,.0096],tone:[1,.95,.88],at:[.3536,.72,.0331]},zapfenzahn:{was:[.3708,.8015,.0421,.009],tone:[.8,.86,.84],at:[.391,.7709,.0307]},schneeflitz:{was:[.317,.8563,.0176,.0062],tone:[.96,.94,.91],at:[.3219,.8549,.0155]},glitzerfirn:{was:[.3081,.8714,.0174,.0061],tone:[.97,.95,.91],at:[.3069,.8747,.0152]},plitschling:{was:[.3668,.7933,.0558,.011],tone:[.79,.95,.93],at:[.3918,.7452,.0343]},wellenwusel:{was:[.3577,.8398,.0235,.0067],tone:[.76,.82,.86],at:[.3654,.8367,.0187]},perlenauge:{was:[.2496,.8174,.0301,.008],tone:[.93,.84,.82],at:[.2653,.8014,.0202]},seerosenschweif:{was:[.3291,.8724,.0185,.0068],tone:[.83,.88,.86],at:[.3274,.8768,.0159]},funkenfloh:{was:[.4088,.7725,.0288,.009],tone:[1,.92,.69],at:[.4289,.7537,.0209]},kohlebauch:{was:[.3329,.8433,.0526,.0098],tone:[.49,.46,.45],at:[.366,.7936,.037]},flackerschweif:{was:[.3114,.8389,.022,.0077],tone:[.98,.74,.59],at:[.3255,.8267,.0168]},kieselkopf:{was:[.3996,.798,.0568,.011],tone:[.9,.87,.81],at:[.4232,.7468,.0362]},gipfelgucker:{was:[.3153,.8377,.0183,.0059],tone:[.82,.83,.84],at:[.3229,.8309,.0156]},felsenpurzel:{was:[.3664,.81,.0503,.0098],tone:[.87,.67,.57],at:[.3915,.7657,.0352]},echohorn:{was:[.3953,.8096,.0276,.0088],tone:[.97,.85,.74],at:[.4036,.8015,.0218]},sandschnauz:{was:[.4222,.7983,.0241,.0078],tone:[1,.91,.75],at:[.4261,.7981,.0198]},duenenhuepfer:{was:[.3243,.8429,.0281,.0071],tone:[.99,.72,.48],at:[.3432,.8256,.0188]},sonnenschuppe:{was:[.3323,.8428,.0327,.0086],tone:[1,.93,.72],at:[.3479,.8267,.0224]},kaktuskralle:{was:[.3577,.8411,.0284,.0079],tone:[.88,.91,.69],at:[.3721,.8209,.0215]}},uw=[9,9,9],dw=`
uniform vec4 nostrilWas;
uniform vec3 nostrilTone, nostrilAt;
vec3 healed(vec3 raw) { return mix(raw, nostrilTone, smoothstep(2.6, 1.8, distance(vec3(vAt.xy, abs(vAt.z)), nostrilWas.xyz) / nostrilWas.w)); }
vec3 breathing(vec3 c) {
    vec3 d = vec3(vAt.xy, abs(vAt.z)) - nostrilAt;
    if (dot(d, d) > .0012) return c;
    vec2 e = vec2(dot(d, vec3(-.616, .0, .788)), dot(d, vec3(-.380, .876, -.297))) * mat2(.87, .50, -.50, .87); // along it, out and up; across it
    float along = e.x / .0105, high = (e.y - .0016 * along * along) / (.0060 * (1. - .42 * clamp(along, -1., 1.))), far = length(vec2(along, high)), soft = max(fwidth(far), .06);
    c *= 1. - .16 * smoothstep(2.3, 1., far) * smoothstep(-.4, 1., high); // its wing goes over it
    c *= 1. + .12 * smoothstep(1.9, 1.15, far) * smoothstep(.0, -.8, high); // and light lies on the rim under it
    return mix(c, c * mix(vec3(.46, .32, .34), vec3(.20, .13, .17), smoothstep(-.9, .3, high)), smoothstep(1. + soft, 1. - soft, far));
}`,fw=.88,pw=1.2,mw=`
#define SHORT ${fw.toFixed(2)}
#define MEASURED ${pw.toFixed(2)}
uniform vec2 headAt;
uniform float lips[5];
uniform vec2 mouthEnd; // how far round its corner lies, how much its corner is pulled up by a smile
uniform float sinks; // how far the middle of its mouth goes down for that, against its corners
uniform vec3 mouthFit; // its snout against the painted one: how much longer, lower, broader the mouth lies
float roundSnout(vec3 at) { return atan(abs(at.z) / mouthFit.z, (at.x - headAt.x - .10) / mouthFit.x); } // 0: in the middle in front
float underLips(vec3 at, float a) { float b = min(a, MEASURED); return (headAt.y - at.y) / mouthFit.y - ((((lips[0] * b + lips[1]) * b + lips[2]) * b + lips[3]) * b + lips[4]) - .0025 * exp(-a * a * 9.); }`,hw=`
vec3 smiled(vec3 at) {
    if (at.x < headAt.x + .04 || mouthEnd.y < 1e-4) return vec3(0.);
    float a = roundSnout(at), l = underLips(at, a), end = mouthEnd.x * SHORT, way = min(a / (end + .04), 1.), bow = way * way * (3. - 2. * way);
    vec3 go = mix(vec3(0., -sinks, 0.), vec3(-.35, 1. + .45 * smoothstep(.62, 1., way), .05 * sign(at.z)), bow) * (1. - smoothstep(end + .10, end + .75, a));
    float room = max(0., eyeSpot.y - eyeSize * 1.5 - at.y - l * mouthFit.y), lift = min(go.y * mouthEnd.y, .058); // the corner stops under its eye
    go = vec3(go.x * mouthEnd.y, mix(lift, min(lift, room), smoothstep(2.4, 1.3, abs(at.x - eyeSpot.x) / eyeSize)), go.z * mouthEnd.y);
    return go * smoothstep(l < 0. ? mix(.085, .17, bow) : mix(.060, .14, bow), .010, abs(l)); // broad enough that no skin folds over
}`,gw=`
float soft(float d) { float w = fwidth(d) * .75 + 1e-5; return 1. - smoothstep(-w, w, d); }
float bony = 0.; // how much of this is tooth: its shade is that of ivory, not of its skin
vec3 overLips(vec3 c, float way, float under) {
    float lower = step(under, 0.), at = way * 10. / teeth[0].x - lower * .5, which = floor(at), long_ = max(mix(teethOut.z, teethOut.w, lower) * (1. - .12 * mod(which, 2.)), 1e-5), down = abs(under) / long_;
    float there = step(teethOut.y - .5, which) * step(mod(which - teethOut.y + .5, teethOut.x), 1.) * step(1e-4, long_) * smoothstep(.90, .84, way) * smoothstep(.10, .02, open), aside = min(1., abs(fract(at) - .5) * 2. / (1. - teeth[1].x));
    float inside = 1. - pow(aside, max(1.7, teeth[0].w)) - down, thin = max(fwidth(inside), 1e-4), px = inside / thin;
    vec3 ivory = mix(vec3(.90, .82, .70), vec3(1., .98, .92), smoothstep(1., .15, down)) * mix(1., .84, smoothstep(.45, 1., aside));
    c *= 1. - .30 * there * smoothstep(-.55, .0, inside) * step(down, 1.5); // it throws a little shade on the lip
    c = mix(c, c * .42, there * smoothstep(-1.6, -.4, px) * step(down, 1.3));
    bony = there * clamp(px + .5, 0., 1.);
    return mix(c, ivory, bony);
}
vec3 mouthed(vec3 skin) {
    vec3 right = dFdx(vAt), down = dFdy(vAt), c = skin, soft_ = vec3(.66, .50, .56);
    float a = roundSnout(vAt), end = mouthEnd.x * SHORT, line = underLips(vAt, a), under = line * mouthFit.y, way = a / end, smile = smoothstep(.012, .050, mouthEnd.y);
    float here = step(headAt.x + .02, vAt.x) * step(headAt.y - .20 * mouthFit.y, vAt.y) * step(vAt.y, headAt.y);
    // the lower lip: light on it, a soft hollow between it and the chin, that runs out towards the corners
    c *= 1. + .09 * smoothstep(.003, .009, under) * smoothstep(.026, .012, under) * smoothstep(1., .55, way);
    c *= mix(vec3(1.), soft_, .42 * exp(-pow((under - .040) / .011, 2.)) * smoothstep(.62, .18, way));
    // the line a smile draws round its corner: a fold of the cheek, deep at the mouth, gone at both ends
    vec2 fold = vec2((a - end) * mouthFit.z * .13 + .034, under + .008); float turn = atan(fold.y, fold.x), far = length(fold) - .044, reach = mix(.62, 1.08, smile), ends = 1. - smoothstep(reach * .35, reach, abs(turn + .12));
    c *= mix(vec3(1.), soft_, mix(.30, .55, smile) * ends * (far < 0. ? smoothstep(-.020, .0, far) : smoothstep(.0035, .0, far)));
    c *= 1. + .10 * smile * ends * smoothstep(.002, .012, far) * smoothstep(.040, .016, far); // the cheek above it comes forward
    c = mix(c, skin * vec3(.42, .33, .40), mix(.18, .42, smile) * ends * soft(abs(far) - mix(.0010, .0021, ends)));
    float slim = min(1., max(length(right), length(down)) / mouthFit.y / max(length(vec2(dFdx(line), dFdy(line))), 1e-6)); // as thin where it climbs
    float drawn = .95 * soft(abs(line) * slim - mix(.0024, .0011, smoothstep(.35, 1., way))) * soft(a - end); // two measures, each softened for itself: from afar the end would else be a stroke across the cheek
    float lip = .30 * open * smoothstep(.012, .002, abs(line)) * step(a, end); // its lips catch a little colour of the inside
    c = mix(mix(c, skin * vec3(.92, .62, .60), lip), skin * vec3(.30, .26, .34), drawn);
    return mix(skin, teethOut.x > 0. ? overLips(c, way, under) : c, here);
}
`,_w=(e=null)=>`
// vRough tells what: 2 gums and throat (vUv.x: how deep), 3 tongue, 4 a row of teeth (vUv: how far along, in tenths of the way to the corner of the mouth, 40 more for the lower ones, and how far down from its gum)
vec4 insideAt() {
    if (vRough > 3.5) {
        float lower = step(20., vUv.x), at = (vUv.x - 40. * lower) / teeth[0].x + lower * teeth[2].z, which = floor(at), aside = min(1., abs(fract(at) - .5) * 2. / (1. - teeth[1].x)), big = step(abs(which - teeth[1].z), .1);
        float long_ = mix(mix(teeth[0].y, teeth[0].z, min(1., at * teeth[0].x / 8.)) * (1. + teeth[1].y * sin(which * 2.4 + lower)), teeth[1].w, big) * mix(1., teeth[2].y * .7, lower) * .62; // small ones, the lower hardly seen: it laughs and does not threaten
        float inside = max(long_ * (1. - pow(aside, mix(teeth[0].w, teeth[2].x, big))), .10) - vUv.y; // from tooth to tooth goes the ridge of the gum
        vec3 ivory = mix(vec3(.93, .86, .76), vec3(1., .985, .94), smoothstep(.0, .32, vUv.y)) * mix(1., .80, smoothstep(.72, 1., aside));
        return vec4(mix(vec3(.80, .45, .45), ivory, smoothstep(.03, .10, vUv.y + .05 * (1. - aside * aside))), clamp(inside / max(fwidth(inside), 1e-4) + .5, 0., 1.));
    }
    if (vRough > 2.5) {${e?`
        return ${e};`:`
        vec3 rose = mix(vec3(.66, .27, .32), vec3(.93, .56, .55), smoothstep(.10, .95, normalize(vN).y * .5 + .5));
        return vec4(rose * mix(.62, 1.04, smoothstep(.0, .75, vUv.x)) * mix(.78, 1., smoothstep(.0, .010, abs(vAt.z))), 1.);`}
    }
    return vec4(mix(mix(vec3(.80, .42, .42), vec3(.47, .16, .20), smoothstep(.04, .42, vUv.x)), vec3(.20, .06, .10), smoothstep(.35, .95, vUv.x)), 1.);
}`,vw={skin:20,feather:30,net:40,crystal:50,scales:60,leaf:70,cap:80,comb:90,gills:100,plumes:110},yw=`
bool cutAway(vec2 at, float rough, float own) {
    if (at.y > ${vw.plumes}. - 1.) { float rows = floor((at.y - ${vw.plumes}.) * .5) + 1., v = at.y - ${vw.plumes}. - (rows - 1.) * 2., x = fract(at.x + .5 * (rows - 1.)) - .5; return v > 1. - .9 * x * x; } // the round tips of its feathers
    if (rough > -.5 || at.y > ${vw.skin}. - 1.) return false;
    return rough < -2.5 ? texture2D(growths, at).a < .5 : own < .5 && texture2D(map, at).a < .5;
}`,bw=`
float vaneAt(float t, float wide, float first, float tip) { return wide * mix(1., .70, t) * mix(1., .74, first * smoothstep(.42, .80, t)) * sqrt(max(0., 1. - pow(max(0., t - 1. + tip) / tip, 2.4))); }
vec4 plumed(vec3 c, vec2 at, float lit) {
    float rows = floor((at.y - ${vw.plumes}.) * .5) + 1., v = at.y - ${vw.plumes}. - (rows - 1.) * 2., far = rows < 1.5 ? 1. : rows < 2.5 ? .62 : .46, step_ = rows < 1.5 ? 1. : (1. - far) / (rows - 1.);
    vec2 du = vec2(dFdx(at.x), dFdy(at.x)), dv = vec2(dFdx(v), dFdy(v)) / far;
    float px = max(length(du), 1e-4), there = 0., many = rows < 1.5 ? 30. : 13., fine = max(many * length(dv) + 3.4 * px, .001), clear = clamp(.72 / fine, 0., 1.), top = min(floor(v / step_), rows - 1.); vec3 made = c * .55, ink = inked(c, vP, lit);
    for (int r = 0; r < 2; r++) { // no more than two rows lie over one another anywhere, and in each no more than two feathers
        float row = top - 1. + float(r); if (row < 0.) continue;
        float u = at.x + .5 * row, first = rows < 1.5 ? smoothstep(8., 0., at.x) : 0., tip = rows < 1.5 ? .30 : .55, wide = rows < 1.5 ? .86 : .78;
        for (int j = 0; j < 2; j++) {
            float k = floor(u) + float(j), own = fract(sin(k * 12.9898 + row * 4.1 + rows * 7.7) * 43758.5453), long_ = 1. - .08 * own, t = (v - row * step_) / far / long_, x = u - k;
            if (t < 0. || t > 1.05) continue;
            float vane = vaneAt(t, wide, first, tip), slope = (vaneAt(min(t + .01, 1.), wide, first, tip) - vaneAt(min(t, .99), wide, first, tip)) * 100., inside = (vane - abs(x)) / max(length(du * -sign(x) + dv * slope), 1e-4), in_ = clamp(inside + .5, 0., 1.);
            made *= 1. - .30 * smoothstep(1., vane, abs(x)) * (1. - in_); // the one that lies over it throws its shade
            if (in_ <= 0.) continue;
            float shaft = x + .10 * smoothstep(0., .5, t) * step(rows, 1.5), side = smoothstep(-.35, .45, x), edge_ = smoothstep(.16, .0, vane - abs(x));
            vec3 one = c * (.93 + .14 * own) * mix(1.08, .88, side) * mix(.80, 1.06, smoothstep(.0, .55, t));
            one *= rows < 1.5 ? 1. - .34 * smoothstep(.55, .98, t) : 1. - .16 * smoothstep(.35, .75, t) * (1. - edge_); // the tips are the darkest, as on many birds
            one *= 1. - .17 * clear * (1. - smoothstep(.12, .12 + fine * 1.5, abs(fract(t * many - abs(shaft) * 3.4 + own + .5) - .5))) * smoothstep(.05, .16, abs(shaft)); // its barbs
            one = mix(one, one * 1.25 + .05, .55 * edge_ * smoothstep(.2, .6, t)); // a pale seam
            one = mix(one, one * .58, .75 * (1. - smoothstep(.030 * (1.25 - t), .030 * (1.25 - t) + px * 1.5, abs(shaft))) * smoothstep(1., .85, t));
            float rim = 1. - smoothstep(0., 1.6, inside); // its line: black against the air, faint over the next feather
            one = mix(one, ink, rim * mix(.85, .42, there) * smoothstep(.02, .10, 1. / (px * 60.)));
            made = mix(made, one, in_);
            there = max(there, in_);
        }
    }
    return vec4(made, there);
}`,xw=(e,t=!1)=>`
#include <common>
#include <skinning_pars_vertex>
#ifdef OWN
attribute vec3 made; // where it was on the form of its kind: eyes, mouth and markings are drawn there
attribute vec4 tone; // a part with a colour of its own, a: 1 and how many rings lie between its root and here; for the body a is 0, r says how near something grows on it, g how much of a wing is still hide
varying vec4 vTone;
#endif
attribute float rough; // how much of its skin shows, -1: a painted card, cut out by the alpha of its painting, -2: a wing, -3: a card of the sheet of all that grows on dragons
uniform vec2 size;
uniform float line, open;
uniform vec3 eyeSpot; uniform float eyeSize;
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;
${e?``:`#ifdef LAID
${c4.declare}
#endif
varying float vFree; // 1: an arm that lay here is lifted, and light gets in
uniform vec3 armAt[3]; // its left arm as it was painted: shoulder, elbow, wrist
uniform vec2 lifted; // how far the left and the right one are up
float fromBone(vec3 p, vec3 a, vec3 b) { vec3 way = b - a; return distance(p, a + way * clamp(dot(p - a, way) / dot(way, way), 0., 1.)); }`}
${mw}${hw}${t?ow:``}
void main() {
    vUv = uv; vRough = rough;
#ifdef OWN
    vAt = made; vTone = tone;
#else
    vAt = position;
#endif
    ${e?`if (rough < 0. || rough > 1.5) { gl_Position = vec4(2., 2., 2., 1.); return; } // a card has its line painted on, the inside of its mouth has none`:`if (rough > 1.5 && rough < 4.5 && open < .04${t?` && (abs(rough - 3.) > .5 || tongueMoves.x < .01)`:``}) { gl_Position = vec4(2., 2., 2., 1.); return; } // behind shut lips`}
    ${e?``:`#ifdef LAID
    ${c4.pass}
#endif`}
    ${e?``:`vec3 near = vec3(vAt.xy, abs(vAt.z)); vFree = (vAt.z > 0. ? lifted.x : lifted.y) * smoothstep(.20, .11, min(fromBone(near, armAt[0], armAt[1]), fromBone(near, armAt[1], armAt[2])));`}
#ifdef OWN
    float moves_ = rough > 4.5 ? 0. : tone.a < .5 ? (1. - tone.b) * smoothstep(1.2, 2.3, distance(vec3(vAt.xy, abs(rough - 2.) < .5 ? eyeSpot.z : abs(vAt.z)), eyeSpot) / eyeSize) : 1.; // its eyeballs and lids stay round when it smiles, and the cheek stops at them, its gums too
#else
    float moves_ = 1.;
#endif
    vec3 objectNormal = normal, transformed = position + smiled(vAt) * moves_;
    ${e?``:`if (abs(rough - 2.) < .5) transformed.z *= 1. - .14 * smoothstep(.70, 1., roundSnout(vAt) / (mouthEnd.x * SHORT)); // towards its middle there, or the far corner is seen over its snout`}
${t?`    if (abs(rough - 3.) < .5) transformed = tongued(vUv, objectNormal);
`:``}    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>
    vec4 place = modelMatrix * vec4(transformed, 1.);
    vP = place.xyz;
    vN = normalize(mat3(modelMatrix) * objectNormal);
    vec4 seen = viewMatrix * place;
    ${e?`seen.z -= mix(.07, .008, smoothstep(.20, .32, distance(vec3(vAt.xy, abs(vAt.z)), eyeSpot))) * length(modelMatrix[0].xyz); // behind it, shares of its height: else the folds of its face break through as strokes`:`if (abs(rough - 2.) < .5) seen.z -= .03 * smoothstep(.45, .80, roundSnout(vAt) / (mouthEnd.x * SHORT)) * length(modelMatrix[0].xyz); // its gums lie behind its cheeks: a laugh pulls the corner of its mouth up, and they would come through there`}
    gl_Position = projectionMatrix * seen;
    ${e?`// so many px out of the body
    vec2 away = (projectionMatrix * vec4(normalize(mat3(viewMatrix) * vN), 0.)).xy * size;
    float thin = smoothstep(.03, .09, distance(vec3(vAt.xy, abs(vAt.z)), eyeSpot)); // none across its eye, else as thin everywhere
    gl_Position.xy += normalize(away + 1e-6) * line * thin * 2. / size * gl_Position.w;`:``}
}`,Sw=`
vec3 inked(vec3 c, vec3 at, float lit) {
    float brush = .5 + .28 * sin(dot(at, vec3(9.1, 6.3, 7.7))) + .22 * sin(dot(at, vec3(-15.7, 21.3, 11.9)) + 1.7);
    return mix(mix(c * c * .52, c * .60, .6 * lit), vec3(.075, .065, .12), mix(.62, .12, lit) * mix(.55, 1.25, brush));
}`,Cw=`
uniform sampler2D map;
#ifdef OWN
uniform float rainbow; // how strong its colours run along the body
uniform highp sampler3D table;
varying vec4 vTone;
vec4 tinted(vec3 raw) { return texture(table, (raw * ${19 .toFixed(1)} + .5) / ${20 .toFixed(1)}); } // a: how much of it is skin
vec4 colourOf(vec3 raw) { return vTone.a > .5 ? vec4(vTone.rgb, 0.) : tinted(raw); }
#else
vec4 colourOf(vec3 raw) { return vec4(raw, 1.); }
#endif`,ww=`
uniform float hollows; // how much of it, 0: nothing
vec3 hollowed(vec3 c, float open, float root) {
    vec3 d = vec3(vAt.xy, abs(vAt.z)) - eyeSpot; d.y *= 1.12;
    float far = length(d) / eyeSize, socket = smoothstep(1.95, 1.0, far) * (.62 + .38 * smoothstep(-.6, .9, d.y / eyeSize)) * (1. - smoothstep(.05, .10, abs(dot(d, eyeFace))));
    float deep = 1. - (1. - .85 * smoothstep(.97, .60, open)) * (1. - .22 * socket) * (1. - .75 * root);
    vec3 shade = mix(vec3(.60, .44, .42), cool * cool, .65); shade = mix(shade, dot(shade, vec3(.30, .59, .11)) * vec3(1.03, 1.06, 1.12), .85 * colourless(c));
    return c * mix(vec3(1.), shade, hollows * deep); // in the tone of its shade
}`,Tw=`
uniform vec4 patches; // their colour, a: how strong, 0: none
vec2 strewn(vec2 cell) { return fract(sin(vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)))) * 437.585); }
vec3 patched(vec3 c, float mine) {
    highp vec2 at = vAt.xy * mix(17., 11., smoothstep(.10, .42, vAt.y) * smoothstep(1.05, .70, vAt.y)), cell = floor(at); float first = 9., second = 9., own = 0.;
    for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) {
        vec2 one = cell + vec2(float(i), float(j)), some = strewn(one); float off = length(one + .5 + .62 * (some - .5) - at);
        if (off < first) { second = first; first = off; own = some.x; } else second = min(second, off);
    }
    float inside = smoothstep(.10, .24, second - first) * (.70 + .30 * own) * smoothstep(.05, .20, vAt.y) * (1. - .75 * smoothstep(-.02, .10, vAt.x - headAt.x)); // hardly any on its face
    return mix(c, patches.rgb * min(1.25, dot(c, vec3(.3, .55, .15)) / .62), inside * mine * patches.a);
}`,Ew=`
uniform sampler2D growths;
vec4 sproutAt(float lit) {
    vec4 drawn = texture2D(growths, vUv); float steep = max(length(vec2(dFdx(drawn.a), dFdy(drawn.a))), 1e-4), inside = (drawn.a - .5) / steep, small = smoothstep(.13, .03, steep);
    if (!gl_FrontFacing && vTone.a > 1.5 && vUv.y > ${(_[0]/13).toFixed(4)} && vUv.y < ${(_[1]/13).toFixed(4)}) { // the back of an ear that is no fin is hide: round, with short hair or small scales in rows
        float off = abs(fract(vUv.x * ${4 .toFixed(1)}) - .5) * 2.; vec2 rows = vec2(vUv.x * 60., vAt.z * 9.); rows.x += .5 * mod(floor(rows.y), 2.);
        drawn.r = mix(.60, .74, vAt.z) * (1.05 - .42 * off * off) * mix(1., .86, smoothstep(.28, .55, length(fract(rows) - vec2(.5, .3)))); drawn.gb = vec2(0.);
    }
    lit = max(lit, .42); // light comes through what is so thin
    vec3 skin = tinted(texture2D(map, vAt.xy - ${8 .toFixed(1)}, 2.).rgb).rgb, own = mix(vTone.rgb, skin, vTone.a - 1.), c = min(own * (.16 + 1.18 * drawn.r), 1.);
    c = mix(c, min(own * .5 + .52, 1.), drawn.g * .7) * (1. + drawn.b * vec3(.16, -.16, -.12));
    c = mix(skin * (.42 + .80 * drawn.r), c, smoothstep(.02, mix(.26, .50, vTone.a - 1.), vAt.z)) * mix(.74, 1., smoothstep(.0, .22, vAt.z)); // out of the skin it takes the colour of that, and it is in its own shade there
    c = mix(c, inked(c, vP, lit), (1. - smoothstep(-.5, .5, inside - line)) * mix(.25, .8, small) * (vAt.z > 1.2 ? .2 : 1.) * (1. - .85 * drawn.g)); // what is tiny would be nothing but line, and so would pale tips of fur
    return vec4(c, clamp(inside + .5, 0., 1.));
}`,eT=`vec2(${l.frill.cell%4}., ${Math.floor(l.frill.cell/4)}.)`,tT=`
uniform sampler2D headMap; // side by side; alpha: how well a spot was seen from there
uniform vec3 headBox; // what lies in the middle of each, half its height
vec3 headed(vec3 skin) {
    float side = eyeView.z < 0. ? -1. : 1., all = 0., known = 0.;
    vec3 a = vec3(vAt.xy - headBox.xy, vAt.z * side), c = vec3(0.), right_ = dFdx(a) * .5 / headBox.z, down_ = dFdy(a) * .5 / headBox.z;
    if (max(abs(a.x), abs(a.y)) > headBox.z) return skin;
    for (int i = 0; i < 3; i++) {
        float turn = float(i) * ${(Math.PI/2/2).toFixed(5)}, much = exp(14. * dot(vec3(eyeView.xy, abs(eyeView.z)), vec3(cos(turn), 0., sin(turn))) - 14.) * (i > 0 ? smoothstep(-.05, -.02, a.z) : 1.); // behind its nose nothing was seen from the side
        vec2 along = vec2(sin(turn), -cos(turn)), few = vec2(1. / 3., -1.);
        vec4 one = textureGrad(headMap, vec2((float(i) + .5 + .5 * clamp(dot(a.xz, along) / headBox.z, -1., 1.)) / 3., .5 - .5 * a.y / headBox.z), vec2(dot(right_.xz, along), right_.y) * few, vec2(dot(down_.xz, along), down_.y) * few);
        c += one.rgb * one.a * much; known += one.a * much; all += much;
    }
    return mix(skin, c / max(known, 1e-14), smoothstep(.02, .5, known / max(all, 1e-14)));
}`,nT=`
uniform sampler2D skins;
uniform vec4 skinKind; // which of its four channels
uniform float skinSize, skinDeep;
// Height of the skin, laid on from three sides as the body was modelled, so it bends with the bones.
float skinAt(vec3 n) {
    vec3 w = pow(abs(n), vec3(4.)), p = vAt * skinSize;
    w /= w.x + w.y + w.z;
    return dot(vec3(dot(texture2D(skins, p.zy), skinKind), dot(texture2D(skins, p.xz), skinKind), dot(texture2D(skins, p.xy), skinKind)), w);
}
vec3 bent(vec3 n, float h) {
    vec3 a = dFdx(vP), b = dFdy(vP), one = cross(b, n), two = cross(n, a);
    float d = dot(a, one);
    return normalize(abs(d) * n - sign(d) * (dFdx(h) * one + dFdy(h) * two));
}`,rT={uniforms:{},code:`vec3 airOver(vec3 c) { return c; }`},iT=(e,t)=>({...e,fragmentShader:`${t.code}
${e.fragmentShader}`}),aT=`vec3 lamp(vec3 n, vec3 at, vec3 tone) { return tone * smoothstep(-.1, .8, dot(n, normalize(at - vP))); }`,oT=`
varying float vFree;
uniform float covered; // 1: the alpha of the painting tells how open the place is to the sky, .5 not at all
uniform vec3 bellyTone, bellyShade; // its belly has a shade of its own
uniform vec2 edge; // where its shade ends
uniform float hand; // 1: its skin is laid on with a brush: so is its light
uniform vec3 sun, warm, cool, lampAt[2], lampTone[2];
uniform vec3 above, below, behind; // what its place throws back on it (data/surroundings.js)
uniform float thrown; // how much of that, 0: nothing
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;
float lightOf(vec3 c) { return dot(c, vec3(.30, .59, .11)); }
${Cw}${mw}${uC}
uniform float open;
uniform vec4 teeth[3]; // data/dragonTeeth.js: wide, front, back, blunt; gap, uneven, big.at, big.long; big.blunt, low, shift
uniform vec4 teethOut; // every how manieth tooth lies over its lip while the mouth is shut, beginning with which, how long the upper and the lower ones are, heights

#ifdef LAID
${c4.known}${u4}
#endif
${aT}
float litAt(vec3 n, float more) { return smoothstep(edge.x, edge.y, dot(n, sun) * .5 + .5 + more); }
// In sun or shade, and by the lamps near by; darker towards its feet
vec3 shone(vec3 c, vec3 n, vec3 shade, float lit) {
    vec3 round_ = mix(vec3(1.), mix(below, above, smoothstep(-.8, .7, n.y)), thrown * mix(1., .25, lit)); // most of it where the sun does not come
    return c * (round_ * mix(shade, warm, lit) * mix(.88, 1., smoothstep(0., .45, vAt.y)) + lamp(n, lampAt[0], lampTone[0]) + lamp(n, lampAt[1], lampTone[1]));
}
// How white or grey a hide is: such a one has no warmth of skin in its shade, else it looks bald there. Its face keeps that.
float colourless(vec3 c) {
    float most = max(c.r, max(c.g, c.b)), face = smoothstep(-.06, .05, vAt.x - headAt.x) * smoothstep(-.20, -.13, vAt.y - headAt.y);
    return smoothstep(.28, .12, (most - min(c.r, min(c.g, c.b))) / max(most, .05)) * (1. - .85 * face);
}
// The shade of its belly is warmer. off: how unlike the tone of its belly it is
vec3 shadeAt(float off) { return covered > 0. ? mix(cool, bellyShade, smoothstep(.21, .11, off) * smoothstep(headAt.y - .035, headAt.y - .075, vAt.y)) : cool; }
#ifdef OWN
vec3 rainbowed(vec3 c) { if (rainbow <= 0.) return c; float turn = 6.2832 * (.8 * vAt.x + .62 * vAt.y + .3 * vAt.z); return c * (1. - rainbow * (.5 - .5 * vec3(cos(turn), cos(turn - 2.094), cos(turn + 2.094)))); }
#endif`,sT=`
float sunnyAt(vec3 n, float brushed, float open, float free) {
    float high = dot(n, sun) * .5 + .5 + brushed * clamp((open - .95) * 1.4, -.10, .07); // the strokes break the edge of the light
    return min(mix(smoothstep(edge.x, edge.y, high), .5 * smoothstep(edge.x - .12, edge.x + .02, high) + .5 * smoothstep(edge.y - .05, edge.y + .11, high), brushed), free);
}
// What a painter sees from where they stand: a glow where light turns into shade, sides that turn away a step deeper, light of the sky along the upper rim
vec3 brushedOver(vec3 c, vec3 n, float sunny, float brushed, float snout) {
    if (brushed <= 0.) return c;
    float facing = max(0., dot(n, vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))), sky = smoothstep(-.1, .7, n.y);
    c *= 1. + brushed * 4. * sunny * (1. - sunny) * vec3(.10, .01, -.05) * (1. - .8 * colourless(c));
    c *= mix(vec3(1. - brushed * .22 * smoothstep(.62, .12, facing) * (1. - sky)), behind, thrown * .6 * smoothstep(.58, .10, facing)); // and the light of what lies behind it comes round its edges
    c *= mix(vec3(1. + snout * .15 * smoothstep(.030, .010, abs(vAt.z)) * smoothstep(.0, .35, n.y)), vec3(.78, .62, .66), snout * .80 * smoothstep(.88, .45, facing) * (1. - .5 * sky));
    return c + c * brushed * .34 * (1. - .85 * smoothstep(.02, .10, vAt.x - headAt.x)) * smoothstep(.50, .10, facing) * sky * mix(warm, vec3(.92, 1., 1.12), .5);
}
// The relief of its skin, h: 0..1, k: how deep
void carved(inout vec3 c, inout vec3 n, float h, float k) {
    n = bent(n, h * k * .016);
    c = mix(c, c * c * (1.7 - .7 * c), clamp((.5 - h) * 2.2 * k, 0., .75)) * (1. + max(h - .55, 0.) * .22 * k);
}
vec3 lies() { return normalize(cross(dFdx(vAt), dFdy(vAt))); } // the way its skin lies there, as it was modelled
// From its edge a fin would be a stroke in the air. from, to: how far it is turned towards who looks at it
float turnedAway(float from, float to_) { return smoothstep(from, to_, abs(dot(normalize(cross(dFdx(vP), dFdy(vP))), vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])))); }`,cT=`gl_FragColor = vec4(airOver(c), 1.) * there;`,lT=`vec4 inside = insideAt(); if (inside.a < .02) discard; gl_FragColor = vec4(airOver(inside.rgb * mix(cool, warm, .62)), 1.) * inside.a; return;`,uT=`${oT}${dC}${sw}${_w(`tongueSkin(normalize(vN), vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))`)}
void main() {
    dotted = fwidth(vUv);
    point = min(length(dFdx(vAt)), length(dFdy(vAt))) / eyeSize + 1e-4;
    if (vRough < 4.5) { ${lT} }
    if (!eyed(true, vec3(vAt.xy, abs(vAt.z)) - eyeSpot) || max(max(p.y - lid, low - p.y), abs(p.x) - 1.02) > .34) discard; // a little behind the lids too: they stand over it
    gl_FragColor = vec4(airOver(ballAt()), 1.);
}`,dT=e=>`${oT}
uniform float snoutFrom; // where that begins, ahead
${e?dC+_w():``}${fC(e)}${ww}${gw}${dw}${nT}${sT}${e?``:cw}
#ifdef HEADED
${tT}
#endif
#ifdef OWN
uniform vec4 lidTones, eyeWas; // two places in the painting: the colours of its lids, over and under the eye; where that was painted, if it is another place
${ge}
${Tw}
#endif
#ifdef HIDED
${lC}
#endif
void main() {
    vec3 from = vec3(vAt.xy, abs(vAt.z)) - eyeSpot; float far = length(from), halves = far / eyeSize;
    point = min(length(dFdx(vAt)), length(dFdy(vAt))) / eyeSize + 1e-4;
${e?`    if (vRough > 1.5) { ${lT} }
    bool card = vRough < -.5;`:``}
    vec4 paint = texture2D(map, vUv, -.7);
    if (covered > 0.${e?` && !card`:``}) paint.a = mix(paint.a, max(paint.a, .94), vFree);
    bool nosed = vAt.x > snoutFrom${e?` && !card`:``};
    if (nosed) paint.rgb = healed(paint.rgb);
    ${e?`if (!card) `:``}paint.a = max(paint.a, .88 * smoothstep(.17, .23, eyeSpot.x - vAt.x) * smoothstep(-.31, -.20, vAt.y - eyeSpot.y)); // the back of its head no longer hangs over its nape (skull.js): there is light
    vec3 lies_ = lies();
#ifdef LAID // the leg that is farther away shows its inner side: the ground throws light up there, and it has the same skin
    float leg = smoothstep(.5, .9, vLimb) * step(vAt.y, headAt.y - .22) * (1. - vFree), inner_ = leg * smoothstep(.05, .09, abs(vLaid.w)) * smoothstep(.02, .10, vLaid.z);
    paint.a = mix(paint.a, max(paint.a, .78), leg * smoothstep(.02, .16, vLaid.z));
#else
    const float inner_ = 0.;
#endif
#ifdef OWN
    float calmed = max(smoothstep(.45, 1., vTone.b), smoothstep(1.9, 1.2, distance(vec3(vAt.xy, abs(vAt.z)), eyeWas.xyz) / eyeSize));
    if (calmed > .0) { // the strokes of the skin beside it go on over its lids
        vec2 beside = lidTones.xy + (vAt.xy - eyeSpot.xy) * .7; float fine = max(1., log2(point * eyeSize * float(textureSize(map, 0).x)));
        vec4 lids = mix(textureLod(map, lidTones.zw, 5.), textureLod(map, lidTones.xy, 5.), smoothstep(-.8, .8, (vAt.y - eyeSpot.y) / eyeSize));
        lids.rgb *= 1. + clamp(lightOf(textureLod(map, beside, fine).rgb) / max(lightOf(textureLod(map, beside, 4.5).rgb), .1) - 1., -.18, .05);
        paint = mix(paint, lids, calmed);
    }
#endif
#ifdef HEADED
    ${e?`if (!card) `:``}paint.rgb = headed(paint.rgb);
#endif
#ifdef HIDED
    vec3 even = texture2D(map, vUv, 3.).rgb; float faced = smoothstep(.055, .13, far) * smoothstep(.10, .0, from.x), bare = max(clamp(vRough, 0., 1.), MOSSY ? 0. : .7 * inner_) * faced * (1. - vPart.y * (1. - vPart.x)) * max(smoothstep(.12, .22, distance(texture2D(map, vUv, 4.3).rgb, bellyTone)), inner_); // its face and its belly stay as they are painted
    if (MOSSY) bare *= mossAt(even);
    paint.rgb = mix(paint.rgb, even, hideForm.w * bare);
#endif
#ifdef LAID
    { float calm = max(clamp(vRough * 3., 0., 1.), smoothstep(.02, .07, from.x)) * smoothstep(.055, .13, far) * mix(1., .55, smoothstep(.02, .07, from.x)) * mix(1., .3, vPart.y) * smoothstep(.08, .0, vTone.b); paint.rgb = toned(dabbed(paint.rgb, calm)); paint.rgb *= 1. + .14 * (dab.a - .5) * smoothstep(.02, .10, from.x); } // calmer on its snout, but painted there too
#endif
    vec4 colour = colourOf(paint.rgb);
    vec3 raw = paint.rgb, c = colour.rgb, n = normalize(vN);
#ifdef OWN
    if (patches.a > 0.) c = patched(c, colour.a * smoothstep(.15, .5, abs(lies_.z)));
    else if (u_marked > 0) c = marked(c, raw, vAt.xy, colour.a * smoothstep(.2, .55, abs(lies_.z)));
    if (grey > 0.) { // an old one: its muzzle, its chin and its brows get pale first, then a little of all of it
        float muzzle = smoothstep(-.02, .15, from.x) * smoothstep(-.30, -.20, from.y), brow = smoothstep(.13, .03, length((from.xy - vec2(.0, .085)) * vec2(.7, 1.)));
        c = mix(c, vec3(.90, .885, .85) * (.42 + .72 * dot(c, vec3(.3, .55, .15))), grey * (.20 + .62 * max(muzzle, brow * .8)));
    }
    c = rainbowed(c);
    if (beakTone.a > 0. && vAt.x > beakAt.x) c = beaked(c, n);
#endif
    if (nosed${e?``:` && beakTone.a < .01`}) c = breathing(c);
    vec4 eye = vec4(0.);
    if (halves < 3.${e?` && !card`:``}) {
        if (eyeInk.z > 0.) c = mix(c, vec3(.98, .72, .72), eyeInk.z * smoothstep(1., .1, length((from - vec3(-.030, -.078, .0)) / vec3(.052, .036, .06))));
        eye = eyeAt(c, from);
    }
    if (${e?`!card && `:``}vAt.x > headAt.x && abs(vAt.y - headAt.y + .10 * mouthFit.y) < .13 * mouthFit.y) c = mouthed(c); // a little more than what is drawn there, or its rim would be seen as a line
    float there = 1. - gap; // its eyeballs lie behind that
${e?`    if (card) there = clamp((paint.a - .5) / max(fwidth(paint.a), 1e-3) + .5, 0., 1.) * (vRough > -1.5 ? turnedAway(.16, .34) : 1.);
    else there = 1.;`:``}
    if (there < .02) discard;
    if (skinDeep > 0.${e?` && !card`:``}) carved(c, n, skinAt(lies_), vRough * skinDeep ${e?``:`* (1. - beak) `}* mix(1., .30, smoothstep(-.06, .06, raw.r - raw.b))); // weak on the warm belly
#ifdef HIDED
    if (MOSSY) c = mossed(c, n, bare);
    else { bool limb = vLimb > .5; vec2 at = limb ? vLaid.zw : vLaid.xy;
        if (hideForm.x > 3.5) c = mix(c, banded(c, at, limb ? 1. : 0., hideOver(at, limb ? 1. : 0.).y), bare * smoothstep(.0, .16, abs(vLimb - .5)));
        vec2 side_ = vec2(-vAt.y, vAt.x); float clear_ = clearly(at), plain_ = clearly(side_);
        if (inner_ > .01 && clear_ < .3 * plain_) { at = side_; clear_ = plain_; } // the way round a leg begins anew on its inner side: there its rows lie as seen from the side
        c = hided(c, n, bare * ${e?``:`(1. - beak) * `}clear_ * smoothstep(.0, .10, abs(vLimb - .5)), hideOver(at, limb ? 1. : 0.)); } // where a limb grows out of its body the rows of both end
#endif
#ifdef LAID
    n = bent(n, (dab.b - .5) * dabHow.z);
#endif
    float brushed = ${e?`card ? 0. : `:``}hand, sunny = sunnyAt(n, brushed, paint.a, ${e?`card ? 1. : `:``}mix(1., smoothstep(.62, .86, paint.a), covered));
    c = shone(c, n, mix(shadeAt(max(distance(raw, bellyTone), .21 * inner_)), vec3(.80, .76, .76), bony * .8), ${e?`card && covered > 0. ? 1. : `:``}sunny);
    c = brushedOver(c, n, sunny, brushed, brushed * smoothstep(.0, .05, vAt.x - snoutFrom) * smoothstep(headAt.y - .17, headAt.y - .07, vAt.y)); // its snout comes forward, seen from the front too: lit along the bridge, its sides a step deeper
    if (hollows > 0.${e?` && !card`:``}) c = hollowed(c, covered > 0. ? paint.a : 1., ${e?`0.`:`vTone.r`});
    c = mix(c, eye.rgb, eye.a);
    if (!gl_FrontFacing${e?` && !card`:``}) c = mix(c * vec3(.56, .46, .50), mix(vec3(.60, .27, .28), vec3(.22, .07, .11), smoothstep(.05, .30, eyeSpot.y - vAt.y)), smoothstep(-1.1, -1.5, from.y / eyeSize) * smoothstep(.46, .38, far)); // the inside of its cheeks, and what is behind its lid; where its skin folds over elsewhere, only a shades
    ${cT}
}`,fT=`${oT}${nT}${sT}${Sw}
uniform vec4 hideAt; // the hide a wing grows out of, two places in the painting
uniform float line;

uniform vec4 rootHow; // how many side by side, how far they go, how blunt, how unlike
uniform float rootShaft;
float luck(vec2 id) { return fract(sin(dot(id, vec2(41.3, 289.1))) * 45758.5453); }
// The hide of its body goes on over its wing, and ends scale by scale. at: across the wing and from its shoulder, h: how high the skin is there, 0..1, far: so much of the way of its roots is hide -> how much of it there is, and how much shade it throws on the wing
vec2 overgrown(vec2 at, float h, float far) {
    float left = 1. - at.y / (rootHow.y * far) + (h - .5) * 1.1 + .16 * sin(at.x * 31. + 2. * sin(at.x * 12.));
    return vec2(smoothstep(-.07, .07, left), smoothstep(-.55, -.02, left));
}
// c: of the wing, hide: of the skin it grows out of, far: from its shoulder, along: across the wing; heights; there: how much of it is hide now
vec3 rooted(vec3 c, vec3 hide, float far, float along, out float there) {
    float blur = max(fwidth(along), fwidth(far)) * .8;
    vec3 skin = c; there = 0.;
    for (int k = 2; k >= 0; k--) { // the last row first, the next ones lie on it
        float row = float(k), q = along * rootHow.x * (1. - .12 * row) + row * .5, id = floor(q), chance = luck(vec2(id, row)), size = rootHow.y * (.42 + .29 * row) * (1. - rootHow.w * .6 * chance), t = far / size;
        float side = q - id - .5 + (luck(vec2(id + 7., row)) - .5) * .5 * t * rootHow.w, wide = .60 * sqrt(max(0., 1. - pow(clamp(t, 0., 1.), rootHow.z))), rim = (wide - abs(side)) / rootHow.x;
        vec3 one = mix(hide, skin, .05 * row + .16 * t * t) * (.98 + .16 * chance);
        one *= 1. - .24 * smoothstep(.0045 + blur, .0005, rim) - rootShaft * .22 * smoothstep(.0016 + blur, .0004, abs(side) / rootHow.x) * step(t, .9);
        if (k < 2) c *= 1. - .16 * smoothstep(-.012, .0, rim) * smoothstep(size + .012, size - .004, far); // it throws a little shade on those below
        float much = smoothstep(-blur, blur, rim) * smoothstep(1.02, .97, t);
        c = mix(c, one, much); there = max(there, much);
    }
    return c;
}
${Ew}
#ifdef HIDED
${lC}
#endif
${cC}
#define DOT (1. / 1024.) // one dot of the painting at its finest
#define THIN 2.1 // so many of these the light goes into a dark line from both sides
#define SHARP .55 // how much clearer the edges in it are
const vec3 SEEN = vec3(.3, .55, .15);
// paint: what is there; dx, dy: from one px to the next in the painting. inside: so many px from its outline -> the painting with thin lines
vec3 redrawn(vec4 paint, vec2 dx, vec2 dy, out float inside) {
    float px = max(length(dx), length(dy)), off = max(max(1. / float(textureSize(map, 0).x), 1.5 * DOT), .6 * px); dx *= .6; dy *= .6; // from far away it takes in as much as a px sees
    vec4 right = textureGrad(map, vUv + vec2(off, 0.), dx, dy), left = textureGrad(map, vUv - vec2(off, 0.), dx, dy), up = textureGrad(map, vUv + vec2(0., off), dx, dy), down = textureGrad(map, vUv - vec2(0., off), dx, dy);
    vec4 round_ = (right + left + up + down) * .25;
    vec2 open = vec2(right.a - left.a, up.a - down.a) / (2. * off), light = vec2(dot(right.rgb - left.rgb, SEEN), dot(up.rgb - down.rgb, SEEN));
    inside = (mix(round_.a, paint.a, .4) - .5) / max(length(vec2(dot(open, dx), dot(open, dy))) / .6, 1e-4);
    float near = smoothstep(1.6 * DOT, .8 * DOT, px); // far away a thin line would be none
    vec3 c = textureGrad(map, vUv + light / (length(light) + .035) * THIN * DOT, dx, dy).rgb;
    return mix(paint.rgb, max(c + (c - round_.rgb) * SHARP, 0.), near);
}
void main() {
    vec2 dx = dFdx(vUv), dy = dFdy(vUv); vec4 paint = texture2D(map, vUv, -.7); float inside = 0.; if (vRough < -1.5 && vRough > -2.5 && vTone.a < .5) paint.rgb = redrawn(paint, dx, dy, inside);
    vec3 c = colourOf(paint.rgb).rgb, n = normalize(vN);
    float there = 1., hide = 0., raised = -1.; // the last: how high its skin is there, once that is known
#ifdef LAID
    dab = vec4(.5);
#endif
    if (vRough < -2.5) { vec4 one = sproutAt(litAt(n, 0.)); if (one.a < .02) discard; c = one.rgb; bool frilled = all(equal(floor(vUv * vec2(4., 13.)), ${eT})); there = one.a * (frilled ? turnedAway(.12, .30) : turnedAway(.05, .18)); } // a frill round its neck is broad: seen on its edge it would be a board
    else if (vTone.a > .5) { float ring = abs(fract(vTone.a) - .5) * 2.;
        if (vUv.y > ${1.5.toFixed(1)}) { // small scales in rows, each row half a scale farther round
            float row = floor(vTone.a); vec2 cell = vec2(fract(vUv.x * 7. + row * .5) - .5, fract(vTone.a) - .5);
            vec3 round_ = mix(texture2D(map, hideAt.xy, 4.).rgb, texture2D(map, hideAt.zw, 4.).rgb, .5);
#ifdef LAID
            dab = texture2D(dabs, vAt.xz / DAB_WIDE); round_ = backed(round_, max(hideBack, .75)) * .90 * (1. + dabHow.y * (dab.a - .5) * vec3(1.15, 1., .8)); // it lies on the back, and is painted as that
#endif
            round_ = tinted(round_).rgb; c = round_ * min(1.04, 1.3 * dot(c, vec3(1.)) / max(dot(round_, vec3(1.)), .05)); // the colour of the skin it grew out of
            c *= mix(1.03, .89, smoothstep(.30, .52, length(cell * vec2(1., .95)))) * (.95 + .13 * abs(sin(vUv.x * 27. + 1.4 * sin(vTone.a * 1.3)))); // and strands of what lies under it run along
        } else if (vTone.a > 1.001) c *= mix(.74, 1.06, smoothstep(.1, .75, ring)); }
    else {
        if (vRough < -1.5) hide = socketed(c, n, raised);
        else { hide = smoothstep(.30, 1., vTone.g); if (hide > .01) c = mix(c, colourOf(texture2D(map, hideAt.xy, 3.).rgb).rgb, hide); }
        if (vRough < -1.5) { c = mix(c, inked(c, vP, max(litAt(n, 0.), .42)), (1. - smoothstep(-.5, .5, inside - line)) * .8 * (1. - hide)); there = clamp(inside + .5, 0., 1.); }
        else there = clamp((paint.a - .5) / max(fwidth(paint.a), 1e-3) + .5, 0., 1.) * turnedAway(.16, .34); // a wing stays to be seen
    }
    c = rainbowed(c);
    if (there < .02) discard;
    bool own = vTone.a > .5; float brushed = vRough < -1.5 && !own ? hand * hide : 0.;
    if (skinDeep > 0. && hide > .01) carved(c, n, raised < 0. ? skinAt(lies()) : raised, hide * skinDeep);
#ifdef LAID
    if (hide > .01 && vRough < -1.5) n = bent(n, (dab.b - .5) * dabHow.z * hide);
#endif
    float sunny = sunnyAt(n, brushed, paint.a, 1.);
    c = brushedOver(shone(c, n, shadeAt(own ? 1. : distance(paint.rgb, bellyTone)), vRough < -.5 && vRough > -2.5 && covered > 0. ? mix(1., sunny, hide * .9) : sunny), n, sunny, brushed, 0.);
    ${cT}
}`,pT=`${oT}${Sw}
#define GRAINS 19.
#define PLUMES 109.
float thread(float at, float wide) { float d = abs(fract(at + .5) - .5), w = max(fwidth(at), .001); return (1. - smoothstep(wide, wide + w * 1.5, d)) * clamp(wide * 6. / w, 0., 1.); }
float near(float at, float wide) { float w = max(fwidth(at), .001); return 1. - smoothstep(wide, wide + w * 1.5, abs(at)); }
// How far it is to the wall between uneven cells.
float wallAt(vec2 at) {
    vec2 home = floor(at); float first = 9., second = 9.;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 cell = home + vec2(float(x), float(y)), off = cell + .5 + .38 * sin(vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)))) - at;
        float far = dot(off, off);
        if (far < first) { second = first; first = far; } else second = min(second, far);
    }
    return sqrt(second) - sqrt(first);
}
/** Those walls, 0..1. */
float net(vec2 at) { float w = max(fwidth(at.x) + fwidth(at.y), .001); return (1. - smoothstep(.05, .05 + w * 1.5, wallAt(at))) * clamp(.5 / w, 0., 1.); }
vec3 grained(vec3 c, vec2 at) {
    float kind = floor(at.y / 10.), u = at.x, v = at.y - kind * 10., a = abs(u); vec3 made = c;
    if (kind > 7.5) { // of a mushroom (cap.js), v in heights: strokes of a brush, a comb of hollows, gills
        if (kind > 9.5) made *= mix(.80, 1.04, smoothstep(.04, .36, abs(fract(u * 54.) - .5)));
        else if (kind > 8.5) made *= mix(vec3(1.10), vec3(.58, .50, .46), smoothstep(.10, .26, wallAt(vec2(u * 14., v * 14.))));
    }
    else if (kind > 6.5) made = mix(c, c * 1.4 + .05, near(u, .05 * (1.2 - v)) * .8) * (1. - .22 * thread(v * 7. - a * 1.1, .07) * smoothstep(.06, .2, a)) * mix(1., .82, smoothstep(.55, 1., a)) * mix(.86, 1.04, v); // a leaf
    else if (kind > 5.5) { // of a butterfly: veins that part, pale spots in its rim
        float x = fract(u + .5) - .5, fork = max(v - .42, 0.) * .42, w = fwidth(u) * 1.5, vein = max((1. - smoothstep(.035, .035 + w, abs(x))) * step(v, .62), (1. - smoothstep(.022, .022 + w, abs(abs(x) - fork))) * step(.42, v)) * step(v, .8);
        vec2 spot = vec2(fract(u * 2.) - .5, (v - .915) * 7.);
        made = mix(c * (1. - .42 * vein) * mix(.84, 1.06, smoothstep(.1, .7, v)), vec3(.96, .92, .80), .85 * (1. - smoothstep(.20, .27, length(spot))));
    }
    else if (kind > 4.5) { // a crystal: cut lengthwise into two light faces and two dark ones, and slantwise at its tip; every one has other flaws inside
        float own = floor(v / 1.5), w = max(fwidth(u), .001) * .75, light = smoothstep(-w, w, u), outer = smoothstep(.56 - w, .56 + w, a); v -= own * 1.5;
        float cut = v - .86 + .20 * a, tip = smoothstep(-.006, .006, cut), flaw = v * 2.2 - u * .5 + own * .37;
        made = c * mix(mix(.82, .66, outer), mix(1.16, .97, outer), light) * mix(.78, 1.05, smoothstep(0., .7, v)) * mix(1., mix(1.18, .86, light), tip);
        made *= 1. - .13 * thread(u * 3.5 + .3 * sin(v * 6. + own * 2.1), .10) * (1. - tip);
        made = mix(made, made * 1.25 + .06, .5 * smoothstep(.30, .0, abs(fract(flaw) - .5)) * light + .55 * max(near(u, .03), .6 * max(near(a - .56, .018), near(cut, .010))));
        made *= mix(1., .52, smoothstep(.945 - w, .96, a)); // the line round it
    }
    else if (kind > 3.5) { // of a dragonfly: clear, a dark rib in front, large cells beside it and small ones behind
        float tiny = step(u, -.52), ahead = step(.30, u), cells = mix(mix(net(vec2(v * 11., u * 3.4)), net(vec2(v * 24., u * 7.) + 31.), tiny), thread(v * 5.5 + .35 * u + .22 * sin(v * 17.), .022), ahead), rows = max(near(u - .30, .03), near(u + .52, .02));
        float sheen = smoothstep(.35, 0., abs(fract(v * 1.4 + u * .22) - .5));
        c = c * (1. - .26 * max(cells, rows)) + .10 * sheen;
        made = c * (1. - .62 * smoothstep(.80, .90, u)) * (1. - .6 * smoothstep(.72, .74, v) * smoothstep(.86, .84, v) * smoothstep(.30, .36, u)) * mix(.80, 1., smoothstep(0., .2, v));
    }
    else if (kind > 2.5) made = c * (1. - .34 * (1. - smoothstep(.05, .13, a)) * smoothstep(1., .8, v)) * (1. - .20 * thread(v * 8. - a * .9, .10) * smoothstep(.1, .3, a)) * mix(1.06, .90, a); // a feather
    else made = c * mix(1.12, .92, smoothstep(.5, 0., abs(fract(u) - .5))) * (1. - .22 * thread(u, .03) * smoothstep(1.05, .5, v)) * (1. - .16 * thread(u * 4. + .35 * sin(v * 9.), .10) * smoothstep(.25, .6, v)) * (1. - .10 * thread(v * 5. + .5 * sin(u * 5.), .08)); // skin between fingers
    return made;
}${bw}
void main() {
    vec3 n = normalize(vN), c; float lit = litAt(n, 0.), there = 1.;
    if (vUv.y > PLUMES) { vec4 one = plumed(vTone.rgb, vUv, lit); if (one.a < .02) discard; c = one.rgb; there = one.a; }
    else {
        c = grained(vTone.rgb, vUv);
#ifdef LAID
        if (vUv.y > 80.) c *= 1. + .34 * (texture2D(dabs, vec2(vUv.x * 5., vUv.y * 2.6)).a - .5) * vec3(1.15, 1., .75); // a mushroom is painted in strokes as its dragon is
#endif
    }
    if (vUv.y < 80. || vUv.y > PLUMES) lit = max(lit, .92 * litAt(-n, 0.)); // the sun shines through a wing
    c = shone(rainbowed(c), n, cool, lit);
    ${cT}
}`,mT=Object.fromEntries(Object.entries({inner:uT,skin:dT(!1),worn:fT,winged:pT,whole:dT(!0)}).map(([e,t])=>[e,{vertexShader:xw(!1,e===`inner`),fragmentShader:t}])),hT={vertexShader:xw(!0),fragmentShader:`
varying vec2 vUv;
varying vec3 vN, vP;
uniform vec3 sun;
${Cw}${Sw}
void main() { gl_FragColor = vec4(airOver(inked(colourOf(texture2D(map, vUv).rgb).rgb, vP, smoothstep(-.2, .8, dot(normalize(vN), sun)))), 1.); }`},gT={vertexShader:`varying vec2 at; void main() { at = vec2(position.x, -position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`
uniform vec4 spots[8]; // ahead, to its right, how wide, how much
uniform vec4 shade; // colour, how strong, 1: as each spot says
varying vec2 at;
void main() {
    float free = 1.;
    for (int i = 0; i < 8; i++) { vec2 d = (at - spots[i].xy) / max(spots[i].z, .001); free *= 1. - spots[i].w * exp(-dot(d, d) * 1.6); }
    gl_FragColor = vec4(shade.rgb, 1. - pow(free, shade.a));
}`},_T=new WeakMap;function vT({positions:e,normals:t,uvs:n,pieces:r,rough:i,index:a,ends:o}){let s=e.length/6,c=[];for(let e=0;e<o[0];e+=3){let[t,n,o]=[a[e],a[e+1],a[e+2]];t<s&&n<s&&o<s&&[t,n,o].every(e=>r[e]===p4.body&&i[e]>=0&&i[e]<1.5)&&c.push(t,n,o)}let l=new Float32Array(c.length/3*4);for(let t=0;t<c.length;t+=3){let n=[0,1,2].map(n=>e.subarray(c[t+n]*3,c[t+n]*3+3)),r=[0,1,2].map(e=>(n[0][e]+n[1][e]+n[2][e])/3);l.set([...r,Math.max(...n.map(e=>Math.hypot(e[0]-r[0],e[1]-r[1],e[2]-r[2])))],t/3*4)}let u=new Map,d=(e,t)=>(u.has(e)||u.set(e,t()),u.get(e)),f=(e,t,[n,r,i],[a,o,s])=>Array.from({length:t},(c,l)=>e[n*t+l]*a+e[r*t+l]*o+e[i*t+l]*s);function p(r,i){let a=f(t,3,r,i),o=Math.hypot(...a)||1;return{at:f(e,3,r,i),out:a.map(e=>e/o),uv:f(n,2,r,i),seat:r[i.indexOf(Math.max(...i))]}}function m([t,n,r],[i,a,o],s,u){let d=u?0:s,f=null;for(let p=0;p<c.length;p+=3){let m=p/3*4,h=l[m+3],g=l[m]-t,_=l[m+1]-n,v=l[m+2]-r,y=g*i+_*a+v*o;if(y<-h||y>s+h||g*g+_*_+v*v-y*y>h*h*1.001)continue;let b=c[p]*3,x=c[p+1]*3,S=c[p+2]*3,C=e[b],w=e[b+1],T=e[b+2],E=e[x]-C,D=e[x+1]-w,O=e[x+2]-T,k=e[S]-C,A=e[S+1]-w,j=e[S+2]-T,M=a*j-o*A,N=o*k-i*j,P=i*A-a*k,F=E*M+D*N+O*P;if(Math.abs(F)<1e-12)continue;let I=t-C,ee=n-w,te=r-T,ne=(I*M+ee*N+te*P)/F;if(ne<-1e-4||ne>1.0001)continue;let re=ee*O-te*D,L=te*E-I*O,R=I*D-ee*E,ie=(i*re+a*L+o*R)/F;if(ie<-1e-4||ne+ie>1.0001)continue;let ae=(k*re+A*L+j*R)/F;ae>1e-4&&ae<s&&(u?ae>d:ae<d)&&(d=ae,f=[p,ne,ie])}return f&&p([c[f[0]],c[f[0]+1],c[f[0]+2]],[1-f[1]-f[2],f[1],f[2]])}return{hit:(e,t,n)=>d(`${e} ${t} ${n}`,()=>m(e,t,n,!1)),last:(e,t,n)=>d(`${e} ${t} ${n} last`,()=>m(e,t,n,!0)),spots:(t,n,r,i,a)=>d(t,()=>{let t=[];for(let o=0;o<c.length;o+=3){if(!r(c[o]))continue;let s=[c[o],c[o+1],c[o+2]],[l,u,d]=s.map(t=>e.subarray(t*3,t*3+3)),f=Math.hypot((u[1]-l[1])*(d[2]-l[2])-(u[2]-l[2])*(d[1]-l[1]),(u[2]-l[2])*(d[0]-l[0])-(u[0]-l[0])*(d[2]-l[2]),(u[0]-l[0])*(d[1]-l[1])-(u[1]-l[1])*(d[0]-l[0]))/2;for(let e=Math.ceil(f/n**2*6);e>0;e--){let e=a(),r=a();e+r>1&&(e=1-e,r=1-r);let o=p(s,[1-e-r,e,r]);i(o)&&t.every(({at:e})=>Math.hypot(e[0]-o.at[0],e[1]-o.at[1],e[2]-o.at[2])>=n)&&t.push(o)}}return t})}}var yT=.6,bT=-.612,xT=[.02,.5],ST=[.012,.085],CT=[1.75,3],wT=3,TT=2,ET=.03,eE=1.5,tE=([e,t],n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},nE=new WeakMap;function rE({positions:e,weights:t,bones:n,pieces:r,rough:i,index:a,ends:o},s,{at:c,half:l}){let u=new Int32Array(r.length).fill(-1),d=new Map,f=[],p=[];for(let a=0;a<r.length;a++){if(r[a]!==p4.body||i[a]<0||i[a]>eE)continue;let o=0;for(let e=a*4;e<a*4+4;e++)(n[e]===s.head||n[e]===s.jaw||n[e]===s.neck2)&&(o+=t[e]);if(!o)continue;let c=e[a*3],l=e[a*3+1],m=e[a*3+2],h=`${Math.round(c*1e5)} ${Math.round(l*1e5)} ${Math.round(m*1e5)}`;d.has(h)||(d.set(h,f.length),f.push([c,l,m]),p.push(o)),u[a]=d.get(h)}let m=[],h=new Map;for(let e=0;e<o[0];e+=3){let t=[u[a[e]],u[a[e+1]],u[a[e+2]]];t.includes(-1)||new Set(t).size<3||(m.push(...t),t.forEach((e,n)=>{let r=t[(n+1)%3],i=f[t[(n+2)%3]],a=f[e].map((e,t)=>e-i[t]),o=f[r].map((e,t)=>e-i[t]),s=Math.hypot(a[1]*o[2]-a[2]*o[1],a[2]*o[0]-a[0]*o[2],a[0]*o[1]-a[1]*o[0]),c=e<r?e*65536+r:r*65536+e,l=h.get(c)??{much:0,times:0};l.much+=Math.min(5,Math.max(.05,(a[0]*o[0]+a[1]*o[1]+a[2]*o[2])/Math.max(s,1e-9))),l.times+=1,h.set(c,l)}))}let g=[],_=[],v=[],y=new Float64Array(f.length),b=new Uint8Array(f.length).fill(wT);for(let[e,{much:t,times:n}]of h){let r=Math.floor(e/65536),i=e%65536;g.push(r,i),_.push(i,r),v.push(t,t),y[r]+=t,y[i]+=t,n===1&&(b[r]=b[i]=0)}g.forEach((e,t)=>{v[t]/=y[e]});for(let e=1;e<wT;e++)g.forEach((t,n)=>{b[t]===e-1&&b[_[n]]>e&&(b[_[n]]=e)});let x=Float64Array.from(f,([e,t,n],r)=>y[r]?tE(xT,p[r])*(b[r]/wT)*tE(ST,c[0]-e)*tE(CT,Math.hypot(e-c[0],t-c[1],Math.abs(n)-c[2])/l):0);return{name:u,count:f.length,corners:m,from:g,to:_,pull:v,much:x}}function iE({count:e,corners:t,from:n,to:r,pull:i},a){let o=new Float64Array(e*3),s=()=>{for(let e=0;e<o.length;e+=3){let t=Math.hypot(o[e],o[e+1],o[e+2])||1;o[e]/=t,o[e+1]/=t,o[e+2]/=t}};for(let e=0;e<t.length;e+=3){let n=t[e]*3,r=t[e+1]*3,i=t[e+2]*3,s=a[r]-a[n],c=a[r+1]-a[n+1],l=a[r+2]-a[n+2],u=a[i]-a[n],d=a[i+1]-a[n+1],f=a[i+2]-a[n+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u;for(let e of[n,r,i])o[e]+=p,o[e+1]+=m,o[e+2]+=h}s();for(let e=0;e<TT;e++){let e=o.slice();for(let t=0;t<n.length;t++)for(let a=0;a<3;a++)e[n[t]*3+a]+=o[r[t]*3+a]*i[t];o=e,s()}return o}function aE(e,t,n,r,i=e.normals){nE.has(e)||nE.set(e,rE(e,n,r));let a=nE.get(e),{name:o,count:s,from:c,to:l,pull:u,much:d}=a,f=new Float64Array(s*3),p=i.slice();for(let e=0;e<o.length;e++)if(o[e]>=0)for(let n=0;n<3;n++)f[o[e]*3+n]=t[e*3+n];let m=f.slice(),h=new Float64Array(s*3);for(let e=0;e<52;e++){h.fill(0);for(let e=0;e<c.length;e++){let t=c[e]*3,n=l[e]*3,r=u[e];h[t]+=(f[n]-f[t])*r,h[t+1]+=(f[n+1]-f[t+1])*r,h[t+2]+=(f[n+2]-f[t+2])*r}let t=e%2?bT:yT;for(let e=0;e<s;e++){let n=t*d[e];for(let t=0;t<3;t++)f[e*3+t]+=h[e*3+t]*n}}let g=iE(a,f);for(let e=0;e<o.length;e++){let n=o[e],r=n<0?0:Math.min(1,d[n]*2);if(!r)continue;let i=[0,1,2].map(t=>p[e*3+t]*(1-r)+g[n*3+t]*r),a=Math.hypot(...i)||1;for(let r=0;r<3;r++)t[e*3+r]=f[n*3+r],p[e*3+r]=i[r]/a}let _=new Map;return{normals:p,along:([e,t,n])=>{let r=`${e.toFixed(4)} ${t.toFixed(4)} ${n.toFixed(4)}`,i=[0,0,0];if(_.has(r))return _.get(r);let a=0;for(let r=0;r<s;r++){let o=m[r*3]-e,s=m[r*3+1]-t,c=m[r*3+2]-n,l=Math.exp(-(o*o+s*s+c*c)/(ET*ET));a+=l;for(let e=0;e<3;e++)i[e]+=l*(f[r*3+e]-m[r*3+e])}let o=a>1e-6?i.map(e=>e/a):i;return _.set(r,o),o}}}var oE=[.1,-.03],sE=[-.42,.04],cE=[6,40],lE=[75,125],uE=[.08,.3],dE=1.5,fE=4.5,pE=.03,mE=1e-4,hE=([e,t],n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},gE=new WeakMap;function _E(e,t,n){let{positions:r,pieces:i,rough:a}=e,o=r.length/3,s=Object.fromEntries(t.map(({key:e},t)=>[e,t])),[c,l]=n.jaw,u=c;for(let e=0;e<o;e++)i[e]===p4.body&&a[e]>=0&&a[e]<dE&&Math.abs(r[e*3+1]-l)<pE*2&&Math.abs(r[e*3+2])<pE&&(u=Math.max(u,r[e*3]));let d=(u-c)/(1+oE[0]),f=[c+oE[0]*d,l+oE[1]*d],p=[f[0]+sE[0]*d,f[1]+sE[1]*d,0],m=Math.atan2(f[1]-p[1],f[0]-p[0]),h=e.bones.slice(),g=e.weights.slice();for(let e=0;e<o;e++){if(i[e]!==p4.body||a[e]<0||a[e]>fE)continue;let t=r[e*3]-p[0],n=r[e*3+1]-p[1],o=(m-Math.atan2(n,t))*180/Math.PI,c=o<=0||o>180?0:hE(cE,o)*(1-hE(lE,o))*hE(uE,Math.hypot(t,n)/d);if(!c)continue;let l=new Map;for(let t=e*4;t<e*4+4;t++)g[t]&&l.set(h[t],(l.get(h[t])??0)+g[t]);let u=l.get(s.head)??0,_=l.get(s.jaw)??0,v=Math.max(_,(u+_)*c);if(v<=_||_<mE&&r[e*3]>f[0])continue;l.set(s.jaw,v),l.set(s.head,u+_-v);let y=[...l].filter(([,e])=>e>0).sort((e,t)=>t[1]-e[1]).slice(0,4),b=y.reduce((e,[,t])=>e+t,0);for(let t=0;t<4;t++)h[e*4+t]=y[t]?.[0]??0,g[e*4+t]=(y[t]?.[1]??0)/b}return vE(e,s,h,g,(e,t)=>t<f[1]&&e>p[0]),{surface:{...e,bones:h,weights:g},hinge:p,corner:f,long:d}}function vE({positions:e,pieces:t,index:n},r,i,a,o){let s=new Map,c=e=>{for(;s.get(e)!==e;)e=s.get(e);return e};for(let n=0;n<t.length;n++)t[n]!==p4.body&&i[n*4]===r.head&&a[n*4]>.99&&o(e[n*3],e[n*3+1])&&s.set(n,n);for(let e=0;e<n.length;e+=3)for(let t of[1,2])s.has(n[e])&&s.has(n[e+t])&&s.set(c(n[e+t]),c(n[e]));let l=new Map;for(let t of s.keys()){let n=c(t);e[l.get(n)*3+1]>e[t*3+1]||l.set(n,t)}for(let[n,r]of l){let o=-1,l=1/0;for(let n=0;n<t.length;n++)if(t[n]===p4.body){let t=Math.hypot(...[0,1,2].map(t=>e[n*3+t]-e[r*3+t]));t<l&&(l=t,o=n)}for(let e of s.keys())c(e)===n&&(i.copyWithin(e*4,o*4,o*4+4),a.copyWithin(e*4,o*4,o*4+4))}}var yE=1.5,bE=[.15,.8],xE=.42,SE=.5,CE=.3,wE=.6,TE={long:1,high:[1,1,1],wide:[1,1,1],deep:1,cheeks:[0,0,1],crest:[0,1]},EE=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},eD=([e,t,n],r)=>r<.5?e+(t-e)*EE(r*2):t+(n-t)*EE(r*2-1),tD=new WeakMap,nD=({bones:e,weights:t},n,r)=>{let i=0;for(let a=r*4;a<r*4+4;a++)(e[a]===n.head||e[a]===n.jaw)&&(i+=t[a]);return i};function rD(e,t,n){if(!tD.has(t)){let[r,i]=e.eyeWas?.at??e.sockets.eyeL.at,{positions:a,pieces:o,rough:s}=t,c=r-.1,l=.05;for(let e=0;e<o.length;e++)o[e]!==p4.body||s[e]<0||s[e]>yE||a[e*3+1]<i-.03||nD(t,n,e)<.6||(c=Math.min(c,a[e*3]),l=Math.max(l,a[e*3+1]-i));tD.set(t,{eye:[r,i],back:c,top:l})}return tD.get(t)}function iD(e,{eye:t,back:n,top:r},i=1){let a=s(e);if(!a)return null;let{long:o,high:c,wide:l,deep:u,cheeks:d,crest:f}={...TE,...a.skull},p=t[0]-n,m=a.much*(wE+.4*Math.min(1,i));return function(e,n,i,a,s){s[0]=s[1]=s[2]=0;let h=m*EE((a-bE[0])/(bE[1]-bE[0])),g=(t[0]-e)/p,_=n-t[1];if(h<=0||g<-.42||_<-p*2.5)return!1;let v=g<0?EE(1+g/xE):1,y=Math.min(1,Math.max(0,g)),b=_>0;if(s[0]=g>0?-(o-1)*g*p*EE(g*2):0,s[1]=_*((b?eD(c,y):u)-1)*v,s[2]=i*(eD(l,y)-1)*v,d[0]&&(s[2]+=Math.sign(i)*EE(Math.abs(i)/(p*.25))*d[0]*p*Math.exp(-(((g-d[1])/d[2])**2)-((_/p+SE)/(d[2]*1.4))**2)*v),f[0]&&b){let e=Math.exp(-((i/(p*CE))**2))*EE(_/r)*EE(1-Math.abs(g-f[1])/.9);s[1]+=f[0]*p*e,s[0]-=f[0]*p*.5*e}return s[0]*=h,s[1]*=h,s[2]*=h,!0}}var aD=1.5,oD=.03,sD=.022,cD=[.17,.13],lD=3.5,uD=.12,dD=.045,fD=.6,pD={long:0,top:[1,1],low:[1,1],wide:[1,1],lift:0,bumps:[],hook:0,back:0,chin:0},mD=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},hD=([e,t],n)=>n<.5?1+(e-1)*mD(n*2):e+(t-e)*mD(n*2-1),gD=e=>e*e*1.12/(e+uD),_D=new WeakMap,vD=({positions:e,pieces:t,rough:n})=>{let r=-1/0;for(let i=0;i<t.length;i++)t[i]===p4.body&&n[i]>=0&&n[i]<aD&&Math.abs(e[i*3+2])<oD&&(r=Math.max(r,e[i*3]));return r};function yD(e,t){_D.has(t)||_D.set(t,vD(t));let n=(e.eyeWas?.at??e.sockets.eyeL.at)[0]+sD;return{from:n,long:_D.get(t)-n,lip:e.head[1]-(e.lips?.[4]??.08)*(e.face?.[1]??1)}}function bD(e,t,n=1){let{look:r,species:i}=e,a=Object.hasOwn(k,r?.snout??``)?k[r.snout].form:null,o=a?null:s(r),c=a??o?.muzzle,l=c??(Object.hasOwn(f.kinds,i)?f.form:null),u=Math.min(1,n);if(!l)return null;let{long:d,top:p,low:m,wide:h,lift:g,bumps:_,hook:v,back:y,chin:b}={...pD,...l},x=c?(o?.much??1)*(fD+.4*u):f.kinds[i]*(1+(f.grown-1)*u),{from:S,long:C,lip:w}=t;return function(e,t,n,r,i){if(i[0]=i[1]=i[2]=0,e<=S||t<w-cD[0])return!1;let a=Math.min(1.05,(e-S)/C),s=t-w,c=x*mD((t-w+cD[0])/(cD[0]-cD[1])),l=mD(s/.03),u=d*C*(o&&d<0?gD(a):a*mD(a*1.4)),f=s*(hD(s>0?p:m,a)-1)+g*C*a*a,T=n*(hD(h,a)-1);for(let[e,t,r,i=0]of _){let s=Math.exp(-(((a-e)/r)**2))*(o?mD(a*lD):1);f+=t*C*s*l,T+=n*i*s*l}if(b&&(u-=b*C*mD((a-.5)/.5)*mD((dD-s)/(dD+cD[1]*.5))),v||y){let e=mD((a-.62)/.38),t=Math.exp(-((n/.03)**2));f-=v*C*e*e*t*(1-r)*mD((.05-s)/.05),u-=y*C*e*r}return i[0]=u*c,i[1]=f*c,i[2]=T*c,!0}}var xD=.001;function SD(e,t,n,r,i,a,o){let s=[0,0,0],[c,l,u]=[0,1,2].map(a=>{let o=[0,0,0],c=[t,n,r];return c[a]+=xD,e(t,n,r,i,s),e(...c,i,o),o.map((e,t)=>(e-s[t])/xD+ +(t===a))}),d=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],f=[d(l,u),d(u,c),d(c,l)],p=[0,1,2].map(e=>f.reduce((t,n,r)=>t+n[e]*a[r],0)),m=Math.hypot(...p)||1;for(let e=0;e<3;e++)o[e]=p[e]/m}var CD=[.25,1],wD=[.3,.8],TD=[.8,.97],ED=([e,t],n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},eO=new WeakMap;function tO(e,t,n){let r=Object.fromEntries(t.map(({key:e},t)=>[e,t])),i=e.bones.slice(),a=e.weights.slice(),o=n.neck1[1],s=n.head[1]-o;for(let t=0;t<e.positions.length/3;t++){let n=(e.positions[t*3+1]-o)/s;if(e.pieces[t]!==p4.body||n>=1)continue;let c=new Map;for(let e=t*4;e<t*4+4;e++)a[e]&&c.set(i[e],(c.get(i[e])??0)+a[e]);let l=c.get(r.head)??0,u=(l-ED(CD,n))*(1-ED(TD,l+(c.get(r.jaw)??0)));if(u<=0)continue;let d=ED(wD,n);for(let[e,t]of[[`head`,-u],[`neck1`,u*(1-d)],[`neck2`,u*d]])c.set(r[e],(c.get(r[e])??0)+t);let f=[...c].sort((e,t)=>t[1]-e[1]).slice(0,4),p=f.reduce((e,[,t])=>e+t,0);for(let e=0;e<4;e++)i[t*4+e]=f[e]?.[0]??0,a[t*4+e]=(f[e]?.[1]??0)/p}return{bones:i,weights:a}}var nO=Math.PI*2,rO=9,iO=.42,aO=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],oO=(e,t)=>e.map((e,n)=>e-t[n]);function sO({row:e,below:t,around:n,waves:[r,i,a],grain:o=`cap`,pores:s,warts:c},{dark:l,light:u,under:d,wart:f},{middle:p,up:m},h){let g=[m[1],-m[0],0],_=e.length-1,v=Math.max(...e.map(([e])=>e)),y=h()*nO,b=(t,n)=>{let[o,s]=T9(e.map(e=>e.slice(0,2)),t/_),c=(o/v)**6,l=Math.sin(n*r+y)+.35*Math.sin(n*(r-2)-y),u=o+i*c*l,d=s+a*c*l;return p.map((e,t)=>e-g[t]*u*Math.cos(n)+(t===2?u*Math.sin(n):0)+m[t]*d)},x=e=>e>_-.31,S=(e,t)=>x(e)?m:$(aO(oO(b(e,t+.05),b(e,t-.05)),oO(b(e+.3,t),b(Math.max(0,e-.3),t)))),C=Math.sign(S(t,Math.PI).reduce((e,t,n)=>e+t*g[n],0))||1,w=(e,t)=>x(e)?m:S(e,t).map(e=>e*C),T=e.map((t,n)=>e.slice(1,n+1).reduce((t,[n,r],i)=>t+Math.hypot(n-e[i][0],r-e[i][1]),0)),E=(e,t,r,i)=>{let a={at:[],out:[],tone:[],corners:[],grain:[]},o=n+1;for(let s=e;s<=t;s++)for(let t=0;t<=n;t++){let c=t%n/n*nO;if(a.at.push(...b(s,c)),a.out.push(...w(s,c)),a.tone.push(...i(s),0),a.grain.push([t/n,vw[r]+T[s]]),s>e&&t){let n=(s-1-e)*o+t-1;a.corners.push(n,n+1,n+o,n+1,n+o+1,n+o)}}return nS(a)},D=[E(0,t,s?`cap`:`gills`,()=>d),E(t,_,o,t=>w9(l,u,e[t][2]))];for(let[e,n]of c?.rows??[])for(let r=0;r<n;r++){let i=(r+.7*h())/n*nO+y,a=Math.min(_-.05,t+e*(_-t)+(h()-.5)*.4),o=w(a,i),s=b(a,i),d=c.size*(.55+.8*h()),p=$(aO(o,Math.abs(o[2])>.9?m:[0,0,1])),g=aO(o,p),v={at:[],out:[],tone:[],corners:[]};for(let e=0;e<=rO;e++){let t=e/rO*nO,n=e===rO?0:d*(.9+.2*h()),r=n*Math.cos(t),i=n*Math.sin(t);v.at.push(...s.map((t,n)=>t+p[n]*r+g[n]*i+o[n]*(e===rO?c.high:-.004))),v.out.push(...$(o.map((e,t)=>e+(p[t]*r+g[t]*i)/d*.8))),v.tone.push(...e===rO?f:w9(f,w9(l,u,.6),iO),0),e<rO&&v.corners.push(e,(e+1)%rO,rO)}D.push(nS(v))}return D}function cO({end:e,way:t,wide:n},{lit:r,dark:i},a){let{core:o,knobs:s,knob:c}=cy,l=$([-t[1],t[0],0]),u=n=>e.map((e,r)=>e+t[r]*n),d=e=>e.map((t,n)=>w9(i,r,.2+.7*n/e.length)),f=[uS([-.05,-.012].map(u),n,ey.tail,a),E9(o.map(([e])=>u(e)),o.map(([,e])=>e),{tones:d(o),around:7})];for(let[e,n,r,i]of s)for(let a=0;a<n;a++){let o=(a+r)/n*Math.PI*2,s=$(l.map((e,n)=>e*Math.cos(o)+(n===2?Math.sin(o):0)+t[n]*.1));f.push(E9(c.map(([t])=>u(e).map((e,n)=>e+s[n]*t*i)),c.map(([,e])=>e*i),{tones:d(c),around:5}))}return f}var lO=Math.PI/180,uO=.0035,dO=.045,fO=.007,pO=.012,mO=.014,hO=.3,gO=.45,_O=.55,vO=[.95,.93,.89],yO=1.12,bO={much:.4,dark:.62},xO=[0,.4,.74,1],SO=[0,.55,1],CO=[1/3,2/3],wO=[.5],TO=[0,.4,.75,1],EO=.8,ek=22,tk=-20,nk={from:-.12,ends:[.12,.27],wide:[.05,.088,.058,.02],flat:.62,sinks:[.075,.025,0,0]},rk={round:{shares:[0,.16,.42,.72,.9,1],wide:[.12,.5,.95,.96,.62,.05]},sharp:{shares:[0,.12,.4,.72,.92,1],wide:[.5,.75,1,.8,.35,.02]},leaf:{shares:[0,.1,.24,.38,.5,.58,.66,.8,.92,1],wide:[.1,.42,.8,.97,1,1,.95,.72,.38,.02],edges:[[1,1.04,.94,1.05,.96,1.03,.95,1.06,.95,1],[1,.95,1.05,.95,1.02,.6,1.02,.94,1.08,1]]},lobed:{shares:[0,.08,.2,.29,.41,.5,.62,.7,.81,.88,.95,1],wide:[.1,.28,.82,.46,1,.52,1,.5,.86,.5,.56,.04]},slim:{shares:[0,.16,.42,.72,1],wide:[.25,.8,1,.7,.03]},wavy:{shares:[0,.1,.2,.3,.41,.52,.63,.74,.85,.94,1],wide:[.3,.68,.98,.82,1.02,.85,1,.8,.82,.5,.03]},slant:{shares:[0,.1,.8,1],wide:[.6,1,.98,.1],edges:[[1,1,1,7],[1,1,.9,1]]},disc:{shares:[0,.12,.34,.68,.88,1],wide:[.3,.7,1,1,.72,.18]}},ik=(e,t,n)=>e[t].map((r,i)=>{let a=e[t-1][i],o=(e[t-2]??e[t-1])[i],s=(e[t+1]??e[t])[i],c=(r-o)/2,l=(s-a)/2;return a+n*(c+n*(3*(r-a)-2*c-l+n*(2*(a-r)+c+l)))});function ak(e,t){for(let n=1,r=t;;n++){let[t,i]=[e[n-1],e[n]],a=Math.hypot(i[0]-t[0],i[1]-t[1]),o=r/a;if(o<=1||n===e.length-1)return[t[0]+(i[0]-t[0])*o,t[1]+(i[1]-t[1])*o];r-=a}}var ok=e=>e.flatMap((t,n)=>n?[ik(e,n,.5),t]:[t]);function sk({grows:e,grain:t},n){if(!e)return n;if(n.sorted)return{...n,wing:n.sorted,horns:n.sorted};let r=(e,t)=>w9(e,C.clear.map(e=>e*t),bO.much);return t===`crystal`?{...n,wing:{lit:r(n.wing.lit,1),dark:r(n.wing.dark,bO.dark)}}:n}function ck(e,t,n,r){let a=i[e],o=sk(a,n),{wing:s,hide:c}=o,l=a.warm??(Math.max(...s.lit)<hO?gO:0),u={...o,wing:{lit:w9(s.lit,c.lit,l).map(e=>Math.min(1,e*(a.warm?yO:1))),dark:w9(s.dark,c.dark,a.warm?l*.6:0)}},d={...a,claws:r??a.claws},f=pk(d,t,u,!0);return pk(d,t,u,!1).map((e,t)=>({...e,folded:{at:f[t].at,out:f[t].out}})).flatMap(e=>[e,rS(e)])}var lk=[0,.36,.74,1],uk=[1.25,.96,.6,.06];function dk(e,t,n,[r,i,a],o,s,{claws:c,hide:l}){let u=e;return E9(lk.map((e,a)=>{if(a){let c=(r+o*e)*lO,l=(e-lk[a-1])*i*s;u=u.map((e,r)=>e+(t[r]*Math.cos(c)+n[r]*Math.sin(c))*l)}return u}),uk.map(e=>e*a*s),{flat:.8,tones:[l.dark,w9(l.dark,c.dark,.7),c.dark,c.lit],around:4})}var fk=(e,{wrist:t,way:n,long:r},i)=>(t?w[e].list:[]).map(a=>dk(t,n,[-n[1],n[0],0],a,w[e].bend,r,i)).flatMap(e=>[e,rS(e)]);function pk({arm:e,fans:t=[],blades:n,over:r,short:i,claws:a,grain:o,rest:s},{root:c,way:l,long:u},d,f){let p=u*(f?s.size:1),m=e?.map(([e,t,n],r)=>[...f?s.arm[r]:[e,t],n]),h=[-l[1],l[0],0],g=[],_=([e,t],n=0)=>c.map((r,i)=>r+(l[i]*e+h[i]*t)*p+(i===2?dO*(f?.4:1)*Math.sin(Math.PI*Math.min(1,Math.max(0,e)))+n:0)),v=([e,t],n,r)=>[e+Math.cos(n*lO)*r,t+Math.sin(n*lO)*r],y=(e,t)=>f?s.turn+(e-t)*s.tight:e,b=e=>e*(f?s.long:1),x=e=>(Math.min(...e)+Math.max(...e))/2,S=(t[0]?.rays??n.list.map(([,,e])=>[e])).map(([e])=>e),C=m?.slice(0,3)??[[0,0]],T=C.length>2?C:[...C,v(C.at(-1),y(m?x(S):S[0],x(S)),1)],{from:E,ends:D,wide:O,flat:k,sinks:A}=nk,j=E9([[E,.05],[0,0],...D.map(e=>ak(T,e))].map((e,t)=>_(e,f?0:A[t]*u)),O.map(e=>e*u),{flat:k,across:h,tones:[0,0,.05,.12].map(e=>w9(d.hide.lit,d.hide.dark,e)),around:7,rings:4});if(j.rounds=O.flatMap(()=>Array.from({length:7},(e,t)=>1-Math.abs(t/7*2-1))),g.push(j),m){let e=ok(m),t=!!n?.many,r=t?6:5,i=e.reduce((t,n,r)=>t+(r&&Math.hypot(n[0]-e[r-1][0],n[1]-e[r-1][1])),0),a=E9(e.map(e=>_(e)),e.map(([,,e])=>e*u*(t?EO:1)),{tones:e.map((t,n)=>w9(d.hide.lit,d.hide.dark,.25+.35*n/e.length)),around:r,rings:Math.round(i*ek),...t&&{flat:.6,across:h}});a.rounds=e.flatMap(()=>Array.from({length:r},(e,t)=>1-Math.abs(t/r*2-1))),g.push(a)}if(m?.length>2)for(let e of w[a]?.list??[])g.push(dk(_(m[2],.004),l,h,f?[e[0]+tk,...e.slice(1)]:e,w[a].bend,u,d));t.forEach(({from:e,rays:t,sag:n,bones:r,rim:i},a)=>{let c=f?s.from[a]:e,l=x(t.map(([e])=>e)),{lit:p,dark:m}=d.wing,h=d.horns,S=[],C=[],w=a||t.length>5?wO:CO,T=i<1?[0,i-.01,i+.01,1]:a?SO:xO;t.forEach(([e,o],s)=>{for(let r of s?[...w,1]:[1]){let[u,d]=s?ik(t,s,r):[e,o],g=1-n*Math.sin(Math.PI*r),x=f?fO*Math.cos(Math.PI*(s-1+r)):0;S.push(T.map(e=>_(v(c,y(u,l),b(d)*e*(1-(1-g)*e*e)),x*e-a*pO))),C.push(T.map(e=>e>i?w9(h.dark,h.lit,_O):w9(m,p,Math.min(1,.25+e))))}r&&g.push(E9([0,.5,1].map(t=>_(v(c,y(e,l),b(o)*t),f?fO*Math.cos(Math.PI*s)*t:0)),[1,.75,.2].map(e=>r*u*e),{tones:[.5,.65,.8].map(e=>w9(d.hide.dark,d.hide.lit,e)),around:3}))});let E=tS(S,uO,C);E.grain=[0,1].flatMap(()=>S.flatMap((e,t)=>T.map(e=>[t/(w.length+1),vw[o]+e]))),g.push(E)});let M=({of:e,list:t,many:n,rows:r=1,pale:i=0},a)=>{let o=x(t.map(e=>e[2])),[c,l]=[d[e].lit,d[e].dark].map(e=>w9(e,vO,i)),u=t.length-1,p=u/(n-1)/2,m=[-p,...t.flatMap((e,t)=>t?[t-.5,t]:[t]),u+p],h=[],S=[],C=[],w=[],T=f?s.from:1;for(let e of m){let i=Math.min(u,Math.max(1,Math.ceil(e))),[s,d,p,m]=ik(t,i,e-i+1),g=[s*T,d*T+(1-T)*.06];for(let t of TO)h.push(..._(v(g,y(p,o),b(m)*t),a+(f?.012*e/u:0))),S.push(...w9(l,c,.35+.65*t),0),C.push([e/u*(n-1),vw.plumes+(r-1)*2+t])}let E=TO.length;for(let e=0;e<m.length-1;e++)for(let t=0;t<E-1;t++){let n=e*E+t;w.push(n,n+E,n+1,n+E,n+E+1,n+1)}g.push(nS({at:h,out:h.map((e,t)=>+(t%3==2)),tone:S,corners:w,grain:C,cut:!0}))},N=({of:e,flat:t,list:n,cut:r,pale:i=0,grain:a=o},c)=>{let l=x(n.map(e=>e[2])),{shares:u,wide:m,edges:h}=rk[r],[S,C]=[d[e].lit,d[e].dark].map(e=>w9(e,vO,i));n.forEach(([e,n,i,o,d],x)=>{let w=f&&typeof s.from==`number`?[e*s.from,n*s.from+(1-s.from)*.06]:f?s.arm[2]:[e,n],T=y(i,l),E=[_(w),_(v(w,T,b(o)))],D=c+(f&&s.over?s.over:.003)*x,O=$([E[1][1]-E[0][1],E[0][0]-E[1][0],0]),k=x%2?.12:0,A=u.map(e=>_(v(w,T,b(o)*e),D)),j=E9(A,m.map(e=>e*d*p),{flat:t,across:O,tones:u.map(e=>w9(C,S,Math.max(0,(r===`sharp`?.15:.35)+.65*e-k))),around:4});h&&u.forEach((e,t)=>[0,2].forEach((e,n)=>{for(let r=0;r<3;r++){let i=(t*4+e)*3+r;j.at[i]=A[t][r]+(j.at[i]-A[t][r])*h[(n+x)%2][t]}})),a&&(j.grain=u.flatMap(e=>Array.from({length:4},(t,n)=>[Math.cos(n/4*Math.PI*2),vw[a]+e+(a===`crystal`?1.5*x:0)]))),g.push(j)})};for(let[e,t]of[[n,0],[r,mO],[i,mO*1.7]])e&&(e.many?M:N)(e,t);return g}var mk=Math.PI/180,hk=.006,gk=e=>[...e,...e.map(rS)],_k=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]),vk=(e,t,n,r=ey.horn)=>uS([e[0],e.reduce((t,n)=>_k(n,e[0])<=.06325?n:t)],t,r,n);function yk(e,t,n,r,{lit:i,dark:a},o){let{one:s,shield:c}=x[e],l=x[e].pair&&{...x[e].pair,...iy[e]},u=F[t]??[],d=[],f=({long:e,wide:t,bend:n,turn:r=0,blunt:o,grain:s,tines:c},l,u,d)=>lS({root:l,lean:12+r,bend:n,long:e*Tv*d+Ev,wide:e*t*Tv*d/2+.006,spread:u,seat:Ev,blunt:o,grain:s,tines:c,lit:i,dark:a}),p=(e,t)=>[...e.pieces,vk(e.line,t,o,l?.collar)],m=({long:e,wide:t},n)=>e*t*Tv*n/2+.006;if(l&&!u.includes(`pair`)&&d.push(...gk(p(f(l,n.root,ay[e]??ay.others,1),m(l,1)))),s&&!u.includes(`one`)&&d.push(...p(f(s,r(n.root[0]+oy.ahead),[0,0],oy.size),m(s,oy.size))),c&&!u.includes(`shield`)){let{ribs:e,to:t,root:r,long:i,sides:a,behind:s,lean:c,thick:l,bay:u,pale:f}=sy,p=[n.root[0]-s,n.root[1]-.09,0],m=w9(o.lit,...f),h=[],g=[],_=[];for(let n=0;n<e;n++)for(let[s,l,d]of n<e-1?u:[u[0]]){let u=(n+s)/(e-1)*2-1,f=u*t*mk,v=$([-c,Math.cos(f),Math.sin(f)]),y=w9(o.dark,m,d);h.push(p.map((e,t)=>e+(t?v[t]*r:0))),g.push(h.at(-1).map((e,t)=>e+v[t]*i*l*(1-a*Math.abs(u)))),_.push([w9(y,o.dark,.35),y])}d.push(eS(h,g,l,_))}return d}var bk=(e,t,{lit:n,dark:r})=>e.flatMap(([e,i,a,o,s,c])=>lS({root:[e-a*Ev*.6,i-o*Ev*.6,0],lean:Math.atan2(-a,o)/mk,bend:dy.bend,long:c+Ev*.6,wide:s,spread:[0,0],steps:4,seat:Ev*.6,grain:dy.grain[t]??`ringed`,lit:n,dark:r}).pieces.map(t=>({...t,skin:[e,i,0]})));function xk({at:e,out:t}){let{long:n}=hy,r=n*.5;return lS({...hy,root:[e[0]-t[0]*r,e[1]-t[1]*r,0],lean:Math.atan2(-t[0],t[1])/mk,long:n+r,spread:[0,0],seat:r,steps:4}).pieces}function Sk(e,t,{lit:n,dark:r}){let{from:i,to:a,turn:o,long:s,out:c}=ly,l=(e.length-1)*2,u=[],d=[],f=[];for(let p=0;p<=l;p++){let m=p/l,h=w9(i,a,m),g=(o[0]+(o[1]-o[0])*m)*mk,_=[t[0]-h[0],t[1]-h[1],t[2]+h[2]],v=$([-Math.cos(g),-Math.sin(g),c]);u.push(_),d.push(_.map((t,n)=>t+v[n]*s*T9(e,m)*(p%2?.8:1))),f.push(p%2?[n,n]:[r,r])}return gk([eS(u,d,hk,f)])}var Ck=e=>e.reduce((e,t)=>{let n=e.find(([e])=>_k(e,t)<.12);return n?n.push(t):e.push([t]),e},[]);function wk(e,t,{lit:n,dark:r},i){return Ck(e===`hooves`?t.filter(([,e,,t])=>e<.1&&t>0):t).flatMap(t=>{let a=[...t].sort((e,t)=>e[2]-t[2]),o=a[0].slice(0,3).map((e,t)=>a.reduce((e,n)=>e+n[t],0)/a.length),{long:s,wide:c,back:l}=yy.hooves;return gk(e===`webbed`?[eS(a.map(e=>e.slice(0,3).map((t,n)=>t*.5+o[n]*.5-e[n+3]*yy.webbed.back)),a.map((e,t)=>e.slice(0,3).map((n,r)=>n+e[r+3]*e[6]*yy.webbed.reach*(t%2?.92:1))),hk*.8,a.map((e,t)=>t%2?[n,n]:[r,n]))]:[-1,1].map(e=>E9([-.3,.35,1].map(t=>[o[0]+(t-l)*s,o[1]-Math.max(0,t)*.012,o[2]+e*c*.78]),[.75,1,.4].map(e=>e*c),{flat:.8,tones:[r,i.dark,i.dark]}))).map(e=>({piece:e,root:o,foot:!0}))})}function Tk({species:e,look:n,seed:a},s,c){let l=[],u={horns:!1,claws:!1,tail:!1,back:!1,ear:!1,wing:!1,necklace:!0,cap:!1},d=t({species:e,look:n});if(d){u.cap=!0;for(let e of sO(d,c.cap,o,r((a^oe(`mushroom`))>>>0)))l.push({piece:e,bone:`head`,root:o.middle})}if(n?.horns&&x[n.horns]){u.horns=!0;for(let t of yk(n.horns,e,s.seat,s.brow,c.horns,c.hide))l.push({piece:t,bone:`head`,grows:!0})}else if(s.seat.line)for(let e of gk([uS([s.seat.line[0],w9(s.seat.line[0],s.seat.line[1],Math.min(1,Ev*1.15/_k(...s.seat.line)))],s.seat.wide*.94,ey.horn,c.hide)]))l.push({piece:e,bone:`head`,grows:!0});if(s.crown&&!u.horns)for(let t of bk(s.crown,e,c.horns))l.push({piece:t,bone:`head`,grows:!0});if(n?.eggTooth){let e=s.snout(hy.faces);for(let t of xk(e))l.push({piece:t,bone:`head`,root:e.at})}if(u.tail=!!n?.tail,n?.tail===`club`)for(let e of cO(s.tail,c[T.club.of],c.hide))l.push({piece:e,bone:`tail6`});if(u.back=!!n?.back,u.ear=!!n?.fins,n&&Object.hasOwn(i,n.wingType??``)){u.wing=!0;for(let e of ck(n.wingType,s.wing,c,n.wingClaws))l.push({piece:e,wing:i[n.wingType].bends?`bends`:`stiff`})}else if(n&&Object.hasOwn(w,n.wingClaws??``))for(let e of fk(n.wingClaws,s.wing,c))l.push({piece:e,wing:`painted`});if(n?.fins)for(let e of Sk(ee[n.fins].rays,s.eye,c.wing))l.push({piece:e,bone:`head`});return n?.claws&&n.claws!==`long`&&Object.hasOwn(ie,n.claws)&&(u.claws=n.claws===`hooves`,l.push(...wk(n.claws,s.claws,c.wing,c.claws))),{pieces:l,hides:u}}var Ek=1/775,eA=.925,tA=.4,nA=.2,rA=.13,iA=[.72,1],aA={hip:.35,tail1:0,chest:1,neck1:.8,neck2:.25},oA=[-.13,.06],sA=[[.04,-.02,.06],[0,.03,0]],cA=.45,lA=[.78,1.33],uA=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},dA=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],fA=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]),pA=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],mA=e=>{let t=Math.hypot(...e)||1;return e.map(e=>e/t)},hA=(e,t)=>{let{long:n=1,wide:r=1}=P[e?.wingShape]??{},i=(I[e?.wings]??1)*t;return{long:n*i,wide:r*i}},gA=([e,t],n=1)=>e+(t-e)*Math.min(1,Math.max(0,n));function _A(e,{species:t,look:n},r,i){let{stand:a}=_e[t],o=e.grow.anchor??e.sockets.eyeL.at,s=o[1]/(eA-a.eye[1]),c={eye:o[2],horn:e.grow.horns[0]?.line[0][2]??0},l=(e,{off:t=[0,0],reach:n,grow:r=0,move:i=[0,0]})=>{let[l,u]=[a[e][0]+t[0]-a.eye[0],a[e][1]+t[1]-a.eye[1]];return[o[0]+l*s,o[1]-u*s,c[e]??0,n*s,r,i[0]*s,-i[1]*s]};return[...[j,{at:`snout`,reach:.15,move:[gA(py.snout,i),0]},...r.spots,...R[n?.shape]??[]].map(e=>l(e.at,e)),...e.eyeWas?.spots??[]].filter(([e])=>Number.isFinite(e))}function vA(e,{short:t,neck:n,tail:r=0,arms:i=0}){let a=Object.fromEntries(e.map(e=>[e.key,e.at])),o=-t*Ek,s=n*Ek,c=pA(a.head,a.neck1,-1),l=Math.hypot(...c),u=a.fore3L[1]>d4,d=e=>[0,o*e,0],f=e=>pA(a[e],a[`fore1${e[5]}`],-1).map((e,t)=>e*(fy.arms-i)+d(1)[t]),p=e=>c.map((t,n)=>t/l*s*e+(n===1?o:0));return Object.fromEntries(e.map(({key:e})=>{let t=e.startsWith(`hind`)||e.startsWith(`fore`)&&!u,n=Number(e[4]);return t?[e,d(n>2?0:n===1?1:a[e][1]/a[e.replace(`2`,`1`)][1])]:e.startsWith(`fore`)?[e,f(e)]:e.startsWith(`tail`)?[e,pA(d(1),pA(a.tail1,a[e],-1),r)]:[e,e===`neck2`?p(.5):e===`head`||e===`jaw`?p(1):d(1)]}))}function yA(e,t,n,{growth:r,fed:i,colours:a,fins:o=1/0,eyeSize:s=e.eye?.size??1}){var l;let{look:u}=n,d=b9(u,E(n,{growth:r,fed:i}),r),f=h4(e.bones),p=Object.fromEntries(f.map(({key:e},t)=>[e,t])),m=Object.fromEntries(f.map(e=>[e.key,e.at])),{surface:h,hinge:g}=function(e,t,n,r){return r?(gE.has(e)||gE.set(e,_E(e,t,n)),gE.get(e)):{surface:e,hinge:null}}(function(e,t,n){return eO.has(e)||eO.set(e,{...e,...tO(e,t,n)}),eO.get(e)}(t,f,m),f,m,e.cut),_=u3({...e.sockets.eyeL,size:s,form:H(n)}),v=_A(e,n,d,r),y=vA(f,{...d,neck:d.neck+(c(u)?.long??0)}),b=f.map(({key:e})=>y[e]),x=h.positions.length/3,S=hA(u,d.wings),C=pA(m.wing2L,m.wing1L,-1),w=Math.hypot(...C),T=C.map(e=>e/w),D=e.grow.claws,O=u?.claws===`long`&&Object.hasOwn(ie,`long`)?yy.long:null,k=e.grow.horns.map(({line:e})=>e),A=(_y[n.species]??1)*gA(py.horns,r)*d.horns,j=f.map(({key:e,at:t})=>{let n=f.find(({key:t,up:n})=>n===e&&t.slice(0,4)===(e===`hip`?`ches`:e===`chest`?`neck`:e.slice(0,4)))?.at;return n&&fy.round[e.replace(/[LR]$/,``)]?{here:t,share:fy.round[e.replace(/[LR]$/,``)],way:mA(pA(n,t,-1))}:null}),M=f.map(({key:e})=>e===`hip`||e===`chest`?1:e===`tail1`?.6:e.startsWith(`hind1`)?.4:0),N=[m.hip,m.chest,m.neck1],P=[0,0,0],F=bD(n,yD(e,h),r),I=iD(u,rD(e,h,p),r),ee=[0,0,0],te=[0,0,0],ne=(F||I)&&((e,t,n,r,i,a=1)=>{let o=!!F?.(e,t,n,r,i);if(o||(i[0]=i[1]=i[2]=0),!I?.(e,t,n,a,te))return o;for(let e=0;e<3;e++)i[e]+=te[e];return!0});function L(e,t,n,r=0,i=1){let a=Math.abs(n),o=(n<0?-1:1)*Math.min(1,a/.02),s=e,c=t,l=n;for(let n=0;n<v.length;n++){let r=v[n],i=e-r[0],u=t-r[1],d=a-r[2],f=(i*i+u*u+d*d)/(r[3]*r[3]);if(f>14)continue;let p=Math.exp(-f),m=r[4];s+=(i*m+r[5])*p,c+=(u*m+r[6])*p,l+=d*m*p*o}ne?.(e,t,n,r,ee,i)&&(s+=ee[0],c+=ee[1],l+=ee[2]),P[0]=s,P[1]=c,P[2]=l}let R=([e,t,n])=>(L(e,t,n),[...P]);function ae(e){let[t,n]=P[1]<N[1][1]?me:he,r=n[0]-t[0],i=n[1]-t[1],a=Math.max(0,Math.min(1,((P[0]-t[0])*r+(P[1]-t[1])*i)/(r*r+i*i)));P[0]+=(P[0]-t[0]-r*a)*e,P[1]+=(P[1]-t[1]-i*a)*e,P[2]+=P[2]*e}function oe(e,t,n){let r=n<0?-1:1,i=[e,t,n*r],a=1/0,o=null,s=0;for(let e of k)for(let t=0;t<e.length-1;t++){let n=pA(e[t+1],e[t],-1),r=pA(i,e[t],-1),c=Math.min(1,Math.max(0,(r[0]*n[0]+r[1]*n[1]+r[2]*n[2])/(n[0]**2+n[1]**2+n[2]**2))),l=fA(r,n.map(e=>e*c));l<a&&(a=l,o=e,s=(t+c)/(e.length-1))}let c=Math.min(1,A),l=o[0],u=pA(l,pA(i,l,-1),c),d=pA(o.at(-1),o.at(-2),-1),f=Math.max(0,A-1)*fA(o.at(-1),l)*s*s/Math.hypot(...d);L(l[0],l[1],l[2]*r);let p=[P[0]-l[0],P[1]-l[1],P[2]*r-l[2]];for(let e=0;e<3;e++)P[e]=u[e]+d[e]*f+p[e];P[2]*=r}function se(e,t,n){let r=n<0?m.wing1R:m.wing1L,i=e-r[0],a=t-r[1],o=n-r[2],s=i*T[0]+a*T[1]+o*T[2],c=s*S.long-s*S.wide;P[0]=r[0]+T[0]*c+i*S.wide,P[1]=r[1]+T[1]*c+a*S.wide,P[2]=r[2]+T[2]*c+o*S.wide}function ce(e,t,n){let r=n<0?-1:1,i=[e,t,n*r],a=D.reduce((e,t)=>fA(t,i)<fA(e,i)?t:e),o=[0,1,2].reduce((e,t)=>e+(i[t]-a[t])*a[t+3],0),[s,c,l]=[0,1,2].map(e=>a[e]+a[e+3]*o*O.long+(i[e]-a[e]-a[e+3]*o)*O.wide);L(s,c,l*r)}let le=e=>{let t=0;for(let n=e*4;n<e*4+4;n++)_e[n]===p.jaw&&(t+=ve[n]);return t},ue=f.map(({key:e})=>aA[e]??0),de=1-B(n),fe=mA(pA(m.neck2,m.hip,-1)),pe=[],me=[N[0],N[1]],he=[N[1],N[2]],{pieces:ge,bones:_e,weights:ve,positions:z}=h,ye=new Float32Array(z);for(let e=0;e<x;e++){let t=z[e*3],n=z[e*3+1],r=z[e*3+2],i=ge[e];i===p4.wing?se(t,n,r):i===p4.horns&&k.length?oe(t,n,r):O&&i===p4.claws?ce(t,n,r):L(t,n,r,ne?le(e):0,I?nD(h,p,e):1);let a=0,o=0,s=0,c=0,l=0,u=P[0],f=P[1],g=P[2];for(let t=e*4;t<e*4+4;t++){let e=ve[t];if(!e)continue;let n=_e[t],r=b[n];if(a+=M[n]*e,o+=ue[n]*e,j[n]&&i!==p4.wing){let{here:t,way:r,share:i}=j[n],a=u-t[0],o=f-t[1],d=g-t[2],p=a*r[0]+o*r[1]+d*r[2],m=i*e;s+=(a-r[0]*p)*m,c+=(o-r[1]*p)*m,l+=(d-r[2]*p)*m}s+=r[0]*e,c+=r[1]*e,l+=r[2]*e}if(a>0&&i!==p4.wing&&ae(d.belly*tA*a),o>0&&de>0&&i!==p4.wing){let r=Math.min(1,Math.max(0,((t-m.hip[0])*fe[1]-(n-m.hip[1])*fe[0]-oA[0])/(oA[1]-oA[0]))),i=de*o,a=1-i*r*r*(3-2*r);pe.push(e,a,P[2]*i*6*r*(1-r)/(oA[1]-oA[0])),P[2]*=a}ye[e*3]=P[0]+s,ye[e*3+1]=P[1]+c,ye[e*3+2]=P[2]+l}let be=pA(pA(R(_.seat),b[p.head]),_.seat,-1),xe={..._,at:pA(_.at,be),seat:pA(_.seat,be),middle:pA(_.middle,be)};v3(ye,h,xe);let V=h.normals.slice();if(ne){for(let e=0;e<x;e++)if(ge[e]===p4.body){let t=I?nD(h,p,e):1,n=z[e*3],r=z[e*3+1],i=z[e*3+2];if(ne(n,r,i,0,ee,t)){let a=V.subarray(e*3,e*3+3);SD((...e)=>ne(...e,t),n,r,i,le(e),[...a],a)}}}let{normals:Se,along:U}=aE(h,ye,p,{at:e.eyeWas?.at??_.seat,half:_.half},V);for(let e=0;e<x;e++)if(ge[e]===p4.horns&&k.length){let t=[z[e*3],z[e*3+1],Math.abs(z[e*3+2])],[n,r,i]=k.reduce((e,n)=>fA(n[0],t)<fA(e,t)?n[0]:e,k[0][0]);U(pA(R([n,r,z[e*3+2]<0?-i:i]),b[p.head])).forEach((t,n)=>{ye[e*3+n]+=t})}let Ce=C3({...h,positions:ye},xe),we=h3(xe,Ce),Te=([e,t,n],r)=>[e-be[0],t-be[1],n-(r?be[2]:-be[2])],Ee=e=>{let t=0,n=1/0;for(let r=0;r<x/2;r++){if(ge[r]!==p4.body)continue;let i=z[r*3]-e[0],a=z[r*3+1]-e[1],o=z[r*3+2]-Math.abs(e[2]),s=i*i+a*a+o*o;s<n&&(n=s,t=r)}return t},et=e=>{let t=null;for(let n=0;n<x/2;n++){let r=z[n*3],i=z[n*3+1];ge[n]===p4.body&&Math.abs(z[n*3+2])<.03&&i>m.head[1]&&(!t||Math.abs(r-e)-i*.2<Math.abs(t[0]-e)-t[1]*.2)&&(t=[r,i,0])}return pA(t??m.head,[0,-.02,0])},tt=([e,t])=>{let n=0,r=-1/0;for(let i=0;i<x/2;i++){if(ge[i]!==p4.body||h.rough[i]>1.5||Math.abs(z[i*3+2])>.02||_e[i*4]!==p.head||z[i*3]<_.seat[0])continue;let a=h.normals[i*3]*e+h.normals[i*3+1]*t+z[i*3];a>r&&(r=a,n=i*3)}return{at:[z[n],z[n+1],0],out:mA([h.normals[n],h.normals[n+1],0])}},nt=([e,t])=>{for(let n=0;n<h.index.length;n+=3){let r=h.index.slice(n,n+3);if(!r.every(e=>ge[e]===p4.wing&&z[e*3+2]>0))continue;let[[i,a],[o,s],[c,l]]=Array.from(r,e=>z.subarray(e*3,e*3+2)),u=(s-l)*(i-c)+(c-o)*(a-l),d=((s-l)*(e-c)+(c-o)*(t-l))/u,f=((l-a)*(e-c)+(i-c)*(t-l))/u,m=[d,f,1-d-f];if(!m.every(e=>e>-1e-4))continue;let g=e=>m.reduce((t,n,i)=>t+n*e(r[i]),0);return{depth:g(e=>z[e*3+2]),bends:g(e=>[0,1,2,3].reduce((t,n)=>t+(_e[e*4+n]===p.wing2L?ve[e*4+n]:0),0))}}return null},rt=(e,t)=>{let n=Ee(e)*3,r=h.normals.subarray(n,n+3);return pA(e,r,-[0,1,2].reduce((t,i)=>t+(e[i]-h.positions[n+i])*r[i],0)-t)},[it]=e.grow.horns,at=rt(it?.line[0]??pA(e.sockets.eyeL.at,[-.14,.12,0]),Ev*.8),ot=e.sockets.tailTip.at,st=pA(ot,m.tail6,-1),ct=Math.hypot(...st),lt=u?.wingClaws&&!u.wingType&&Object.hasOwn(re,n.species)?re[n.species]:null,ut=lt&&nt(lt),dt=ut?.bends,ft=ut&&[...lt,ut.depth],{pieces:pt,hides:mt}=Tk(n,{seat:{root:at,line:it&&[at,it.line[1]],wide:it?.wide[0]},brow:et,snout:tt,crown:e.grow.crown,tail:{end:ot,way:st.map(e=>e/ct),wide:.026},eye:e.sockets.eyeL.at,claws:D,wing:{root:m.wing1L,wrist:ft,way:T,long:w/cA}},a),ht=aC(n),gt=e=>{let t=e*4;for(let n=t+1;n<e*4+4;n++)ve[n]>ve[t]&&(t=n);return f[_e[t]].key.replace(/[LR]$/,``)},_t=Ee(ot),vt=oC(n,(l=h,_T.has(l)||_T.set(l,vT(l)),_T.get(l)),{at:m,back:e.grow.back,brow:et,brows:e.brow,eye:e.sockets.eyeL.at,tail:{end:ot,way:st.map(e=>e/ct),seat:_t,uv:[...h.uvs.subarray(_t*2,_t*2+2)]},holds:gt},a,gA(iA,r)*(1+gy.sprouts*y9(r)),y9(r)),yt=x+[...pt,...vt].reduce((e,{piece:t})=>e+t.at.length/3,we.at.length+Ce.at.length),bt=(e,t)=>{let n=new e.constructor(yt*t);return n.set(e),n},W={positions:bt(ye,3),normals:bt(Se,3),made:bt(z,3),uvs:bt(h.uvs,2),weights:bt(h.weights,4),rough:bt(h.rough,1),held:bt(h.bones,4),tones:new Float32Array(yt*4)},xt=[];for(let e=0;e<pe.length;e+=3){let[t,n,r]=[pe[e]*3,pe[e+1],pe[e+2]],[i,a,o]=W.normals.subarray(t,t+3),s=o/n,c=[i+fe[1]*r*s,a-fe[0]*r*s,s];W.normals.set(mA(c),t)}let St=pt.filter(({piece:e})=>e.rounds).map(({piece:e})=>e.at.slice(0,3));for(let e=0;e<x;e++)for(let t of St){let n=z[e*3]-t[0],r=z[e*3+1]-t[1],i=z[e*3+2]-t[2],a=n*n+r*r+i*i;a<rA*rA&&(W.tones[e*4]=Math.max(W.tones[e*4],1-Math.sqrt(a)/rA))}for(let e=0;e<x;e++)ge[e]===p4.wing&&(W.tones[e*4+1]=1-Math.min(1,Math.max(0,dA(pA([z[e*3],z[e*3+1],Math.abs(z[e*3+2])],m.wing1L,-1),T))/sC));let Ct=sA.map(e=>Ee(pA(m.wing1L,e))),wt=x,Tt={from:1/0,at:[],out:[]},Et=at,en=Math.min(mt.horns?1.3:1,u?.horns===`buds`?1:mt.horns?gA(py.horns,r)*d.horns:A);for(let{piece:e,bone:t,root:n,foot:r,grows:i,wing:a}of pt){let o=e.at.length/3;for(let s=0;s<o;s++){let o=e.at.slice(s*3,s*3+3),c=wt+s,l=i&&bA(e,s,Et),u=i?pA(l,pA(o,l,-1),en):o,d=[p[t??`hip`],0,0,0],f=[1,0,0,0];if(a){let e=u[2]<0?`R`:`L`,t=m[`wing1${e}`],n=a===`stiff`?0:a===`painted`?dt:uA((dA(pA(u,t,-1),T)/w-lA[0])/(lA[1]-lA[0]));d=[p[`wing1${e}`],p[`wing2${e}`],0,0],f=[1-n,n,0,0]}else r&&(d=[p[`${n[1]>.1?`fore`:`hind`}4${u[2]<0?`R`:`L`}`],0,0,0]);a&&se(...u);let h=a?null:t===`head`?n??xA(e,s):t?ot:n,g=a?pA(P,u,-1):pA(R(h),h,-1),_=t===`head`&&!a?U(pA(R(h),b[p.head])).slice():[0,0,0];d.forEach((e,t)=>b[e].forEach((e,n)=>{_[n]+=e*f[t]})),W.positions.set(pA(pA(u,g),_),c*3),W.normals.set(e.out.slice(s*3,s*3+3),c*3),W.made.set([9,9,9],c*3),W.tones.set([...e.tone.slice(s*4,s*4+3),1+e.tone[s*4+3]],c*4),e.folded&&(se(...e.folded.at.slice(s*3,s*3+3)),Tt.from=Math.min(Tt.from,c),Tt.at.push(...pA(P,_)),Tt.out.push(...e.folded.out.slice(s*3,s*3+3))),e.grain&&W.uvs.set(e.grain[s],c*2),e.cut&&(W.rough[c]=-3),e.rounds&&W.uvs.set([e.rounds[s],2],c*2),W.held.set(d,c*4),W.weights.set(f,c*4)}for(let t of e.corners)xt.push(wt+t);wt+=o}for(let{piece:e,seat:t,right:n}of vt){let r=e.at.length/3;for(let i=0;i<r;i++){let r=wt+i,a=(t[i]??t)+(n?x/2:0);for(let t=0;t<3;t++)W.positions[r*3+t]=e.at[i*3+t]+ye[a*3+t]-z[a*3+t];W.normals.set(e.out.slice(i*3,i*3+3),r*3),W.made.set(e.places[i],r*3),W.tones.set([...e.tone.slice(i*4,i*4+3),1+e.tone[i*4+3]],r*4),W.uvs.set(e.grain[i],r*2),W.held.set(h.bones.subarray(a*4,a*4+4),r*4),W.weights.set(ve.subarray(a*4,a*4+4),r*4),W.rough[r]=-3}for(let t of e.corners)xt.push(wt+t);wt+=r}we.at.forEach((e,t)=>{let n=wt+t;W.positions.set(e,n*3),W.normals.set(we.out[t],n*3),W.made.set(Te(e,t<we.at.length/2),n*3),W.held[n*4]=p.head,W.weights[n*4]=1,W.rough[n]=5});let tn=wt+we.at.length;Ce.at.forEach((e,t)=>{let n=tn+t,r=new Map,i=[0,0];for(let[e,a]of Ce.from[t]){for(let n=e*4;n<e*4+4;n++)if(ve[n]){let e=Ce.lid[t]&&_e[n]===p.jaw?p.head:_e[n];r.set(e,(r.get(e)??0)+ve[n]*a)}for(let t=0;t<2;t++)i[t]+=W.tones[e*4+t]*a;W.rough[n]+=h.rough[e]*a}let a=[...r].sort(([e,t],[n,r])=>r-t||e-n).slice(0,4),o=a.reduce((e,[,t])=>e+t,0);a.forEach(([e,t],r)=>{W.held[n*4+r]=e,W.weights[n*4+r]=t/o}),W.positions.set(e,n*3),W.normals.set(Ce.out[t],n*3),W.made.set(Ce.lid[t]?Te(e,t<Ce.at.length/2):z.slice(Ce.from[t][0][0]*3,Ce.from[t][0][0]*3+3),n*3),W.uvs.set(Ce.uvs.slice(t*2,t*2+2),n*2),W.tones.set([...i,Ce.lid[t]],n*4)});let nn=[0,-SA(W,h,p),0];for(let e of[W.positions,Tt.at])for(let t=1;t<e.length;t+=3)e[t]+=nn[1];for(let e=0;e<x;e++)ge[e]===p4.body&&W.positions[e*3+1]<0&&(W.positions[e*3+1]*=nA);return{...W,hide:Ct.flatMap(e=>[...h.uvs.subarray(e*2,e*2+2)]),hideFrom:Ct[0],folds:Tt.at.length?Tt:null,sewn:{from:tn,of:Ce.from},lids:Ce.tones,body:d,bones:f.map(e=>({...e,at:pA(pA(e.key===`jaw`&&g?g:e.at,y[e.key]),nn)})),index:Uint16Array.from([...we.corners.map(e=>wt+e),...Ce.corners.map(e=>tn+e),...CA(e,h,mt,ht,o,Ce.gone),...xt])}}var bA=(e,t,[n,r,i])=>e.skin??(Math.abs(e.at[2])<.02?xA(e,t):[n,r,e.at[t*3+2]<0?-i:i]),xA=(e,t)=>[e.at[0],e.at[1],Math.abs(e.at[2])].map((n,r)=>r===2&&e.at[t*3+2]<0?-n:n);function SA({positions:e},{pieces:t,bones:n,weights:r},i){let a=1/0;for(let o=0;o<t.length;o++)t[o]===p4.body&&r[o*4]>.5&&(n[o*4]===i.hind4L||n[o*4]===i.hind4R)&&(a=Math.min(a,e[o*3+1]));return Number.isFinite(a)?a:0}function CA(e,{index:t,ends:n,pieces:r,positions:i},a,o,s,c){let l=[];for(let e=0;e<n[0];e+=3){let n=r[t[e]];c.has(e)||a.wing&&n===p4.wing||a.horns&&n===p4.horns||a.claws&&n===p4.claws&&i[t[e]*3+1]<.1||l.push(t[e],t[e+1],t[e+2])}for(let r=1;r<n.length&&r<=s;r++)if(!a[e.grow.fins[r-1]]&&!o.has(e.grow.fins[r-1]))for(let e=n[r-1];e<n[r];e++)l.push(t[e]);return l}var wA={slant:.4,fierce:.15,lid:.45,point:.3,low:.4,size:1.07},TA=-.13,EA=1.2,ej=.9,tj=.85,nj=.15,rj=.4,ij=1.16,aj=.62;function oj({species:e,look:t}){let n=pe({species:e,look:t})?.table??null,r=e=>{let t=[...e.map(e=>e*255),255];return n&&me(t,n),t.slice(0,3).map(e=>e/255)},i=t=>r(fe(t===`horns`&&uy[e]||se[e][t])),a=e=>({lit:i(e).map(e=>Math.min(1,e*ij)),dark:i(e).map(e=>e*aj)}),o={lit:i(`body`).map(e=>e*ej),dark:i(`shade`).map(e=>e*tj)},s=i(`body`),c=n?i(`shade`).map((e,t)=>e/Math.max(.05,s[t])):null;return{table:n,horns:a(`horns`),wing:a(`wing`),claws:a(`horns`),hide:o,shade:c,rainbow:t?.element===`rainbow`?nj:0,cap:cj({species:e,look:t},r),sorted:sj(t)}}function sj(e){if(!h.includes(e?.sort))return null;let{tints:t}=l[e.sort],n=C[Object.hasOwn(C,e.sortTint??``)?e.sortTint:t[0]];return{lit:n.map(e=>Math.min(1,e*ij)),dark:n.map(e=>e*aj)}}function cj(e,n){let r=t(e),i=e.look?.capTint,a=e.look?.element||e.look?.style?0:rj;if(!r)return null;let{dark:o,light:s,under:c,wart:l=s,whole:u}=r,d=Object.hasOwn(b,i??``),[f,p]=d?b[i]:[o,s];return Object.fromEntries(Object.entries({dark:f,light:p,under:d&&u?p:c,wart:l}).map(([e,t])=>{let r=uj(t);return[e,n(r).map((e,t)=>e+(r[t]-e)*a)]}))}async function lj(e){await lx(()=>de(e)),await lx(()=>{pe(e)})}var uj=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255),dj=e=>{let{patches:t}=v[e?.look?.element]??{};return t?[...uj(t),.72]:[0,0,0,0]};function fj({species:e,look:t},n){if(!he(t))return null;let{colour:r,bright:i}=ue(e,pe({species:e,look:t})),{form:a,side:o}=ce(t,r,i),s=_e[e],c=n.grow.anchor??n.sockets.eyeL.at,l=c[1]/(.925-s.stand.eye[1]),{haunch:u,eye:d}=s.stand;return{form:a,...o,colour:r,bright:i,at:[c[0]+(u[0]-d[0])*l,c[1]-(u[1]-d[1])*l],unit:le(s)*l}}var pj=e=>{let t=.3*e[0]+.59*e[1]+.11*e[2];return e.map(e=>Math.min(1,Math.max(0,t+(e-t)*EA)))},mj=(e,t)=>{let n=L[e]??null;return t>=.45||!n?n:n.kind===L.short.kind?L.short:null},hj=e=>vy[p(e)]??vy.calm,gj={size:1,slant:0,fierce:0,lid:0,lash:1,thin:1,brow:0,blush:0,low:0,point:0,high:0,heavy:0,wide:1,lashes:null,iris:[.86,.6,.33]},_j=(e,[t,n]=[1.2,.35])=>e>t?t+(e-t)*n:e,vj=(e,{species:t,look:n},r)=>bj({...gj,lashes:a[t],...e.eye},n,r),yj=.16;function bj(e,t,n=1){let r={...e,...Object.fromEntries(Object.entries(wA).map(([t,n])=>[t,(e[t]??0)*n])),high:(e.high??0)+TA,...e.iris&&{iris:pj(e.iris)}},i=e=>gA(py[e],n)+(gy[e]??0)*y9(n),a=Object.hasOwn(g,t?.eyes??``)?by[t.eyes]:{},o=M[t?.iris],s=Object.hasOwn(d,t?.iris??``)?d[t.iris]:null,c={...r,...Object.fromEntries(Object.entries(a).map(([e,t])=>[e,(r[e]??0)+t])),lashes:mj(t?.lashes??r.lashes,n),...o&&{iris:uj(o.low)},...s&&{iris:uj(s)}};return{...c,size:_j(c.size*(1+i(`eye`))),lid:Math.max(yj,c.lid+i(`lid`)),wide:i(`brow`),...Object.fromEntries([`browLong`,`hollows`,`skin`].map(e=>[e,i(e)])),grey:gy.grey*y9(n)}}var xj=.06;function Sj({look:e},t,n,{horns:r}){if(!D(e))return{beakTone:{value:[0,0,0,0]},beakAt:{value:[9,10,0,1]}};let{from:i,long:a,lip:o}=yD(t,n),s=[.84,.76,.6];return{beakTone:{value:[...r.lit.map((e,t)=>e*.45+s[t]*.55),1]},beakAt:{value:[i+k[e.snout].form.beak*a,i+a,o,xj]}}}var Cj=.6,wj=({species:e,look:t},n=1)=>{let{every:r,first:i=0,long:a=0,low:o=0}=Tj(t,e).out??{every:0},s=1-Cj*m(n);return[r,i,a*s,o*s]},Tj=(e,t)=>D(e)?Ce.none:Ce[e?.teeth]??Ce[ye[t]]??Ce.hunter;function Ej({species:e,look:t}={}){let{wide:n,front:r,back:i,blunt:a,gap:o=0,uneven:s=0,big:c={at:-1,long:0,blunt:1},low:l,shift:u=0}=Tj(t,e);return[[n,r,i,a],[o,s,c.at,c.long],[c.blunt,l,u,0]]}var eM=e=>({lashKind:{value:e?.kind??0},lashes:{value:e?[e.many,...e.long,e.lean]:[1,0,0,0]},lashFrom:{value:e?.from??0}});function tM(e,t,{growth:n,fed:r,colours:i,fine:a=!1}){let{surface:o,fins:s}=e,{size:c}=vj(e.rig,t,n),l=d6(e.rig,o,t,c,n),{positions:u,normals:d,held:f,weights:p,index:m,made:h,uvs:g,rough:_,tones:v,body:y,bones:b,folds:x,hide:S,hideFrom:C,sewn:w,lids:T}=yA(l,o,t,{growth:n,fed:r,colours:i,fins:s,eyeSize:c}),E=N(t)?e.lines??=function(e,t){return nx(t,e.bones,{tail:e.sockets.tailTip.at,lips:[...n8({...t,made:t.positions},e),0]})}(l,o):e.lines,D={made:[h,3],uv:[g,2],rough:[_,1],tone:[v,4]};if(E)for(let[e,t,n]of[[`laid`,E.laid,4],[`limb`,E.limb,2]]){let r=new Float32Array(u.length/3*n);r.set(t),w.of.forEach((e,i)=>{for(let[a,o]of e)for(let e=0;e<n;e++)r[(w.from+i)*n+e]+=t[a*n+e]*o}),D[e]=[r,n]}let O=a?d9({positions:u,normals:d,held:f,weights:p,index:m},D,e=>(e<w.from?o.pieces[e]===p4.body:!0)&&_[e]>=0&&_[e]<1.5):{positions:u,normals:d,held:f,weights:p,index:m,more:Object.fromEntries(Object.entries(D).map(([e,[t]])=>[e,t]))},k={position:[O.positions,3],normal:[O.normals,3],skinIndex:[O.held,4],skinWeight:[O.weights,4],...Object.fromEntries(Object.entries(D).map(([e,[,t]])=>[e,[O.more[e],t]]))},A=wC({index:O.index,lists:k},b.findIndex(({key:e})=>e===`jaw`),Se(t));return{body:y,bones:b,folds:x,hide:S,lids:T,..._9(A.index,...[`rough`,`tone`,`uv`].map(e=>A.lists[e][0])),lists:A.lists,...E&&{head:E.head,back:E.laid[C*4+1]}}}var nM=1.5,rM=.3,iM=[.16,.1,.25,.36,.5],aM={wide:.031,round:22,over:[.006,.01,.006]},oM={long:.066,wide:.046,deep:.017,up:.26,back:.22,steps:8},sM=[.015,.018,.016],cM={long:.105,wide:[.018,.031],out:.34,turn:.6,steps:5,notch:.014},lM=.66,uM=.74,dM=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],fM=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],pM=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],mM=e=>{let t=Math.hypot(...e)||1;return e.map(e=>e/t)},hM=new Map(te.map(({id:e,category:t})=>[e,t]));function gM({species:e,category:t,ribbon:n}){if(n!==!0)return null;let r=ve[t??hM.get(e)]??ve.forest;return[1,3,5].map(e=>parseInt(r.slice(e,e+2),16)/255)}function _M({positions:e,index:t,rough:n,held:r,weights:i},a){let o=Object.keys(a),s=[`head`,`jaw`].map(e=>o.indexOf(e)),c=[0,0,1],l=({face:e,shares:t})=>{let n=new Map;e.forEach((e,a)=>{for(let o=e*4;o<e*4+4;o++)i[o]&&n.set(r[o],(n.get(r[o])??0)+i[o]*Math.max(0,t[a]))});let a=[...n].sort((e,t)=>t[1]-e[1]).slice(0,4),o=a.reduce((e,[,t])=>e+t,0);return[0,1,2,3].map(e=>[a[e]?.[0]??0,(a[e]?.[1]??0)/o])},u={position:[],cloth:[],skinIndex:[],skinWeight:[]},d=[],f=(e,t,n,r=0)=>(u.position.push(...e),u.cloth.push(Math.abs(r),n),t.forEach(([e,t])=>{u.skinIndex.push(e),u.skinWeight.push(t)}),u.position.length/3-1),p=e=>{for(let t=0;t+1<e.length;t++)for(let n=0;n+1<e[t].length;n++)d.push(e[t][n],e[t+1][n],e[t][n+1],e[t][n+1],e[t+1][n],e[t+1][n+1])},m=null,h=null,g=null,_=null,v=null;for(let a of iM){let o=vM({positions:e,index:t,rough:n,held:r,weights:i},s,a);if(!o)continue;[m,g]=[o.up,o.middle],h=[m[1],-m[0],0],_=yM({positions:e,index:t,rough:n},g);let u=Array.from({length:aM.round},(e,t)=>{let n=t/aM.round*2*Math.PI,r=dM(h.map(e=>e*Math.cos(n)),c,Math.sin(n));return{way:r,hits:[-.5,0,.5].map(e=>_(dM(g,m,e*aM.wide),r))}});if(u.every(({hits:e})=>e.every(Boolean))){v=u.map(e=>({...e,pull:l(e.hits[1])}));break}}if(!v)return null;let y=v.map(({way:e,hits:t,pull:n})=>t.map((t,r)=>f(dM(t.at,e,aM.over[r]),n,1,r-1)));p([...y,y[0]]);let{pull:b,hits:[,x]}=v[0],S=dM(x.at,h,aM.over[1]+sM[0]*.5);for(let e of[-1,1]){let t=mM(dM(dM(c.map(t=>t*e),m,oM.up),h,-oM.back)),n=mM(dM(m,t,-fM(m,t)));p(Array.from({length:oM.steps+1},(e,r)=>{let i=r/oM.steps,a=Math.sin(Math.PI*i),o=dM(dM(S,t,oM.long*a**.8),h,oM.deep*Math.sin(2*Math.PI*i)+.004),s=oM.wide*(.24+.76*a)*.5,c=(i>.5?lM:1)*(uM+.26*a);return[-1,0,1].map(e=>f(dM(dM(o,n,s*e),h,e?0:.005),b,c,e))})),p(Array.from({length:cM.steps+1},(t,n)=>{let r=n/cM.steps,i=cM.long*r,a=(cM.wide[0]+(cM.wide[1]-cM.wide[0])*r)*.5,o=e*(.006+cM.out*i);return[-1,0,1].map(t=>{let s=a*t*-e*Math.sin(cM.turn*r),c=[S[0]+.004*Math.sin(r*5+e)+s,S[1]-i+(t===0&&n===cM.steps?cM.notch:0)-.2*a*t*e,S[2]+o+a*t*Math.cos(cM.turn*r)],l=_([g[0],c[1],c[2]],[1,0,0],!0);return f([Math.max(c[0],(l?.at[0]??-1)+.008+cM.wide[1]*.3*r+s),c[1],c[2]],b,uM+.26*Math.min(1,r*2.5),n===cM.steps?1:t)})}))}return p(Array.from({length:5},(e,t)=>Array.from({length:8},(e,n)=>{let r=(t/4-.5)*Math.PI,i=n/7*2*Math.PI,a=[Math.cos(r)*Math.cos(i)*sM[0],Math.sin(r)*sM[1],Math.cos(r)*Math.sin(i)*sM[2]];return f(dM(dM(dM(S,h,a[0]+.006),m,a[1]),c,a[2]),b,.9+.12*Math.sin(r))}))),{...u,normal:bM(u.position,d),index:d}}function vM({positions:e,index:t,rough:n,held:r,weights:i},a,o){let s=e=>{let t=0;for(let n=e*4;n<e*4+4;n++)a.includes(r[n])&&(t+=i[n]);return t},c=[0,0,0],l=[0,0,0],u=0;for(let r=0;r<t.length;r+=3){let i=[t[r],t[r+1],t[r+2]];if(!i.every(e=>n[e]>=0&&n[e]<nM))continue;let a=i.map(s),d=a.map(e=>e>o),f=d.filter(Boolean).length;if(f===0||f===3)continue;let p=d.indexOf(f===1),m=[1,2].map(t=>{let n=(p+t)%3,r=(o-a[p])/(a[n]-a[p]);return[0,1,2].map(t=>e[i[p]*3+t]*(1-r)+e[i[n]*3+t]*r)}),[h,g]=f===1?m:m.reverse(),_=Math.hypot(...dM(g,h,-1));c=dM(c,dM(h,g),_/2),l=dM(l,pM(h,g)),u+=_}return u?{middle:[c[0]/u,c[1]/u,0],up:mM([l[0],l[1],0].map(e=>e*Math.sign(l[1])))}:null}function yM({positions:e,index:t,rough:n},r){let i=[],a=[];for(let o=0;o<t.length;o+=3){let s=[t[o],t[o+1],t[o+2]];if(s.every(t=>n[t]>=0&&n[t]<nM&&Math.hypot(e[t*3]-r[0],e[t*3+1]-r[1],e[t*3+2])<rM*1.4)){i.push(s);for(let t=0;t<3;t++)a.push(e[s[0]*3+t]);for(let t of[1,2])for(let n=0;n<3;n++)a.push(e[s[t]*3+n]-e[s[0]*3+n])}}let o=Float64Array.from(a);return([e,t,n],[r,a,s],c=!1)=>{let l=-1,u=c?.01:rM,d=0,f=0;for(let i=0;i<o.length;i+=9){let p=o[i+3],m=o[i+4],h=o[i+5],g=o[i+6],_=o[i+7],v=o[i+8],y=a*v-s*_,b=s*g-r*v,x=r*_-a*g,S=p*y+m*b+h*x;if(S<1e-9&&S>-1e-9)continue;let C=e-o[i],w=t-o[i+1],T=n-o[i+2],E=(C*y+w*b+T*x)/S;if(E<-1e-4||E>1.0001)continue;let D=w*h-T*m,O=T*p-C*h,k=C*m-w*p,A=(r*D+a*O+s*k)/S,j=(g*D+_*O+v*k)/S;A<-1e-4||E+A>1.0001||j<.01||j>rM||(c?j<u:j>u)||([l,u,d,f]=[i/9,j,E,A])}return l<0?null:{at:[e+r*u,t+a*u,n+s*u],face:i[l],shares:[1-d-f,d,f]}}}function bM(e,t){let n=new Map,r=t=>[0,1,2].map(n=>Math.round(e[t*3+n]*1e5)).join(),i=t=>e.slice(t*3,t*3+3);for(let e=0;e<t.length;e+=3){let[a,o,s]=t.slice(e,e+3),c=pM(dM(i(o),i(a),-1),dM(i(s),i(a),-1));for(let e of[a,o,s])n.set(r(e),dM(n.get(r(e))??[0,0,0],c))}return Array.from({length:e.length/3},(e,t)=>mM(n.get(r(t))??[1,0,0])).flat()}var xM=3,SM=8,CM=.75,wM=.7,TM=.9,EM=.004,eN=[[`head`,/^(neck2|head|jaw)$/],[`arms`,/^fore/],[`wings`,/^wing/],[`feet`,/^hind[34]/],[`tail`,/^tail[2-6]/],[`chest`,/^(chest|neck1)$/],[`rump`,/./]];function tN(e,{positions:t,held:n,weights:r,rough:i,index:a},o=1){let s=e.map((e,t)=>t),c=e.map(t=>e.findIndex(({key:e})=>e===t.up)),l=s.map(()=>new Sa),u=new Sa,d=new ta,f=new J,p=new ao,m=new J,h=new J,g=new J,_=e.map(({key:e})=>eN.find(([,t])=>t.test(e))[0]),v=s.map(t=>new J().setScalar(e[t].key===`head`?o:1)),y=[...new Set(a)],b=e=>{let t=e*4;for(let n=t;n<e*4+4;n++)r[n]>r[t]&&(t=n);return _[n[t]]},[x,S]=[`neck2`,`head`].map(t=>e.find(({key:e})=>e===t).at[0]),C=(S+y.reduce((e,n)=>i[n]===1||i[n]===0?Math.max(e,t[n*3]):e,0))/2,w=e=>i[e]<0&&t[e*3]<x&&b(e)===`head`,T=y.filter(e=>e%xM===0&&!(i[e]<=-3)&&!w(e)),E=null;function D(i,{hip:a,wide:o=1,neck:_=1,turns:y},x,S){e.forEach(({key:e},t)=>{e.startsWith(`wing1`)&&v[t].setScalar(o)});let C=s.map(t=>{let{key:n,at:r}=e[t],i=c[t]<0?null:e[c[t]].at,[o,s,m,h=`XYZ`]=y[n]??[0,0,0];return f.set(...i?r.map((e,t)=>e-i[t]):a),f4.includes(n)&&f.multiplyScalar(_),u.compose(f,d.setFromEuler(p.set(o,s,m,h)),v[t]),i?l[t].multiplyMatrices(l[c[t]],u):l[t].makeRotationY(x).multiply(u),l[t].clone().multiply(u.makeTranslation(...r.map(e=>-e)))});for(let e of i){g.fromArray(t,e*3),h.set(0,0,0);for(let t=e*4;t<e*4+4;t++)r[t]&&h.addScaledVector(m.copy(g).applyMatrix4(C[n[t]]),r[t]);S(b(e),h,e)}}function O(e,n=[0,1,0],r=0,i=null){let a={...Object.fromEntries(eN.map(([e])=>[e,1/0])),chin:1/0};return D(i?E??=y.filter(e=>b(e)===i):T,e,r,(e,{x:r,y:i,z:o},s)=>{let c=r*n[0]+i*n[1]+o*n[2];a[e]=Math.min(a[e],c),e===`head`&&t[s*3]>C&&(a.chin=Math.min(a.chin,c))}),{...a,trunk:Math.min(a.chest,a.rump)}}return O.room=(e,t)=>{let n={left:0,right:0,top:0};return D(y,e,t,(e,{x:t,y:r})=>{n.left=Math.max(n.left,-t),n.right=Math.max(n.right,t),n.top=Math.max(n.top,r)}),n},O}var nN={breath:0,wag:0,swing:0},rN=.4,iN=.01,aN=1.12,oN=.56,sN=.635,cN=1.4,lN=.9;function uN(e,t,n=1){let r=0;for(let i=0;i<SM;i++){let i=-t(u7({...e,lift:r},`stand`,0,nN),[1,0,0],0,`tail`).tail-sN/n;if(i<EM)break;r=Math.min(lN,r+i*cN)}return r}function dN(e,t,n){let r={hip:0,back:0,lean:0,neck:0,head:0,arms:0,tail:0,wings:1},{at:i}=e,a=(e,t)=>Math.hypot(i[t][0]-i[e][0],i[t][1]-i[e][1]),o=a(`neck1`,`head`)+.12,s=a(`fore1L`,`fore4L`)+.04,c=a(`hip`,`chest`)+.2,l=a(`tail1`,`tail3`),u=e=>Math.max(-.9,Math.min(TM,e));for(let i=0;i<SM;i++){let a=n(u7({...e,settle:{[t]:r}},t,0,nN));Math.abs(a.trunk)>EM&&(r.hip-=a.trunk),r.tail=u(r.tail+(a.tail-a.trunk)/l),t===`lie`&&(r.lean=Math.max(0,Math.min(CM,r.lean+(a.rump-a.chest)/c*(wM/Math.max(1,i-1)))),r.neck=u(r.neck-(a.head-a.trunk)/o),r.head=Math.max(-.45,Math.min(0,r.head-(a.chin-a.head-iN)/rN)),r.arms=Math.max(-.35,u(r.arms-(a.arms-a.trunk)/s)))}if(t===`lie`){let t=u7({...e,settle:{lie:r}},`lie`,0,nN),i=-n(t,[-1,0,0]).head,a=-n(t,[1,0,0]).tail;r.back=Math.max(0,Math.min(i-oN,(i-a)/2));for(let t=0;t<2;t++)r.wings*=Math.min(1,aN/-n(u7({...e,settle:{lie:r}},`lie`,0,nN),[1,0,0]).wings)}return r}var fN={vertexShader:`#include <common>
#include <skinning_pars_vertex>
attribute vec2 cloth; varying vec2 on; varying vec3 vN, vP;
void main() {
    on = cloth;
    vec3 transformed = position, objectNormal = normal;
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>
    vec4 there = modelMatrix * vec4(transformed, 1.);
    vN = mat3(modelMatrix) * objectNormal; vP = there.xyz;
    gl_Position = projectionMatrix * viewMatrix * there;
}`,fragmentShader:`uniform vec3 sun, lampAt[2], lampTone[2], tone; uniform float line; varying vec2 on; varying vec3 vN, vP;
${aT}${Sw}
void main() {
    vec3 n = normalize(vN), to = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : normalize(cameraPosition - vP);
    float edge = clamp((on.x - 1.) / max(fwidth(on.x), 1e-4) + min(line * 1.6, ${1.6.toFixed(1)}) + .5, 0., 1.), faces = dot(n, to);
    if (faces < 0.) n = -n;
    float lit = dot(n, sun) * .5 + .5;
    vec3 c = tone * on.y * (.95 + .08 * sin(on.x * 5.)), made = c * (mix(vec3(0.6,0.57,0.68), vec3(1.05,1.03,1), smoothstep(.24, .66, lit)) + lamp(n, lampAt[0], lampTone[0]) + lamp(n, lampAt[1], lampTone[1]));
    made = mix(made, inked(c, vP, lit), .82 * max(edge, smoothstep(.22, .06, abs(faces)))); // where it turns away, its line goes on
    gl_FragColor = vec4(airOver(made), 1.);
}`};function pN(e,t,n,r,i){let{attributes:{position:a,rough:o,skinIndex:s,skinWeight:c},index:l}=e.geometry,u=_M({positions:a.array,rough:o.array,held:s.array,weights:c.array,index:l.array},t);if(!u)return null;let d=new al,{sun:f,lampAt:p,lampTone:m,line:h}=r;for(let[e,t]of[[`position`,3],[`normal`,3],[`cloth`,2],[`skinWeight`,4]])d.setAttribute(e,new hc(Float32Array.from(u[e]),t));d.setAttribute(`skinIndex`,new hc(Uint16Array.from(u.skinIndex),4)),d.setIndex(u.index);let g=new mf({vertexShader:fN.vertexShader,fragmentShader:`${i.code}
${fN.fragmentShader}`,uniforms:{sun:f,lampAt:p,lampTone:m,line:h,tone:{value:new os().setRGB(...n,``)},...i.uniforms},side:2}),_=new bu(d,g);return _.frustumCulled=!1,_.bind(e.skeleton,e.bindMatrix),{mesh:_,dispose(){d.dispose(),g.dispose()}}}var mN=e=>`/Drago-Go/dev/art/dragons/form/${e}`,hN=3,gN={kind:[1,0,0,0],size:3.4,deep:0},_N=[.3,1.2],vN=1.5,yN=1.45,bN=.064,xN=.62,SN=.67,CN=[.8,.85,.95],wN=.9,TN={rise:.01,frown:.017,lid:.22,sorry:.08,cock:.006,sad:.1,droop:.26},EN={inner:[`LAID`,`HIDED`,`HEADED`],worn:[`HEADED`],winged:[`HIDED`,`HEADED`]},eP={words:-.26,wide:-.36},tP=-.09,nP=.12,rP=.6,iP=.6,aP=2,oP={blending:5,blendEquation:100,blendSrc:201,blendDst:205},sP=[.16,.18,.22],cP=.003;async function lP(e){let t=await fetch(mN(e));if(!t.ok)throw Error(`${e}: ${t.status}`);return t}async function uP(e,t=1/0){let n={premultiplyAlpha:`none`,colorSpaceConversion:`none`},r=await lP(e).then(e=>e.blob()),i=await createImageBitmap(r,n);i.width>t&&(i.close(),i=await createImageBitmap(r,{...n,resizeWidth:t,resizeQuality:`high`}));let a=new _a(i);return Object.assign(a,{colorSpace:``,anisotropy:4,flipY:!1,needsUpdate:!0}),a.addEventListener(`dispose`,()=>i.close()),a}var dP=null,fP=()=>dP??=uP(`../growths.webp`).catch(e=>{throw dP=null,e}),pP=null,mP=()=>pP??=uP(`skins.png`).then(e=>_P(e),e=>{throw pP=null,e}),hP=.2,gP=new Sc(new J(0,.5,0),2),_P=e=>Object.assign(e,{wrapS:tt,wrapT:tt}),vP=[.85,.16,.0022],yP=null,bP=(t=e(`scene`)<2?t4.size:t4.size/2)=>yP??=Object.assign(_P(new Su(s4({...t4,size:t}),t,t)),{generateMipmaps:!0,minFilter:lt,magFilter:st,anisotropy:4,needsUpdate:!0}),xP=null,SP=null,CP=()=>xP??=uP(`../moss.webp`).then(e=>SP=_P(e),e=>{throw xP=null,e});async function wP(e,t,{fins:n=1/0,coarse:r=!1}={}){let i=r?`${e}-coarse`:e,[a,o,s,c]=await Promise.all([lP(`${i}.json`).then(e=>e.json()),lP(`${i}.bin`).then(e=>e.arrayBuffer()),uP(`${i}.webp`,t),r?lP(`${e}-laid-coarse.bin`).then(e=>e.arrayBuffer()).catch(()=>null):null]),[l,u,d]=await Promise.all([(a.skin??gN).deep?mP():null,a.grow?fP():null,a.over?uP(`${i.replace(/(-coarse)?$/,`-head$1`)}.webp`):null,N({species:e})?.form===hN?CP():null]);c&&!yP&&await lx(()=>bP());let f=_4(a,o),p=new al,m=c&&ax(c,f.positions.length/3);for(let[e,t,n]of[[`position`,f.positions,3],[`normal`,f.normals,3],[`uv`,f.uvs,2],[`skinIndex`,f.bones,4],[`skinWeight`,f.weights,4],[`rough`,f.rough,1]])p.setAttribute(e,new hc(t,n));return p.setIndex(new hc(f.index,1)),p.setDrawRange(0,f.ends[Math.min(n,f.ends.length-1)]),{name:e,rig:a,surface:f,fins:n,lines:m,geometry:p,map:s,skins:l,growths:u,head:d,dispose(){p.dispose(),s.dispose(),d?.dispose()}}}var TP=e=>{let t=Math.min(1,Math.max(0,1-e/l4));return t*t*(3-2*t)};function EP(e,t,n,r){let{rig:i}=e,a=oj(t),o=new al,s=fj(t,i),c=new xa(a.table??oF(),20,20,20),l=U({species:e.name,look:t.look}),u=N(t),d=!!n.lists.laid,{back:f,ends:p}=e2(e.name);for(let[e,[t,r]]of Object.entries(n.lists))o.setAttribute(e,new hc(t,r));o.setIndex(new hc(n.index,1)),Object.values(n.portions).forEach(([e,t],n)=>o.addGroup(e,t,n)),Object.assign(c,{minFilter:st,magFilter:st,needsUpdate:!0});let m={table:{value:c},patches:{value:new X(...dj(t))},rainbow:{value:a.rainbow},...Sj(t,i,e.surface,a),hideAt:{value:new X(...n.hide)},lidTones:{value:new X(...n.lids)},rootHow:{value:new X(l.many,l.long,l.blunt,l.wild)},rootShaft:{value:l.shaft},u_marked:{value:s?.count??0},u_marks:{value:s?.places??new Float32Array(32)},u_markForm:{value:s?.form??0},u_markTurn:{value:new q(1,0)},u_markAt:{value:s?new X(...s.at,1/s.unit,-1/s.unit):new X},u_markColour:{value:new X(...s?.colour??[0,0,0],s?.bright??1)}};if(d&&Object.assign(m,{hideBack:{value:TP(n.back)},dabs:{value:bP()},dabHow:{value:new J(...vP)},backTone:{value:new X(...new os().setStyle(f[0],``).toArray(),f[1])},endTone:{value:new X(...new os().setStyle(p[0],``).toArray(),p[1])}}),u&&Object.assign(m,{hideForm:{value:new X(u.form,u.size,u.deep*gA(py.skin,r),u.plain)},hideMore:{value:new J(u.tints,u.dapples,n.head)},tall:{value:1},mossy:{value:SP}}),u?.form===hN&&!SP){let e=m.hideForm.value,t=e.clone();e.set(0,u.size,0,0),CP().then(n=>{m.mossy.value=n,e.copy(t)},()=>{})}return{parts:Object.keys(n.portions),hided:!!u,laid:d,bones:n.bones,body:n.body,shade:a.shade,folds:tF(n),geometry:o,uniforms:m,dispose(){o.dispose(),c.dispose()}}}var eF=(e,t)=>{let n={},r=r=>n[r]??=dN(e,r,t);return{get sit(){return r(`sit`)},get lie(){return r(`lie`)}}};function tF({folds:e,lists:{position:[t],normal:[n]}}){if(!e)return null;let r=e.from*3,i=r+e.at.length;return{from:r,shut:[e.at,e.out],spread:[t.slice(r,i),n.slice(r,i)],much:0}}function nF(e,t){let{folds:n,geometry:r}=e;Math.abs(n.much-t)<.001||(n.much=t,[`position`,`normal`].forEach((e,i)=>{let a=r.attributes[e],o=n.spread[i],s=n.shut[i];for(let e=0;e<o.length;e++)a.array[n.from+e]=o[e]+(s[e]-o[e])*t;a.clearUpdateRanges(),a.addUpdateRange(n.from,o.length),a.needsUpdate=!0}))}var rF=-.12,iF=[.25,.8],aF=({w:e})=>Math.min(1,Math.max(0,(2*Math.acos(Math.min(1,Math.abs(e)))-iF[0])/(iF[1]-iF[0]))),oF=()=>Uint8Array.from({length:32e3},(e,t)=>{let n=t>>2,r=[n%20,Math.floor(n/20)%20,Math.floor(n/400)][t%4];return t%4==3?255:Math.round(r*255/19)}),sF=({bones:e,sockets:t},n)=>{let r=({key:e})=>e===`tail6`,i=h4(e).find(r).at,a=n.find(r).at;return t.tailTip.at.map((e,t)=>e+a[t]-i[t])};function cF(e,{air:t=rT,dragon:n=null,growth:r,fed:a,fine:o=!1,net:s=null}={}){let{map:l,skins:u,growths:d,head:f}=e,p=n&&e.rig.grow?d6(e.rig,e.surface,n,vj(e.rig,n,r).size,r):e.rig,h=n&&p.grow?EP(e,n,s??tM(e,n,{growth:r,fed:a,fine:o,colours:oj(n)}),r):null,g=h?.geometry??e.geometry,_=h?.bones??h4(p.bones),v=Object.fromEntries(_.map(({key:e})=>[e,new xu])),y=new Eo,b=new Eo,x={at:Object.fromEntries(_.map(({key:e,at:t})=>[e,t])),tip:sF(p,_),tongue:Se(n??{species:e.name}),fours:n?.look?.gait===`four`,neck:c(n?.look),curls:ry(n?.species,r),wings:p.wings,folded:h?.folds?i[n.look.wingType].rest.pose:null},{eyeL:S}=p.sockets,{kind:C,size:w,deep:T}=p.skin??gN,E=xe(n??{species:e.name}),D=we(n??{species:e.name}),O=vj(p,h?n:{species:e.name},h?r:1),k={...h&&{OWN:1},...h?.laid&&{LAID:1},...h?.hided&&{HIDED:1},...f&&{HEADED:1}};for(let{key:e,up:t,at:n}of _)v[e].position.set(...n.map((e,n)=>e-(t?x.at[t][n]:0))),(t?v[t]:y).add(v[e]);let A=f4.map(e=>[e,v[e].position.clone()]),j=g.attributes,M=1+(h?.body.head??0),N=p.grin??1,P=tN(_,{positions:j.position.array,held:j.skinIndex.array,weights:j.skinWeight.array,rough:j.rough.array,index:g.index.array},M),F={},ee={};x.settle=eF(x,P),x.lift=h?uN(x,P,h.body.drawn):0,x.airy=h?o7(h.body.wings*(I[n.look?.wings]??1)):1;let te=()=>n8({positions:j.position.array,made:(j.made??j.position).array,rough:j.rough.array},p).map((e,t)=>x.at.head[t]+(e-x.at.head[t])*p.big[t]*M),ne=h?.5*m(r??1):0,re=h&&TC({position:j.position.array,rough:j.rough.array,uv:j.uv.array}),{tongue:L}=x,R={tongueAt:{value:new X(...re?[...re.root,...re.tip]:[])},tongueLips:{value:new X(...re?[...re.lip,re.half,L.long*(re.lip[0]-re.root[0])]:[])},tongueMoves:{value:new J},tongueForm:{value:new X(L.from,L.full,L.round,L.fork??0)},map:{value:l},size:{value:new q(1,1)},line:{value:1},sun:{value:new J},lampAt:{value:Array.from({length:aP},()=>new J)},lampTone:{value:Array.from({length:aP},()=>new os(0,0,0))},edge:{value:new q(...p.edge??(p.shade?[.27,.43]:[.34,.58]))},warm:{value:new os(...p.tone??[1.06,1.045,1.01])},cool:{value:new os(...p.shade??CN)},covered:{value:+!!p.shade},armAt:{value:[`fore1`,`fore2`,`fore3`].map(e=>new J(...p.bones.find(t=>t.name===e).at))},lifted:{value:new q},hand:{value:p.hand??0},bellyTone:{value:new J(...p.belly?.tone??[0,0,0])},bellyShade:{value:new J(...p.belly?.shade??CN)},above:{value:new J},below:{value:new J},behind:{value:new J},thrown:{value:0},grey:{value:h?O.grey:0},eyeSpot:{value:new J(...S.at)},eyeFace:{value:new J(...S.to).normalize()},eyeView:{value:new J(1,0,0)},eyeSize:{value:v4*O.size},eyeBall:{value:new q(...H(n??{species:e.name}))},eyeLook:{value:new X(O.slant,O.fierce,O.lid,O.lash)},eyeInk:{value:new J(O.thin,O.brow,O.blush)},browCock:{value:0},browLine:{value:(p.brow??Array.from({length:6},()=>[9,9,9])).map((e,t,n)=>new J(...n[2]).lerp(new J(...e),O.browLong))},browWide:{value:O.wide},eyeLean:{value:(O.lean??xN)*Math.min(1,(SN/Math.atan2(S.to[2],S.to[0]))**2)},snoutFrom:{value:p.eyeWas?.at[0]??S.at[0]},eyeWas:{value:new X(...p.eyeWas?.at??[9,9,9],0)},irisTone:{value:new J(...O.iris)},seen:{value:wy(n??{species:e.name}).map(e=>new J(...e))},glintAt:{value:Array.from({length:3},()=>new q)},upright:{value:new q(0,1)},glintTone:{value:Array.from({length:3},()=>new os(0,0,0))},hollows:{value:iP*O.hollows},pupil:{value:new X(...D.pupil,0)},cutTop:{value:new X(...E.top,E.rise)},cutLow:{value:new X(...E.low,D.iris)},eyeForm:{value:new X(O.low,O.point,1/(1-O.high),O.heavy)},...eM(O.lashes),gaze:{value:new q},shut:{value:0},glad:{value:0},open:{value:0},teethOut:{value:new X(...wj(n??{species:e.name},h?r:1))},teeth:{value:Ej(n??{species:e.name}).map(e=>new X(...e))},headAt:{value:new q(...p.head)},lips:{value:p.lips},mouthEnd:{value:new q(p.mouthEnd??1.35,p.mouthEnd?(h?hj(n):vy.calm)*N:0)},sinks:{value:_N[0]},mouthFit:{value:new J(...p.face??[1,1,1])},headMap:{value:f},headBox:{value:new J(...p.over?[...p.over.at,p.over.half]:[0,0,1])},skins:{value:u},growths:{value:d},skinKind:{value:new X(...C)},skinSize:{value:w},skinDeep:{value:T*O.skin},...function(e){let{was:t=[...uw,1],tone:n=[0,0,0],at:r=uw}=lw[e]??{};return{nostrilWas:{value:new X(...t)},nostrilTone:{value:new J(...n)},nostrilAt:{value:new J(...r)}}}(n?.species??e.name),...h?.uniforms,...t.uniforms};h?.shade&&(R.cool.value.setRGB(...h.shade).multiply(R.warm.value),R.bellyShade.value.fromArray(R.cool.value.toArray()).lerp(new J(1,1,1),.45));let ie=e=>new mf({...iT(mT[e],t),uniforms:R,defines:Object.fromEntries(Object.entries(k).filter(([t])=>!EN[e]?.includes(t))),side:2,alphaToCoverage:!0,...oP}),ae=new mf({...iT(hT,t),uniforms:R,defines:h?{OWN:1}:{},side:1}),oe=h?h.parts.map(ie):ie(`whole`),se=new mf({...gT,transparent:!0,depthWrite:!1});y.updateMatrixWorld(!0);let ce=new Tu(_.map(({key:e})=>v[e]));v.head.scale.set(...p.big).multiplyScalar(M),b.add(y,...[ae,oe].map(e=>{let t=new bu(g,e);return Object.assign(t,{frustumCulled:!1,boundingSphere:gP}),t.bind(ce,new Sa),t}));let le=Array.from({length:8},()=>new X),ue=new cu(new nf(2.4,1.6),se),de=new J;Object.assign(se.uniforms,{spots:{value:le},shade:{value:new X(...sP,1)}});let fe=n&&Ee(n),pe=fe?e4(fe,!!be(n),t):null,me=x.tip.map((e,t)=>e-x.at.tail6[t]),he=null,ge=null;pe&&b.add(pe.mesh),ue.rotation.x=-Math.PI/2,ue.position.y=cP,b.add(ue);let _e=Math.min(pw,R.mouthEnd.value.x*fw),ve=Math.max(.02,(S.at[1]-v4*O.size*vN-R.headAt.value.y+R.mouthFit.value.y*(p.lips??[]).reduce((e,t)=>e*_e+t,0))/yN),B=R.browLine.value.map(({y:e})=>e),{fierce:ye}=O,V=R.mouthEnd.value.y,U=_.findIndex(({key:e})=>e===`head`),Ce=new Sa;return Te(h&&gM(n)),{mesh:b.children[2],cuts:{map:R.map,growths:R.growths},tie:Te,group:b,rest:x,drawn:h?.body.drawn??1,stride:xx(x.at),lights:{sun:R.sun,lampAt:R.lampAt,lampTone:R.lampTone},grasp(e){return ee[e]??={mouth:te(),...r8(x.at,te(),e)}},pose({action:e=`stand`,time:t=0,look:n=0,nod:r=0,talk:i=0,shut:a=0,gaze:o=[0,0],spread:s=+(e===`fly`),pose:c=null,smile:l=0,slack:u=0,brow:d=0,frown:f=0,cock:m=0,cheek:g=0,glad:y=0,blush:b=0,wide:S=0,tongue:{out:C=0,bend:w=0,aside:T=0}={}}){let{hip:E,wide:D,neck:k=1,skull:j=[0,0],turns:M}=c??u7(x,e,t,{look:n,nod:r,spread:s}),P=Math.min(bN,Math.max(0,V*(1-u)+l*N)),F=Math.min(P,ve);R.mouthEnd.value.y=F,R.sinks.value=Math.min(_N[1],Math.max(_N[0],(1+_N[0])*P/Math.max(F,.001)-1)),R.browLine.value.forEach((e,t)=>{let n=1-t/(B.length-1);e.y=B[t]+TN.rise*d-(f<0?TN.sorry*(n-.5):TN.frown*n)*f}),R.browCock.value=TN.cock*m,R.eyeInk.value.z=O.blush+b,R.eyeForm.value.x=O.low+g;let I=Math.max(0,1-4*a);R.eyeLook.value.y=Math.max(0,ye+TN.lid*f)*I,R.eyeLook.value.x=O.slant*I+TN.sad*Math.min(0,f)-TN.droop*u,h?.folds&&nF(h,1-s);for(let{key:e}of _){let[t,n,r,i=`XYZ`]=M[e]??[0,0,0];v[e].rotation.set(t,n,r,i)}R.lifted.value.set(...[`fore1L`,`fore1R`].map(e=>aF(v[e].quaternion))),v.hip.position.set(...E);for(let[e,t]of A)v[e].position.copy(t).multiplyScalar(k);v.head.position.x+=j[0],v.head.position.y+=j[1],v.wing1L.scale.setScalar(D),v.wing1R.scale.setScalar(D);let ee=Math.max(0,i-rP)/.4;v.jaw.rotation.z=p.cut?eP.words*i+eP.wide*ee:tP*i,v.head.rotation.z+=nP*ee,R.open.value=i,R.tongueMoves.value.set(C,w,T),R.shut.value=a,R.glad.value=y,R.pupil.value.w=Math.min(1,S+ne),R.gaze.value.set(...o)},light({width:e,height:t,line:n,view:r,sun:i=null,lamps:a=[],place:o=null}){b.updateMatrixWorld(!0),R.size.value.set(e,t),R.line.value=n;let s=z[o?.name];if(R.thrown.value=s?wN*o.much:0,s)for(let e of[`above`,`below`,`behind`])R[e].value.fromArray(s[e]).multiplyScalar(s.gives);R.tall&&(R.tall.value=b.scale.y),i?R.sun.value.set(...i).normalize():R.sun.value.set(-.35,.85,0).addScaledVector(r,.4).normalize(),R.lampTone.value.forEach((e,t)=>{let n=a[t];n?(e.setRGB(...n.color).multiplyScalar(n.strength),R.lampAt.value[t].set(...n.at)):e.setScalar(0)}),ue.visible&&y6(x.at,e=>b.worldToLocal(v[e].getWorldPosition(de)).toArray(),ue.position.y-cP,x.fours).forEach((e,t)=>le[t].set(...e)),Ce.multiplyMatrices(v.head.matrixWorld,ce.boneInverses[U]).invert();let c=tb(R.eyeView.value.copy(r).transformDirection(Ce).toArray(),de.set(0,1,0).transformDirection(Ce).toArray()),l=(e,t,n)=>R.glintAt.value[e].set(...nb(eb(r.toArray(),t.toArray(),n),c));R.upright.value.set(...c),R.glintTone.value[0].setRGB(...function(e){let t=Math.min(1,Math.max(0,(E6(e)[1]-S6)/.4));return w6.map((e,n)=>e+(C6[n]-e)*t)}(R.sun.value.toArray())),l(0,de.copy(R.sun.value),!0),R.lampAt.value.forEach((e,t)=>{v.head.getWorldPosition(de),l(t+1,de.subVectors(e,de),!1),R.glintTone.value[t+1].copy(R.lampTone.value[t])})},floats(e,{blows:t=0,wind:n=0}={}){if(!pe)return;if(e===null)return pe.clear();let r=b.scale.y,i=(e,[t,n,r])=>v[e].localToWorld(de.set(t,n,r)),a=(e,t)=>i(e,t).toArray().map(e=>e/r);he??=n8({positions:j.position.array,made:(j.made??j.position).array,rough:j.rough.array},p).map((e,t)=>e-x.at.head[t]);let o=a(`head`,[...he,0]),s=de.set(1,rF,0).transformDirection(v.head.matrixWorld).toArray(),c=de.set(-n,0,0).applyQuaternion(b.quaternion).toArray();pe.show(e,i,r,ue.visible?b.position.y+ue.position.y*r:void 0,{tip:a(`tail6`,me),wind:c,mouth:o,way:s,blows:t})},low(e,t,n){let r=t=>F[`${e} ${t}`]??=Math.min(...Object.values(P(u7(x,e,0,{...nN,near:Math.cos(t*hP),side:Math.cos(t*hP)<-.1?-1:1}),n,t*hP))),i=Math.floor(t/hP),a=t/hP-i;return r(i)*(1-a)+(a&&r(i+1)*a)},room:(e,t)=>P.room(e,t),from:(e,t)=>v[e].localToWorld(t),shadow(e){ue.visible=e},rests({ground:e=b.position.y,shade:t=sP,much:n=1}={}){ue.position.y=(e-b.position.y)/b.scale.y+cP,se.uniforms.shade.value.set(...t,n)},hollows(e){R.hollows.value=e},brush(e){R.hand.value=e?p.hand??0:0},skin(e){R.skinDeep.value=e?T*O.skin:0},dispose(){ge?.dispose();for(let e of[ae,oe,se].flat())e.dispose();ue.geometry.dispose(),pe?.dispose(),ce.dispose(),h?.dispose()}};function Te(e){ge&&(b.remove(ge.mesh),ge.dispose()),(ge=e&&pN(b.children[2],x.at,e,R,t))&&b.add(ge.mesh)}}export{_a as $,sd as A,yd as B,ii as C,ni as D,Eo as E,Sa as F,tt as G,wt as H,cu as I,mf as J,ti as K,Ep as L,lt as M,wr as N,Eu as O,Y as P,af as Q,Tp as R,Su as S,dd as T,nn as U,ta as V,en as W,Sc as X,bu as Y,rf as Z,al as _,oj as a,os as b,iw as c,ux as d,_p as et,lx as f,hc as g,wv as h,lj as i,X as it,st as j,em as k,c9 as l,ub as m,wP as n,q as nt,aT as o,a8 as p,cs as q,gM as r,J as rt,yw as s,cF as t,ut as tt,u7 as u,Sd as v,gt as w,ba as x,ef as y,nf as z};