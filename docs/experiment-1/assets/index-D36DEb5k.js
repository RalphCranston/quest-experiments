var Ed=i=>{throw TypeError(i)};var Ts=(i,t,e)=>t.has(i)?Ed("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(i):t.set(i,e);function wd(i,t){for(var e=0;e<t.length;e++){const n=t[e];if(typeof n!="string"&&!Array.isArray(n)){for(const s in n)if(s!=="default"&&!(s in i)){const r=Object.getOwnPropertyDescriptor(n,s);r&&Object.defineProperty(i,s,r.get?r:{enumerable:!0,get:()=>n[s]})}}}return Object.freeze(Object.defineProperty(i,Symbol.toStringTag,{value:"Module"}))}(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const pc="174",Cd=0,il=1,Ad=2,wh=1,Rd=2,kn=3,ci=0,nn=1,Ie=2,ri=0,rs=1,sl=2,rl=3,ol=4,Pd=5,Mi=100,Id=101,Ld=102,Dd=103,Ud=104,Od=200,Nd=201,Fd=202,Bd=203,la=204,ha=205,kd=206,zd=207,Gd=208,Hd=209,Vd=210,Wd=211,Xd=212,$d=213,qd=214,ua=0,da=1,fa=2,hs=3,pa=4,ma=5,ga=6,_a=7,mc=0,Yd=1,jd=2,oi=0,Kd=1,Jd=2,Zd=3,Qd=4,tf=5,ef=6,nf=7,Ch=300,us=301,ds=302,xa=303,va=304,oo=306,Ri=1e3,Gn=1001,ya=1002,un=1003,sf=1004,sr=1005,Te=1006,mo=1007,Hn=1008,$n=1009,Ah=1010,Rh=1011,qs=1012,gc=1013,Pi=1014,Pn=1015,Zs=1016,_c=1017,xc=1018,fs=1020,Ph=35902,Ih=1021,Lh=1022,bn=1023,Dh=1024,Uh=1025,os=1026,ps=1027,vc=1028,yc=1029,Oh=1030,Mc=1031,Sc=1033,Nr=33776,Fr=33777,Br=33778,kr=33779,Ma=35840,Sa=35841,ba=35842,Ta=35843,Ea=36196,wa=37492,Ca=37496,Aa=37808,Ra=37809,Pa=37810,Ia=37811,La=37812,Da=37813,Ua=37814,Oa=37815,Na=37816,Fa=37817,Ba=37818,ka=37819,za=37820,Ga=37821,zr=36492,Ha=36494,Va=36495,Nh=36283,Wa=36284,Xa=36285,$a=36286,rf=3200,of=3201,bc=0,af=1,ii="",cn="srgb",ms="srgb-linear",Kr="linear",ue="srgb",Bi=7680,al=519,cf=512,lf=513,hf=514,Fh=515,uf=516,df=517,ff=518,pf=519,qa=35044,cl="300 es",Vn=2e3,Jr=2001;class _s{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const We=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let ll=1234567;const Gs=Math.PI/180,Ys=180/Math.PI;function Wn(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(We[i&255]+We[i>>8&255]+We[i>>16&255]+We[i>>24&255]+"-"+We[t&255]+We[t>>8&255]+"-"+We[t>>16&15|64]+We[t>>24&255]+"-"+We[e&63|128]+We[e>>8&255]+"-"+We[e>>16&255]+We[e>>24&255]+We[n&255]+We[n>>8&255]+We[n>>16&255]+We[n>>24&255]).toLowerCase()}function Vt(i,t,e){return Math.max(t,Math.min(e,i))}function Tc(i,t){return(i%t+t)%t}function mf(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function gf(i,t,e){return i!==t?(e-i)/(t-i):0}function Hs(i,t,e){return(1-e)*i+e*t}function _f(i,t,e,n){return Hs(i,t,1-Math.exp(-e*n))}function xf(i,t=1){return t-Math.abs(Tc(i,t*2)-t)}function vf(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function yf(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Mf(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Sf(i,t){return i+Math.random()*(t-i)}function bf(i){return i*(.5-Math.random())}function Tf(i){i!==void 0&&(ll=i);let t=ll+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Ef(i){return i*Gs}function wf(i){return i*Ys}function Cf(i){return(i&i-1)===0&&i!==0}function Af(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Rf(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Pf(i,t,e,n,s){const r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+n)/2),h=o((t+n)/2),u=r((t-n)/2),f=o((t-n)/2),d=r((n-t)/2),m=o((n-t)/2);switch(s){case"XYX":i.set(a*h,c*u,c*f,a*l);break;case"YZY":i.set(c*f,a*h,c*u,a*l);break;case"ZXZ":i.set(c*u,c*f,a*h,a*l);break;case"XZX":i.set(a*h,c*m,c*d,a*l);break;case"YXY":i.set(c*d,a*h,c*m,a*l);break;case"ZYZ":i.set(c*m,c*d,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Sn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function he(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const se={DEG2RAD:Gs,RAD2DEG:Ys,generateUUID:Wn,clamp:Vt,euclideanModulo:Tc,mapLinear:mf,inverseLerp:gf,lerp:Hs,damp:_f,pingpong:xf,smoothstep:vf,smootherstep:yf,randInt:Mf,randFloat:Sf,randFloatSpread:bf,seededRandom:Tf,degToRad:Ef,radToDeg:wf,isPowerOfTwo:Cf,ceilPowerOfTwo:Af,floorPowerOfTwo:Rf,setQuaternionFromProperEuler:Pf,normalize:he,denormalize:Sn};class at{constructor(t=0,e=0){at.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Vt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class kt{constructor(t,e,n,s,r,o,a,c,l){kt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],d=n[5],m=n[8],_=s[0],g=s[3],p=s[6],T=s[1],E=s[4],y=s[7],I=s[2],A=s[5],R=s[8];return r[0]=o*_+a*T+c*I,r[3]=o*g+a*E+c*A,r[6]=o*p+a*y+c*R,r[1]=l*_+h*T+u*I,r[4]=l*g+h*E+u*A,r[7]=l*p+h*y+u*R,r[2]=f*_+d*T+m*I,r[5]=f*g+d*E+m*A,r[8]=f*p+d*y+m*R,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*o-a*l,f=a*c-h*r,d=l*r-o*c,m=e*u+n*f+s*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/m;return t[0]=u*_,t[1]=(s*l-h*n)*_,t[2]=(a*n-s*o)*_,t[3]=f*_,t[4]=(h*e-s*c)*_,t[5]=(s*r-a*e)*_,t[6]=d*_,t[7]=(n*c-l*e)*_,t[8]=(o*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(go.makeScale(t,e)),this}rotate(t){return this.premultiply(go.makeRotation(-t)),this}translate(t,e){return this.premultiply(go.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const go=new kt;function Bh(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function js(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function If(){const i=js("canvas");return i.style.display="block",i}const hl={};function vi(i){i in hl||(hl[i]=!0,console.warn(i))}function Lf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Df(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Uf(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const ul=new kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),dl=new kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Of(){const i={enabled:!0,workingColorSpace:ms,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ue&&(s.r=Xn(s.r),s.g=Xn(s.g),s.b=Xn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ue&&(s.r=as(s.r),s.g=as(s.g),s.b=as(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ii?Kr:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ms]:{primaries:t,whitePoint:n,transfer:Kr,toXYZ:ul,fromXYZ:dl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:cn},outputColorSpaceConfig:{drawingBufferColorSpace:cn}},[cn]:{primaries:t,whitePoint:n,transfer:ue,toXYZ:ul,fromXYZ:dl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:cn}}}),i}const ne=Of();function Xn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function as(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let ki;class Nf{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{ki===void 0&&(ki=js("canvas")),ki.width=t.width,ki.height=t.height;const n=ki.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=ki}return e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=js("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Xn(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Xn(e[n]/255)*255):e[n]=Xn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Ff=0;class Ec{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ff++}),this.uuid=Wn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(_o(s[o].image)):r.push(_o(s[o]))}else r=_o(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function _o(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Nf.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Bf=0;class Le extends _s{constructor(t=Le.DEFAULT_IMAGE,e=Le.DEFAULT_MAPPING,n=Gn,s=Gn,r=Te,o=Hn,a=bn,c=$n,l=Le.DEFAULT_ANISOTROPY,h=ii){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Bf++}),this.uuid=Wn(),this.name="",this.source=new Ec(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new at(0,0),this.repeat=new at(1,1),this.center=new at(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ch)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ri:t.x=t.x-Math.floor(t.x);break;case Gn:t.x=t.x<0?0:1;break;case ya:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ri:t.y=t.y-Math.floor(t.y);break;case Gn:t.y=t.y<0?0:1;break;case ya:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Le.DEFAULT_IMAGE=null;Le.DEFAULT_MAPPING=Ch;Le.DEFAULT_ANISOTROPY=1;class de{constructor(t=0,e=0,n=0,s=1){de.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const c=t.elements,l=c[0],h=c[4],u=c[8],f=c[1],d=c[5],m=c[9],_=c[2],g=c[6],p=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+_)<.1&&Math.abs(m+g)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const E=(l+1)/2,y=(d+1)/2,I=(p+1)/2,A=(h+f)/4,R=(u+_)/4,D=(m+g)/4;return E>y&&E>I?E<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(E),s=A/n,r=R/n):y>I?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=A/s,r=D/s):I<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(I),n=R/r,s=D/r),this.set(n,s,r,e),this}let T=Math.sqrt((g-m)*(g-m)+(u-_)*(u-_)+(f-h)*(f-h));return Math.abs(T)<.001&&(T=1),this.x=(g-m)/T,this.y=(u-_)/T,this.z=(f-h)/T,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this.z=Vt(this.z,t.z,e.z),this.w=Vt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this.z=Vt(this.z,t,e),this.w=Vt(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class kf extends _s{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new de(0,0,t,e),this.scissorTest=!1,this.viewport=new de(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Te,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Le(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new Ec(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ii extends kf{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class kh extends Le{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=un,this.minFilter=un,this.wrapR=Gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class zf extends Le{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=un,this.minFilter=un,this.wrapR=Gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class In{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3];const f=r[o+0],d=r[o+1],m=r[o+2],_=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=m,t[e+3]=_;return}if(u!==_||c!==f||l!==d||h!==m){let g=1-a;const p=c*f+l*d+h*m+u*_,T=p>=0?1:-1,E=1-p*p;if(E>Number.EPSILON){const I=Math.sqrt(E),A=Math.atan2(I,p*T);g=Math.sin(g*A)/I,a=Math.sin(a*A)/I}const y=a*T;if(c=c*g+f*y,l=l*g+d*y,h=h*g+m*y,u=u*g+_*y,g===1-a){const I=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=I,l*=I,h*=I,u*=I}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],m=r[o+3];return t[e]=a*m+h*u+c*d-l*f,t[e+1]=c*m+h*f+l*u-a*d,t[e+2]=l*m+h*d+a*f-c*u,t[e+3]=h*m-a*u-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),f=c(n/2),d=c(s/2),m=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*d*m,this._y=l*d*u-f*h*m,this._z=l*h*m+f*d*u,this._w=l*h*u-f*d*m;break;case"YXZ":this._x=f*h*u+l*d*m,this._y=l*d*u-f*h*m,this._z=l*h*m-f*d*u,this._w=l*h*u+f*d*m;break;case"ZXY":this._x=f*h*u-l*d*m,this._y=l*d*u+f*h*m,this._z=l*h*m+f*d*u,this._w=l*h*u-f*d*m;break;case"ZYX":this._x=f*h*u-l*d*m,this._y=l*d*u+f*h*m,this._z=l*h*m-f*d*u,this._w=l*h*u+f*d*m;break;case"YZX":this._x=f*h*u+l*d*m,this._y=l*d*u+f*h*m,this._z=l*h*m-f*d*u,this._w=l*h*u-f*d*m;break;case"XZY":this._x=f*h*u-l*d*m,this._y=l*d*u-f*h*m,this._z=l*h*m+f*d*u,this._w=l*h*u+f*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>u){const d=2*Math.sqrt(1+n-a-u);this._w=(h-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>u){const d=2*Math.sqrt(1+a-n-u);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+h)/d}else{const d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Vt(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-e)*h)/l,f=Math.sin(e*h)/l;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class S{constructor(t=0,e=0,n=0){S.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(fl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(fl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this.z=Vt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this.z=Vt(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return xo.copy(this).projectOnVector(t),this.sub(xo)}reflect(t){return this.sub(xo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Vt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const xo=new S,fl=new In;class Li{constructor(t=new S(1/0,1/0,1/0),e=new S(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(vn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(vn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=vn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,vn):vn.fromBufferAttribute(r,o),vn.applyMatrix4(t.matrixWorld),this.expandByPoint(vn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),rr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),rr.copy(n.boundingBox)),rr.applyMatrix4(t.matrixWorld),this.union(rr)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,vn),vn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Es),or.subVectors(this.max,Es),zi.subVectors(t.a,Es),Gi.subVectors(t.b,Es),Hi.subVectors(t.c,Es),Yn.subVectors(Gi,zi),jn.subVectors(Hi,Gi),fi.subVectors(zi,Hi);let e=[0,-Yn.z,Yn.y,0,-jn.z,jn.y,0,-fi.z,fi.y,Yn.z,0,-Yn.x,jn.z,0,-jn.x,fi.z,0,-fi.x,-Yn.y,Yn.x,0,-jn.y,jn.x,0,-fi.y,fi.x,0];return!vo(e,zi,Gi,Hi,or)||(e=[1,0,0,0,1,0,0,0,1],!vo(e,zi,Gi,Hi,or))?!1:(ar.crossVectors(Yn,jn),e=[ar.x,ar.y,ar.z],vo(e,zi,Gi,Hi,or))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,vn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(vn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Un[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Un[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Un[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Un[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Un[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Un[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Un[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Un[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Un),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Un=[new S,new S,new S,new S,new S,new S,new S,new S],vn=new S,rr=new Li,zi=new S,Gi=new S,Hi=new S,Yn=new S,jn=new S,fi=new S,Es=new S,or=new S,ar=new S,pi=new S;function vo(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){pi.fromArray(i,r);const a=s.x*Math.abs(pi.x)+s.y*Math.abs(pi.y)+s.z*Math.abs(pi.z),c=t.dot(pi),l=e.dot(pi),h=n.dot(pi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const Gf=new Li,ws=new S,yo=new S;class xs{constructor(t=new S,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Gf.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ws.subVectors(t,this.center);const e=ws.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ws,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(yo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ws.copy(t.center).add(yo)),this.expandByPoint(ws.copy(t.center).sub(yo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const On=new S,Mo=new S,cr=new S,Kn=new S,So=new S,lr=new S,bo=new S;class wc{constructor(t=new S,e=new S(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,On)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=On.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(On.copy(this.origin).addScaledVector(this.direction,e),On.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Mo.copy(t).add(e).multiplyScalar(.5),cr.copy(e).sub(t).normalize(),Kn.copy(this.origin).sub(Mo);const r=t.distanceTo(e)*.5,o=-this.direction.dot(cr),a=Kn.dot(this.direction),c=-Kn.dot(cr),l=Kn.lengthSq(),h=Math.abs(1-o*o);let u,f,d,m;if(h>0)if(u=o*c-a,f=o*a-c,m=r*h,u>=0)if(f>=-m)if(f<=m){const _=1/h;u*=_,f*=_,d=u*(u+o*f+2*a)+f*(o*u+f+2*c)+l}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f<=-m?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l):f<=m?(u=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Mo).addScaledVector(cr,f),d}intersectSphere(t,e){On.subVectors(t.center,this.origin);const n=On.dot(this.direction),s=On.dot(On)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-f.z)*u,c=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,c=(t.min.z-f.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,On)!==null}intersectTriangle(t,e,n,s,r){So.subVectors(e,t),lr.subVectors(n,t),bo.crossVectors(So,lr);let o=this.direction.dot(bo),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Kn.subVectors(this.origin,t);const c=a*this.direction.dot(lr.crossVectors(Kn,lr));if(c<0)return null;const l=a*this.direction.dot(So.cross(Kn));if(l<0||c+l>o)return null;const h=-a*Kn.dot(bo);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ce{constructor(t,e,n,s,r,o,a,c,l,h,u,f,d,m,_,g){ce.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,h,u,f,d,m,_,g)}set(t,e,n,s,r,o,a,c,l,h,u,f,d,m,_,g){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=m,p[11]=_,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ce().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/Vi.setFromMatrixColumn(t,0).length(),r=1/Vi.setFromMatrixColumn(t,1).length(),o=1/Vi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const f=o*h,d=o*u,m=a*h,_=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=d+m*l,e[5]=f-_*l,e[9]=-a*c,e[2]=_-f*l,e[6]=m+d*l,e[10]=o*c}else if(t.order==="YXZ"){const f=c*h,d=c*u,m=l*h,_=l*u;e[0]=f+_*a,e[4]=m*a-d,e[8]=o*l,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-m,e[6]=_+f*a,e[10]=o*c}else if(t.order==="ZXY"){const f=c*h,d=c*u,m=l*h,_=l*u;e[0]=f-_*a,e[4]=-o*u,e[8]=m+d*a,e[1]=d+m*a,e[5]=o*h,e[9]=_-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){const f=o*h,d=o*u,m=a*h,_=a*u;e[0]=c*h,e[4]=m*l-d,e[8]=f*l+_,e[1]=c*u,e[5]=_*l+f,e[9]=d*l-m,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){const f=o*c,d=o*l,m=a*c,_=a*l;e[0]=c*h,e[4]=_-f*u,e[8]=m*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=d*u+m,e[10]=f-_*u}else if(t.order==="XZY"){const f=o*c,d=o*l,m=a*c,_=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=f*u+_,e[5]=o*h,e[9]=d*u-m,e[2]=m*u-d,e[6]=a*h,e[10]=_*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Hf,t,Vf)}lookAt(t,e,n){const s=this.elements;return on.subVectors(t,e),on.lengthSq()===0&&(on.z=1),on.normalize(),Jn.crossVectors(n,on),Jn.lengthSq()===0&&(Math.abs(n.z)===1?on.x+=1e-4:on.z+=1e-4,on.normalize(),Jn.crossVectors(n,on)),Jn.normalize(),hr.crossVectors(on,Jn),s[0]=Jn.x,s[4]=hr.x,s[8]=on.x,s[1]=Jn.y,s[5]=hr.y,s[9]=on.y,s[2]=Jn.z,s[6]=hr.z,s[10]=on.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],d=n[13],m=n[2],_=n[6],g=n[10],p=n[14],T=n[3],E=n[7],y=n[11],I=n[15],A=s[0],R=s[4],D=s[8],b=s[12],M=s[1],P=s[5],F=s[9],B=s[13],W=s[2],J=s[6],X=s[10],Q=s[14],V=s[3],ct=s[7],_t=s[11],wt=s[15];return r[0]=o*A+a*M+c*W+l*V,r[4]=o*R+a*P+c*J+l*ct,r[8]=o*D+a*F+c*X+l*_t,r[12]=o*b+a*B+c*Q+l*wt,r[1]=h*A+u*M+f*W+d*V,r[5]=h*R+u*P+f*J+d*ct,r[9]=h*D+u*F+f*X+d*_t,r[13]=h*b+u*B+f*Q+d*wt,r[2]=m*A+_*M+g*W+p*V,r[6]=m*R+_*P+g*J+p*ct,r[10]=m*D+_*F+g*X+p*_t,r[14]=m*b+_*B+g*Q+p*wt,r[3]=T*A+E*M+y*W+I*V,r[7]=T*R+E*P+y*J+I*ct,r[11]=T*D+E*F+y*X+I*_t,r[15]=T*b+E*B+y*Q+I*wt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],f=t[10],d=t[14],m=t[3],_=t[7],g=t[11],p=t[15];return m*(+r*c*u-s*l*u-r*a*f+n*l*f+s*a*d-n*c*d)+_*(+e*c*d-e*l*f+r*o*f-s*o*d+s*l*h-r*c*h)+g*(+e*l*u-e*a*d-r*o*u+n*o*d+r*a*h-n*l*h)+p*(-s*a*h-e*c*u+e*a*f+s*o*u-n*o*f+n*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],f=t[10],d=t[11],m=t[12],_=t[13],g=t[14],p=t[15],T=u*g*l-_*f*l+_*c*d-a*g*d-u*c*p+a*f*p,E=m*f*l-h*g*l-m*c*d+o*g*d+h*c*p-o*f*p,y=h*_*l-m*u*l+m*a*d-o*_*d-h*a*p+o*u*p,I=m*u*c-h*_*c-m*a*f+o*_*f+h*a*g-o*u*g,A=e*T+n*E+s*y+r*I;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const R=1/A;return t[0]=T*R,t[1]=(_*f*r-u*g*r-_*s*d+n*g*d+u*s*p-n*f*p)*R,t[2]=(a*g*r-_*c*r+_*s*l-n*g*l-a*s*p+n*c*p)*R,t[3]=(u*c*r-a*f*r-u*s*l+n*f*l+a*s*d-n*c*d)*R,t[4]=E*R,t[5]=(h*g*r-m*f*r+m*s*d-e*g*d-h*s*p+e*f*p)*R,t[6]=(m*c*r-o*g*r-m*s*l+e*g*l+o*s*p-e*c*p)*R,t[7]=(o*f*r-h*c*r+h*s*l-e*f*l-o*s*d+e*c*d)*R,t[8]=y*R,t[9]=(m*u*r-h*_*r-m*n*d+e*_*d+h*n*p-e*u*p)*R,t[10]=(o*_*r-m*a*r+m*n*l-e*_*l-o*n*p+e*a*p)*R,t[11]=(h*a*r-o*u*r-h*n*l+e*u*l+o*n*d-e*a*d)*R,t[12]=I*R,t[13]=(h*_*s-m*u*s+m*n*f-e*_*f-h*n*g+e*u*g)*R,t[14]=(m*a*s-o*_*s-m*n*c+e*_*c+o*n*g-e*a*g)*R,t[15]=(o*u*s-h*a*s+h*n*c-e*u*c-o*n*f+e*a*f)*R,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,u=a+a,f=r*l,d=r*h,m=r*u,_=o*h,g=o*u,p=a*u,T=c*l,E=c*h,y=c*u,I=n.x,A=n.y,R=n.z;return s[0]=(1-(_+p))*I,s[1]=(d+y)*I,s[2]=(m-E)*I,s[3]=0,s[4]=(d-y)*A,s[5]=(1-(f+p))*A,s[6]=(g+T)*A,s[7]=0,s[8]=(m+E)*R,s[9]=(g-T)*R,s[10]=(1-(f+_))*R,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=Vi.set(s[0],s[1],s[2]).length();const o=Vi.set(s[4],s[5],s[6]).length(),a=Vi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],yn.copy(this);const l=1/r,h=1/o,u=1/a;return yn.elements[0]*=l,yn.elements[1]*=l,yn.elements[2]*=l,yn.elements[4]*=h,yn.elements[5]*=h,yn.elements[6]*=h,yn.elements[8]*=u,yn.elements[9]*=u,yn.elements[10]*=u,e.setFromRotationMatrix(yn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Vn){const c=this.elements,l=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),f=(n+s)/(n-s);let d,m;if(a===Vn)d=-(o+r)/(o-r),m=-2*o*r/(o-r);else if(a===Jr)d=-o/(o-r),m=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=d,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Vn){const c=this.elements,l=1/(e-t),h=1/(n-s),u=1/(o-r),f=(e+t)*l,d=(n+s)*h;let m,_;if(a===Vn)m=(o+r)*u,_=-2*u;else if(a===Jr)m=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-d,c[2]=0,c[6]=0,c[10]=_,c[14]=-m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Vi=new S,yn=new ce,Hf=new S(0,0,0),Vf=new S(1,1,1),Jn=new S,hr=new S,on=new S,pl=new ce,ml=new In;class wn{constructor(t=0,e=0,n=0,s=wn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(Vt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Vt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Vt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Vt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Vt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-Vt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return pl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(pl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ml.setFromEuler(this),this.setFromQuaternion(ml,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}wn.DEFAULT_ORDER="XYZ";class Cc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Wf=0;const gl=new S,Wi=new In,Nn=new ce,ur=new S,Cs=new S,Xf=new S,$f=new In,_l=new S(1,0,0),xl=new S(0,1,0),vl=new S(0,0,1),yl={type:"added"},qf={type:"removed"},Xi={type:"childadded",child:null},To={type:"childremoved",child:null};class De extends _s{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Wf++}),this.uuid=Wn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=De.DEFAULT_UP.clone();const t=new S,e=new wn,n=new In,s=new S(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ce},normalMatrix:{value:new kt}}),this.matrix=new ce,this.matrixWorld=new ce,this.matrixAutoUpdate=De.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=De.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Cc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Wi.setFromAxisAngle(t,e),this.quaternion.multiply(Wi),this}rotateOnWorldAxis(t,e){return Wi.setFromAxisAngle(t,e),this.quaternion.premultiply(Wi),this}rotateX(t){return this.rotateOnAxis(_l,t)}rotateY(t){return this.rotateOnAxis(xl,t)}rotateZ(t){return this.rotateOnAxis(vl,t)}translateOnAxis(t,e){return gl.copy(t).applyQuaternion(this.quaternion),this.position.add(gl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(_l,t)}translateY(t){return this.translateOnAxis(xl,t)}translateZ(t){return this.translateOnAxis(vl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Nn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ur.copy(t):ur.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Cs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Nn.lookAt(Cs,ur,this.up):Nn.lookAt(ur,Cs,this.up),this.quaternion.setFromRotationMatrix(Nn),s&&(Nn.extractRotation(s.matrixWorld),Wi.setFromRotationMatrix(Nn),this.quaternion.premultiply(Wi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(yl),Xi.child=t,this.dispatchEvent(Xi),Xi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(qf),To.child=t,this.dispatchEvent(To),To.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Nn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Nn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Nn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(yl),Xi.child=t,this.dispatchEvent(Xi),Xi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Cs,t,Xf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Cs,$f,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),m=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=s,n;function o(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}De.DEFAULT_UP=new S(0,1,0);De.DEFAULT_MATRIX_AUTO_UPDATE=!0;De.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Mn=new S,Fn=new S,Eo=new S,Bn=new S,$i=new S,qi=new S,Ml=new S,wo=new S,Co=new S,Ao=new S,Ro=new de,Po=new de,Io=new de;class gn{constructor(t=new S,e=new S,n=new S){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Mn.subVectors(t,e),s.cross(Mn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Mn.subVectors(s,e),Fn.subVectors(n,e),Eo.subVectors(t,e);const o=Mn.dot(Mn),a=Mn.dot(Fn),c=Mn.dot(Eo),l=Fn.dot(Fn),h=Fn.dot(Eo),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;const f=1/u,d=(l*c-a*h)*f,m=(o*h-a*c)*f;return r.set(1-d-m,m,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Bn)===null?!1:Bn.x>=0&&Bn.y>=0&&Bn.x+Bn.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,Bn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Bn.x),c.addScaledVector(o,Bn.y),c.addScaledVector(a,Bn.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return Ro.setScalar(0),Po.setScalar(0),Io.setScalar(0),Ro.fromBufferAttribute(t,e),Po.fromBufferAttribute(t,n),Io.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Ro,r.x),o.addScaledVector(Po,r.y),o.addScaledVector(Io,r.z),o}static isFrontFacing(t,e,n,s){return Mn.subVectors(n,e),Fn.subVectors(t,e),Mn.cross(Fn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Mn.subVectors(this.c,this.b),Fn.subVectors(this.a,this.b),Mn.cross(Fn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return gn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return gn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return gn.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return gn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return gn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;$i.subVectors(s,n),qi.subVectors(r,n),wo.subVectors(t,n);const c=$i.dot(wo),l=qi.dot(wo);if(c<=0&&l<=0)return e.copy(n);Co.subVectors(t,s);const h=$i.dot(Co),u=qi.dot(Co);if(h>=0&&u<=h)return e.copy(s);const f=c*u-h*l;if(f<=0&&c>=0&&h<=0)return o=c/(c-h),e.copy(n).addScaledVector($i,o);Ao.subVectors(t,r);const d=$i.dot(Ao),m=qi.dot(Ao);if(m>=0&&d<=m)return e.copy(r);const _=d*l-c*m;if(_<=0&&l>=0&&m<=0)return a=l/(l-m),e.copy(n).addScaledVector(qi,a);const g=h*m-d*u;if(g<=0&&u-h>=0&&d-m>=0)return Ml.subVectors(r,s),a=(u-h)/(u-h+(d-m)),e.copy(s).addScaledVector(Ml,a);const p=1/(g+_+f);return o=_*p,a=f*p,e.copy(n).addScaledVector($i,o).addScaledVector(qi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const zh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Zn={h:0,s:0,l:0},dr={h:0,s:0,l:0};function Lo(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class zt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=cn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=ne.workingColorSpace){return this.r=t,this.g=e,this.b=n,ne.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=ne.workingColorSpace){if(t=Tc(t,1),e=Vt(e,0,1),n=Vt(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Lo(o,r,t+1/3),this.g=Lo(o,r,t),this.b=Lo(o,r,t-1/3)}return ne.toWorkingColorSpace(this,s),this}setStyle(t,e=cn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=cn){const n=zh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Xn(t.r),this.g=Xn(t.g),this.b=Xn(t.b),this}copyLinearToSRGB(t){return this.r=as(t.r),this.g=as(t.g),this.b=as(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=cn){return ne.fromWorkingColorSpace(Xe.copy(this),t),Math.round(Vt(Xe.r*255,0,255))*65536+Math.round(Vt(Xe.g*255,0,255))*256+Math.round(Vt(Xe.b*255,0,255))}getHexString(t=cn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.fromWorkingColorSpace(Xe.copy(this),e);const n=Xe.r,s=Xe.g,r=Xe.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let c,l;const h=(a+o)/2;if(a===o)c=0,l=0;else{const u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ne.workingColorSpace){return ne.fromWorkingColorSpace(Xe.copy(this),e),t.r=Xe.r,t.g=Xe.g,t.b=Xe.b,t}getStyle(t=cn){ne.fromWorkingColorSpace(Xe.copy(this),t);const e=Xe.r,n=Xe.g,s=Xe.b;return t!==cn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Zn),this.setHSL(Zn.h+t,Zn.s+e,Zn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Zn),t.getHSL(dr);const n=Hs(Zn.h,dr.h,e),s=Hs(Zn.s,dr.s,e),r=Hs(Zn.l,dr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Xe=new zt;zt.NAMES=zh;let Yf=0;class hi extends _s{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Yf++}),this.uuid=Wn(),this.name="",this.type="Material",this.blending=rs,this.side=ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=la,this.blendDst=ha,this.blendEquation=Mi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new zt(0,0,0),this.blendAlpha=0,this.depthFunc=hs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=al,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Bi,this.stencilZFail=Bi,this.stencilZPass=Bi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==rs&&(n.blending=this.blending),this.side!==ci&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==la&&(n.blendSrc=this.blendSrc),this.blendDst!==ha&&(n.blendDst=this.blendDst),this.blendEquation!==Mi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==hs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==al&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Bi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Bi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Bi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class It extends hi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new zt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=mc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Re=new S,fr=new at;let jf=0;class sn{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:jf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=qa,this.updateRanges=[],this.gpuType=Pn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)fr.fromBufferAttribute(this,e),fr.applyMatrix3(t),this.setXY(e,fr.x,fr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix3(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix4(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyNormalMatrix(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.transformDirection(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Sn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=he(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Sn(e,this.array)),e}setX(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Sn(e,this.array)),e}setY(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Sn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Sn(e,this.array)),e}setW(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),n=he(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),n=he(n,this.array),s=he(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),n=he(n,this.array),s=he(s,this.array),r=he(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==qa&&(t.usage=this.usage),t}}class Gh extends sn{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Hh extends sn{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class re extends sn{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Kf=0;const mn=new ce,Do=new De,Yi=new S,an=new Li,As=new Li,ke=new S;class Ue extends _s{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Kf++}),this.uuid=Wn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Bh(t)?Hh:Gh)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new kt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return mn.makeRotationFromQuaternion(t),this.applyMatrix4(mn),this}rotateX(t){return mn.makeRotationX(t),this.applyMatrix4(mn),this}rotateY(t){return mn.makeRotationY(t),this.applyMatrix4(mn),this}rotateZ(t){return mn.makeRotationZ(t),this.applyMatrix4(mn),this}translate(t,e,n){return mn.makeTranslation(t,e,n),this.applyMatrix4(mn),this}scale(t,e,n){return mn.makeScale(t,e,n),this.applyMatrix4(mn),this}lookAt(t){return Do.lookAt(t),Do.updateMatrix(),this.applyMatrix4(Do.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Yi).negate(),this.translate(Yi.x,Yi.y,Yi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new re(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Li);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new S(-1/0,-1/0,-1/0),new S(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];an.setFromBufferAttribute(r),this.morphTargetsRelative?(ke.addVectors(this.boundingBox.min,an.min),this.boundingBox.expandByPoint(ke),ke.addVectors(this.boundingBox.max,an.max),this.boundingBox.expandByPoint(ke)):(this.boundingBox.expandByPoint(an.min),this.boundingBox.expandByPoint(an.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new xs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new S,1/0);return}if(t){const n=this.boundingSphere.center;if(an.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];As.setFromBufferAttribute(a),this.morphTargetsRelative?(ke.addVectors(an.min,As.min),an.expandByPoint(ke),ke.addVectors(an.max,As.max),an.expandByPoint(ke)):(an.expandByPoint(As.min),an.expandByPoint(As.max))}an.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)ke.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(ke));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)ke.fromBufferAttribute(a,l),c&&(Yi.fromBufferAttribute(t,l),ke.add(Yi)),s=Math.max(s,n.distanceToSquared(ke))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new sn(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],c=[];for(let D=0;D<n.count;D++)a[D]=new S,c[D]=new S;const l=new S,h=new S,u=new S,f=new at,d=new at,m=new at,_=new S,g=new S;function p(D,b,M){l.fromBufferAttribute(n,D),h.fromBufferAttribute(n,b),u.fromBufferAttribute(n,M),f.fromBufferAttribute(r,D),d.fromBufferAttribute(r,b),m.fromBufferAttribute(r,M),h.sub(l),u.sub(l),d.sub(f),m.sub(f);const P=1/(d.x*m.y-m.x*d.y);isFinite(P)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-d.y).multiplyScalar(P),g.copy(u).multiplyScalar(d.x).addScaledVector(h,-m.x).multiplyScalar(P),a[D].add(_),a[b].add(_),a[M].add(_),c[D].add(g),c[b].add(g),c[M].add(g))}let T=this.groups;T.length===0&&(T=[{start:0,count:t.count}]);for(let D=0,b=T.length;D<b;++D){const M=T[D],P=M.start,F=M.count;for(let B=P,W=P+F;B<W;B+=3)p(t.getX(B+0),t.getX(B+1),t.getX(B+2))}const E=new S,y=new S,I=new S,A=new S;function R(D){I.fromBufferAttribute(s,D),A.copy(I);const b=a[D];E.copy(b),E.sub(I.multiplyScalar(I.dot(b))).normalize(),y.crossVectors(A,b);const P=y.dot(c[D])<0?-1:1;o.setXYZW(D,E.x,E.y,E.z,P)}for(let D=0,b=T.length;D<b;++D){const M=T[D],P=M.start,F=M.count;for(let B=P,W=P+F;B<W;B+=3)R(t.getX(B+0)),R(t.getX(B+1)),R(t.getX(B+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new sn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);const s=new S,r=new S,o=new S,a=new S,c=new S,l=new S,h=new S,u=new S;if(t)for(let f=0,d=t.count;f<d;f+=3){const m=t.getX(f+0),_=t.getX(f+1),g=t.getX(f+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,g),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,m),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),a.add(h),c.add(h),l.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ke.fromBufferAttribute(t,e),ke.normalize(),t.setXYZ(e,ke.x,ke.y,ke.z)}toNonIndexed(){function t(a,c){const l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h);let d=0,m=0;for(let _=0,g=c.length;_<g;_++){a.isInterleavedBufferAttribute?d=c[_]*a.data.stride+a.offset:d=c[_]*h;for(let p=0;p<h;p++)f[m++]=l[d++]}return new sn(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ue,n=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,n);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){const f=l[h],d=t(f,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){const d=l[u];h.push(d.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(e))}const r=t.morphAttributes;for(const l in r){const h=[],u=r[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,h=o.length;l<h;l++){const u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Sl=new ce,mi=new wc,pr=new xs,bl=new S,mr=new S,gr=new S,_r=new S,Uo=new S,xr=new S,Tl=new S,vr=new S;class C extends De{constructor(t=new Ue,e=new It){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){xr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=a[c],u=r[c];h!==0&&(Uo.fromBufferAttribute(u,t),o?xr.addScaledVector(Uo,h):xr.addScaledVector(Uo.sub(e),h))}e.add(xr)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),pr.copy(n.boundingSphere),pr.applyMatrix4(r),mi.copy(t.ray).recast(t.near),!(pr.containsPoint(mi.origin)===!1&&(mi.intersectSphere(pr,bl)===null||mi.origin.distanceToSquared(bl)>(t.far-t.near)**2))&&(Sl.copy(r).invert(),mi.copy(t.ray).applyMatrix4(Sl),!(n.boundingBox!==null&&mi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,mi)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,_=f.length;m<_;m++){const g=f[m],p=o[g.materialIndex],T=Math.max(g.start,d.start),E=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let y=T,I=E;y<I;y+=3){const A=a.getX(y),R=a.getX(y+1),D=a.getX(y+2);s=yr(this,p,t,n,l,h,u,A,R,D),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const m=Math.max(0,d.start),_=Math.min(a.count,d.start+d.count);for(let g=m,p=_;g<p;g+=3){const T=a.getX(g),E=a.getX(g+1),y=a.getX(g+2);s=yr(this,o,t,n,l,h,u,T,E,y),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let m=0,_=f.length;m<_;m++){const g=f[m],p=o[g.materialIndex],T=Math.max(g.start,d.start),E=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let y=T,I=E;y<I;y+=3){const A=y,R=y+1,D=y+2;s=yr(this,p,t,n,l,h,u,A,R,D),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const m=Math.max(0,d.start),_=Math.min(c.count,d.start+d.count);for(let g=m,p=_;g<p;g+=3){const T=g,E=g+1,y=g+2;s=yr(this,o,t,n,l,h,u,T,E,y),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}}function Jf(i,t,e,n,s,r,o,a){let c;if(t.side===nn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===ci,a),c===null)return null;vr.copy(a),vr.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(vr);return l<e.near||l>e.far?null:{distance:l,point:vr.clone(),object:i}}function yr(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,mr),i.getVertexPosition(c,gr),i.getVertexPosition(l,_r);const h=Jf(i,t,e,n,mr,gr,_r,Tl);if(h){const u=new S;gn.getBarycoord(Tl,mr,gr,_r,u),s&&(h.uv=gn.getInterpolatedAttribute(s,a,c,l,u,new at)),r&&(h.uv1=gn.getInterpolatedAttribute(r,a,c,l,u,new at)),o&&(h.normal=gn.getInterpolatedAttribute(o,a,c,l,u,new S),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const f={a,b:c,c:l,normal:new S,materialIndex:0};gn.getNormal(mr,gr,_r,f.normal),h.face=f,h.barycoord=u}return h}class Xt extends Ue{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],h=[],u=[];let f=0,d=0;m("z","y","x",-1,-1,n,e,t,o,r,0),m("z","y","x",1,-1,n,e,-t,o,r,1),m("x","z","y",1,1,t,n,e,s,o,2),m("x","z","y",1,-1,t,n,-e,s,o,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new re(l,3)),this.setAttribute("normal",new re(h,3)),this.setAttribute("uv",new re(u,2));function m(_,g,p,T,E,y,I,A,R,D,b){const M=y/R,P=I/D,F=y/2,B=I/2,W=A/2,J=R+1,X=D+1;let Q=0,V=0;const ct=new S;for(let _t=0;_t<X;_t++){const wt=_t*P-B;for(let $t=0;$t<J;$t++){const fe=$t*M-F;ct[_]=fe*T,ct[g]=wt*E,ct[p]=W,l.push(ct.x,ct.y,ct.z),ct[_]=0,ct[g]=0,ct[p]=A>0?1:-1,h.push(ct.x,ct.y,ct.z),u.push($t/R),u.push(1-_t/D),Q+=1}}for(let _t=0;_t<D;_t++)for(let wt=0;wt<R;wt++){const $t=f+wt+J*_t,fe=f+wt+J*(_t+1),q=f+(wt+1)+J*(_t+1),nt=f+(wt+1)+J*_t;c.push($t,fe,nt),c.push(fe,q,nt),V+=6}a.addGroup(d,V,b),d+=V,f+=Q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Xt(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function gs(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ze(i){const t={};for(let e=0;e<i.length;e++){const n=gs(i[e]);for(const s in n)t[s]=n[s]}return t}function Zf(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Vh(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ne.workingColorSpace}const Qf={clone:gs,merge:Ze};var tp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ep=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class li extends hi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=tp,this.fragmentShader=ep,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=gs(t.uniforms),this.uniformsGroups=Zf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Wh extends De{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ce,this.projectionMatrix=new ce,this.projectionMatrixInverse=new ce,this.coordinateSystem=Vn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Qn=new S,El=new at,wl=new at;class ln extends Wh{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ys*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Gs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ys*2*Math.atan(Math.tan(Gs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Qn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Qn.x,Qn.y).multiplyScalar(-t/Qn.z),Qn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Qn.x,Qn.y).multiplyScalar(-t/Qn.z)}getViewSize(t,e){return this.getViewBounds(t,El,wl),e.subVectors(wl,El)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Gs*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ji=-90,Ki=1;class np extends De{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new ln(ji,Ki,t,e);s.layers=this.layers,this.add(s);const r=new ln(ji,Ki,t,e);r.layers=this.layers,this.add(r);const o=new ln(ji,Ki,t,e);o.layers=this.layers,this.add(o);const a=new ln(ji,Ki,t,e);a.layers=this.layers,this.add(a);const c=new ln(ji,Ki,t,e);c.layers=this.layers,this.add(c);const l=new ln(ji,Ki,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(const l of e)this.remove(l);if(t===Vn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Jr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class Xh extends Le{constructor(t,e,n,s,r,o,a,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:us,super(t,e,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class ip extends Ii{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Xh(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Te}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Xt(5,5,5),r=new li({name:"CubemapFromEquirect",uniforms:gs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:nn,blending:ri});r.uniforms.tEquirect.value=e;const o=new C(s,r),a=e.minFilter;return e.minFilter===Hn&&(e.minFilter=Te),new np(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}class it extends De{constructor(){super(),this.isGroup=!0,this.type="Group"}}const sp={type:"move"};class Oo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new it,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new it,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new S,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new S),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new it,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new S,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new S),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,n),p=this._getHandJoint(l,_);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,m=.005;l.inputState.pinching&&f>d+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(sp)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new it;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Ac{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new zt(t),this.density=e}clone(){return new Ac(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class rp extends De{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new wn,this.environmentIntensity=1,this.environmentRotation=new wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class op{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=qa,this.updateRanges=[],this.version=0,this.uuid=Wn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Wn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Wn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Ke=new S;class Zr{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ke.fromBufferAttribute(this,e),Ke.applyMatrix4(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ke.fromBufferAttribute(this,e),Ke.applyNormalMatrix(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ke.fromBufferAttribute(this,e),Ke.transformDirection(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Sn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=he(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Sn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Sn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Sn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Sn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),n=he(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),n=he(n,this.array),s=he(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),n=he(n,this.array),s=he(s,this.array),r=he(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new sn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Zr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Rc extends hi{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new zt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Ji;const Rs=new S,Zi=new S,Qi=new S,ts=new at,Ps=new at,$h=new ce,Mr=new S,Is=new S,Sr=new S,Cl=new at,No=new at,Al=new at;class qh extends De{constructor(t=new Rc){if(super(),this.isSprite=!0,this.type="Sprite",Ji===void 0){Ji=new Ue;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new op(e,5);Ji.setIndex([0,1,2,0,2,3]),Ji.setAttribute("position",new Zr(n,3,0,!1)),Ji.setAttribute("uv",new Zr(n,2,3,!1))}this.geometry=Ji,this.material=t,this.center=new at(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Zi.setFromMatrixScale(this.matrixWorld),$h.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Qi.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Zi.multiplyScalar(-Qi.z);const n=this.material.rotation;let s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));const o=this.center;br(Mr.set(-.5,-.5,0),Qi,o,Zi,s,r),br(Is.set(.5,-.5,0),Qi,o,Zi,s,r),br(Sr.set(.5,.5,0),Qi,o,Zi,s,r),Cl.set(0,0),No.set(1,0),Al.set(1,1);let a=t.ray.intersectTriangle(Mr,Is,Sr,!1,Rs);if(a===null&&(br(Is.set(-.5,.5,0),Qi,o,Zi,s,r),No.set(0,1),a=t.ray.intersectTriangle(Mr,Sr,Is,!1,Rs),a===null))return;const c=t.ray.origin.distanceTo(Rs);c<t.near||c>t.far||e.push({distance:c,point:Rs.clone(),uv:gn.getInterpolation(Rs,Mr,Is,Sr,Cl,No,Al,new at),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function br(i,t,e,n,s,r){ts.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Ps.x=r*ts.x-s*ts.y,Ps.y=s*ts.x+r*ts.y):Ps.copy(ts),i.copy(t),i.x+=Ps.x,i.y+=Ps.y,i.applyMatrix4($h)}class ap extends Le{constructor(t=null,e=1,n=1,s,r,o,a,c,l=un,h=un,u,f){super(null,o,a,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Rl extends sn{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const es=new ce,Pl=new ce,Tr=[],Il=new Li,cp=new ce,Ls=new C,Ds=new xs;class lp extends C{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Rl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,cp)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Li),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,es),Il.copy(t.boundingBox).applyMatrix4(es),this.boundingBox.union(Il)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new xs),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,es),Ds.copy(t.boundingSphere).applyMatrix4(es),this.boundingSphere.union(Ds)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(Ls.geometry=this.geometry,Ls.material=this.material,Ls.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ds.copy(this.boundingSphere),Ds.applyMatrix4(n),t.ray.intersectsSphere(Ds)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,es),Pl.multiplyMatrices(n,es),Ls.matrixWorld=Pl,Ls.raycast(t,Tr);for(let o=0,a=Tr.length;o<a;o++){const c=Tr[o];c.instanceId=r,c.object=this,e.push(c)}Tr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Rl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ap(new Float32Array(s*this.count),s,this.count,vc,Pn));const r=this.morphTexture.source.data.data;let o=0;for(let l=0;l<n.length;l++)o+=n[l];const a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Fo=new S,hp=new S,up=new kt;class ni{constructor(t=new S(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Fo.subVectors(n,e).cross(hp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Fo),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||up.getNormalMatrix(t),s=this.coplanarPoint(Fo).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const gi=new xs,Er=new S;class Pc{constructor(t=new ni,e=new ni,n=new ni,s=new ni,r=new ni,o=new ni){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Vn){const n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],u=s[6],f=s[7],d=s[8],m=s[9],_=s[10],g=s[11],p=s[12],T=s[13],E=s[14],y=s[15];if(n[0].setComponents(c-r,f-l,g-d,y-p).normalize(),n[1].setComponents(c+r,f+l,g+d,y+p).normalize(),n[2].setComponents(c+o,f+h,g+m,y+T).normalize(),n[3].setComponents(c-o,f-h,g-m,y-T).normalize(),n[4].setComponents(c-a,f-u,g-_,y-E).normalize(),e===Vn)n[5].setComponents(c+a,f+u,g+_,y+E).normalize();else if(e===Jr)n[5].setComponents(a,u,_,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),gi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),gi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(gi)}intersectsSprite(t){return gi.center.set(0,0,0),gi.radius=.7071067811865476,gi.applyMatrix4(t.matrixWorld),this.intersectsSphere(gi)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Er.x=s.normal.x>0?t.max.x:t.min.x,Er.y=s.normal.y>0?t.max.y:t.min.y,Er.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Er)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Yh extends hi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new zt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Ll=new ce,Ya=new wc,wr=new xs,Cr=new S;class dp extends De{constructor(t=new Ue,e=new Yh){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),wr.copy(n.boundingSphere),wr.applyMatrix4(s),wr.radius+=r,t.ray.intersectsSphere(wr)===!1)return;Ll.copy(s).invert(),Ya.copy(t.ray).applyMatrix4(Ll);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){const f=Math.max(0,o.start),d=Math.min(l.count,o.start+o.count);for(let m=f,_=d;m<_;m++){const g=l.getX(m);Cr.fromBufferAttribute(u,g),Dl(Cr,g,c,s,t,e,this)}}else{const f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let m=f,_=d;m<_;m++)Cr.fromBufferAttribute(u,m),Dl(Cr,m,c,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Dl(i,t,e,n,s,r,o){const a=Ya.distanceSqToPoint(i);if(a<e){const c=new S;Ya.closestPointToPoint(i,c),c.applyMatrix4(n);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}class Cn extends Le{constructor(t,e,n,s,r,o,a,c,l){super(t,e,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class jh extends Le{constructor(t,e,n,s,r,o,a,c,l,h=os){if(h!==os&&h!==ps)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===os&&(n=Pi),n===void 0&&h===ps&&(n=fs),super(null,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:un,this.minFilter=c!==void 0?c:un,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ec(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Ln{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let s=0;const r=n.length;let o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);const h=n[s],f=n[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new at:new S);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new S,s=[],r=[],o=[],a=new S,c=new ce;for(let d=0;d<=t;d++){const m=d/t;s[d]=this.getTangentAt(m,new S)}r[0]=new S,o[0]=new S;let l=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();const m=Math.acos(Vt(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(a,m))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(Vt(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let m=1;m<=t;m++)r[m].applyMatrix4(c.makeRotationAxis(s[m],d*m)),o[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Ic extends Ln{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new at){const n=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=c-this.aX,d=l-this.aY;c=f*h-d*u+this.aX,l=f*u+d*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class fp extends Ic{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function Lc(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,u){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,d=(a-o)/h-(c-o)/(h+u)+(c-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){const o=r*r,a=o*r;return i+t*r+e*o+n*a}}}const Ar=new S,Bo=new Lc,ko=new Lc,zo=new Lc;class ja extends Ln{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new S){const n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Ar.subVectors(s[0],s[1]).add(s[0]),l=Ar);const u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Ar.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ar),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let m=Math.pow(l.distanceToSquared(u),d),_=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(h),d);_<1e-4&&(_=1),m<1e-4&&(m=_),g<1e-4&&(g=_),Bo.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,m,_,g),ko.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,m,_,g),zo.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,m,_,g)}else this.curveType==="catmullrom"&&(Bo.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),ko.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),zo.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(Bo.calc(c),ko.calc(c),zo.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new S().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Ul(i,t,e,n,s){const r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function pp(i,t){const e=1-i;return e*e*t}function mp(i,t){return 2*(1-i)*i*t}function gp(i,t){return i*i*t}function Vs(i,t,e,n){return pp(i,t)+mp(i,e)+gp(i,n)}function _p(i,t){const e=1-i;return e*e*e*t}function xp(i,t){const e=1-i;return 3*e*e*i*t}function vp(i,t){return 3*(1-i)*i*i*t}function yp(i,t){return i*i*i*t}function Ws(i,t,e,n,s){return _p(i,t)+xp(i,e)+vp(i,n)+yp(i,s)}class Kh extends Ln{constructor(t=new at,e=new at,n=new at,s=new at){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new at){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ws(t,s.x,r.x,o.x,a.x),Ws(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Mp extends Ln{constructor(t=new S,e=new S,n=new S,s=new S){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new S){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ws(t,s.x,r.x,o.x,a.x),Ws(t,s.y,r.y,o.y,a.y),Ws(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Jh extends Ln{constructor(t=new at,e=new at){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new at){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new at){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Sp extends Ln{constructor(t=new S,e=new S){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new S){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new S){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Zh extends Ln{constructor(t=new at,e=new at,n=new at){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new at){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Vs(t,s.x,r.x,o.x),Vs(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Qh extends Ln{constructor(t=new S,e=new S,n=new S){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new S){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Vs(t,s.x,r.x,o.x),Vs(t,s.y,r.y,o.y),Vs(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class tu extends Ln{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new at){const n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(Ul(a,c.x,l.x,h.x,u.x),Ul(a,c.y,l.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new at().fromArray(s))}return this}}var Ka=Object.freeze({__proto__:null,ArcCurve:fp,CatmullRomCurve3:ja,CubicBezierCurve:Kh,CubicBezierCurve3:Mp,EllipseCurve:Ic,LineCurve:Jh,LineCurve3:Sp,QuadraticBezierCurve:Zh,QuadraticBezierCurve3:Qh,SplineCurve:tu});class bp extends Ln{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ka[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){const h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new Ka[s.type]().fromJSON(s))}return this}}class Tp extends bp{constructor(t){super(),this.type="Path",this.currentPoint=new at,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Jh(this.currentPoint.clone(),new at(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new Zh(this.currentPoint.clone(),new at(t,e),new at(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){const a=new Kh(this.currentPoint.clone(),new at(t,e),new at(n,s),new at(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new tu(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,s,r,o,a,c),this}absellipse(t,e,n,s,r,o,a,c){const l=new Ic(t,e,n,s,r,o,a,c);if(this.curves.length>0){const u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Dc extends Ue{constructor(t=[new at(0,-.5),new at(.5,0),new at(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Vt(s,0,Math.PI*2);const r=[],o=[],a=[],c=[],l=[],h=1/e,u=new S,f=new at,d=new S,m=new S,_=new S;let g=0,p=0;for(let T=0;T<=t.length-1;T++)switch(T){case 0:g=t[T+1].x-t[T].x,p=t[T+1].y-t[T].y,d.x=p*1,d.y=-g,d.z=p*0,_.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:c.push(_.x,_.y,_.z);break;default:g=t[T+1].x-t[T].x,p=t[T+1].y-t[T].y,d.x=p*1,d.y=-g,d.z=p*0,m.copy(d),d.x+=_.x,d.y+=_.y,d.z+=_.z,d.normalize(),c.push(d.x,d.y,d.z),_.copy(m)}for(let T=0;T<=e;T++){const E=n+T*h*s,y=Math.sin(E),I=Math.cos(E);for(let A=0;A<=t.length-1;A++){u.x=t[A].x*y,u.y=t[A].y,u.z=t[A].x*I,o.push(u.x,u.y,u.z),f.x=T/e,f.y=A/(t.length-1),a.push(f.x,f.y);const R=c[3*A+0]*y,D=c[3*A+1],b=c[3*A+0]*I;l.push(R,D,b)}}for(let T=0;T<e;T++)for(let E=0;E<t.length-1;E++){const y=E+T*t.length,I=y,A=y+t.length,R=y+t.length+1,D=y+1;r.push(I,A,D),r.push(R,D,A)}this.setIndex(r),this.setAttribute("position",new re(o,3)),this.setAttribute("uv",new re(a,2)),this.setAttribute("normal",new re(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Dc(t.points,t.segments,t.phiStart,t.phiLength)}}class Jt extends Dc{constructor(t=1,e=1,n=4,s=8){const r=new Tp;r.absarc(0,-e/2,t,Math.PI*1.5,0),r.absarc(0,e/2,t,0,Math.PI*.5),super(r.getPoints(n),s),this.type="CapsuleGeometry",this.parameters={radius:t,length:e,capSegments:n,radialSegments:s}}static fromJSON(t){return new Jt(t.radius,t.length,t.capSegments,t.radialSegments)}}class vs extends Ue{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],c=[],l=new S,h=new at;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){const d=n+u/e*s;l.x=t*Math.cos(d),l.y=t*Math.sin(d),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[f]/t+1)/2,h.y=(o[f+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new re(o,3)),this.setAttribute("normal",new re(a,3)),this.setAttribute("uv",new re(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new vs(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Ce extends Ue{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],f=[],d=[];let m=0;const _=[],g=n/2;let p=0;T(),o===!1&&(t>0&&E(!0),e>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new re(u,3)),this.setAttribute("normal",new re(f,3)),this.setAttribute("uv",new re(d,2));function T(){const y=new S,I=new S;let A=0;const R=(e-t)/n;for(let D=0;D<=r;D++){const b=[],M=D/r,P=M*(e-t)+t;for(let F=0;F<=s;F++){const B=F/s,W=B*c+a,J=Math.sin(W),X=Math.cos(W);I.x=P*J,I.y=-M*n+g,I.z=P*X,u.push(I.x,I.y,I.z),y.set(J,R,X).normalize(),f.push(y.x,y.y,y.z),d.push(B,1-M),b.push(m++)}_.push(b)}for(let D=0;D<s;D++)for(let b=0;b<r;b++){const M=_[b][D],P=_[b+1][D],F=_[b+1][D+1],B=_[b][D+1];(t>0||b!==0)&&(h.push(M,P,B),A+=3),(e>0||b!==r-1)&&(h.push(P,F,B),A+=3)}l.addGroup(p,A,0),p+=A}function E(y){const I=m,A=new at,R=new S;let D=0;const b=y===!0?t:e,M=y===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,g*M,0),f.push(0,M,0),d.push(.5,.5),m++;const P=m;for(let F=0;F<=s;F++){const W=F/s*c+a,J=Math.cos(W),X=Math.sin(W);R.x=b*X,R.y=g*M,R.z=b*J,u.push(R.x,R.y,R.z),f.push(0,M,0),A.x=J*.5+.5,A.y=X*.5*M+.5,d.push(A.x,A.y),m++}for(let F=0;F<s;F++){const B=I+F,W=P+F;y===!0?h.push(W,W+1,B):h.push(W+1,W,B),D+=3}l.addGroup(p,D,y===!0?1:2),p+=D}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ce(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class pe extends Ce{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new pe(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class qe extends Ue{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=t/a,f=e/c,d=[],m=[],_=[],g=[];for(let p=0;p<h;p++){const T=p*f-o;for(let E=0;E<l;E++){const y=E*u-r;m.push(y,-T,0),_.push(0,0,1),g.push(E/a),g.push(1-p/c)}}for(let p=0;p<c;p++)for(let T=0;T<a;T++){const E=T+l*p,y=T+l*(p+1),I=T+1+l*(p+1),A=T+1+l*p;d.push(E,y,A),d.push(y,I,A)}this.setIndex(d),this.setAttribute("position",new re(m,3)),this.setAttribute("normal",new re(_,3)),this.setAttribute("uv",new re(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new qe(t.width,t.height,t.widthSegments,t.heightSegments)}}class Uc extends Ue{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);const a=[],c=[],l=[],h=[];let u=t;const f=(e-t)/s,d=new S,m=new at;for(let _=0;_<=s;_++){for(let g=0;g<=n;g++){const p=r+g/n*o;d.x=u*Math.cos(p),d.y=u*Math.sin(p),c.push(d.x,d.y,d.z),l.push(0,0,1),m.x=(d.x/e+1)/2,m.y=(d.y/e+1)/2,h.push(m.x,m.y)}u+=f}for(let _=0;_<s;_++){const g=_*(n+1);for(let p=0;p<n;p++){const T=p+g,E=T,y=T+n+1,I=T+n+2,A=T+1;a.push(E,y,A),a.push(y,I,A)}}this.setIndex(a),this.setAttribute("position",new re(c,3)),this.setAttribute("normal",new re(l,3)),this.setAttribute("uv",new re(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Uc(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class K extends Ue{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(o+a,Math.PI);let l=0;const h=[],u=new S,f=new S,d=[],m=[],_=[],g=[];for(let p=0;p<=n;p++){const T=[],E=p/n;let y=0;p===0&&o===0?y=.5/e:p===n&&c===Math.PI&&(y=-.5/e);for(let I=0;I<=e;I++){const A=I/e;u.x=-t*Math.cos(s+A*r)*Math.sin(o+E*a),u.y=t*Math.cos(o+E*a),u.z=t*Math.sin(s+A*r)*Math.sin(o+E*a),m.push(u.x,u.y,u.z),f.copy(u).normalize(),_.push(f.x,f.y,f.z),g.push(A+y,1-E),T.push(l++)}h.push(T)}for(let p=0;p<n;p++)for(let T=0;T<e;T++){const E=h[p][T+1],y=h[p][T],I=h[p+1][T],A=h[p+1][T+1];(p!==0||o>0)&&d.push(E,y,A),(p!==n-1||c<Math.PI)&&d.push(y,I,A)}this.setIndex(d),this.setAttribute("position",new re(m,3)),this.setAttribute("normal",new re(_,3)),this.setAttribute("uv",new re(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new K(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Tn extends Ue{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const o=[],a=[],c=[],l=[],h=new S,u=new S,f=new S;for(let d=0;d<=n;d++)for(let m=0;m<=s;m++){const _=m/s*r,g=d/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(_),u.y=(t+e*Math.cos(g))*Math.sin(_),u.z=e*Math.sin(g),a.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),f.subVectors(u,h).normalize(),c.push(f.x,f.y,f.z),l.push(m/s),l.push(d/n)}for(let d=1;d<=n;d++)for(let m=1;m<=s;m++){const _=(s+1)*d+m-1,g=(s+1)*(d-1)+m-1,p=(s+1)*(d-1)+m,T=(s+1)*d+m;o.push(_,g,T),o.push(g,p,T)}this.setIndex(o),this.setAttribute("position",new re(a,3)),this.setAttribute("normal",new re(c,3)),this.setAttribute("uv",new re(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Tn(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Qr extends Ue{constructor(t=new Qh(new S(-1,-1,0),new S(-1,1,0),new S(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};const o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;const a=new S,c=new S,l=new at;let h=new S;const u=[],f=[],d=[],m=[];_(),this.setIndex(m),this.setAttribute("position",new re(u,3)),this.setAttribute("normal",new re(f,3)),this.setAttribute("uv",new re(d,2));function _(){for(let E=0;E<e;E++)g(E);g(r===!1?e:0),T(),p()}function g(E){h=t.getPointAt(E/e,h);const y=o.normals[E],I=o.binormals[E];for(let A=0;A<=s;A++){const R=A/s*Math.PI*2,D=Math.sin(R),b=-Math.cos(R);c.x=b*y.x+D*I.x,c.y=b*y.y+D*I.y,c.z=b*y.z+D*I.z,c.normalize(),f.push(c.x,c.y,c.z),a.x=h.x+n*c.x,a.y=h.y+n*c.y,a.z=h.z+n*c.z,u.push(a.x,a.y,a.z)}}function p(){for(let E=1;E<=e;E++)for(let y=1;y<=s;y++){const I=(s+1)*(E-1)+(y-1),A=(s+1)*E+(y-1),R=(s+1)*E+y,D=(s+1)*(E-1)+y;m.push(I,A,D),m.push(A,R,D)}}function T(){for(let E=0;E<=e;E++)for(let y=0;y<=s;y++)l.x=E/e,l.y=y/s,d.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Qr(new Ka[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}class be extends hi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new zt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new zt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=bc,this.normalScale=new at(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class ut extends hi{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new zt(16777215),this.specular=new zt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new zt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=bc,this.normalScale=new at(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=mc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Ep extends hi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=rf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class wp extends hi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Ol={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(this.files[i]=t)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};class Cp{constructor(t,e,n){const s=this;let r=!1,o=0,a=0,c;const l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){const u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){const d=l[u],m=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return m}return null}}}const Ap=new Cp;class Oc{constructor(t){this.manager=t!==void 0?t:Ap,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){const n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}}Oc.DEFAULT_MATERIAL_NAME="__DEFAULT";class Rp extends Oc{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const r=this,o=Ol.get(t);if(o!==void 0)return r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0),o;const a=js("img");function c(){h(),Ol.add(t,this),e&&e(this),r.manager.itemEnd(t)}function l(u){h(),s&&s(u),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(t),a.src=t,a}}class Pp extends Oc{constructor(t){super(t)}load(t,e,n,s){const r=new Le,o=new Rp(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}}class Nc extends De{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new zt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Ip extends Nc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.groundColor=new zt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Go=new ce,Nl=new S,Fl=new S;class eu{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new at(512,512),this.map=null,this.mapPass=null,this.matrix=new ce,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Pc,this._frameExtents=new at(1,1),this._viewportCount=1,this._viewports=[new de(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Nl.setFromMatrixPosition(t.matrixWorld),e.position.copy(Nl),Fl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Fl),e.updateMatrixWorld(),Go.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Go),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Go)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Bl=new ce,Us=new S,Ho=new S;class Lp extends eu{constructor(){super(new ln(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new at(4,2),this._viewportCount=6,this._viewports=[new de(2,1,1,1),new de(0,1,1,1),new de(3,1,1,1),new de(1,1,1,1),new de(3,0,1,1),new de(1,0,1,1)],this._cubeDirections=[new S(1,0,0),new S(-1,0,0),new S(0,0,1),new S(0,0,-1),new S(0,1,0),new S(0,-1,0)],this._cubeUps=[new S(0,1,0),new S(0,1,0),new S(0,1,0),new S(0,1,0),new S(0,0,1),new S(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Us.setFromMatrixPosition(t.matrixWorld),n.position.copy(Us),Ho.copy(n.position),Ho.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Ho),n.updateMatrixWorld(),s.makeTranslation(-Us.x,-Us.y,-Us.z),Bl.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Bl)}}class Dp extends Nc{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Lp}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class nu extends Wh{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Up extends eu{constructor(){super(new nu(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Op extends Nc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.target=new De,this.shadow=new Up}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Np extends ln{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}class Fp{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=kl(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=kl();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function kl(){return performance.now()}const zl=new ce;class iu{constructor(t,e,n=0,s=1/0){this.ray=new wc(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Cc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return zl.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(zl),this}intersectObject(t,e=!0,n=[]){return Ja(t,this,n,e),n.sort(Gl),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Ja(t[s],this,n,e);return n.sort(Gl),n}}function Gl(i,t){return i.distance-t.distance}function Ja(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let o=0,a=r.length;o<a;o++)Ja(r[o],t,e,!0)}}function Hl(i,t,e,n){const s=Bp(n);switch(e){case Ih:return i*t;case Dh:return i*t;case Uh:return i*t*2;case vc:return i*t/s.components*s.byteLength;case yc:return i*t/s.components*s.byteLength;case Oh:return i*t*2/s.components*s.byteLength;case Mc:return i*t*2/s.components*s.byteLength;case Lh:return i*t*3/s.components*s.byteLength;case bn:return i*t*4/s.components*s.byteLength;case Sc:return i*t*4/s.components*s.byteLength;case Nr:case Fr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Br:case kr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Sa:case Ta:return Math.max(i,16)*Math.max(t,8)/4;case Ma:case ba:return Math.max(i,8)*Math.max(t,8)/2;case Ea:case wa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ca:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Aa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ra:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Pa:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Ia:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case La:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Da:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Ua:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Oa:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Na:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Fa:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Ba:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case ka:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case za:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Ga:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case zr:case Ha:case Va:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Nh:case Wa:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Xa:case $a:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Bp(i){switch(i){case $n:case Ah:return{byteLength:1,components:1};case qs:case Rh:case Zs:return{byteLength:2,components:1};case _c:case xc:return{byteLength:2,components:4};case Pi:case gc:case Pn:return{byteLength:4,components:1};case Ph:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:pc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=pc);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function su(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function kp(i){const t=new WeakMap;function e(a,c){const l=a.array,h=a.usage,u=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,h),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){const h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((d,m)=>d.start-m.start);let f=0;for(let d=1;d<u.length;d++){const m=u[f],_=u[d];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++f,u[f]=_)}u.length=f+1;for(let d=0,m=u.length;d<m;d++){const _=u[d];i.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var zp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Gp=`#ifdef USE_ALPHAHASH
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
#endif`,Hp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Vp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Wp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Xp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,$p=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,qp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Yp=`#ifdef USE_BATCHING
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
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,jp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Kp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Jp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Zp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Qp=`#ifdef USE_IRIDESCENCE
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
#endif`,tm=`#ifdef USE_BUMPMAP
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
#endif`,em=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,nm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,im=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,sm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,rm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,om=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,am=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,cm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,lm=`#define PI 3.141592653589793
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
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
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
} // validated`,hm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,um=`vec3 transformedNormal = objectNormal;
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
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,dm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,fm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,pm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,mm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,gm="gl_FragColor = linearToOutputTexel( gl_FragColor );",_m=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,xm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,vm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ym=`#ifdef USE_ENVMAP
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
#endif`,Mm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Sm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,bm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Tm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Em=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,wm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Cm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Am=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Rm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Pm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Im=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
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
#endif`,Lm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Dm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Um=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Om=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Nm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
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
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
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
#endif`,Bm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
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
		vec3 iridescenceF0;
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
		float v = 0.5 / ( gv + gl );
		return saturate(v);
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
		float roughness = material.clearcoatRoughness;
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
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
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
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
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
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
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
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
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
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,km=`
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
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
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
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,zm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Gm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Hm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Vm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wm=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$m=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,qm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ym=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,jm=`#if defined( USE_POINTS_UV )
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
#endif`,Km=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Jm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Zm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Qm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,t0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,e0=`#ifdef USE_MORPHTARGETS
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
#endif`,n0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,i0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,s0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,r0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,o0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,a0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,c0=`#ifdef USE_NORMALMAP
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
#endif`,l0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,h0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,u0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,d0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,f0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,p0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,m0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,g0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,_0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,x0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,v0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,y0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,M0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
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
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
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
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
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
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,S0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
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
#endif`,b0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
#endif`,T0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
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
}`,E0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,w0=`#ifdef USE_SKINNING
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
#endif`,C0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,A0=`#ifdef USE_SKINNING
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
#endif`,R0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,P0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,I0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,L0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,D0=`#ifdef USE_TRANSMISSION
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
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,U0=`#ifdef USE_TRANSMISSION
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
#endif`,O0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,N0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,F0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,B0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const k0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,z0=`uniform sampler2D t2D;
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
}`,G0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,H0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,V0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,W0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,X0=`#include <common>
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
}`,$0=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,q0=`#define DISTANCE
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
}`,Y0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,j0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,K0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,J0=`uniform float scale;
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
}`,Z0=`uniform vec3 diffuse;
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
}`,Q0=`#include <common>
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
}`,tg=`uniform vec3 diffuse;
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
}`,eg=`#define LAMBERT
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
}`,ng=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,ig=`#define MATCAP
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
}`,sg=`#define MATCAP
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
}`,rg=`#define NORMAL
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
}`,og=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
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
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ag=`#define PHONG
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
}`,cg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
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
}`,lg=`#define STANDARD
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
}`,hg=`#define STANDARD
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
#ifdef USE_DISPERSION
	uniform float dispersion;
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
#include <packing>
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
#include <cube_uv_reflection_fragment>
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
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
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
}`,ug=`#define TOON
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
}`,dg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,fg=`uniform float size;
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
}`,pg=`uniform vec3 diffuse;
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
}`,mg=`#include <common>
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
}`,gg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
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
}`,_g=`uniform float rotation;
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
}`,xg=`uniform vec3 diffuse;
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
}`,Ht={alphahash_fragment:zp,alphahash_pars_fragment:Gp,alphamap_fragment:Hp,alphamap_pars_fragment:Vp,alphatest_fragment:Wp,alphatest_pars_fragment:Xp,aomap_fragment:$p,aomap_pars_fragment:qp,batching_pars_vertex:Yp,batching_vertex:jp,begin_vertex:Kp,beginnormal_vertex:Jp,bsdfs:Zp,iridescence_fragment:Qp,bumpmap_pars_fragment:tm,clipping_planes_fragment:em,clipping_planes_pars_fragment:nm,clipping_planes_pars_vertex:im,clipping_planes_vertex:sm,color_fragment:rm,color_pars_fragment:om,color_pars_vertex:am,color_vertex:cm,common:lm,cube_uv_reflection_fragment:hm,defaultnormal_vertex:um,displacementmap_pars_vertex:dm,displacementmap_vertex:fm,emissivemap_fragment:pm,emissivemap_pars_fragment:mm,colorspace_fragment:gm,colorspace_pars_fragment:_m,envmap_fragment:xm,envmap_common_pars_fragment:vm,envmap_pars_fragment:ym,envmap_pars_vertex:Mm,envmap_physical_pars_fragment:Lm,envmap_vertex:Sm,fog_vertex:bm,fog_pars_vertex:Tm,fog_fragment:Em,fog_pars_fragment:wm,gradientmap_pars_fragment:Cm,lightmap_pars_fragment:Am,lights_lambert_fragment:Rm,lights_lambert_pars_fragment:Pm,lights_pars_begin:Im,lights_toon_fragment:Dm,lights_toon_pars_fragment:Um,lights_phong_fragment:Om,lights_phong_pars_fragment:Nm,lights_physical_fragment:Fm,lights_physical_pars_fragment:Bm,lights_fragment_begin:km,lights_fragment_maps:zm,lights_fragment_end:Gm,logdepthbuf_fragment:Hm,logdepthbuf_pars_fragment:Vm,logdepthbuf_pars_vertex:Wm,logdepthbuf_vertex:Xm,map_fragment:$m,map_pars_fragment:qm,map_particle_fragment:Ym,map_particle_pars_fragment:jm,metalnessmap_fragment:Km,metalnessmap_pars_fragment:Jm,morphinstance_vertex:Zm,morphcolor_vertex:Qm,morphnormal_vertex:t0,morphtarget_pars_vertex:e0,morphtarget_vertex:n0,normal_fragment_begin:i0,normal_fragment_maps:s0,normal_pars_fragment:r0,normal_pars_vertex:o0,normal_vertex:a0,normalmap_pars_fragment:c0,clearcoat_normal_fragment_begin:l0,clearcoat_normal_fragment_maps:h0,clearcoat_pars_fragment:u0,iridescence_pars_fragment:d0,opaque_fragment:f0,packing:p0,premultiplied_alpha_fragment:m0,project_vertex:g0,dithering_fragment:_0,dithering_pars_fragment:x0,roughnessmap_fragment:v0,roughnessmap_pars_fragment:y0,shadowmap_pars_fragment:M0,shadowmap_pars_vertex:S0,shadowmap_vertex:b0,shadowmask_pars_fragment:T0,skinbase_vertex:E0,skinning_pars_vertex:w0,skinning_vertex:C0,skinnormal_vertex:A0,specularmap_fragment:R0,specularmap_pars_fragment:P0,tonemapping_fragment:I0,tonemapping_pars_fragment:L0,transmission_fragment:D0,transmission_pars_fragment:U0,uv_pars_fragment:O0,uv_pars_vertex:N0,uv_vertex:F0,worldpos_vertex:B0,background_vert:k0,background_frag:z0,backgroundCube_vert:G0,backgroundCube_frag:H0,cube_vert:V0,cube_frag:W0,depth_vert:X0,depth_frag:$0,distanceRGBA_vert:q0,distanceRGBA_frag:Y0,equirect_vert:j0,equirect_frag:K0,linedashed_vert:J0,linedashed_frag:Z0,meshbasic_vert:Q0,meshbasic_frag:tg,meshlambert_vert:eg,meshlambert_frag:ng,meshmatcap_vert:ig,meshmatcap_frag:sg,meshnormal_vert:rg,meshnormal_frag:og,meshphong_vert:ag,meshphong_frag:cg,meshphysical_vert:lg,meshphysical_frag:hg,meshtoon_vert:ug,meshtoon_frag:dg,points_vert:fg,points_frag:pg,shadow_vert:mg,shadow_frag:gg,sprite_vert:_g,sprite_frag:xg},st={common:{diffuse:{value:new zt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new kt},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new kt}},envmap:{envMap:{value:null},envMapRotation:{value:new kt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new kt},normalScale:{value:new at(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new zt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new zt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0},uvTransform:{value:new kt}},sprite:{diffuse:{value:new zt(16777215)},opacity:{value:1},center:{value:new at(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new kt},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0}}},Rn={basic:{uniforms:Ze([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.fog]),vertexShader:Ht.meshbasic_vert,fragmentShader:Ht.meshbasic_frag},lambert:{uniforms:Ze([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new zt(0)}}]),vertexShader:Ht.meshlambert_vert,fragmentShader:Ht.meshlambert_frag},phong:{uniforms:Ze([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new zt(0)},specular:{value:new zt(1118481)},shininess:{value:30}}]),vertexShader:Ht.meshphong_vert,fragmentShader:Ht.meshphong_frag},standard:{uniforms:Ze([st.common,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.roughnessmap,st.metalnessmap,st.fog,st.lights,{emissive:{value:new zt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag},toon:{uniforms:Ze([st.common,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.gradientmap,st.fog,st.lights,{emissive:{value:new zt(0)}}]),vertexShader:Ht.meshtoon_vert,fragmentShader:Ht.meshtoon_frag},matcap:{uniforms:Ze([st.common,st.bumpmap,st.normalmap,st.displacementmap,st.fog,{matcap:{value:null}}]),vertexShader:Ht.meshmatcap_vert,fragmentShader:Ht.meshmatcap_frag},points:{uniforms:Ze([st.points,st.fog]),vertexShader:Ht.points_vert,fragmentShader:Ht.points_frag},dashed:{uniforms:Ze([st.common,st.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ht.linedashed_vert,fragmentShader:Ht.linedashed_frag},depth:{uniforms:Ze([st.common,st.displacementmap]),vertexShader:Ht.depth_vert,fragmentShader:Ht.depth_frag},normal:{uniforms:Ze([st.common,st.bumpmap,st.normalmap,st.displacementmap,{opacity:{value:1}}]),vertexShader:Ht.meshnormal_vert,fragmentShader:Ht.meshnormal_frag},sprite:{uniforms:Ze([st.sprite,st.fog]),vertexShader:Ht.sprite_vert,fragmentShader:Ht.sprite_frag},background:{uniforms:{uvTransform:{value:new kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ht.background_vert,fragmentShader:Ht.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new kt}},vertexShader:Ht.backgroundCube_vert,fragmentShader:Ht.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ht.cube_vert,fragmentShader:Ht.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ht.equirect_vert,fragmentShader:Ht.equirect_frag},distanceRGBA:{uniforms:Ze([st.common,st.displacementmap,{referencePosition:{value:new S},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ht.distanceRGBA_vert,fragmentShader:Ht.distanceRGBA_frag},shadow:{uniforms:Ze([st.lights,st.fog,{color:{value:new zt(0)},opacity:{value:1}}]),vertexShader:Ht.shadow_vert,fragmentShader:Ht.shadow_frag}};Rn.physical={uniforms:Ze([Rn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new kt},clearcoatNormalScale:{value:new at(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new kt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new kt},sheen:{value:0},sheenColor:{value:new zt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new kt},transmissionSamplerSize:{value:new at},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new kt},attenuationDistance:{value:0},attenuationColor:{value:new zt(0)},specularColor:{value:new zt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new kt},anisotropyVector:{value:new at},anisotropyMap:{value:null},anisotropyMapTransform:{value:new kt}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag};const Rr={r:0,b:0,g:0},_i=new wn,vg=new ce;function yg(i,t,e,n,s,r,o){const a=new zt(0);let c=r===!0?0:1,l,h,u=null,f=0,d=null;function m(E){let y=E.isScene===!0?E.background:null;return y&&y.isTexture&&(y=(E.backgroundBlurriness>0?e:t).get(y)),y}function _(E){let y=!1;const I=m(E);I===null?p(a,c):I&&I.isColor&&(p(I,1),y=!0);const A=i.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,o):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(E,y){const I=m(y);I&&(I.isCubeTexture||I.mapping===oo)?(h===void 0&&(h=new C(new Xt(1,1,1),new li({name:"BackgroundCubeMaterial",uniforms:gs(Rn.backgroundCube.uniforms),vertexShader:Rn.backgroundCube.vertexShader,fragmentShader:Rn.backgroundCube.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,R,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),_i.copy(y.backgroundRotation),_i.x*=-1,_i.y*=-1,_i.z*=-1,I.isCubeTexture&&I.isRenderTargetTexture===!1&&(_i.y*=-1,_i.z*=-1),h.material.uniforms.envMap.value=I,h.material.uniforms.flipEnvMap.value=I.isCubeTexture&&I.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(vg.makeRotationFromEuler(_i)),h.material.toneMapped=ne.getTransfer(I.colorSpace)!==ue,(u!==I||f!==I.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,u=I,f=I.version,d=i.toneMapping),h.layers.enableAll(),E.unshift(h,h.geometry,h.material,0,0,null)):I&&I.isTexture&&(l===void 0&&(l=new C(new qe(2,2),new li({name:"BackgroundMaterial",uniforms:gs(Rn.background.uniforms),vertexShader:Rn.background.vertexShader,fragmentShader:Rn.background.fragmentShader,side:ci,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=I,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=ne.getTransfer(I.colorSpace)!==ue,I.matrixAutoUpdate===!0&&I.updateMatrix(),l.material.uniforms.uvTransform.value.copy(I.matrix),(u!==I||f!==I.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,u=I,f=I.version,d=i.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function p(E,y){E.getRGB(Rr,Vh(i)),n.buffers.color.setClear(Rr.r,Rr.g,Rr.b,y,o)}function T(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(E,y=1){a.set(E),c=y,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(E){c=E,p(a,c)},render:_,addToRenderList:g,dispose:T}}function Mg(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null);let r=s,o=!1;function a(M,P,F,B,W){let J=!1;const X=u(B,F,P);r!==X&&(r=X,l(r.object)),J=d(M,B,F,W),J&&m(M,B,F,W),W!==null&&t.update(W,i.ELEMENT_ARRAY_BUFFER),(J||o)&&(o=!1,y(M,P,F,B),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function c(){return i.createVertexArray()}function l(M){return i.bindVertexArray(M)}function h(M){return i.deleteVertexArray(M)}function u(M,P,F){const B=F.wireframe===!0;let W=n[M.id];W===void 0&&(W={},n[M.id]=W);let J=W[P.id];J===void 0&&(J={},W[P.id]=J);let X=J[B];return X===void 0&&(X=f(c()),J[B]=X),X}function f(M){const P=[],F=[],B=[];for(let W=0;W<e;W++)P[W]=0,F[W]=0,B[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:F,attributeDivisors:B,object:M,attributes:{},index:null}}function d(M,P,F,B){const W=r.attributes,J=P.attributes;let X=0;const Q=F.getAttributes();for(const V in Q)if(Q[V].location>=0){const _t=W[V];let wt=J[V];if(wt===void 0&&(V==="instanceMatrix"&&M.instanceMatrix&&(wt=M.instanceMatrix),V==="instanceColor"&&M.instanceColor&&(wt=M.instanceColor)),_t===void 0||_t.attribute!==wt||wt&&_t.data!==wt.data)return!0;X++}return r.attributesNum!==X||r.index!==B}function m(M,P,F,B){const W={},J=P.attributes;let X=0;const Q=F.getAttributes();for(const V in Q)if(Q[V].location>=0){let _t=J[V];_t===void 0&&(V==="instanceMatrix"&&M.instanceMatrix&&(_t=M.instanceMatrix),V==="instanceColor"&&M.instanceColor&&(_t=M.instanceColor));const wt={};wt.attribute=_t,_t&&_t.data&&(wt.data=_t.data),W[V]=wt,X++}r.attributes=W,r.attributesNum=X,r.index=B}function _(){const M=r.newAttributes;for(let P=0,F=M.length;P<F;P++)M[P]=0}function g(M){p(M,0)}function p(M,P){const F=r.newAttributes,B=r.enabledAttributes,W=r.attributeDivisors;F[M]=1,B[M]===0&&(i.enableVertexAttribArray(M),B[M]=1),W[M]!==P&&(i.vertexAttribDivisor(M,P),W[M]=P)}function T(){const M=r.newAttributes,P=r.enabledAttributes;for(let F=0,B=P.length;F<B;F++)P[F]!==M[F]&&(i.disableVertexAttribArray(F),P[F]=0)}function E(M,P,F,B,W,J,X){X===!0?i.vertexAttribIPointer(M,P,F,W,J):i.vertexAttribPointer(M,P,F,B,W,J)}function y(M,P,F,B){_();const W=B.attributes,J=F.getAttributes(),X=P.defaultAttributeValues;for(const Q in J){const V=J[Q];if(V.location>=0){let ct=W[Q];if(ct===void 0&&(Q==="instanceMatrix"&&M.instanceMatrix&&(ct=M.instanceMatrix),Q==="instanceColor"&&M.instanceColor&&(ct=M.instanceColor)),ct!==void 0){const _t=ct.normalized,wt=ct.itemSize,$t=t.get(ct);if($t===void 0)continue;const fe=$t.buffer,q=$t.type,nt=$t.bytesPerElement,bt=q===i.INT||q===i.UNSIGNED_INT||ct.gpuType===gc;if(ct.isInterleavedBufferAttribute){const lt=ct.data,Pt=lt.stride,ie=ct.offset;if(lt.isInstancedInterleavedBuffer){for(let Dt=0;Dt<V.locationSize;Dt++)p(V.location+Dt,lt.meshPerAttribute);M.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=lt.meshPerAttribute*lt.count)}else for(let Dt=0;Dt<V.locationSize;Dt++)g(V.location+Dt);i.bindBuffer(i.ARRAY_BUFFER,fe);for(let Dt=0;Dt<V.locationSize;Dt++)E(V.location+Dt,wt/V.locationSize,q,_t,Pt*nt,(ie+wt/V.locationSize*Dt)*nt,bt)}else{if(ct.isInstancedBufferAttribute){for(let lt=0;lt<V.locationSize;lt++)p(V.location+lt,ct.meshPerAttribute);M.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=ct.meshPerAttribute*ct.count)}else for(let lt=0;lt<V.locationSize;lt++)g(V.location+lt);i.bindBuffer(i.ARRAY_BUFFER,fe);for(let lt=0;lt<V.locationSize;lt++)E(V.location+lt,wt/V.locationSize,q,_t,wt*nt,wt/V.locationSize*lt*nt,bt)}}else if(X!==void 0){const _t=X[Q];if(_t!==void 0)switch(_t.length){case 2:i.vertexAttrib2fv(V.location,_t);break;case 3:i.vertexAttrib3fv(V.location,_t);break;case 4:i.vertexAttrib4fv(V.location,_t);break;default:i.vertexAttrib1fv(V.location,_t)}}}}T()}function I(){D();for(const M in n){const P=n[M];for(const F in P){const B=P[F];for(const W in B)h(B[W].object),delete B[W];delete P[F]}delete n[M]}}function A(M){if(n[M.id]===void 0)return;const P=n[M.id];for(const F in P){const B=P[F];for(const W in B)h(B[W].object),delete B[W];delete P[F]}delete n[M.id]}function R(M){for(const P in n){const F=n[P];if(F[M.id]===void 0)continue;const B=F[M.id];for(const W in B)h(B[W].object),delete B[W];delete F[M.id]}}function D(){b(),o=!0,r!==s&&(r=s,l(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:D,resetDefaultState:b,dispose:I,releaseStatesOfGeometry:A,releaseStatesOfProgram:R,initAttributes:_,enableAttribute:g,disableUnusedAttributes:T}}function Sg(i,t,e){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function o(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),e.update(h,n,u))}function a(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let d=0;for(let m=0;m<u;m++)d+=h[m];e.update(d,n,1)}function c(l,h,u,f){if(u===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<l.length;m++)o(l[m],h[m],f[m]);else{d.multiDrawArraysInstancedWEBGL(n,l,0,h,0,f,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*f[_];e.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function bg(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const R=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(R){return!(R!==bn&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(R){const D=R===Zs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==$n&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Pn&&!D)}function c(R){if(R==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),T=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),E=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),I=m>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:T,maxVaryings:E,maxFragmentUniforms:y,vertexTextures:I,maxSamples:A}}function Tg(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new ni,a=new kt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){const m=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,p=i.get(u);if(!s||m===null||m.length===0||r&&!g)r?h(null):l();else{const T=r?0:n,E=T*4;let y=p.clippingState||null;c.value=y,y=h(m,f,E,d);for(let I=0;I!==E;++I)y[I]=e[I];p.clippingState=y,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=T}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,m){const _=u!==null?u.length:0;let g=null;if(_!==0){if(g=c.value,m!==!0||g===null){const p=d+_*4,T=f.matrixWorldInverse;a.getNormalMatrix(T),(g===null||g.length<p)&&(g=new Float32Array(p));for(let E=0,y=d;E!==_;++E,y+=4)o.copy(u[E]).applyMatrix4(T,a),o.normal.toArray(g,y),g[y+3]=o.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function Eg(i){let t=new WeakMap;function e(o,a){return a===xa?o.mapping=us:a===va&&(o.mapping=ds),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===xa||a===va)if(t.has(o)){const c=t.get(o).texture;return e(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new ip(c.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const is=4,Vl=[.125,.215,.35,.446,.526,.582],Si=20,Vo=new nu,Wl=new zt;let Wo=null,Xo=0,$o=0,qo=!1;const yi=(1+Math.sqrt(5))/2,ns=1/yi,Xl=[new S(-yi,ns,0),new S(yi,ns,0),new S(-ns,0,yi),new S(ns,0,yi),new S(0,yi,-ns),new S(0,yi,ns),new S(-1,1,-1),new S(1,1,-1),new S(-1,1,1),new S(1,1,1)],wg=new S;class $l{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){const{size:o=256,position:a=wg}=r;Wo=this._renderer.getRenderTarget(),Xo=this._renderer.getActiveCubeFace(),$o=this._renderer.getActiveMipmapLevel(),qo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,n,s,c,a),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=jl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Yl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Wo,Xo,$o),this._renderer.xr.enabled=qo,t.scissorTest=!1,Pr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===us||t.mapping===ds?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Wo=this._renderer.getRenderTarget(),Xo=this._renderer.getActiveCubeFace(),$o=this._renderer.getActiveMipmapLevel(),qo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Te,minFilter:Te,generateMipmaps:!1,type:Zs,format:bn,colorSpace:ms,depthBuffer:!1},s=ql(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ql(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Cg(r)),this._blurMaterial=Ag(r,t,e)}return s}_compileMaterial(t){const e=new C(this._lodPlanes[0],t);this._renderer.compile(e,Vo)}_sceneToCubeUV(t,e,n,s,r){const c=new ln(90,1,e,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(Wl),u.toneMapping=oi,u.autoClear=!1;const m=new It({name:"PMREM.Background",side:nn,depthWrite:!1,depthTest:!1}),_=new C(new Xt,m);let g=!1;const p=t.background;p?p.isColor&&(m.color.copy(p),t.background=null,g=!0):(m.color.copy(Wl),g=!0);for(let T=0;T<6;T++){const E=T%3;E===0?(c.up.set(0,l[T],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[T],r.y,r.z)):E===1?(c.up.set(0,0,l[T]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[T],r.z)):(c.up.set(0,l[T],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[T]));const y=this._cubeSize;Pr(s,E*y,T>2?y:0,y,y),u.setRenderTarget(s),g&&u.render(_,c),u.render(t,c)}_.geometry.dispose(),_.material.dispose(),u.toneMapping=d,u.autoClear=f,t.background=p}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===us||t.mapping===ds;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=jl()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Yl());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new C(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;Pr(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,Vo)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Xl[(s-r-1)%Xl.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new C(this._lodPlanes[s],l),f=l.uniforms,d=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Si-1),_=r/m,g=isFinite(r)?1+Math.floor(h*_):Si;g>Si&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Si}`);const p=[];let T=0;for(let R=0;R<Si;++R){const D=R/_,b=Math.exp(-D*D/2);p.push(b),R===0?T+=b:R<g&&(T+=2*b)}for(let R=0;R<p.length;R++)p[R]=p[R]/T;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);const{_lodMax:E}=this;f.dTheta.value=m,f.mipInt.value=E-n;const y=this._sizeLods[s],I=3*y*(s>E-is?s-E+is:0),A=4*(this._cubeSize-y);Pr(e,I,A,3*y,2*y),c.setRenderTarget(e),c.render(u,Vo)}}function Cg(i){const t=[],e=[],n=[];let s=i;const r=i-is+1+Vl.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let c=1/a;o>i-is?c=Vl[o-i+is-1]:o===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,u=1+l,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,m=6,_=3,g=2,p=1,T=new Float32Array(_*m*d),E=new Float32Array(g*m*d),y=new Float32Array(p*m*d);for(let A=0;A<d;A++){const R=A%3*2/3-1,D=A>2?0:-1,b=[R,D,0,R+2/3,D,0,R+2/3,D+1,0,R,D,0,R+2/3,D+1,0,R,D+1,0];T.set(b,_*m*A),E.set(f,g*m*A);const M=[A,A,A,A,A,A];y.set(M,p*m*A)}const I=new Ue;I.setAttribute("position",new sn(T,_)),I.setAttribute("uv",new sn(E,g)),I.setAttribute("faceIndex",new sn(y,p)),t.push(I),s>is&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function ql(i,t,e){const n=new Ii(i,t,e);return n.texture.mapping=oo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Pr(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Ag(i,t,e){const n=new Float32Array(Si),s=new S(0,1,0);return new li({name:"SphericalGaussianBlur",defines:{n:Si,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Fc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ri,depthTest:!1,depthWrite:!1})}function Yl(){return new li({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Fc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ri,depthTest:!1,depthWrite:!1})}function jl(){return new li({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Fc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ri,depthTest:!1,depthWrite:!1})}function Fc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Rg(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===xa||c===va,h=c===us||c===ds;if(l||h){let u=t.get(a);const f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new $l(i)),u=l?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const d=a.image;return l&&d&&d.height>0||h&&d&&s(d)?(e===null&&(e=new $l(i)),u=l?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Pg(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&vi("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Ig(i,t,e,n){const s={},r=new WeakMap;function o(u){const f=u.target;f.index!==null&&t.remove(f.index);for(const m in f.attributes)t.remove(f.attributes[m]);f.removeEventListener("dispose",o),delete s[f.id];const d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function c(u){const f=u.attributes;for(const d in f)t.update(f[d],i.ARRAY_BUFFER)}function l(u){const f=[],d=u.index,m=u.attributes.position;let _=0;if(d!==null){const T=d.array;_=d.version;for(let E=0,y=T.length;E<y;E+=3){const I=T[E+0],A=T[E+1],R=T[E+2];f.push(I,A,A,R,R,I)}}else if(m!==void 0){const T=m.array;_=m.version;for(let E=0,y=T.length/3-1;E<y;E+=3){const I=E+0,A=E+1,R=E+2;f.push(I,A,A,R,R,I)}}else return;const g=new(Bh(f)?Hh:Gh)(f,1);g.version=_;const p=r.get(u);p&&t.remove(p),r.set(u,g)}function h(u){const f=r.get(u);if(f){const d=u.index;d!==null&&f.version<d.version&&l(u)}else l(u);return r.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function Lg(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,d){i.drawElements(n,d,r,f*o),e.update(d,n,1)}function l(f,d,m){m!==0&&(i.drawElementsInstanced(n,d,r,f*o,m),e.update(d,n,m))}function h(f,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,m);let g=0;for(let p=0;p<m;p++)g+=d[p];e.update(g,n,1)}function u(f,d,m,_){if(m===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<f.length;p++)l(f[p]/o,d[p],_[p]);else{g.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,_,0,m);let p=0;for(let T=0;T<m;T++)p+=d[T]*_[T];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Dg(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Ug(i,t,e){const n=new WeakMap,s=new de;function r(o,a,c){const l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let f=n.get(a);if(f===void 0||f.count!==u){let M=function(){D.dispose(),n.delete(a),a.removeEventListener("dispose",M)};var d=M;f!==void 0&&f.texture.dispose();const m=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],T=a.morphAttributes.normal||[],E=a.morphAttributes.color||[];let y=0;m===!0&&(y=1),_===!0&&(y=2),g===!0&&(y=3);let I=a.attributes.position.count*y,A=1;I>t.maxTextureSize&&(A=Math.ceil(I/t.maxTextureSize),I=t.maxTextureSize);const R=new Float32Array(I*A*4*u),D=new kh(R,I,A,u);D.type=Pn,D.needsUpdate=!0;const b=y*4;for(let P=0;P<u;P++){const F=p[P],B=T[P],W=E[P],J=I*A*4*P;for(let X=0;X<F.count;X++){const Q=X*b;m===!0&&(s.fromBufferAttribute(F,X),R[J+Q+0]=s.x,R[J+Q+1]=s.y,R[J+Q+2]=s.z,R[J+Q+3]=0),_===!0&&(s.fromBufferAttribute(B,X),R[J+Q+4]=s.x,R[J+Q+5]=s.y,R[J+Q+6]=s.z,R[J+Q+7]=0),g===!0&&(s.fromBufferAttribute(W,X),R[J+Q+8]=s.x,R[J+Q+9]=s.y,R[J+Q+10]=s.z,R[J+Q+11]=W.itemSize===4?s.w:1)}}f={count:u,texture:D,size:new at(I,A)},n.set(a,f),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let m=0;for(let g=0;g<l.length;g++)m+=l[g];const _=a.morphTargetsRelative?1:1-m;c.getUniforms().setValue(i,"morphTargetBaseInfluence",_),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function Og(i,t,e,n){let s=new WeakMap;function r(c){const l=n.render.frame,h=c.geometry,u=t.get(c,h);if(s.get(u)!==l&&(t.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return u}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}const ru=new Le,Kl=new jh(1,1),ou=new kh,au=new zf,cu=new Xh,Jl=[],Zl=[],Ql=new Float32Array(16),th=new Float32Array(9),eh=new Float32Array(4);function ys(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=Jl[s];if(r===void 0&&(r=new Float32Array(s),Jl[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Fe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Be(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function ao(i,t){let e=Zl[t];e===void 0&&(e=new Int32Array(t),Zl[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Ng(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Fg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Fe(e,t))return;i.uniform2fv(this.addr,t),Be(e,t)}}function Bg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Fe(e,t))return;i.uniform3fv(this.addr,t),Be(e,t)}}function kg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Fe(e,t))return;i.uniform4fv(this.addr,t),Be(e,t)}}function zg(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Fe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Be(e,t)}else{if(Fe(e,n))return;eh.set(n),i.uniformMatrix2fv(this.addr,!1,eh),Be(e,n)}}function Gg(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Fe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Be(e,t)}else{if(Fe(e,n))return;th.set(n),i.uniformMatrix3fv(this.addr,!1,th),Be(e,n)}}function Hg(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Fe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Be(e,t)}else{if(Fe(e,n))return;Ql.set(n),i.uniformMatrix4fv(this.addr,!1,Ql),Be(e,n)}}function Vg(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Wg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Fe(e,t))return;i.uniform2iv(this.addr,t),Be(e,t)}}function Xg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Fe(e,t))return;i.uniform3iv(this.addr,t),Be(e,t)}}function $g(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Fe(e,t))return;i.uniform4iv(this.addr,t),Be(e,t)}}function qg(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Yg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Fe(e,t))return;i.uniform2uiv(this.addr,t),Be(e,t)}}function jg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Fe(e,t))return;i.uniform3uiv(this.addr,t),Be(e,t)}}function Kg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Fe(e,t))return;i.uniform4uiv(this.addr,t),Be(e,t)}}function Jg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Kl.compareFunction=Fh,r=Kl):r=ru,e.setTexture2D(t||r,s)}function Zg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||au,s)}function Qg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||cu,s)}function t_(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||ou,s)}function e_(i){switch(i){case 5126:return Ng;case 35664:return Fg;case 35665:return Bg;case 35666:return kg;case 35674:return zg;case 35675:return Gg;case 35676:return Hg;case 5124:case 35670:return Vg;case 35667:case 35671:return Wg;case 35668:case 35672:return Xg;case 35669:case 35673:return $g;case 5125:return qg;case 36294:return Yg;case 36295:return jg;case 36296:return Kg;case 35678:case 36198:case 36298:case 36306:case 35682:return Jg;case 35679:case 36299:case 36307:return Zg;case 35680:case 36300:case 36308:case 36293:return Qg;case 36289:case 36303:case 36311:case 36292:return t_}}function n_(i,t){i.uniform1fv(this.addr,t)}function i_(i,t){const e=ys(t,this.size,2);i.uniform2fv(this.addr,e)}function s_(i,t){const e=ys(t,this.size,3);i.uniform3fv(this.addr,e)}function r_(i,t){const e=ys(t,this.size,4);i.uniform4fv(this.addr,e)}function o_(i,t){const e=ys(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function a_(i,t){const e=ys(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function c_(i,t){const e=ys(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function l_(i,t){i.uniform1iv(this.addr,t)}function h_(i,t){i.uniform2iv(this.addr,t)}function u_(i,t){i.uniform3iv(this.addr,t)}function d_(i,t){i.uniform4iv(this.addr,t)}function f_(i,t){i.uniform1uiv(this.addr,t)}function p_(i,t){i.uniform2uiv(this.addr,t)}function m_(i,t){i.uniform3uiv(this.addr,t)}function g_(i,t){i.uniform4uiv(this.addr,t)}function __(i,t,e){const n=this.cache,s=t.length,r=ao(e,s);Fe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||ru,r[o])}function x_(i,t,e){const n=this.cache,s=t.length,r=ao(e,s);Fe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||au,r[o])}function v_(i,t,e){const n=this.cache,s=t.length,r=ao(e,s);Fe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||cu,r[o])}function y_(i,t,e){const n=this.cache,s=t.length,r=ao(e,s);Fe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||ou,r[o])}function M_(i){switch(i){case 5126:return n_;case 35664:return i_;case 35665:return s_;case 35666:return r_;case 35674:return o_;case 35675:return a_;case 35676:return c_;case 5124:case 35670:return l_;case 35667:case 35671:return h_;case 35668:case 35672:return u_;case 35669:case 35673:return d_;case 5125:return f_;case 36294:return p_;case 36295:return m_;case 36296:return g_;case 35678:case 36198:case 36298:case 36306:case 35682:return __;case 35679:case 36299:case 36307:return x_;case 35680:case 36300:case 36308:case 36293:return v_;case 36289:case 36303:case 36311:case 36292:return y_}}class S_{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=e_(e.type)}}class b_{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=M_(e.type)}}class T_{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const Yo=/(\w+)(\])?(\[|\.)?/g;function nh(i,t){i.seq.push(t),i.map[t.id]=t}function E_(i,t,e){const n=i.name,s=n.length;for(Yo.lastIndex=0;;){const r=Yo.exec(n),o=Yo.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){nh(e,l===void 0?new S_(a,i,t):new b_(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new T_(a),nh(e,u)),e=u}}}class Gr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);E_(r,o,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function ih(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const w_=37297;let C_=0;function A_(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const sh=new kt;function R_(i){ne._getMatrix(sh,ne.workingColorSpace,i);const t=`mat3( ${sh.elements.map(e=>e.toFixed(4))} )`;switch(ne.getTransfer(i)){case Kr:return[t,"LinearTransferOETF"];case ue:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function rh(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+A_(i.getShaderSource(t),o)}else return s}function P_(i,t){const e=R_(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function I_(i,t){let e;switch(t){case Kd:e="Linear";break;case Jd:e="Reinhard";break;case Zd:e="Cineon";break;case Qd:e="ACESFilmic";break;case ef:e="AgX";break;case nf:e="Neutral";break;case tf:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Ir=new S;function L_(){ne.getLuminanceCoefficients(Ir);const i=Ir.x.toFixed(4),t=Ir.y.toFixed(4),e=Ir.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function D_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ks).join(`
`)}function U_(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function O_(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function ks(i){return i!==""}function oh(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function ah(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const N_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Za(i){return i.replace(N_,B_)}const F_=new Map;function B_(i,t){let e=Ht[t];if(e===void 0){const n=F_.get(t);if(n!==void 0)e=Ht[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Za(e)}const k_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ch(i){return i.replace(k_,z_)}function z_(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function lh(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function G_(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===wh?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Rd?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===kn&&(t="SHADOWMAP_TYPE_VSM"),t}function H_(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case us:case ds:t="ENVMAP_TYPE_CUBE";break;case oo:t="ENVMAP_TYPE_CUBE_UV";break}return t}function V_(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case ds:t="ENVMAP_MODE_REFRACTION";break}return t}function W_(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case mc:t="ENVMAP_BLENDING_MULTIPLY";break;case Yd:t="ENVMAP_BLENDING_MIX";break;case jd:t="ENVMAP_BLENDING_ADD";break}return t}function X_(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function $_(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const c=G_(e),l=H_(e),h=V_(e),u=W_(e),f=X_(e),d=D_(e),m=U_(r),_=s.createProgram();let g,p,T=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(ks).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(ks).join(`
`),p.length>0&&(p+=`
`)):(g=[lh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ks).join(`
`),p=[lh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==oi?"#define TONE_MAPPING":"",e.toneMapping!==oi?Ht.tonemapping_pars_fragment:"",e.toneMapping!==oi?I_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ht.colorspace_pars_fragment,P_("linearToOutputTexel",e.outputColorSpace),L_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ks).join(`
`)),o=Za(o),o=oh(o,e),o=ah(o,e),a=Za(a),a=oh(a,e),a=ah(a,e),o=ch(o),a=ch(a),e.isRawShaderMaterial!==!0&&(T=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===cl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===cl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const E=T+g+o,y=T+p+a,I=ih(s,s.VERTEX_SHADER,E),A=ih(s,s.FRAGMENT_SHADER,y);s.attachShader(_,I),s.attachShader(_,A),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function R(P){if(i.debug.checkShaderErrors){const F=s.getProgramInfoLog(_).trim(),B=s.getShaderInfoLog(I).trim(),W=s.getShaderInfoLog(A).trim();let J=!0,X=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(J=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,I,A);else{const Q=rh(s,I,"vertex"),V=rh(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+F+`
`+Q+`
`+V)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(B===""||W==="")&&(X=!1);X&&(P.diagnostics={runnable:J,programLog:F,vertexShader:{log:B,prefix:g},fragmentShader:{log:W,prefix:p}})}s.deleteShader(I),s.deleteShader(A),D=new Gr(s,_),b=O_(s,_)}let D;this.getUniforms=function(){return D===void 0&&R(this),D};let b;this.getAttributes=function(){return b===void 0&&R(this),b};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(_,w_)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=C_++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=I,this.fragmentShader=A,this}let q_=0;class Y_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new j_(t),e.set(t,n)),n}}class j_{constructor(t){this.id=q_++,this.code=t,this.usedTimes=0}}function K_(i,t,e,n,s,r,o){const a=new Cc,c=new Y_,l=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures;let d=s.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(b){return l.add(b),b===0?"uv":`uv${b}`}function g(b,M,P,F,B){const W=F.fog,J=B.geometry,X=b.isMeshStandardMaterial?F.environment:null,Q=(b.isMeshStandardMaterial?e:t).get(b.envMap||X),V=Q&&Q.mapping===oo?Q.image.height:null,ct=m[b.type];b.precision!==null&&(d=s.getMaxPrecision(b.precision),d!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",d,"instead."));const _t=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,wt=_t!==void 0?_t.length:0;let $t=0;J.morphAttributes.position!==void 0&&($t=1),J.morphAttributes.normal!==void 0&&($t=2),J.morphAttributes.color!==void 0&&($t=3);let fe,q,nt,bt;if(ct){const le=Rn[ct];fe=le.vertexShader,q=le.fragmentShader}else fe=b.vertexShader,q=b.fragmentShader,c.update(b),nt=c.getVertexShaderID(b),bt=c.getFragmentShaderID(b);const lt=i.getRenderTarget(),Pt=i.state.buffers.depth.getReversed(),ie=B.isInstancedMesh===!0,Dt=B.isBatchedMesh===!0,we=!!b.map,ve=!!b.matcap,qt=!!Q,L=!!b.aoMap,dn=!!b.lightMap,Yt=!!b.bumpMap,jt=!!b.normalMap,Ct=!!b.displacementMap,ge=!!b.emissiveMap,Et=!!b.metalnessMap,w=!!b.roughnessMap,x=b.anisotropy>0,k=b.clearcoat>0,Y=b.dispersion>0,Z=b.iridescence>0,$=b.sheen>0,Tt=b.transmission>0,ht=x&&!!b.anisotropyMap,xt=k&&!!b.clearcoatMap,Zt=k&&!!b.clearcoatNormalMap,et=k&&!!b.clearcoatRoughnessMap,vt=Z&&!!b.iridescenceMap,Lt=Z&&!!b.iridescenceThicknessMap,Ut=$&&!!b.sheenColorMap,yt=$&&!!b.sheenRoughnessMap,Kt=!!b.specularMap,Gt=!!b.specularColorMap,me=!!b.specularIntensityMap,U=Tt&&!!b.transmissionMap,rt=Tt&&!!b.thicknessMap,H=!!b.gradientMap,j=!!b.alphaMap,ft=b.alphaTest>0,dt=!!b.alphaHash,Bt=!!b.extensions;let Me=oi;b.toneMapped&&(lt===null||lt.isXRRenderTarget===!0)&&(Me=i.toneMapping);const Ve={shaderID:ct,shaderType:b.type,shaderName:b.name,vertexShader:fe,fragmentShader:q,defines:b.defines,customVertexShaderID:nt,customFragmentShaderID:bt,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:d,batching:Dt,batchingColor:Dt&&B._colorsTexture!==null,instancing:ie,instancingColor:ie&&B.instanceColor!==null,instancingMorph:ie&&B.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:lt===null?i.outputColorSpace:lt.isXRRenderTarget===!0?lt.texture.colorSpace:ms,alphaToCoverage:!!b.alphaToCoverage,map:we,matcap:ve,envMap:qt,envMapMode:qt&&Q.mapping,envMapCubeUVHeight:V,aoMap:L,lightMap:dn,bumpMap:Yt,normalMap:jt,displacementMap:f&&Ct,emissiveMap:ge,normalMapObjectSpace:jt&&b.normalMapType===af,normalMapTangentSpace:jt&&b.normalMapType===bc,metalnessMap:Et,roughnessMap:w,anisotropy:x,anisotropyMap:ht,clearcoat:k,clearcoatMap:xt,clearcoatNormalMap:Zt,clearcoatRoughnessMap:et,dispersion:Y,iridescence:Z,iridescenceMap:vt,iridescenceThicknessMap:Lt,sheen:$,sheenColorMap:Ut,sheenRoughnessMap:yt,specularMap:Kt,specularColorMap:Gt,specularIntensityMap:me,transmission:Tt,transmissionMap:U,thicknessMap:rt,gradientMap:H,opaque:b.transparent===!1&&b.blending===rs&&b.alphaToCoverage===!1,alphaMap:j,alphaTest:ft,alphaHash:dt,combine:b.combine,mapUv:we&&_(b.map.channel),aoMapUv:L&&_(b.aoMap.channel),lightMapUv:dn&&_(b.lightMap.channel),bumpMapUv:Yt&&_(b.bumpMap.channel),normalMapUv:jt&&_(b.normalMap.channel),displacementMapUv:Ct&&_(b.displacementMap.channel),emissiveMapUv:ge&&_(b.emissiveMap.channel),metalnessMapUv:Et&&_(b.metalnessMap.channel),roughnessMapUv:w&&_(b.roughnessMap.channel),anisotropyMapUv:ht&&_(b.anisotropyMap.channel),clearcoatMapUv:xt&&_(b.clearcoatMap.channel),clearcoatNormalMapUv:Zt&&_(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&_(b.clearcoatRoughnessMap.channel),iridescenceMapUv:vt&&_(b.iridescenceMap.channel),iridescenceThicknessMapUv:Lt&&_(b.iridescenceThicknessMap.channel),sheenColorMapUv:Ut&&_(b.sheenColorMap.channel),sheenRoughnessMapUv:yt&&_(b.sheenRoughnessMap.channel),specularMapUv:Kt&&_(b.specularMap.channel),specularColorMapUv:Gt&&_(b.specularColorMap.channel),specularIntensityMapUv:me&&_(b.specularIntensityMap.channel),transmissionMapUv:U&&_(b.transmissionMap.channel),thicknessMapUv:rt&&_(b.thicknessMap.channel),alphaMapUv:j&&_(b.alphaMap.channel),vertexTangents:!!J.attributes.tangent&&(jt||x),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!J.attributes.uv&&(we||j),fog:!!W,useFog:b.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Pt,skinning:B.isSkinnedMesh===!0,morphTargets:J.morphAttributes.position!==void 0,morphNormals:J.morphAttributes.normal!==void 0,morphColors:J.morphAttributes.color!==void 0,morphTargetsCount:wt,morphTextureStride:$t,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:Me,decodeVideoTexture:we&&b.map.isVideoTexture===!0&&ne.getTransfer(b.map.colorSpace)===ue,decodeVideoTextureEmissive:ge&&b.emissiveMap.isVideoTexture===!0&&ne.getTransfer(b.emissiveMap.colorSpace)===ue,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Ie,flipSided:b.side===nn,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Bt&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Bt&&b.extensions.multiDraw===!0||Dt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Ve.vertexUv1s=l.has(1),Ve.vertexUv2s=l.has(2),Ve.vertexUv3s=l.has(3),l.clear(),Ve}function p(b){const M=[];if(b.shaderID?M.push(b.shaderID):(M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID)),b.defines!==void 0)for(const P in b.defines)M.push(P),M.push(b.defines[P]);return b.isRawShaderMaterial===!1&&(T(M,b),E(M,b),M.push(i.outputColorSpace)),M.push(b.customProgramCacheKey),M.join()}function T(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapCubeUVHeight),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.morphAttributeCount),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbes),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function E(b,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),b.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),b.push(a.mask)}function y(b){const M=m[b.type];let P;if(M){const F=Rn[M];P=Qf.clone(F.uniforms)}else P=b.uniforms;return P}function I(b,M){let P;for(let F=0,B=h.length;F<B;F++){const W=h[F];if(W.cacheKey===M){P=W,++P.usedTimes;break}}return P===void 0&&(P=new $_(i,M,b,r),h.push(P)),P}function A(b){if(--b.usedTimes===0){const M=h.indexOf(b);h[M]=h[h.length-1],h.pop(),b.destroy()}}function R(b){c.remove(b)}function D(){c.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:y,acquireProgram:I,releaseProgram:A,releaseShaderCache:R,programs:h,dispose:D}}function J_(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Z_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function hh(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function uh(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u,f,d,m,_,g){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:m,renderOrder:u.renderOrder,z:_,group:g},i[t]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=_,p.group=g),t++,p}function a(u,f,d,m,_,g){const p=o(u,f,d,m,_,g);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):e.push(p)}function c(u,f,d,m,_,g){const p=o(u,f,d,m,_,g);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):e.unshift(p)}function l(u,f){e.length>1&&e.sort(u||Z_),n.length>1&&n.sort(f||hh),s.length>1&&s.sort(f||hh)}function h(){for(let u=t,f=i.length;u<f;u++){const d=i[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function Q_(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new uh,i.set(n,[o])):s>=r.length?(o=new uh,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function tx(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new S,color:new zt};break;case"SpotLight":e={position:new S,direction:new S,color:new zt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new S,color:new zt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new S,skyColor:new zt,groundColor:new zt};break;case"RectAreaLight":e={color:new zt,position:new S,halfWidth:new S,halfHeight:new S};break}return i[t.id]=e,e}}}function ex(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new at};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new at};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new at,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let nx=0;function ix(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function sx(i){const t=new tx,e=ex(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new S);const s=new S,r=new ce,o=new ce;function a(l){let h=0,u=0,f=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let d=0,m=0,_=0,g=0,p=0,T=0,E=0,y=0,I=0,A=0,R=0;l.sort(ix);for(let b=0,M=l.length;b<M;b++){const P=l[b],F=P.color,B=P.intensity,W=P.distance,J=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=F.r*B,u+=F.g*B,f+=F.b*B;else if(P.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(P.sh.coefficients[X],B);R++}else if(P.isDirectionalLight){const X=t.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Q=P.shadow,V=e.get(P);V.shadowIntensity=Q.intensity,V.shadowBias=Q.bias,V.shadowNormalBias=Q.normalBias,V.shadowRadius=Q.radius,V.shadowMapSize=Q.mapSize,n.directionalShadow[d]=V,n.directionalShadowMap[d]=J,n.directionalShadowMatrix[d]=P.shadow.matrix,T++}n.directional[d]=X,d++}else if(P.isSpotLight){const X=t.get(P);X.position.setFromMatrixPosition(P.matrixWorld),X.color.copy(F).multiplyScalar(B),X.distance=W,X.coneCos=Math.cos(P.angle),X.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),X.decay=P.decay,n.spot[_]=X;const Q=P.shadow;if(P.map&&(n.spotLightMap[I]=P.map,I++,Q.updateMatrices(P),P.castShadow&&A++),n.spotLightMatrix[_]=Q.matrix,P.castShadow){const V=e.get(P);V.shadowIntensity=Q.intensity,V.shadowBias=Q.bias,V.shadowNormalBias=Q.normalBias,V.shadowRadius=Q.radius,V.shadowMapSize=Q.mapSize,n.spotShadow[_]=V,n.spotShadowMap[_]=J,y++}_++}else if(P.isRectAreaLight){const X=t.get(P);X.color.copy(F).multiplyScalar(B),X.halfWidth.set(P.width*.5,0,0),X.halfHeight.set(0,P.height*.5,0),n.rectArea[g]=X,g++}else if(P.isPointLight){const X=t.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),X.distance=P.distance,X.decay=P.decay,P.castShadow){const Q=P.shadow,V=e.get(P);V.shadowIntensity=Q.intensity,V.shadowBias=Q.bias,V.shadowNormalBias=Q.normalBias,V.shadowRadius=Q.radius,V.shadowMapSize=Q.mapSize,V.shadowCameraNear=Q.camera.near,V.shadowCameraFar=Q.camera.far,n.pointShadow[m]=V,n.pointShadowMap[m]=J,n.pointShadowMatrix[m]=P.shadow.matrix,E++}n.point[m]=X,m++}else if(P.isHemisphereLight){const X=t.get(P);X.skyColor.copy(P.color).multiplyScalar(B),X.groundColor.copy(P.groundColor).multiplyScalar(B),n.hemi[p]=X,p++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=st.LTC_FLOAT_1,n.rectAreaLTC2=st.LTC_FLOAT_2):(n.rectAreaLTC1=st.LTC_HALF_1,n.rectAreaLTC2=st.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;const D=n.hash;(D.directionalLength!==d||D.pointLength!==m||D.spotLength!==_||D.rectAreaLength!==g||D.hemiLength!==p||D.numDirectionalShadows!==T||D.numPointShadows!==E||D.numSpotShadows!==y||D.numSpotMaps!==I||D.numLightProbes!==R)&&(n.directional.length=d,n.spot.length=_,n.rectArea.length=g,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.pointShadow.length=E,n.pointShadowMap.length=E,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=T,n.pointShadowMatrix.length=E,n.spotLightMatrix.length=y+I-A,n.spotLightMap.length=I,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=R,D.directionalLength=d,D.pointLength=m,D.spotLength=_,D.rectAreaLength=g,D.hemiLength=p,D.numDirectionalShadows=T,D.numPointShadows=E,D.numSpotShadows=y,D.numSpotMaps=I,D.numLightProbes=R,n.version=nx++)}function c(l,h){let u=0,f=0,d=0,m=0,_=0;const g=h.matrixWorldInverse;for(let p=0,T=l.length;p<T;p++){const E=l[p];if(E.isDirectionalLight){const y=n.directional[u];y.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(g),u++}else if(E.isSpotLight){const y=n.spot[d];y.position.setFromMatrixPosition(E.matrixWorld),y.position.applyMatrix4(g),y.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(g),d++}else if(E.isRectAreaLight){const y=n.rectArea[m];y.position.setFromMatrixPosition(E.matrixWorld),y.position.applyMatrix4(g),o.identity(),r.copy(E.matrixWorld),r.premultiply(g),o.extractRotation(r),y.halfWidth.set(E.width*.5,0,0),y.halfHeight.set(0,E.height*.5,0),y.halfWidth.applyMatrix4(o),y.halfHeight.applyMatrix4(o),m++}else if(E.isPointLight){const y=n.point[f];y.position.setFromMatrixPosition(E.matrixWorld),y.position.applyMatrix4(g),f++}else if(E.isHemisphereLight){const y=n.hemi[_];y.direction.setFromMatrixPosition(E.matrixWorld),y.direction.transformDirection(g),_++}}}return{setup:a,setupView:c,state:n}}function dh(i){const t=new sx(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function rx(i){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new dh(i),t.set(s,[a])):r>=o.length?(a=new dh(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const ox=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ax=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function cx(i,t,e){let n=new Pc;const s=new at,r=new at,o=new de,a=new Ep({depthPacking:of}),c=new wp,l={},h=e.maxTextureSize,u={[ci]:nn,[nn]:ci,[Ie]:Ie},f=new li({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new at},radius:{value:4}},vertexShader:ox,fragmentShader:ax}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const m=new Ue;m.setAttribute("position",new sn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new C(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=wh;let p=this.type;this.render=function(A,R,D){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||A.length===0)return;const b=i.getRenderTarget(),M=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),F=i.state;F.setBlending(ri),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const B=p!==kn&&this.type===kn,W=p===kn&&this.type!==kn;for(let J=0,X=A.length;J<X;J++){const Q=A[J],V=Q.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);const ct=V.getFrameExtents();if(s.multiply(ct),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ct.x),s.x=r.x*ct.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ct.y),s.y=r.y*ct.y,V.mapSize.y=r.y)),V.map===null||B===!0||W===!0){const wt=this.type!==kn?{minFilter:un,magFilter:un}:{};V.map!==null&&V.map.dispose(),V.map=new Ii(s.x,s.y,wt),V.map.texture.name=Q.name+".shadowMap",V.camera.updateProjectionMatrix()}i.setRenderTarget(V.map),i.clear();const _t=V.getViewportCount();for(let wt=0;wt<_t;wt++){const $t=V.getViewport(wt);o.set(r.x*$t.x,r.y*$t.y,r.x*$t.z,r.y*$t.w),F.viewport(o),V.updateMatrices(Q,wt),n=V.getFrustum(),y(R,D,V.camera,Q,this.type)}V.isPointLightShadow!==!0&&this.type===kn&&T(V,D),V.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(b,M,P)};function T(A,R){const D=t.update(_);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new Ii(s.x,s.y)),f.uniforms.shadow_pass.value=A.map.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(R,null,D,f,_,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(R,null,D,d,_,null)}function E(A,R,D,b){let M=null;const P=D.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(P!==void 0)M=P;else if(M=D.isPointLight===!0?c:a,i.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){const F=M.uuid,B=R.uuid;let W=l[F];W===void 0&&(W={},l[F]=W);let J=W[B];J===void 0&&(J=M.clone(),W[B]=J,R.addEventListener("dispose",I)),M=J}if(M.visible=R.visible,M.wireframe=R.wireframe,b===kn?M.side=R.shadowSide!==null?R.shadowSide:R.side:M.side=R.shadowSide!==null?R.shadowSide:u[R.side],M.alphaMap=R.alphaMap,M.alphaTest=R.alphaTest,M.map=R.map,M.clipShadows=R.clipShadows,M.clippingPlanes=R.clippingPlanes,M.clipIntersection=R.clipIntersection,M.displacementMap=R.displacementMap,M.displacementScale=R.displacementScale,M.displacementBias=R.displacementBias,M.wireframeLinewidth=R.wireframeLinewidth,M.linewidth=R.linewidth,D.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const F=i.properties.get(M);F.light=D}return M}function y(A,R,D,b,M){if(A.visible===!1)return;if(A.layers.test(R.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&M===kn)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,A.matrixWorld);const B=t.update(A),W=A.material;if(Array.isArray(W)){const J=B.groups;for(let X=0,Q=J.length;X<Q;X++){const V=J[X],ct=W[V.materialIndex];if(ct&&ct.visible){const _t=E(A,ct,b,M);A.onBeforeShadow(i,A,R,D,B,_t,V),i.renderBufferDirect(D,null,B,_t,A,V),A.onAfterShadow(i,A,R,D,B,_t,V)}}}else if(W.visible){const J=E(A,W,b,M);A.onBeforeShadow(i,A,R,D,B,J,null),i.renderBufferDirect(D,null,B,J,A,null),A.onAfterShadow(i,A,R,D,B,J,null)}}const F=A.children;for(let B=0,W=F.length;B<W;B++)y(F[B],R,D,b,M)}function I(A){A.target.removeEventListener("dispose",I);for(const D in l){const b=l[D],M=A.target.uuid;M in b&&(b[M].dispose(),delete b[M])}}}const lx={[ua]:da,[fa]:ga,[pa]:_a,[hs]:ma,[da]:ua,[ga]:fa,[_a]:pa,[ma]:hs};function hx(i,t){function e(){let U=!1;const rt=new de;let H=null;const j=new de(0,0,0,0);return{setMask:function(ft){H!==ft&&!U&&(i.colorMask(ft,ft,ft,ft),H=ft)},setLocked:function(ft){U=ft},setClear:function(ft,dt,Bt,Me,Ve){Ve===!0&&(ft*=Me,dt*=Me,Bt*=Me),rt.set(ft,dt,Bt,Me),j.equals(rt)===!1&&(i.clearColor(ft,dt,Bt,Me),j.copy(rt))},reset:function(){U=!1,H=null,j.set(-1,0,0,0)}}}function n(){let U=!1,rt=!1,H=null,j=null,ft=null;return{setReversed:function(dt){if(rt!==dt){const Bt=t.get("EXT_clip_control");rt?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT);const Me=ft;ft=null,this.setClear(Me)}rt=dt},getReversed:function(){return rt},setTest:function(dt){dt?lt(i.DEPTH_TEST):Pt(i.DEPTH_TEST)},setMask:function(dt){H!==dt&&!U&&(i.depthMask(dt),H=dt)},setFunc:function(dt){if(rt&&(dt=lx[dt]),j!==dt){switch(dt){case ua:i.depthFunc(i.NEVER);break;case da:i.depthFunc(i.ALWAYS);break;case fa:i.depthFunc(i.LESS);break;case hs:i.depthFunc(i.LEQUAL);break;case pa:i.depthFunc(i.EQUAL);break;case ma:i.depthFunc(i.GEQUAL);break;case ga:i.depthFunc(i.GREATER);break;case _a:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}j=dt}},setLocked:function(dt){U=dt},setClear:function(dt){ft!==dt&&(rt&&(dt=1-dt),i.clearDepth(dt),ft=dt)},reset:function(){U=!1,H=null,j=null,ft=null,rt=!1}}}function s(){let U=!1,rt=null,H=null,j=null,ft=null,dt=null,Bt=null,Me=null,Ve=null;return{setTest:function(le){U||(le?lt(i.STENCIL_TEST):Pt(i.STENCIL_TEST))},setMask:function(le){rt!==le&&!U&&(i.stencilMask(le),rt=le)},setFunc:function(le,_n,Dn){(H!==le||j!==_n||ft!==Dn)&&(i.stencilFunc(le,_n,Dn),H=le,j=_n,ft=Dn)},setOp:function(le,_n,Dn){(dt!==le||Bt!==_n||Me!==Dn)&&(i.stencilOp(le,_n,Dn),dt=le,Bt=_n,Me=Dn)},setLocked:function(le){U=le},setClear:function(le){Ve!==le&&(i.clearStencil(le),Ve=le)},reset:function(){U=!1,rt=null,H=null,j=null,ft=null,dt=null,Bt=null,Me=null,Ve=null}}}const r=new e,o=new n,a=new s,c=new WeakMap,l=new WeakMap;let h={},u={},f=new WeakMap,d=[],m=null,_=!1,g=null,p=null,T=null,E=null,y=null,I=null,A=null,R=new zt(0,0,0),D=0,b=!1,M=null,P=null,F=null,B=null,W=null;const J=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let X=!1,Q=0;const V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(V)[1]),X=Q>=1):V.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),X=Q>=2);let ct=null,_t={};const wt=i.getParameter(i.SCISSOR_BOX),$t=i.getParameter(i.VIEWPORT),fe=new de().fromArray(wt),q=new de().fromArray($t);function nt(U,rt,H,j){const ft=new Uint8Array(4),dt=i.createTexture();i.bindTexture(U,dt),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Bt=0;Bt<H;Bt++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(rt,0,i.RGBA,1,1,j,0,i.RGBA,i.UNSIGNED_BYTE,ft):i.texImage2D(rt+Bt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ft);return dt}const bt={};bt[i.TEXTURE_2D]=nt(i.TEXTURE_2D,i.TEXTURE_2D,1),bt[i.TEXTURE_CUBE_MAP]=nt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),bt[i.TEXTURE_2D_ARRAY]=nt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),bt[i.TEXTURE_3D]=nt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),lt(i.DEPTH_TEST),o.setFunc(hs),Yt(!1),jt(il),lt(i.CULL_FACE),L(ri);function lt(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function Pt(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function ie(U,rt){return u[U]!==rt?(i.bindFramebuffer(U,rt),u[U]=rt,U===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=rt),U===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=rt),!0):!1}function Dt(U,rt){let H=d,j=!1;if(U){H=f.get(rt),H===void 0&&(H=[],f.set(rt,H));const ft=U.textures;if(H.length!==ft.length||H[0]!==i.COLOR_ATTACHMENT0){for(let dt=0,Bt=ft.length;dt<Bt;dt++)H[dt]=i.COLOR_ATTACHMENT0+dt;H.length=ft.length,j=!0}}else H[0]!==i.BACK&&(H[0]=i.BACK,j=!0);j&&i.drawBuffers(H)}function we(U){return m!==U?(i.useProgram(U),m=U,!0):!1}const ve={[Mi]:i.FUNC_ADD,[Id]:i.FUNC_SUBTRACT,[Ld]:i.FUNC_REVERSE_SUBTRACT};ve[Dd]=i.MIN,ve[Ud]=i.MAX;const qt={[Od]:i.ZERO,[Nd]:i.ONE,[Fd]:i.SRC_COLOR,[la]:i.SRC_ALPHA,[Vd]:i.SRC_ALPHA_SATURATE,[Gd]:i.DST_COLOR,[kd]:i.DST_ALPHA,[Bd]:i.ONE_MINUS_SRC_COLOR,[ha]:i.ONE_MINUS_SRC_ALPHA,[Hd]:i.ONE_MINUS_DST_COLOR,[zd]:i.ONE_MINUS_DST_ALPHA,[Wd]:i.CONSTANT_COLOR,[Xd]:i.ONE_MINUS_CONSTANT_COLOR,[$d]:i.CONSTANT_ALPHA,[qd]:i.ONE_MINUS_CONSTANT_ALPHA};function L(U,rt,H,j,ft,dt,Bt,Me,Ve,le){if(U===ri){_===!0&&(Pt(i.BLEND),_=!1);return}if(_===!1&&(lt(i.BLEND),_=!0),U!==Pd){if(U!==g||le!==b){if((p!==Mi||y!==Mi)&&(i.blendEquation(i.FUNC_ADD),p=Mi,y=Mi),le)switch(U){case rs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case sl:i.blendFunc(i.ONE,i.ONE);break;case rl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ol:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case rs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case sl:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case rl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ol:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}T=null,E=null,I=null,A=null,R.set(0,0,0),D=0,g=U,b=le}return}ft=ft||rt,dt=dt||H,Bt=Bt||j,(rt!==p||ft!==y)&&(i.blendEquationSeparate(ve[rt],ve[ft]),p=rt,y=ft),(H!==T||j!==E||dt!==I||Bt!==A)&&(i.blendFuncSeparate(qt[H],qt[j],qt[dt],qt[Bt]),T=H,E=j,I=dt,A=Bt),(Me.equals(R)===!1||Ve!==D)&&(i.blendColor(Me.r,Me.g,Me.b,Ve),R.copy(Me),D=Ve),g=U,b=!1}function dn(U,rt){U.side===Ie?Pt(i.CULL_FACE):lt(i.CULL_FACE);let H=U.side===nn;rt&&(H=!H),Yt(H),U.blending===rs&&U.transparent===!1?L(ri):L(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);const j=U.stencilWrite;a.setTest(j),j&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),ge(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?lt(i.SAMPLE_ALPHA_TO_COVERAGE):Pt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Yt(U){M!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),M=U)}function jt(U){U!==Cd?(lt(i.CULL_FACE),U!==P&&(U===il?i.cullFace(i.BACK):U===Ad?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Pt(i.CULL_FACE),P=U}function Ct(U){U!==F&&(X&&i.lineWidth(U),F=U)}function ge(U,rt,H){U?(lt(i.POLYGON_OFFSET_FILL),(B!==rt||W!==H)&&(i.polygonOffset(rt,H),B=rt,W=H)):Pt(i.POLYGON_OFFSET_FILL)}function Et(U){U?lt(i.SCISSOR_TEST):Pt(i.SCISSOR_TEST)}function w(U){U===void 0&&(U=i.TEXTURE0+J-1),ct!==U&&(i.activeTexture(U),ct=U)}function x(U,rt,H){H===void 0&&(ct===null?H=i.TEXTURE0+J-1:H=ct);let j=_t[H];j===void 0&&(j={type:void 0,texture:void 0},_t[H]=j),(j.type!==U||j.texture!==rt)&&(ct!==H&&(i.activeTexture(H),ct=H),i.bindTexture(U,rt||bt[U]),j.type=U,j.texture=rt)}function k(){const U=_t[ct];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function Y(){try{i.compressedTexImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Z(){try{i.compressedTexImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $(){try{i.texSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Tt(){try{i.texSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ht(){try{i.compressedTexSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function xt(){try{i.compressedTexSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Zt(){try{i.texStorage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function et(){try{i.texStorage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function vt(){try{i.texImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Lt(){try{i.texImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ut(U){fe.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),fe.copy(U))}function yt(U){q.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),q.copy(U))}function Kt(U,rt){let H=l.get(rt);H===void 0&&(H=new WeakMap,l.set(rt,H));let j=H.get(U);j===void 0&&(j=i.getUniformBlockIndex(rt,U.name),H.set(U,j))}function Gt(U,rt){const j=l.get(rt).get(U);c.get(rt)!==j&&(i.uniformBlockBinding(rt,j,U.__bindingPointIndex),c.set(rt,j))}function me(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ct=null,_t={},u={},f=new WeakMap,d=[],m=null,_=!1,g=null,p=null,T=null,E=null,y=null,I=null,A=null,R=new zt(0,0,0),D=0,b=!1,M=null,P=null,F=null,B=null,W=null,fe.set(0,0,i.canvas.width,i.canvas.height),q.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:lt,disable:Pt,bindFramebuffer:ie,drawBuffers:Dt,useProgram:we,setBlending:L,setMaterial:dn,setFlipSided:Yt,setCullFace:jt,setLineWidth:Ct,setPolygonOffset:ge,setScissorTest:Et,activeTexture:w,bindTexture:x,unbindTexture:k,compressedTexImage2D:Y,compressedTexImage3D:Z,texImage2D:vt,texImage3D:Lt,updateUBOMapping:Kt,uniformBlockBinding:Gt,texStorage2D:Zt,texStorage3D:et,texSubImage2D:$,texSubImage3D:Tt,compressedTexSubImage2D:ht,compressedTexSubImage3D:xt,scissor:Ut,viewport:yt,reset:me}}function ux(i,t,e,n,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new at,h=new WeakMap;let u;const f=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(w,x){return d?new OffscreenCanvas(w,x):js("canvas")}function _(w,x,k){let Y=1;const Z=Et(w);if((Z.width>k||Z.height>k)&&(Y=k/Math.max(Z.width,Z.height)),Y<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const $=Math.floor(Y*Z.width),Tt=Math.floor(Y*Z.height);u===void 0&&(u=m($,Tt));const ht=x?m($,Tt):u;return ht.width=$,ht.height=Tt,ht.getContext("2d").drawImage(w,0,0,$,Tt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+$+"x"+Tt+")."),ht}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),w;return w}function g(w){return w.generateMipmaps}function p(w){i.generateMipmap(w)}function T(w){return w.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?i.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(w,x,k,Y,Z=!1){if(w!==null){if(i[w]!==void 0)return i[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let $=x;if(x===i.RED&&(k===i.FLOAT&&($=i.R32F),k===i.HALF_FLOAT&&($=i.R16F),k===i.UNSIGNED_BYTE&&($=i.R8)),x===i.RED_INTEGER&&(k===i.UNSIGNED_BYTE&&($=i.R8UI),k===i.UNSIGNED_SHORT&&($=i.R16UI),k===i.UNSIGNED_INT&&($=i.R32UI),k===i.BYTE&&($=i.R8I),k===i.SHORT&&($=i.R16I),k===i.INT&&($=i.R32I)),x===i.RG&&(k===i.FLOAT&&($=i.RG32F),k===i.HALF_FLOAT&&($=i.RG16F),k===i.UNSIGNED_BYTE&&($=i.RG8)),x===i.RG_INTEGER&&(k===i.UNSIGNED_BYTE&&($=i.RG8UI),k===i.UNSIGNED_SHORT&&($=i.RG16UI),k===i.UNSIGNED_INT&&($=i.RG32UI),k===i.BYTE&&($=i.RG8I),k===i.SHORT&&($=i.RG16I),k===i.INT&&($=i.RG32I)),x===i.RGB_INTEGER&&(k===i.UNSIGNED_BYTE&&($=i.RGB8UI),k===i.UNSIGNED_SHORT&&($=i.RGB16UI),k===i.UNSIGNED_INT&&($=i.RGB32UI),k===i.BYTE&&($=i.RGB8I),k===i.SHORT&&($=i.RGB16I),k===i.INT&&($=i.RGB32I)),x===i.RGBA_INTEGER&&(k===i.UNSIGNED_BYTE&&($=i.RGBA8UI),k===i.UNSIGNED_SHORT&&($=i.RGBA16UI),k===i.UNSIGNED_INT&&($=i.RGBA32UI),k===i.BYTE&&($=i.RGBA8I),k===i.SHORT&&($=i.RGBA16I),k===i.INT&&($=i.RGBA32I)),x===i.RGB&&k===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),x===i.RGBA){const Tt=Z?Kr:ne.getTransfer(Y);k===i.FLOAT&&($=i.RGBA32F),k===i.HALF_FLOAT&&($=i.RGBA16F),k===i.UNSIGNED_BYTE&&($=Tt===ue?i.SRGB8_ALPHA8:i.RGBA8),k===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),k===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function y(w,x){let k;return w?x===null||x===Pi||x===fs?k=i.DEPTH24_STENCIL8:x===Pn?k=i.DEPTH32F_STENCIL8:x===qs&&(k=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Pi||x===fs?k=i.DEPTH_COMPONENT24:x===Pn?k=i.DEPTH_COMPONENT32F:x===qs&&(k=i.DEPTH_COMPONENT16),k}function I(w,x){return g(w)===!0||w.isFramebufferTexture&&w.minFilter!==un&&w.minFilter!==Te?Math.log2(Math.max(x.width,x.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?x.mipmaps.length:1}function A(w){const x=w.target;x.removeEventListener("dispose",A),D(x),x.isVideoTexture&&h.delete(x)}function R(w){const x=w.target;x.removeEventListener("dispose",R),M(x)}function D(w){const x=n.get(w);if(x.__webglInit===void 0)return;const k=w.source,Y=f.get(k);if(Y){const Z=Y[x.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&b(w),Object.keys(Y).length===0&&f.delete(k)}n.remove(w)}function b(w){const x=n.get(w);i.deleteTexture(x.__webglTexture);const k=w.source,Y=f.get(k);delete Y[x.__cacheKey],o.memory.textures--}function M(w){const x=n.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),n.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(x.__webglFramebuffer[Y]))for(let Z=0;Z<x.__webglFramebuffer[Y].length;Z++)i.deleteFramebuffer(x.__webglFramebuffer[Y][Z]);else i.deleteFramebuffer(x.__webglFramebuffer[Y]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[Y])}else{if(Array.isArray(x.__webglFramebuffer))for(let Y=0;Y<x.__webglFramebuffer.length;Y++)i.deleteFramebuffer(x.__webglFramebuffer[Y]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let Y=0;Y<x.__webglColorRenderbuffer.length;Y++)x.__webglColorRenderbuffer[Y]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[Y]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}const k=w.textures;for(let Y=0,Z=k.length;Y<Z;Y++){const $=n.get(k[Y]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),o.memory.textures--),n.remove(k[Y])}n.remove(w)}let P=0;function F(){P=0}function B(){const w=P;return w>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+s.maxTextures),P+=1,w}function W(w){const x=[];return x.push(w.wrapS),x.push(w.wrapT),x.push(w.wrapR||0),x.push(w.magFilter),x.push(w.minFilter),x.push(w.anisotropy),x.push(w.internalFormat),x.push(w.format),x.push(w.type),x.push(w.generateMipmaps),x.push(w.premultiplyAlpha),x.push(w.flipY),x.push(w.unpackAlignment),x.push(w.colorSpace),x.join()}function J(w,x){const k=n.get(w);if(w.isVideoTexture&&Ct(w),w.isRenderTargetTexture===!1&&w.version>0&&k.__version!==w.version){const Y=w.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(k,w,x);return}}e.bindTexture(i.TEXTURE_2D,k.__webglTexture,i.TEXTURE0+x)}function X(w,x){const k=n.get(w);if(w.version>0&&k.__version!==w.version){q(k,w,x);return}e.bindTexture(i.TEXTURE_2D_ARRAY,k.__webglTexture,i.TEXTURE0+x)}function Q(w,x){const k=n.get(w);if(w.version>0&&k.__version!==w.version){q(k,w,x);return}e.bindTexture(i.TEXTURE_3D,k.__webglTexture,i.TEXTURE0+x)}function V(w,x){const k=n.get(w);if(w.version>0&&k.__version!==w.version){nt(k,w,x);return}e.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture,i.TEXTURE0+x)}const ct={[Ri]:i.REPEAT,[Gn]:i.CLAMP_TO_EDGE,[ya]:i.MIRRORED_REPEAT},_t={[un]:i.NEAREST,[sf]:i.NEAREST_MIPMAP_NEAREST,[sr]:i.NEAREST_MIPMAP_LINEAR,[Te]:i.LINEAR,[mo]:i.LINEAR_MIPMAP_NEAREST,[Hn]:i.LINEAR_MIPMAP_LINEAR},wt={[cf]:i.NEVER,[pf]:i.ALWAYS,[lf]:i.LESS,[Fh]:i.LEQUAL,[hf]:i.EQUAL,[ff]:i.GEQUAL,[uf]:i.GREATER,[df]:i.NOTEQUAL};function $t(w,x){if(x.type===Pn&&t.has("OES_texture_float_linear")===!1&&(x.magFilter===Te||x.magFilter===mo||x.magFilter===sr||x.magFilter===Hn||x.minFilter===Te||x.minFilter===mo||x.minFilter===sr||x.minFilter===Hn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(w,i.TEXTURE_WRAP_S,ct[x.wrapS]),i.texParameteri(w,i.TEXTURE_WRAP_T,ct[x.wrapT]),(w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY)&&i.texParameteri(w,i.TEXTURE_WRAP_R,ct[x.wrapR]),i.texParameteri(w,i.TEXTURE_MAG_FILTER,_t[x.magFilter]),i.texParameteri(w,i.TEXTURE_MIN_FILTER,_t[x.minFilter]),x.compareFunction&&(i.texParameteri(w,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(w,i.TEXTURE_COMPARE_FUNC,wt[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===un||x.minFilter!==sr&&x.minFilter!==Hn||x.type===Pn&&t.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){const k=t.get("EXT_texture_filter_anisotropic");i.texParameterf(w,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function fe(w,x){let k=!1;w.__webglInit===void 0&&(w.__webglInit=!0,x.addEventListener("dispose",A));const Y=x.source;let Z=f.get(Y);Z===void 0&&(Z={},f.set(Y,Z));const $=W(x);if($!==w.__cacheKey){Z[$]===void 0&&(Z[$]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,k=!0),Z[$].usedTimes++;const Tt=Z[w.__cacheKey];Tt!==void 0&&(Z[w.__cacheKey].usedTimes--,Tt.usedTimes===0&&b(x)),w.__cacheKey=$,w.__webglTexture=Z[$].texture}return k}function q(w,x,k){let Y=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(Y=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(Y=i.TEXTURE_3D);const Z=fe(w,x),$=x.source;e.bindTexture(Y,w.__webglTexture,i.TEXTURE0+k);const Tt=n.get($);if($.version!==Tt.__version||Z===!0){e.activeTexture(i.TEXTURE0+k);const ht=ne.getPrimaries(ne.workingColorSpace),xt=x.colorSpace===ii?null:ne.getPrimaries(x.colorSpace),Zt=x.colorSpace===ii||ht===xt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Zt);let et=_(x.image,!1,s.maxTextureSize);et=ge(x,et);const vt=r.convert(x.format,x.colorSpace),Lt=r.convert(x.type);let Ut=E(x.internalFormat,vt,Lt,x.colorSpace,x.isVideoTexture);$t(Y,x);let yt;const Kt=x.mipmaps,Gt=x.isVideoTexture!==!0,me=Tt.__version===void 0||Z===!0,U=$.dataReady,rt=I(x,et);if(x.isDepthTexture)Ut=y(x.format===ps,x.type),me&&(Gt?e.texStorage2D(i.TEXTURE_2D,1,Ut,et.width,et.height):e.texImage2D(i.TEXTURE_2D,0,Ut,et.width,et.height,0,vt,Lt,null));else if(x.isDataTexture)if(Kt.length>0){Gt&&me&&e.texStorage2D(i.TEXTURE_2D,rt,Ut,Kt[0].width,Kt[0].height);for(let H=0,j=Kt.length;H<j;H++)yt=Kt[H],Gt?U&&e.texSubImage2D(i.TEXTURE_2D,H,0,0,yt.width,yt.height,vt,Lt,yt.data):e.texImage2D(i.TEXTURE_2D,H,Ut,yt.width,yt.height,0,vt,Lt,yt.data);x.generateMipmaps=!1}else Gt?(me&&e.texStorage2D(i.TEXTURE_2D,rt,Ut,et.width,et.height),U&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,et.width,et.height,vt,Lt,et.data)):e.texImage2D(i.TEXTURE_2D,0,Ut,et.width,et.height,0,vt,Lt,et.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){Gt&&me&&e.texStorage3D(i.TEXTURE_2D_ARRAY,rt,Ut,Kt[0].width,Kt[0].height,et.depth);for(let H=0,j=Kt.length;H<j;H++)if(yt=Kt[H],x.format!==bn)if(vt!==null)if(Gt){if(U)if(x.layerUpdates.size>0){const ft=Hl(yt.width,yt.height,x.format,x.type);for(const dt of x.layerUpdates){const Bt=yt.data.subarray(dt*ft/yt.data.BYTES_PER_ELEMENT,(dt+1)*ft/yt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,H,0,0,dt,yt.width,yt.height,1,vt,Bt)}x.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,H,0,0,0,yt.width,yt.height,et.depth,vt,yt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,H,Ut,yt.width,yt.height,et.depth,0,yt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Gt?U&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,H,0,0,0,yt.width,yt.height,et.depth,vt,Lt,yt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,H,Ut,yt.width,yt.height,et.depth,0,vt,Lt,yt.data)}else{Gt&&me&&e.texStorage2D(i.TEXTURE_2D,rt,Ut,Kt[0].width,Kt[0].height);for(let H=0,j=Kt.length;H<j;H++)yt=Kt[H],x.format!==bn?vt!==null?Gt?U&&e.compressedTexSubImage2D(i.TEXTURE_2D,H,0,0,yt.width,yt.height,vt,yt.data):e.compressedTexImage2D(i.TEXTURE_2D,H,Ut,yt.width,yt.height,0,yt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Gt?U&&e.texSubImage2D(i.TEXTURE_2D,H,0,0,yt.width,yt.height,vt,Lt,yt.data):e.texImage2D(i.TEXTURE_2D,H,Ut,yt.width,yt.height,0,vt,Lt,yt.data)}else if(x.isDataArrayTexture)if(Gt){if(me&&e.texStorage3D(i.TEXTURE_2D_ARRAY,rt,Ut,et.width,et.height,et.depth),U)if(x.layerUpdates.size>0){const H=Hl(et.width,et.height,x.format,x.type);for(const j of x.layerUpdates){const ft=et.data.subarray(j*H/et.data.BYTES_PER_ELEMENT,(j+1)*H/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,j,et.width,et.height,1,vt,Lt,ft)}x.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,vt,Lt,et.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ut,et.width,et.height,et.depth,0,vt,Lt,et.data);else if(x.isData3DTexture)Gt?(me&&e.texStorage3D(i.TEXTURE_3D,rt,Ut,et.width,et.height,et.depth),U&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,vt,Lt,et.data)):e.texImage3D(i.TEXTURE_3D,0,Ut,et.width,et.height,et.depth,0,vt,Lt,et.data);else if(x.isFramebufferTexture){if(me)if(Gt)e.texStorage2D(i.TEXTURE_2D,rt,Ut,et.width,et.height);else{let H=et.width,j=et.height;for(let ft=0;ft<rt;ft++)e.texImage2D(i.TEXTURE_2D,ft,Ut,H,j,0,vt,Lt,null),H>>=1,j>>=1}}else if(Kt.length>0){if(Gt&&me){const H=Et(Kt[0]);e.texStorage2D(i.TEXTURE_2D,rt,Ut,H.width,H.height)}for(let H=0,j=Kt.length;H<j;H++)yt=Kt[H],Gt?U&&e.texSubImage2D(i.TEXTURE_2D,H,0,0,vt,Lt,yt):e.texImage2D(i.TEXTURE_2D,H,Ut,vt,Lt,yt);x.generateMipmaps=!1}else if(Gt){if(me){const H=Et(et);e.texStorage2D(i.TEXTURE_2D,rt,Ut,H.width,H.height)}U&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,vt,Lt,et)}else e.texImage2D(i.TEXTURE_2D,0,Ut,vt,Lt,et);g(x)&&p(Y),Tt.__version=$.version,x.onUpdate&&x.onUpdate(x)}w.__version=x.version}function nt(w,x,k){if(x.image.length!==6)return;const Y=fe(w,x),Z=x.source;e.bindTexture(i.TEXTURE_CUBE_MAP,w.__webglTexture,i.TEXTURE0+k);const $=n.get(Z);if(Z.version!==$.__version||Y===!0){e.activeTexture(i.TEXTURE0+k);const Tt=ne.getPrimaries(ne.workingColorSpace),ht=x.colorSpace===ii?null:ne.getPrimaries(x.colorSpace),xt=x.colorSpace===ii||Tt===ht?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xt);const Zt=x.isCompressedTexture||x.image[0].isCompressedTexture,et=x.image[0]&&x.image[0].isDataTexture,vt=[];for(let j=0;j<6;j++)!Zt&&!et?vt[j]=_(x.image[j],!0,s.maxCubemapSize):vt[j]=et?x.image[j].image:x.image[j],vt[j]=ge(x,vt[j]);const Lt=vt[0],Ut=r.convert(x.format,x.colorSpace),yt=r.convert(x.type),Kt=E(x.internalFormat,Ut,yt,x.colorSpace),Gt=x.isVideoTexture!==!0,me=$.__version===void 0||Y===!0,U=Z.dataReady;let rt=I(x,Lt);$t(i.TEXTURE_CUBE_MAP,x);let H;if(Zt){Gt&&me&&e.texStorage2D(i.TEXTURE_CUBE_MAP,rt,Kt,Lt.width,Lt.height);for(let j=0;j<6;j++){H=vt[j].mipmaps;for(let ft=0;ft<H.length;ft++){const dt=H[ft];x.format!==bn?Ut!==null?Gt?U&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ft,0,0,dt.width,dt.height,Ut,dt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ft,Kt,dt.width,dt.height,0,dt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Gt?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ft,0,0,dt.width,dt.height,Ut,yt,dt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ft,Kt,dt.width,dt.height,0,Ut,yt,dt.data)}}}else{if(H=x.mipmaps,Gt&&me){H.length>0&&rt++;const j=Et(vt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,rt,Kt,j.width,j.height)}for(let j=0;j<6;j++)if(et){Gt?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,vt[j].width,vt[j].height,Ut,yt,vt[j].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Kt,vt[j].width,vt[j].height,0,Ut,yt,vt[j].data);for(let ft=0;ft<H.length;ft++){const Bt=H[ft].image[j].image;Gt?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ft+1,0,0,Bt.width,Bt.height,Ut,yt,Bt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ft+1,Kt,Bt.width,Bt.height,0,Ut,yt,Bt.data)}}else{Gt?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Ut,yt,vt[j]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Kt,Ut,yt,vt[j]);for(let ft=0;ft<H.length;ft++){const dt=H[ft];Gt?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ft+1,0,0,Ut,yt,dt.image[j]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ft+1,Kt,Ut,yt,dt.image[j])}}}g(x)&&p(i.TEXTURE_CUBE_MAP),$.__version=Z.version,x.onUpdate&&x.onUpdate(x)}w.__version=x.version}function bt(w,x,k,Y,Z,$){const Tt=r.convert(k.format,k.colorSpace),ht=r.convert(k.type),xt=E(k.internalFormat,Tt,ht,k.colorSpace),Zt=n.get(x),et=n.get(k);if(et.__renderTarget=x,!Zt.__hasExternalTextures){const vt=Math.max(1,x.width>>$),Lt=Math.max(1,x.height>>$);Z===i.TEXTURE_3D||Z===i.TEXTURE_2D_ARRAY?e.texImage3D(Z,$,xt,vt,Lt,x.depth,0,Tt,ht,null):e.texImage2D(Z,$,xt,vt,Lt,0,Tt,ht,null)}e.bindFramebuffer(i.FRAMEBUFFER,w),jt(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,Z,et.__webglTexture,0,Yt(x)):(Z===i.TEXTURE_2D||Z>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Y,Z,et.__webglTexture,$),e.bindFramebuffer(i.FRAMEBUFFER,null)}function lt(w,x,k){if(i.bindRenderbuffer(i.RENDERBUFFER,w),x.depthBuffer){const Y=x.depthTexture,Z=Y&&Y.isDepthTexture?Y.type:null,$=y(x.stencilBuffer,Z),Tt=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ht=Yt(x);jt(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ht,$,x.width,x.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,ht,$,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,$,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Tt,i.RENDERBUFFER,w)}else{const Y=x.textures;for(let Z=0;Z<Y.length;Z++){const $=Y[Z],Tt=r.convert($.format,$.colorSpace),ht=r.convert($.type),xt=E($.internalFormat,Tt,ht,$.colorSpace),Zt=Yt(x);k&&jt(x)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Zt,xt,x.width,x.height):jt(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Zt,xt,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,xt,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Pt(w,x){if(x&&x.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,w),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Y=n.get(x.depthTexture);Y.__renderTarget=x,(!Y.__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)&&(x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0),J(x.depthTexture,0);const Z=Y.__webglTexture,$=Yt(x);if(x.depthTexture.format===os)jt(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0);else if(x.depthTexture.format===ps)jt(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function ie(w){const x=n.get(w),k=w.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==w.depthTexture){const Y=w.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),Y){const Z=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,Y.removeEventListener("dispose",Z)};Y.addEventListener("dispose",Z),x.__depthDisposeCallback=Z}x.__boundDepthTexture=Y}if(w.depthTexture&&!x.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");Pt(x.__webglFramebuffer,w)}else if(k){x.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[Y]),x.__webglDepthbuffer[Y]===void 0)x.__webglDepthbuffer[Y]=i.createRenderbuffer(),lt(x.__webglDepthbuffer[Y],w,!1);else{const Z=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=x.__webglDepthbuffer[Y];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,$)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),lt(x.__webglDepthbuffer,w,!1);else{const Y=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Z=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Z),i.framebufferRenderbuffer(i.FRAMEBUFFER,Y,i.RENDERBUFFER,Z)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Dt(w,x,k){const Y=n.get(w);x!==void 0&&bt(Y.__webglFramebuffer,w,w.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),k!==void 0&&ie(w)}function we(w){const x=w.texture,k=n.get(w),Y=n.get(x);w.addEventListener("dispose",R);const Z=w.textures,$=w.isWebGLCubeRenderTarget===!0,Tt=Z.length>1;if(Tt||(Y.__webglTexture===void 0&&(Y.__webglTexture=i.createTexture()),Y.__version=x.version,o.memory.textures++),$){k.__webglFramebuffer=[];for(let ht=0;ht<6;ht++)if(x.mipmaps&&x.mipmaps.length>0){k.__webglFramebuffer[ht]=[];for(let xt=0;xt<x.mipmaps.length;xt++)k.__webglFramebuffer[ht][xt]=i.createFramebuffer()}else k.__webglFramebuffer[ht]=i.createFramebuffer()}else{if(x.mipmaps&&x.mipmaps.length>0){k.__webglFramebuffer=[];for(let ht=0;ht<x.mipmaps.length;ht++)k.__webglFramebuffer[ht]=i.createFramebuffer()}else k.__webglFramebuffer=i.createFramebuffer();if(Tt)for(let ht=0,xt=Z.length;ht<xt;ht++){const Zt=n.get(Z[ht]);Zt.__webglTexture===void 0&&(Zt.__webglTexture=i.createTexture(),o.memory.textures++)}if(w.samples>0&&jt(w)===!1){k.__webglMultisampledFramebuffer=i.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let ht=0;ht<Z.length;ht++){const xt=Z[ht];k.__webglColorRenderbuffer[ht]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,k.__webglColorRenderbuffer[ht]);const Zt=r.convert(xt.format,xt.colorSpace),et=r.convert(xt.type),vt=E(xt.internalFormat,Zt,et,xt.colorSpace,w.isXRRenderTarget===!0),Lt=Yt(w);i.renderbufferStorageMultisample(i.RENDERBUFFER,Lt,vt,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,k.__webglColorRenderbuffer[ht])}i.bindRenderbuffer(i.RENDERBUFFER,null),w.depthBuffer&&(k.__webglDepthRenderbuffer=i.createRenderbuffer(),lt(k.__webglDepthRenderbuffer,w,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){e.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture),$t(i.TEXTURE_CUBE_MAP,x);for(let ht=0;ht<6;ht++)if(x.mipmaps&&x.mipmaps.length>0)for(let xt=0;xt<x.mipmaps.length;xt++)bt(k.__webglFramebuffer[ht][xt],w,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,xt);else bt(k.__webglFramebuffer[ht],w,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0);g(x)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Tt){for(let ht=0,xt=Z.length;ht<xt;ht++){const Zt=Z[ht],et=n.get(Zt);e.bindTexture(i.TEXTURE_2D,et.__webglTexture),$t(i.TEXTURE_2D,Zt),bt(k.__webglFramebuffer,w,Zt,i.COLOR_ATTACHMENT0+ht,i.TEXTURE_2D,0),g(Zt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let ht=i.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(ht=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ht,Y.__webglTexture),$t(ht,x),x.mipmaps&&x.mipmaps.length>0)for(let xt=0;xt<x.mipmaps.length;xt++)bt(k.__webglFramebuffer[xt],w,x,i.COLOR_ATTACHMENT0,ht,xt);else bt(k.__webglFramebuffer,w,x,i.COLOR_ATTACHMENT0,ht,0);g(x)&&p(ht),e.unbindTexture()}w.depthBuffer&&ie(w)}function ve(w){const x=w.textures;for(let k=0,Y=x.length;k<Y;k++){const Z=x[k];if(g(Z)){const $=T(w),Tt=n.get(Z).__webglTexture;e.bindTexture($,Tt),p($),e.unbindTexture()}}}const qt=[],L=[];function dn(w){if(w.samples>0){if(jt(w)===!1){const x=w.textures,k=w.width,Y=w.height;let Z=i.COLOR_BUFFER_BIT;const $=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Tt=n.get(w),ht=x.length>1;if(ht)for(let xt=0;xt<x.length;xt++)e.bindFramebuffer(i.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Tt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Tt.__webglFramebuffer);for(let xt=0;xt<x.length;xt++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(Z|=i.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(Z|=i.STENCIL_BUFFER_BIT)),ht){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Tt.__webglColorRenderbuffer[xt]);const Zt=n.get(x[xt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Zt,0)}i.blitFramebuffer(0,0,k,Y,0,0,k,Y,Z,i.NEAREST),c===!0&&(qt.length=0,L.length=0,qt.push(i.COLOR_ATTACHMENT0+xt),w.depthBuffer&&w.resolveDepthBuffer===!1&&(qt.push($),L.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,L)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,qt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ht)for(let xt=0;xt<x.length;xt++){e.bindFramebuffer(i.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.RENDERBUFFER,Tt.__webglColorRenderbuffer[xt]);const Zt=n.get(x[xt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Tt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.TEXTURE_2D,Zt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&c){const x=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function Yt(w){return Math.min(s.maxSamples,w.samples)}function jt(w){const x=n.get(w);return w.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Ct(w){const x=o.render.frame;h.get(w)!==x&&(h.set(w,x),w.update())}function ge(w,x){const k=w.colorSpace,Y=w.format,Z=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||k!==ms&&k!==ii&&(ne.getTransfer(k)===ue?(Y!==bn||Z!==$n)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),x}function Et(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(l.width=w.naturalWidth||w.width,l.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(l.width=w.displayWidth,l.height=w.displayHeight):(l.width=w.width,l.height=w.height),l}this.allocateTextureUnit=B,this.resetTextureUnits=F,this.setTexture2D=J,this.setTexture2DArray=X,this.setTexture3D=Q,this.setTextureCube=V,this.rebindTextures=Dt,this.setupRenderTarget=we,this.updateRenderTargetMipmap=ve,this.updateMultisampleRenderTarget=dn,this.setupDepthRenderbuffer=ie,this.setupFrameBufferTexture=bt,this.useMultisampledRTT=jt}function dx(i,t){function e(n,s=ii){let r;const o=ne.getTransfer(s);if(n===$n)return i.UNSIGNED_BYTE;if(n===_c)return i.UNSIGNED_SHORT_4_4_4_4;if(n===xc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Ph)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ah)return i.BYTE;if(n===Rh)return i.SHORT;if(n===qs)return i.UNSIGNED_SHORT;if(n===gc)return i.INT;if(n===Pi)return i.UNSIGNED_INT;if(n===Pn)return i.FLOAT;if(n===Zs)return i.HALF_FLOAT;if(n===Ih)return i.ALPHA;if(n===Lh)return i.RGB;if(n===bn)return i.RGBA;if(n===Dh)return i.LUMINANCE;if(n===Uh)return i.LUMINANCE_ALPHA;if(n===os)return i.DEPTH_COMPONENT;if(n===ps)return i.DEPTH_STENCIL;if(n===vc)return i.RED;if(n===yc)return i.RED_INTEGER;if(n===Oh)return i.RG;if(n===Mc)return i.RG_INTEGER;if(n===Sc)return i.RGBA_INTEGER;if(n===Nr||n===Fr||n===Br||n===kr)if(o===ue)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Nr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Fr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===kr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Nr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Fr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Br)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===kr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ma||n===Sa||n===ba||n===Ta)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ma)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Sa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ba)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ta)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ea||n===wa||n===Ca)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ea||n===wa)return o===ue?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ca)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Aa||n===Ra||n===Pa||n===Ia||n===La||n===Da||n===Ua||n===Oa||n===Na||n===Fa||n===Ba||n===ka||n===za||n===Ga)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Aa)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ra)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Pa)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ia)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===La)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Da)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ua)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Oa)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Na)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Fa)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ba)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ka)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===za)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ga)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===zr||n===Ha||n===Va)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===zr)return o===ue?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ha)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Va)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Nh||n===Wa||n===Xa||n===$a)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===zr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Wa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Xa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===$a)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===fs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const fx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,px=`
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

}`;class mx{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new Le,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new li({vertexShader:fx,fragmentShader:px,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new C(new qe(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class gx extends _s{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,f=null,d=null,m=null;const _=new mx,g=e.getContextAttributes();let p=null,T=null;const E=[],y=[],I=new at;let A=null;const R=new ln;R.viewport=new de;const D=new ln;D.viewport=new de;const b=[R,D],M=new Np;let P=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let nt=E[q];return nt===void 0&&(nt=new Oo,E[q]=nt),nt.getTargetRaySpace()},this.getControllerGrip=function(q){let nt=E[q];return nt===void 0&&(nt=new Oo,E[q]=nt),nt.getGripSpace()},this.getHand=function(q){let nt=E[q];return nt===void 0&&(nt=new Oo,E[q]=nt),nt.getHandSpace()};function B(q){const nt=y.indexOf(q.inputSource);if(nt===-1)return;const bt=E[nt];bt!==void 0&&(bt.update(q.inputSource,q.frame,l||o),bt.dispatchEvent({type:q.type,data:q.inputSource}))}function W(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",J);for(let q=0;q<E.length;q++){const nt=y[q];nt!==null&&(y[q]=null,E[q].disconnect(nt))}P=null,F=null,_.reset(),t.setRenderTarget(p),d=null,f=null,u=null,s=null,T=null,fe.stop(),n.isPresenting=!1,t.setPixelRatio(A),t.setSize(I.width,I.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){a=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",W),s.addEventListener("inputsourceschange",J),g.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(I),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let bt=null,lt=null,Pt=null;g.depth&&(Pt=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,bt=g.stencil?ps:os,lt=g.stencil?fs:Pi);const ie={colorFormat:e.RGBA8,depthFormat:Pt,scaleFactor:r};u=new XRWebGLBinding(s,e),f=u.createProjectionLayer(ie),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),T=new Ii(f.textureWidth,f.textureHeight,{format:bn,type:$n,depthTexture:new jh(f.textureWidth,f.textureHeight,lt,void 0,void 0,void 0,void 0,void 0,void 0,bt),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{const bt={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,bt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),T=new Ii(d.framebufferWidth,d.framebufferHeight,{format:bn,type:$n,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),fe.setContext(s),fe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function J(q){for(let nt=0;nt<q.removed.length;nt++){const bt=q.removed[nt],lt=y.indexOf(bt);lt>=0&&(y[lt]=null,E[lt].disconnect(bt))}for(let nt=0;nt<q.added.length;nt++){const bt=q.added[nt];let lt=y.indexOf(bt);if(lt===-1){for(let ie=0;ie<E.length;ie++)if(ie>=y.length){y.push(bt),lt=ie;break}else if(y[ie]===null){y[ie]=bt,lt=ie;break}if(lt===-1)break}const Pt=E[lt];Pt&&Pt.connect(bt)}}const X=new S,Q=new S;function V(q,nt,bt){X.setFromMatrixPosition(nt.matrixWorld),Q.setFromMatrixPosition(bt.matrixWorld);const lt=X.distanceTo(Q),Pt=nt.projectionMatrix.elements,ie=bt.projectionMatrix.elements,Dt=Pt[14]/(Pt[10]-1),we=Pt[14]/(Pt[10]+1),ve=(Pt[9]+1)/Pt[5],qt=(Pt[9]-1)/Pt[5],L=(Pt[8]-1)/Pt[0],dn=(ie[8]+1)/ie[0],Yt=Dt*L,jt=Dt*dn,Ct=lt/(-L+dn),ge=Ct*-L;if(nt.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(ge),q.translateZ(Ct),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),Pt[10]===-1)q.projectionMatrix.copy(nt.projectionMatrix),q.projectionMatrixInverse.copy(nt.projectionMatrixInverse);else{const Et=Dt+Ct,w=we+Ct,x=Yt-ge,k=jt+(lt-ge),Y=ve*we/w*Et,Z=qt*we/w*Et;q.projectionMatrix.makePerspective(x,k,Y,Z,Et,w),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function ct(q,nt){nt===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(nt.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let nt=q.near,bt=q.far;_.texture!==null&&(_.depthNear>0&&(nt=_.depthNear),_.depthFar>0&&(bt=_.depthFar)),M.near=D.near=R.near=nt,M.far=D.far=R.far=bt,(P!==M.near||F!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),P=M.near,F=M.far),R.layers.mask=q.layers.mask|2,D.layers.mask=q.layers.mask|4,M.layers.mask=R.layers.mask|D.layers.mask;const lt=q.parent,Pt=M.cameras;ct(M,lt);for(let ie=0;ie<Pt.length;ie++)ct(Pt[ie],lt);Pt.length===2?V(M,R,D):M.projectionMatrix.copy(R.projectionMatrix),_t(q,M,lt)};function _t(q,nt,bt){bt===null?q.matrix.copy(nt.matrixWorld):(q.matrix.copy(bt.matrixWorld),q.matrix.invert(),q.matrix.multiply(nt.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(nt.projectionMatrix),q.projectionMatrixInverse.copy(nt.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=Ys*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(q){c=q,f!==null&&(f.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)};let wt=null;function $t(q,nt){if(h=nt.getViewerPose(l||o),m=nt,h!==null){const bt=h.views;d!==null&&(t.setRenderTargetFramebuffer(T,d.framebuffer),t.setRenderTarget(T));let lt=!1;bt.length!==M.cameras.length&&(M.cameras.length=0,lt=!0);for(let Dt=0;Dt<bt.length;Dt++){const we=bt[Dt];let ve=null;if(d!==null)ve=d.getViewport(we);else{const L=u.getViewSubImage(f,we);ve=L.viewport,Dt===0&&(t.setRenderTargetTextures(T,L.colorTexture,f.ignoreDepthValues?void 0:L.depthStencilTexture),t.setRenderTarget(T))}let qt=b[Dt];qt===void 0&&(qt=new ln,qt.layers.enable(Dt),qt.viewport=new de,b[Dt]=qt),qt.matrix.fromArray(we.transform.matrix),qt.matrix.decompose(qt.position,qt.quaternion,qt.scale),qt.projectionMatrix.fromArray(we.projectionMatrix),qt.projectionMatrixInverse.copy(qt.projectionMatrix).invert(),qt.viewport.set(ve.x,ve.y,ve.width,ve.height),Dt===0&&(M.matrix.copy(qt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),lt===!0&&M.cameras.push(qt)}const Pt=s.enabledFeatures;if(Pt&&Pt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&u){const Dt=u.getDepthInformation(bt[0]);Dt&&Dt.isValid&&Dt.texture&&_.init(t,Dt,s.renderState)}}for(let bt=0;bt<E.length;bt++){const lt=y[bt],Pt=E[bt];lt!==null&&Pt!==void 0&&Pt.update(lt,nt,l||o)}wt&&wt(q,nt),nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:nt}),m=null}const fe=new su;fe.setAnimationLoop($t),this.setAnimationLoop=function(q){wt=q},this.dispose=function(){}}}const xi=new wn,_x=new ce;function xx(i,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,Vh(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,T,E,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(g,p):p.isMeshToonMaterial?(r(g,p),u(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p)):p.isMeshStandardMaterial?(r(g,p),f(g,p),p.isMeshPhysicalMaterial&&d(g,p,y)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),_(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?c(g,p,T,E):p.isSpriteMaterial?l(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===nn&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===nn&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const T=t.get(p),E=T.envMap,y=T.envMapRotation;E&&(g.envMap.value=E,xi.copy(y),xi.x*=-1,xi.y*=-1,xi.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(xi.y*=-1,xi.z*=-1),g.envMapRotation.value.setFromMatrix4(_x.makeRotationFromEuler(xi)),g.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function c(g,p,T,E){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*T,g.scale.value=E*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function l(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function f(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function d(g,p,T){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===nn&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=T.texture,g.transmissionSamplerSize.value.set(T.width,T.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function _(g,p){const T=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(T.matrixWorld),g.nearDistance.value=T.shadow.camera.near,g.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function vx(i,t,e,n){let s={},r={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(T,E){const y=E.program;n.uniformBlockBinding(T,y)}function l(T,E){let y=s[T.id];y===void 0&&(m(T),y=h(T),s[T.id]=y,T.addEventListener("dispose",g));const I=E.program;n.updateUBOMapping(T,I);const A=t.render.frame;r[T.id]!==A&&(f(T),r[T.id]=A)}function h(T){const E=u();T.__bindingPointIndex=E;const y=i.createBuffer(),I=T.__size,A=T.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,I,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,E,y),y}function u(){for(let T=0;T<a;T++)if(o.indexOf(T)===-1)return o.push(T),T;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(T){const E=s[T.id],y=T.uniforms,I=T.__cache;i.bindBuffer(i.UNIFORM_BUFFER,E);for(let A=0,R=y.length;A<R;A++){const D=Array.isArray(y[A])?y[A]:[y[A]];for(let b=0,M=D.length;b<M;b++){const P=D[b];if(d(P,A,b,I)===!0){const F=P.__offset,B=Array.isArray(P.value)?P.value:[P.value];let W=0;for(let J=0;J<B.length;J++){const X=B[J],Q=_(X);typeof X=="number"||typeof X=="boolean"?(P.__data[0]=X,i.bufferSubData(i.UNIFORM_BUFFER,F+W,P.__data)):X.isMatrix3?(P.__data[0]=X.elements[0],P.__data[1]=X.elements[1],P.__data[2]=X.elements[2],P.__data[3]=0,P.__data[4]=X.elements[3],P.__data[5]=X.elements[4],P.__data[6]=X.elements[5],P.__data[7]=0,P.__data[8]=X.elements[6],P.__data[9]=X.elements[7],P.__data[10]=X.elements[8],P.__data[11]=0):(X.toArray(P.__data,W),W+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,F,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(T,E,y,I){const A=T.value,R=E+"_"+y;if(I[R]===void 0)return typeof A=="number"||typeof A=="boolean"?I[R]=A:I[R]=A.clone(),!0;{const D=I[R];if(typeof A=="number"||typeof A=="boolean"){if(D!==A)return I[R]=A,!0}else if(D.equals(A)===!1)return D.copy(A),!0}return!1}function m(T){const E=T.uniforms;let y=0;const I=16;for(let R=0,D=E.length;R<D;R++){const b=Array.isArray(E[R])?E[R]:[E[R]];for(let M=0,P=b.length;M<P;M++){const F=b[M],B=Array.isArray(F.value)?F.value:[F.value];for(let W=0,J=B.length;W<J;W++){const X=B[W],Q=_(X),V=y%I,ct=V%Q.boundary,_t=V+ct;y+=ct,_t!==0&&I-_t<Q.storage&&(y+=I-_t),F.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=y,y+=Q.storage}}}const A=y%I;return A>0&&(y+=I-A),T.__size=y,T.__cache={},this}function _(T){const E={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(E.boundary=4,E.storage=4):T.isVector2?(E.boundary=8,E.storage=8):T.isVector3||T.isColor?(E.boundary=16,E.storage=12):T.isVector4?(E.boundary=16,E.storage=16):T.isMatrix3?(E.boundary=48,E.storage=48):T.isMatrix4?(E.boundary=64,E.storage=64):T.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",T),E}function g(T){const E=T.target;E.removeEventListener("dispose",g);const y=o.indexOf(E.__bindingPointIndex);o.splice(y,1),i.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function p(){for(const T in s)i.deleteBuffer(s[T]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}class yx{constructor(t={}){const{canvas:e=If(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;const m=new Uint32Array(4),_=new Int32Array(4);let g=null,p=null;const T=[],E=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=cn,this.toneMapping=oi,this.toneMappingExposure=1;const y=this;let I=!1,A=0,R=0,D=null,b=-1,M=null;const P=new de,F=new de;let B=null;const W=new zt(0);let J=0,X=e.width,Q=e.height,V=1,ct=null,_t=null;const wt=new de(0,0,X,Q),$t=new de(0,0,X,Q);let fe=!1;const q=new Pc;let nt=!1,bt=!1;this.transmissionResolutionScale=1;const lt=new ce,Pt=new ce,ie=new S,Dt=new de,we={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ve=!1;function qt(){return D===null?V:1}let L=n;function dn(v,O){return e.getContext(v,O)}try{const v={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${pc}`),e.addEventListener("webglcontextlost",j,!1),e.addEventListener("webglcontextrestored",ft,!1),e.addEventListener("webglcontextcreationerror",dt,!1),L===null){const O="webgl2";if(L=dn(O,v),L===null)throw dn(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(v){throw console.error("THREE.WebGLRenderer: "+v.message),v}let Yt,jt,Ct,ge,Et,w,x,k,Y,Z,$,Tt,ht,xt,Zt,et,vt,Lt,Ut,yt,Kt,Gt,me,U;function rt(){Yt=new Pg(L),Yt.init(),Gt=new dx(L,Yt),jt=new bg(L,Yt,t,Gt),Ct=new hx(L,Yt),jt.reverseDepthBuffer&&f&&Ct.buffers.depth.setReversed(!0),ge=new Dg(L),Et=new J_,w=new ux(L,Yt,Ct,Et,jt,Gt,ge),x=new Eg(y),k=new Rg(y),Y=new kp(L),me=new Mg(L,Y),Z=new Ig(L,Y,ge,me),$=new Og(L,Z,Y,ge),Ut=new Ug(L,jt,w),et=new Tg(Et),Tt=new K_(y,x,k,Yt,jt,me,et),ht=new xx(y,Et),xt=new Q_,Zt=new rx(Yt),Lt=new yg(y,x,k,Ct,$,d,c),vt=new cx(y,$,jt),U=new vx(L,ge,jt,Ct),yt=new Sg(L,Yt,ge),Kt=new Lg(L,Yt,ge),ge.programs=Tt.programs,y.capabilities=jt,y.extensions=Yt,y.properties=Et,y.renderLists=xt,y.shadowMap=vt,y.state=Ct,y.info=ge}rt();const H=new gx(y,L);this.xr=H,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const v=Yt.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){const v=Yt.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(v){v!==void 0&&(V=v,this.setSize(X,Q,!1))},this.getSize=function(v){return v.set(X,Q)},this.setSize=function(v,O,z=!0){if(H.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}X=v,Q=O,e.width=Math.floor(v*V),e.height=Math.floor(O*V),z===!0&&(e.style.width=v+"px",e.style.height=O+"px"),this.setViewport(0,0,v,O)},this.getDrawingBufferSize=function(v){return v.set(X*V,Q*V).floor()},this.setDrawingBufferSize=function(v,O,z){X=v,Q=O,V=z,e.width=Math.floor(v*z),e.height=Math.floor(O*z),this.setViewport(0,0,v,O)},this.getCurrentViewport=function(v){return v.copy(P)},this.getViewport=function(v){return v.copy(wt)},this.setViewport=function(v,O,z,G){v.isVector4?wt.set(v.x,v.y,v.z,v.w):wt.set(v,O,z,G),Ct.viewport(P.copy(wt).multiplyScalar(V).round())},this.getScissor=function(v){return v.copy($t)},this.setScissor=function(v,O,z,G){v.isVector4?$t.set(v.x,v.y,v.z,v.w):$t.set(v,O,z,G),Ct.scissor(F.copy($t).multiplyScalar(V).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(v){Ct.setScissorTest(fe=v)},this.setOpaqueSort=function(v){ct=v},this.setTransparentSort=function(v){_t=v},this.getClearColor=function(v){return v.copy(Lt.getClearColor())},this.setClearColor=function(){Lt.setClearColor(...arguments)},this.getClearAlpha=function(){return Lt.getClearAlpha()},this.setClearAlpha=function(){Lt.setClearAlpha(...arguments)},this.clear=function(v=!0,O=!0,z=!0){let G=0;if(v){let N=!1;if(D!==null){const tt=D.texture.format;N=tt===Sc||tt===Mc||tt===yc}if(N){const tt=D.texture.type,ot=tt===$n||tt===Pi||tt===qs||tt===fs||tt===_c||tt===xc,gt=Lt.getClearColor(),Mt=Lt.getClearAlpha(),Ot=gt.r,Nt=gt.g,At=gt.b;ot?(m[0]=Ot,m[1]=Nt,m[2]=At,m[3]=Mt,L.clearBufferuiv(L.COLOR,0,m)):(_[0]=Ot,_[1]=Nt,_[2]=At,_[3]=Mt,L.clearBufferiv(L.COLOR,0,_))}else G|=L.COLOR_BUFFER_BIT}O&&(G|=L.DEPTH_BUFFER_BIT),z&&(G|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",j,!1),e.removeEventListener("webglcontextrestored",ft,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),Lt.dispose(),xt.dispose(),Zt.dispose(),Et.dispose(),x.dispose(),k.dispose(),$.dispose(),me.dispose(),U.dispose(),Tt.dispose(),H.dispose(),H.removeEventListener("sessionstart",Kc),H.removeEventListener("sessionend",Jc),ui.stop()};function j(v){v.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),I=!0}function ft(){console.log("THREE.WebGLRenderer: Context Restored."),I=!1;const v=ge.autoReset,O=vt.enabled,z=vt.autoUpdate,G=vt.needsUpdate,N=vt.type;rt(),ge.autoReset=v,vt.enabled=O,vt.autoUpdate=z,vt.needsUpdate=G,vt.type=N}function dt(v){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function Bt(v){const O=v.target;O.removeEventListener("dispose",Bt),Me(O)}function Me(v){Ve(v),Et.remove(v)}function Ve(v){const O=Et.get(v).programs;O!==void 0&&(O.forEach(function(z){Tt.releaseProgram(z)}),v.isShaderMaterial&&Tt.releaseShaderCache(v))}this.renderBufferDirect=function(v,O,z,G,N,tt){O===null&&(O=we);const ot=N.isMesh&&N.matrixWorld.determinant()<0,gt=vd(v,O,z,G,N);Ct.setMaterial(G,ot);let Mt=z.index,Ot=1;if(G.wireframe===!0){if(Mt=Z.getWireframeAttribute(z),Mt===void 0)return;Ot=2}const Nt=z.drawRange,At=z.attributes.position;let Qt=Nt.start*Ot,oe=(Nt.start+Nt.count)*Ot;tt!==null&&(Qt=Math.max(Qt,tt.start*Ot),oe=Math.min(oe,(tt.start+tt.count)*Ot)),Mt!==null?(Qt=Math.max(Qt,0),oe=Math.min(oe,Mt.count)):At!=null&&(Qt=Math.max(Qt,0),oe=Math.min(oe,At.count));const Ae=oe-Qt;if(Ae<0||Ae===1/0)return;me.setup(N,G,gt,z,Mt);let Se,ee=yt;if(Mt!==null&&(Se=Y.get(Mt),ee=Kt,ee.setIndex(Se)),N.isMesh)G.wireframe===!0?(Ct.setLineWidth(G.wireframeLinewidth*qt()),ee.setMode(L.LINES)):ee.setMode(L.TRIANGLES);else if(N.isLine){let Rt=G.linewidth;Rt===void 0&&(Rt=1),Ct.setLineWidth(Rt*qt()),N.isLineSegments?ee.setMode(L.LINES):N.isLineLoop?ee.setMode(L.LINE_LOOP):ee.setMode(L.LINE_STRIP)}else N.isPoints?ee.setMode(L.POINTS):N.isSprite&&ee.setMode(L.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)vi("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ee.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(Yt.get("WEBGL_multi_draw"))ee.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const Rt=N._multiDrawStarts,Ge=N._multiDrawCounts,ae=N._multiDrawCount,xn=Mt?Y.get(Mt).bytesPerElement:1,Fi=Et.get(G).currentProgram.getUniforms();for(let rn=0;rn<ae;rn++)Fi.setValue(L,"_gl_DrawID",rn),ee.render(Rt[rn]/xn,Ge[rn])}else if(N.isInstancedMesh)ee.renderInstances(Qt,Ae,N.count);else if(z.isInstancedBufferGeometry){const Rt=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,Ge=Math.min(z.instanceCount,Rt);ee.renderInstances(Qt,Ae,Ge)}else ee.render(Qt,Ae)};function le(v,O,z){v.transparent===!0&&v.side===Ie&&v.forceSinglePass===!1?(v.side=nn,v.needsUpdate=!0,ir(v,O,z),v.side=ci,v.needsUpdate=!0,ir(v,O,z),v.side=Ie):ir(v,O,z)}this.compile=function(v,O,z=null){z===null&&(z=v),p=Zt.get(z),p.init(O),E.push(p),z.traverseVisible(function(N){N.isLight&&N.layers.test(O.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),v!==z&&v.traverseVisible(function(N){N.isLight&&N.layers.test(O.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();const G=new Set;return v.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const tt=N.material;if(tt)if(Array.isArray(tt))for(let ot=0;ot<tt.length;ot++){const gt=tt[ot];le(gt,z,N),G.add(gt)}else le(tt,z,N),G.add(tt)}),p=E.pop(),G},this.compileAsync=function(v,O,z=null){const G=this.compile(v,O,z);return new Promise(N=>{function tt(){if(G.forEach(function(ot){Et.get(ot).currentProgram.isReady()&&G.delete(ot)}),G.size===0){N(v);return}setTimeout(tt,10)}Yt.get("KHR_parallel_shader_compile")!==null?tt():setTimeout(tt,10)})};let _n=null;function Dn(v){_n&&_n(v)}function Kc(){ui.stop()}function Jc(){ui.start()}const ui=new su;ui.setAnimationLoop(Dn),typeof self<"u"&&ui.setContext(self),this.setAnimationLoop=function(v){_n=v,H.setAnimationLoop(v),v===null?ui.stop():ui.start()},H.addEventListener("sessionstart",Kc),H.addEventListener("sessionend",Jc),this.render=function(v,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),H.enabled===!0&&H.isPresenting===!0&&(H.cameraAutoUpdate===!0&&H.updateCamera(O),O=H.getCamera()),v.isScene===!0&&v.onBeforeRender(y,v,O,D),p=Zt.get(v,E.length),p.init(O),E.push(p),Pt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),q.setFromProjectionMatrix(Pt),bt=this.localClippingEnabled,nt=et.init(this.clippingPlanes,bt),g=xt.get(v,T.length),g.init(),T.push(g),H.enabled===!0&&H.isPresenting===!0){const tt=y.xr.getDepthSensingMesh();tt!==null&&fo(tt,O,-1/0,y.sortObjects)}fo(v,O,0,y.sortObjects),g.finish(),y.sortObjects===!0&&g.sort(ct,_t),ve=H.enabled===!1||H.isPresenting===!1||H.hasDepthSensing()===!1,ve&&Lt.addToRenderList(g,v),this.info.render.frame++,nt===!0&&et.beginShadows();const z=p.state.shadowsArray;vt.render(z,v,O),nt===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();const G=g.opaque,N=g.transmissive;if(p.setupLights(),O.isArrayCamera){const tt=O.cameras;if(N.length>0)for(let ot=0,gt=tt.length;ot<gt;ot++){const Mt=tt[ot];Qc(G,N,v,Mt)}ve&&Lt.render(v);for(let ot=0,gt=tt.length;ot<gt;ot++){const Mt=tt[ot];Zc(g,v,Mt,Mt.viewport)}}else N.length>0&&Qc(G,N,v,O),ve&&Lt.render(v),Zc(g,v,O);D!==null&&R===0&&(w.updateMultisampleRenderTarget(D),w.updateRenderTargetMipmap(D)),v.isScene===!0&&v.onAfterRender(y,v,O),me.resetDefaultState(),b=-1,M=null,E.pop(),E.length>0?(p=E[E.length-1],nt===!0&&et.setGlobalState(y.clippingPlanes,p.state.camera)):p=null,T.pop(),T.length>0?g=T[T.length-1]:g=null};function fo(v,O,z,G){if(v.visible===!1)return;if(v.layers.test(O.layers)){if(v.isGroup)z=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(O);else if(v.isLight)p.pushLight(v),v.castShadow&&p.pushShadow(v);else if(v.isSprite){if(!v.frustumCulled||q.intersectsSprite(v)){G&&Dt.setFromMatrixPosition(v.matrixWorld).applyMatrix4(Pt);const ot=$.update(v),gt=v.material;gt.visible&&g.push(v,ot,gt,z,Dt.z,null)}}else if((v.isMesh||v.isLine||v.isPoints)&&(!v.frustumCulled||q.intersectsObject(v))){const ot=$.update(v),gt=v.material;if(G&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),Dt.copy(v.boundingSphere.center)):(ot.boundingSphere===null&&ot.computeBoundingSphere(),Dt.copy(ot.boundingSphere.center)),Dt.applyMatrix4(v.matrixWorld).applyMatrix4(Pt)),Array.isArray(gt)){const Mt=ot.groups;for(let Ot=0,Nt=Mt.length;Ot<Nt;Ot++){const At=Mt[Ot],Qt=gt[At.materialIndex];Qt&&Qt.visible&&g.push(v,ot,Qt,z,Dt.z,At)}}else gt.visible&&g.push(v,ot,gt,z,Dt.z,null)}}const tt=v.children;for(let ot=0,gt=tt.length;ot<gt;ot++)fo(tt[ot],O,z,G)}function Zc(v,O,z,G){const N=v.opaque,tt=v.transmissive,ot=v.transparent;p.setupLightsView(z),nt===!0&&et.setGlobalState(y.clippingPlanes,z),G&&Ct.viewport(P.copy(G)),N.length>0&&nr(N,O,z),tt.length>0&&nr(tt,O,z),ot.length>0&&nr(ot,O,z),Ct.buffers.depth.setTest(!0),Ct.buffers.depth.setMask(!0),Ct.buffers.color.setMask(!0),Ct.setPolygonOffset(!1)}function Qc(v,O,z,G){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[G.id]===void 0&&(p.state.transmissionRenderTarget[G.id]=new Ii(1,1,{generateMipmaps:!0,type:Yt.has("EXT_color_buffer_half_float")||Yt.has("EXT_color_buffer_float")?Zs:$n,minFilter:Hn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ne.workingColorSpace}));const tt=p.state.transmissionRenderTarget[G.id],ot=G.viewport||P;tt.setSize(ot.z*y.transmissionResolutionScale,ot.w*y.transmissionResolutionScale);const gt=y.getRenderTarget();y.setRenderTarget(tt),y.getClearColor(W),J=y.getClearAlpha(),J<1&&y.setClearColor(16777215,.5),y.clear(),ve&&Lt.render(z);const Mt=y.toneMapping;y.toneMapping=oi;const Ot=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),p.setupLightsView(G),nt===!0&&et.setGlobalState(y.clippingPlanes,G),nr(v,z,G),w.updateMultisampleRenderTarget(tt),w.updateRenderTargetMipmap(tt),Yt.has("WEBGL_multisampled_render_to_texture")===!1){let Nt=!1;for(let At=0,Qt=O.length;At<Qt;At++){const oe=O[At],Ae=oe.object,Se=oe.geometry,ee=oe.material,Rt=oe.group;if(ee.side===Ie&&Ae.layers.test(G.layers)){const Ge=ee.side;ee.side=nn,ee.needsUpdate=!0,tl(Ae,z,G,Se,ee,Rt),ee.side=Ge,ee.needsUpdate=!0,Nt=!0}}Nt===!0&&(w.updateMultisampleRenderTarget(tt),w.updateRenderTargetMipmap(tt))}y.setRenderTarget(gt),y.setClearColor(W,J),Ot!==void 0&&(G.viewport=Ot),y.toneMapping=Mt}function nr(v,O,z){const G=O.isScene===!0?O.overrideMaterial:null;for(let N=0,tt=v.length;N<tt;N++){const ot=v[N],gt=ot.object,Mt=ot.geometry,Ot=G===null?ot.material:G,Nt=ot.group;gt.layers.test(z.layers)&&tl(gt,O,z,Mt,Ot,Nt)}}function tl(v,O,z,G,N,tt){v.onBeforeRender(y,O,z,G,N,tt),v.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),N.onBeforeRender(y,O,z,G,v,tt),N.transparent===!0&&N.side===Ie&&N.forceSinglePass===!1?(N.side=nn,N.needsUpdate=!0,y.renderBufferDirect(z,O,G,N,v,tt),N.side=ci,N.needsUpdate=!0,y.renderBufferDirect(z,O,G,N,v,tt),N.side=Ie):y.renderBufferDirect(z,O,G,N,v,tt),v.onAfterRender(y,O,z,G,N,tt)}function ir(v,O,z){O.isScene!==!0&&(O=we);const G=Et.get(v),N=p.state.lights,tt=p.state.shadowsArray,ot=N.state.version,gt=Tt.getParameters(v,N.state,tt,O,z),Mt=Tt.getProgramCacheKey(gt);let Ot=G.programs;G.environment=v.isMeshStandardMaterial?O.environment:null,G.fog=O.fog,G.envMap=(v.isMeshStandardMaterial?k:x).get(v.envMap||G.environment),G.envMapRotation=G.environment!==null&&v.envMap===null?O.environmentRotation:v.envMapRotation,Ot===void 0&&(v.addEventListener("dispose",Bt),Ot=new Map,G.programs=Ot);let Nt=Ot.get(Mt);if(Nt!==void 0){if(G.currentProgram===Nt&&G.lightsStateVersion===ot)return nl(v,gt),Nt}else gt.uniforms=Tt.getUniforms(v),v.onBeforeCompile(gt,y),Nt=Tt.acquireProgram(gt,Mt),Ot.set(Mt,Nt),G.uniforms=gt.uniforms;const At=G.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(At.clippingPlanes=et.uniform),nl(v,gt),G.needsLights=Md(v),G.lightsStateVersion=ot,G.needsLights&&(At.ambientLightColor.value=N.state.ambient,At.lightProbe.value=N.state.probe,At.directionalLights.value=N.state.directional,At.directionalLightShadows.value=N.state.directionalShadow,At.spotLights.value=N.state.spot,At.spotLightShadows.value=N.state.spotShadow,At.rectAreaLights.value=N.state.rectArea,At.ltc_1.value=N.state.rectAreaLTC1,At.ltc_2.value=N.state.rectAreaLTC2,At.pointLights.value=N.state.point,At.pointLightShadows.value=N.state.pointShadow,At.hemisphereLights.value=N.state.hemi,At.directionalShadowMap.value=N.state.directionalShadowMap,At.directionalShadowMatrix.value=N.state.directionalShadowMatrix,At.spotShadowMap.value=N.state.spotShadowMap,At.spotLightMatrix.value=N.state.spotLightMatrix,At.spotLightMap.value=N.state.spotLightMap,At.pointShadowMap.value=N.state.pointShadowMap,At.pointShadowMatrix.value=N.state.pointShadowMatrix),G.currentProgram=Nt,G.uniformsList=null,Nt}function el(v){if(v.uniformsList===null){const O=v.currentProgram.getUniforms();v.uniformsList=Gr.seqWithValue(O.seq,v.uniforms)}return v.uniformsList}function nl(v,O){const z=Et.get(v);z.outputColorSpace=O.outputColorSpace,z.batching=O.batching,z.batchingColor=O.batchingColor,z.instancing=O.instancing,z.instancingColor=O.instancingColor,z.instancingMorph=O.instancingMorph,z.skinning=O.skinning,z.morphTargets=O.morphTargets,z.morphNormals=O.morphNormals,z.morphColors=O.morphColors,z.morphTargetsCount=O.morphTargetsCount,z.numClippingPlanes=O.numClippingPlanes,z.numIntersection=O.numClipIntersection,z.vertexAlphas=O.vertexAlphas,z.vertexTangents=O.vertexTangents,z.toneMapping=O.toneMapping}function vd(v,O,z,G,N){O.isScene!==!0&&(O=we),w.resetTextureUnits();const tt=O.fog,ot=G.isMeshStandardMaterial?O.environment:null,gt=D===null?y.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:ms,Mt=(G.isMeshStandardMaterial?k:x).get(G.envMap||ot),Ot=G.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Nt=!!z.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),At=!!z.morphAttributes.position,Qt=!!z.morphAttributes.normal,oe=!!z.morphAttributes.color;let Ae=oi;G.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(Ae=y.toneMapping);const Se=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,ee=Se!==void 0?Se.length:0,Rt=Et.get(G),Ge=p.state.lights;if(nt===!0&&(bt===!0||v!==M)){const je=v===M&&G.id===b;et.setState(G,v,je)}let ae=!1;G.version===Rt.__version?(Rt.needsLights&&Rt.lightsStateVersion!==Ge.state.version||Rt.outputColorSpace!==gt||N.isBatchedMesh&&Rt.batching===!1||!N.isBatchedMesh&&Rt.batching===!0||N.isBatchedMesh&&Rt.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Rt.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Rt.instancing===!1||!N.isInstancedMesh&&Rt.instancing===!0||N.isSkinnedMesh&&Rt.skinning===!1||!N.isSkinnedMesh&&Rt.skinning===!0||N.isInstancedMesh&&Rt.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Rt.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Rt.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Rt.instancingMorph===!1&&N.morphTexture!==null||Rt.envMap!==Mt||G.fog===!0&&Rt.fog!==tt||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==et.numPlanes||Rt.numIntersection!==et.numIntersection)||Rt.vertexAlphas!==Ot||Rt.vertexTangents!==Nt||Rt.morphTargets!==At||Rt.morphNormals!==Qt||Rt.morphColors!==oe||Rt.toneMapping!==Ae||Rt.morphTargetsCount!==ee)&&(ae=!0):(ae=!0,Rt.__version=G.version);let xn=Rt.currentProgram;ae===!0&&(xn=ir(G,O,N));let Fi=!1,rn=!1,bs=!1;const xe=xn.getUniforms(),fn=Rt.uniforms;if(Ct.useProgram(xn.program)&&(Fi=!0,rn=!0,bs=!0),G.id!==b&&(b=G.id,rn=!0),Fi||M!==v){Ct.buffers.depth.getReversed()?(lt.copy(v.projectionMatrix),Df(lt),Uf(lt),xe.setValue(L,"projectionMatrix",lt)):xe.setValue(L,"projectionMatrix",v.projectionMatrix),xe.setValue(L,"viewMatrix",v.matrixWorldInverse);const tn=xe.map.cameraPosition;tn!==void 0&&tn.setValue(L,ie.setFromMatrixPosition(v.matrixWorld)),jt.logarithmicDepthBuffer&&xe.setValue(L,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&xe.setValue(L,"isOrthographic",v.isOrthographicCamera===!0),M!==v&&(M=v,rn=!0,bs=!0)}if(N.isSkinnedMesh){xe.setOptional(L,N,"bindMatrix"),xe.setOptional(L,N,"bindMatrixInverse");const je=N.skeleton;je&&(je.boneTexture===null&&je.computeBoneTexture(),xe.setValue(L,"boneTexture",je.boneTexture,w))}N.isBatchedMesh&&(xe.setOptional(L,N,"batchingTexture"),xe.setValue(L,"batchingTexture",N._matricesTexture,w),xe.setOptional(L,N,"batchingIdTexture"),xe.setValue(L,"batchingIdTexture",N._indirectTexture,w),xe.setOptional(L,N,"batchingColorTexture"),N._colorsTexture!==null&&xe.setValue(L,"batchingColorTexture",N._colorsTexture,w));const pn=z.morphAttributes;if((pn.position!==void 0||pn.normal!==void 0||pn.color!==void 0)&&Ut.update(N,z,xn),(rn||Rt.receiveShadow!==N.receiveShadow)&&(Rt.receiveShadow=N.receiveShadow,xe.setValue(L,"receiveShadow",N.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(fn.envMap.value=Mt,fn.flipEnvMap.value=Mt.isCubeTexture&&Mt.isRenderTargetTexture===!1?-1:1),G.isMeshStandardMaterial&&G.envMap===null&&O.environment!==null&&(fn.envMapIntensity.value=O.environmentIntensity),rn&&(xe.setValue(L,"toneMappingExposure",y.toneMappingExposure),Rt.needsLights&&yd(fn,bs),tt&&G.fog===!0&&ht.refreshFogUniforms(fn,tt),ht.refreshMaterialUniforms(fn,G,V,Q,p.state.transmissionRenderTarget[v.id]),Gr.upload(L,el(Rt),fn,w)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Gr.upload(L,el(Rt),fn,w),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&xe.setValue(L,"center",N.center),xe.setValue(L,"modelViewMatrix",N.modelViewMatrix),xe.setValue(L,"normalMatrix",N.normalMatrix),xe.setValue(L,"modelMatrix",N.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){const je=G.uniformsGroups;for(let tn=0,po=je.length;tn<po;tn++){const di=je[tn];U.update(di,xn),U.bind(di,xn)}}return xn}function yd(v,O){v.ambientLightColor.needsUpdate=O,v.lightProbe.needsUpdate=O,v.directionalLights.needsUpdate=O,v.directionalLightShadows.needsUpdate=O,v.pointLights.needsUpdate=O,v.pointLightShadows.needsUpdate=O,v.spotLights.needsUpdate=O,v.spotLightShadows.needsUpdate=O,v.rectAreaLights.needsUpdate=O,v.hemisphereLights.needsUpdate=O}function Md(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(v,O,z){Et.get(v.texture).__webglTexture=O,Et.get(v.depthTexture).__webglTexture=z;const G=Et.get(v);G.__hasExternalTextures=!0,G.__autoAllocateDepthBuffer=z===void 0,G.__autoAllocateDepthBuffer||Yt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),G.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(v,O){const z=Et.get(v);z.__webglFramebuffer=O,z.__useDefaultFramebuffer=O===void 0};const Sd=L.createFramebuffer();this.setRenderTarget=function(v,O=0,z=0){D=v,A=O,R=z;let G=!0,N=null,tt=!1,ot=!1;if(v){const Mt=Et.get(v);if(Mt.__useDefaultFramebuffer!==void 0)Ct.bindFramebuffer(L.FRAMEBUFFER,null),G=!1;else if(Mt.__webglFramebuffer===void 0)w.setupRenderTarget(v);else if(Mt.__hasExternalTextures)w.rebindTextures(v,Et.get(v.texture).__webglTexture,Et.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){const At=v.depthTexture;if(Mt.__boundDepthTexture!==At){if(At!==null&&Et.has(At)&&(v.width!==At.image.width||v.height!==At.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");w.setupDepthRenderbuffer(v)}}const Ot=v.texture;(Ot.isData3DTexture||Ot.isDataArrayTexture||Ot.isCompressedArrayTexture)&&(ot=!0);const Nt=Et.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(Nt[O])?N=Nt[O][z]:N=Nt[O],tt=!0):v.samples>0&&w.useMultisampledRTT(v)===!1?N=Et.get(v).__webglMultisampledFramebuffer:Array.isArray(Nt)?N=Nt[z]:N=Nt,P.copy(v.viewport),F.copy(v.scissor),B=v.scissorTest}else P.copy(wt).multiplyScalar(V).floor(),F.copy($t).multiplyScalar(V).floor(),B=fe;if(z!==0&&(N=Sd),Ct.bindFramebuffer(L.FRAMEBUFFER,N)&&G&&Ct.drawBuffers(v,N),Ct.viewport(P),Ct.scissor(F),Ct.setScissorTest(B),tt){const Mt=Et.get(v.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+O,Mt.__webglTexture,z)}else if(ot){const Mt=Et.get(v.texture),Ot=O;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,Mt.__webglTexture,z,Ot)}else if(v!==null&&z!==0){const Mt=Et.get(v.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Mt.__webglTexture,z)}b=-1},this.readRenderTargetPixels=function(v,O,z,G,N,tt,ot){if(!(v&&v.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let gt=Et.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&ot!==void 0&&(gt=gt[ot]),gt){Ct.bindFramebuffer(L.FRAMEBUFFER,gt);try{const Mt=v.texture,Ot=Mt.format,Nt=Mt.type;if(!jt.textureFormatReadable(Ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!jt.textureTypeReadable(Nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=v.width-G&&z>=0&&z<=v.height-N&&L.readPixels(O,z,G,N,Gt.convert(Ot),Gt.convert(Nt),tt)}finally{const Mt=D!==null?Et.get(D).__webglFramebuffer:null;Ct.bindFramebuffer(L.FRAMEBUFFER,Mt)}}},this.readRenderTargetPixelsAsync=async function(v,O,z,G,N,tt,ot){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let gt=Et.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&ot!==void 0&&(gt=gt[ot]),gt){const Mt=v.texture,Ot=Mt.format,Nt=Mt.type;if(!jt.textureFormatReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!jt.textureTypeReadable(Nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=v.width-G&&z>=0&&z<=v.height-N){Ct.bindFramebuffer(L.FRAMEBUFFER,gt);const At=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,At),L.bufferData(L.PIXEL_PACK_BUFFER,tt.byteLength,L.STREAM_READ),L.readPixels(O,z,G,N,Gt.convert(Ot),Gt.convert(Nt),0);const Qt=D!==null?Et.get(D).__webglFramebuffer:null;Ct.bindFramebuffer(L.FRAMEBUFFER,Qt);const oe=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await Lf(L,oe,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,At),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,tt),L.deleteBuffer(At),L.deleteSync(oe),tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(v,O=null,z=0){v.isTexture!==!0&&(vi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,v=arguments[1]);const G=Math.pow(2,-z),N=Math.floor(v.image.width*G),tt=Math.floor(v.image.height*G),ot=O!==null?O.x:0,gt=O!==null?O.y:0;w.setTexture2D(v,0),L.copyTexSubImage2D(L.TEXTURE_2D,z,0,0,ot,gt,N,tt),Ct.unbindTexture()};const bd=L.createFramebuffer(),Td=L.createFramebuffer();this.copyTextureToTexture=function(v,O,z=null,G=null,N=0,tt=null){v.isTexture!==!0&&(vi("WebGLRenderer: copyTextureToTexture function signature has changed."),G=arguments[0]||null,v=arguments[1],O=arguments[2],tt=arguments[3]||0,z=null),tt===null&&(N!==0?(vi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),tt=N,N=0):tt=0);let ot,gt,Mt,Ot,Nt,At,Qt,oe,Ae;const Se=v.isCompressedTexture?v.mipmaps[tt]:v.image;if(z!==null)ot=z.max.x-z.min.x,gt=z.max.y-z.min.y,Mt=z.isBox3?z.max.z-z.min.z:1,Ot=z.min.x,Nt=z.min.y,At=z.isBox3?z.min.z:0;else{const pn=Math.pow(2,-N);ot=Math.floor(Se.width*pn),gt=Math.floor(Se.height*pn),v.isDataArrayTexture?Mt=Se.depth:v.isData3DTexture?Mt=Math.floor(Se.depth*pn):Mt=1,Ot=0,Nt=0,At=0}G!==null?(Qt=G.x,oe=G.y,Ae=G.z):(Qt=0,oe=0,Ae=0);const ee=Gt.convert(O.format),Rt=Gt.convert(O.type);let Ge;O.isData3DTexture?(w.setTexture3D(O,0),Ge=L.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(w.setTexture2DArray(O,0),Ge=L.TEXTURE_2D_ARRAY):(w.setTexture2D(O,0),Ge=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,O.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,O.unpackAlignment);const ae=L.getParameter(L.UNPACK_ROW_LENGTH),xn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Fi=L.getParameter(L.UNPACK_SKIP_PIXELS),rn=L.getParameter(L.UNPACK_SKIP_ROWS),bs=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,Se.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Se.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ot),L.pixelStorei(L.UNPACK_SKIP_ROWS,Nt),L.pixelStorei(L.UNPACK_SKIP_IMAGES,At);const xe=v.isDataArrayTexture||v.isData3DTexture,fn=O.isDataArrayTexture||O.isData3DTexture;if(v.isDepthTexture){const pn=Et.get(v),je=Et.get(O),tn=Et.get(pn.__renderTarget),po=Et.get(je.__renderTarget);Ct.bindFramebuffer(L.READ_FRAMEBUFFER,tn.__webglFramebuffer),Ct.bindFramebuffer(L.DRAW_FRAMEBUFFER,po.__webglFramebuffer);for(let di=0;di<Mt;di++)xe&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Et.get(v).__webglTexture,N,At+di),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Et.get(O).__webglTexture,tt,Ae+di)),L.blitFramebuffer(Ot,Nt,ot,gt,Qt,oe,ot,gt,L.DEPTH_BUFFER_BIT,L.NEAREST);Ct.bindFramebuffer(L.READ_FRAMEBUFFER,null),Ct.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(N!==0||v.isRenderTargetTexture||Et.has(v)){const pn=Et.get(v),je=Et.get(O);Ct.bindFramebuffer(L.READ_FRAMEBUFFER,bd),Ct.bindFramebuffer(L.DRAW_FRAMEBUFFER,Td);for(let tn=0;tn<Mt;tn++)xe?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,pn.__webglTexture,N,At+tn):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,pn.__webglTexture,N),fn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,je.__webglTexture,tt,Ae+tn):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,je.__webglTexture,tt),N!==0?L.blitFramebuffer(Ot,Nt,ot,gt,Qt,oe,ot,gt,L.COLOR_BUFFER_BIT,L.NEAREST):fn?L.copyTexSubImage3D(Ge,tt,Qt,oe,Ae+tn,Ot,Nt,ot,gt):L.copyTexSubImage2D(Ge,tt,Qt,oe,Ot,Nt,ot,gt);Ct.bindFramebuffer(L.READ_FRAMEBUFFER,null),Ct.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else fn?v.isDataTexture||v.isData3DTexture?L.texSubImage3D(Ge,tt,Qt,oe,Ae,ot,gt,Mt,ee,Rt,Se.data):O.isCompressedArrayTexture?L.compressedTexSubImage3D(Ge,tt,Qt,oe,Ae,ot,gt,Mt,ee,Se.data):L.texSubImage3D(Ge,tt,Qt,oe,Ae,ot,gt,Mt,ee,Rt,Se):v.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,tt,Qt,oe,ot,gt,ee,Rt,Se.data):v.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,tt,Qt,oe,Se.width,Se.height,ee,Se.data):L.texSubImage2D(L.TEXTURE_2D,tt,Qt,oe,ot,gt,ee,Rt,Se);L.pixelStorei(L.UNPACK_ROW_LENGTH,ae),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,xn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Fi),L.pixelStorei(L.UNPACK_SKIP_ROWS,rn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,bs),tt===0&&O.generateMipmaps&&L.generateMipmap(Ge),Ct.unbindTexture()},this.copyTextureToTexture3D=function(v,O,z=null,G=null,N=0){return v.isTexture!==!0&&(vi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),z=arguments[0]||null,G=arguments[1]||null,v=arguments[2],O=arguments[3],N=arguments[4]||0),vi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(v,O,z,G,N)},this.initRenderTarget=function(v){Et.get(v).__webglFramebuffer===void 0&&w.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?w.setTextureCube(v,0):v.isData3DTexture?w.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?w.setTexture2DArray(v,0):w.setTexture2D(v,0),Ct.unbindTexture()},this.resetState=function(){A=0,R=0,D=null,Ct.reset(),me.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=ne._getDrawingBufferColorSpace(t),e.unpackColorSpace=ne._getUnpackColorSpace()}}const Mx=["pistol_shot","balloon_pop","doe_deflate","rubber_squeak","deer_snort","bonus_ding","round_start","round_complete","countdown_tick","penalty_buzzer","bear_roar","bear_attack","gorilla_roar","gorilla_attack","yeti_roar","yeti_attack","ambience_temperate","ambience_tropical","ambience_mountain"];class Sx{constructor(){this.ctx=null,this.masterGain=null,this.noiseBuffer=null,this.audioBuffers=new Map,this.loadingPromises=new Map,this.activeBiome="temperate",this.currentAmbienceSource=null,this.currentAmbienceGain=null,this.isAmbienceRunning=!1,this.proceduralAmbienceActive=!1,this.init=this.init.bind(this),this.ensureContext=this.ensureContext.bind(this),this.setBiomeAmbience=this.setBiomeAmbience.bind(this)}init(){if(this.ctx){this.ctx.state==="suspended"&&this.ctx.resume();return}if(typeof window>"u")return;const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ctx=new t,this.masterGain=this.ctx.createGain(),this.masterGain.gain.setValueAtTime(.7,this.ctx.currentTime),this.masterGain.connect(this.ctx.destination);const e=this.ctx.sampleRate;this.noiseBuffer=this.ctx.createBuffer(1,e,this.ctx.sampleRate);const n=this.noiseBuffer.getChannelData(0);for(let s=0;s<e;s++)n[s]=Math.random()*2-1;this._preloadAllAudio()}ensureContext(){this.init(),this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume()}_preloadAllAudio(){typeof window>"u"||typeof fetch>"u"||!this.ctx||Mx.forEach(t=>{if(this.audioBuffers.has(t)||this.loadingPromises.has(t))return;const e=fetch(`./audio/${t}.mp3`).then(n=>{if(!n.ok)throw new Error(`HTTP ${n.status} fetching ${t}.mp3`);return n.arrayBuffer()}).then(n=>this.ctx.decodeAudioData(n)).then(n=>{this.audioBuffers.set(t,n),t===`ambience_${this.activeBiome}`&&this.isAmbienceRunning&&!this.currentAmbienceSource&&this._startAmbienceTrack(this.activeBiome,.28,1)}).catch(n=>{console.warn(`[SoundEngine] Could not load ./audio/${t}.mp3, using procedural fallback:`,n.message)});this.loadingPromises.set(t,e)})}playSample(t,{volume:e=1,playbackRate:n=1,loop:s=!1}={}){if(this.ensureContext(),!this.ctx)return!1;const r=this.audioBuffers.get(t);if(!r)return this.loadingPromises.has(t)||this._preloadAllAudio(),!1;try{const o=this.ctx.currentTime,a=this.ctx.createBufferSource();a.buffer=r,a.playbackRate.setValueAtTime(n,o),a.loop=s;const c=this.ctx.createGain();return c.gain.setValueAtTime(e,o),a.connect(c),c.connect(this.masterGain),a.start(o),{source:a,gain:c}}catch(o){return console.warn(`[SoundEngine] playSample("${t}") error:`,o),!1}}setBiomeAmbience(t="temperate"){t!=="temperate"&&t!=="tropical"&&t!=="mountain"&&(t="temperate");const e=this.activeBiome;if(this.activeBiome=t,this.ensureContext(),!this.ctx||this.currentAmbienceSource&&e===t&&this.isAmbienceRunning)return;const n=1.2,s=.28;if(this.currentAmbienceGain&&this.currentAmbienceSource){const r=this.currentAmbienceGain,o=this.currentAmbienceSource,a=this.ctx.currentTime;try{r.gain.cancelScheduledValues(a),r.gain.setValueAtTime(r.gain.value,a),r.gain.linearRampToValueAtTime(.001,a+n),setTimeout(()=>{try{o.stop(),o.disconnect(),r.disconnect()}catch{}},n*1e3+50)}catch{}this.currentAmbienceGain=null,this.currentAmbienceSource=null}this._startAmbienceTrack(t,s,n)}_startAmbienceTrack(t,e=.28,n=1.2){if(!this.ctx)return;this.isAmbienceRunning=!0;const s=`ambience_${t}`,r=this.audioBuffers.get(s);if(r)try{const o=this.ctx.currentTime,a=this.ctx.createBufferSource();a.buffer=r,a.loop=!0;const c=this.ctx.createGain();c.gain.setValueAtTime(.001,o),c.gain.linearRampToValueAtTime(e,o+n),a.connect(c),c.connect(this.masterGain),a.start(o),this.currentAmbienceSource=a,this.currentAmbienceGain=c}catch(o){console.warn(`[SoundEngine] Failed to start ambience for ${t}:`,o)}else this.proceduralAmbienceActive||this._startProceduralWoodlandAmbience()}startWoodlandAmbience(){this.setBiomeAmbience(this.activeBiome||"temperate")}playCorkPop(){const t=.96+Math.random()*.08;this.playSample("pistol_shot",{volume:.95,playbackRate:t})||this._synthCorkPop()}playBalloonPop(t=!0){const e=t?1:1.08;this.playSample("balloon_pop",{volume:1.1,playbackRate:e})||this._synthBalloonPop(t)}playWoundHiss(){const t=.85+Math.random()*.12;this.playSample("rubber_squeak",{volume:.45,playbackRate:t})||this._synthRubberSqueak()}playDoeDeflate(){this.playSample("doe_deflate",{volume:.9})||this._synthDoeDeflate()}playRubberSqueak(){const t=.94+Math.random()*.12;this.playSample("rubber_squeak",{volume:.75,playbackRate:t})||this._synthRubberSqueak()}playDeerSnort(){this.playSample("deer_snort",{volume:.85})||this._synthDeerSnort()}playBonusDing(){this.playSample("bonus_ding",{volume:.85})||this._synthBonusDing()}playStartFanfare(){this.playSample("round_start",{volume:.95})||this._synthStartFanfare()}playRoundComplete(){this.playSample("round_complete",{volume:.95})||this._synthRoundComplete()}playTick(){this.playSample("countdown_tick",{volume:.75})||this._synthTick()}playEliminatedBuzzer(){this.playSample("penalty_buzzer",{volume:.95})||this._synthEliminatedBuzzer()}playBearRoar(){this.playSample("bear_roar",{volume:1})||this._synthBearRoar()}playBearAttack(){this.playSample("bear_attack",{volume:1.1})||this._synthBearAttack()}playGorillaRoar(){this.playSample("gorilla_roar",{volume:1})||this._synthGorillaRoar()}playGorillaChestBeat(){this.playSample("gorilla_roar",{volume:.85,playbackRate:1.06})||this._synthGorillaChestBeat()}playGorillaAttack(){this.playSample("gorilla_attack",{volume:1.1})||this._synthGorillaAttack()}playYetiRoar(){this.playSample("yeti_roar",{volume:1})||this._synthYetiRoar()}playYetiAttack(){this.playSample("yeti_attack",{volume:1.1})||this._synthYetiAttack()}playBossRoar(t="bear"){t==="gorilla"?this.playGorillaRoar():t==="yeti"?this.playYetiRoar():this.playBearRoar()}playBossAttack(t="bear"){t==="gorilla"?this.playGorillaAttack():t==="yeti"?this.playYetiAttack():this.playBearAttack()}_synthCorkPop(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=this.ctx.createBufferSource();e.buffer=this.noiseBuffer;const n=this.ctx.createBiquadFilter();n.type="bandpass",n.frequency.setValueAtTime(1200,t),n.frequency.exponentialRampToValueAtTime(300,t+.08),n.Q.setValueAtTime(3.5,t);const s=this.ctx.createGain();s.gain.setValueAtTime(.9,t),s.gain.exponentialRampToValueAtTime(.001,t+.07),e.connect(n),n.connect(s),s.connect(this.masterGain),e.start(t),e.stop(t+.08);const r=this.ctx.createOscillator();r.type="triangle",r.frequency.setValueAtTime(320,t),r.frequency.exponentialRampToValueAtTime(55,t+.09);const o=this.ctx.createGain();o.gain.setValueAtTime(.8,t),o.gain.exponentialRampToValueAtTime(.001,t+.09),r.connect(o),o.connect(this.masterGain),r.start(t),r.stop(t+.1)}_synthBalloonPop(t=!0){if(this.ensureContext(),!this.ctx)return;const e=this.ctx.currentTime,n=this.ctx.createBufferSource();n.buffer=this.noiseBuffer;const s=this.ctx.createBiquadFilter();s.type="highpass",s.frequency.setValueAtTime(650,e);const r=this.ctx.createGain();r.gain.setValueAtTime(1.2,e),r.gain.exponentialRampToValueAtTime(.001,e+.14),n.connect(s),s.connect(r),r.connect(this.masterGain),n.start(e),n.stop(e+.15);const o=this.ctx.createOscillator();o.type="sine",o.frequency.setValueAtTime(t?240:280,e),o.frequency.exponentialRampToValueAtTime(35,e+.16);const a=this.ctx.createGain();a.gain.setValueAtTime(1,e),a.gain.exponentialRampToValueAtTime(.001,e+.16),o.connect(a),a.connect(this.masterGain),o.start(e),o.stop(e+.17)}_synthDoeDeflate(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=1.6,n=this.ctx.createOscillator();n.frequency.setValueAtTime(42,t),n.frequency.linearRampToValueAtTime(22,t+e);const s=this.ctx.createOscillator();s.type="sawtooth",s.frequency.setValueAtTime(1450,t),s.frequency.exponentialRampToValueAtTime(110,t+e),n.connect(s.frequency);const r=this.ctx.createBiquadFilter();r.type="lowpass",r.frequency.setValueAtTime(2400,t),r.frequency.exponentialRampToValueAtTime(300,t+e);const o=this.ctx.createGain();o.gain.setValueAtTime(.001,t),o.gain.linearRampToValueAtTime(.7,t+.05),o.gain.setValueAtTime(.6,t+e-.2),o.gain.exponentialRampToValueAtTime(.001,t+e),s.connect(r),r.connect(o),o.connect(this.masterGain),n.start(t),s.start(t),n.stop(t+e),s.stop(t+e)}_synthRubberSqueak(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=.09,n=this.ctx.createOscillator();n.type="sine";const s=2e3;n.frequency.setValueAtTime(s,t),n.frequency.linearRampToValueAtTime(s+400,t+e);const r=this.ctx.createGain();r.gain.setValueAtTime(.001,t),r.gain.linearRampToValueAtTime(.12,t+.01),r.gain.exponentialRampToValueAtTime(.001,t+e),n.connect(r),r.connect(this.masterGain),n.start(t),n.stop(t+e)}_synthBonusDing(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime;[1046.5,2093].forEach((e,n)=>{const s=this.ctx.createOscillator();s.type="sine",s.frequency.setValueAtTime(e,t+n*.06);const r=this.ctx.createGain();r.gain.setValueAtTime(.001,t+n*.06),r.gain.linearRampToValueAtTime(.3,t+n*.06+.01),r.gain.exponentialRampToValueAtTime(.001,t+n*.06+.6),s.connect(r),r.connect(this.masterGain),s.start(t+n*.06),s.stop(t+n*.06+.65)})}_synthStartFanfare(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime;[523.25,659.25,783.99,1046.5].forEach((e,n)=>{const s=t+n*.1,r=this.ctx.createOscillator();r.type="triangle",r.frequency.setValueAtTime(e,s);const o=this.ctx.createGain();o.gain.setValueAtTime(.001,s),o.gain.linearRampToValueAtTime(.35,s+.02),o.gain.exponentialRampToValueAtTime(.001,s+.45),r.connect(o),o.connect(this.masterGain),r.start(s),r.stop(s+.5)})}_synthRoundComplete(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=[{f:523.25,d:.12},{f:659.25,d:.12},{f:783.99,d:.12},{f:1046.5,d:.35}];let n=t;e.forEach(s=>{const r=this.ctx.createOscillator();r.type="triangle",r.frequency.setValueAtTime(s.f,n);const o=this.ctx.createGain();o.gain.setValueAtTime(.001,n),o.gain.linearRampToValueAtTime(.4,n+.02),o.gain.exponentialRampToValueAtTime(.001,n+s.d+.2),r.connect(o),o.connect(this.masterGain),r.start(n),r.stop(n+s.d+.25),n+=s.d})}_synthTick(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=this.ctx.createOscillator();e.type="sine",e.frequency.setValueAtTime(950,t),e.frequency.exponentialRampToValueAtTime(300,t+.025);const n=this.ctx.createGain();n.gain.setValueAtTime(.2,t),n.gain.exponentialRampToValueAtTime(.001,t+.025),e.connect(n),n.connect(this.masterGain),e.start(t),e.stop(t+.03)}_synthEliminatedBuzzer(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=this.ctx.createOscillator();e.type="sawtooth",e.frequency.setValueAtTime(140,t),e.frequency.linearRampToValueAtTime(80,t+.6);const n=this.ctx.createBiquadFilter();n.type="lowpass",n.frequency.setValueAtTime(450,t);const s=this.ctx.createGain();s.gain.setValueAtTime(.5,t),s.gain.exponentialRampToValueAtTime(.001,t+.6),e.connect(n),n.connect(s),s.connect(this.masterGain),e.start(t),e.stop(t+.65)}_synthWoundHiss(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=.38,n=this.ctx.createBufferSource();n.buffer=this.noiseBuffer;const s=this.ctx.createBiquadFilter();s.type="bandpass",s.frequency.setValueAtTime(1900,t),s.frequency.exponentialRampToValueAtTime(650,t+e),s.Q.setValueAtTime(2.2,t);const r=this.ctx.createGain();r.gain.setValueAtTime(.42,t),r.gain.exponentialRampToValueAtTime(.001,t+e),n.connect(s),s.connect(r),r.connect(this.masterGain),n.start(t),n.stop(t+e)}_synthBearRoar(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=1.45,n=this.ctx.createOscillator();n.type="sawtooth",n.frequency.setValueAtTime(68,t),n.frequency.linearRampToValueAtTime(76,t+.3),n.frequency.exponentialRampToValueAtTime(46,t+e);const s=this.ctx.createBiquadFilter();s.type="lowpass",s.frequency.setValueAtTime(540,t),s.frequency.linearRampToValueAtTime(820,t+.3),s.frequency.exponentialRampToValueAtTime(190,t+e);const r=this.ctx.createGain();r.gain.setValueAtTime(.001,t),r.gain.linearRampToValueAtTime(.75,t+.1),r.gain.setValueAtTime(.7,t+e-.3),r.gain.exponentialRampToValueAtTime(.001,t+e),n.connect(s),s.connect(r),r.connect(this.masterGain),n.start(t),n.stop(t+e)}_synthBearAttack(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=this.ctx.createBufferSource();e.buffer=this.noiseBuffer;const n=this.ctx.createBiquadFilter();n.type="bandpass",n.frequency.setValueAtTime(1400,t),n.frequency.exponentialRampToValueAtTime(160,t+.45);const s=this.ctx.createGain();s.gain.setValueAtTime(.9,t),s.gain.exponentialRampToValueAtTime(.001,t+.5),e.connect(n),n.connect(s),s.connect(this.masterGain),e.start(t),e.stop(t+.52)}_synthGorillaChestBeat(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime;for(let e=0;e<5;e++){const n=t+e*.092,s=this.ctx.createOscillator();s.type="triangle",s.frequency.setValueAtTime(175,n),s.frequency.exponentialRampToValueAtTime(85,n+.065);const r=this.ctx.createGain();r.gain.setValueAtTime(.001,n),r.gain.linearRampToValueAtTime(.75,n+.008),r.gain.exponentialRampToValueAtTime(.001,n+.075),s.connect(r),r.connect(this.masterGain),s.start(n),s.stop(n+.08)}}_synthGorillaRoar(){if(this._synthGorillaChestBeat(),this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime+.2,e=1,n=this.ctx.createOscillator();n.type="sawtooth",n.frequency.setValueAtTime(125,t),n.frequency.linearRampToValueAtTime(220,t+.25),n.frequency.exponentialRampToValueAtTime(92,t+e);const s=this.ctx.createBiquadFilter();s.type="bandpass",s.frequency.setValueAtTime(850,t);const r=this.ctx.createGain();r.gain.setValueAtTime(.001,t),r.gain.linearRampToValueAtTime(.85,t+.08),r.gain.exponentialRampToValueAtTime(.001,t+e),n.connect(s),s.connect(r),r.connect(this.masterGain),n.start(t),n.stop(t+e)}_synthGorillaAttack(){if(this._synthGorillaRoar(),this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime+.2,e=this.ctx.createOscillator();e.type="triangle",e.frequency.setValueAtTime(180,t),e.frequency.exponentialRampToValueAtTime(32,t+.55);const n=this.ctx.createGain();n.gain.setValueAtTime(1,t),n.gain.exponentialRampToValueAtTime(.001,t+.55),e.connect(n),n.connect(this.masterGain),e.start(t),e.stop(t+.58)}_synthYetiRoar(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=1.6,n=this.ctx.createOscillator();n.type="sawtooth",n.frequency.setValueAtTime(52,t),n.frequency.linearRampToValueAtTime(74,t+.4),n.frequency.exponentialRampToValueAtTime(40,t+e);const s=this.ctx.createGain();s.gain.setValueAtTime(.001,t),s.gain.linearRampToValueAtTime(.8,t+.1),s.gain.exponentialRampToValueAtTime(.001,t+e),n.connect(s),s.connect(this.masterGain),n.start(t),n.stop(t+e)}_synthYetiAttack(){if(this._synthYetiRoar(),this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime+.15,e=this.ctx.createOscillator();e.type="sawtooth",e.frequency.setValueAtTime(140,t),e.frequency.exponentialRampToValueAtTime(25,t+.65);const n=this.ctx.createGain();n.gain.setValueAtTime(1.1,t),n.gain.exponentialRampToValueAtTime(.001,t+.65),e.connect(n),n.connect(this.masterGain),e.start(t),e.stop(t+.68)}_synthDeerSnort(){if(this.ensureContext(),!this.ctx)return;const t=this.ctx.currentTime,e=this.ctx.createBufferSource();e.buffer=this.noiseBuffer;const n=this.ctx.createBiquadFilter();n.type="bandpass",n.frequency.setValueAtTime(1100,t),n.Q.setValueAtTime(3.2,t);const s=this.ctx.createGain();s.gain.setValueAtTime(.001,t),s.gain.linearRampToValueAtTime(.2,t+.015),s.gain.exponentialRampToValueAtTime(.001,t+.08),e.connect(n),n.connect(s),s.connect(this.masterGain),e.start(t),e.stop(t+.09)}_startProceduralWoodlandAmbience(){if(!(!this.ctx||this.proceduralAmbienceActive)){this.proceduralAmbienceActive=!0;try{const t=this.ctx.createBufferSource();t.buffer=this.noiseBuffer,t.loop=!0;const e=this.ctx.createBiquadFilter();e.type="bandpass",e.frequency.setValueAtTime(380,this.ctx.currentTime),e.Q.setValueAtTime(1.5,this.ctx.currentTime);const n=this.ctx.createGain();n.gain.setValueAtTime(.05,this.ctx.currentTime),t.connect(e),e.connect(n),n.connect(this.masterGain),t.start()}catch{}}}}const Ft=new Sx;class bx{constructor(t){this.scene=t,this.particles=[],this.rings=[],this.scorePopups=[],this.confettiGeom=new qe(.045,.03),this.ringGeom=new Uc(.04,.08,16),this.puffGeom=new K(.04,6,6),this.materialPool=new Map,this.sharedRingMat=new It({color:16777215,side:Ie,transparent:!0,opacity:.85,depthWrite:!1}),this.sharedLeakRingMat=new It({color:13421772,side:Ie,transparent:!0,opacity:.7,depthWrite:!1}),typeof document<"u"&&(this.popupCanvas=document.createElement("canvas"),this.popupCanvas.width=256,this.popupCanvas.height=128,this.popupCtx=this.popupCanvas.getContext("2d"))}getConfettiMaterial(t){let e=this.materialPool.get(t);return e||(e=new It({color:t,side:Ie,transparent:!0,opacity:.95,depthWrite:!1}),this.materialPool.set(t,e)),e}spawnPopBurst(t,e=14251782,n=24){const s=new zt(e),r=[s.getHex(),s.clone().offsetHSL(.05,.1,.1).getHex(),s.clone().offsetHSL(-.05,-.1,-.1).getHex(),16774064,16777215];for(let a=0;a<n;a++){const c=r[a%r.length],l=this.getConfettiMaterial(c),h=new C(this.confettiGeom,l);h.position.copy(t),h.position.x+=(Math.random()-.5)*.12,h.position.y+=(Math.random()-.5)*.12,h.position.z+=(Math.random()-.5)*.12;const u=Math.random()*Math.PI*2,f=Math.acos(Math.random()*2-1),d=2+Math.random()*3.8,m=Math.sin(f)*Math.cos(u)*d,_=Math.abs(Math.cos(f))*d*1.2+.8,g=Math.sin(f)*Math.sin(u)*d,p={mesh:h,vel:new S(m,_,g),rotVel:new S((Math.random()-.5)*18,(Math.random()-.5)*18,(Math.random()-.5)*18),life:0,maxLife:.75+Math.random()*.5,scale:.8+Math.random()*.6};h.scale.setScalar(p.scale),this.scene.add(h),this.particles.push(p)}const o=new C(this.ringGeom,this.sharedRingMat);o.position.copy(t),o.lookAt(t.x,t.y+1,t.z),this.scene.add(o),this.rings.push({mesh:o,scale:.1,maxScale:1.1,life:0,maxLife:.28})}spawnAirLeakPuff(t,e=16777215,n=14){const s=typeof e=="number"?e:new zt(e).getHex(),r=this.getConfettiMaterial(s);for(let a=0;a<n;a++){const c=new C(this.puffGeom,r);c.position.copy(t),c.position.x+=(Math.random()-.5)*.08,c.position.y+=(Math.random()-.5)*.08,c.position.z+=(Math.random()-.5)*.08;const l=Math.random()*Math.PI*2,h=Math.acos(Math.random()*2-1),u=1.2+Math.random()*2.2,f=Math.sin(h)*Math.cos(l)*u,d=Math.cos(h)*u+.5,m=Math.sin(h)*Math.sin(l)*u,_={mesh:c,vel:new S(f,d,m),rotVel:new S(0,0,0),life:0,maxLife:.35+Math.random()*.25,scale:.6+Math.random()*.6};c.scale.setScalar(_.scale),this.scene.add(c),this.particles.push(_)}const o=new C(this.ringGeom,this.sharedLeakRingMat);o.position.copy(t),o.lookAt(t.x,t.y+1,t.z),this.scene.add(o),this.rings.push({mesh:o,scale:.05,maxScale:.65,life:0,maxLife:.2})}spawnScorePopup(t,e,n="#fbbf24"){const s=document.createElement("canvas");s.width=256,s.height=128;const r=s.getContext("2d");r.clearRect(0,0,256,128),r.font='900 42px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',r.textAlign="center",r.textBaseline="middle",r.strokeStyle="#000000",r.lineWidth=10,r.strokeText(e,128,64),r.fillStyle=n,r.fillText(e,128,64);const o=new Cn(s);o.minFilter=Te;const a=new Rc({map:o,transparent:!0,depthWrite:!1}),c=new qh(a);c.position.copy(t),c.position.y+=.3,c.scale.set(.8,.4,1),this.scene.add(c),this.scorePopups.push({sprite:c,texture:o,life:0,maxLife:1.1,baseY:c.position.y})}update(t){for(let e=this.particles.length-1;e>=0;e--){const n=this.particles[e];n.life+=t;const s=n.life/n.maxLife;if(s>=1){this.scene.remove(n.mesh),this.particles.splice(e,1);continue}n.vel.y-=7.5*t,n.vel.x*=Math.pow(.96,t*60),n.vel.z*=Math.pow(.96,t*60),n.mesh.position.addScaledVector(n.vel,t),n.mesh.rotation.x+=n.rotVel.x*t,n.mesh.rotation.y+=n.rotVel.y*t,n.mesh.rotation.z+=n.rotVel.z*t;const r=Math.max(.001,n.scale*(1-Math.pow(s,1.8)));n.mesh.scale.setScalar(r)}for(let e=this.rings.length-1;e>=0;e--){const n=this.rings[e];n.life+=t;const s=n.life/n.maxLife;if(s>=1){this.scene.remove(n.mesh),this.rings.splice(e,1);continue}const r=se.lerp(.1,n.maxScale,Math.sin(s*Math.PI/2));n.mesh.scale.setScalar(r)}for(let e=this.scorePopups.length-1;e>=0;e--){const n=this.scorePopups[e];n.life+=t;const s=n.life/n.maxLife;if(s>=1){this.scene.remove(n.sprite),n.texture.dispose(),n.sprite.material.dispose(),this.scorePopups.splice(e,1);continue}n.sprite.position.y=n.baseY+s*.6;const r=1+Math.sin(Math.min(s*4,1)*(Math.PI/2))*.25;if(n.sprite.scale.set(.8*r,.4*r,1),s>.6){const o=1-(s-.6)/.4;n.sprite.material.opacity=o}}}clear(){this.particles.forEach(t=>{this.scene.remove(t.mesh)}),this.particles=[],this.rings.forEach(t=>{this.scene.remove(t.mesh)}),this.rings=[],this.scorePopups.forEach(t=>{this.scene.remove(t.sprite),t.texture.dispose(),t.sprite.material.dispose()}),this.scorePopups=[]}}const ti={minX:-6,maxX:6,minZ:-11.5,maxZ:-2.8};function Wt(i){for(;i>Math.PI;)i-=Math.PI*2;for(;i<-Math.PI;)i+=Math.PI*2;return i}function Qs(i,t,e){if(typeof document>"u")return new Le;const n=document.createElement("canvas");n.width=i,n.height=t;const s=n.getContext("2d");e(s,i,t);const r=new Cn(n);return r.wrapS=Ri,r.wrapT=Ri,r.repeat.set(2,2),r.minFilter=Hn,r.magFilter=Te,r.generateMipmaps=!0,r}const lu=Qs(512,512,(i,t,e)=>{i.fillStyle="#855938",i.fillRect(0,0,t,e);for(let n=0;n<400;n++){const s=Math.random()*t,r=Math.random()*e;i.strokeStyle=Math.random()<.5?"#684225":"#a17049",i.lineWidth=1.2,i.beginPath(),i.moveTo(s,r),i.lineTo(s+(Math.random()-.5)*4,r+8+Math.random()*12),i.stroke()}}),Tx=Qs(512,512,(i,t,e)=>{i.fillStyle="#302218",i.fillRect(0,0,t,e);for(let n=0;n<500;n++){const s=Math.random()*t,r=Math.random()*e;i.strokeStyle=Math.random()<.6?"#1b120c":"#4d392b",i.lineWidth=1.5,i.beginPath(),i.moveTo(s,r),i.lineTo(s+(Math.random()-.5)*3,r+6+Math.random()*10),i.stroke()}for(let n=0;n<60;n++)i.fillStyle="rgba(15, 10, 6, 0.4)",i.beginPath(),i.arc(Math.random()*t,Math.random()*e,10+Math.random()*15,0,Math.PI*2),i.fill()}),hu=Qs(512,512,(i,t,e)=>{i.fillStyle="#665c52",i.fillRect(0,0,t,e);for(let n=0;n<450;n++){const s=Math.random()*t,r=Math.random()*e;i.strokeStyle=Math.random()<.5?"#4a4138":"#7f7469",i.lineWidth=1.2,i.beginPath(),i.moveTo(s,r),i.lineTo(s+(Math.random()-.5)*4,r+7+Math.random()*12),i.stroke()}}),Ex=Qs(512,512,(i,t,e)=>{i.fillStyle="#1b5e20",i.fillRect(0,0,t,e);for(let n=0;n<e;n+=32)i.fillStyle=n/32%2===0?"#f59e0b":"#0f2913",i.fillRect(0,n,t,14);for(let n=0;n<600;n++)i.strokeStyle="rgba(0, 0, 0, 0.35)",i.strokeRect(Math.random()*t,Math.random()*e,8,8)}),wx=Qs(512,512,(i,t,e)=>{i.fillStyle="#5c4033",i.fillRect(0,0,t,e);for(let n=0;n<400;n++){const s=Math.random()*t,r=Math.random()*e;i.fillStyle=Math.random()<.5?"#fef3c7":"#2b1d16",i.beginPath(),i.ellipse(s,r,4,8,Math.PI/4,0,Math.PI*2),i.fill()}}),Di=new vs(.45,10);Di.rotateX(-Math.PI/2);const Ms=new It({color:0,transparent:!0,opacity:.35,depthWrite:!1});class Hr{constructor({isBuck:t=!0,position:e=new S(0,0,-6),heading:n=0,color:s=null,initialState:r="GRAZING",biome:o="temperate"}={}){this.biome=o,this.isBuck=t,this.biome==="tropical"?this.kind=t?"boar":"sow":this.biome==="mountain"?this.kind=t?"ibex":"ibex_doe":this.kind=t?"buck":"doe",this.hp=t?3:1,this.maxHp=this.hp,this.isAlive=!0,this.hitboxes=[],this.state=r,this.stateTimer=2+Math.random()*3,this.walkCycle=0,this.boundPhase=0,this.heading=n,this.targetHeading=n,this.turnSpeed=2.8,this.walkSpeed=.95+Math.random()*.3,this.boundSpeed=2.8+Math.random()*.5,this.group=new it,this.group.position.copy(e),this.group.rotation.y=this.heading,this.spawnScale=.15,this.group.scale.setScalar(this.spawnScale),this.blobShadow=new C(Di,Ms),this.blobShadow.position.set(0,.015,0),this.group.add(this.blobShadow),this.torsoGroup=new it,this.torsoGroup.rotation.y=Math.PI,this.group.add(this.torsoGroup),this._lastCheckPos=e.clone(),this._stuckTimer=0,this.biome==="tropical"?this._buildBoarModel():this.biome==="mountain"?this._buildIbexModel():this._buildWhitetailModel()}_buildWhitetailModel(){this.standHeight=.88,this.torsoGroup.position.y=this.standHeight;const t=new ut({map:lu,color:9658171,shininess:85,specular:4469538}),e=new ut({color:16317180,shininess:95,specular:5592405}),n=new ut({color:2037264,shininess:110,specular:7829367}),s=new ut({color:14075809,shininess:70,specular:3355443}),r=new K(.32,10,8);r.scale(.85,1,1.2);const o=new C(r,t);o.position.set(0,0,-.16),this.torsoGroup.add(o);const a=new K(.28,9,8);a.scale(.8,.92,1.15);const c=new C(a,t);c.position.set(0,-.02,.22),this.torsoGroup.add(c);const l=new C(new Jt(.12,.18,4,6),e);l.position.set(0,.08,-.34),l.rotation.x=.55,this.torsoGroup.add(l);const h=new C(new Jt(.16,.32,4,6),e);h.rotation.x=Math.PI/2,h.position.set(0,-.16,.04),this.torsoGroup.add(h);const u=new C(new K(.18,8,8),new It({visible:!1}));u.position.set(0,-.08,-.12),this.torsoGroup.add(u),this.hitboxes.push({mesh:u,radius:.18,part:"heart",animal:this});const f=new C(new K(.38,8,8),new It({visible:!1}));f.position.set(0,0,.04),this.torsoGroup.add(f),this.hitboxes.push({mesh:f,radius:.38,part:"body",animal:this}),this.neckSegment=new it,this.neckSegment.position.set(0,.14,-.36),this.neckSegment.rotation.x=.38,this.torsoGroup.add(this.neckSegment);const d=new C(new Jt(.11,.32,6,8),t);d.position.set(0,.14,0),this.neckSegment.add(d),this.headPivot=new it,this.headPivot.position.set(0,.32,0),this.headPivot.rotation.x=-.38,this.neckSegment.add(this.headPivot);const m=new C(new K(.14,8,8),t);m.scale.set(.85,.95,1.25),this.headPivot.add(m);const _=new C(new pe(.08,.22,7),t);_.rotation.x=-Math.PI/2,_.position.set(0,-.02,-.16),this.headPivot.add(_);const g=new C(new K(.032,6,6),n);g.position.set(0,-.02,-.27),this.headPivot.add(g),[-1,1].forEach(y=>{const I=new C(new K(.028,6,6),n);I.position.set(y*.1,.04,-.06),this.headPivot.add(I)}),[-1,1].forEach(y=>{const I=new C(new pe(.045,.18,5),t);I.rotation.z=y*.65,I.rotation.x=-.25,I.position.set(y*.11,.11,.04),this.headPivot.add(I)});const p=new C(new K(.2,8,8),new It({visible:!1}));p.position.set(0,.02,-.1),this.headPivot.add(p),this.hitboxes.push({mesh:p,radius:.2,part:"head",animal:this}),this.isBuck&&[-1,1].forEach(y=>{const I=new it;I.position.set(y*.08,.12,-.02),I.rotation.set(-.35,y*.25,y*.35),this.headPivot.add(I);const A=new C(new Ce(.016,.024,.42,5),s);A.position.set(0,.2,0),I.add(A);const R=new C(new Ce(.01,.016,.15,5),s);R.position.set(0,.1,-.06),R.rotation.x=-.8,I.add(R);const D=new C(new Ce(.01,.015,.18,5),s);D.position.set(y*.02,.28,.04),D.rotation.z=y*.45,I.add(D)}),this.tailPivot=new it,this.tailPivot.position.set(0,.08,.44),this.torsoGroup.add(this.tailPivot);const T=new C(new pe(.05,.16,5),t);T.rotation.x=2.2,this.tailPivot.add(T);const E=new C(new pe(.042,.14,5),e);E.rotation.x=2.2,E.position.set(0,-.015,0),this.tailPivot.add(E),this._buildLegs(t,n,.46,.42)}_buildBoarModel(){this.standHeight=.62,this.torsoGroup.position.y=this.standHeight;const t=new ut({map:Tx,color:4534563,shininess:75,specular:3351057}),e=new ut({color:1708556,shininess:90,specular:4473924}),n=new ut({color:16776171,shininess:110,specular:8947848}),s=new K(.42,10,8);s.scale(.85,.95,1.45);const r=new C(s,t);r.position.set(0,0,0),this.torsoGroup.add(r);const o=new Jt(.08,.58,4,6),a=new C(o,e);a.rotation.x=Math.PI/2,a.position.set(0,.32,-.1),this.torsoGroup.add(a);const c=new C(new K(.22,8,8),new It({visible:!1}));c.position.set(0,-.06,-.15),this.torsoGroup.add(c),this.hitboxes.push({mesh:c,radius:.22,part:"heart",animal:this});const l=new C(new K(.46,8,8),new It({visible:!1}));this.torsoGroup.add(l),this.hitboxes.push({mesh:l,radius:.46,part:"body",animal:this}),this.neckSegment=new it,this.neckSegment.position.set(0,.08,-.42),this.torsoGroup.add(this.neckSegment),this.headPivot=new it,this.headPivot.rotation.x=.22,this.neckSegment.add(this.headPivot);const h=new pe(.24,.45,7);h.rotateX(-Math.PI/2);const u=new C(h,t);u.position.set(0,0,-.16),this.headPivot.add(u);const f=new C(new Ce(.09,.1,.04,8),e);f.rotation.x=Math.PI/2,f.position.set(0,0,-.38),this.headPivot.add(f),[-.03,.03].forEach(_=>{const g=new C(new K(.016,5,5),e);g.position.set(_,0,-.41),this.headPivot.add(g)}),[-1,1].forEach(_=>{const g=new C(new K(.03,6,6),e);g.position.set(_*.12,.09,-.14),this.headPivot.add(g)}),[-1,1].forEach(_=>{const g=new C(new pe(.06,.15,4),t);g.rotation.z=_*.55,g.rotation.x=-.3,g.position.set(_*.15,.16,-.05),this.headPivot.add(g)});const d=new C(new K(.24,8,8),new It({visible:!1}));d.position.set(0,0,-.22),this.headPivot.add(d),this.hitboxes.push({mesh:d,radius:.24,part:"head",animal:this}),this.isBuck&&[-1,1].forEach(_=>{const g=new it;g.position.set(_*.095,-.03,-.32),this.headPivot.add(g);const p=new pe(.026,.22,6);p.rotateX(.5),p.rotateZ(_*-.4);const T=new C(p,n);T.position.set(_*.02,.08,-.02),g.add(T)}),this.tailPivot=new it,this.tailPivot.position.set(0,.18,.55),this.torsoGroup.add(this.tailPivot);const m=new C(new Tn(.065,.016,6,12,Math.PI*1.6),e);m.rotation.y=Math.PI/2,this.tailPivot.add(m),this._buildLegs(t,e,.32,.28)}_buildIbexModel(){this.standHeight=.82,this.torsoGroup.position.y=this.standHeight;const t=new ut({map:hu,color:8156008,shininess:80,specular:4473924}),e=new ut({color:2234901,shininess:95,specular:5592405}),n=new ut({color:4866102,shininess:90,specular:5592405}),s=new K(.34,10,8);s.scale(.85,.95,1.25);const r=new C(s,t);this.torsoGroup.add(r);const o=new C(new Xt(.05,.04,.72),e);o.position.set(0,.3,0),this.torsoGroup.add(o);const a=new C(new K(.19,8,8),new It({visible:!1}));a.position.set(0,-.06,-.14),this.torsoGroup.add(a),this.hitboxes.push({mesh:a,radius:.19,part:"heart",animal:this});const c=new C(new K(.4,8,8),new It({visible:!1}));this.torsoGroup.add(c),this.hitboxes.push({mesh:c,radius:.4,part:"body",animal:this}),this.neckSegment=new it,this.neckSegment.position.set(0,.12,-.34),this.neckSegment.rotation.x=.4,this.torsoGroup.add(this.neckSegment);const l=new C(new Jt(.12,.28,6,8),t);l.position.set(0,.14,0),this.neckSegment.add(l),this.headPivot=new it,this.headPivot.position.set(0,.3,0),this.headPivot.rotation.x=-.35,this.neckSegment.add(this.headPivot);const h=new C(new pe(.14,.32,7),t);if(h.rotation.x=-Math.PI/2,h.position.set(0,0,-.12),this.headPivot.add(h),[-1,1].forEach(d=>{const m=new C(new K(.026,6,6),e);m.position.set(d*.09,.06,-.06),this.headPivot.add(m)}),this.isBuck){const d=new C(new pe(.045,.16,5),e);d.rotation.x=-.5,d.position.set(0,-.11,-.18),this.headPivot.add(d)}const u=new C(new K(.2,8,8),new It({visible:!1}));u.position.set(0,.02,-.1),this.headPivot.add(u),this.hitboxes.push({mesh:u,radius:.2,part:"head",animal:this}),this.isBuck?[-1,1].forEach(d=>{const m=new it;m.position.set(d*.06,.12,-.02),this.headPivot.add(m);for(let _=0;_<6;_++){const g=.042-_*.005,p=new Ce(g*.85,g,.14,7),T=new C(p,n);T.position.set(0,_*.1,-_*.08),T.rotation.x=-.38-_*.22,T.rotation.z=d*(.08+_*.04),m.add(T);const E=new C(new Tn(g*1.05,.008,4,10),e);E.rotation.x=Math.PI/2,E.position.copy(T.position),m.add(E)}}):[-1,1].forEach(d=>{const m=new C(new pe(.02,.07,5),n);m.rotation.x=-.3,m.position.set(d*.05,.09,0),this.headPivot.add(m)}),this.tailPivot=new it,this.tailPivot.position.set(0,.1,.42),this.torsoGroup.add(this.tailPivot);const f=new C(new pe(.04,.12,5),e);f.rotation.x=2.4,this.tailPivot.add(f),this._buildLegs(t,e,.42,.38)}_buildLegs(t,e,n=.44,s=.4){this.legs={},[{name:"LF",x:-.16,z:-.24,isFront:!0},{name:"RF",x:.16,z:-.24,isFront:!0},{name:"LH",x:-.16,z:.26,isFront:!1},{name:"RH",x:.16,z:.26,isFront:!1}].forEach(o=>{const a=new it;a.position.set(o.x,-.06,o.z),this.torsoGroup.add(a);const c=new C(new Jt(.045,n,4,6),t);c.position.set(0,-n*.5,0),a.add(c);const l=new it;l.position.set(0,-n,0),a.add(l);const h=new C(new Jt(.035,s,4,6),e);h.position.set(0,-s*.5,0),l.add(h);const u=new C(new Xt(.04,.04,.055),e);u.position.set(0,-s-.02,.01),l.add(u),this.legs[o.name]={hipPivot:a,kneePivot:l}})}pop(t="body"){if(!this.isAlive)return null;if(this.kind==="doe"||this.kind==="sow"||this.kind==="ibex_doe"||this.kind==="hind"||this.kind==="ewe"){this.isAlive=!1;let s="DOE";return this.kind==="sow"?s="SOW":(this.kind==="ibex_doe"||this.kind==="ewe")&&(s="IBEX FEMALE"),{points:-150,bonusText:`${s} PENALTY! -150`,position:this.group.position.clone(),color:15680580,isKilled:!0,isFatal:!0,sound:"doe_fail",isBuck:!1,kind:this.kind}}let n="BUCK";return this.kind==="boar"?n="BOAR":this.kind==="ibex"&&(n="IBEX"),t==="head"||t==="heart"?(this.isAlive=!1,{points:150,bonusText:t==="heart"?"VITAL HEART SHOT! +150":"VITAL HEAD SHOT! +150",position:this.group.position.clone(),color:4906624,isKilled:!0,isFatal:!0,sound:"balloon_pop",isBuck:!0,kind:this.kind}):(this.hp-=1,this.hp<=0?(this.isAlive=!1,{points:100,bonusText:`${n} DOWN! +100`,position:this.group.position.clone(),color:3718648,isKilled:!0,isFatal:!0,sound:"balloon_pop",isBuck:!0,kind:this.kind}):(this.state="BOUNDING",this.heading=Wt(this.heading+Math.PI*.8+(Math.random()-.5)*.4),{points:0,bonusText:`BODY HIT! (HP ${this.hp}/${this.maxHp})`,position:this.group.position.clone(),color:16347926,isKilled:!1,isFatal:!1,sound:"wound_hiss",isBuck:!0,kind:this.kind}))}onShotFired(t,e){if(!this.isAlive)return;if(this.group.position.distanceTo(t)<9&&(this.state==="GRAZING"||this.state==="CAUTIOUS_WALK")){this.state="BOUNDING",this.stateTimer=3.5+Math.random()*2.5;const s=Math.atan2(this.group.position.x-t.x,this.group.position.z-t.z);this.targetHeading=Wt(s+(Math.random()-.5)*.6)}}update(t,e=[],n=[]){this.isAlive&&(this.spawnScale<1&&(this.spawnScale=Math.min(1,this.spawnScale+t*2.8),this.group.scale.setScalar(this.spawnScale)),this.stateTimer-=t,this.stateTimer<=0&&(this.state==="GRAZING"?(this.state="CAUTIOUS_WALK",this.stateTimer=3+Math.random()*4,this.targetHeading=Wt(this.heading+(Math.random()-.5)*1.2)):this.state==="CAUTIOUS_WALK"?(this.state=Math.random()<.6?"GRAZING":"CAUTIOUS_WALK",this.stateTimer=2.5+Math.random()*3.5,this.targetHeading=Wt(this.heading+(Math.random()-.5)*1.5)):this.state==="BOUNDING"&&(this.state="CAUTIOUS_WALK",this.stateTimer=3+Math.random()*3)),this._move(t,n,e),this._animateLimbs(t))}_move(t,e,n=[]){const s=Wt(this.targetHeading-this.heading);this.heading=Wt(this.heading+se.clamp(s,-this.turnSpeed*t,this.turnSpeed*t)),this.group.rotation.y=this.heading;let r=0;this.state==="CAUTIOUS_WALK"?r=this.walkSpeed:this.state==="BOUNDING"?r=this.boundSpeed:this.state==="GRAZING"&&(r=.12);const o=Math.sin(this.heading),a=Math.cos(this.heading),c=this.group.position;c.x+=o*r*t,c.z+=a*r*t;for(let l=0;l<e.length;l++){const h=e[l],u=c.x-h.x,f=c.z-h.z,d=Math.hypot(u,f),m=h.radius+.45;if(d<m&&d>.001){const _=(m-d)/d*.6;c.x+=u*_,c.z+=f*_,this.targetHeading=Wt(Math.atan2(u,f)+(Math.random()-.5)*.4)}}for(let l=0;l<n.length;l++){const h=n[l];if(!h||h===this||!h.isAlive||!h.group)continue;const u=c.x-h.group.position.x,f=c.z-h.group.position.z,d=Math.hypot(u,f),m=1.35;if(d<m&&d>.001){const _=(m-d)/d*.5;c.x+=u*_,c.z+=f*_,(this.state==="CAUTIOUS_WALK"||this.state==="BOUNDING")&&(this.targetHeading=Wt(Math.atan2(u,f)+(Math.random()-.5)*.5))}}if(this.state==="CAUTIOUS_WALK"||this.state==="BOUNDING"){if(this._stuckTimer+=t,this._stuckTimer>=.8){const l=Math.hypot(c.x-this._lastCheckPos.x,c.z-this._lastCheckPos.z);this._lastCheckPos.copy(c),this._stuckTimer=0,l<.1&&(this.targetHeading=Wt(Math.atan2(0-c.x,-6.5-c.z)+(Math.random()-.5)*.6))}}else this._stuckTimer=0,this._lastCheckPos.copy(c);c.x<ti.minX?(c.x=ti.minX,this.heading=Wt(-this.heading),this.targetHeading=this.heading):c.x>ti.maxX&&(c.x=ti.maxX,this.heading=Wt(-this.heading),this.targetHeading=this.heading),c.z>ti.maxZ?(c.z=ti.maxZ,this.heading=Wt(Math.PI-this.heading),this.targetHeading=this.heading):c.z<ti.minZ&&(c.z=ti.minZ,this.heading=Wt(Math.PI-this.heading),this.targetHeading=this.heading)}_animateLimbs(t){if(this.state==="BOUNDING"){this.boundPhase=(this.boundPhase+t*3.2)%1;const n=this.boundPhase,s=Math.sin(n*Math.PI)*.28;this.torsoGroup.position.y=this.standHeight+s,this.torsoGroup.rotation.x=Math.sin(n*Math.PI*2)*.16;const r=Math.sin(n*Math.PI*2),o=Math.sin((n+.3)*Math.PI*2);this.legs.LF.hipPivot.rotation.x=r*.65,this.legs.RF.hipPivot.rotation.x=r*.65,this.legs.LH.hipPivot.rotation.x=o*.75,this.legs.RH.hipPivot.rotation.x=o*.75}else if(this.state==="CAUTIOUS_WALK"){this.walkCycle=(this.walkCycle+t*1.8)%1;const n=this.walkCycle*Math.PI*2;this.torsoGroup.position.y=this.standHeight+Math.sin(n*2)*.03,this.torsoGroup.rotation.x=0,this.legs.LF.hipPivot.rotation.x=Math.sin(n)*.42,this.legs.RF.hipPivot.rotation.x=-Math.sin(n)*.42,this.legs.LH.hipPivot.rotation.x=-Math.sin(n)*.42,this.legs.RH.hipPivot.rotation.x=Math.sin(n)*.42}else this.torsoGroup.position.y=this.standHeight,this.torsoGroup.rotation.x=.12,this.neckSegment.rotation.x=.65,this.headPivot.rotation.x=-.55}destroy(t){t.remove(this.group)}}class Qa{constructor({position:t=new S,heading:e=0,color:n=14251782,isBonus:s=!0}={}){this.kind="squirrel",this.label="Squirrel",this.isBonus=!0,this.isBuck=!1,this.isAlive=!0,this.lifetime=7.5+Math.random()*1.5,this.speed=1.8+Math.random()*.4,this.heading=e,this.color=n,this.hitboxes=[],this.group=new it,this.group.position.copy(t),this.group.rotation.y=this.heading;const r=new C(Di,Ms);r.scale.set(.35,.35,.35),r.position.set(0,.015,0),this.group.add(r),this.bodyGroup=new it,this.bodyGroup.position.y=.24,this.group.add(this.bodyGroup),this.hopTime=Math.random()*Math.PI*2,this._buildModel()}_buildModel(){const t=new ut({map:lu,color:this.color,shininess:90,specular:4473924}),e=new ut({color:16708551,shininess:80}),n=new ut({color:2037264,shininess:100}),s=new C(new K(.14,8,8),t);s.scale.set(.85,1.1,.9),this.bodyGroup.add(s);const r=new C(new K(.09,6,6),e);r.position.set(0,-.02,.06),this.bodyGroup.add(r);const o=new C(new K(.095,7,7),t);o.position.set(0,.12,.08),this.bodyGroup.add(o);const a=new C(new K(.018,5,5),n);a.position.set(0,.12,.17),this.bodyGroup.add(a),[-1,1].forEach(f=>{const d=new C(new K(.018,5,5),n);d.position.set(f*.06,.15,.12),this.bodyGroup.add(d);const m=new C(new pe(.025,.06,4),t);m.position.set(f*.065,.22,.05),this.bodyGroup.add(m)});const c=new C(new K(.03,5,5),n);c.position.set(0,.05,.14),this.bodyGroup.add(c);const l=new it;l.position.set(0,-.04,-.1),this.bodyGroup.add(l),[{y:.06,z:-.06,r:.08},{y:.16,z:-.12,r:.11},{y:.28,z:-.1,r:.13},{y:.36,z:-.02,r:.1}].forEach(f=>{const d=new C(new K(f.r,7,7),t);d.position.set(0,f.y,f.z),l.add(d)});const u=new C(new K(.24,6,6),new It({visible:!1}));u.position.set(0,.12,0),this.bodyGroup.add(u),this.hitboxes.push({mesh:u,radius:.24,part:"body",animal:this})}pop(){return this.isAlive=!1,Ft.playBonusDing(),{points:50,bonusText:"SQUIRREL POP! +50",position:this.group.position.clone(),color:this.color,isKilled:!0,isFatal:!0,sound:"balloon_pop",isBonus:!0,isBuck:!1,kind:this.kind}}onShotFired(t,e){this.isAlive&&(this.speed*=1.4,this.heading=Wt(this.heading+Math.PI*.7))}update(t){if(!this.isAlive)return;if(this.lifetime-=t,this.lifetime<=0){this.isAlive=!1;return}this.hopTime+=t*6,this.bodyGroup.position.y=.24+Math.abs(Math.sin(this.hopTime))*.14;const e=Math.sin(this.heading),n=Math.cos(this.heading);this.group.position.x+=e*this.speed*t,this.group.position.z+=n*this.speed*t,this.group.position.x<-6?(this.group.position.x=-6,this.heading=Wt(-this.heading),this.group.rotation.y=this.heading):this.group.position.x>6&&(this.group.position.x=6,this.heading=Wt(-this.heading),this.group.rotation.y=this.heading),this.group.position.z>-2.8?(this.group.position.z=-2.8,this.heading=Wt(Math.PI-this.heading),this.group.rotation.y=this.heading):this.group.position.z<-11.5&&(this.group.position.z=-11.5,this.heading=Wt(Math.PI-this.heading),this.group.rotation.y=this.heading)}destroy(t){t.remove(this.group)}}class uu{constructor({position:t=new S,heading:e=0,color:n=16007006,isBonus:s=!0}={}){this.kind="rabbit",this.label="Rabbit",this.isBonus=!0,this.isBuck=!1,this.isAlive=!0,this.lifetime=7.5+Math.random()*1.5,this.speed=2.2+Math.random()*.5,this.heading=e,this.color=n,this.hitboxes=[],this.group=new it,this.group.position.copy(t),this.group.rotation.y=this.heading;const r=new C(Di,Ms);r.scale.set(.38,.38,.38),r.position.set(0,.015,0),this.group.add(r),this.bodyGroup=new it,this.bodyGroup.position.y=.28,this.group.add(this.bodyGroup),this.hopTime=Math.random()*Math.PI*2,this._buildModel()}_buildModel(){const t=new ut({color:this.color,shininess:95,specular:4473924}),e=new ut({color:16622767,shininess:90}),n=new ut({color:16777215,shininess:85}),s=new ut({color:1120295,shininess:100}),r=new C(new K(.16,8,8),t);r.scale.set(.85,1,1.25),this.bodyGroup.add(r);const o=new C(new K(.11,7,7),t);o.position.set(0,.12,.12),this.bodyGroup.add(o);const a=new C(new K(.02,5,5),e);a.position.set(0,.1,.22),this.bodyGroup.add(a),[-1,1].forEach(h=>{const u=new C(new K(.022,5,5),s);u.position.set(h*.07,.15,.16),this.bodyGroup.add(u);const f=new it;f.position.set(h*.06,.22,.06),f.rotation.z=h*.18,f.rotation.x=-.15,this.bodyGroup.add(f);const d=new C(new Jt(.035,.26,4,6),t);d.position.set(0,.13,0),f.add(d);const m=new C(new Jt(.022,.2,4,6),e);m.position.set(0,.11,.015),f.add(m)});const c=new C(new K(.06,6,6),n);c.position.set(0,.04,-.18),this.bodyGroup.add(c);const l=new C(new K(.26,6,6),new It({visible:!1}));l.position.set(0,.12,0),this.bodyGroup.add(l),this.hitboxes.push({mesh:l,radius:.26,part:"body",animal:this})}pop(){return this.isAlive=!1,Ft.playBonusDing(),{points:50,bonusText:"RABBIT POP! +50",position:this.group.position.clone(),color:this.color,isKilled:!0,isFatal:!0,sound:"balloon_pop",isBonus:!0,isBuck:!1,kind:this.kind}}onShotFired(t,e){this.isAlive&&(this.speed*=1.4,this.heading=Wt(this.heading+Math.PI*.65))}update(t){if(!this.isAlive)return;if(this.lifetime-=t,this.lifetime<=0){this.isAlive=!1;return}this.hopTime+=t*7.5,this.bodyGroup.position.y=.28+Math.abs(Math.sin(this.hopTime))*.18;const e=Math.sin(this.heading),n=Math.cos(this.heading);this.group.position.x+=e*this.speed*t,this.group.position.z+=n*this.speed*t,this.group.position.x<-6?(this.group.position.x=-6,this.heading=Wt(-this.heading),this.group.rotation.y=this.heading):this.group.position.x>6&&(this.group.position.x=6,this.heading=Wt(-this.heading),this.group.rotation.y=this.heading),this.group.position.z>-2.8?(this.group.position.z=-2.8,this.heading=Wt(Math.PI-this.heading),this.group.rotation.y=this.heading):this.group.position.z<-11.5&&(this.group.position.z=-11.5,this.heading=Wt(Math.PI-this.heading),this.group.rotation.y=this.heading)}destroy(t){t.remove(this.group)}}const Cx=uu;class du{constructor({position:t=new S,heading:e=0,color:n=1096065,isBonus:s=!0}={}){this.kind="snake",this.label="Snake",this.isBonus=!0,this.isBuck=!1,this.isAlive=!0,this.lifetime=8+Math.random()*1.5,this.speed=1.5+Math.random()*.4,this.heading=e,this.color=n,this.hitboxes=[],this.group=new it,this.group.position.copy(t),this.group.rotation.y=this.heading;const r=new C(Di,Ms);r.scale.set(.45,.45,.45),r.position.set(0,.015,0),this.group.add(r),this.segments=[],this.slitherTime=Math.random()*Math.PI*2,this._buildModel()}_buildModel(){const t=new ut({map:Ex,color:this.color,shininess:105,specular:6723942}),e=new ut({color:15672124,shininess:95}),n=new ut({color:16436245,shininess:110}),s=8;for(let c=0;c<s;c++){const h=.09*(1-c/(s-1)*.65),u=new C(new K(h,7,7),t);u.position.set(0,h+.02,-c*.12),this.group.add(u),this.segments.push(u)}const r=new C(new K(.1,7,7),t);r.scale.set(.9,.65,1.3),r.position.set(0,.11,.1),this.group.add(r),[-1,1].forEach(c=>{const l=new C(new K(.02,5,5),n);l.position.set(c*.065,.13,.12),this.group.add(l)});const o=new C(new Xt(.015,.005,.09),e);o.position.set(0,.09,.22),this.group.add(o);const a=new C(new K(.28,6,6),new It({visible:!1}));a.position.set(0,.11,0),this.group.add(a),this.hitboxes.push({mesh:a,radius:.28,part:"body",animal:this})}pop(){return this.isAlive=!1,Ft.playBonusDing(),{points:50,bonusText:"SNAKE POP! +50",position:this.group.position.clone(),color:this.color,isKilled:!0,isFatal:!0,sound:"balloon_pop",isBonus:!0,isBuck:!1,kind:this.kind}}onShotFired(t,e){this.isAlive&&(this.speed*=1.4,this.heading=Wt(this.heading+Math.PI*.7))}update(t){if(!this.isAlive)return;if(this.lifetime-=t,this.lifetime<=0){this.isAlive=!1;return}this.slitherTime+=t*6.5;for(let s=0;s<this.segments.length;s++){const r=this.segments[s];r.position.x=Math.sin(this.slitherTime-s*.6)*.08}const e=Math.sin(this.heading),n=Math.cos(this.heading);this.group.position.x+=e*this.speed*t,this.group.position.z+=n*this.speed*t,this.group.position.x<-6?(this.group.position.x=-6,this.heading=Wt(-this.heading),this.group.rotation.y=this.heading):this.group.position.x>6&&(this.group.position.x=6,this.heading=Wt(-this.heading),this.group.rotation.y=this.heading),this.group.position.z>-2.8?(this.group.position.z=-2.8,this.heading=Wt(Math.PI-this.heading),this.group.rotation.y=this.heading):this.group.position.z<-11.5&&(this.group.position.z=-11.5,this.heading=Wt(Math.PI-this.heading),this.group.rotation.y=this.heading)}destroy(t){t.remove(this.group)}}class fu{constructor({position:t=new S,heading:e=0,color:n=9133302,isBonus:s=!0}={}){this.kind="monkey",this.label="Monkey",this.isBonus=!0,this.isBuck=!1,this.isAlive=!0,this.lifetime=7.5+Math.random()*1.5,this.speed=1.9+Math.random()*.5,this.heading=e,this.color=n,this.hitboxes=[],this.group=new it,this.group.position.copy(t),this.group.rotation.y=this.heading;const r=new C(Di,Ms);r.scale.set(.38,.38,.38),r.position.set(0,.015,0),this.group.add(r),this.bodyGroup=new it,this.bodyGroup.position.y=.32,this.group.add(this.bodyGroup),this.hopTime=Math.random()*Math.PI*2,this._buildModel()}_buildModel(){const t=new ut({color:this.color,shininess:95,specular:4473924}),e=new ut({color:16639626,shininess:85}),n=new ut({color:2037264,shininess:100}),s=new C(new K(.14,8,8),t);s.scale.set(.85,1.1,.9),this.bodyGroup.add(s);const r=new C(new K(.1,6,6),e);r.position.set(0,-.02,.06),this.bodyGroup.add(r);const o=new C(new K(.11,7,7),t);o.position.set(0,.16,.04),this.bodyGroup.add(o);const a=new C(new K(.08,6,6),e);a.position.set(0,.15,.11),a.scale.set(1,.85,.5),this.bodyGroup.add(a),[-1,1].forEach(u=>{const f=new C(new K(.018,5,5),n);f.position.set(u*.045,.17,.14),this.bodyGroup.add(f);const d=new C(new Tn(.035,.014,6,10),t);d.position.set(u*.11,.17,.02),d.rotation.y=Math.PI/2,this.bodyGroup.add(d)});const c=new it;c.position.set(0,-.06,-.12),this.bodyGroup.add(c);const l=new C(new Tn(.11,.018,6,16,Math.PI*1.5),t);l.rotation.y=Math.PI/2,l.rotation.z=.5,c.add(l);const h=new C(new K(.26,6,6),new It({visible:!1}));h.position.set(0,.14,0),this.bodyGroup.add(h),this.hitboxes.push({mesh:h,radius:.26,part:"body",animal:this})}pop(){return this.isAlive=!1,Ft.playBonusDing(),{points:50,bonusText:"MONKEY POP! +50",position:this.group.position.clone(),color:this.color,isKilled:!0,isFatal:!0,sound:"balloon_pop",isBonus:!0,isBuck:!1,kind:this.kind}}onShotFired(t,e){this.isAlive&&(this.speed*=1.4,this.heading=Wt(this.heading+Math.PI*.7))}update(t){if(!this.isAlive)return;if(this.lifetime-=t,this.lifetime<=0){this.isAlive=!1;return}this.hopTime+=t*6.8,this.bodyGroup.position.y=.32+Math.abs(Math.sin(this.hopTime))*.16;const e=Math.sin(this.heading),n=Math.cos(this.heading);this.group.position.x+=e*this.speed*t,this.group.position.z+=n*this.speed*t,this.group.position.x<-6?(this.group.position.x=-6,this.heading=Wt(-this.heading),this.group.rotation.y=this.heading):this.group.position.x>6&&(this.group.position.x=6,this.heading=Wt(-this.heading),this.group.rotation.y=this.heading),this.group.position.z>-2.8?(this.group.position.z=-2.8,this.heading=Wt(Math.PI-this.heading),this.group.rotation.y=this.heading):this.group.position.z<-11.5&&(this.group.position.z=-11.5,this.heading=Wt(Math.PI-this.heading),this.group.rotation.y=this.heading)}destroy(t){t.remove(this.group)}}class pu{constructor({position:t=new S(0,2.6,-7),heading:e=0,color:n=440020,isBonus:s=!0}={}){this.kind="hawk",this.label="Hawk",this.isBonus=!0,this.isBuck=!1,this.isAlive=!0,this.lifetime=8+Math.random()*1.5,this.speed=2.4+Math.random()*.5,this.heading=e,this.color=n,this.hitboxes=[],this.group=new it,this.group.position.copy(t),this.group.position.y<2.3&&(this.group.position.y=2.5+Math.random()*.6),this.group.rotation.y=this.heading,this.wingTime=Math.random()*Math.PI*2,this.wings=[],this._buildModel()}_buildModel(){const t=new ut({map:wx,color:this.color,shininess:90,specular:4473924}),e=new ut({color:1120295,shininess:95}),n=new ut({color:16436245,shininess:105}),s=new C(new pe(.12,.44,7),t);s.rotation.x=Math.PI/2,this.group.add(s);const r=new C(new K(.09,7,7),t);r.position.set(0,.04,.22),this.group.add(r);const o=new C(new pe(.035,.09,4),n);o.rotation.x=2.2,o.position.set(0,.01,.31),this.group.add(o),[-1,1].forEach(l=>{const h=new it;h.position.set(l*.1,.02,.05),this.group.add(h),this.wings.push({group:h,side:l});const u=new C(new Xt(.35,.02,.18),t);u.position.set(l*.18,0,0),h.add(u);const f=new C(new Xt(.28,.016,.14),e);f.position.set(l*.45,.01,-.02),h.add(f)});const a=new C(new Xt(.22,.018,.18),e);a.position.set(0,.02,-.28),this.group.add(a);const c=new C(new K(.35,6,6),new It({visible:!1}));c.position.set(0,.02,.05),this.group.add(c),this.hitboxes.push({mesh:c,radius:.35,part:"body",animal:this})}pop(){return this.isAlive=!1,Ft.playBonusDing(),{points:50,bonusText:"HAWK POP! +50",position:this.group.position.clone(),color:this.color,isKilled:!0,isFatal:!0,sound:"balloon_pop",isBonus:!0,isBuck:!1,kind:this.kind}}onShotFired(t,e){this.isAlive&&(this.speed*=1.3,this.heading=Wt(this.heading+Math.PI*.6))}update(t){if(!this.isAlive)return;if(this.lifetime-=t,this.lifetime<=0){this.isAlive=!1;return}this.wingTime+=t*7.5;const e=Math.sin(this.wingTime)*.35;this.wings.forEach(r=>{r.group.rotation.z=r.side*e});const n=Math.sin(this.heading),s=Math.cos(this.heading);this.group.position.x+=n*this.speed*t,this.group.position.z+=s*this.speed*t,this.group.position.y=2.6+Math.sin(this.wingTime*.5)*.25,this.group.rotation.z=Math.sin(this.wingTime*.5)*.15,this.group.position.x<-6?(this.group.position.x=-6,this.heading=Wt(-this.heading),this.group.rotation.y=this.heading):this.group.position.x>6&&(this.group.position.x=6,this.heading=Wt(-this.heading),this.group.rotation.y=this.heading),this.group.position.z>-2.8?(this.group.position.z=-2.8,this.heading=Wt(Math.PI-this.heading),this.group.rotation.y=this.heading):this.group.position.z<-11.5&&(this.group.position.z=-11.5,this.heading=Wt(Math.PI-this.heading),this.group.rotation.y=this.heading)}destroy(t){t.remove(this.group)}}class mu{constructor({position:t=new S,heading:e=0,color:n=16096779,isBonus:s=!0}={}){this.kind="marmot",this.label="Marmot",this.isBonus=!0,this.isBuck=!1,this.isAlive=!0,this.lifetime=7.5+Math.random()*1.5,this.speed=.8,this.heading=e,this.color=n,this.hitboxes=[],this.group=new it,this.group.position.copy(t),this.group.rotation.y=this.heading;const r=new C(Di,Ms);r.scale.set(.4,.4,.4),r.position.set(0,.015,0),this.group.add(r),this.bodyGroup=new it,this.group.add(this.bodyGroup),this.popTime=Math.random()*Math.PI*2,this._buildModel()}_buildModel(){const t=new ut({map:hu,color:this.color,shininess:85,specular:4473924}),e=new ut({color:16708551,shininess:80}),n=new ut({color:2037264,shininess:95}),s=new ut({color:16777215,shininess:90}),r=new C(new K(.18,8,8),t);r.scale.set(.9,1.15,.85),r.position.set(0,.22,0),this.bodyGroup.add(r);const o=new C(new K(.12,6,6),e);o.position.set(0,.18,.08),this.bodyGroup.add(o);const a=new C(new K(.12,7,7),t);a.position.set(0,.36,.04),this.bodyGroup.add(a);const c=new C(new Xt(.18,.06,.04),n);c.position.set(0,.38,.13),this.bodyGroup.add(c),[-.018,.018].forEach(u=>{const f=new C(new Xt(.016,.035,.01),s);f.position.set(u,.31,.15),this.bodyGroup.add(f)});const l=new C(new K(.022,5,5),n);l.position.set(0,.34,.15),this.bodyGroup.add(l),[-1,1].forEach(u=>{const f=new C(new K(.035,5,5),t);f.position.set(u*.1,.44,.02),this.bodyGroup.add(f)});const h=new C(new K(.28,6,6),new It({visible:!1}));h.position.set(0,.28,0),this.bodyGroup.add(h),this.hitboxes.push({mesh:h,radius:.28,part:"body",animal:this})}pop(){return this.isAlive=!1,Ft.playBonusDing(),{points:50,bonusText:"MARMOT POP! +50",position:this.group.position.clone(),color:this.color,isKilled:!0,isFatal:!0,sound:"balloon_pop",isBonus:!0,isBuck:!1,kind:this.kind}}onShotFired(t,e){this.isAlive&&(this.popTime+=Math.PI)}update(t){if(!this.isAlive)return;if(this.lifetime-=t,this.lifetime<=0){this.isAlive=!1;return}this.popTime+=t*3.2;const e=Math.max(0,Math.sin(this.popTime));this.bodyGroup.position.y=(e-1)*.25,this.bodyGroup.rotation.y=Math.sin(this.popTime*.7)*.4,this.group.position.x<-6&&(this.group.position.x=-6),this.group.position.x>6&&(this.group.position.x=6),this.group.position.z>-2.8&&(this.group.position.z=-2.8),this.group.position.z<-11.5&&(this.group.position.z=-11.5)}destroy(t){t.remove(this.group)}}class gu{constructor({position:t=new S(0,0,-14.5),playerCount:e=1}={}){this.kind="bear",this.isBuck=!1,this.isAlive=!0,this.hasReachedCounter=!1,this.playerCount=Math.max(1,Math.min(3,e)),this.maxHp=this.playerCount===1?12:this.playerCount===2?18:24,this.hp=this.maxHp,this.health=this.hp,this.maxHealth=this.maxHp,this.baseSpeed=2.45,this.speed=this.baseSpeed,this.gallopCycle=0,this.flinchTimer=0,this.rearingProgress=0,this.baseX=t.x||0,this.weaveTime=Math.random()*Math.PI*2,this.jukeTimer=.8+Math.random()*.5,this.jukeTargetX=(Math.random()<.5?-1:1)*(1.8+Math.random()*1.4),this.dodgeVelX=0,this.dodgeDir=1,this.isEnraged=!1,this.darkBearMat=new ut({color:2234129,shininess:105,specular:6710886}),this.snoutMat=new ut({color:4863013,shininess:105,specular:6710886}),this.teethMat=new ut({color:16777200,shininess:105,specular:6710886}),this.mouthMat=new ut({color:8917815,shininess:105,specular:6710886}),this.clawMat=new ut({color:985864,shininess:105,specular:6710886}),this.group=new it,this.group.position.copy(t);const n=new vs(.45,10);n.rotateX(-Math.PI/2);const s=new It({color:0,transparent:!0,opacity:.35,depthWrite:!1});this.blobShadow=new C(n,s),this.blobShadow.position.set(0,.02,0),this.group.add(this.blobShadow),this.standHeight=.95,this.torsoGroup=new it,this.torsoGroup.position.y=this.standHeight,this.group.add(this.torsoGroup),this.hitboxes=[],this._buildModel(),this._buildHealthBar()}_buildModel(){const t=new Jt(.38,.82,10,14);t.rotateX(Math.PI/2),this.torsoMesh=new C(t,this.darkBearMat),this.torsoGroup.add(this.torsoMesh);const e=new K(.36,12,12);e.scale(1.15,.95,1.25);const n=new C(e,this.darkBearMat);n.position.set(0,.22,.2),this.torsoGroup.add(n),this._addHitbox(this.torsoGroup,.34,"heart",new S(0,-.06,.32)),this._addHitbox(this.torsoGroup,.4,"body",new S(0,.16,.12)),this._addHitbox(this.torsoGroup,.4,"body",new S(0,.04,-.22)),this._addHitbox(this.torsoGroup,.36,"body",new S(0,.02,-.52));const s=new C(new K(.08,8,8),this.darkBearMat);s.position.set(0,.14,-.58),this.torsoGroup.add(s),this.neckGroup=new it,this.neckGroup.position.set(0,.16,.42),this.torsoGroup.add(this.neckGroup);const r=new Jt(.24,.28,8,10);r.rotateX(Math.PI*.2);const o=new C(r,this.darkBearMat);o.position.set(0,.08,.08),this.neckGroup.add(o),this.headGroup=new it,this.headGroup.position.set(0,.18,.2),this.neckGroup.add(this.headGroup);const a=new K(.26,12,12);a.scale(1.1,.95,1.2);const c=new C(a,this.darkBearMat);c.position.set(0,.04,.06),this.headGroup.add(c);const l=new Jt(.14,.24,8,10);l.rotateX(Math.PI/2);const h=new C(l,this.snoutMat);h.position.set(0,-.02,.28),this.headGroup.add(h);const u=new C(new K(.065,8,8),this.clawMat);u.position.set(0,.05,.42),this.headGroup.add(u);const f=new C(new K(.12,8,8),this.mouthMat);f.position.set(0,-.09,.26),this.headGroup.add(f),[-.06,.06].forEach(d=>{const m=new C(new pe(.025,.08,6),this.teethMat);m.position.set(d,-.04,.35),m.rotation.x=Math.PI,this.headGroup.add(m);const _=new C(new pe(.025,.08,6),this.teethMat);_.position.set(d,-.13,.33),this.headGroup.add(_)}),[-.18,.18].forEach(d=>{const m=new C(new K(.09,8,8),this.darkBearMat);m.scale.set(.6,1,.8),m.position.set(d,.22,-.02),m.rotation.z=d*-.25,this.headGroup.add(m)}),this.eyeMat=new It({color:1577228}),this.eyeGlowLight=null,[-.12,.12].forEach(d=>{const m=new C(new K(.042,8,8),this.eyeMat);m.position.set(d,.12,.22),this.headGroup.add(m)}),this._addHitbox(this.headGroup,.32,"head",new S(0,.05,.22)),this.limbs={LF:this._createBearLimb(-.28,.32,!0),RF:this._createBearLimb(.28,.32,!0),LH:this._createBearLimb(-.28,-.36,!1),RH:this._createBearLimb(.28,-.36,!1)}}_buildHealthBar(){if(this.healthBarGroup=new it,this.healthBarGroup.position.set(0,this.standHeight+1.15,.25),this.group.add(this.healthBarGroup),typeof document>"u")return;this.hpCanvas=document.createElement("canvas"),this.hpCanvas.width=512,this.hpCanvas.height=128,this.hpCtx=this.hpCanvas.getContext("2d"),this.hpTexture=new Cn(this.hpCanvas),this.hpTexture.minFilter=Te,this.hpTexture.magFilter=Te;const t=new C(new qe(.95,.24),new It({map:this.hpTexture,transparent:!0,side:Ie,depthWrite:!1}));this.healthBarGroup.add(t),this._updateHealthBar()}_updateHealthBar(){if(!this.hpCtx)return;const t=this.hpCtx,e=512,n=128;t.clearRect(0,0,e,n),t.fillStyle="rgba(15, 23, 42, 0.88)",t.roundRect?t.roundRect(8,8,e-16,n-16,18):t.rect(8,8,e-16,n-16),t.fill(),t.strokeStyle=this.isEnraged?"#ef4444":"#f59e0b",t.lineWidth=this.isEnraged?6:4,t.stroke(),t.font='900 28px "Impact", -apple-system, sans-serif',t.textAlign="left",t.textBaseline="top",t.fillStyle=this.isEnraged?"#ef4444":"#fef08a",t.fillText(this.isEnraged?"🔥 ENRAGED GRIZZLY":"GRIZZLY BEAR",24,20),t.textAlign="right",t.fillStyle="#ffffff";const s=Math.max(0,Math.ceil(this.hp));t.fillText(`${s} / ${this.maxHp} HP`,e-24,20);const r=24,o=64,a=e-48,c=38;t.fillStyle="#1e293b",t.roundRect?t.roundRect(r,o,a,c,10):t.rect(r,o,a,c),t.fill();const l=Math.max(0,Math.min(1,this.hp/this.maxHp)),h=Math.max(0,(a-6)*l);if(h>0){const u=t.createLinearGradient(r,0,r+h,0);this.isEnraged||l<=.35?(u.addColorStop(0,"#ef4444"),u.addColorStop(1,"#f97316")):l<=.6?(u.addColorStop(0,"#f59e0b"),u.addColorStop(1,"#fde047")):(u.addColorStop(0,"#10b981"),u.addColorStop(1,"#34d399")),t.fillStyle=u,t.roundRect?t.roundRect(r+3,o+3,h,c-6,8):t.rect(r+3,o+3,h,c-6),t.fill()}this.hpTexture.needsUpdate=!0}setPlayerCount(t){this.playerCount=Math.max(1,Math.min(3,t)),this.maxHp=this.playerCount===1?12:this.playerCount===2?18:24,this.hp=this.maxHp,this.health=this.hp,this.maxHealth=this.maxHp,this._updateHealthBar()}setHp(t,e){e!==void 0&&(this.maxHp=e,this.maxHealth=e),this.hp=Math.max(0,t),this.health=this.hp,this.hp<=this.maxHp*.5&&!this.isEnraged&&(this.isEnraged=!0,this.speed=this.baseSpeed*1.25,this.eyeMat&&this.eyeMat.color.setHex(16716049)),this._updateHealthBar()}_createBearLimb(t,e,n){const s=new it;s.position.set(t,-.05,e),this.torsoGroup.add(s);const r=new C(new K(.14,8,8),this.darkBearMat);s.add(r);const o=n?.38:.42,a=n?.12:.14,c=new Jt(a,o,6,8),l=new C(c,this.darkBearMat);l.position.y=-o*.5,s.add(l);const h=new it;h.position.y=-o,s.add(h);const u=new C(new K(.11,8,8),this.darkBearMat);h.add(u);const f=.34,d=new Jt(.1,f,6,8),m=new C(d,this.darkBearMat);m.position.y=-f*.5,h.add(m);const _=new C(new K(.13,8,8),this.darkBearMat);return _.scale.set(1.2,.7,1.4),_.position.set(0,-f,.06),h.add(_),[-.06,0,.06].forEach(g=>{const p=new C(new pe(.02,.07,5),this.clawMat);p.position.set(g,-f-.02,.18),p.rotation.x=Math.PI/2+.3,h.add(p)}),{hipPivot:s,kneePivot:h,isFront:n}}_addHitbox(t,e,n,s){const r=new C(new K(e,8,8),new It({visible:!1}));r.position.copy(s),t.add(r),this.hitboxes.push({mesh:r,radius:e,part:n,animal:this,bear:this})}onShotFired(){}pop(t="body"){if(!this.isAlive)return null;const e=t==="head"||t==="heart",n=e?2.5:1;if(this.hp=Math.max(0,this.hp-n),this.health=this.hp,this.flinchTimer=.14,this.hp<=this.maxHp*.5&&!this.isEnraged&&(this.isEnraged=!0,this.speed=this.baseSpeed*1.25,this.eyeMat&&this.eyeMat.color.setHex(16716049)),Ft.playBearRoar(),this.torsoGroup.position.z-=.08,this.dodgeDir=Math.random()<.5?-1:1,this.dodgeVelX=this.dodgeDir*3.8,this.jukeTargetX=se.clamp(this.group.position.x+this.dodgeDir*(1.8+Math.random()*1.4),-3.2,3.2),this.headGroup.rotation.x=.32,this._updateHealthBar(),this.hp<=.01)return this.isAlive=!1,this.healthBarGroup&&(this.healthBarGroup.visible=!1),{kind:"bear",isFatal:!0,isKilled:!0,isWounded:!1,isVital:e,damage:n,hp:0,maxHp:this.maxHp,points:500,isBonus:!0,bonusText:"BEAR SLAIN! +500",position:this.group.position.clone().add(new S(0,this.standHeight+.2,0)),color:2234129,sound:"bear_slain"};const r=Math.max(1,Math.ceil(this.hp)),o=e?"BEAR VITAL HIT! -2.5 HP (+25)":`BEAR HIT! (${r}/${this.maxHp} HP) (+25)`;return{kind:"bear",isFatal:!1,isKilled:!1,isWounded:!0,isVital:e,damage:n,hp:this.hp,maxHp:this.maxHp,points:25,isBonus:!1,bonusText:o,position:this.group.position.clone().add(new S(0,this.standHeight+.2,0)),color:3877406,sound:"bear_flinch"}}update(t){if(!this.isAlive)return;if(this.group.position.z>=-2.1){this.hasReachedCounter=!0,this.rearingProgress=Math.min(1,this.rearingProgress+t*3.5),this.torsoGroup.rotation.x=se.lerp(0,-Math.PI*.35,this.rearingProgress),this.torsoGroup.position.y=this.standHeight+this.rearingProgress*.45;const u=Date.now()*.01;this.limbs.LF.hipPivot.rotation.x=-1.2+Math.sin(u)*.6,this.limbs.RF.hipPivot.rotation.x=-1.2+Math.cos(u)*.6,this.headGroup.rotation.x=.35+Math.sin(u*1.5)*.15;return}if(this.flinchTimer>0){this.flinchTimer-=t,this.torsoGroup.rotation.z=Math.sin(this.flinchTimer*40)*.14,this.torsoGroup.position.y=this.standHeight+Math.sin(this.flinchTimer*30)*.08,this.group.position.x=se.clamp(this.group.position.x+this.dodgeVelX*t,-3.4,3.4),this.dodgeVelX*=Math.pow(.08,t),this.group.position.z+=this.speed*.75*t;return}if(this.weaveTime+=t,this.jukeTimer-=t,this.jukeTimer<=0){this.jukeTimer=this.isEnraged?.65+Math.random()*.45:.95+Math.random()*.55;const u=this.group.position.x>=0?-1:1;this.jukeTargetX=u*(1.6+Math.random()*1.6)}const e=this.group.position.x,n=this.isEnraged?4.2:3,s=se.clamp(this.jukeTargetX+Math.sin(this.weaveTime*3.1)*.65,-3.4,3.4);this.group.position.x=se.lerp(e,s,Math.min(1,t*n)),Math.abs(this.dodgeVelX)>.05&&(this.group.position.x=se.clamp(this.group.position.x+this.dodgeVelX*t,-3.4,3.4),this.dodgeVelX*=Math.pow(.08,t));const r=(this.group.position.x-e)/Math.max(t,.001);this.torsoGroup.rotation.z=se.clamp(-r*.06,-.25,.25),this.group.rotation.y=se.clamp(r*.08,-.42,.42);const o=(this.isEnraged?1.25:1)*(2.65+Math.sin(this.weaveTime*3.4)*.55);this.group.position.z+=o*t;const a=this.isEnraged?2.9:2.3;this.gallopCycle=(this.gallopCycle+t*a)%1;const c=Math.sin(this.gallopCycle*Math.PI)*.42;this.torsoGroup.position.y=this.standHeight+c,this.torsoGroup.rotation.x=Math.sin(this.gallopCycle*Math.PI*2)*.16;const l=this.gallopCycle,h=(this.gallopCycle+.35)%1;this.limbs.LF.hipPivot.rotation.x=Math.sin(l*Math.PI*2)*.55,this.limbs.RF.hipPivot.rotation.x=Math.sin(l*Math.PI*2+.4)*.55,this.limbs.LH.hipPivot.rotation.x=Math.sin(h*Math.PI*2)*.6,this.limbs.RH.hipPivot.rotation.x=Math.sin(h*Math.PI*2+.4)*.6,this.limbs.LF.kneePivot.rotation.x=Math.max(0,-Math.sin(l*Math.PI*2)*.5),this.limbs.RF.kneePivot.rotation.x=Math.max(0,-Math.sin(l*Math.PI*2+.4)*.5),this.limbs.LH.kneePivot.rotation.x=Math.max(0,Math.sin(h*Math.PI*2)*.6),this.limbs.RH.kneePivot.rotation.x=Math.max(0,Math.sin(h*Math.PI*2+.4)*.6),this.neckGroup.rotation.x=Math.sin(this.gallopCycle*Math.PI*2)*.15,this.headGroup.rotation.x=-Math.sin(this.gallopCycle*Math.PI*2)*.12}destroy(t){t.remove(this.group)}}class _u{constructor({position:t=new S(0,0,-14.5),playerCount:e=1}={}){this.kind="gorilla",this.isBuck=!1,this.isAlive=!0,this.hasReachedCounter=!1,this.playerCount=Math.max(1,Math.min(3,e)),this.maxHp=this.playerCount===1?12:this.playerCount===2?18:24,this.hp=this.maxHp,this.health=this.hp,this.maxHealth=this.maxHp,this.baseSpeed=2.45,this.speed=this.baseSpeed,this.gallopCycle=0,this.flinchTimer=0,this.introTimer=.8,this.rearingProgress=0,this.baseX=t.x||0,this.weaveTime=Math.random()*Math.PI*2,this.jukeTimer=.7+Math.random()*.45,this.jukeTargetX=(Math.random()<.5?-1:1)*(1.8+Math.random()*1.4),this.dodgeVelX=0,this.dodgeDir=1,this.isEnraged=!1,this.charcoalMat=new ut({color:1579035,shininess:105,specular:6710886}),this.silverSaddleMat=new ut({color:10265519,shininess:105,specular:6710886}),this.snoutMat=new ut({color:2565930,shininess:105,specular:6710886}),this.browMat=new ut({color:592139,shininess:105,specular:6710886}),this.mouthMat=new ut({color:8917815,shininess:105,specular:6710886}),this.teethMat=new ut({color:16777200,shininess:105,specular:6710886}),this.clawMat=new ut({color:592139,shininess:105,specular:6710886}),this.group=new it,this.group.position.copy(t);const n=new vs(.5,10);n.rotateX(-Math.PI/2);const s=new It({color:0,transparent:!0,opacity:.38,depthWrite:!1});this.blobShadow=new C(n,s),this.blobShadow.position.set(0,.02,0),this.group.add(this.blobShadow),this.standHeight=.9,this.torsoGroup=new it,this.torsoGroup.position.y=this.standHeight,this.group.add(this.torsoGroup),this.hitboxes=[],this._buildModel(),this._buildHealthBar()}_buildModel(){const t=new Jt(.42,.78,10,14);t.rotateX(Math.PI*.45),this.torsoMesh=new C(t,this.charcoalMat),this.torsoGroup.add(this.torsoMesh);const e=new K(.43,12,12);e.scale(1.12,.78,1.35);const n=new C(e,this.silverSaddleMat);n.position.set(0,.16,-.06),this.torsoGroup.add(n),[-.18,.18].forEach(_=>{const g=new C(new K(.24,10,10),this.charcoalMat);g.scale.set(1.1,.85,.9),g.position.set(_,.06,.32),this.torsoGroup.add(g)}),this._addHitbox(this.torsoGroup,.35,"heart",new S(0,-.02,.32)),this._addHitbox(this.torsoGroup,.42,"body",new S(0,.18,.12)),this._addHitbox(this.torsoGroup,.4,"body",new S(0,.14,-.22)),this._addHitbox(this.torsoGroup,.38,"body",new S(0,-.04,-.48)),this.neckGroup=new it,this.neckGroup.position.set(0,.22,.42),this.torsoGroup.add(this.neckGroup);const s=new Jt(.26,.22,8,10);s.rotateX(Math.PI*.15);const r=new C(s,this.charcoalMat);this.neckGroup.add(r),this.headGroup=new it,this.headGroup.position.set(0,.16,.18),this.neckGroup.add(this.headGroup);const o=new K(.28,12,12);o.scale(1.05,1.25,1.15);const a=new C(o,this.charcoalMat);a.position.set(0,.08,.04),this.headGroup.add(a);const c=new Xt(.08,.18,.32),l=new C(c,this.browMat);l.position.set(0,.3,.02),l.rotation.x=-.2,this.headGroup.add(l);const h=new Jt(.08,.34,8,8);h.rotateZ(Math.PI/2);const u=new C(h,this.browMat);u.position.set(0,.18,.24),this.headGroup.add(u);const f=new Jt(.16,.26,8,10);f.rotateX(Math.PI/2);const d=new C(f,this.snoutMat);d.position.set(0,.02,.28),this.headGroup.add(d),[-.05,.05].forEach(_=>{const g=new C(new K(.035,6,6),this.clawMat);g.position.set(_,.08,.42),this.headGroup.add(g)});const m=new C(new K(.14,8,8),this.mouthMat);m.position.set(0,-.06,.28),this.headGroup.add(m),[-.08,.08].forEach(_=>{const g=new C(new pe(.032,.1,6),this.teethMat);g.position.set(_,-.02,.36),g.rotation.x=Math.PI,this.headGroup.add(g);const p=new C(new pe(.032,.1,6),this.teethMat);p.position.set(_,-.12,.34),this.headGroup.add(p)}),[-.22,.22].forEach(_=>{const g=new C(new K(.07,8,8),this.charcoalMat);g.scale.set(.5,1,.8),g.position.set(_,.12,.04),this.headGroup.add(g)}),this.eyeMat=new It({color:1577228}),[-.1,.1].forEach(_=>{const g=new C(new K(.042,8,8),this.eyeMat);g.position.set(_,.12,.25),this.headGroup.add(g)}),this._addHitbox(this.headGroup,.34,"head",new S(0,.08,.22)),this.limbs={LF:this._createGorillaArm(-.36,.34,!0),RF:this._createGorillaArm(.36,.34,!1),LH:this._createGorillaLeg(-.28,-.34,!0),RH:this._createGorillaLeg(.28,-.34,!1)}}_buildHealthBar(){if(this.healthBarGroup=new it,this.healthBarGroup.position.set(0,this.standHeight+1.25,.25),this.group.add(this.healthBarGroup),typeof document>"u")return;this.hpCanvas=document.createElement("canvas"),this.hpCanvas.width=512,this.hpCanvas.height=128,this.hpCtx=this.hpCanvas.getContext("2d"),this.hpTexture=new Cn(this.hpCanvas),this.hpTexture.minFilter=Te,this.hpTexture.magFilter=Te;const t=new C(new qe(.95,.24),new It({map:this.hpTexture,transparent:!0,side:Ie,depthWrite:!1}));this.healthBarGroup.add(t),this._updateHealthBar()}_updateHealthBar(){if(!this.hpCtx)return;const t=this.hpCtx,e=512,n=128;t.clearRect(0,0,e,n),t.fillStyle="rgba(15, 23, 42, 0.88)",t.roundRect?t.roundRect(8,8,e-16,n-16,18):t.rect(8,8,e-16,n-16),t.fill(),t.strokeStyle=this.isEnraged?"#ef4444":"#f59e0b",t.lineWidth=this.isEnraged?6:4,t.stroke(),t.font='900 28px "Impact", -apple-system, sans-serif',t.textAlign="left",t.textBaseline="top",t.fillStyle=this.isEnraged?"#ef4444":"#fef08a",t.fillText(this.isEnraged?"🔥 ENRAGED GORILLA":"SILVERBACK GORILLA",24,20),t.textAlign="right",t.fillStyle="#ffffff";const s=Math.max(0,Math.ceil(this.hp));t.fillText(`${s} / ${this.maxHp} HP`,e-24,20);const r=24,o=64,a=e-48,c=38;t.fillStyle="#1e293b",t.roundRect?t.roundRect(r,o,a,c,10):t.rect(r,o,a,c),t.fill();const l=Math.max(0,Math.min(1,this.hp/this.maxHp)),h=Math.max(0,(a-6)*l);if(h>0){const u=t.createLinearGradient(r,0,r+h,0);this.isEnraged||l<=.35?(u.addColorStop(0,"#ef4444"),u.addColorStop(1,"#f97316")):l<=.6?(u.addColorStop(0,"#f59e0b"),u.addColorStop(1,"#fde047")):(u.addColorStop(0,"#10b981"),u.addColorStop(1,"#34d399")),t.fillStyle=u,t.roundRect?t.roundRect(r+3,o+3,h,c-6,8):t.rect(r+3,o+3,h,c-6),t.fill()}this.hpTexture.needsUpdate=!0}setPlayerCount(t){this.playerCount=Math.max(1,Math.min(3,t)),this.maxHp=this.playerCount===1?12:this.playerCount===2?18:24,this.hp=this.maxHp,this.health=this.hp,this.maxHealth=this.maxHp,this._updateHealthBar()}setHp(t,e){e!==void 0&&(this.maxHp=e,this.maxHealth=e),this.hp=Math.max(0,t),this.health=this.hp,this.hp<=this.maxHp*.5&&!this.isEnraged&&(this.isEnraged=!0,this.speed=this.baseSpeed*1.25,this.eyeMat&&this.eyeMat.color.setHex(16716049)),this._updateHealthBar()}_createGorillaArm(t,e,n){const s=new it;s.position.set(t,.08,e),this.torsoGroup.add(s);const r=new C(new K(.18,8,8),this.charcoalMat);s.add(r);const o=.46,a=new Jt(.14,o,8,8),c=new C(a,this.charcoalMat);c.position.y=-o*.5,s.add(c);const l=new it;l.position.y=-o,s.add(l);const h=new C(new K(.13,8,8),this.charcoalMat);l.add(h);const u=.42,f=new Jt(.12,u,8,8),d=new C(f,this.charcoalMat);d.position.y=-u*.5,l.add(d);const m=new C(new K(.14,8,8),this.charcoalMat);return m.scale.set(1.15,.85,1.3),m.position.set(0,-u,.04),l.add(m),[-.07,-.02,.03,.08].forEach(_=>{const g=new C(new K(.035,6,6),this.clawMat);g.position.set(_,-u-.06,.08),l.add(g)}),{hipPivot:s,kneePivot:l,isFront:!0,isLeft:n}}_createGorillaLeg(t,e,n){const s=new it;s.position.set(t,-.1,e),this.torsoGroup.add(s);const r=new C(new K(.15,8,8),this.charcoalMat);s.add(r);const o=.32,a=new Jt(.13,o,6,8),c=new C(a,this.charcoalMat);c.position.y=-o*.5,s.add(c);const l=new it;l.position.y=-o,s.add(l);const h=new C(new K(.12,8,8),this.charcoalMat);l.add(h);const u=.28,f=new Jt(.11,u,6,8),d=new C(f,this.charcoalMat);d.position.y=-u*.5,l.add(d);const m=new C(new K(.13,8,8),this.charcoalMat);return m.scale.set(1.1,.65,1.4),m.position.set(0,-u,.06),l.add(m),{hipPivot:s,kneePivot:l,isFront:!1,isLeft:n}}_addHitbox(t,e,n,s){const r=new C(new K(e,8,8),new It({visible:!1}));r.position.copy(s),t.add(r),this.hitboxes.push({mesh:r,radius:e,part:n,animal:this,gorilla:this,boss:this})}onShotFired(){}pop(t="body"){if(!this.isAlive)return null;const e=t==="head"||t==="heart",n=e?2.5:1;if(this.hp=Math.max(0,this.hp-n),this.health=this.hp,this.flinchTimer=.14,this.hp<=this.maxHp*.5&&!this.isEnraged&&(this.isEnraged=!0,this.speed=this.baseSpeed*1.25,this.eyeMat&&this.eyeMat.color.setHex(16716049),Ft.playGorillaChestBeat()),Ft.playGorillaRoar(),this.torsoGroup.position.z-=.08,this.dodgeDir=Math.random()<.5?-1:1,this.dodgeVelX=this.dodgeDir*4.2,this.jukeTargetX=se.clamp(this.group.position.x+this.dodgeDir*(2+Math.random()*1.2),-3.3,3.3),this.headGroup.rotation.x=.32,this._updateHealthBar(),this.hp<=.01)return this.isAlive=!1,this.healthBarGroup&&(this.healthBarGroup.visible=!1),{kind:"gorilla",isFatal:!0,isKilled:!0,isWounded:!1,isVital:e,damage:n,hp:0,maxHp:this.maxHp,points:500,isBonus:!0,bonusText:"GORILLA SLAIN! +500",position:this.group.position.clone().add(new S(0,this.standHeight+.2,0)),color:1579035,sound:"gorilla_slain"};const r=Math.max(1,Math.ceil(this.hp)),o=e?"GORILLA VITAL HIT! -2.5 HP (+25)":`GORILLA HIT! (${r}/${this.maxHp} HP) (+25)`;return{kind:"gorilla",isFatal:!1,isKilled:!1,isWounded:!0,isVital:e,damage:n,hp:this.hp,maxHp:this.maxHp,points:25,isBonus:!1,bonusText:o,position:this.group.position.clone().add(new S(0,this.standHeight+.2,0)),color:2565930,sound:"gorilla_flinch"}}update(t){if(!this.isAlive)return;if(this.group.position.z>=-2.1){this.hasReachedCounter=!0,this.rearingProgress=Math.min(1,this.rearingProgress+t*3.5),this.torsoGroup.rotation.x=se.lerp(.2,-Math.PI*.35,this.rearingProgress),this.torsoGroup.position.y=this.standHeight+this.rearingProgress*.45;const u=Date.now()*.015;this.limbs.LF.hipPivot.rotation.x=-1.2+Math.sin(u*1.5)*.6,this.limbs.RF.hipPivot.rotation.x=-1.2+Math.cos(u*1.5)*.6,this.headGroup.rotation.x=.35+Math.sin(u*1.5)*.15;return}if(this.introTimer>0){this.introTimer-=t,this.torsoGroup.rotation.x=-.22,this.torsoGroup.position.y=this.standHeight+.22;const u=(.8-Math.max(0,this.introTimer))*28;this.limbs.LF.hipPivot.rotation.x=-1.4+Math.sin(u)*.65,this.limbs.LF.hipPivot.rotation.y=.55-Math.sin(u)*.35,this.limbs.RF.hipPivot.rotation.x=-1.4+Math.sin(u+Math.PI)*.65,this.limbs.RF.hipPivot.rotation.y=-.55+Math.sin(u+Math.PI)*.35,this.headGroup.rotation.x=.25+Math.sin(u)*.12;return}if(this.flinchTimer>0){this.flinchTimer-=t,this.torsoGroup.rotation.z=Math.sin(this.flinchTimer*40)*.15,this.torsoGroup.position.y=this.standHeight+Math.sin(this.flinchTimer*30)*.08,this.group.position.x=se.clamp(this.group.position.x+this.dodgeVelX*t,-3.5,3.5),this.dodgeVelX*=Math.pow(.08,t),this.group.position.z+=this.speed*.78*t;return}if(this.weaveTime+=t,this.jukeTimer-=t,this.jukeTimer<=0){this.jukeTimer=this.isEnraged?.55+Math.random()*.4:.8+Math.random()*.5;const u=this.group.position.x>=0?-1:1;this.jukeTargetX=u*(1.8+Math.random()*1.5)}const e=this.group.position.x,n=this.isEnraged?4.8:3.5,s=se.clamp(this.jukeTargetX+Math.sin(this.weaveTime*3.8)*.75,-3.5,3.5);this.group.position.x=se.lerp(e,s,Math.min(1,t*n)),Math.abs(this.dodgeVelX)>.05&&(this.group.position.x=se.clamp(this.group.position.x+this.dodgeVelX*t,-3.5,3.5),this.dodgeVelX*=Math.pow(.08,t));const r=(this.group.position.x-e)/Math.max(t,.001);this.torsoGroup.rotation.z=se.clamp(-r*.07,-.28,.28),this.group.rotation.y=se.clamp(r*.09,-.45,.45);const o=(this.isEnraged?1.28:1)*(2.75+Math.sin(this.weaveTime*4)*.6);this.group.position.z+=o*t;const a=this.isEnraged?3.2:2.6;this.gallopCycle=(this.gallopCycle+t*a)%1;const c=Math.sin(this.gallopCycle*Math.PI)*.68;this.torsoGroup.position.y=this.standHeight+c,this.torsoGroup.rotation.x=.22+Math.sin(this.gallopCycle*Math.PI*2)*.16;const l=this.gallopCycle,h=(this.gallopCycle+.38)%1;this.limbs.LF.hipPivot.rotation.x=Math.sin(l*Math.PI*2)*.65,this.limbs.RF.hipPivot.rotation.x=Math.sin(l*Math.PI*2+.5)*.65,this.limbs.LH.hipPivot.rotation.x=Math.sin(h*Math.PI*2)*.55,this.limbs.RH.hipPivot.rotation.x=Math.sin(h*Math.PI*2+.5)*.55,this.limbs.LF.kneePivot.rotation.x=Math.max(0,-Math.sin(l*Math.PI*2)*.5),this.limbs.RF.kneePivot.rotation.x=Math.max(0,-Math.sin(l*Math.PI*2+.5)*.5),this.limbs.LH.kneePivot.rotation.x=Math.max(0,Math.sin(h*Math.PI*2)*.5),this.limbs.RH.kneePivot.rotation.x=Math.max(0,Math.sin(h*Math.PI*2+.5)*.5),this.neckGroup.rotation.x=-.1+Math.sin(this.gallopCycle*Math.PI*2)*.15,this.headGroup.rotation.x=.1-Math.sin(this.gallopCycle*Math.PI*2)*.12}destroy(t){t.remove(this.group)}}class xu{constructor({position:t=new S(0,0,-14.5),playerCount:e=1}={}){this.kind="yeti",this.isBuck=!1,this.isAlive=!0,this.hasReachedCounter=!1,this.playerCount=Math.max(1,Math.min(3,e)),this.maxHp=this.playerCount===1?12:this.playerCount===2?18:24,this.hp=this.maxHp,this.health=this.hp,this.maxHealth=this.maxHp,this.baseSpeed=2.45,this.speed=this.baseSpeed,this.gallopCycle=0,this.flinchTimer=0,this.rearingProgress=0,this.baseX=t.x||0,this.weaveTime=Math.random()*Math.PI*2,this.jukeTimer=.85+Math.random()*.5,this.jukeTargetX=(Math.random()<.5?-1:1)*(1.8+Math.random()*1.4),this.dodgeVelX=0,this.dodgeDir=1,this.isEnraged=!1,this.snowMat=new ut({color:16317180,shininess:105,specular:6710886}),this.iceTuftMat=new ut({color:14742270,shininess:105,specular:6710886}),this.frostFaceMat=new ut({color:8246268,shininess:105,specular:6710886}),this.mouthMat=new ut({color:988970,shininess:105,specular:6710886}),this.teethMat=new ut({color:16777215,shininess:105,specular:6710886}),this.clawMat=new ut({color:3718648,shininess:105,specular:6710886}),this.group=new it,this.group.position.copy(t);const n=new vs(.55,10);n.rotateX(-Math.PI/2);const s=new It({color:0,transparent:!0,opacity:.4,depthWrite:!1});this.blobShadow=new C(n,s),this.blobShadow.position.set(0,.02,0),this.group.add(this.blobShadow),this.standHeight=1.25,this.torsoGroup=new it,this.torsoGroup.position.y=this.standHeight,this.group.add(this.torsoGroup),this.hitboxes=[],this._buildModel(),this._buildHealthBar()}_buildModel(){const t=new Jt(.46,.88,10,14);this.torsoMesh=new C(t,this.snowMat),this.torsoGroup.add(this.torsoMesh),[[-.42,.36,.12,.22],[-.46,.24,-.08,.19],[-.38,.42,-.04,.18],[.42,.36,.12,.22],[.46,.24,-.08,.19],[.38,.42,-.04,.18],[0,.38,-.28,.24],[-.18,.28,-.26,.2],[.18,.28,-.26,.2]].forEach(([h,u,f,d],m)=>{const _=m%2===0?this.iceTuftMat:this.snowMat,g=new C(new K(d,8,8),_);g.position.set(h,u,f),this.torsoGroup.add(g)}),[-.2,.2].forEach(h=>{const u=new C(new K(.26,10,10),this.snowMat);u.scale.set(1.1,.9,.95),u.position.set(h,.18,.26),this.torsoGroup.add(u)}),this._addHitbox(this.torsoGroup,.38,"heart",new S(0,.15,.28)),this._addHitbox(this.torsoGroup,.46,"body",new S(0,.32,.04)),this._addHitbox(this.torsoGroup,.44,"body",new S(0,-.05,0)),this._addHitbox(this.torsoGroup,.4,"body",new S(0,-.38,0)),this.neckGroup=new it,this.neckGroup.position.set(0,.46,.12),this.torsoGroup.add(this.neckGroup);const n=new Jt(.28,.24,8,10),s=new C(n,this.snowMat);this.neckGroup.add(s),this.headGroup=new it,this.headGroup.position.set(0,.22,.14),this.neckGroup.add(this.headGroup);const r=new K(.32,12,12);r.scale(1.1,1.15,1.2);const o=new C(r,this.snowMat);this.headGroup.add(o);const a=new Jt(.18,.26,8,10);a.rotateX(Math.PI/2);const c=new C(a,this.frostFaceMat);c.position.set(0,-.02,.24),this.headGroup.add(c);const l=new C(new K(.16,8,8),this.mouthMat);l.position.set(0,-.08,.28),this.headGroup.add(l),[-.09,.09].forEach(h=>{const u=new C(new pe(.038,.12,6),this.teethMat);u.position.set(h,-.02,.38),u.rotation.x=Math.PI,this.headGroup.add(u);const f=new C(new pe(.038,.12,6),this.teethMat);f.position.set(h,-.15,.35),this.headGroup.add(f)}),[-.26,.26].forEach(h=>{const u=new C(new pe(.08,.22,6),this.frostFaceMat);u.position.set(h,.22,-.04),u.rotation.z=h*-.55,this.headGroup.add(u)}),this.eyeMat=new It({color:165063}),[-.12,.12].forEach(h=>{const u=new C(new K(.048,8,8),this.eyeMat);u.position.set(h,.12,.28),this.headGroup.add(u)}),this._addHitbox(this.headGroup,.36,"head",new S(0,.06,.22)),this.limbs={LA:this._createYetiArm(-.46,.32,!0),RA:this._createYetiArm(.46,.32,!1),LL:this._createYetiLeg(-.28,-.44,!0),RL:this._createYetiLeg(.28,-.44,!1)}}_buildHealthBar(){if(this.healthBarGroup=new it,this.healthBarGroup.position.set(0,this.standHeight+1.45,.25),this.group.add(this.healthBarGroup),typeof document>"u")return;this.hpCanvas=document.createElement("canvas"),this.hpCanvas.width=512,this.hpCanvas.height=128,this.hpCtx=this.hpCanvas.getContext("2d"),this.hpTexture=new Cn(this.hpCanvas),this.hpTexture.minFilter=Te,this.hpTexture.magFilter=Te;const t=new C(new qe(.95,.24),new It({map:this.hpTexture,transparent:!0,side:Ie,depthWrite:!1}));this.healthBarGroup.add(t),this._updateHealthBar()}_updateHealthBar(){if(!this.hpCtx)return;const t=this.hpCtx,e=512,n=128;t.clearRect(0,0,e,n),t.fillStyle="rgba(15, 23, 42, 0.88)",t.roundRect?t.roundRect(8,8,e-16,n-16,18):t.rect(8,8,e-16,n-16),t.fill(),t.strokeStyle=this.isEnraged?"#ef4444":"#f59e0b",t.lineWidth=this.isEnraged?6:4,t.stroke(),t.font='900 28px "Impact", -apple-system, sans-serif',t.textAlign="left",t.textBaseline="top",t.fillStyle=this.isEnraged?"#ef4444":"#fef08a",t.fillText(this.isEnraged?"🔥 ENRAGED YETI":"ALPINE YETI",24,20),t.textAlign="right",t.fillStyle="#ffffff";const s=Math.max(0,Math.ceil(this.hp));t.fillText(`${s} / ${this.maxHp} HP`,e-24,20);const r=24,o=64,a=e-48,c=38;t.fillStyle="#1e293b",t.roundRect?t.roundRect(r,o,a,c,10):t.rect(r,o,a,c),t.fill();const l=Math.max(0,Math.min(1,this.hp/this.maxHp)),h=Math.max(0,(a-6)*l);if(h>0){const u=t.createLinearGradient(r,0,r+h,0);this.isEnraged||l<=.35?(u.addColorStop(0,"#ef4444"),u.addColorStop(1,"#f97316")):l<=.6?(u.addColorStop(0,"#f59e0b"),u.addColorStop(1,"#fde047")):(u.addColorStop(0,"#10b981"),u.addColorStop(1,"#34d399")),t.fillStyle=u,t.roundRect?t.roundRect(r+3,o+3,h,c-6,8):t.rect(r+3,o+3,h,c-6),t.fill()}this.hpTexture.needsUpdate=!0}setPlayerCount(t){this.playerCount=Math.max(1,Math.min(3,t)),this.maxHp=this.playerCount===1?12:this.playerCount===2?18:24,this.hp=this.maxHp,this.health=this.hp,this.maxHealth=this.maxHp,this._updateHealthBar()}setHp(t,e){e!==void 0&&(this.maxHp=e,this.maxHealth=e),this.hp=Math.max(0,t),this.health=this.hp,this.hp<=this.maxHp*.5&&!this.isEnraged&&(this.isEnraged=!0,this.speed=this.baseSpeed*1.25,this.eyeMat&&this.eyeMat.color.setHex(16716049)),this._updateHealthBar()}_createYetiArm(t,e,n){const s=new it;s.position.set(t,.28,e),this.torsoGroup.add(s);const r=new C(new K(.2,8,8),this.snowMat);s.add(r);const o=.52,a=new Jt(.15,o,8,8),c=new C(a,this.snowMat);c.position.y=-o*.5,s.add(c);const l=new C(new K(.14,8,8),this.iceTuftMat);l.position.set(0,-o*.7,-.06),s.add(l);const h=new it;h.position.y=-o,s.add(h);const u=new C(new K(.14,8,8),this.snowMat);h.add(u);const f=.48,d=new Jt(.13,f,8,8),m=new C(d,this.snowMat);m.position.y=-f*.5,h.add(m);const _=new C(new K(.16,8,8),this.frostFaceMat);return _.scale.set(1.2,.75,1.35),_.position.set(0,-f,.05),h.add(_),[-.08,-.03,.03,.08].forEach(g=>{const p=new C(new pe(.026,.11,5),this.clawMat);p.position.set(g,-f-.06,.14),p.rotation.x=Math.PI*.65,h.add(p)}),{hipPivot:s,kneePivot:h,isFront:!0,isLeft:n}}_createYetiLeg(t,e,n){const s=new it;s.position.set(t,-.4,e),this.torsoGroup.add(s);const r=new C(new K(.18,8,8),this.snowMat);s.add(r);const o=.48,a=new Jt(.16,o,8,8),c=new C(a,this.snowMat);c.position.y=-o*.5,s.add(c);const l=new it;l.position.y=-o,s.add(l);const h=new C(new K(.15,8,8),this.snowMat);l.add(h);const u=.44,f=new Jt(.14,u,8,8),d=new C(f,this.snowMat);d.position.y=-u*.5,l.add(d);const m=new C(new K(.16,8,8),this.frostFaceMat);return m.scale.set(1.2,.7,1.6),m.position.set(0,-u,.1),l.add(m),[-.07,0,.07].forEach(_=>{const g=new C(new pe(.028,.09,5),this.clawMat);g.position.set(_,-u-.04,.22),g.rotation.x=Math.PI*.5,l.add(g)}),{hipPivot:s,kneePivot:l,isFront:!1,isLeft:n}}_addHitbox(t,e,n,s){const r=new C(new K(e,8,8),new It({visible:!1}));r.position.copy(s),t.add(r),this.hitboxes.push({mesh:r,radius:e,part:n,animal:this,yeti:this,boss:this})}onShotFired(){}pop(t="body"){if(!this.isAlive)return null;const e=t==="head"||t==="heart",n=e?2.5:1;if(this.hp=Math.max(0,this.hp-n),this.health=this.hp,this.flinchTimer=.14,this.hp<=this.maxHp*.5&&!this.isEnraged&&(this.isEnraged=!0,this.speed=this.baseSpeed*1.25,this.eyeMat&&this.eyeMat.color.setHex(16716049)),Ft.playYetiRoar(),this.torsoGroup.position.z-=.08,this.dodgeDir=Math.random()<.5?-1:1,this.dodgeVelX=this.dodgeDir*4,this.jukeTargetX=se.clamp(this.group.position.x+this.dodgeDir*(1.9+Math.random()*1.3),-3.3,3.3),this.headGroup.rotation.x=.3,this._updateHealthBar(),this.hp<=.01)return this.isAlive=!1,this.healthBarGroup&&(this.healthBarGroup.visible=!1),{kind:"yeti",isFatal:!0,isKilled:!0,isWounded:!1,isVital:e,damage:n,hp:0,maxHp:this.maxHp,points:500,isBonus:!0,bonusText:"YETI SLAIN! +500",position:this.group.position.clone().add(new S(0,this.standHeight+.2,0)),color:16317180,sound:"yeti_slain"};const r=Math.max(1,Math.ceil(this.hp)),o=e?"YETI VITAL HIT! -2.5 HP (+25)":`YETI HIT! (${r}/${this.maxHp} HP) (+25)`;return{kind:"yeti",isFatal:!1,isKilled:!1,isWounded:!0,isVital:e,damage:n,hp:this.hp,maxHp:this.maxHp,points:25,isBonus:!1,bonusText:o,position:this.group.position.clone().add(new S(0,this.standHeight+.2,0)),color:14742270,sound:"yeti_flinch"}}update(t){if(!this.isAlive)return;if(this.group.position.z>=-2.1){this.hasReachedCounter=!0,this.rearingProgress=Math.min(1,this.rearingProgress+t*3.5),this.torsoGroup.rotation.x=se.lerp(0,-Math.PI*.35,this.rearingProgress),this.torsoGroup.position.y=this.standHeight+this.rearingProgress*.45;const h=Date.now()*.015;this.limbs.LA.hipPivot.rotation.x=-1.5+Math.sin(h*1.8)*.8,this.limbs.RA.hipPivot.rotation.x=-1.5+Math.sin(h*1.8)*.8,this.headGroup.rotation.x=.35+Math.sin(h*1.5)*.15;return}if(this.flinchTimer>0){this.flinchTimer-=t,this.torsoGroup.rotation.z=Math.sin(this.flinchTimer*40)*.15,this.torsoGroup.position.y=this.standHeight+Math.sin(this.flinchTimer*30)*.08,this.group.position.x=se.clamp(this.group.position.x+this.dodgeVelX*t,-3.5,3.5),this.dodgeVelX*=Math.pow(.08,t),this.group.position.z+=this.speed*.78*t;return}if(this.weaveTime+=t,this.jukeTimer-=t,this.jukeTimer<=0){this.jukeTimer=this.isEnraged?.65+Math.random()*.4:.95+Math.random()*.5;const h=this.group.position.x>=0?-1:1;this.jukeTargetX=h*(1.7+Math.random()*1.6)}const e=this.group.position.x,n=this.isEnraged?4.2:3.2,s=se.clamp(this.jukeTargetX+Math.sin(this.weaveTime*3)*.7,-3.5,3.5);this.group.position.x=se.lerp(e,s,Math.min(1,t*n)),Math.abs(this.dodgeVelX)>.05&&(this.group.position.x=se.clamp(this.group.position.x+this.dodgeVelX*t,-3.5,3.5),this.dodgeVelX*=Math.pow(.08,t));const r=(this.group.position.x-e)/Math.max(t,.001);this.torsoGroup.rotation.z=se.clamp(-r*.06,-.25,.25),this.group.rotation.y=se.clamp(r*.08,-.4,.4);const o=(this.isEnraged?1.25:1)*(2.65+Math.sin(this.weaveTime*3.2)*.55);this.group.position.z+=o*t;const a=this.isEnraged?2.7:2.2;this.gallopCycle=(this.gallopCycle+t*a)%1;const c=Math.abs(Math.sin(this.gallopCycle*Math.PI))*.82;this.torsoGroup.position.y=this.standHeight+c,this.torsoGroup.rotation.x=-.05+Math.sin(this.gallopCycle*Math.PI*2)*.14;const l=this.gallopCycle*Math.PI*2;this.limbs.LL.hipPivot.rotation.x=Math.sin(l)*.65,this.limbs.RL.hipPivot.rotation.x=-Math.sin(l)*.65,this.limbs.LL.kneePivot.rotation.x=Math.max(0,-Math.sin(l)*.55),this.limbs.RL.kneePivot.rotation.x=Math.max(0,Math.sin(l)*.55),this.limbs.LA.hipPivot.rotation.x=-Math.sin(l)*.85,this.limbs.RA.hipPivot.rotation.x=Math.sin(l)*.85,this.limbs.LA.hipPivot.rotation.z=.2+Math.abs(Math.sin(l))*.15,this.limbs.RA.hipPivot.rotation.z=-.2-Math.abs(Math.sin(l))*.15,this.neckGroup.rotation.x=Math.sin(l)*.12,this.headGroup.rotation.x=-Math.sin(l)*.1}destroy(t){t.remove(this.group)}}const Lr=new K(1,7,6),ei=new Jt(1,1,4,6),jo=new pe(1,1,6);function Je(i,t,e){const n=e.length,s=new lp(i,t,Math.max(1,n)),r=new De;return e.forEach((o,a)=>{r.position.set(o.x||0,o.y||0,o.z||0),r.rotation.set(o.rx||0,o.ry||0,o.rz||0),r.scale.set(o.sx??1,o.sy??1,o.sz??1),r.updateMatrix(),s.setMatrixAt(a,r.matrix)}),s.instanceMatrix.needsUpdate=!0,s}function Ss(i,t,e,n=1,s=1){if(typeof document>"u")return new Le;const r=document.createElement("canvas");r.width=i,r.height=t;const o=r.getContext("2d");e(o,i,t);const a=new Cn(r);return a.wrapS=Ri,a.wrapT=Ri,a.repeat.set(n,s),a.minFilter=Hn,a.magFilter=Te,a.generateMipmaps=!0,a}function Ax(){return Ss(512,512,(i,t,e)=>{i.fillStyle="#26331a",i.fillRect(0,0,t,e);for(let n=0;n<400;n++){const s=Math.random()*t,r=Math.random()*e,o=8+Math.random()*24;i.fillStyle=Math.random()<.5?"rgba(38, 25, 15, 0.45)":"rgba(48, 70, 32, 0.45)",i.beginPath(),i.arc(s,r,o,0,Math.PI*2),i.fill()}i.lineWidth=1.8;for(let n=0;n<650;n++){const s=Math.random()*t,r=Math.random()*e,o=6+Math.random()*12,a=Math.random()*Math.PI;i.strokeStyle=Math.random()<.6?"#6d4522":"#8a5c30",i.beginPath(),i.moveTo(s,r),i.lineTo(s+Math.cos(a)*o,r+Math.sin(a)*o),i.stroke()}for(let n=0;n<350;n++){const s=Math.random()*t,r=Math.random()*e;i.fillStyle="rgba(74, 120, 42, 0.6)",i.beginPath(),i.arc(s,r,2.5,0,Math.PI*2),i.fill()}},8,8)}function Rx(){return Ss(512,512,(i,t,e)=>{i.fillStyle="#142217",i.fillRect(0,0,t,e);for(let n=0;n<300;n++){const s=Math.random()*t,r=Math.random()*e,o=10+Math.random()*32;i.fillStyle=Math.random()<.5?"rgba(12, 28, 18, 0.55)":"rgba(28, 22, 14, 0.6)",i.beginPath(),i.arc(s,r,o,0,Math.PI*2),i.fill()}for(let n=0;n<180;n++){const s=Math.random()*t,r=Math.random()*e,o=10+Math.random()*14,a=4+Math.random()*6,c=Math.random()*Math.PI*2;i.save(),i.translate(s,r),i.rotate(c),i.fillStyle=Math.random()<.5?"rgba(56, 38, 20, 0.75)":"rgba(32, 60, 24, 0.7)",i.beginPath(),i.ellipse(0,0,o,a,0,0,Math.PI*2),i.fill(),i.strokeStyle="rgba(20, 40, 16, 0.5)",i.lineWidth=1,i.beginPath(),i.moveTo(-o,0),i.lineTo(o,0),i.stroke(),i.restore()}},8,8)}function Px(){return Ss(512,512,(i,t,e)=>{i.fillStyle="#e2ecf5",i.fillRect(0,0,t,e);for(let n=0;n<28;n++){const s=n/28*e+Math.sin(n)*6,r=i.createLinearGradient(0,s-8,0,s+8);r.addColorStop(0,"rgba(255, 255, 255, 0.8)"),r.addColorStop(.5,"rgba(180, 200, 220, 0.35)"),r.addColorStop(1,"rgba(240, 248, 255, 0.8)"),i.fillStyle=r,i.fillRect(0,s-8,t,16)}for(let n=0;n<550;n++){const s=Math.random()*t,r=Math.random()*e,o=1+Math.random()*3.5;i.fillStyle=Math.random()<.5?"rgba(80, 95, 110, 0.55)":"rgba(110, 125, 140, 0.45)",i.beginPath(),i.arc(s,r,o,0,Math.PI*2),i.fill()}},8,8)}function Ix(){return Ss(512,512,(i,t,e)=>{i.fillStyle="#422f20",i.fillRect(0,0,t,e);for(let n=0;n<260;n++){const s=Math.random()*t,r=Math.random()*e,o=35+Math.random()*80;i.strokeStyle=Math.random()<.5?"#271a10":"#573f2c",i.lineWidth=1.2+Math.random()*2.2,i.beginPath(),i.moveTo(s,r),i.lineTo(s+(Math.random()-.5)*3,r+o),i.stroke()}},2,4)}function Lx(){return Ss(512,512,(i,t,e)=>{i.fillStyle="#5c6770",i.fillRect(0,0,t,e);for(let n=0;n<350;n++){const s=Math.random()*t,r=Math.random()*e,o=4+Math.random()*16;i.fillStyle=Math.random()<.5?"rgba(40, 48, 54, 0.35)":"rgba(125, 140, 150, 0.35)",i.beginPath(),i.arc(s,r,o,0,Math.PI*2),i.fill()}for(let n=0;n<600;n++){const s=Math.random()*t,r=Math.random()*e;i.fillStyle=Math.random()<.5?"#1f262b":"#a8b6c4",i.fillRect(s,r,1.5,1.5)}},2,2)}function Dx(){return Ss(512,512,(i,t,e)=>{i.fillStyle="#1e3825",i.fillRect(0,0,t,e);for(let n=0;n<450;n++){const s=Math.random()*t,r=Math.random()*e,o=3+Math.random()*8;i.fillStyle=Math.random()<.4?"#112215":Math.random()<.8?"#2e5636":"#457a4e",i.beginPath(),i.arc(s,r,o,0,Math.PI*2),i.fill()}},3,3)}class Ux{constructor(t){this.scene=t,this.group=new it,this.scene.add(this.group),this.activeBiome="temperate",this.obstacles=[],this.treeSpawnSpots=[],this.popUpSpots=[],this.wisps=[],this.groundTextures={temperate:Ax(),tropical:Rx(),mountain:Px()},this.barkTexture=Ix(),this.rockTexture=Lx(),this.foliageTexture=Dx(),this.materials={temperateFloor:new ut({map:this.groundTextures.temperate,color:4744248,shininess:30,specular:2241314}),tropicalFloor:new ut({map:this.groundTextures.tropical,color:2966835,shininess:48,specular:4482645}),mountainFloor:new ut({map:this.groundTextures.mountain,color:14543091,shininess:38,specular:6715272}),cedarTrunk:new ut({map:this.barkTexture,color:4863012,shininess:50,specular:4469538}),palmTrunk:new ut({map:this.barkTexture,color:6045747,shininess:50,specular:4469538}),darkBark:new ut({map:this.barkTexture,color:3351577,shininess:40,specular:3351057}),fallenLog:new ut({map:this.barkTexture,color:4140320,shininess:45,specular:3351057}),deepPine:new ut({map:this.foliageTexture,color:2045989,shininess:75,specular:3359795}),sprucePine:new ut({map:this.foliageTexture,color:2704687,shininess:75,specular:3359795}),frostPine:new ut({map:this.foliageTexture,color:6125960,shininess:85,specular:6715272}),jungleFrond:new ut({map:this.foliageTexture,color:1475392,shininess:95,specular:4486980}),jungleCanopy:new ut({map:this.foliageTexture,color:1003826,shininess:95,specular:4486980}),mossFern:new ut({map:this.foliageTexture,color:4020779,shininess:70,specular:4478259}),jungleVine:new ut({map:this.foliageTexture,color:1332013,shininess:85,specular:3364147}),slateRock:new ut({map:this.rockTexture,color:5397344,shininess:65,specular:5592405}),mossyRock:new ut({map:this.rockTexture,color:4477504,shininess:65,specular:4478276}),graniteBoulder:new ut({map:this.rockTexture,color:7109777,shininess:70,specular:6715272}),snowCap:new ut({map:this.groundTextures.mountain,color:15857145,shininess:105,specular:8952234}),creekWater:new ut({color:1138265,shininess:120,specular:10090212,transparent:!0,opacity:.85}),sporeGlow:new It({color:14870768,transparent:!0,opacity:.4})};const n=typeof document<"u"&&typeof Image<"u"?new Pp:null,s=r=>{if(!n)return new Le;const o=n.load(r);return o.colorSpace=cn,o.wrapS=Gn,o.wrapT=Gn,o};this.backdropTextures={temperate:s("./backdrops/temperate.jpg"),tropical:s("./backdrops/tropical.jpg"),mountain:s("./backdrops/mountain.jpg")},this.portalGroup=new it,this.group.add(this.portalGroup),this.skyGroup=new it,this.group.add(this.skyGroup),this._buildPortalBackdrop(),this._buildOuterSky(),this.biomeGroups={temperate:new it,tropical:new it,mountain:new it},this.portalGroup.add(this.biomeGroups.temperate),this.portalGroup.add(this.biomeGroups.tropical),this.portalGroup.add(this.biomeGroups.mountain),this.biomeData={temperate:{fogColor:5398872,fogDensity:.042,obstacles:[],treeSpawnSpots:[],popUpSpots:[]},tropical:{fogColor:3494469,fogDensity:.045,obstacles:[],treeSpawnSpots:[],popUpSpots:[]},mountain:{fogColor:9741240,fogDensity:.038,obstacles:[],treeSpawnSpots:[],popUpSpots:[]}},this._buildTemperateBiome(),this._buildTropicalBiome(),this._buildMountainBiome(),this._buildSporeWisps(),this.setBiome("temperate")}_buildPortalBackdrop(){const n=new Ue,s=[],r=[],o=[],a=-.5,c=14;for(let d=0;d<=12;d++){const m=d/12,_=se.lerp(a,c,m);for(let g=0;g<=32;g++){const p=g/32,T=p*Math.PI,E=-15*Math.cos(T),y=-1.6-24.4*Math.sin(T);s.push(E,_,y),r.push(p,1-m)}}for(let d=0;d<12;d++)for(let m=0;m<32;m++){const _=d*33+m,g=_+1,p=_+33,T=p+1;o.push(_,g,p),o.push(g,T,p)}n.setAttribute("position",new re(s,3)),n.setAttribute("uv",new re(r,2)),n.setIndex(o),n.computeVertexNormals(),this.cycloramaMat=new It({map:this.backdropTextures.temperate,side:Ie,depthWrite:!0,fog:!0}),this.cycloramaMesh=new C(n,this.cycloramaMat),this.portalGroup.add(this.cycloramaMesh);const l=new Ue,h=[],u=[];h.push(0,c,-13.8);for(let d=0;d<=32;d++){const _=d/32*Math.PI,g=-15*Math.cos(_),p=-1.6-24.4*Math.sin(_);h.push(g,c,p),d>0&&u.push(0,d,d+1)}h.push(0,c,-1.6);const f=34;for(let d=1;d<=32;d++)u.push(f,d+1,d);l.setAttribute("position",new re(h,3)),l.setIndex(u),l.computeVertexNormals(),this.capMat=new It({color:5398872,side:Ie,depthWrite:!0,fog:!0}),this.capMesh=new C(l,this.capMat),this.portalGroup.add(this.capMesh)}_buildOuterSky(){const t=new K(45,20,14);t.scale(-1,1,1);const e=new It({color:1779244,depthWrite:!1});this.skyMesh=new C(t,e),this.skyGroup.add(this.skyMesh);const n=80,s=new Ue,r=new Float32Array(n*3);for(let a=0;a<n;a++){const c=Math.random(),l=Math.random()*.4,h=c*2*Math.PI,u=Math.acos(2*l-1),f=42;r[a*3+0]=f*Math.sin(u)*Math.cos(h),r[a*3+1]=f*Math.cos(u),r[a*3+2]=f*Math.sin(u)*Math.sin(h)}s.setAttribute("position",new sn(r,3));const o=new Yh({color:15857145,size:.18,transparent:!0,opacity:.7});this.skyGroup.add(new dp(s,o))}_buildTemperateBiome(){const t=this.biomeGroups.temperate,e=this.biomeData.temperate,n=new C(new qe(32,26.4,16,16),this.materials.temperateFloor);n.rotation.x=-Math.PI/2,n.position.set(0,0,-14.8),t.add(n);const s=[{x:-4.8,z:-4.5,h:5.2},{x:-5.8,z:-6.5,h:5.6},{x:-4.9,z:-8.8,h:5.4},{x:-7.2,z:-4.8,h:6},{x:-8.4,z:-7.5,h:6.5},{x:-6.8,z:-10.2,h:6.2},{x:-9.5,z:-11.5,h:7},{x:4.8,z:-4.5,h:5.2},{x:5.8,z:-6.5,h:5.6},{x:4.9,z:-8.8,h:5.4},{x:7.2,z:-4.8,h:6},{x:8.4,z:-7.5,h:6.5},{x:6.8,z:-10.2,h:6.2},{x:9.5,z:-11.5,h:7},{x:-3.8,z:-11.8,h:5.8},{x:-1.6,z:-12.5,h:6.2},{x:1.4,z:-12.2,h:6},{x:3.8,z:-11.6,h:5.9},{x:-5.5,z:-15.5,h:7.2},{x:-1.8,z:-16.5,h:7.5},{x:2.2,z:-16,h:7.4},{x:5.5,z:-15.5,h:7.2},{x:0,z:-20,h:8},{x:-4.5,z:-21.5,h:8},{x:4.5,z:-21.5,h:8}];s.forEach(d=>{e.obstacles.push({x:d.x,z:d.z,radius:.75})}),e.treeSpawnSpots.push({x:-5.5,z:-4.8},{x:-6.4,z:-7.2},{x:-5.6,z:-9.5},{x:5.5,z:-4.8},{x:6.4,z:-7.2},{x:5.6,z:-9.5},{x:-4.2,z:-12.4},{x:-2,z:-13},{x:1.8,z:-12.8},{x:4.2,z:-12.2},{x:0,z:-17});const r=[],o=[],a=[];s.forEach(d=>{const m=d.h;r.push({x:d.x,y:m*.35,z:d.z,sx:.28,sy:m*.35,sz:.28}),o.push({x:d.x,y:m*.52,z:d.z,sx:1.45,sy:1.65,sz:1.45}),a.push({x:d.x,y:m*.72,z:d.z,sx:1.15,sy:1.45,sz:1.15}),o.push({x:d.x,y:m*.88,z:d.z,sx:.85,sy:1.25,sz:.85})});const c=[],l=[];[{x:-5.2,z:-5.5,sx:.95,sy:.65,sz:.95},{x:-4.8,z:-8.4,sx:1.05,sy:.75,sz:1},{x:-7.5,z:-9.5,sx:1.2,sy:.85,sz:1.2},{x:5.2,z:-5.5,sx:.95,sy:.65,sz:.95},{x:4.8,z:-8.4,sx:1.05,sy:.75,sz:1},{x:7.5,z:-9.5,sx:1.2,sy:.85,sz:1.2},{x:-2.8,z:-11.5,sx:1.15,sy:.8,sz:1.15},{x:2.6,z:-11.8,sx:1.15,sy:.8,sz:1.15}].forEach(d=>{c.push({x:d.x,y:d.sy*.45,z:d.z,sx:d.sx,sy:d.sy,sz:d.sz}),e.obstacles.push({x:d.x,z:d.z,radius:(d.sx+d.sz)*.55}),e.popUpSpots.push({x:d.x,z:d.z-.5})}),[{x:-1.4,z:-6.2,rz:Math.PI/2,ry:.35,sx:.18,sy:.95,sz:.18},{x:1.8,z:-7.2,sx:.65,sy:.28,sz:.65}].forEach(d=>{d.rz!==void 0?(l.push({x:d.x,y:.12,z:d.z,rx:0,ry:d.ry,rz:d.rz,sx:d.sx,sy:d.sy,sz:d.sz}),e.obstacles.push({x:d.x,z:d.z,radius:.45}),e.popUpSpots.push({x:d.x,z:d.z-.4})):(c.push({x:d.x,y:d.sy*.45,z:d.z,sx:d.sx,sy:d.sy,sz:d.sz}),e.obstacles.push({x:d.x,z:d.z,radius:.45}),e.popUpSpots.push({x:d.x,z:d.z-.4}))});const f=[];for(let d=0;d<28;d++){const _=d%2===0?-4.5-Math.random()*4.5:4.5+Math.random()*4.5,g=-3.5-Math.random()*9.5;for(let p=0;p<3;p++)f.push({x:_+(p-1)*.14,y:.18,z:g+p%2*.12,rx:.35,ry:p/3*Math.PI*2,rz:.4,sx:.09,sy:.38,sz:.09})}t.add(Je(ei,this.materials.cedarTrunk,r)),t.add(Je(jo,this.materials.deepPine,o)),t.add(Je(jo,this.materials.sprucePine,a)),t.add(Je(Lr,this.materials.slateRock,c)),t.add(Je(ei,this.materials.fallenLog,l)),t.add(Je(ei,this.materials.mossFern,f))}_buildTropicalBiome(){const t=this.biomeGroups.tropical,e=this.biomeData.tropical,n=new C(new qe(32,26.4,16,16),this.materials.tropicalFloor);n.rotation.x=-Math.PI/2,n.position.set(0,0,-14.8),t.add(n);const s=new qe(28,1.4,20,2);s.rotateX(-Math.PI/2);const r=new C(s,this.materials.creekWater);r.position.set(0,.02,-8.2),t.add(r);const o=[{x:-4.8,z:-4.5,h:5.4,curve:.16},{x:-5.9,z:-6.8,h:5.8,curve:-.14},{x:-5,z:-9.2,h:5.6,curve:.15},{x:-7.5,z:-5.2,h:6.2,curve:.2},{x:-8.8,z:-8,h:6.5,curve:-.18},{x:-7,z:-10.8,h:6.6,curve:.16},{x:-9.8,z:-12.2,h:7.2,curve:-.15},{x:4.8,z:-4.5,h:5.4,curve:-.16},{x:5.9,z:-6.8,h:5.8,curve:.14},{x:5,z:-9.2,h:5.6,curve:-.15},{x:7.5,z:-5.2,h:6.2,curve:-.2},{x:8.8,z:-8,h:6.5,curve:.18},{x:7,z:-10.8,h:6.6,curve:-.16},{x:9.8,z:-12.2,h:7.2,curve:.15},{x:-3.6,z:-11.8,h:6,curve:.12},{x:-1.2,z:-12.5,h:6.4,curve:-.1},{x:1.5,z:-12.2,h:6.2,curve:.1},{x:3.8,z:-11.8,h:6,curve:-.12},{x:-5.2,z:-15.5,h:7.4,curve:.15},{x:0,z:-16.5,h:7.8,curve:.05},{x:4.8,z:-16,h:7.5,curve:-.15},{x:-2.5,z:-20.5,h:8.2,curve:.1},{x:2.5,z:-20.5,h:8.2,curve:-.1}];o.forEach(m=>{e.obstacles.push({x:m.x,z:m.z,radius:.7})}),e.treeSpawnSpots.push({x:-5.5,z:-4.8},{x:-6.5,z:-7.2},{x:-5.6,z:-9.8},{x:5.5,z:-4.8},{x:6.5,z:-7.2},{x:5.6,z:-9.8},{x:-4,z:-12.4},{x:-1.6,z:-13},{x:1.8,z:-12.8},{x:4.2,z:-12.2},{x:0,z:-17.2});const a=[],c=[],l=[];o.forEach(m=>{const _=m.h;a.push({x:m.x,y:_*.45,z:m.z,rx:m.curve,ry:0,rz:m.curve*.5,sx:.25,sy:_*.45,sz:.25});for(let g=0;g<6;g++){const p=g/6*Math.PI*2;c.push({x:m.x+Math.sin(p)*.65,y:_*.88-.1,z:m.z+Math.cos(p)*.65,rx:.55*Math.cos(p),ry:p,rz:.55*Math.sin(p),sx:.13,sy:.9,sz:.3})}l.push({x:m.x+.35,y:_*.55,z:m.z+.2,rx:.1,ry:0,rz:-.05,sx:.06,sy:1.25,sz:.06})});const h=[];[{x:-5.4,z:-5.8,sx:.95,sy:.65,sz:.95},{x:-4.8,z:-8.6,sx:1.05,sy:.7,sz:1.05},{x:5.4,z:-5.8,sx:.95,sy:.65,sz:.95},{x:4.8,z:-8.6,sx:1.05,sy:.7,sz:1.05},{x:-2.6,z:-11.8,sx:1.15,sy:.75,sz:1.15},{x:2.5,z:-12,sx:1.15,sz:1.15,sy:.75}].forEach(m=>{h.push({x:m.x,y:m.sy*.45,z:m.z,sx:m.sx,sy:m.sy,sz:m.sz}),e.obstacles.push({x:m.x,z:m.z,radius:(m.sx+m.sz)*.55}),e.popUpSpots.push({x:m.x,z:m.z-.5})}),[{x:-1.5,z:-6.2,sx:.65,sy:.25,sz:.65},{x:1.6,z:-7.8,sx:.7,sy:.26,sz:.7}].forEach(m=>{h.push({x:m.x,y:m.sy*.45,z:m.z,sx:m.sx,sy:m.sy,sz:m.sz}),e.obstacles.push({x:m.x,z:m.z,radius:.45}),e.popUpSpots.push({x:m.x,z:m.z-.4})});const d=[];for(let m=0;m<30;m++){const g=m%2===0?-4.5-Math.random()*4.5:4.5+Math.random()*4.5,p=-3.5-Math.random()*9.5;for(let T=0;T<4;T++)d.push({x:g+(T-1.5)*.15,y:.22,z:p,rx:.4,ry:T/4*Math.PI*2,rz:.35,sx:.11,sy:.45,sz:.11})}t.add(Je(ei,this.materials.palmTrunk,a)),t.add(Je(ei,this.materials.jungleFrond,c)),t.add(Je(ei,this.materials.jungleVine,l)),t.add(Je(Lr,this.materials.mossyRock,h)),t.add(Je(ei,this.materials.jungleCanopy,d))}_buildMountainBiome(){const t=this.biomeGroups.mountain,e=this.biomeData.mountain,n=new C(new qe(32,26.4,16,16),this.materials.mountainFloor);n.rotation.x=-Math.PI/2,n.position.set(0,0,-14.8),t.add(n);const s=[{x:-4.8,z:-4.5,sx:1.5,sy:1.1,sz:1.5},{x:-5.9,z:-6.8,sx:1.7,sy:1.25,sz:1.65},{x:-5,z:-9.2,sx:1.6,sy:1.2,sz:1.6},{x:-7.5,z:-4.8,sx:1.8,sy:1.35,sz:1.8},{x:-8.8,z:-8,sx:2,sy:1.45,sz:2},{x:-7,z:-10.5,sx:1.9,sy:1.4,sz:1.9},{x:-9.5,z:-12,sx:2.2,sy:1.6,sz:2.2},{x:4.8,z:-4.5,sx:1.5,sy:1.1,sz:1.5},{x:5.9,z:-6.8,sx:1.7,sy:1.25,sz:1.65},{x:5,z:-9.2,sx:1.6,sy:1.2,sz:1.6},{x:7.5,z:-4.8,sx:1.8,sy:1.35,sz:1.8},{x:8.8,z:-8,sx:2,sy:1.45,sz:2},{x:7,z:-10.5,sx:1.9,sy:1.4,sz:1.9},{x:9.5,z:-12,sx:2.2,sy:1.6,sz:2.2},{x:-3.8,z:-11.8,sx:1.8,sy:1.3,sz:1.8},{x:-1.2,z:-12.5,sx:2,sy:1.45,sz:2},{x:1.4,z:-12.2,sx:1.9,sy:1.4,sz:1.9},{x:3.8,z:-11.8,sx:1.8,sy:1.3,sz:1.8},{x:-5,z:-15.5,sx:2.4,sy:1.8,sz:2.4},{x:0,z:-17,sx:2.8,sy:2.1,sz:2.8},{x:5,z:-16,sx:2.5,sy:1.9,sz:2.5},{x:-3,z:-21,sx:3,sy:2.3,sz:3},{x:3,z:-21,sx:3,sy:2.3,sz:3}];s.forEach(u=>{e.obstacles.push({x:u.x,z:u.z,radius:u.sx*.75})}),e.treeSpawnSpots.push({x:-5.6,z:-4.8},{x:-6.5,z:-7.2},{x:-5.6,z:-9.8},{x:5.6,z:-4.8},{x:6.5,z:-7.2},{x:5.6,z:-9.8},{x:-4.2,z:-12.5},{x:-1.6,z:-13.2},{x:1.8,z:-13},{x:4.2,z:-12.5},{x:0,z:-17.5}),s.slice(0,10).forEach(u=>{e.popUpSpots.push({x:u.x,z:u.z-.65})});const r=[],o=[];s.forEach(u=>{r.push({x:u.x,y:u.sy*.45,z:u.z,rx:(Math.random()-.5)*.15,ry:Math.random()*Math.PI,rz:(Math.random()-.5)*.15,sx:u.sx,sy:u.sy,sz:u.sz}),o.push({x:u.x,y:u.sy*.85,z:u.z,sx:u.sx*.88,sy:u.sy*.3,sz:u.sx*.88})}),[{x:-1.4,z:-6.5,sx:.65,sy:.28,sz:.65},{x:1.5,z:-7.8,sx:.7,sy:.28,sz:.7}].forEach(u=>{r.push({x:u.x,y:u.sy*.45,z:u.z,sx:u.sx,sy:u.sy,sz:u.sz}),o.push({x:u.x,y:u.sy*.82,z:u.z,sx:u.sx*.85,sy:u.sy*.28,sz:u.sz*.85}),e.obstacles.push({x:u.x,z:u.z,radius:.45}),e.popUpSpots.push({x:u.x,z:u.z-.4})});const c=[{x:-5.6,z:-6.5,h:5.4},{x:5.4,z:-7,h:5.6},{x:-7.8,z:-11,h:6.4},{x:7.8,z:-11,h:6.4},{x:-2,z:-16,h:7},{x:2.5,z:-16.5,h:7}];c.forEach(u=>{e.obstacles.push({x:u.x,z:u.z,radius:.65})});const l=[],h=[];c.forEach(u=>{const f=u.h;l.push({x:u.x,y:f*.35,z:u.z,sx:.25,sy:f*.35,sz:.25}),h.push({x:u.x,y:f*.55,z:u.z,sx:1.35,sy:1.55,sz:1.35}),h.push({x:u.x,y:f*.78,z:u.z,sx:1,sy:1.35,sz:1})}),t.add(Je(Lr,this.materials.graniteBoulder,r)),t.add(Je(Lr,this.materials.snowCap,o)),t.add(Je(ei,this.materials.darkBark,l)),t.add(Je(jo,this.materials.frostPine,h))}_buildSporeWisps(){const t=new K(.02,5,5);for(let e=0;e<14;e++){const n=new C(t,this.materials.sporeGlow),s=new S((Math.random()-.5)*11,.4+Math.random()*2.2,-3-Math.random()*10);n.position.copy(s),this.group.add(n),this.wisps.push({mesh:n,basePos:s,speed:.4+Math.random()*.5,phase:Math.random()*Math.PI*2,ampX:.15+Math.random()*.2,ampY:.1+Math.random()*.15})}}setBiome(t){if(!this.biomeData[t])return;this.activeBiome=t,this.biomeGroups.temperate.visible=t==="temperate",this.biomeGroups.tropical.visible=t==="tropical",this.biomeGroups.mountain.visible=t==="mountain",this.cycloramaMat&&this.backdropTextures[t]&&(this.cycloramaMat.map=this.backdropTextures[t],this.cycloramaMat.needsUpdate=!0);const e=this.biomeData[t].fogColor,n=this.biomeData[t].fogDensity;this.scene&&this.scene.fog&&(this.scene.fog.color.setHex(e),this.scene.fog.density=n),this.capMat&&this.capMat.color.setHex(e),this.obstacles=this.biomeData[t].obstacles,this.treeSpawnSpots=this.biomeData[t].treeSpawnSpots,this.popUpSpots=this.biomeData[t].popUpSpots}getObstacles(){return this.obstacles}getTreeSpawnSpots(){return this.treeSpawnSpots}getPopUpSpots(){return this.popUpSpots}update(t){for(let e=0;e<this.wisps.length;e++){const n=this.wisps[e],s=t*n.speed+n.phase;n.mesh.position.x=n.basePos.x+Math.sin(s)*n.ampX,n.mesh.position.y=n.basePos.y+Math.sin(s*1.2)*n.ampY,n.mesh.position.z=n.basePos.z+Math.cos(s*.7)*n.ampX}}setARMode(t){this.skyGroup.visible=!t}}typeof CanvasRenderingContext2D<"u"&&!CanvasRenderingContext2D.prototype.roundRect&&(CanvasRenderingContext2D.prototype.roundRect=function(i,t,e,n){this.rect(i,t,e,n)});class Ox{constructor(t){this.scene=t,this.group=new it,this.group.position.set(0,0,-1.6),this.scene.add(this.group),this.lights=[],this.woodDark=new be({color:4006676,roughness:.45,metalness:.1}),this.woodPolished=new be({color:6042391,roughness:.25,metalness:.15}),this.brassGold=new be({color:16096779,roughness:.25,metalness:.85}),this.panelRed=new be({color:10033947,roughness:.4}),this.panelCream=new be({color:16708551,roughness:.4}),this._buildCounter(),this._buildPillarsAndArch(),this._buildMarqueeSign(),this._buildTableProps(),this._buildBuntingGarland()}_buildCounter(){const s=new Xt(7.2,.08,.45),r=new C(s,this.woodPolished);r.position.set(0,1.05,0),this.group.add(r);const o=new Xt(7.2+.04,.025,.03),a=new C(o,this.brassGold);a.position.set(0,1.05+.03,.45*.5+.01),this.group.add(a);const c=new Xt(7.2,1.05,.08),l=new C(c,this.woodDark);l.position.set(0,1.05*.5,.45*.5-.04),this.group.add(l);const h=24,u=(7.2-.2)/h;for(let m=0;m<h;m++){const _=m%2===0,g=new Xt(u*.88,1.05-.16,.02),p=new C(g,_?this.panelRed:this.panelCream),T=-7.2*.5+.1+(m+.5)*u;p.position.set(T,1.05*.5,.45*.5+.005),this.group.add(p)}const f=new Xt(7.2,.08,.04),d=new C(f,this.brassGold);d.position.set(0,.04,.45*.5),this.group.add(d)}_buildPillarsAndArch(){[-1,1].forEach(h=>{const u=new it;u.position.set(h*3.4,0,0),this.group.add(u);const f=new C(new Xt(.38,.22,.38),this.woodDark);f.position.y=.11,u.add(f);const d=new C(new Xt(.42,.04,.42),this.brassGold);d.position.y=.22,u.add(d);const m=new C(new Ce(.12,.14,2.85-.5,16),this.woodPolished);m.position.y=(2.85-.5)*.5+.22,u.add(m),[.8,1.6,2.3].forEach(p=>{const T=new C(new Tn(.135,.02,8,24),this.brassGold);T.rotation.x=Math.PI/2,T.position.y=p,u.add(T)});const _=new C(new Xt(.36,.16,.36),this.woodDark);_.position.y=2.85-.15,u.add(_);const g=new C(new K(.12,16,16),this.brassGold);g.position.y=2.85+.06,u.add(g)});const n=new ja([new S(-3.4,2.85-.2,0),new S(-3.4*.5,2.85+.35,0),new S(0,2.85+.55,0),new S(3.4*.5,2.85+.35,0),new S(3.4,2.85-.2,0)]),s=new Qr(n,32,.14,12,!1),r=new C(s,this.woodDark);this.group.add(r);const o=new ja([new S(-3.4+.15,2.85-.32,.06),new S(-3.4*.5,2.85+.22,.06),new S(0,2.85+.42,.06),new S(3.4*.5,2.85+.22,.06),new S(3.4-.15,2.85-.32,.06)]),a=new C(new Qr(o,32,.035,8,!1),this.brassGold);this.group.add(a);const c=[16096779,15680580,440020,1096065],l=21;for(let h=0;h<l;h++){const u=h/(l-1),f=n.getPoint(u),d=c[h%c.length],m=new be({color:d,emissive:d,emissiveIntensity:.85,roughness:.2}),_=new C(new K(.045,12,12),m);_.position.set(f.x,f.y,f.z+.12),this.group.add(_),this.lights.push({mesh:_,baseColor:new zt(d),phase:h*.35})}[-.9,.9].forEach(h=>{const u=new Ce(.012,.012,.85,8),f=new C(u,this.brassGold);f.position.set(h,2.85+.1,0),this.group.add(f)})}_buildMarqueeSign(){const t=document.createElement("canvas");t.width=1024,t.height=256;const e=t.getContext("2d");e.fillStyle="#2a1208",e.roundRect(10,10,1004,236,28),e.fill(),e.strokeStyle="#f59e0b",e.lineWidth=12,e.stroke(),e.strokeStyle="#ef4444",e.lineWidth=4,e.roundRect(24,24,976,208,18),e.stroke(),e.font='900 68px "Impact", -apple-system, sans-serif',e.textAlign="center",e.textBaseline="middle",e.fillStyle="#000000",e.fillText("BALLOON BUCK GALLERY",516,132);const n=e.createLinearGradient(0,50,0,190);n.addColorStop(0,"#fffbeb"),n.addColorStop(.4,"#fbbf24"),n.addColorStop(1,"#d97706"),e.fillStyle=n,e.fillText("BALLOON BUCK GALLERY",512,128);const s=new Cn(t);s.minFilter=Te;const r=new be({map:s,roughness:.3,metalness:.1}),o=new C(new qe(2.8,.72),r);o.position.set(0,3.52,.05),this.group.add(o)}_buildBuntingGarland(){const t=[new be({color:15680580,roughness:.5}),new be({color:16498468,roughness:.5}),new be({color:165063,roughness:.5}),new be({color:1096065,roughness:.5})],e=18,n=4.8;for(let s=0;s<e;s++){const r=s/(e-1),o=-n*.5+r*n,c=2.85-Math.sin(r*Math.PI)*.28,l=new Ue,h=.11,u=new Float32Array([-h,0,0,h,0,0,0,-.22,0]);l.setAttribute("position",new sn(u,3)),l.computeVertexNormals();const f=t[s%t.length],d=new C(l,f);d.position.set(o,c,.02),this.group.add(d)}}_buildTableProps(){const t=new it;t.position.set(-1.8,1.14,.04),this.group.add(t);const e=new C(new Xt(.34,.12,.22),this.woodDark);t.add(e);const n=this.brassGold;[-1,1].forEach(h=>{[-1,1].forEach(u=>{const f=new C(new Xt(.04,.125,.04),n);f.position.set(h*.16,0,u*.1),t.add(f)})});const s=new be({color:13935475,roughness:.8});for(let h=0;h<2;h++)for(let u=0;u<4;u++){const f=new C(new Ce(.014,.012,.05,8),s);f.position.set(-.09+u*.06,.06,-.04+h*.08),t.add(f)}const r=new it;r.position.set(1.9,1.12,.04),this.group.add(r);const o=new C(new Ce(.08,.09,.025,16),this.woodDark);r.add(o);const a=new C(new K(.065,16,12,0,Math.PI*2,0,Math.PI*.5),this.brassGold);a.position.y=.02,r.add(a);const c=new C(new Ce(.01,.01,.04,8),this.brassGold);c.position.y=.085,r.add(c);const l=new C(new K(.018,8,8),this.brassGold);l.position.y=.105,r.add(l)}update(t){this.lights.forEach(e=>{const n=Math.sin(t*4+e.phase)*.5+.5;e.mesh.material.emissiveIntensity=.4+n*1.1})}}typeof CanvasRenderingContext2D<"u"&&!CanvasRenderingContext2D.prototype.roundRect&&(CanvasRenderingContext2D.prototype.roundRect=function(i,t,e,n){this.rect(i,t,e,n)});class Nx{constructor(t){this.scene=t,this.group=new it,this.group.position.set(0,2.75,-1.65),this.scene.add(this.group),this.canvas=document.createElement("canvas"),this.canvas.width=1024,this.canvas.height=352,this.ctx=this.canvas.getContext("2d"),this.texture=new Cn(this.canvas),this.texture.minFilter=Te,this.texture.magFilter=Te;const e=new It({map:this.texture,side:Ie});this.boardMesh=new C(new qe(1.28,.44),e),this.group.add(this.boardMesh),this._buildFrame(),this.targetCooldown=0,this._buildTarget(),this.round="ROUND 1/3",this.score=0,this.pops=0,this.highScore=parseInt(localStorage.getItem("balloon_buck_high")||"0",10),this.timeLeft=40,this.statusText="SHOOT TARGET TO START (ROUND 1/3)!",this.statusColor="#fbbf24",this.isMultiplayer=!1,this.localPlayerId=1,this.activePlayers=[1],this.roomCode=null,this.playerScores={1:0,2:0,3:0},this.playerPops={1:0,2:0,3:0},this.lastRenderTime=0,this.lastFlashTime=0,this.needsRedraw=!0,this.render()}_buildFrame(){const t=new be({color:16096779,metalness:.85,roughness:.25}),e=1.32,n=.48,s=.025,r=new Xt(e,s,.025),o=new C(r,t);o.position.set(0,n*.5,.01),this.group.add(o);const a=new C(r,t);a.position.set(0,-n*.5,.01),this.group.add(a);const c=new Xt(s,n,.025),l=new C(c,t);l.position.set(-e*.5,0,.01),this.group.add(l);const h=new C(c,t);h.position.set(e*.5,0,.01),this.group.add(h)}_buildTarget(){this.targetGroup=new it,this.targetGroup.position.set(.86,0,.04),this.group.add(this.targetGroup);const t=new ut({color:15672124,shininess:105,specular:6710886}),e=new ut({color:16765286,shininess:105,specular:6710886}),n=new ut({color:1149618,shininess:105,specular:6710886}),s=new ut({color:16776434,shininess:105,specular:6710886}),r=new C(new Tn(.22,.026,12,32),t);this.targetGroup.add(r);const o=new C(new Tn(.15,.023,12,32),e);this.targetGroup.add(o);const a=new C(new Tn(.085,.02,12,32),n);this.targetGroup.add(a);const c=new C(new K(.05,16,16),s);this.targetGroup.add(c);const l=new Ce(.03,.03,.015,5),h=new C(l,e);h.rotation.x=Math.PI/2,h.position.z=.025,this.targetGroup.add(h),this.targetLabelCanvas=document.createElement("canvas"),this.targetLabelCanvas.width=512,this.targetLabelCanvas.height=128,this.targetLabelCtx=this.targetLabelCanvas.getContext("2d"),this.targetLabelTex=new Cn(this.targetLabelCanvas);const u=new C(new qe(.48,.13),new It({map:this.targetLabelTex,transparent:!0,side:Ie}));u.position.set(0,-.25,.02),this.targetGroup.add(u);const f=new C(new K(.34,8,8),new It({visible:!1}));this.targetGroup.add(f),this.targetHitbox={mesh:f,radius:.34,part:"start_target",target:this},this.updateTargetLabel("START")}updateTargetLabel(t){const e=this.targetLabelCtx;e.clearRect(0,0,512,128),e.fillStyle="rgba(15, 23, 42, 0.9)",e.roundRect(10,10,492,108,20),e.fill(),e.strokeStyle="#f59e0b",e.lineWidth=6,e.stroke(),e.font='900 42px "Impact", -apple-system, sans-serif',e.textAlign="center",e.textBaseline="middle",e.fillStyle="#ffffff",e.fillText(t,256,64),this.targetLabelTex.needsUpdate=!0}setTargetVisible(t,e="START",n=1.5){const s=this.targetGroup.visible,r=this.targetLabel;this.targetGroup.visible=t,this.targetLabel=e,t&&(!s||r!==e)&&(this.targetCooldown=n,this.updateTargetLabel(e))}isTargetActive(){return this.targetGroup.visible&&this.targetCooldown<=0}getTargetWorldPosition(){const t=new S;return this.targetGroup.getWorldPosition(t),t}setData({round:t,score:e,pops:n,timeLeft:s,statusText:r,statusColor:o="#fbbf24",isMultiplayer:a,localPlayerId:c,activePlayers:l,roomCode:h,scores:u,allPops:f}){let d=!1;a!==void 0&&a!==this.isMultiplayer&&(this.isMultiplayer=a,d=!0),c!==void 0&&c!==this.localPlayerId&&(this.localPlayerId=c,d=!0),l!==void 0&&(this.activePlayers=[...l],d=!0),h!==void 0&&h!==this.roomCode&&(this.roomCode=h,d=!0),u!==void 0&&(this.playerScores={...this.playerScores,...u},d=!0),f!==void 0&&(this.playerPops={...this.playerPops,...f},d=!0),t!==void 0&&t!==this.round&&(this.round=t,d=!0),n!==void 0&&n!==this.pops&&(this.pops=n,d=!0),e!==void 0&&e!==this.score&&(this.score=e,this.score>this.highScore&&(this.highScore=this.score,localStorage.setItem("balloon_buck_high",this.highScore.toString())),d=!0),s!==void 0&&Math.ceil(s)!==Math.ceil(this.timeLeft)&&(this.timeLeft=s,d=!0),r!==void 0&&r!==this.statusText&&(this.statusText=r,this.statusColor=o,d=!0),d&&(this.needsRedraw=!0)}render(){const t=this.ctx,e=1024,n=352,s=t.createLinearGradient(0,0,0,n);s.addColorStop(0,"#111827"),s.addColorStop(1,"#030712"),t.fillStyle=s,t.fillRect(0,0,e,n),t.strokeStyle="#f59e0b",t.lineWidth=8,t.strokeRect(10,10,e-20,n-20),t.fillStyle="#78350f",t.fillRect(16,16,e-32,44),t.font='900 28px "Impact", -apple-system, sans-serif',t.fillStyle="#fef3c7",t.textAlign="center",t.textBaseline="middle",t.fillText("🎪  BALLOON BUCK GALLERY  🎪",e/2,38),t.font='700 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',t.textAlign="left";const r=typeof this.round=="string"?this.round:`ROUND: ${this.round}/3`;if(r.includes("ATTACK")?(t.fillStyle="#ef4444",t.font='900 20px "Impact", -apple-system, sans-serif'):t.fillStyle="#94a3b8",t.fillText(r,36,84),this.isMultiplayer){const a=Math.max(0,Math.ceil(this.timeLeft)),c=Math.floor(a/60),l=a%60,h=`⏱️ ${c}:${l.toString().padStart(2,"0")}`;if(t.textAlign="center",a<=10&&a>0){const u=Math.sin(Date.now()*.012)>0;t.fillStyle=u?"#ef4444":"#ffffff"}else a===0?t.fillStyle="#ef4444":t.fillStyle="#4ade80";t.fillText(h,e/2,84)}else t.textAlign="center",t.fillStyle="#cbd5e1",t.fillText(`POPS: ${this.pops}`,e/2,84);t.textAlign="right",this.roomCode?(t.fillStyle="#fbbf24",t.fillText(`ROOM CODE: ${this.roomCode}`,e-36,84)):(t.fillStyle="#f59e0b",t.fillText(`HIGH SCORE: ${this.highScore}`,e-36,84)),t.strokeStyle="#334155",t.lineWidth=2,t.beginPath(),t.moveTo(36,102),t.lineTo(e-36,102),t.stroke(),this.isMultiplayer?this._renderMultiplayerMainDisplay(t,e):this._renderSoloMainDisplay(t,e),t.fillStyle="#0f172a",t.roundRect(36,266,e-72,66,12),t.fill(),t.strokeStyle=this.statusColor,t.lineWidth=3,t.stroke(),t.font='900 26px "Impact", -apple-system, BlinkMacSystemFont, sans-serif',t.fillStyle=this.statusColor,t.textAlign="center",t.textBaseline="middle",t.fillText(this.statusText,e/2,299),this.texture.needsUpdate=!0,this.needsRedraw=!1}_renderSoloMainDisplay(t,e){t.fillStyle="#1e293b",t.roundRect(36,116,452,136,12),t.fill(),t.font="700 18px -apple-system, sans-serif",t.fillStyle="#94a3b8",t.textAlign="center",t.fillText("SCORE",262,142);let n="";this.score<0?n=`-${Math.abs(this.score).toString().padStart(3,"0")}`:n=this.score.toString().padStart(4,"0"),t.font='900 64px "Impact", -apple-system, sans-serif',t.fillStyle=this.score<0?"#ef4444":"#38bdf8",t.fillText(n,262,204),t.fillStyle="#1e293b",t.roundRect(536,116,452,136,12),t.fill(),t.font="700 18px -apple-system, sans-serif",t.fillStyle="#94a3b8",t.textAlign="center",t.fillText("TIME LEFT",762,142);const s=Math.max(0,Math.ceil(this.timeLeft)),r=Math.floor(s/60),o=s%60,a=`${r}:${o.toString().padStart(2,"0")}`;if(t.font='900 64px "Impact", -apple-system, sans-serif',s<=10&&s>0){const c=Math.sin(Date.now()*.012)>0;t.fillStyle=c?"#ef4444":"#ffffff"}else s===0?t.fillStyle="#ef4444":t.fillStyle="#4ade80";t.fillText(a,762,204)}_renderMultiplayerMainDisplay(t,e){const n=[{id:1,name:"P1 [HOST]",color:"#fbbf24",border:"#f59e0b"},{id:2,name:"P2 [GUEST 1]",color:"#38bdf8",border:"#0284c7"},{id:3,name:"P3 [GUEST 2]",color:"#f472b6",border:"#db2777"}];let s=-99999;this.activePlayers.forEach(h=>{const u=this.playerScores[h]||0;u>s&&(s=u)});const r=302,o=20,a=36,c=116,l=136;n.forEach((h,u)=>{const f=a+u*(r+o),d=this.activePlayers.includes(h.id),m=this.playerScores[h.id]||0,_=this.playerPops[h.id]||0,g=d&&m===s&&m>0;t.fillStyle=d?"#1e293b":"rgba(30, 41, 59, 0.45)",t.roundRect(f,c,r,l,12),t.fill(),t.strokeStyle=g?"#fbbf24":d?h.border:"#334155",t.lineWidth=g?4:2,t.stroke(),g&&(t.font="700 20px sans-serif",t.textAlign="right",t.fillStyle="#fbbf24",t.fillText("👑",f+r-10,c+24)),t.font="800 17px -apple-system, sans-serif",t.textAlign="center",t.fillStyle=d?h.color:"#64748b";const p=h.id===this.localPlayerId?`${h.name} (YOU)`:h.name;if(t.fillText(p,f+r/2,c+24),!d){t.font="700 20px -apple-system, sans-serif",t.fillStyle="#475569",t.fillText("WAITING...",f+r/2,c+80);return}let T=m<0?`-${Math.abs(m).toString().padStart(3,"0")}`:m.toString().padStart(4,"0");t.font='900 48px "Impact", -apple-system, sans-serif',t.fillStyle=m<0?"#ef4444":h.color,t.fillText(T,f+r/2,c+78),t.font="700 16px -apple-system, sans-serif",t.fillStyle="#94a3b8",t.fillText(`${_} POPS`,f+r/2,c+114)})}update(t){if(this.targetCooldown>0&&(this.targetCooldown=Math.max(0,this.targetCooldown-t)),this.targetGroup.visible){const s=Date.now()*.003;this.targetGroup.position.y=Math.sin(s)*.02,this.targetGroup.rotation.y=Math.sin(s*.7)*.12;const r=this.targetCooldown>0?.85:1;this.targetGroup.scale.setScalar(se.lerp(this.targetGroup.scale.x,r,Math.min(1,t*12)))}const e=(typeof performance<"u"?performance.now():Date.now())*.001;this.timeLeft<=10&&this.timeLeft>0&&e-this.lastFlashTime>=.25?(this.lastFlashTime=e,this.render()):this.needsRedraw&&this.render()}}class Fx{constructor(t,e){this.scene=t,this.camera=e,this.group=new it,this.scene.add(this.group),this.modelGroup=new it,this.group.add(this.modelGroup),this.recoilTime=0,this.recoilDuration=.13,this.isRecoiling=!1,this.tracers=[],this.raycaster=new iu,this._buildPistolModel(),this._buildLaserSight(),this.mode="desktop",this.controller=null,this.desktopAimPoint=new S(0,1.4,-6)}_buildPistolModel(){const t=new be({color:4859926,roughness:.45,metalness:.08}),e=new be({color:16096779,roughness:.25,metalness:.85}),n=new be({color:2565930,roughness:.35,metalness:.75}),s=new be({color:13935475,roughness:.85}),r=new It({color:4906624}),o=new it;o.position.set(0,-.055,.035),o.rotation.x=-.35,this.modelGroup.add(o);const a=new C(new Xt(.034,.115,.048),t);o.add(a);const c=new Jt(.018,.085,6,10);[-1,1].forEach(F=>{const B=new C(c,t);B.position.set(F*.008,0,0),o.add(B)});const l=new C(new Xt(.038,.014,.054),e);l.position.set(0,-.06,0),o.add(l);const h=new C(new Xt(.036,.044,.12),e);h.position.set(0,.01,-.015),this.modelGroup.add(h);const u=new C(new Tn(.021,.004,8,16,Math.PI*1.15),e);u.rotation.y=Math.PI/2,u.rotation.z=Math.PI*.95,u.position.set(0,-.022,-.005),this.modelGroup.add(u);const f=new C(new Xt(.005,.022,.008),n);f.position.set(0,-.02,-.002),f.rotation.x=.25,this.modelGroup.add(f),this.hammerPivot=new it,this.hammerPivot.position.set(0,.026,.04),this.modelGroup.add(this.hammerPivot);const d=new C(new Xt(.01,.022,.014),e);d.position.set(0,.01,.006),d.rotation.x=-.35,this.hammerPivot.add(d);const m=.2,_=new Ce(.015,.017,m,8);_.rotateX(-Math.PI/2);const g=new C(_,e);g.position.set(0,.024,-m*.5-.065),this.modelGroup.add(g);const p=new Ce(.01,.01,m*.78,8);p.rotateX(-Math.PI/2);const T=new C(p,n);T.position.set(0,.002,-m*.42-.065),this.modelGroup.add(T);const E=new Ce(.019,.019,.018,12);E.rotateX(-Math.PI/2);const y=new C(E,e);y.position.set(0,.024,-m-.065),this.modelGroup.add(y);const I=new Ce(.011,.014,.028,10);I.rotateX(-Math.PI/2),this.corkMesh=new C(I,s),this.corkMesh.position.set(0,.024,-m-.078),this.modelGroup.add(this.corkMesh),[-.01,.01].forEach(F=>{const B=new C(new Xt(.006,.012,.008),n);B.position.set(F,.038,.03),this.modelGroup.add(B);const W=new C(new K(.0022,6,6),r);W.position.set(F,.04,.034),this.modelGroup.add(W)});const A=new C(new Xt(.005,.014,.01),n);A.position.set(0,.041,-m-.055),this.modelGroup.add(A);const R=new C(new K(.0035,8,8),r);R.position.set(0,.047,-m-.055),this.modelGroup.add(R),this.muzzleOffset=new S(0,.024,-m-.088);const D=document.createElement("canvas");D.width=128,D.height=128;const b=D.getContext("2d"),M=b.createRadialGradient(64,64,0,64,64,64);M.addColorStop(0,"#ffffff"),M.addColorStop(.3,"#fde047"),M.addColorStop(.7,"#ea580c"),M.addColorStop(1,"rgba(0,0,0,0)"),b.fillStyle=M,b.fillRect(0,0,128,128);const P=new Cn(D);this.muzzleFlash=new qh(new Rc({map:P,transparent:!0,opacity:0,depthWrite:!1})),this.muzzleFlash.scale.set(.2,.2,1),this.muzzleFlash.position.copy(this.muzzleOffset),this.modelGroup.add(this.muzzleFlash)}_buildLaserSight(){const t=new Ce(.0012,.0012,1,6);t.rotateX(-Math.PI/2),t.translate(0,0,-.5);const e=new It({color:15680580,transparent:!0,opacity:.4,depthWrite:!1});this.laserBeam=new C(t,e),this.laserBeam.position.copy(this.muzzleOffset),this.laserBeam.scale.set(1,1,10),this.modelGroup.add(this.laserBeam);const n=new K(.015,8,8),s=new It({color:16724787,transparent:!0,opacity:.9});this.laserDot=new C(n,s),this.scene.add(this.laserDot)}setPlayerColor(t){this.laserBeam&&this.laserBeam.material&&this.laserBeam.material.color.setHex(t),this.laserDot&&this.laserDot.material&&this.laserDot.material.color.setHex(t)}attachToController(t){this.mode="xr",this.controller=t,t.add(this.group),this.group.position.set(0,-.01,-.02),this.group.rotation.set(-.35,0,0)}attachToDesktop(){this.mode="desktop",this.controller=null,this.camera.add(this.group),this.group.position.set(.18,-.17,-.38),this.group.rotation.set(.04,-.04,0)}setDesktopAim(t){if(this.desktopAimPoint.copy(t),this.mode==="desktop"){this.camera.updateMatrixWorld(!0),this.group.updateMatrixWorld(!0);const e=this.desktopAimPoint.clone();this.camera.worldToLocal(e);const n=e.x-this.group.position.x,s=e.y-this.group.position.y,r=e.z-this.group.position.z,o=-Math.atan2(n,-r),a=Math.atan2(s,-r);this.group.rotation.y=se.lerp(this.group.rotation.y,o,.32),this.group.rotation.x=se.lerp(this.group.rotation.x,a,.32)}}getMuzzleRay(){this.modelGroup.updateWorldMatrix(!0,!1);const t=new S;this.modelGroup.localToWorld(t.copy(this.muzzleOffset));const n=new S(0,0,-1).applyQuaternion(this.modelGroup.getWorldQuaternion(new In)).normalize();return{origin:t,direction:n}}fire(t=[],e=null){Ft.playCorkPop(),this.isRecoiling=!0,this.recoilTime=0,this.muzzleFlash.material.opacity=1;const{origin:n,direction:s}=this.getMuzzleRay();this.raycaster.set(n,s),this.raycaster.near=.1,this.raycaster.far=25;const r=[],o=new Map;e&&e.target.isTargetActive()&&(r.push(e.mesh),o.set(e.mesh,e)),t.forEach(h=>{h.isAlive&&h.hitboxes.forEach(u=>{r.push(u.mesh),o.set(u.mesh,u)})});const a=this.raycaster.intersectObjects(r,!1);let c=null,l=n.clone().addScaledVector(s,16);if(a.length>0){const h=a[0];l=h.point;const u=o.get(h.object);u&&(u.part==="start_target"?c={type:"start_target",point:l,target:u.target}:u.animal&&u.animal.isAlive&&(c={type:"animal",point:l,part:u.part,animal:u.animal}))}return this._spawnTracer(n,l),t.forEach(h=>{h.isAlive&&h.onShotFired(n,!!(c&&c.type==="animal"))}),c}spawnRemoteTracer(t,e,n=16707722){this._spawnTracer(t,e,n)}_spawnTracer(t,e,n=16707722){const s=new It({color:n}),r=new Jt(.014,.07,6,8);r.rotateX(Math.PI/2);const o=new C(r,s);o.position.copy(t),o.lookAt(e),this.scene.add(o);const a=t.distanceTo(e),l=Math.min(a/78,.11);this.tracers.push({mesh:o,start:t.clone(),end:e.clone(),time:0,totalTime:Math.max(l,.02)})}update(t,e=[],n=null){if(this.isRecoiling){this.recoilTime+=t;const c=this.recoilTime/this.recoilDuration;if(c>=1)this.isRecoiling=!1,this.modelGroup.position.set(0,0,0),this.modelGroup.rotation.set(0,0,0),this.hammerPivot.rotation.x=0,this.muzzleFlash.material.opacity=0;else{const l=Math.sin(c*Math.PI);this.modelGroup.position.z=l*.025,this.modelGroup.rotation.x=l*.22,this.hammerPivot.rotation.x=l*.7,this.muzzleFlash.material.opacity=(1-c)*.9}}for(let c=this.tracers.length-1;c>=0;c--){const l=this.tracers[c];l.time+=t;const h=l.time/l.totalTime;h>=1?(this.scene.remove(l.mesh),l.mesh.geometry.dispose(),l.mesh.material.dispose(),this.tracers.splice(c,1)):l.mesh.position.lerpVectors(l.start,l.end,h)}const{origin:s,direction:r}=this.getMuzzleRay();this.raycaster.set(s,r),this.raycaster.near=.15,this.raycaster.far=16;const o=[];n&&n.target.isTargetActive()&&o.push(n.mesh),e.forEach(c=>{c.isAlive&&c.hitboxes.forEach(l=>o.push(l.mesh))});const a=this.raycaster.intersectObjects(o,!1);a.length>0?(this.laserDot.position.copy(a[0].point),this.laserBeam.scale.z=Math.max(.2,a[0].distance)):(this.laserDot.position.copy(s).addScaledVector(r,10),this.laserBeam.scale.z=10),this.laserDot.visible=!0}}class Bx{constructor(){this.encoder=new TextEncoder,this._pieces=[],this._parts=[]}append_buffer(t){this.flush(),this._parts.push(t)}append(t){this._pieces.push(t)}flush(){if(this._pieces.length>0){const t=new Uint8Array(this._pieces);this._parts.push(t),this._pieces=[]}}toArrayBuffer(){const t=[];for(const e of this._parts)t.push(e);return kx(t).buffer}}function kx(i){let t=0;for(const s of i)t+=s.byteLength;const e=new Uint8Array(t);let n=0;for(const s of i){const r=new Uint8Array(s.buffer,s.byteOffset,s.byteLength);e.set(r,n),n+=s.byteLength}return e}function vu(i){return new zx(i).unpack()}function yu(i){const t=new Gx,e=t.pack(i);return e instanceof Promise?e.then(()=>t.getBuffer()):t.getBuffer()}class zx{constructor(t){this.index=0,this.dataBuffer=t,this.dataView=new Uint8Array(this.dataBuffer),this.length=this.dataBuffer.byteLength}unpack(){const t=this.unpack_uint8();if(t<128)return t;if((t^224)<32)return(t^224)-32;let e;if((e=t^160)<=15)return this.unpack_raw(e);if((e=t^176)<=15)return this.unpack_string(e);if((e=t^144)<=15)return this.unpack_array(e);if((e=t^128)<=15)return this.unpack_map(e);switch(t){case 192:return null;case 193:return;case 194:return!1;case 195:return!0;case 202:return this.unpack_float();case 203:return this.unpack_double();case 204:return this.unpack_uint8();case 205:return this.unpack_uint16();case 206:return this.unpack_uint32();case 207:return this.unpack_uint64();case 208:return this.unpack_int8();case 209:return this.unpack_int16();case 210:return this.unpack_int32();case 211:return this.unpack_int64();case 212:return;case 213:return;case 214:return;case 215:return;case 216:return e=this.unpack_uint16(),this.unpack_string(e);case 217:return e=this.unpack_uint32(),this.unpack_string(e);case 218:return e=this.unpack_uint16(),this.unpack_raw(e);case 219:return e=this.unpack_uint32(),this.unpack_raw(e);case 220:return e=this.unpack_uint16(),this.unpack_array(e);case 221:return e=this.unpack_uint32(),this.unpack_array(e);case 222:return e=this.unpack_uint16(),this.unpack_map(e);case 223:return e=this.unpack_uint32(),this.unpack_map(e)}}unpack_uint8(){const t=this.dataView[this.index]&255;return this.index++,t}unpack_uint16(){const t=this.read(2),e=(t[0]&255)*256+(t[1]&255);return this.index+=2,e}unpack_uint32(){const t=this.read(4),e=((t[0]*256+t[1])*256+t[2])*256+t[3];return this.index+=4,e}unpack_uint64(){const t=this.read(8),e=((((((t[0]*256+t[1])*256+t[2])*256+t[3])*256+t[4])*256+t[5])*256+t[6])*256+t[7];return this.index+=8,e}unpack_int8(){const t=this.unpack_uint8();return t<128?t:t-256}unpack_int16(){const t=this.unpack_uint16();return t<32768?t:t-65536}unpack_int32(){const t=this.unpack_uint32();return t<2**31?t:t-2**32}unpack_int64(){const t=this.unpack_uint64();return t<2**63?t:t-2**64}unpack_raw(t){if(this.length<this.index+t)throw new Error(`BinaryPackFailure: index is out of range ${this.index} ${t} ${this.length}`);const e=this.dataBuffer.slice(this.index,this.index+t);return this.index+=t,e}unpack_string(t){const e=this.read(t);let n=0,s="",r,o;for(;n<t;)r=e[n],r<160?(o=r,n++):(r^192)<32?(o=(r&31)<<6|e[n+1]&63,n+=2):(r^224)<16?(o=(r&15)<<12|(e[n+1]&63)<<6|e[n+2]&63,n+=3):(o=(r&7)<<18|(e[n+1]&63)<<12|(e[n+2]&63)<<6|e[n+3]&63,n+=4),s+=String.fromCodePoint(o);return this.index+=t,s}unpack_array(t){const e=new Array(t);for(let n=0;n<t;n++)e[n]=this.unpack();return e}unpack_map(t){const e={};for(let n=0;n<t;n++){const s=this.unpack();e[s]=this.unpack()}return e}unpack_float(){const t=this.unpack_uint32(),e=t>>31,n=(t>>23&255)-127,s=t&8388607|8388608;return(e===0?1:-1)*s*2**(n-23)}unpack_double(){const t=this.unpack_uint32(),e=this.unpack_uint32(),n=t>>31,s=(t>>20&2047)-1023,o=(t&1048575|1048576)*2**(s-20)+e*2**(s-52);return(n===0?1:-1)*o}read(t){const e=this.index;if(e+t<=this.length)return this.dataView.subarray(e,e+t);throw new Error("BinaryPackFailure: read index out of range")}}class Gx{getBuffer(){return this._bufferBuilder.toArrayBuffer()}pack(t){if(typeof t=="string")this.pack_string(t);else if(typeof t=="number")Math.floor(t)===t?this.pack_integer(t):this.pack_double(t);else if(typeof t=="boolean")t===!0?this._bufferBuilder.append(195):t===!1&&this._bufferBuilder.append(194);else if(t===void 0)this._bufferBuilder.append(192);else if(typeof t=="object")if(t===null)this._bufferBuilder.append(192);else{const e=t.constructor;if(t instanceof Array){const n=this.pack_array(t);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else if(t instanceof ArrayBuffer)this.pack_bin(new Uint8Array(t));else if("BYTES_PER_ELEMENT"in t){const n=t;this.pack_bin(new Uint8Array(n.buffer,n.byteOffset,n.byteLength))}else if(t instanceof Date)this.pack_string(t.toString());else{if(t instanceof Blob)return t.arrayBuffer().then(n=>{this.pack_bin(new Uint8Array(n)),this._bufferBuilder.flush()});if(e==Object||e.toString().startsWith("class")){const n=this.pack_object(t);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else throw new Error(`Type "${e.toString()}" not yet supported`)}}else throw new Error(`Type "${typeof t}" not yet supported`);this._bufferBuilder.flush()}pack_bin(t){const e=t.length;if(e<=15)this.pack_uint8(160+e);else if(e<=65535)this._bufferBuilder.append(218),this.pack_uint16(e);else if(e<=4294967295)this._bufferBuilder.append(219),this.pack_uint32(e);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(t)}pack_string(t){const e=this._textEncoder.encode(t),n=e.length;if(n<=15)this.pack_uint8(176+n);else if(n<=65535)this._bufferBuilder.append(216),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(217),this.pack_uint32(n);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(e)}pack_array(t){const e=t.length;if(e<=15)this.pack_uint8(144+e);else if(e<=65535)this._bufferBuilder.append(220),this.pack_uint16(e);else if(e<=4294967295)this._bufferBuilder.append(221),this.pack_uint32(e);else throw new Error("Invalid length");const n=s=>{if(s<e){const r=this.pack(t[s]);return r instanceof Promise?r.then(()=>n(s+1)):n(s+1)}};return n(0)}pack_integer(t){if(t>=-32&&t<=127)this._bufferBuilder.append(t&255);else if(t>=0&&t<=255)this._bufferBuilder.append(204),this.pack_uint8(t);else if(t>=-128&&t<=127)this._bufferBuilder.append(208),this.pack_int8(t);else if(t>=0&&t<=65535)this._bufferBuilder.append(205),this.pack_uint16(t);else if(t>=-32768&&t<=32767)this._bufferBuilder.append(209),this.pack_int16(t);else if(t>=0&&t<=4294967295)this._bufferBuilder.append(206),this.pack_uint32(t);else if(t>=-2147483648&&t<=2147483647)this._bufferBuilder.append(210),this.pack_int32(t);else if(t>=-9223372036854776e3&&t<=9223372036854776e3)this._bufferBuilder.append(211),this.pack_int64(t);else if(t>=0&&t<=18446744073709552e3)this._bufferBuilder.append(207),this.pack_uint64(t);else throw new Error("Invalid integer")}pack_double(t){let e=0;t<0&&(e=1,t=-t);const n=Math.floor(Math.log(t)/Math.LN2),s=t/2**n-1,r=Math.floor(s*2**52),o=2**32,a=e<<31|n+1023<<20|r/o&1048575,c=r%o;this._bufferBuilder.append(203),this.pack_int32(a),this.pack_int32(c)}pack_object(t){const e=Object.keys(t),n=e.length;if(n<=15)this.pack_uint8(128+n);else if(n<=65535)this._bufferBuilder.append(222),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(223),this.pack_uint32(n);else throw new Error("Invalid length");const s=r=>{if(r<e.length){const o=e[r];if(t.hasOwnProperty(o)){this.pack(o);const a=this.pack(t[o]);if(a instanceof Promise)return a.then(()=>s(r+1))}return s(r+1)}};return s(0)}pack_uint8(t){this._bufferBuilder.append(t)}pack_uint16(t){this._bufferBuilder.append(t>>8),this._bufferBuilder.append(t&255)}pack_uint32(t){const e=t&4294967295;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255)}pack_uint64(t){const e=t/4294967296,n=t%2**32;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}pack_int8(t){this._bufferBuilder.append(t&255)}pack_int16(t){this._bufferBuilder.append((t&65280)>>8),this._bufferBuilder.append(t&255)}pack_int32(t){this._bufferBuilder.append(t>>>24&255),this._bufferBuilder.append((t&16711680)>>>16),this._bufferBuilder.append((t&65280)>>>8),this._bufferBuilder.append(t&255)}pack_int64(t){const e=Math.floor(t/4294967296),n=t%2**32;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}constructor(){this._bufferBuilder=new Bx,this._textEncoder=new TextEncoder}}let Mu=!0,Su=!0;function zs(i,t,e){const n=i.match(t);return n&&n.length>=e&&parseFloat(n[e],10)}function Ui(i,t,e){if(!i.RTCPeerConnection)return;if(!Object.getOwnPropertyDescriptor(EventTarget.prototype,"addEventListener").writable){Bc("Unable to polyfill events");return}const s=i.RTCPeerConnection.prototype,r=s.addEventListener;s.addEventListener=function(a,c){if(a!==t)return r.apply(this,arguments);const l=h=>{const u=e(h);u&&(c.handleEvent?c.handleEvent(u):c(u))};return this._eventMap=this._eventMap||{},this._eventMap[t]||(this._eventMap[t]=new Map),this._eventMap[t].set(c,l),r.apply(this,[a,l])};const o=s.removeEventListener;s.removeEventListener=function(a,c){if(a!==t||!this._eventMap||!this._eventMap[t])return o.apply(this,arguments);if(!this._eventMap[t].has(c))return o.apply(this,arguments);const l=this._eventMap[t].get(c);return this._eventMap[t].delete(c),this._eventMap[t].size===0&&delete this._eventMap[t],Object.keys(this._eventMap).length===0&&delete this._eventMap,o.apply(this,[a,l])},Object.defineProperty(s,"on"+t,{get(){return this["_on"+t]},set(a){this["_on"+t]&&(this.removeEventListener(t,this["_on"+t]),delete this["_on"+t]),a&&this.addEventListener(t,this["_on"+t]=a)},enumerable:!0,configurable:!0})}function Hx(i){return typeof i!="boolean"?new Error("Argument type: "+typeof i+". Please use a boolean."):(Mu=i,i?"adapter.js logging disabled":"adapter.js logging enabled")}function Vx(i){return typeof i!="boolean"?new Error("Argument type: "+typeof i+". Please use a boolean."):(Su=!i,"adapter.js deprecation warnings "+(i?"disabled":"enabled"))}function Bc(){if(typeof window=="object"){if(Mu)return;typeof console<"u"&&typeof console.log=="function"&&console.log.apply(console,arguments)}}function kc(i,t){Su&&console.warn(i+" is deprecated, please use "+t+" instead.")}function Wx(i){const t={browser:null,version:null};if(typeof i>"u"||!i.navigator||!i.navigator.userAgent)return t.browser="Not a browser.",t;const{navigator:e}=i;if(e.userAgentData&&e.userAgentData.brands){const n=e.userAgentData.brands.find(s=>s.brand==="Chromium");if(n){const s=parseInt(n.version,10);if(s>=90)return{browser:"chrome",version:s}}}if(e.mozGetUserMedia)t.browser="firefox",t.version=parseInt(zs(e.userAgent,/Firefox\/(\d+)\./,1));else if(e.webkitGetUserMedia||i.isSecureContext===!1&&i.webkitRTCPeerConnection)t.browser="chrome",t.version=parseInt(zs(e.userAgent,/Chrom(e|ium)\/(\d+)\./,2))||null;else if(i.RTCPeerConnection&&e.userAgent.match(/AppleWebKit\/(\d+)\./))t.browser="safari",t.version=parseInt(zs(e.userAgent,/AppleWebKit\/(\d+)\./,1)),t.supportsUnifiedPlan=i.RTCRtpTransceiver&&"currentDirection"in i.RTCRtpTransceiver.prototype,t._safariVersion=zs(e.userAgent,/Version\/(\d+(\.?\d+))/,1);else return t.browser="Not a supported browser.",t;return t}function fh(i){return Object.prototype.toString.call(i)==="[object Object]"}function bu(i){return fh(i)?Object.keys(i).reduce(function(t,e){const n=fh(i[e]),s=n?bu(i[e]):i[e],r=n&&!Object.keys(s).length;return s===void 0||r?t:Object.assign(t,{[e]:s})},{}):i}function tc(i,t,e){!t||e.has(t.id)||(e.set(t.id,t),Object.keys(t).forEach(n=>{n.endsWith("Id")?tc(i,i.get(t[n]),e):n.endsWith("Ids")&&t[n].forEach(s=>{tc(i,i.get(s),e)})}))}function ph(i,t,e){const n=e?"outbound-rtp":"inbound-rtp",s=new Map;if(t===null)return s;const r=[];return i.forEach(o=>{o.type==="track"&&o.trackIdentifier===t.id&&r.push(o)}),r.forEach(o=>{i.forEach(a=>{a.type===n&&a.trackId===o.id&&tc(i,a,s)})}),s}const mh=Bc;function Tu(i,t){if(t.version>=64)return;const e=i&&i.navigator;if(!e.mediaDevices)return;const n=function(a){if(typeof a!="object"||a.mandatory||a.optional)return a;const c={};return Object.keys(a).forEach(l=>{if(l==="require"||l==="advanced"||l==="mediaSource")return;const h=typeof a[l]=="object"?a[l]:{ideal:a[l]};h.exact!==void 0&&typeof h.exact=="number"&&(h.min=h.max=h.exact);const u=function(f,d){return f?f+d.charAt(0).toUpperCase()+d.slice(1):d==="deviceId"?"sourceId":d};if(h.ideal!==void 0){c.optional=c.optional||[];let f={};typeof h.ideal=="number"?(f[u("min",l)]=h.ideal,c.optional.push(f),f={},f[u("max",l)]=h.ideal,c.optional.push(f)):(f[u("",l)]=h.ideal,c.optional.push(f))}h.exact!==void 0&&typeof h.exact!="number"?(c.mandatory=c.mandatory||{},c.mandatory[u("",l)]=h.exact):["min","max"].forEach(f=>{h[f]!==void 0&&(c.mandatory=c.mandatory||{},c.mandatory[u(f,l)]=h[f])})}),a.advanced&&(c.optional=(c.optional||[]).concat(a.advanced)),c},s=function(a,c){if(t.version>=61)return c(a);if(a=JSON.parse(JSON.stringify(a)),a&&typeof a.audio=="object"){const l=function(h,u,f){u in h&&!(f in h)&&(h[f]=h[u],delete h[u])};a=JSON.parse(JSON.stringify(a)),l(a.audio,"autoGainControl","googAutoGainControl"),l(a.audio,"noiseSuppression","googNoiseSuppression"),a.audio=n(a.audio)}if(a&&typeof a.video=="object"){let l=a.video.facingMode;l=l&&(typeof l=="object"?l:{ideal:l});const h=t.version<66;if(l&&(l.exact==="user"||l.exact==="environment"||l.ideal==="user"||l.ideal==="environment")&&!(e.mediaDevices.getSupportedConstraints&&e.mediaDevices.getSupportedConstraints().facingMode&&!h)){delete a.video.facingMode;let u;if(l.exact==="environment"||l.ideal==="environment"?u=["back","rear"]:(l.exact==="user"||l.ideal==="user")&&(u=["front"]),u)return e.mediaDevices.enumerateDevices().then(f=>{f=f.filter(m=>m.kind==="videoinput");let d=f.find(m=>u.some(_=>m.label.toLowerCase().includes(_)));return!d&&f.length&&u.includes("back")&&(d=f[f.length-1]),d&&(a.video.deviceId=l.exact?{exact:d.deviceId}:{ideal:d.deviceId}),a.video=n(a.video),mh("chrome: "+JSON.stringify(a)),c(a)})}a.video=n(a.video)}return mh("chrome: "+JSON.stringify(a)),c(a)},r=function(a){return t.version>=64?a:{name:{PermissionDeniedError:"NotAllowedError",PermissionDismissedError:"NotAllowedError",InvalidStateError:"NotAllowedError",DevicesNotFoundError:"NotFoundError",ConstraintNotSatisfiedError:"OverconstrainedError",TrackStartError:"NotReadableError",MediaDeviceFailedDueToShutdown:"NotAllowedError",MediaDeviceKillSwitchOn:"NotAllowedError",TabCaptureError:"AbortError",ScreenCaptureError:"AbortError",DeviceCaptureError:"AbortError"}[a.name]||a.name,message:a.message,constraint:a.constraint||a.constraintName,toString(){return this.name+(this.message&&": ")+this.message}}},o=function(a,c,l){s(a,h=>{e.webkitGetUserMedia(h,c,u=>{l&&l(r(u))})})};if(e.getUserMedia=o.bind(e),e.mediaDevices.getUserMedia){const a=e.mediaDevices.getUserMedia.bind(e.mediaDevices);e.mediaDevices.getUserMedia=function(c){return s(c,l=>a(l).then(h=>{if(l.audio&&!h.getAudioTracks().length||l.video&&!h.getVideoTracks().length)throw h.getTracks().forEach(u=>{u.stop()}),new DOMException("","NotFoundError");return h},h=>Promise.reject(r(h))))}}}function Eu(i){i.MediaStream=i.MediaStream||i.webkitMediaStream}function wu(i,t){if(!(t.version>102))if(typeof i=="object"&&i.RTCPeerConnection&&!("ontrack"in i.RTCPeerConnection.prototype)){Object.defineProperty(i.RTCPeerConnection.prototype,"ontrack",{get(){return this._ontrack},set(n){this._ontrack&&this.removeEventListener("track",this._ontrack),this.addEventListener("track",this._ontrack=n)},enumerable:!0,configurable:!0});const e=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){return this._ontrackpoly||(this._ontrackpoly=s=>{s.stream.addEventListener("addtrack",r=>{let o;i.RTCPeerConnection.prototype.getReceivers?o=this.getReceivers().find(c=>c.track&&c.track.id===r.track.id):o={track:r.track};const a=new Event("track");a.track=r.track,a.receiver=o,a.transceiver={receiver:o},a.streams=[s.stream],this.dispatchEvent(a)}),s.stream.getTracks().forEach(r=>{let o;i.RTCPeerConnection.prototype.getReceivers?o=this.getReceivers().find(c=>c.track&&c.track.id===r.id):o={track:r};const a=new Event("track");a.track=r,a.receiver=o,a.transceiver={receiver:o},a.streams=[s.stream],this.dispatchEvent(a)})},this.addEventListener("addstream",this._ontrackpoly)),e.apply(this,arguments)}}else Ui(i,"track",e=>(e.transceiver||Object.defineProperty(e,"transceiver",{value:{receiver:e.receiver}}),e))}function Cu(i){if(typeof i=="object"&&i.RTCPeerConnection&&!("getSenders"in i.RTCPeerConnection.prototype)&&"createDTMFSender"in i.RTCPeerConnection.prototype){const t=function(s,r){return{track:r,get dtmf(){return this._dtmf===void 0&&(r.kind==="audio"?this._dtmf=s.createDTMFSender(r):this._dtmf=null),this._dtmf},_pc:s}};if(!i.RTCPeerConnection.prototype.getSenders){i.RTCPeerConnection.prototype.getSenders=function(){return this._senders=this._senders||[],this._senders.slice()};const s=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addTrack=function(a,c){let l=s.apply(this,arguments);return l||(l=t(this,a),this._senders.push(l)),l};const r=i.RTCPeerConnection.prototype.removeTrack;i.RTCPeerConnection.prototype.removeTrack=function(a){r.apply(this,arguments);const c=this._senders.indexOf(a);c!==-1&&this._senders.splice(c,1)}}const e=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(r){this._senders=this._senders||[],e.apply(this,[r]),r.getTracks().forEach(o=>{this._senders.push(t(this,o))})};const n=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(r){this._senders=this._senders||[],n.apply(this,[r]),r.getTracks().forEach(o=>{const a=this._senders.find(c=>c.track===o);a&&this._senders.splice(this._senders.indexOf(a),1)})}}else if(typeof i=="object"&&i.RTCPeerConnection&&"getSenders"in i.RTCPeerConnection.prototype&&"createDTMFSender"in i.RTCPeerConnection.prototype&&i.RTCRtpSender&&!("dtmf"in i.RTCRtpSender.prototype)){const t=i.RTCPeerConnection.prototype.getSenders;i.RTCPeerConnection.prototype.getSenders=function(){const n=t.apply(this,[]);return n.forEach(s=>s._pc=this),n},Object.defineProperty(i.RTCRtpSender.prototype,"dtmf",{get(){return this._dtmf===void 0&&(this.track.kind==="audio"?this._dtmf=this._pc.createDTMFSender(this.track):this._dtmf=null),this._dtmf}})}}function Au(i,t){if(t.version>=67||!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender&&i.RTCRtpReceiver))return;if(!("getStats"in i.RTCRtpSender.prototype)){const n=i.RTCPeerConnection.prototype.getSenders;n&&(i.RTCPeerConnection.prototype.getSenders=function(){const o=n.apply(this,[]);return o.forEach(a=>a._pc=this),o});const s=i.RTCPeerConnection.prototype.addTrack;s&&(i.RTCPeerConnection.prototype.addTrack=function(){const o=s.apply(this,arguments);return o._pc=this,o}),i.RTCRtpSender.prototype.getStats=function(){const o=this;return this._pc.getStats().then(a=>ph(a,o.track,!0))}}if(!("getStats"in i.RTCRtpReceiver.prototype)){const n=i.RTCPeerConnection.prototype.getReceivers;n&&(i.RTCPeerConnection.prototype.getReceivers=function(){const r=n.apply(this,[]);return r.forEach(o=>o._pc=this),r}),Ui(i,"track",s=>(s.receiver._pc=s.srcElement,s)),i.RTCRtpReceiver.prototype.getStats=function(){const r=this;return this._pc.getStats().then(o=>ph(o,r.track,!1))}}if(!("getStats"in i.RTCRtpSender.prototype&&"getStats"in i.RTCRtpReceiver.prototype))return;const e=i.RTCPeerConnection.prototype.getStats;i.RTCPeerConnection.prototype.getStats=function(){if(arguments.length>0&&arguments[0]instanceof i.MediaStreamTrack){const s=arguments[0];let r,o,a;return this.getSenders().forEach(c=>{c.track===s&&(r?a=!0:r=c)}),this.getReceivers().forEach(c=>(c.track===s&&(o?a=!0:o=c),c.track===s)),a||r&&o?Promise.reject(new DOMException("There are more than one sender or receiver for the track.","InvalidAccessError")):r?r.getStats():o?o.getStats():Promise.reject(new DOMException("There is no sender or receiver for the track.","InvalidAccessError"))}return e.apply(this,arguments)}}function Ru(i){i.RTCPeerConnection.prototype.getLocalStreams=function(){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},Object.keys(this._shimmedLocalStreams).map(o=>this._shimmedLocalStreams[o][0])};const t=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addTrack=function(o,a){if(!a)return t.apply(this,arguments);this._shimmedLocalStreams=this._shimmedLocalStreams||{};const c=t.apply(this,arguments);return this._shimmedLocalStreams[a.id]?this._shimmedLocalStreams[a.id].indexOf(c)===-1&&this._shimmedLocalStreams[a.id].push(c):this._shimmedLocalStreams[a.id]=[a,c],c};const e=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(o){this._shimmedLocalStreams=this._shimmedLocalStreams||{},o.getTracks().forEach(l=>{if(this.getSenders().find(u=>u.track===l))throw new DOMException("Track already exists.","InvalidAccessError")});const a=this.getSenders();e.apply(this,arguments);const c=this.getSenders().filter(l=>a.indexOf(l)===-1);this._shimmedLocalStreams[o.id]=[o].concat(c)};const n=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(o){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},delete this._shimmedLocalStreams[o.id],n.apply(this,arguments)};const s=i.RTCPeerConnection.prototype.removeTrack;i.RTCPeerConnection.prototype.removeTrack=function(o){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},o&&Object.keys(this._shimmedLocalStreams).forEach(a=>{const c=this._shimmedLocalStreams[a].indexOf(o);c!==-1&&this._shimmedLocalStreams[a].splice(c,1),this._shimmedLocalStreams[a].length===1&&delete this._shimmedLocalStreams[a]}),s.apply(this,arguments)}}function Pu(i,t){if(!i.RTCPeerConnection)return;if(i.RTCPeerConnection.prototype.addTrack&&t.version>=65)return Ru(i);const e=i.RTCPeerConnection.prototype.getLocalStreams;i.RTCPeerConnection.prototype.getLocalStreams=function(){const h=e.apply(this);return this._reverseStreams=this._reverseStreams||{},h.map(u=>this._reverseStreams[u.id])};const n=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(h){if(this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},h.getTracks().forEach(u=>{if(this.getSenders().find(d=>d.track===u))throw new DOMException("Track already exists.","InvalidAccessError")}),!this._reverseStreams[h.id]){const u=new i.MediaStream(h.getTracks());this._streams[h.id]=u,this._reverseStreams[u.id]=h,h=u}n.apply(this,[h])};const s=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(h){this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},s.apply(this,[this._streams[h.id]||h]),delete this._reverseStreams[this._streams[h.id]?this._streams[h.id].id:h.id],delete this._streams[h.id]},i.RTCPeerConnection.prototype.addTrack=function(h,u){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");const f=[].slice.call(arguments,1);if(f.length!==1||!f[0].getTracks().find(_=>_===h))throw new DOMException("The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.","NotSupportedError");if(this.getSenders().find(_=>_.track===h))throw new DOMException("Track already exists.","InvalidAccessError");this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{};const m=this._streams[u.id];if(m)m.addTrack(h),Promise.resolve().then(()=>{this.dispatchEvent(new Event("negotiationneeded"))});else{const _=new i.MediaStream([h]);this._streams[u.id]=_,this._reverseStreams[_.id]=u,this.addStream(_)}return this.getSenders().find(_=>_.track===h)};function r(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{const d=l._reverseStreams[f],m=l._streams[d.id];u=u.replace(new RegExp(m.id,"g"),d.id)}),new RTCSessionDescription({type:h.type,sdp:u})}function o(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{const d=l._reverseStreams[f],m=l._streams[d.id];u=u.replace(new RegExp(d.id,"g"),m.id)}),new RTCSessionDescription({type:h.type,sdp:u})}["createOffer","createAnswer"].forEach(function(l){const h=i.RTCPeerConnection.prototype[l],u={[l](){const f=arguments;return arguments.length&&typeof arguments[0]=="function"?h.apply(this,[m=>{const _=r(this,m);f[0].apply(null,[_])},m=>{f[1]&&f[1].apply(null,m)},arguments[2]]):h.apply(this,arguments).then(m=>r(this,m))}};i.RTCPeerConnection.prototype[l]=u[l]});const a=i.RTCPeerConnection.prototype.setLocalDescription;i.RTCPeerConnection.prototype.setLocalDescription=function(){return!arguments.length||!arguments[0].type?a.apply(this,arguments):(arguments[0]=o(this,arguments[0]),a.apply(this,arguments))};const c=Object.getOwnPropertyDescriptor(i.RTCPeerConnection.prototype,"localDescription");Object.defineProperty(i.RTCPeerConnection.prototype,"localDescription",{get(){const l=c.get.apply(this);return l.type===""?l:r(this,l)}}),i.RTCPeerConnection.prototype.removeTrack=function(h){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");if(!h._pc)throw new DOMException("Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.","TypeError");if(!(h._pc===this))throw new DOMException("Sender was not created by this connection.","InvalidAccessError");this._streams=this._streams||{};let f;Object.keys(this._streams).forEach(d=>{this._streams[d].getTracks().find(_=>h.track===_)&&(f=this._streams[d])}),f&&(f.getTracks().length===1?this.removeStream(this._reverseStreams[f.id]):f.removeTrack(h.track),this.dispatchEvent(new Event("negotiationneeded")))}}function ec(i,t){!i.RTCPeerConnection&&i.webkitRTCPeerConnection&&(i.RTCPeerConnection=i.webkitRTCPeerConnection),i.RTCPeerConnection&&t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(e){const n=i.RTCPeerConnection.prototype[e],s={[e](){return arguments[0]=new(e==="addIceCandidate"?i.RTCIceCandidate:i.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};i.RTCPeerConnection.prototype[e]=s[e]})}function Iu(i,t){t.version>102||Ui(i,"negotiationneeded",e=>{const n=e.target;if(!((t.version<72||n.getConfiguration&&n.getConfiguration().sdpSemantics==="plan-b")&&n.signalingState!=="stable"))return e})}const gh=Object.freeze(Object.defineProperty({__proto__:null,fixNegotiationNeeded:Iu,shimAddTrackRemoveTrack:Pu,shimAddTrackRemoveTrackWithNative:Ru,shimGetSendersWithDtmf:Cu,shimGetUserMedia:Tu,shimMediaStream:Eu,shimOnTrack:wu,shimPeerConnection:ec,shimSenderReceiverGetStats:Au},Symbol.toStringTag,{value:"Module"}));function Lu(i,t){const e=i&&i.navigator;if(!e.mediaDevices)return;const n=i&&i.MediaStreamTrack;if(e.getUserMedia=function(s,r,o){kc("navigator.getUserMedia","navigator.mediaDevices.getUserMedia"),e.mediaDevices.getUserMedia(s).then(r,o)},!(t.version>55&&"autoGainControl"in e.mediaDevices.getSupportedConstraints())){const s=function(o,a,c){a in o&&!(c in o)&&(o[c]=o[a],delete o[a])},r=e.mediaDevices.getUserMedia.bind(e.mediaDevices);if(e.mediaDevices.getUserMedia=function(o){return typeof o=="object"&&typeof o.audio=="object"&&(o=JSON.parse(JSON.stringify(o)),s(o.audio,"autoGainControl","mozAutoGainControl"),s(o.audio,"noiseSuppression","mozNoiseSuppression")),r(o)},n&&n.prototype.getSettings){const o=n.prototype.getSettings;n.prototype.getSettings=function(){const a=o.apply(this,arguments);return s(a,"mozAutoGainControl","autoGainControl"),s(a,"mozNoiseSuppression","noiseSuppression"),a}}if(n&&n.prototype.applyConstraints){const o=n.prototype.applyConstraints;n.prototype.applyConstraints=function(a){return this.kind==="audio"&&typeof a=="object"&&(a=JSON.parse(JSON.stringify(a)),s(a,"autoGainControl","mozAutoGainControl"),s(a,"noiseSuppression","mozNoiseSuppression")),o.apply(this,[a])}}}}function Xx(i,t){i.navigator.mediaDevices&&(i.navigator.mediaDevices&&"getDisplayMedia"in i.navigator.mediaDevices||(i.navigator.mediaDevices.getDisplayMedia=function(n){if(!(n&&n.video)){const s=new DOMException("getDisplayMedia without video constraints is undefined");return s.name="NotFoundError",s.code=8,Promise.reject(s)}return n.video===!0?n.video={mediaSource:t}:n.video.mediaSource=t,i.navigator.mediaDevices.getUserMedia(n)}))}function Du(i){typeof i=="object"&&i.RTCTrackEvent&&"receiver"in i.RTCTrackEvent.prototype&&!("transceiver"in i.RTCTrackEvent.prototype)&&Object.defineProperty(i.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function nc(i,t){typeof i!="object"||!(i.RTCPeerConnection||i.mozRTCPeerConnection)||(!i.RTCPeerConnection&&i.mozRTCPeerConnection&&(i.RTCPeerConnection=i.mozRTCPeerConnection),t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(e){const n=i.RTCPeerConnection.prototype[e],s={[e](){return arguments[0]=new(e==="addIceCandidate"?i.RTCIceCandidate:i.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};i.RTCPeerConnection.prototype[e]=s[e]}))}function Uu(i,t){if(typeof i!="object"||!(i.RTCPeerConnection||i.mozRTCPeerConnection)||t.version>=151)return;const e={inboundrtp:"inbound-rtp",outboundrtp:"outbound-rtp",candidatepair:"candidate-pair",localcandidate:"local-candidate",remotecandidate:"remote-candidate"},n=i.RTCPeerConnection.prototype.getStats;i.RTCPeerConnection.prototype.getStats=function(){const[r,o,a]=arguments;return this.signalingState==="closed"?Promise.resolve(new Map):n.apply(this,[r||null]).then(c=>{if(t.version<53&&!o)try{c.forEach(l=>{l.type=e[l.type]||l.type})}catch(l){if(l.name!=="TypeError")throw l;c.forEach((h,u)=>{c.set(u,Object.assign({},h,{type:e[h.type]||h.type}))})}return c}).then(o,a)}}function Ou(i){if(!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender)||i.RTCRtpSender&&"getStats"in i.RTCRtpSender.prototype)return;const t=i.RTCPeerConnection.prototype.getSenders;t&&(i.RTCPeerConnection.prototype.getSenders=function(){const s=t.apply(this,[]);return s.forEach(r=>r._pc=this),s});const e=i.RTCPeerConnection.prototype.addTrack;e&&(i.RTCPeerConnection.prototype.addTrack=function(){const s=e.apply(this,arguments);return s._pc=this,s}),i.RTCRtpSender.prototype.getStats=function(){return this.track?this._pc.getStats(this.track):Promise.resolve(new Map)}}function Nu(i){if(!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender)||i.RTCRtpSender&&"getStats"in i.RTCRtpReceiver.prototype)return;const t=i.RTCPeerConnection.prototype.getReceivers;t&&(i.RTCPeerConnection.prototype.getReceivers=function(){const n=t.apply(this,[]);return n.forEach(s=>s._pc=this),n}),Ui(i,"track",e=>(e.receiver._pc=e.srcElement,e)),i.RTCRtpReceiver.prototype.getStats=function(){return this._pc.getStats(this.track)}}function Fu(i){!i.RTCPeerConnection||"removeStream"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.removeStream=function(e){kc("removeStream","removeTrack"),this.getSenders().forEach(n=>{n.track&&e.getTracks().includes(n.track)&&this.removeTrack(n)})})}function Bu(i){i.DataChannel&&!i.RTCDataChannel&&(i.RTCDataChannel=i.DataChannel)}function ku(i,t){if(!(typeof i=="object"&&i.RTCPeerConnection)||t.version>=110)return;const e=i.RTCPeerConnection.prototype.addTransceiver;e&&(i.RTCPeerConnection.prototype.addTransceiver=function(){this.setParametersPromises=[];let s=arguments[1]&&arguments[1].sendEncodings;s===void 0&&(s=[]),s=[...s];const r=s.length>0;r&&s.forEach(a=>{if("rid"in a&&!/^[a-z0-9]{0,16}$/i.test(a.rid))throw new TypeError("Invalid RID value provided.");if("scaleResolutionDownBy"in a&&!(parseFloat(a.scaleResolutionDownBy)>=1))throw new RangeError("scale_resolution_down_by must be >= 1.0");if("maxFramerate"in a&&!(parseFloat(a.maxFramerate)>=0))throw new RangeError("max_framerate must be >= 0.0")});const o=e.apply(this,arguments);if(r){const{sender:a}=o,c=a.getParameters();(!("encodings"in c)||c.encodings.length===1&&Object.keys(c.encodings[0]).length===0)&&(c.encodings=s,a.sendEncodings=s,this.setParametersPromises.push(a.setParameters(c).then(()=>{delete a.sendEncodings}).catch(()=>{delete a.sendEncodings})))}return o})}function zu(i,t){if(!(typeof i=="object"&&i.RTCRtpSender)||t.version>=110)return;const e=i.RTCRtpSender.prototype.getParameters;e&&(i.RTCRtpSender.prototype.getParameters=function(){const s=e.apply(this,arguments);return"encodings"in s||(s.encodings=[].concat(this.sendEncodings||[{}])),s})}function Gu(i,t){if(!(typeof i=="object"&&i.RTCPeerConnection)||t.version>=110)return;const e=i.RTCPeerConnection.prototype.createOffer;i.RTCPeerConnection.prototype.createOffer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>e.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):e.apply(this,arguments)}}function Hu(i,t){if(!(typeof i=="object"&&i.RTCPeerConnection)||t.version>=110)return;const e=i.RTCPeerConnection.prototype.createAnswer;i.RTCPeerConnection.prototype.createAnswer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>e.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):e.apply(this,arguments)}}const _h=Object.freeze(Object.defineProperty({__proto__:null,shimAddTransceiver:ku,shimCreateAnswer:Hu,shimCreateOffer:Gu,shimGetDisplayMedia:Xx,shimGetParameters:zu,shimGetStats:Uu,shimGetUserMedia:Lu,shimOnTrack:Du,shimPeerConnection:nc,shimRTCDataChannel:Bu,shimReceiverGetStats:Nu,shimRemoveStream:Fu,shimSenderGetStats:Ou},Symbol.toStringTag,{value:"Module"}));function Vu(i){if(!(typeof i!="object"||!i.RTCPeerConnection)){if("getLocalStreams"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.getLocalStreams=function(){return this._localStreams||(this._localStreams=[]),this._localStreams}),!("addStream"in i.RTCPeerConnection.prototype)){const t=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addStream=function(n){this._localStreams||(this._localStreams=[]),this._localStreams.includes(n)||this._localStreams.push(n),n.getAudioTracks().forEach(s=>t.call(this,s,n)),n.getVideoTracks().forEach(s=>t.call(this,s,n))},i.RTCPeerConnection.prototype.addTrack=function(n,...s){return s&&s.forEach(r=>{this._localStreams?this._localStreams.includes(r)||this._localStreams.push(r):this._localStreams=[r]}),t.apply(this,arguments)}}"removeStream"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.removeStream=function(e){this._localStreams||(this._localStreams=[]);const n=this._localStreams.indexOf(e);if(n===-1)return;this._localStreams.splice(n,1);const s=e.getTracks();this.getSenders().forEach(r=>{s.includes(r.track)&&this.removeTrack(r)})})}}function Wu(i){if(!(typeof i!="object"||!i.RTCPeerConnection)&&("getRemoteStreams"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.getRemoteStreams=function(){return this._remoteStreams?this._remoteStreams:[]}),!("onaddstream"in i.RTCPeerConnection.prototype))){Object.defineProperty(i.RTCPeerConnection.prototype,"onaddstream",{get(){return this._onaddstream},set(e){this._onaddstream&&(this.removeEventListener("addstream",this._onaddstream),this.removeEventListener("track",this._onaddstreampoly)),this.addEventListener("addstream",this._onaddstream=e),this.addEventListener("track",this._onaddstreampoly=n=>{n.streams.forEach(s=>{if(this._remoteStreams||(this._remoteStreams=[]),this._remoteStreams.includes(s))return;this._remoteStreams.push(s);const r=new Event("addstream");r.stream=s,this.dispatchEvent(r)})})}});const t=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){const n=this;return this._onaddstreampoly||this.addEventListener("track",this._onaddstreampoly=function(s){s.streams.forEach(r=>{if(n._remoteStreams||(n._remoteStreams=[]),n._remoteStreams.indexOf(r)>=0)return;n._remoteStreams.push(r);const o=new Event("addstream");o.stream=r,n.dispatchEvent(o)})}),t.apply(n,arguments)}}}function Xu(i){if(typeof i!="object"||!i.RTCPeerConnection)return;const t=i.RTCPeerConnection.prototype,e=t.createOffer,n=t.createAnswer,s=t.setLocalDescription,r=t.setRemoteDescription,o=t.addIceCandidate;t.createOffer=function(l,h){const u=arguments.length>=2?arguments[2]:arguments[0],f=e.apply(this,[u]);return h?(f.then(l,h),Promise.resolve()):f},t.createAnswer=function(l,h){const u=arguments.length>=2?arguments[2]:arguments[0],f=n.apply(this,[u]);return h?(f.then(l,h),Promise.resolve()):f};let a=function(c,l,h){const u=s.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u};t.setLocalDescription=a,a=function(c,l,h){const u=r.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},t.setRemoteDescription=a,a=function(c,l,h){const u=o.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},t.addIceCandidate=a}function $u(i){const t=i&&i.navigator;if(t.mediaDevices&&t.mediaDevices.getUserMedia){const e=t.mediaDevices,n=e.getUserMedia.bind(e);t.mediaDevices.getUserMedia=s=>n(qu(s))}!t.getUserMedia&&t.mediaDevices&&t.mediaDevices.getUserMedia&&(t.getUserMedia=(function(n,s,r){t.mediaDevices.getUserMedia(n).then(s,r)}).bind(t))}function qu(i){return i&&i.video!==void 0?Object.assign({},i,{video:bu(i.video)}):i}function Yu(i){if(!i.RTCPeerConnection)return;const t=i.RTCPeerConnection;i.RTCPeerConnection=function(n,s){if(n&&n.iceServers){const r=[];for(let o=0;o<n.iceServers.length;o++){let a=n.iceServers[o];a.urls===void 0&&a.url?(kc("RTCIceServer.url","RTCIceServer.urls"),a=JSON.parse(JSON.stringify(a)),a.urls=a.url,delete a.url,r.push(a)):r.push(n.iceServers[o])}n.iceServers=r}return new t(n,s)},i.RTCPeerConnection.prototype=t.prototype,"generateCertificate"in t&&Object.defineProperty(i.RTCPeerConnection,"generateCertificate",{get(){return t.generateCertificate}})}function ju(i){typeof i=="object"&&i.RTCTrackEvent&&"receiver"in i.RTCTrackEvent.prototype&&!("transceiver"in i.RTCTrackEvent.prototype)&&Object.defineProperty(i.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function Ku(i){const t=i.RTCPeerConnection.prototype.createOffer;i.RTCPeerConnection.prototype.createOffer=function(n){if(n){typeof n.offerToReceiveAudio<"u"&&(n.offerToReceiveAudio=!!n.offerToReceiveAudio);const s=this.getTransceivers().find(o=>o.receiver.track.kind==="audio");n.offerToReceiveAudio===!1&&s?s.direction==="sendrecv"?s.setDirection?s.setDirection("sendonly"):s.direction="sendonly":s.direction==="recvonly"&&(s.setDirection?s.setDirection("inactive"):s.direction="inactive"):n.offerToReceiveAudio===!0&&!s&&this.addTransceiver("audio",{direction:"recvonly"}),typeof n.offerToReceiveVideo<"u"&&(n.offerToReceiveVideo=!!n.offerToReceiveVideo);const r=this.getTransceivers().find(o=>o.receiver.track.kind==="video");n.offerToReceiveVideo===!1&&r?r.direction==="sendrecv"?r.setDirection?r.setDirection("sendonly"):r.direction="sendonly":r.direction==="recvonly"&&(r.setDirection?r.setDirection("inactive"):r.direction="inactive"):n.offerToReceiveVideo===!0&&!r&&this.addTransceiver("video",{direction:"recvonly"})}return t.apply(this,arguments)}}function Ju(i){typeof i!="object"||i.AudioContext||(i.AudioContext=i.webkitAudioContext)}const xh=Object.freeze(Object.defineProperty({__proto__:null,shimAudioContext:Ju,shimCallbacksAPI:Xu,shimConstraints:qu,shimCreateOfferLegacy:Ku,shimGetUserMedia:$u,shimLocalStreamsAPI:Vu,shimRTCIceServerUrls:Yu,shimRemoteStreamsAPI:Wu,shimTrackEventTransceiver:ju},Symbol.toStringTag,{value:"Module"}));function $x(i){return i&&i.__esModule&&Object.prototype.hasOwnProperty.call(i,"default")?i.default:i}var Ko={exports:{}},vh;function qx(){return vh||(vh=1,(function(i){const t={};t.generateIdentifier=function(){return Math.random().toString(36).substring(2,12)},t.localCName=t.generateIdentifier(),t.splitLines=function(e){return e.trim().split(`
`).map(n=>n.trim())},t.splitSections=function(e){return e.split(`
m=`).map((s,r)=>(r>0?"m="+s:s).trim()+`\r
`)},t.getDescription=function(e){const n=t.splitSections(e);return n&&n[0]},t.getMediaSections=function(e){const n=t.splitSections(e);return n.shift(),n},t.matchPrefix=function(e,n){return t.splitLines(e).filter(s=>s.indexOf(n)===0)},t.parseCandidate=function(e){let n;e.indexOf("a=candidate:")===0?n=e.substring(12).split(" "):n=e.substring(10).split(" ");const s={foundation:n[0],component:{1:"rtp",2:"rtcp"}[n[1]]||n[1],protocol:n[2].toLowerCase(),priority:parseInt(n[3],10),ip:n[4],address:n[4],port:parseInt(n[5],10),type:n[7]};for(let r=8;r<n.length;r+=2)switch(n[r]){case"raddr":s.relatedAddress=n[r+1];break;case"rport":s.relatedPort=parseInt(n[r+1],10);break;case"tcptype":s.tcpType=n[r+1];break;case"ufrag":s.ufrag=n[r+1],s.usernameFragment=n[r+1];break;default:s[n[r]]===void 0&&(s[n[r]]=n[r+1]);break}return s},t.writeCandidate=function(e){const n=[];n.push(e.foundation);const s=e.component;s==="rtp"?n.push(1):s==="rtcp"?n.push(2):n.push(s),n.push(e.protocol.toUpperCase()),n.push(e.priority),n.push(e.address||e.ip),n.push(e.port);const r=e.type;return n.push("typ"),n.push(r),r!=="host"&&e.relatedAddress&&e.relatedPort!==void 0&&(n.push("raddr"),n.push(e.relatedAddress),n.push("rport"),n.push(e.relatedPort)),e.tcpType&&e.protocol.toLowerCase()==="tcp"&&(n.push("tcptype"),n.push(e.tcpType)),(e.usernameFragment||e.ufrag)&&(n.push("ufrag"),n.push(e.usernameFragment||e.ufrag)),"candidate:"+n.join(" ")},t.parseIceOptions=function(e){return e.substring(14).split(" ")},t.parseRtpMap=function(e){let n=e.substring(9).split(" ");const s={payloadType:parseInt(n.shift(),10)};return n=n[0].split("/"),s.name=n[0],s.clockRate=parseInt(n[1],10),s.channels=n.length===3?parseInt(n[2],10):1,s.numChannels=s.channels,s},t.writeRtpMap=function(e){let n=e.payloadType;e.preferredPayloadType!==void 0&&(n=e.preferredPayloadType);const s=e.channels||e.numChannels||1;return"a=rtpmap:"+n+" "+e.name+"/"+e.clockRate+(s!==1?"/"+s:"")+`\r
`},t.parseExtmap=function(e){const n=e.substring(9).split(" ");return{id:parseInt(n[0],10),direction:n[0].indexOf("/")>0?n[0].split("/")[1]:"sendrecv",uri:n[1],attributes:n.slice(2).join(" ")}},t.writeExtmap=function(e){return"a=extmap:"+(e.id||e.preferredId)+(e.direction&&e.direction!=="sendrecv"?"/"+e.direction:"")+" "+e.uri+(e.attributes?" "+e.attributes:"")+`\r
`},t.parseFmtp=function(e){const n={},s=e.substring(e.indexOf(" ")+1).split(";");for(let r=0;r<s.length;r++){const[o,...a]=s[r].trim().split("=");n[o.trim()]=a.length?a.join("="):void 0}return n},t.writeFmtp=function(e){let n="",s=e.payloadType;if(e.preferredPayloadType!==void 0&&(s=e.preferredPayloadType),e.parameters&&Object.keys(e.parameters).length){const r=[];Object.keys(e.parameters).forEach(o=>{e.parameters[o]!==void 0?r.push(o+"="+e.parameters[o]):r.push(o)}),n+="a=fmtp:"+s+" "+r.join(";")+`\r
`}return n},t.parseRtcpFb=function(e){const n=e.substring(e.indexOf(" ")+1).split(" ");return{type:n.shift(),parameter:n.join(" ")}},t.writeRtcpFb=function(e){let n="",s=e.payloadType;return e.preferredPayloadType!==void 0&&(s=e.preferredPayloadType),e.rtcpFeedback&&e.rtcpFeedback.length&&e.rtcpFeedback.forEach(r=>{n+="a=rtcp-fb:"+s+" "+r.type+(r.parameter&&r.parameter.length?" "+r.parameter:"")+`\r
`}),n},t.parseSsrcMedia=function(e){const n=e.indexOf(" "),s={ssrc:parseInt(e.substring(7,n),10)},r=e.indexOf(":",n);return r>-1?(s.attribute=e.substring(n+1,r),s.value=e.substring(r+1)):s.attribute=e.substring(n+1),s},t.parseSsrcGroup=function(e){const n=e.substring(13).split(" ");return{semantics:n.shift(),ssrcs:n.map(s=>parseInt(s,10))}},t.getMid=function(e){const n=t.matchPrefix(e,"a=mid:")[0];if(n)return n.substring(6)},t.parseFingerprint=function(e){const n=e.substring(14).split(" ");return{algorithm:n[0].toLowerCase(),value:n[1].toUpperCase()}},t.getDtlsParameters=function(e,n){return{role:"auto",fingerprints:t.matchPrefix(e+n,"a=fingerprint:").map(t.parseFingerprint)}},t.writeDtlsParameters=function(e,n){let s="a=setup:"+n+`\r
`;return e.fingerprints.forEach(r=>{s+="a=fingerprint:"+r.algorithm+" "+r.value+`\r
`}),s},t.parseCryptoLine=function(e){const n=e.substring(9).split(" ");return{tag:parseInt(n[0],10),cryptoSuite:n[1],keyParams:n[2],sessionParams:n.slice(3)}},t.writeCryptoLine=function(e){return"a=crypto:"+e.tag+" "+e.cryptoSuite+" "+(typeof e.keyParams=="object"?t.writeCryptoKeyParams(e.keyParams):e.keyParams)+(e.sessionParams?" "+e.sessionParams.join(" "):"")+`\r
`},t.parseCryptoKeyParams=function(e){if(e.indexOf("inline:")!==0)return null;const n=e.substring(7).split("|");return{keyMethod:"inline",keySalt:n[0],lifeTime:n[1],mkiValue:n[2]?n[2].split(":")[0]:void 0,mkiLength:n[2]?n[2].split(":")[1]:void 0}},t.writeCryptoKeyParams=function(e){return e.keyMethod+":"+e.keySalt+(e.lifeTime?"|"+e.lifeTime:"")+(e.mkiValue&&e.mkiLength?"|"+e.mkiValue+":"+e.mkiLength:"")},t.getCryptoParameters=function(e,n){return t.matchPrefix(e+n,"a=crypto:").map(t.parseCryptoLine)},t.getIceParameters=function(e,n){const s=t.matchPrefix(e+n,"a=ice-ufrag:")[0],r=t.matchPrefix(e+n,"a=ice-pwd:")[0];return s&&r?{usernameFragment:s.substring(12),password:r.substring(10)}:null},t.writeIceParameters=function(e){let n="a=ice-ufrag:"+e.usernameFragment+`\r
a=ice-pwd:`+e.password+`\r
`;return e.iceLite&&(n+=`a=ice-lite\r
`),n},t.parseRtpParameters=function(e){const n={codecs:[],headerExtensions:[],fecMechanisms:[],rtcp:[]},r=t.splitLines(e)[0].split(" ");n.profile=r[2];for(let a=3;a<r.length;a++){const c=r[a],l=t.matchPrefix(e,"a=rtpmap:"+c+" ")[0];if(l){const h=t.parseRtpMap(l),u=t.matchPrefix(e,"a=fmtp:"+c+" ");switch(h.parameters=u.length?t.parseFmtp(u[0]):{},h.rtcpFeedback=t.matchPrefix(e,"a=rtcp-fb:"+c+" ").map(t.parseRtcpFb),n.codecs.push(h),h.name.toUpperCase()){case"RED":case"ULPFEC":n.fecMechanisms.push(h.name.toUpperCase());break}}}t.matchPrefix(e,"a=extmap:").forEach(a=>{n.headerExtensions.push(t.parseExtmap(a))});const o=t.matchPrefix(e,"a=rtcp-fb:* ").map(t.parseRtcpFb);return n.codecs.forEach(a=>{o.forEach(c=>{a.rtcpFeedback.find(h=>h.type===c.type&&h.parameter===c.parameter)||a.rtcpFeedback.push(c)})}),n},t.writeRtpDescription=function(e,n){let s="";s+="m="+e+" ",s+=n.codecs.length>0?"9":"0",s+=" "+(n.profile||"UDP/TLS/RTP/SAVPF")+" ",s+=n.codecs.map(o=>o.preferredPayloadType!==void 0?o.preferredPayloadType:o.payloadType).join(" ")+`\r
`,s+=`c=IN IP4 0.0.0.0\r
`,s+=`a=rtcp:9 IN IP4 0.0.0.0\r
`,n.codecs.forEach(o=>{s+=t.writeRtpMap(o),s+=t.writeFmtp(o),s+=t.writeRtcpFb(o)});let r=0;return n.codecs.forEach(o=>{o.maxptime>r&&(r=o.maxptime)}),r>0&&(s+="a=maxptime:"+r+`\r
`),n.headerExtensions&&n.headerExtensions.forEach(o=>{s+=t.writeExtmap(o)}),s},t.parseRtpEncodingParameters=function(e){const n=[],s=t.parseRtpParameters(e),r=s.fecMechanisms.indexOf("RED")!==-1,o=s.fecMechanisms.indexOf("ULPFEC")!==-1,a=t.matchPrefix(e,"a=ssrc:").map(f=>t.parseSsrcMedia(f)).filter(f=>f.attribute==="cname"),c=a.length>0&&a[0].ssrc;let l;const h=t.matchPrefix(e,"a=ssrc-group:FID").map(f=>f.substring(17).split(" ").map(m=>parseInt(m,10)));h.length>0&&h[0].length>1&&h[0][0]===c&&(l=h[0][1]),s.codecs.forEach(f=>{if(f.name.toUpperCase()==="RTX"&&f.parameters.apt){let d={ssrc:c,codecPayloadType:parseInt(f.parameters.apt,10)};c&&l&&(d.rtx={ssrc:l}),n.push(d),r&&(d=JSON.parse(JSON.stringify(d)),d.fec={ssrc:c,mechanism:o?"red+ulpfec":"red"},n.push(d))}}),n.length===0&&c&&n.push({ssrc:c});let u=t.matchPrefix(e,"b=");return u.length&&(u[0].indexOf("b=TIAS:")===0?u=parseInt(u[0].substring(7),10):u[0].indexOf("b=AS:")===0?u=parseInt(u[0].substring(5),10)*1e3*.95-2e3*8:u=void 0,n.forEach(f=>{f.maxBitrate=u})),n},t.parseRtcpParameters=function(e){const n={},s=t.matchPrefix(e,"a=ssrc:").map(a=>t.parseSsrcMedia(a)).filter(a=>a.attribute==="cname")[0];s&&(n.cname=s.value,n.ssrc=s.ssrc);const r=t.matchPrefix(e,"a=rtcp-rsize");n.reducedSize=r.length>0,n.compound=r.length===0;const o=t.matchPrefix(e,"a=rtcp-mux");return n.mux=o.length>0,n},t.writeRtcpParameters=function(e){let n="";return e.reducedSize&&(n+=`a=rtcp-rsize\r
`),e.mux&&(n+=`a=rtcp-mux\r
`),e.ssrc!==void 0&&e.cname&&(n+="a=ssrc:"+e.ssrc+" cname:"+e.cname+`\r
`),n},t.parseMsid=function(e){let n;const s=t.matchPrefix(e,"a=msid:");if(s.length===1)return n=s[0].substring(7).split(" "),{stream:n[0],track:n[1]};const r=t.matchPrefix(e,"a=ssrc:").map(o=>t.parseSsrcMedia(o)).filter(o=>o.attribute==="msid");if(r.length>0)return n=r[0].value.split(" "),{stream:n[0],track:n[1]}},t.parseSctpDescription=function(e){const n=t.parseMLine(e),s=t.matchPrefix(e,"a=max-message-size:");let r;s.length>0&&(r=parseInt(s[0].substring(19),10)),isNaN(r)&&(r=65536);const o=t.matchPrefix(e,"a=sctp-port:");if(o.length>0)return{port:parseInt(o[0].substring(12),10),protocol:n.fmt,maxMessageSize:r};const a=t.matchPrefix(e,"a=sctpmap:");if(a.length>0){const c=a[0].substring(10).split(" ");return{port:parseInt(c[0],10),protocol:c[1],maxMessageSize:r}}},t.writeSctpDescription=function(e,n){let s=[];return e.protocol!=="DTLS/SCTP"?s=["m="+e.kind+" 9 "+e.protocol+" "+n.protocol+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctp-port:"+n.port+`\r
`]:s=["m="+e.kind+" 9 "+e.protocol+" "+n.port+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctpmap:"+n.port+" "+n.protocol+` 65535\r
`],n.maxMessageSize!==void 0&&s.push("a=max-message-size:"+n.maxMessageSize+`\r
`),s.join("")},t.generateSessionId=function(){return Math.random().toString().substr(2,22)},t.writeSessionBoilerplate=function(e,n,s){let r;const o=n!==void 0?n:2;return e?r=e:r=t.generateSessionId(),`v=0\r
o=`+(s||"thisisadapterortc")+" "+r+" "+o+` IN IP4 127.0.0.1\r
s=-\r
t=0 0\r
`},t.getDirection=function(e,n){const s=t.splitLines(e);for(let r=0;r<s.length;r++)switch(s[r]){case"a=sendrecv":case"a=sendonly":case"a=recvonly":case"a=inactive":return s[r].substring(2)}return n?t.getDirection(n):"sendrecv"},t.getKind=function(e){return t.splitLines(e)[0].split(" ")[0].substring(2)},t.isRejected=function(e){return e.split(" ",2)[1]==="0"},t.parseMLine=function(e){const s=t.splitLines(e)[0].substring(2).split(" ");return{kind:s[0],port:parseInt(s[1],10),protocol:s[2],fmt:s.slice(3).join(" ")}},t.parseOLine=function(e){const s=t.matchPrefix(e,"o=")[0].substring(2).split(" ");return{username:s[0],sessionId:s[1],sessionVersion:parseInt(s[2],10),netType:s[3],addressType:s[4],address:s[5]}},t.isValidSDP=function(e){if(typeof e!="string"||e.length===0)return!1;const n=t.splitLines(e);for(let s=0;s<n.length;s++)if(n[s].length<2||n[s].charAt(1)!=="=")return!1;return!0},i.exports=t})(Ko)),Ko.exports}var Zu=qx();const cs=$x(Zu),Yx=wd({__proto__:null,default:cs},[Zu]);function Vr(i){if(!i.RTCIceCandidate||i.RTCIceCandidate&&"foundation"in i.RTCIceCandidate.prototype)return;const t=i.RTCIceCandidate;i.RTCIceCandidate=function(n){if(typeof n=="object"&&n.candidate&&n.candidate.indexOf("a=")===0&&(n=JSON.parse(JSON.stringify(n)),n.candidate=n.candidate.substring(2)),n.candidate&&n.candidate.length){const s=new t(n),r=cs.parseCandidate(n.candidate);for(const o in r)o in s||Object.defineProperty(s,o,{value:r[o]});return s.toJSON=function(){return{candidate:s.candidate,sdpMid:s.sdpMid,sdpMLineIndex:s.sdpMLineIndex,usernameFragment:s.usernameFragment}},s}return new t(n)},i.RTCIceCandidate.prototype=t.prototype,Ui(i,"icecandidate",e=>(e.candidate&&Object.defineProperty(e,"candidate",{value:new i.RTCIceCandidate(e.candidate),writable:"false"}),e))}function ic(i){!i.RTCIceCandidate||i.RTCIceCandidate&&"relayProtocol"in i.RTCIceCandidate.prototype||Ui(i,"icecandidate",t=>{if(t.candidate){const e=cs.parseCandidate(t.candidate.candidate);e.type==="relay"&&(t.candidate.relayProtocol={0:"tls",1:"tcp",2:"udp"}[e.priority>>24])}return t})}function Wr(i,t){if(!i.RTCPeerConnection||t.browser==="chrome"&&t.version>102||t.browser==="firefox"&&t.version>=113)return;"sctp"in i.RTCPeerConnection.prototype||Object.defineProperty(i.RTCPeerConnection.prototype,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp}});const e=function(a){if(!a||!a.sdp)return!1;const c=cs.splitSections(a.sdp);return c.shift(),c.some(l=>{const h=cs.parseMLine(l);return h&&h.kind==="application"&&h.protocol.indexOf("SCTP")!==-1})},n=function(a){const c=a.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/);if(c===null||c.length<2)return-1;const l=parseInt(c[1],10);return l!==l?-1:l},s=function(a){let c=65536;return t.browser==="firefox"&&(t.version<57?a===-1?c=16384:c=2147483637:t.version<60?c=t.version===57?65535:65536:c=2147483637),c},r=function(a,c){let l=65536;t.browser==="firefox"&&t.version===57&&(l=65535);const h=cs.matchPrefix(a.sdp,"a=max-message-size:");return h.length>0?l=parseInt(h[0].substring(19),10):t.browser==="firefox"&&c!==-1&&(l=2147483637),l},o=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){if(this._sctp=null,t.browser==="chrome"&&t.version>=76){const{sdpSemantics:c}=this.getConfiguration();c==="plan-b"&&Object.defineProperty(this,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp},enumerable:!0,configurable:!0})}if(e(arguments[0])){const c=n(arguments[0]),l=s(c),h=r(arguments[0],c);let u;l===0&&h===0?u=Number.POSITIVE_INFINITY:l===0||h===0?u=Math.max(l,h):u=Math.min(l,h);const f={};Object.defineProperty(f,"maxMessageSize",{get(){return u}}),this._sctp=f}return o.apply(this,arguments)}}function Xr(i,t){if(!(i.RTCPeerConnection&&"createDataChannel"in i.RTCPeerConnection.prototype)||t.browser==="chrome"&&t.version>=149||t.browser==="firefox"&&t.version>60)return;function e(s,r){const o=s.send;s.send=function(){const c=arguments[0],l=c.length||c.size||c.byteLength;if(s.readyState==="open"&&r.sctp&&l>r.sctp.maxMessageSize)throw new TypeError("Message too large (can send a maximum of "+r.sctp.maxMessageSize+" bytes)");return o.apply(s,arguments)}}const n=i.RTCPeerConnection.prototype.createDataChannel;i.RTCPeerConnection.prototype.createDataChannel=function(){const r=n.apply(this,arguments);return e(r,this),r},Ui(i,"datachannel",s=>(e(s.channel,s.target),s))}function sc(i){if(!i.RTCPeerConnection||"connectionState"in i.RTCPeerConnection.prototype)return;const t=i.RTCPeerConnection.prototype;Object.defineProperty(t,"connectionState",{get(){return{completed:"connected",checking:"connecting"}[this.iceConnectionState]||this.iceConnectionState},enumerable:!0,configurable:!0}),Object.defineProperty(t,"onconnectionstatechange",{get(){return this._onconnectionstatechange||null},set(e){this._onconnectionstatechange&&(this.removeEventListener("connectionstatechange",this._onconnectionstatechange),delete this._onconnectionstatechange),e&&this.addEventListener("connectionstatechange",this._onconnectionstatechange=e)},enumerable:!0,configurable:!0}),["setLocalDescription","setRemoteDescription"].forEach(e=>{const n=t[e];t[e]=function(){return this._connectionstatechangepoly||(this._connectionstatechangepoly=s=>{const r=s.target;if(r._lastConnectionState!==r.connectionState){r._lastConnectionState=r.connectionState;const o=new Event("connectionstatechange",s);r.dispatchEvent(o)}return s},this.addEventListener("iceconnectionstatechange",this._connectionstatechangepoly)),n.apply(this,arguments)}})}function rc(i,t){if(!i.RTCPeerConnection||t.browser==="chrome"&&t.version>=71||t.browser==="safari"&&t._safariVersion>=13.1)return;const e=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(s){if(s&&s.sdp&&s.sdp.indexOf(`
a=extmap-allow-mixed`)!==-1){const r=s.sdp.split(`
`).filter(o=>o.trim()!=="a=extmap-allow-mixed").join(`
`);i.RTCSessionDescription&&s instanceof i.RTCSessionDescription?arguments[0]=new i.RTCSessionDescription({type:s.type,sdp:r}):s.sdp=r}return e.apply(this,arguments)}}function $r(i,t){if(!(i.RTCPeerConnection&&i.RTCPeerConnection.prototype))return;const e=i.RTCPeerConnection.prototype.addIceCandidate;!e||e.length===0||(i.RTCPeerConnection.prototype.addIceCandidate=function(){return arguments[0]?(t.browser==="chrome"&&t.version<78||t.browser==="firefox"&&t.version<68||t.browser==="safari")&&arguments[0]&&arguments[0].candidate===""?Promise.resolve():e.apply(this,arguments):(arguments[1]&&arguments[1].apply(null),Promise.resolve())})}function qr(i,t){if(!(i.RTCPeerConnection&&i.RTCPeerConnection.prototype))return;const e=i.RTCPeerConnection.prototype.setLocalDescription;!e||e.length===0||(i.RTCPeerConnection.prototype.setLocalDescription=function(){let s=arguments[0]||{};if(typeof s!="object"||s.type&&s.sdp)return e.apply(this,arguments);if(s={type:s.type,sdp:s.sdp},!s.type)switch(this.signalingState){case"stable":case"have-local-offer":case"have-remote-pranswer":s.type="offer";break;default:s.type="answer";break}return s.sdp||s.type!=="offer"&&s.type!=="answer"?e.apply(this,[s]):(s.type==="offer"?this.createOffer:this.createAnswer).apply(this).then(o=>e.apply(this,[o]))})}const jx=Object.freeze(Object.defineProperty({__proto__:null,removeExtmapAllowMixed:rc,shimAddIceCandidateNullOrEmpty:$r,shimConnectionState:sc,shimMaxMessageSize:Wr,shimParameterlessSetLocalDescription:qr,shimRTCIceCandidate:Vr,shimRTCIceCandidateRelayProtocol:ic,shimSendThrowTypeError:Xr},Symbol.toStringTag,{value:"Module"}));function Kx({window:i}={},t={shimChrome:!0,shimFirefox:!0,shimSafari:!0}){const e=Bc,n=Wx(i),s={browserDetails:n,commonShim:jx,extractVersion:zs,disableLog:Hx,disableWarnings:Vx,sdp:Yx};switch(n.browser){case"chrome":if(!gh||!ec||!t.shimChrome)return e("Chrome shim is not included in this adapter release."),s;if(n.version===null)return e("Chrome shim can not determine version, not shimming."),s;e("adapter.js shimming chrome."),s.browserShim=gh,$r(i,n),qr(i),Tu(i,n),Eu(i),ec(i,n),wu(i,n),Pu(i,n),Cu(i),Au(i,n),Iu(i,n),Vr(i),ic(i),sc(i),Wr(i,n),Xr(i,n),rc(i,n);break;case"firefox":if(!_h||!nc||!t.shimFirefox)return e("Firefox shim is not included in this adapter release."),s;e("adapter.js shimming firefox."),s.browserShim=_h,$r(i,n),qr(i),Lu(i,n),nc(i,n),Uu(i,n),Du(i),Fu(i),Ou(i),Nu(i),Bu(i),ku(i,n),zu(i,n),Gu(i,n),Hu(i,n),Vr(i),sc(i),Wr(i,n),Xr(i,n);break;case"safari":if(!xh||!t.shimSafari)return e("Safari shim is not included in this adapter release."),s;e("adapter.js shimming safari."),s.browserShim=xh,$r(i,n),qr(i),Yu(i),Ku(i),Xu(i),Vu(i),Wu(i),ju(i),$u(i),Ju(i),Vr(i),ic(i),Wr(i,n),Xr(i,n),rc(i,n);break;default:e("Unsupported browser!");break}return s}const yh=Kx({window:typeof window>"u"?void 0:window});function Oi(i,t,e,n){Object.defineProperty(i,t,{get:e,set:n,enumerable:!0,configurable:!0})}class Qu{constructor(){this.chunkedMTU=16300,this._dataCount=1,this.chunk=t=>{const e=[],n=t.byteLength,s=Math.ceil(n/this.chunkedMTU);let r=0,o=0;for(;o<n;){const a=Math.min(n,o+this.chunkedMTU),c=t.slice(o,a),l={__peerData:this._dataCount,n:r,data:c,total:s};e.push(l),o=a,r++}return this._dataCount++,e}}}function Jx(i){let t=0;for(const s of i)t+=s.byteLength;const e=new Uint8Array(t);let n=0;for(const s of i)e.set(s,n),n+=s.byteLength;return e}const Jo=yh.default||yh,Os=new class{isWebRTCSupported(){return typeof RTCPeerConnection<"u"}isBrowserSupported(){const i=this.getBrowser(),t=this.getVersion();return this.supportedBrowsers.includes(i)?i==="chrome"?t>=this.minChromeVersion:i==="firefox"?t>=this.minFirefoxVersion:i==="safari"?!this.isIOS&&t>=this.minSafariVersion:!1:!1}getBrowser(){return Jo.browserDetails.browser}getVersion(){return Jo.browserDetails.version||0}isUnifiedPlanSupported(){const i=this.getBrowser(),t=Jo.browserDetails.version||0;if(i==="chrome"&&t<this.minChromeVersion)return!1;if(i==="firefox"&&t>=this.minFirefoxVersion)return!0;if(!window.RTCRtpTransceiver||!("currentDirection"in RTCRtpTransceiver.prototype))return!1;let e,n=!1;try{e=new RTCPeerConnection,e.addTransceiver("audio"),n=!0}catch{}finally{e&&e.close()}return n}toString(){return`Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`}constructor(){this.isIOS=typeof navigator<"u"?["iPad","iPhone","iPod"].includes(navigator.platform):!1,this.supportedBrowsers=["firefox","chrome","safari"],this.minFirefoxVersion=59,this.minChromeVersion=72,this.minSafariVersion=605}},Zx=i=>!i||/^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(i),td=()=>Math.random().toString(36).slice(2),Mh={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],sdpSemantics:"unified-plan"};class Qx extends Qu{noop(){}blobToArrayBuffer(t,e){const n=new FileReader;return n.onload=function(s){s.target&&e(s.target.result)},n.readAsArrayBuffer(t),n}binaryStringToArrayBuffer(t){const e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n)&255;return e.buffer}isSecure(){return location.protocol==="https:"}constructor(...t){super(...t),this.CLOUD_HOST="0.peerjs.com",this.CLOUD_PORT=443,this.chunkedBrowsers={Chrome:1,chrome:1},this.defaultConfig=Mh,this.browser=Os.getBrowser(),this.browserVersion=Os.getVersion(),this.pack=yu,this.unpack=vu,this.supports=(function(){const e={browser:Os.isBrowserSupported(),webRTC:Os.isWebRTCSupported(),audioVideo:!1,data:!1,binaryBlob:!1,reliable:!1};if(!e.webRTC)return e;let n;try{n=new RTCPeerConnection(Mh),e.audioVideo=!0;let s;try{s=n.createDataChannel("_PEERJSTEST",{ordered:!0}),e.data=!0,e.reliable=!!s.ordered;try{s.binaryType="blob",e.binaryBlob=!Os.isIOS}catch{}}catch{}finally{s&&s.close()}}catch{}finally{n&&n.close()}return e})(),this.validateId=Zx,this.randomToken=td}}const en=new Qx,tv="PeerJS: ";class ev{get logLevel(){return this._logLevel}set logLevel(t){this._logLevel=t}log(...t){this._logLevel>=3&&this._print(3,...t)}warn(...t){this._logLevel>=2&&this._print(2,...t)}error(...t){this._logLevel>=1&&this._print(1,...t)}setLogFunction(t){this._print=t}_print(t,...e){const n=[tv,...e];for(const s in n)n[s]instanceof Error&&(n[s]="("+n[s].name+") "+n[s].message);t>=3?console.log(...n):t>=2?console.warn("WARNING",...n):t>=1&&console.error("ERROR",...n)}constructor(){this._logLevel=0}}var St=new ev,zc={},nv=Object.prototype.hasOwnProperty,Qe="~";function Ks(){}Object.create&&(Ks.prototype=Object.create(null),new Ks().__proto__||(Qe=!1));function iv(i,t,e){this.fn=i,this.context=t,this.once=e||!1}function ed(i,t,e,n,s){if(typeof e!="function")throw new TypeError("The listener must be a function");var r=new iv(e,n||i,s),o=Qe?Qe+t:t;return i._events[o]?i._events[o].fn?i._events[o]=[i._events[o],r]:i._events[o].push(r):(i._events[o]=r,i._eventsCount++),i}function Yr(i,t){--i._eventsCount===0?i._events=new Ks:delete i._events[t]}function Ye(){this._events=new Ks,this._eventsCount=0}Ye.prototype.eventNames=function(){var t=[],e,n;if(this._eventsCount===0)return t;for(n in e=this._events)nv.call(e,n)&&t.push(Qe?n.slice(1):n);return Object.getOwnPropertySymbols?t.concat(Object.getOwnPropertySymbols(e)):t};Ye.prototype.listeners=function(t){var e=Qe?Qe+t:t,n=this._events[e];if(!n)return[];if(n.fn)return[n.fn];for(var s=0,r=n.length,o=new Array(r);s<r;s++)o[s]=n[s].fn;return o};Ye.prototype.listenerCount=function(t){var e=Qe?Qe+t:t,n=this._events[e];return n?n.fn?1:n.length:0};Ye.prototype.emit=function(t,e,n,s,r,o){var a=Qe?Qe+t:t;if(!this._events[a])return!1;var c=this._events[a],l=arguments.length,h,u;if(c.fn){switch(c.once&&this.removeListener(t,c.fn,void 0,!0),l){case 1:return c.fn.call(c.context),!0;case 2:return c.fn.call(c.context,e),!0;case 3:return c.fn.call(c.context,e,n),!0;case 4:return c.fn.call(c.context,e,n,s),!0;case 5:return c.fn.call(c.context,e,n,s,r),!0;case 6:return c.fn.call(c.context,e,n,s,r,o),!0}for(u=1,h=new Array(l-1);u<l;u++)h[u-1]=arguments[u];c.fn.apply(c.context,h)}else{var f=c.length,d;for(u=0;u<f;u++)switch(c[u].once&&this.removeListener(t,c[u].fn,void 0,!0),l){case 1:c[u].fn.call(c[u].context);break;case 2:c[u].fn.call(c[u].context,e);break;case 3:c[u].fn.call(c[u].context,e,n);break;case 4:c[u].fn.call(c[u].context,e,n,s);break;default:if(!h)for(d=1,h=new Array(l-1);d<l;d++)h[d-1]=arguments[d];c[u].fn.apply(c[u].context,h)}}return!0};Ye.prototype.on=function(t,e,n){return ed(this,t,e,n,!1)};Ye.prototype.once=function(t,e,n){return ed(this,t,e,n,!0)};Ye.prototype.removeListener=function(t,e,n,s){var r=Qe?Qe+t:t;if(!this._events[r])return this;if(!e)return Yr(this,r),this;var o=this._events[r];if(o.fn)o.fn===e&&(!s||o.once)&&(!n||o.context===n)&&Yr(this,r);else{for(var a=0,c=[],l=o.length;a<l;a++)(o[a].fn!==e||s&&!o[a].once||n&&o[a].context!==n)&&c.push(o[a]);c.length?this._events[r]=c.length===1?c[0]:c:Yr(this,r)}return this};Ye.prototype.removeAllListeners=function(t){var e;return t?(e=Qe?Qe+t:t,this._events[e]&&Yr(this,e)):(this._events=new Ks,this._eventsCount=0),this};Ye.prototype.off=Ye.prototype.removeListener;Ye.prototype.addListener=Ye.prototype.on;Ye.prefixed=Qe;Ye.EventEmitter=Ye;zc=Ye;var Ni={};Oi(Ni,"ConnectionType",()=>ai);Oi(Ni,"PeerErrorType",()=>Pe);Oi(Ni,"BaseConnectionErrorType",()=>oc);Oi(Ni,"DataConnectionErrorType",()=>Gc);Oi(Ni,"SerializationType",()=>co);Oi(Ni,"SocketEventType",()=>si);Oi(Ni,"ServerMessageType",()=>$e);var ai=(function(i){return i.Data="data",i.Media="media",i})({}),Pe=(function(i){return i.BrowserIncompatible="browser-incompatible",i.Disconnected="disconnected",i.InvalidID="invalid-id",i.InvalidKey="invalid-key",i.Network="network",i.PeerUnavailable="peer-unavailable",i.SslUnavailable="ssl-unavailable",i.ServerError="server-error",i.SocketError="socket-error",i.SocketClosed="socket-closed",i.UnavailableID="unavailable-id",i.WebRTC="webrtc",i})({}),oc=(function(i){return i.NegotiationFailed="negotiation-failed",i.ConnectionClosed="connection-closed",i})({}),Gc=(function(i){return i.NotOpenYet="not-open-yet",i.MessageToBig="message-too-big",i})({}),co=(function(i){return i.Binary="binary",i.BinaryUTF8="binary-utf8",i.JSON="json",i.None="raw",i})({}),si=(function(i){return i.Message="message",i.Disconnected="disconnected",i.Error="error",i.Close="close",i})({}),$e=(function(i){return i.Heartbeat="HEARTBEAT",i.Candidate="CANDIDATE",i.Offer="OFFER",i.Answer="ANSWER",i.Open="OPEN",i.Error="ERROR",i.IdTaken="ID-TAKEN",i.InvalidKey="INVALID-KEY",i.Leave="LEAVE",i.Expire="EXPIRE",i})({});const nd="1.5.5";class sv extends zc.EventEmitter{constructor(t,e,n,s,r,o=5e3){super(),this.pingInterval=o,this._disconnected=!0,this._messagesQueue=[];const a=t?"wss://":"ws://";this._baseUrl=a+e+":"+n+s+"peerjs?key="+r}start(t,e){this._id=t;const n=`${this._baseUrl}&id=${t}&token=${e}`;this._socket||!this._disconnected||(this._socket=new WebSocket(n+"&version="+nd),this._disconnected=!1,this._socket.onmessage=s=>{let r;try{r=JSON.parse(s.data),St.log("Server message received:",r)}catch{St.log("Invalid server message",s.data);return}this.emit(si.Message,r)},this._socket.onclose=s=>{this._disconnected||(St.log("Socket closed.",s),this._cleanup(),this._disconnected=!0,this.emit(si.Disconnected))},this._socket.onopen=()=>{this._disconnected||(this._sendQueuedMessages(),St.log("Socket open"),this._scheduleHeartbeat())})}_scheduleHeartbeat(){this._wsPingTimer=setTimeout(()=>{this._sendHeartbeat()},this.pingInterval)}_sendHeartbeat(){if(!this._wsOpen()){St.log("Cannot send heartbeat, because socket closed");return}const t=JSON.stringify({type:$e.Heartbeat});this._socket.send(t),this._scheduleHeartbeat()}_wsOpen(){return!!this._socket&&this._socket.readyState===1}_sendQueuedMessages(){const t=[...this._messagesQueue];this._messagesQueue=[];for(const e of t)this.send(e)}send(t){if(this._disconnected)return;if(!this._id){this._messagesQueue.push(t);return}if(!t.type){this.emit(si.Error,"Invalid message");return}if(!this._wsOpen())return;const e=JSON.stringify(t);this._socket.send(e)}close(){this._disconnected||(this._cleanup(),this._disconnected=!0)}_cleanup(){this._socket&&(this._socket.onopen=this._socket.onmessage=this._socket.onclose=null,this._socket.close(),this._socket=void 0),clearTimeout(this._wsPingTimer)}}class id{constructor(t){this.connection=t}startConnection(t){const e=this._startPeerConnection();if(this.connection.peerConnection=e,this.connection.type===ai.Media&&t._stream&&this._addTracksToConnection(t._stream,e),t.originator){const n=this.connection,s={ordered:!!t.reliable},r=e.createDataChannel(n.label,s);n._initializeDataChannel(r),this._makeOffer()}else this.handleSDP("OFFER",t.sdp)}_startPeerConnection(){St.log("Creating RTCPeerConnection.");const t=new RTCPeerConnection(this.connection.provider.options.config);return this._setupListeners(t),t}_setupListeners(t){const e=this.connection.peer,n=this.connection.connectionId,s=this.connection.type,r=this.connection.provider;St.log("Listening for ICE candidates."),t.onicecandidate=o=>{!o.candidate||!o.candidate.candidate||(St.log(`Received ICE candidates for ${e}:`,o.candidate),r.socket.send({type:$e.Candidate,payload:{candidate:o.candidate,type:s,connectionId:n},dst:e}))},t.oniceconnectionstatechange=()=>{switch(t.iceConnectionState){case"failed":St.log("iceConnectionState is failed, closing connections to "+e),this.connection.emitError(oc.NegotiationFailed,"Negotiation of connection to "+e+" failed."),this.connection.close();break;case"closed":St.log("iceConnectionState is closed, closing connections to "+e),this.connection.emitError(oc.ConnectionClosed,"Connection to "+e+" closed."),this.connection.close();break;case"disconnected":St.log("iceConnectionState changed to disconnected on the connection with "+e);break;case"completed":t.onicecandidate=()=>{};break}this.connection.emit("iceStateChanged",t.iceConnectionState)},St.log("Listening for data channel"),t.ondatachannel=o=>{St.log("Received data channel");const a=o.channel;r.getConnection(e,n)._initializeDataChannel(a)},St.log("Listening for remote stream"),t.ontrack=o=>{St.log("Received remote stream");const a=o.streams[0],c=r.getConnection(e,n);if(c.type===ai.Media){const l=c;this._addStreamToMediaConnection(a,l)}}}cleanup(){St.log("Cleaning up PeerConnection to "+this.connection.peer);const t=this.connection.peerConnection;if(!t)return;this.connection.peerConnection=null,t.onicecandidate=t.oniceconnectionstatechange=t.ondatachannel=t.ontrack=()=>{};const e=t.signalingState!=="closed";let n=!1;const s=this.connection.dataChannel;s&&(n=!!s.readyState&&s.readyState!=="closed"),(e||n)&&t.close()}async _makeOffer(){const t=this.connection.peerConnection,e=this.connection.provider;try{const n=await t.createOffer(this.connection.options.constraints);St.log("Created offer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await t.setLocalDescription(n),St.log("Set localDescription:",n,`for:${this.connection.peer}`);let s={sdp:n,type:this.connection.type,connectionId:this.connection.connectionId,metadata:this.connection.metadata};if(this.connection.type===ai.Data){const r=this.connection;s={...s,label:r.label,reliable:r.reliable,serialization:r.serialization}}e.socket.send({type:$e.Offer,payload:s,dst:this.connection.peer})}catch(s){s!="OperationError: Failed to set local offer sdp: Called in wrong state: kHaveRemoteOffer"&&(e.emitError(Pe.WebRTC,s),St.log("Failed to setLocalDescription, ",s))}}catch(n){e.emitError(Pe.WebRTC,n),St.log("Failed to createOffer, ",n)}}async _makeAnswer(){const t=this.connection.peerConnection,e=this.connection.provider;try{const n=await t.createAnswer();St.log("Created answer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await t.setLocalDescription(n),St.log("Set localDescription:",n,`for:${this.connection.peer}`),e.socket.send({type:$e.Answer,payload:{sdp:n,type:this.connection.type,connectionId:this.connection.connectionId},dst:this.connection.peer})}catch(s){e.emitError(Pe.WebRTC,s),St.log("Failed to setLocalDescription, ",s)}}catch(n){e.emitError(Pe.WebRTC,n),St.log("Failed to create answer, ",n)}}async handleSDP(t,e){e=new RTCSessionDescription(e);const n=this.connection.peerConnection,s=this.connection.provider;St.log("Setting remote description",e);const r=this;try{await n.setRemoteDescription(e),St.log(`Set remoteDescription:${t} for:${this.connection.peer}`),t==="OFFER"&&await r._makeAnswer()}catch(o){s.emitError(Pe.WebRTC,o),St.log("Failed to setRemoteDescription, ",o)}}async handleCandidate(t){St.log("handleCandidate:",t);try{await this.connection.peerConnection.addIceCandidate(t),St.log(`Added ICE candidate for:${this.connection.peer}`)}catch(e){this.connection.provider.emitError(Pe.WebRTC,e),St.log("Failed to handleCandidate, ",e)}}_addTracksToConnection(t,e){if(St.log(`add tracks from stream ${t.id} to peer connection`),!e.addTrack)return St.error("Your browser does't support RTCPeerConnection#addTrack. Ignored.");t.getTracks().forEach(n=>{e.addTrack(n,t)})}_addStreamToMediaConnection(t,e){St.log(`add stream ${t.id} to media connection ${e.connectionId}`),e.addStream(t)}}class sd extends zc.EventEmitter{emitError(t,e){St.error("Error:",e),this.emit("error",new rv(`${t}`,e))}}class rv extends Error{constructor(t,e){typeof e=="string"?super(e):(super(),Object.assign(this,e)),this.type=t}}class rd extends sd{get open(){return this._open}constructor(t,e,n){super(),this.peer=t,this.provider=e,this.options=n,this._open=!1,this.metadata=n.metadata}}var hc;const Xs=class Xs extends rd{get type(){return ai.Media}get localStream(){return this._localStream}get remoteStream(){return this._remoteStream}constructor(t,e,n){super(t,e,n),this._localStream=this.options._stream,this.connectionId=this.options.connectionId||Xs.ID_PREFIX+en.randomToken(),this._negotiator=new id(this),this._localStream&&this._negotiator.startConnection({_stream:this._localStream,originator:!0})}_initializeDataChannel(t){this.dataChannel=t,this.dataChannel.onopen=()=>{St.log(`DC#${this.connectionId} dc connection success`),this.emit("willCloseOnRemote")},this.dataChannel.onclose=()=>{St.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}addStream(t){St.log("Receiving stream",t),this._remoteStream=t,super.emit("stream",t)}handleMessage(t){const e=t.type,n=t.payload;switch(t.type){case $e.Answer:this._negotiator.handleSDP(e,n.sdp),this._open=!0;break;case $e.Candidate:this._negotiator.handleCandidate(n.candidate);break;default:St.warn(`Unrecognized message type:${e} from peer:${this.peer}`);break}}answer(t,e={}){if(this._localStream){St.warn("Local stream already exists on this MediaConnection. Are you answering a call twice?");return}this._localStream=t,e&&e.sdpTransform&&(this.options.sdpTransform=e.sdpTransform),this._negotiator.startConnection({...this.options._payload,_stream:t});const n=this.provider._getMessages(this.connectionId);for(const s of n)this.handleMessage(s);this._open=!0}close(){this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this._localStream=null,this._remoteStream=null,this.provider&&(this.provider._removeConnection(this),this.provider=null),this.options&&this.options._stream&&(this.options._stream=null),this.open&&(this._open=!1,super.emit("close"))}};hc=new WeakMap,Ts(Xs,hc,Xs.ID_PREFIX="mc_");let to=Xs;class ov{constructor(t){this._options=t}_buildRequest(t){const e=this._options.secure?"https":"http",{host:n,port:s,path:r,key:o}=this._options,a=new URL(`${e}://${n}:${s}${r}${o}/${t}`);return a.searchParams.set("ts",`${Date.now()}${Math.random()}`),a.searchParams.set("version",nd),fetch(a.href,{referrerPolicy:this._options.referrerPolicy})}async retrieveId(){try{const t=await this._buildRequest("id");if(t.status!==200)throw new Error(`Error. Status:${t.status}`);return t.text()}catch(t){St.error("Error retrieving ID",t);let e="";throw this._options.path==="/"&&this._options.host!==en.CLOUD_HOST&&(e=" If you passed in a `path` to your self-hosted PeerServer, you'll also need to pass in that same path when creating a new Peer."),new Error("Could not get an ID from the server."+e)}}async listAllPeers(){try{const t=await this._buildRequest("peers");if(t.status!==200){if(t.status===401){let e="";throw this._options.host===en.CLOUD_HOST?e="It looks like you're using the cloud server. You can email team@peerjs.com to enable peer listing for your API key.":e="You need to enable `allow_discovery` on your self-hosted PeerServer to use this feature.",new Error("It doesn't look like you have permission to list peers IDs. "+e)}throw new Error(`Error. Status:${t.status}`)}return t.json()}catch(t){throw St.error("Error retrieving list peers",t),new Error("Could not get list peers from the server."+t)}}}var uc,dc;const Ti=class Ti extends rd{get type(){return ai.Data}constructor(t,e,n){super(t,e,n),this.connectionId=this.options.connectionId||Ti.ID_PREFIX+td(),this.label=this.options.label||this.connectionId,this.reliable=!!this.options.reliable,this._negotiator=new id(this),this._negotiator.startConnection(this.options._payload||{originator:!0,reliable:this.reliable})}_initializeDataChannel(t){this.dataChannel=t,this.dataChannel.onopen=()=>{St.log(`DC#${this.connectionId} dc connection success`),this._open=!0,this.emit("open")},this.dataChannel.onmessage=e=>{St.log(`DC#${this.connectionId} dc onmessage:`,e.data)},this.dataChannel.onclose=()=>{St.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}close(t){if(t!=null&&t.flush){this.send({__peerData:{type:"close"}});return}this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this.provider&&(this.provider._removeConnection(this),this.provider=null),this.dataChannel&&(this.dataChannel.onopen=null,this.dataChannel.onmessage=null,this.dataChannel.onclose=null,this.dataChannel=null),this.open&&(this._open=!1,super.emit("close"))}send(t,e=!1){if(!this.open){this.emitError(Gc.NotOpenYet,"Connection is not open. You should listen for the `open` event before sending messages.");return}return this._send(t,e)}async handleMessage(t){const e=t.payload;switch(t.type){case $e.Answer:await this._negotiator.handleSDP(t.type,e.sdp);break;case $e.Candidate:await this._negotiator.handleCandidate(e.candidate);break;default:St.warn("Unrecognized message type:",t.type,"from peer:",this.peer);break}}};uc=new WeakMap,dc=new WeakMap,Ts(Ti,uc,Ti.ID_PREFIX="dc_"),Ts(Ti,dc,Ti.MAX_BUFFERED_AMOUNT=8388608);let eo=Ti;class Hc extends eo{get bufferSize(){return this._bufferSize}_initializeDataChannel(t){super._initializeDataChannel(t),this.dataChannel.binaryType="arraybuffer",this.dataChannel.addEventListener("message",e=>this._handleDataMessage(e))}_bufferedSend(t){(this._buffering||!this._trySend(t))&&(this._buffer.push(t),this._bufferSize=this._buffer.length)}_trySend(t){if(!this.open)return!1;if(this.dataChannel.bufferedAmount>eo.MAX_BUFFERED_AMOUNT)return this._buffering=!0,setTimeout(()=>{this._buffering=!1,this._tryBuffer()},50),!1;try{this.dataChannel.send(t)}catch(e){return St.error(`DC#:${this.connectionId} Error when sending:`,e),this._buffering=!0,this.close(),!1}return!0}_tryBuffer(){if(!this.open||this._buffer.length===0)return;const t=this._buffer[0];this._trySend(t)&&(this._buffer.shift(),this._bufferSize=this._buffer.length,this._tryBuffer())}close(t){if(t!=null&&t.flush){this.send({__peerData:{type:"close"}});return}this._buffer=[],this._bufferSize=0,super.close()}constructor(...t){super(...t),this._buffer=[],this._bufferSize=0,this._buffering=!1}}class Zo extends Hc{close(t){super.close(t),this._chunkedData={}}constructor(t,e,n){super(t,e,n),this.chunker=new Qu,this.serialization=co.Binary,this._chunkedData={}}_handleDataMessage({data:t}){const e=vu(t),n=e.__peerData;if(n){if(n.type==="close"){this.close();return}this._handleChunk(e);return}this.emit("data",e)}_handleChunk(t){const e=t.__peerData,n=this._chunkedData[e]||{data:[],count:0,total:t.total};if(n.data[t.n]=new Uint8Array(t.data),n.count++,this._chunkedData[e]=n,n.total===n.count){delete this._chunkedData[e];const s=Jx(n.data);this._handleDataMessage({data:s})}}_send(t,e){const n=yu(t);if(n instanceof Promise)return this._send_blob(n);if(!e&&n.byteLength>this.chunker.chunkedMTU){this._sendChunks(n);return}this._bufferedSend(n)}async _send_blob(t){const e=await t;if(e.byteLength>this.chunker.chunkedMTU){this._sendChunks(e);return}this._bufferedSend(e)}_sendChunks(t){const e=this.chunker.chunk(t);St.log(`DC#${this.connectionId} Try to send ${e.length} chunks...`);for(const n of e)this.send(n,!0)}}class av extends Hc{_handleDataMessage({data:t}){super.emit("data",t)}_send(t,e){this._bufferedSend(t)}constructor(...t){super(...t),this.serialization=co.None}}class cv extends Hc{_handleDataMessage({data:t}){const e=this.parse(this.decoder.decode(t)),n=e.__peerData;if(n&&n.type==="close"){this.close();return}this.emit("data",e)}_send(t,e){const n=this.encoder.encode(this.stringify(t));if(n.byteLength>=en.chunkedMTU){this.emitError(Gc.MessageToBig,"Message too big for JSON channel");return}this._bufferedSend(n)}constructor(...t){super(...t),this.serialization=co.JSON,this.encoder=new TextEncoder,this.decoder=new TextDecoder,this.stringify=JSON.stringify,this.parse=JSON.parse}}var fc;const $s=class $s extends sd{get id(){return this._id}get options(){return this._options}get open(){return this._open}get socket(){return this._socket}get connections(){const t=Object.create(null);for(const[e,n]of this._connections)t[e]=n;return t}get destroyed(){return this._destroyed}get disconnected(){return this._disconnected}constructor(t,e){super(),this._serializers={raw:av,json:cv,binary:Zo,"binary-utf8":Zo,default:Zo},this._id=null,this._lastServerId=null,this._destroyed=!1,this._disconnected=!1,this._open=!1,this._connections=new Map,this._lostMessages=new Map;let n;if(t&&t.constructor==Object?e=t:t&&(n=t.toString()),e={debug:0,host:en.CLOUD_HOST,port:en.CLOUD_PORT,path:"/",key:$s.DEFAULT_KEY,token:en.randomToken(),config:en.defaultConfig,referrerPolicy:"strict-origin-when-cross-origin",serializers:{},...e},this._options=e,this._serializers={...this._serializers,...this.options.serializers},this._options.host==="/"&&(this._options.host=window.location.hostname),this._options.path&&(this._options.path[0]!=="/"&&(this._options.path="/"+this._options.path),this._options.path[this._options.path.length-1]!=="/"&&(this._options.path+="/")),this._options.secure===void 0&&this._options.host!==en.CLOUD_HOST?this._options.secure=en.isSecure():this._options.host==en.CLOUD_HOST&&(this._options.secure=!0),this._options.logFunction&&St.setLogFunction(this._options.logFunction),St.logLevel=this._options.debug||0,this._api=new ov(e),this._socket=this._createServerConnection(),!en.supports.audioVideo&&!en.supports.data){this._delayedAbort(Pe.BrowserIncompatible,"The current browser does not support WebRTC");return}if(n&&!en.validateId(n)){this._delayedAbort(Pe.InvalidID,`ID "${n}" is invalid`);return}n?this._initialize(n):this._api.retrieveId().then(s=>this._initialize(s)).catch(s=>this._abort(Pe.ServerError,s))}_createServerConnection(){const t=new sv(this._options.secure,this._options.host,this._options.port,this._options.path,this._options.key,this._options.pingInterval);return t.on(si.Message,e=>{this._handleMessage(e)}),t.on(si.Error,e=>{this._abort(Pe.SocketError,e)}),t.on(si.Disconnected,()=>{this.disconnected||(this.emitError(Pe.Network,"Lost connection to server."),this.disconnect())}),t.on(si.Close,()=>{this.disconnected||this._abort(Pe.SocketClosed,"Underlying socket is already closed.")}),t}_initialize(t){this._id=t,this.socket.start(t,this._options.token)}_handleMessage(t){const e=t.type,n=t.payload,s=t.src;switch(e){case $e.Open:this._lastServerId=this.id,this._open=!0,this.emit("open",this.id);break;case $e.Error:this._abort(Pe.ServerError,n.msg);break;case $e.IdTaken:this._abort(Pe.UnavailableID,`ID "${this.id}" is taken`);break;case $e.InvalidKey:this._abort(Pe.InvalidKey,`API KEY "${this._options.key}" is invalid`);break;case $e.Leave:St.log(`Received leave message from ${s}`),this._cleanupPeer(s),this._connections.delete(s);break;case $e.Expire:this.emitError(Pe.PeerUnavailable,`Could not connect to peer ${s}`);break;case $e.Offer:{const r=n.connectionId;let o=this.getConnection(s,r);if(o&&(o.close(),St.warn(`Offer received for existing Connection ID:${r}`)),n.type===ai.Media){const c=new to(s,this,{connectionId:r,_payload:n,metadata:n.metadata});o=c,this._addConnection(s,o),this.emit("call",c)}else if(n.type===ai.Data){const c=new this._serializers[n.serialization](s,this,{connectionId:r,_payload:n,metadata:n.metadata,label:n.label,serialization:n.serialization,reliable:n.reliable});o=c,this._addConnection(s,o),this.emit("connection",c)}else{St.warn(`Received malformed connection type:${n.type}`);return}const a=this._getMessages(r);for(const c of a)o.handleMessage(c);break}default:{if(!n){St.warn(`You received a malformed message from ${s} of type ${e}`);return}const r=n.connectionId,o=this.getConnection(s,r);o&&o.peerConnection?o.handleMessage(t):r?this._storeMessage(r,t):St.warn("You received an unrecognized message:",t);break}}}_storeMessage(t,e){this._lostMessages.has(t)||this._lostMessages.set(t,[]),this._lostMessages.get(t).push(e)}_getMessages(t){const e=this._lostMessages.get(t);return e?(this._lostMessages.delete(t),e):[]}connect(t,e={}){if(e={serialization:"default",...e},this.disconnected){St.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect, or call reconnect on this peer if you believe its ID to still be available."),this.emitError(Pe.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}const n=new this._serializers[e.serialization](t,this,e);return this._addConnection(t,n),n}call(t,e,n={}){if(this.disconnected){St.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect."),this.emitError(Pe.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}if(!e){St.error("To call a peer, you must provide a stream from your browser's `getUserMedia`.");return}const s=new to(t,this,{...n,_stream:e});return this._addConnection(t,s),s}_addConnection(t,e){St.log(`add connection ${e.type}:${e.connectionId} to peerId:${t}`),this._connections.has(t)||this._connections.set(t,[]),this._connections.get(t).push(e)}_removeConnection(t){const e=this._connections.get(t.peer);if(e){const n=e.indexOf(t);n!==-1&&e.splice(n,1)}this._lostMessages.delete(t.connectionId)}getConnection(t,e){const n=this._connections.get(t);if(!n)return null;for(const s of n)if(s.connectionId===e)return s;return null}_delayedAbort(t,e){setTimeout(()=>{this._abort(t,e)},0)}_abort(t,e){St.error("Aborting!"),this.emitError(t,e),this._lastServerId?this.disconnect():this.destroy()}destroy(){this.destroyed||(St.log(`Destroy peer with ID:${this.id}`),this.disconnect(),this._cleanup(),this._destroyed=!0,this.emit("close"))}_cleanup(){for(const t of this._connections.keys())this._cleanupPeer(t),this._connections.delete(t);this.socket.removeAllListeners()}_cleanupPeer(t){const e=this._connections.get(t);if(e)for(const n of e)n.close()}disconnect(){if(this.disconnected)return;const t=this.id;St.log(`Disconnect peer with ID:${t}`),this._disconnected=!0,this._open=!1,this.socket.close(),this._lastServerId=t,this._id=null,this.emit("disconnected",t)}reconnect(){if(this.disconnected&&!this.destroyed)St.log(`Attempting reconnection to server with ID ${this._lastServerId}`),this._disconnected=!1,this._initialize(this._lastServerId);else{if(this.destroyed)throw new Error("This peer cannot reconnect to the server. It has already been destroyed.");if(!this.disconnected&&!this.open)St.error("In a hurry? We're still trying to make the initial connection!");else throw new Error(`Peer ${this.id} cannot reconnect because it is not disconnected from the server!`)}}listAllPeers(t=e=>{}){this._api.listAllPeers().then(e=>t(e)).catch(e=>this._abort(Pe.ServerError,e))}};fc=new WeakMap,Ts($s,fc,$s.DEFAULT_KEY="peerjs");let ac=$s;var Ns=ac;const Sh=typeof Ns=="function"?Ns:Ns.Peer||Ns.default||Ns,qn={1:{id:1,label:"P1",role:"Host",colorHex:16498468,colorCss:"#fbbf24",laneX:0},2:{id:2,label:"P2",role:"Guest 1",colorHex:3718648,colorCss:"#38bdf8",laneX:-1.35},3:{id:3,label:"P3",role:"Guest 2",colorHex:16020150,colorCss:"#f472b6",laneX:1.35}};class lv{constructor(){this.mode="solo",this.playerId=1,this.roomCode=null,this.peer=null,this.isHost=!0,this.isMultiplayer=!1,this.guestConnections=new Map,this.hostConnection=null,this.activePlayers=[1],this.onStatusChange=()=>{},this.onPlayersChanged=()=>{},this.onStateSnapshot=()=>{},this.onPose=()=>{},this.onShot=()=>{},this.onFx=()=>{}}initSolo(){this.destroy(),this.mode="solo",this.playerId=1,this.isHost=!0,this.isMultiplayer=!1,this.roomCode=null,this.activePlayers=[1],this.onStatusChange("Solo mode active. Ready to hunt!"),this.onPlayersChanged(this.activePlayers,this.playerId)}generateRoomCode(){return Math.floor(1e3+Math.random()*9e3).toString()}getPeerId(t){return`balloon-buck-${t}`}async hostRoom(t=null){this.destroy(),this.mode="host",this.isHost=!0,this.isMultiplayer=!0,this.playerId=1,this.activePlayers=[1];const e=t||this.generateRoomCode();this.roomCode=e;const n=this.getPeerId(e);return this.onStatusChange(`Creating Room ${e}…`),new Promise((s,r)=>{try{this.peer=new Sh(n,{debug:1}),this.peer.on("open",o=>{this.onStatusChange(`Hosting Room ${e}. Waiting for players (P2 & P3)…`),this.onPlayersChanged(this.activePlayers,this.playerId),s(e)}),this.peer.on("connection",o=>{this._handleIncomingConnection(o)}),this.peer.on("error",o=>{if(o.type==="unavailable-id"){if(!t){this.hostRoom().then(s).catch(r);return}this.onStatusChange(`Room code ${e} already in use. Please try another code.`,!0)}else this.onStatusChange(`Peer error: ${o.message}`,!0);r(o)})}catch(o){this.onStatusChange(`Failed to initialize host: ${o.message}`,!0),r(o)}})}_handleIncomingConnection(t){let e=null;if(this.guestConnections.has(2)?this.guestConnections.has(3)||(e=3):e=2,!e){t.on("open",()=>{t.send({type:"error",message:"Room is full (3/3 players)."}),setTimeout(()=>t.close(),500)});return}t.on("open",()=>{this.guestConnections.set(e,t),this.activePlayers.includes(e)||(this.activePlayers.push(e),this.activePlayers.sort()),t.send({type:"welcome",playerId:e,roomCode:this.roomCode,activePlayers:this.activePlayers}),this.broadcast({type:"players_update",activePlayers:this.activePlayers,joinedPlayerId:e}),this.onStatusChange(`Player ${e} connected! (${this.activePlayers.length}/3 players)`),this.onPlayersChanged(this.activePlayers,this.playerId)}),t.on("data",s=>{this._handleMessageFromGuest(e,s)});const n=()=>{this.guestConnections.get(e)===t&&(this.guestConnections.delete(e),this.activePlayers=this.activePlayers.filter(s=>s!==e),this.broadcast({type:"players_update",activePlayers:this.activePlayers,leftPlayerId:e}),this.onStatusChange(`Player ${e} disconnected. (${this.activePlayers.length}/3 players)`),this.onPlayersChanged(this.activePlayers,this.playerId))};t.on("close",n),t.on("error",n)}_handleMessageFromGuest(t,e){!e||typeof e!="object"||(e.type==="shot"?this.onShot({...e,playerId:t}):e.type==="pose"&&(this.onPose({...e,playerId:t}),this.broadcastToOthers(t,e)))}async joinRoom(t){this.destroy(),this.mode="guest",this.isHost=!1,this.isMultiplayer=!0,this.roomCode=t.trim();const e=this.getPeerId(this.roomCode);return this.onStatusChange(`Connecting to Room ${this.roomCode}…`),new Promise((n,s)=>{try{const r=`balloon-guest-${this.roomCode}-${Math.floor(Math.random()*1e5)}`;this.peer=new Sh(r,{debug:1}),this.peer.on("open",()=>{const o=this.peer.connect(e,{reliable:!0});this.hostConnection=o,o.on("open",()=>{this.onStatusChange("Connected to Host! Waiting for slot assignment…")}),o.on("data",c=>{c.type==="welcome"?(this.playerId=c.playerId,this.activePlayers=c.activePlayers||[1,this.playerId],this.onStatusChange(`Joined as Player ${this.playerId} in Room ${this.roomCode}!`),this.onPlayersChanged(this.activePlayers,this.playerId),n(this.playerId)):c.type==="players_update"?(this.activePlayers=c.activePlayers,this.onPlayersChanged(this.activePlayers,this.playerId)):c.type==="state"?this.onStateSnapshot(c):c.type==="fx"?this.onFx(c):c.type==="pose"?this.onPose(c):c.type==="error"&&(this.onStatusChange(`Connection error: ${c.message}`,!0),s(new Error(c.message)))});const a=()=>{this.onStatusChange("Disconnected from Host.",!0),this.activePlayers=[this.playerId],this.onPlayersChanged(this.activePlayers,this.playerId)};o.on("close",a),o.on("error",a)}),this.peer.on("error",o=>{this.onStatusChange(`Cannot connect to room ${this.roomCode}: ${o.message}`,!0),s(o)})}catch(r){this.onStatusChange(`Failed to join room: ${r.message}`,!0),s(r)}})}broadcast(t){this.isHost&&this.guestConnections.forEach(e=>{e&&e.open&&e.send(t)})}broadcastToOthers(t,e){this.isHost&&this.guestConnections.forEach((n,s)=>{s!==t&&n&&n.open&&n.send(e)})}sendToHost(t){this.hostConnection&&this.hostConnection.open&&this.hostConnection.send(t)}destroy(){if(this.hostConnection){try{this.hostConnection.close()}catch{}this.hostConnection=null}if(this.guestConnections&&(this.guestConnections.forEach(t=>{try{t.close()}catch{}}),this.guestConnections.clear()),this.peer){try{this.peer.destroy()}catch{}this.peer=null}}}const Ci=document.getElementById("status"),od=document.getElementById("btn-vr"),ad=document.getElementById("btn-ar"),Ei=document.getElementById("crosshair"),Dr=document.getElementById("hud"),no=document.getElementById("btn-solo"),io=document.getElementById("btn-host"),Js=document.getElementById("btn-join"),lo=document.getElementById("join-container"),ho=document.getElementById("room-input"),hv=document.getElementById("btn-connect"),uo=document.getElementById("room-banner"),cd=document.getElementById("room-code-val"),ld=document.getElementById("room-role"),Qo=document.getElementById("slot-p1"),ta=document.getElementById("slot-p2"),ea=document.getElementById("slot-p3"),Ee=new rp;Ee.fog=new Ac(5398872,.042);const En=new ln(70,window.innerWidth/window.innerHeight,.05,100);En.position.set(0,1.6,0);const Oe=new yx({antialias:!0,alpha:!0});Oe.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));Oe.setSize(window.innerWidth,window.innerHeight);Oe.shadowMap.enabled=!1;Oe.xr.enabled=!0;Oe.xr.setFoveation&&Oe.xr.setFoveation(1);document.body.appendChild(Oe.domElement);const Vc=Oe.xr.getController(0),Wc=Oe.xr.getController(1),tr=new it;Ee.add(tr);tr.add(En);tr.add(Vc);tr.add(Wc);const uv=new Ip(16772565,1976635,1.15);Ee.add(uv);const hd=new Op(16775149,1.35);hd.position.set(4,9,3);Ee.add(hd);const ud=new Dp(16096779,1.6,7.5);ud.position.set(0,2.3,-1.4);Ee.add(ud);const bi=new bx(Ee),hn=new Ux(Ee),dv=new Ox(Ee),te=new Nx(Ee),An=new Fx(Ee,En);An.attachToDesktop();function er(){Ft.setBiomeAmbience(ze)}window.addEventListener("click",er,{once:!0});window.addEventListener("keydown",er,{once:!0});window.addEventListener("pointerdown",er,{once:!0});const mt=new lv;let ye={1:0,2:0,3:0},Ne={1:0,2:0,3:0},Xc=1;const ss=new Map;function na(i){const t=qn[i],e=new it;Ee.add(e),e.visible=!1;const n=new it;n.position.set(t.laneX,1.6,0),e.add(n);const s=new be({color:988970,roughness:.18,metalness:.85}),r=new C(new Xt(.22,.095,.12),s);r.position.set(0,0,-.02),n.add(r);const o=new It({color:t.colorHex}),a=new C(new Xt(.21,.016,.01),o);a.position.set(0,.01,-.082),n.add(a);const c=new be({color:1976635,roughness:.75}),l=new C(new Xt(.24,.038,.18),c);l.position.set(0,0,.02),n.add(l);const h=document.createElement("canvas");h.width=256,h.height=64;const u=h.getContext("2d");u.fillStyle="rgba(15, 23, 42, 0.88)",u.roundRect?u.roundRect(4,4,248,56,12):u.rect(4,4,248,56),u.fill(),u.strokeStyle=t.colorCss,u.lineWidth=4,u.stroke(),u.font='900 28px "Impact", -apple-system, sans-serif',u.fillStyle=t.colorCss,u.textAlign="center",u.textBaseline="middle",u.fillText(`${t.label} [${t.role}]`,128,32);const f=new Cn(h),d=new C(new qe(.42,.105),new It({map:f,transparent:!0,side:Ie}));d.position.set(0,.18,0),n.add(d);const m=new it;m.position.set(t.laneX+.18,1.35,-.35),e.add(m);const _=new C(new Xt(.032,.09,.045),new be({color:4859926}));_.rotation.x=-.35,_.position.set(0,-.04,.02),m.add(_);const g=new C(new Xt(.034,.042,.12),new be({color:16096779,metalness:.8,roughness:.25}));g.position.set(0,.01,-.02),m.add(g);const p=new C(new Ce(.016,.016,.18,8),new be({color:t.colorHex,metalness:.85,roughness:.2}));p.rotateX(-Math.PI/2),p.position.set(0,.022,-.11),m.add(p);const T=new Ce(.0012,.0012,1,6);T.rotateX(-Math.PI/2),T.translate(0,0,-.5);const E=new It({color:t.colorHex,transparent:!0,opacity:.45,depthWrite:!1}),y=new C(T,E);y.position.set(0,.022,-.21),y.scale.set(1,1,12),m.add(y);const I=new It({color:t.colorHex,transparent:!0,opacity:.9}),A=new C(new K(.015,8,8),I);Ee.add(A),A.visible=!1;const R=new S(t.laneX,1.6,0),D=new In,b=new S(t.laneX+.18,1.35,-.35),M=new In;return{playerId:i,cfg:t,group:e,headGroup:n,pistolGroup:m,laserBeam:y,laserDot:A,targetHeadPos:R,targetHeadRot:D,targetPistolPos:b,targetPistolRot:M,setPose(P,F){if(P&&P.p&&P.q&&(R.set(P.p[0],P.p[1],P.p[2]),D.set(P.q[0],P.q[1],P.q[2],P.q[3])),F&&F.p){if(b.set(F.p[0],F.p[1],F.p[2]),F.q)M.set(F.q[0],F.q[1],F.q[2],F.q[3]);else if(F.aim){const B=new S(F.aim[0],F.aim[1],F.aim[2]);M.setFromUnitVectors(new S(0,0,-1),B)}}},update(P){if(!e.visible){A.visible=!1;return}n.position.lerp(R,.45),n.quaternion.slerp(D,.45),m.position.lerp(b,.45),m.quaternion.slerp(M,.45);const F=new S(0,.022,-.21).applyMatrix4(m.matrixWorld),B=new S(0,0,-1).applyQuaternion(m.getWorldQuaternion(new In)).normalize();A.position.copy(F).addScaledVector(B,11),A.visible=!0,y.scale.z=11},setVisible(P){e.visible=P,P||(A.visible=!1)}}}const $c=new Map([[1,na(1)],[2,na(2)],[3,na(3)]]);function dd(i){const t=qn[i]||qn[1];tr.position.set(t.laneX,0,0),An.setPlayerColor(t.colorHex),$c.forEach((e,n)=>{const s=mt.activePlayers.includes(n),r=n!==mt.playerId;e.setVisible(s&&r&&mt.isMultiplayer)})}let pt="IDLE",so=1,ze="temperate",He=40,wi=-1;const _e=[];let zn=null,qc=null;const fv=5;let ia=0;const cc=8;let jr=0,sa=0,ra=0;function Yc(i=!0){const t=ze==="tropical"?"boar":ze==="mountain"?"ibex":"buck",n=_e.filter(d=>d.isAlive&&d.kind===t).length<2?!0:Math.random()<.52,s=hn.getTreeSpawnSpots(),r=hn.getObstacles(),o=[];for(let d=0;d<s.length;d++)o.push({x:s[d].x,z:s[d].z});o.push({x:-5.8,z:-4.2},{x:-5.8,z:-6.8},{x:-5.8,z:-9.5},{x:5.8,z:-4.2},{x:5.8,z:-6.8},{x:5.8,z:-9.5},{x:-3.2,z:-11.4},{x:0,z:-11.4},{x:3.2,z:-11.4});for(let d=o.length-1;d>0;d--){const m=Math.floor(Math.random()*(d+1)),_=o[d];o[d]=o[m],o[m]=_}let a=null,c=-1;for(let d=0;d<o.length;d++){const m=o[d];let _=999;for(let T=0;T<_e.length;T++){const E=_e[T];if(!E.isAlive)continue;const y=Math.hypot(m.x-E.group.position.x,m.z-E.group.position.z);y<_&&(_=y)}let g=999;for(let T=0;T<r.length;T++){const E=r[T],y=Math.hypot(m.x-E.x,m.z-E.z)-(E.radius||.4);y<g&&(g=y)}if(_>=2.2&&g>=.45){a=m;break}const p=Math.min(_,4)+Math.min(g,1);p>c&&(c=p,a=m)}const l=a?a.x:-5.8,h=a?a.z:-6.5,u=Math.atan2(0-l,-6.5-h)+(Math.random()-.5)*.35,f=new Hr({isBuck:n,position:new S(l,0,h),heading:u,initialState:"CAUTIOUS_WALK",biome:ze});return f.networkId=Xc++,Ee.add(f.group),_e.push(f),f}function ro(){let i,t,e,n;if(ze==="mountain"&&Math.random()<.5){const s=hn.getPopUpSpots();if(s.length>0){const r=s[Math.floor(Math.random()*s.length)];i=r.x,t=r.z}else i=(Math.random()-.5)*6,t=-6-Math.random()*4;e=(Math.random()-.5)*.8,n=new mu({position:new S(i,0,t),heading:e,isBonus:!0})}else{const s=Math.random();s<.45?(i=-5.8,t=-3.8-Math.random()*6.5,e=Math.PI*.5+(Math.random()-.5)*.4):s<.9?(i=5.8,t=-3.8-Math.random()*6.5,e=-Math.PI*.5+(Math.random()-.5)*.4):(i=(Math.random()-.5)*7,t=-11.4,e=(Math.random()-.5)*.6);const r=new S(i,0,t);ze==="temperate"?Math.random()<.5?n=new Qa({position:r,heading:e,isBonus:!0}):n=new uu({position:r,heading:e,isBonus:!0}):ze==="tropical"?Math.random()<.5?n=new fu({position:r,heading:e,isBonus:!0}):n=new du({position:r,heading:e,isBonus:!0}):n=new pu({position:new S(i,2.5+Math.random()*.6,t),heading:e,isBonus:!0})}return n.networkId=Xc++,Ee.add(n.group),_e.push(n),n}function ls(){for(let i=_e.length-1;i>=0;i--)_e[i].destroy(Ee);_e.length=0,ss.clear(),zn=null,qc=null}hn.setBiome("temperate");Ft.setBiomeAmbience("temperate");for(let i=0;i<3;i++)Yc(!0);function pv(){mt.isHost&&(ye={1:0,2:0,3:0},Ne={1:0,2:0,3:0},lc(1))}function lc(i){if(!mt.isHost)return;so=i,He=40,wi=-1,ls();let t="R1 TEMPERATE",e="ROUND 1/3: HUNT WHITETAIL BUCKS! WATCH FOR DOES!";i===1?(ze="temperate",pt="ROUND_1",t="R1 TEMPERATE",e="ROUND 1/3: HUNT WHITETAIL BUCKS! WATCH FOR DOES!"):i===2?(ze="tropical",pt="ROUND_2",t="R2 TROPICAL",e="ROUND 2/3: HUNT JUNGLE BOARS! WATCH FOR SOWS!"):(ze="mountain",pt="ROUND_3",t="R3 MOUNTAINS",e="ROUND 3/3: HUNT ALPINE IBEXES! WATCH FOR FEMALES!"),hn.setBiome(ze),Ft.setBiomeAmbience(ze),te.setTargetVisible(!1),te.setData({round:t,scores:ye,allPops:Ne,score:ye[mt.playerId]||0,pops:Ne[mt.playerId]||0,timeLeft:He,statusText:e,statusColor:"#fbbf24",isMultiplayer:mt.isMultiplayer,localPlayerId:mt.playerId,activePlayers:mt.activePlayers,roomCode:mt.roomCode}),Ft.playStartFanfare();for(let n=0;n<3;n++)Yc(!0)}function oa(i){if(!mt.isHost)return;He=20,wi=-1,jr=0,ls();let t="BONUS: SQUIRREL/RABBIT",e="BONUS ROUND: POP FAST SQUIRRELS & RABBITS! (+50)";i===1?(pt="BONUS_1",t="BONUS: SQUIRREL/RABBIT",e="BEAR DEFEATED! BONUS: POP FAST SQUIRRELS & RABBITS! (+50)"):i===2?(pt="BONUS_2",t="BONUS: MONKEY/SNAKE",e="GORILLA DEFEATED! BONUS: POP MONKEYS & SLITHERING SNAKES! (+50)"):(pt="BONUS_3",t="BONUS: HAWK/MARMOT",e="YETI DEFEATED! BONUS: POP ALPINE HAWKS & MARMOTS! (+50)"),te.setTargetVisible(!1),te.setData({round:t,scores:ye,allPops:Ne,score:ye[mt.playerId]||0,pops:Ne[mt.playerId]||0,timeLeft:He,statusText:e,statusColor:"#38bdf8"}),Ft.playBonusDing();for(let n=0;n<cc;n++)ro()}function aa(i){if(!mt.isHost)return;ls(),He=0,wi=-1;let t="GRIZZLY ATTACK!",e="GRIZZLY ATTACK! STOP IT BEFORE THE COUNTER!";i===1?(pt="BOSS_1",t="GRIZZLY ATTACK!",e="GRIZZLY ATTACK! STOP IT BEFORE THE COUNTER!",Ft.playBearRoar(),zn=new gu({position:new S(0,0,-15.5),playerCount:mt.activePlayers.length})):i===2?(pt="BOSS_2",t="GORILLA ATTACK!",e="GORILLA ATTACK! STOP IT BEFORE THE COUNTER!",Ft.playGorillaChestBeat(),Ft.playGorillaRoar(),zn=new _u({position:new S(0,0,-15.5),playerCount:mt.activePlayers.length})):(pt="BOSS_3",t="YETI ATTACK!",e="YETI ATTACK! STOP IT BEFORE THE COUNTER!",Ft.playYetiRoar(),zn=new xu({position:new S(0,0,-15.5),playerCount:mt.activePlayers.length})),qc=zn,te.setTargetVisible(!1),te.setData({round:t,scores:ye,allPops:Ne,score:ye[mt.playerId]||0,pops:Ne[mt.playerId]||0,timeLeft:0,statusText:e,statusColor:"#ef4444"}),zn.networkId=Xc++,Ee.add(zn.group),_e.push(zn)}function mv(i=1){if(!te.isTargetActive())return;const t=te.getTargetWorldPosition();bi.spawnPopBurst(t,15672124,24),Ft.playBalloonPop(!0),mt.isHost&&(pt==="IDLE"||pt==="GAME_OVER"||pt==="MATCH_COMPLETE"?pv():pt==="INTERMISSION_1"?lc(2):pt==="INTERMISSION_2"&&lc(3))}function fd(i){const t=i.point?new S(...i.point):new S,e=i.origin?new S(...i.origin):null,n=i.hitPoint?new S(...i.hitPoint):null,s=qn[i.playerId]||qn[1];if(i.playerId!==mt.playerId&&e&&n&&An.spawnRemoteTracer(e,n,s.colorHex),i.fxType==="start_target"){const r=i.point?new S(...i.point):te.getTargetWorldPosition();bi.spawnPopBurst(r,15672124,24),Ft.playBalloonPop(!0);return}if(i.fxType==="wound")bi.spawnAirLeakPuff(t,i.color||16777215,14),bi.spawnScorePopup(t,i.text,i.textColor||"#f97316"),te.setData({scores:ye,allPops:Ne,score:ye[mt.playerId]||0,pops:Ne[mt.playerId]||0,statusText:i.text,statusColor:i.textColor||"#f97316"}),(i.sound==="bear_flinch"||i.sound==="gorilla_flinch"||i.sound==="yeti_flinch"||i.sound==="boss_flinch")&&Ft.playBossRoar(i.kind);else if(i.fxType==="kill"){const o=i.kind==="bear"||i.kind==="gorilla"||i.kind==="yeti"?45:24;bi.spawnPopBurst(t,i.color||14251782,o),bi.spawnScorePopup(t,i.text,i.textColor||"#38bdf8"),i.sound==="doe_fail"?(Ft.playDoeDeflate(),Ft.playEliminatedBuzzer()):i.sound==="bear_slain"||i.sound==="gorilla_slain"||i.sound==="yeti_slain"||i.sound==="boss_slain"?(Ft.playBalloonPop(!0),Ft.playBonusDing(),Ft.playRoundComplete()):(Ft.playBalloonPop(!!i.isBuck),i.isBonus&&Ft.playBonusDing()),te.setData({scores:ye,allPops:Ne,score:ye[mt.playerId]||0,pops:Ne[mt.playerId]||0,statusText:i.text,statusColor:i.textColor||"#38bdf8"})}}function pd(i){if(!mt.isHost)return;if(i.hitStartTarget&&te.isTargetActive()){mv(i.playerId);const e=te.getTargetWorldPosition();mt.broadcast({type:"fx",playerId:i.playerId,fxType:"start_target",point:[e.x,e.y,e.z],origin:i.origin,hitPoint:i.hitPoint});return}const t=pt==="ROUND_1"||pt==="ROUND_2"||pt==="ROUND_3"||pt==="BOSS_1"||pt==="BOSS_2"||pt==="BOSS_3"||pt==="BEAR_ATTACK"||pt==="BONUS_1"||pt==="BONUS_2"||pt==="BONUS_3";if(i.targetId&&t){const e=_e.find(n=>n.networkId===i.targetId&&n.isAlive);if(e){const n=e.pop(i.part||"body");if(n){const s=i.playerId,r=ye[s]||0;ye[s]=Math.max(-9999,r+n.points),n.isKilled&&n.points>0&&(Ne[s]=(Ne[s]||0)+1);const o=n.kind==="bear"||n.kind==="gorilla"||n.kind==="yeti";o&&n.isFatal&&mt.activePlayers.forEach(d=>{d!==s&&(ye[d]=(ye[d]||0)+200)});const a=qn[s]||qn[1],l=`${mt.isMultiplayer?`${a.label}: `:""}${n.bonusText}`,h=n.kind==="doe"||n.kind==="sow"||n.kind==="ibex_doe"||n.kind==="hind"||n.kind==="ewe",u={type:"fx",playerId:s,fxType:n.isKilled?"kill":"wound",point:[n.position.x,n.position.y,n.position.z],color:n.color,text:l,textColor:h?"#ef4444":a.colorCss,origin:i.origin,hitPoint:i.hitPoint,isBuck:n.isBuck,isBonus:n.isBonus,sound:n.sound,kind:n.kind};fd(u),mt.broadcast(u),(pt==="BONUS_1"||pt==="BONUS_2"||pt==="BONUS_3")&&n.isBonus&&ro(),o&&n.isFatal&&setTimeout(()=>{pt==="BOSS_1"||pt==="BEAR_ATTACK"?oa(1):pt==="BOSS_2"?oa(2):pt==="BOSS_3"&&oa(3)},800);return}}}mt.broadcast({type:"fx",playerId:i.playerId,fxType:"tracer",origin:i.origin,hitPoint:i.hitPoint})}function md(){er();const i=An.fire(_e,te.targetHitbox),t=An.getMuzzleRay(),e=[t.origin.x,t.origin.y,t.origin.z],n=i&&i.point?[i.point.x,i.point.y,i.point.z]:[t.origin.x+t.direction.x*16,t.origin.y+t.direction.y*16,t.origin.z+t.direction.z*16];if(!mt.isHost){mt.sendToHost({type:"shot",playerId:mt.playerId,targetId:i&&i.type==="animal"&&i.animal?i.animal.networkId:null,part:i?i.part:null,hitStartTarget:!!(i&&i.type==="start_target"&&te.isTargetActive()),origin:e,hitPoint:n});return}pd({playerId:1,targetId:i&&i.type==="animal"&&i.animal?i.animal.networkId:null,part:i?i.part:null,hitStartTarget:!!(i&&i.type==="start_target"&&te.isTargetActive()),origin:e,hitPoint:n})}function gv(){if(!mt.isHost||!mt.isMultiplayer)return;const i=_e.map(t=>({id:t.networkId,kind:t.kind,isBuck:!!t.isBuck,color:t.color,x:t.group.position.x,y:t.group.position.y,z:t.group.position.z,heading:t.heading??t.group.rotation.y,state:t.state||"WALK",scale:t.group.scale.x,hp:t.hp??t.health??0,maxHp:t.maxHp??t.maxHealth??0}));mt.broadcast({type:"state",gameState:pt,currentRound:so,biome:ze,timeLeft:He,targetVisible:te.isTargetActive(),targetLabel:te.targetLabel||"SHOOT FOR NEXT ROUND!",scores:ye,allPops:Ne,activePlayers:mt.activePlayers,entities:i})}function _v(i){if(mt.isHost)return;pt=i.gameState,so=i.currentRound,He=i.timeLeft,ye={...i.scores},Ne={...i.allPops},i.biome&&i.biome!==ze&&(ze=i.biome,hn.setBiome(ze));let t=`ROUND ${so}/3`;pt==="ROUND_1"?t="R1 TEMPERATE":pt==="BOSS_1"||pt==="BEAR_ATTACK"?t="GRIZZLY ATTACK!":pt==="BONUS_1"?t="BONUS: SQUIRREL/HARE":pt==="INTERMISSION_1"?t="R1 COMPLETE":pt==="ROUND_2"?t="R2 TROPICAL":pt==="BOSS_2"?t="GORILLA ATTACK!":pt==="BONUS_2"?t="BONUS: MONKEY/SNAKE":pt==="INTERMISSION_2"?t="R2 COMPLETE":pt==="ROUND_3"?t="R3 MOUNTAINS":pt==="BOSS_3"?t="YETI ATTACK!":pt==="BONUS_3"?t="BONUS: HAWK/MARMOT":pt==="MATCH_COMPLETE"?t="MATCH COMPLETE":pt==="GAME_OVER"&&(t="GAME OVER"),te.setData({round:t,timeLeft:i.timeLeft,scores:ye,allPops:Ne,score:ye[mt.playerId]||0,pops:Ne[mt.playerId]||0,activePlayers:i.activePlayers,isMultiplayer:!0,roomCode:mt.roomCode,localPlayerId:mt.playerId}),te.setTargetVisible(i.targetVisible,i.targetLabel);const e=new Set(i.entities.map(n=>n.id));i.entities.forEach(n=>{let s=ss.get(n.id);s?(s.targetPos||(s.targetPos=new S),s.targetPos.set(n.x,n.y,n.z),s.targetHeading=n.heading,s.isAlive=!0,n.state&&(s.state=n.state),n.scale&&s.group.scale.setScalar(n.scale),(n.kind==="bear"||n.kind==="gorilla"||n.kind==="yeti")&&s.setHp&&s.setHp(n.hp,n.maxHp)):(n.kind==="bear"?(s=new gu({position:new S(n.x,n.y,n.z),playerCount:mt.activePlayers.length}),s.setHp(n.hp,n.maxHp)):n.kind==="gorilla"?(s=new _u({position:new S(n.x,n.y,n.z),playerCount:mt.activePlayers.length}),s.setHp(n.hp,n.maxHp)):n.kind==="yeti"?(s=new xu({position:new S(n.x,n.y,n.z),playerCount:mt.activePlayers.length}),s.setHp(n.hp,n.maxHp)):n.kind==="buck"||n.kind==="doe"?s=new Hr({isBuck:n.isBuck,position:new S(n.x,n.y,n.z),heading:n.heading,color:n.color,initialState:n.state,biome:"temperate"}):n.kind==="boar"||n.kind==="sow"||n.kind==="stag"||n.kind==="hind"?s=new Hr({isBuck:n.isBuck,position:new S(n.x,n.y,n.z),heading:n.heading,color:n.color,initialState:n.state,biome:"tropical"}):n.kind==="ibex"||n.kind==="ibex_doe"||n.kind==="ram"||n.kind==="ewe"?s=new Hr({isBuck:n.isBuck,position:new S(n.x,n.y,n.z),heading:n.heading,color:n.color,initialState:n.state,biome:"mountain"}):n.kind==="squirrel"?s=new Qa({position:new S(n.x,n.y,n.z),heading:n.heading,color:n.color}):n.kind==="hare"||n.kind==="rabbit"?s=new Cx({position:new S(n.x,n.y,n.z),heading:n.heading,color:n.color}):n.kind==="monkey"?s=new fu({position:new S(n.x,n.y,n.z),heading:n.heading,color:n.color}):n.kind==="snake"?s=new du({position:new S(n.x,n.y,n.z),heading:n.heading,color:n.color}):n.kind==="hawk"||n.kind==="duck"?s=new pu({position:new S(n.x,n.y,n.z),heading:n.heading,color:n.color}):n.kind==="marmot"?s=new mu({position:new S(n.x,n.y,n.z),heading:n.heading,color:n.color}):s=new Qa({position:new S(n.x,n.y,n.z),heading:n.heading,color:n.color}),s.networkId=n.id,s.targetPos=new S(n.x,n.y,n.z),s.targetHeading=n.heading,Ee.add(s.group),_e.push(s),ss.set(n.id,s))}),ss.forEach((n,s)=>{if(!e.has(s)){n.destroy(Ee),ss.delete(s);const r=_e.indexOf(n);r!==-1&&_e.splice(r,1)}})}const Ur=new S,Fs=new In;function xv(){if(!mt.isMultiplayer)return;En.getWorldPosition(Ur),En.getWorldQuaternion(Fs);const i=An.getMuzzleRay(),t={type:"pose",playerId:mt.playerId,head:{p:[Ur.x,Ur.y,Ur.z],q:[Fs.x,Fs.y,Fs.z,Fs.w]},pistol:{p:[i.origin.x,i.origin.y,i.origin.z],aim:[i.direction.x,i.direction.y,i.direction.z]}};mt.isHost?mt.broadcast(t):mt.sendToHost(t)}mt.onStatusChange=(i,t=!1)=>{Ci.textContent=i,Ci.style.color=t?"#ef4444":"#94a3b8"};mt.onPlayersChanged=(i,t)=>{if(dd(t),Qo){const e=i.includes(1);Qo.className=`slot-badge p1 ${e?"":"waiting"}`,Qo.innerHTML=`<span class="dot"></span> P1 (Host) ${e?"Ready":"Open"}`}if(ta){const e=i.includes(2);ta.className=`slot-badge p2 ${e?"":"waiting"}`,ta.innerHTML=`<span class="dot"></span> P2 (Left) ${e?"Ready":"Open"}`}if(ea){const e=i.includes(3);ea.className=`slot-badge p3 ${e?"":"waiting"}`,ea.innerHTML=`<span class="dot"></span> P3 (Right) ${e?"Ready":"Open"}`}te.setData({activePlayers:i,localPlayerId:t,isMultiplayer:mt.isMultiplayer,roomCode:mt.roomCode,scores:ye,allPops:Ne})};mt.onStateSnapshot=i=>_v(i);mt.onShot=i=>pd(i);mt.onFx=i=>fd(i);mt.onPose=i=>{const t=$c.get(i.playerId);t&&t.setPose(i.head,i.pistol)};let Ai=null;function gd(i){const t=i.data&&i.data.handedness;(!Ai||t==="right")&&(Ai=i.target,An.attachToController(Ai))}function _d(i){er(),Ai!==i.target&&(Ai=i.target,An.attachToController(Ai)),md()}Vc.addEventListener("connected",gd);Wc.addEventListener("connected",gd);Vc.addEventListener("selectstart",_d);Wc.addEventListener("selectstart",_d);let Or=null;async function xd(i){if(!navigator.xr)return;if(Or){await Or.end();return}const t={optionalFeatures:["local-floor","bounded-floor","hand-tracking"]};try{const e=await navigator.xr.requestSession(i,t);Or=e;const n=i==="immersive-ar";n?(Oe.setClearColor(0,0),Ee.background=null,hn.setARMode(!0)):(Oe.setClearColor(856343,1),Ee.background=null,hn.setARMode(!1)),e.addEventListener("end",()=>{Or=null,Ai=null,hn.setARMode(!1),An.attachToDesktop(),Ei&&(Ei.style.display="block"),Dr&&(Dr.style.display="flex"),Ci.textContent="WebXR session ended. Returned to desktop mode."}),Ei&&(Ei.style.display="none"),Dr&&(Dr.style.display="none"),await Oe.xr.setSession(e),Oe.xr.setFoveation&&Oe.xr.setFoveation(1),Ci.textContent=`Running in ${n?"AR (Passthrough Gallery)":"VR"} mode on Quest 3.`}catch(e){Ci.textContent=`Failed to start ${i}: ${e.message}`}}async function vv(){if(!navigator.xr){Ci.textContent="Desktop mode (WebXR headset not detected). Aim with mouse, Click to shoot!";return}const[i,t]=await Promise.all([navigator.xr.isSessionSupported("immersive-vr"),navigator.xr.isSessionSupported("immersive-ar")]);od.disabled=!i,ad.disabled=!t,Ci.textContent=i||t?`Ready — AR (Passthrough): ${t?"yes":"no"}, VR: ${i?"yes":"no"}`:"Desktop Preview mode. Aim with mouse, Click to shoot!"}ad.addEventListener("click",()=>xd("immersive-ar"));od.addEventListener("click",()=>xd("immersive-vr"));vv();no.addEventListener("click",()=>{no.classList.add("active"),io.classList.remove("active"),Js.classList.remove("active"),lo.style.display="none",uo.style.display="none",mt.initSolo(),dd(1)});io.addEventListener("click",async()=>{io.classList.add("active"),no.classList.remove("active"),Js.classList.remove("active"),lo.style.display="none";try{const i=await mt.hostRoom();uo.style.display="flex",cd.textContent=i,ld.textContent="You are Player 1 (Host, Center)"}catch(i){console.error("Failed to host room:",i)}});Js.addEventListener("click",()=>{Js.classList.add("active"),no.classList.remove("active"),io.classList.remove("active"),lo.style.display="flex",uo.style.display="none",ho.focus()});async function jc(){const i=ho.value.trim();if(i.length!==4){alert("Please enter a 4-digit Room Code (e.g. 4821)");return}try{const t=await mt.joinRoom(i);uo.style.display="flex",cd.textContent=i,ld.textContent=`Connected as Player ${t} (${t===2?"Left Lane":"Right Lane"})`,lo.style.display="none"}catch(t){alert(`Failed to connect: ${t.message}`)}}hv.addEventListener("click",jc);ho.addEventListener("keydown",i=>{i.key==="Enter"&&jc()});const yv=new URLSearchParams(window.location.search),ca=yv.get("room");ca&&ca.length===4&&(ho.value=ca,Js.click(),jc().catch(i=>console.warn("Auto-join failed:",i)));const bh=new iu,Bs=new at,Mv=new ni(new S(0,0,1),6.5),Th=new S;window.addEventListener("mousemove",i=>{Oe.xr.isPresenting||(Ei&&(Ei.style.left=`${i.clientX}px`,Ei.style.top=`${i.clientY}px`),Bs.x=i.clientX/window.innerWidth*2-1,Bs.y=-(i.clientY/window.innerHeight)*2+1,bh.setFromCamera(Bs,En),bh.ray.intersectPlane(Mv,Th)&&An.setDesktopAim(Th),En.rotation.y=-Bs.x*.28,En.rotation.x=Bs.y*.14)});window.addEventListener("click",i=>{i.target.tagName==="BUTTON"||i.target.tagName==="INPUT"||Oe.xr.isPresenting||md()});window.addEventListener("resize",()=>{En.aspect=window.innerWidth/window.innerHeight,En.updateProjectionMatrix(),Oe.setSize(window.innerWidth,window.innerHeight)});const Eh=new Fp;Oe.setAnimationLoop(()=>{const i=Math.min(Eh.getDelta(),.1),t=Eh.getElapsedTime(),e=pt==="ROUND_1"||pt==="ROUND_2"||pt==="ROUND_3",n=pt==="BOSS_1"||pt==="BOSS_2"||pt==="BOSS_3"||pt==="BEAR_ATTACK",s=pt==="BONUS_1"||pt==="BONUS_2"||pt==="BONUS_3";if(mt.isHost){if(e){He-=i;const o=Math.ceil(He);o<=10&&o>0&&o!==wi&&(Ft.playTick(),wi=o),He<=0?(He=0,pt==="ROUND_1"?aa(1):pt==="ROUND_2"?aa(2):pt==="ROUND_3"&&aa(3)):te.setData({timeLeft:He})}else if(n){const o=zn||qc;if(o&&o.hasReachedCounter){Ft.playBossAttack(o.kind),Ft.playEliminatedBuzzer(),pt="GAME_OVER";let a="MAULED BY THE BEAR!";o.kind==="gorilla"?a="SMASHED BY THE GORILLA!":o.kind==="yeti"&&(a="FROZEN BY THE YETI!"),te.setData({round:"GAME OVER",timeLeft:0,statusText:a,statusColor:"#ef4444"}),te.setTargetVisible(!0,"PLAY AGAIN")}}else if(s){He-=i;const o=Math.ceil(He);if(o<=10&&o>0&&o!==wi&&(Ft.playTick(),wi=o),He<=0){if(He=0,pt==="BONUS_1")pt="INTERMISSION_1",ze="tropical",hn.setBiome("tropical"),Ft.setBiomeAmbience("tropical"),Ft.playRoundComplete(),ls(),te.setData({round:"R1 COMPLETE",timeLeft:0,statusText:"ROUND 1 COMPLETE! SHOOT TARGET FOR ROUND 2: TROPICAL",statusColor:"#4ade80"}),te.setTargetVisible(!0,"ROUND 2: TROPICAL");else if(pt==="BONUS_2")pt="INTERMISSION_2",ze="mountain",hn.setBiome("mountain"),Ft.setBiomeAmbience("mountain"),Ft.playRoundComplete(),ls(),te.setData({round:"R2 COMPLETE",timeLeft:0,statusText:"ROUND 2 COMPLETE! SHOOT TARGET FOR ROUND 3: MOUNTAINS",statusColor:"#4ade80"}),te.setTargetVisible(!0,"ROUND 3: MOUNTAINS");else if(pt==="BONUS_3"){pt="MATCH_COMPLETE",Ft.playRoundComplete(),ls();let a="",c="#4ade80";if(mt.isMultiplayer){let l=-99999,h=[];if(mt.activePlayers.forEach(u=>{const f=ye[u]||0;f>l?(l=f,h=[u]):f===l&&h.push(u)}),h.length>1)a=`TIE GAME! ${l} PTS`;else{const u=h[0],f=qn[u]||qn[1];a=`👑 ${f.label} WINS! ${l} PTS`,c=f.colorCss}}else{const l=parseInt(localStorage.getItem("balloon_buck_high")||"0",10),h=ye[1]||0;h>l&&localStorage.setItem("balloon_buck_high",h.toString()),a=`MATCH COMPLETE! FINAL SCORE: ${h}`}te.setData({round:"MATCH COMPLETE",timeLeft:0,statusText:a,statusColor:c,scores:ye,allPops:Ne}),te.setTargetVisible(!0,"PLAY AGAIN")}}else te.setData({timeLeft:He})}if(e||pt==="IDLE"){ia+=i;const o=_e.filter(a=>a.isAlive&&a.kind!=="bear"&&a.kind!=="gorilla"&&a.kind!=="yeti").length;ia>1.2&&o<fv&&(Yc(!0),ia=0)}else if(s){jr+=i;const o=_e.filter(a=>a.isAlive).length;jr>.25&&o<cc&&(ro(),jr=0)}for(let o=_e.length-1;o>=0;o--){const a=_e[o];a.isAlive||(a.destroy(Ee),_e.splice(o,1),s&&_e.filter(c=>c.isAlive).length<cc&&ro())}const r=hn.getObstacles();for(let o=0;o<_e.length;o++)_e[o].update(i,_e,r);sa+=i,sa>=.05&&(sa=0,gv())}else ss.forEach(r=>{r.targetPos&&(r.group.position.lerp(r.targetPos,.4),r.group.rotation.y=se.lerp(r.group.rotation.y,r.targetHeading,.4)),r.update(i)});ra+=i,ra>=.066&&(ra=0,xv()),$c.forEach(r=>r.update(i)),hn.update(t),dv.update(t),te.update(i),bi.update(i),An.update(i,_e,te.targetHitbox),Oe.render(Ee,En)});
