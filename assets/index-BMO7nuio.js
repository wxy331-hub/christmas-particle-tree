import{S as Wa,C as M,B as rt,a as U,P as xn,I as Va,b as Cs,M as O,c as Ve,A as We,V as Bn,D as is,d as wt,F as ct,G as wo,e as vt,L as hr,f as Ya,g as eo,h as Xa,E as ja,i as Ka,j as $r,O as Za,k as Ur,l as Ja,W as Qa,m as ei,n as ti,o as oi,p as si}from"./three-DuN4NNtS.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const r of n)if(r.type==="childList")for(const i of r.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&s(i)}).observe(document,{childList:!0,subtree:!0});function o(n){const r={};return n.integrity&&(r.integrity=n.integrity),n.referrerPolicy&&(r.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?r.credentials="include":n.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function s(n){if(n.ep)return;n.ep=!0;const r=o(n);fetch(n.href,r)}})();const Uo=5,Ue=[{id:"orbit",index:0,title:"星际轨道",subtitle:"银紫星环沿长轴舒展，光束穿过层层轨道",badgeLabel:"星轨",durationSeconds:Uo,backdrop:"night",accentHex:"#7BE8FF",secondaryHex:"#EEF9FF"},{id:"rose",index:1,title:"永生玫瑰",subtitle:"粉白玫瑰聚成一束，在细线展框中缓缓转动",badgeLabel:"玫瑰",durationSeconds:Uo,backdrop:"night",accentHex:"#FF5C8A",secondaryHex:"#FFE4EC"},{id:"castle",index:2,title:"星尘城堡",subtitle:"梦幻散景对焦成塔，白蓝流星绕尖顶盘旋飞升",badgeLabel:"城堡",durationSeconds:Uo,backdrop:"night",accentHex:"#9BD8FF",secondaryHex:"#E9D5FF"},{id:"umbrella",index:3,title:"浮梦花伞",subtitle:"云边珠链轻摇，八尾粉金灵鱼伴花伞乘云升空",badgeLabel:"花伞",durationSeconds:Uo,accentHex:"#FF9EC7",secondaryHex:"#F3E8FF"},{id:"heart",index:4,title:"心海流光",subtitle:"钻白立体心形搏动，薄纱流光汇入翻涌心海",badgeLabel:"心海",durationSeconds:Uo,accentHex:"#FFFFFF",secondaryHex:"#FFD4EA"}];function ni(e){return Ue.some(t=>t.id===e)}function Ye(e){return Ue.find(t=>t.id===e)??Ue[0]}const Ms={high:{tier:"high",foliageCount:14e3,ribbonCount:7500,vortexCount:13500,snowCount:280,starfieldCount:760,stagePointCount:15e3,maxDpr:1.75},balanced:{tier:"balanced",foliageCount:8e3,ribbonCount:4800,vortexCount:7e3,snowCount:170,starfieldCount:420,stagePointCount:9600,maxDpr:1.4},lite:{tier:"lite",foliageCount:3600,ribbonCount:2400,vortexCount:3200,snowCount:90,starfieldCount:220,stagePointCount:5200,maxDpr:1}},so={"douyin-rose-gold":{id:"douyin-rose-gold",name:"原片樱粉流金",description:"极光夜空下的浅玫瑰粉与银白树身、粉白螺旋丝带与暖金漩涡星盘",isDefault:!0,backgroundHex:"#132342",auroraSkyTopHex:"#122140",auroraSkyHorizonHex:"#234B61",auroraBandPrimaryHex:"#3CE8C5",auroraBandSecondaryHex:"#D978FF",auroraBandAccentHex:"#F7A8CE",headlineColor:"#FFF2F7",headlineGlowPrimary:"rgba(242, 155, 194, 0.52)",headlineGlowSecondary:"rgba(60, 232, 197, 0.24)",swatchColors:["#F6A8C9","#3CE8C5","#F4BE62"],foliagePalette:["#F3A7C6","#F8EFF4","#F4D69B"],ribbonCoreHex:"#FFF7FB",ribbonHaloHex:"#F19AC2",starCoreHex:"#FFFDF2",starCoronaHex:"#FFD56B",vortexPalette:["#F4BC5E","#FFE29E","#EB9EC2"],snowPalette:["#F7FCFF","#FAD9E8"]},"midnight-amber":{id:"midnight-amber",name:"极夜流金琥珀",description:"翡绿暮紫极光映衬暖香槟金树身、流金丝带与琥珀同心星环",isDefault:!1,backgroundHex:"#14223D",auroraSkyTopHex:"#13203A",auroraSkyHorizonHex:"#24475B",auroraBandPrimaryHex:"#43DC9C",auroraBandSecondaryHex:"#A47DFF",auroraBandAccentHex:"#FFD685",headlineColor:"#FFF7E8",headlineGlowPrimary:"rgba(245, 194, 107, 0.48)",headlineGlowSecondary:"rgba(67, 220, 156, 0.22)",swatchColors:["#FFD88A","#43DC9C","#D98A36"],foliagePalette:["#F7D794","#FFF8EB","#E5A952"],ribbonCoreHex:"#FFF9E6",ribbonHaloHex:"#F5C469",starCoreHex:"#FFFDF5",starCoronaHex:"#FFCA57",vortexPalette:["#E89F3C","#FFE08A","#C97A3E"],snowPalette:["#FFF9EC","#DCEFFF"]},"aurora-snow":{id:"aurora-snow",name:"初雪极光银蓝",description:"冰川青绿极光搭配冰晶银蓝树身、月白流光丝带与冷银星盘",isDefault:!1,backgroundHex:"#0F213D",auroraSkyTopHex:"#0E1F3B",auroraSkyHorizonHex:"#1F4F68",auroraBandPrimaryHex:"#4FF6DA",auroraBandSecondaryHex:"#67ACFF",auroraBandAccentHex:"#B79CFF",headlineColor:"#F2F9FF",headlineGlowPrimary:"rgba(143, 211, 255, 0.50)",headlineGlowSecondary:"rgba(79, 246, 218, 0.26)",swatchColors:["#9AD8FF","#4FF6DA","#B79CFF"],foliagePalette:["#A8DFFF","#F4FAFF","#C9B8FF"],ribbonCoreHex:"#F8FDFF",ribbonHaloHex:"#8FD3FF",starCoreHex:"#FFFFFF",starCoronaHex:"#9BE2FF",vortexPalette:["#88D4F7","#E6F6FF","#B79CFF"],snowPalette:["#F4FAFF","#C2EBFF"]}};so["douyin-rose-gold"],so["midnight-amber"],so["aurora-snow"];function ls(e){return e==="douyin-rose-gold"||e==="midnight-amber"||e==="aurora-snow"}const Ps=10,K=Math.PI*2;function ri(e){const s=((Number.isFinite(e)?e:0)%Ps+Ps)%Ps/Ps,n=s*K;return{progress:s,phase:n,treeRotationY:n,vortexRotationY:n,starPulse:.94+.06*Math.sin(n*2)}}class ai{accumulatedSeconds=0;lastTimestampMs=null;playing=!0;constructor(t=0,o=!0){this.accumulatedSeconds=t,this.playing=o}isPlaying(){return this.playing}pause(t){if(this.playing&&t!==void 0&&this.lastTimestampMs!==null){const o=Math.max(0,(t-this.lastTimestampMs)/1e3);this.accumulatedSeconds+=Math.min(o,.25)}this.playing=!1,this.lastTimestampMs=null}resume(t){this.playing||(this.playing=!0,this.lastTimestampMs=t??null)}seek(t){this.accumulatedSeconds=t,this.lastTimestampMs=null}tick(t){if(!this.playing)return this.lastTimestampMs=null,this.accumulatedSeconds;if(this.lastTimestampMs===null)return this.lastTimestampMs=t,this.accumulatedSeconds;const o=Math.max(0,(t-this.lastTimestampMs)/1e3),s=Math.min(o,.25);return this.accumulatedSeconds+=s,this.lastTimestampMs=t,this.accumulatedSeconds}getSeconds(){return this.accumulatedSeconds}}class ii{warmupMs;windowMs;p95ThresholdMs;elapsedWarmupMs=0;windowElapsedMs=0;samples=[];consecutiveSlowWindows=0;constructor(t=3e3,o=2e3,s=35){this.warmupMs=t,this.windowMs=o,this.p95ThresholdMs=s}recordFrame(t){if(!Number.isFinite(t)||t<=0||t>250)return!1;if(this.elapsedWarmupMs<this.warmupMs)return this.elapsedWarmupMs+=t,!1;if(this.samples.push(t),this.windowElapsedMs+=t,this.windowElapsedMs<this.windowMs)return!1;const o=[...this.samples].sort((r,i)=>r-i),s=Math.min(o.length-1,Math.floor(o.length*.95)),n=o[s]??0;return this.samples=[],this.windowElapsedMs=0,n>this.p95ThresholdMs?this.consecutiveSlowWindows+=1:this.consecutiveSlowWindows=0,this.consecutiveSlowWindows>=2?(this.consecutiveSlowWindows=0,!0):!1}reset(){this.samples=[],this.windowElapsedMs=0,this.consecutiveSlowWindows=0}}const Fe={baseRadius:2,treeHeight:5.6,baseY:.14,ribbonTurns:4.75,starOuterRadius:.44,starInnerRadius:.175,darkGapOuterFactor:1.16,primaryRingFactors:[1.3,1.58,1.88],outerTailMaxFactor:4.35};function Bs(){return Fe.baseY+Fe.treeHeight+.08}function xt(e){let t=e>>>0;return()=>{t=t+1831565813|0;let o=Math.imul(t^t>>>15,1|t);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296}}function vo(e){const t=Math.max(1e-7,e()),o=e();return Math.sqrt(-2*Math.log(t))*Math.cos(K*o)}function Nr(e){const t=Math.min(1,Math.max(0,e));if(t>=1)return 0;const o=Math.pow(1-t,1.06),s=1+.022*(1-t)*Math.sin(K*Fe.ribbonTurns*t);return Fe.baseRadius*o*s}function bn(e,t=0){const o=Math.min(1,Math.max(0,e)),s=K*Fe.ribbonTurns*o+t,n=1.02*Nr(o),r=Math.cos(s),i=Math.sin(s),a=o>.92?(o-.92)/.08:0,l=Fe.baseY+Fe.treeHeight*o+.08*a;return{u:o,theta:s,x:n*r,y:l,z:n*i,nx:r,nz:i}}function li(e=1024){const t=new Float32Array(e+1);let o=bn(0),s=0;for(let i=1;i<=e;i++){const a=i/e,l=bn(a),c=l.x-o.x,u=l.y-o.y,h=l.z-o.z;s+=Math.hypot(c,u,h),t[i]=s,o=l}const n=new Float32Array(e+1);let r=0;for(let i=0;i<=e;i++){const a=i/e*s;for(;r<e&&(t[r+1]??s)<a;)r++;const l=t[r]??0,c=t[r+1]??s,u=c>l?(a-l)/(c-l):0;n[i]=Math.min(1,(r+u)/e)}return n[e]=1,n}function ci(e,t,o,s,n=.045){const r=Math.min(1,Math.max(0,t));if(r>=1)return 1;if(r<=0)return 0;const i=Math.min(1,Math.max(0,e)),a=Math.max(1e-4,s-o-n),l=o+a*i,c=l+n,u=Math.min(1,Math.max(0,(r-l)/Math.max(1e-5,c-l)));return u*u*(3-2*u)}function zn(e,t,o,s,n=!1){const r=t.length/3,i=xt(s),a=new Float32Array(r*3),l=new Float32Array(r*3),c=new Float32Array(r),u=6;for(let h=0;h<r;h++){const d=t[h*3]??0;t[h*3+1];const b=t[h*3+2]??0,x=o[h]??.5,T=Math.atan2(b,d),P=h%u,F=P/u*K+.24,I=T*.35+F*.65+(i()-.5)*.55,V=n?3.8+i()*3.8:3.3+i()*3.9,L=n?.35+i()*4.8:.9+x*3.6+(i()-.35)*2.1;a[h*3]=Math.cos(I)*V,a[h*3+1]=L,a[h*3+2]=Math.sin(I)*V*.88;const j=I+Math.PI*.5,z=.55+i()*.95,de=n?1.15+i()*1.45:1.35+(1-x*.35)*1.3+i()*.85;l[h*3]=Math.cos(j)*z,l[h*3+1]=de,l[h*3+2]=Math.sin(j)*z;const _=n?.12+x*.12:(1-x)*.16;c[h]=Math.min(.28,Math.max(0,_+P%3*.03+i()*.05))}e.setAttribute("aScatterTarget",new U(a,3)),e.setAttribute("aScatterArc",new U(l,3)),e.setAttribute("aScatterDelay",new U(c,1))}function ui(e,t,o){const s=xt(o^439041101),n=new Float32Array(e*3),r=new Float32Array(e*3),i=new Float32Array(e),a=new Float32Array(e),l=new Float32Array(e),c=new Float32Array(e),u=new Float32Array(e),h=new Float32Array(e*2),d=new M(t.foliagePalette[0]),b=new M(t.foliagePalette[1]),x=new M(t.foliagePalette[2]),T=new M;for(let F=0;F<e;F++){const I=F%3!==0,V=(F+s())/e,L=I?1-Math.sqrt(1-V):1-Math.cbrt(1-V),j=Nr(L),z=I?j*(.86+.16*s()):j*Math.sqrt(s())*.85,de=s()*K,_=Math.cos(de),f=Math.sin(de);n[F*3]=z*_,n[F*3+1]=Fe.baseY+Fe.treeHeight*L,n[F*3+2]=z*f,u[F]=L,h[F*2]=_,h[F*2+1]=f;const S=s();S<.45?T.copy(d):S<.8?T.copy(b):T.copy(x),T.offsetHSL((s()-.5)*.02,0,(s()-.5)*.08),r[F*3]=T.r,r[F*3+1]=T.g,r[F*3+2]=T.b;const w=s()<.018;c[F]=w?1:0,i[F]=w?15+s()*11:4.2+s()*4.8,a[F]=s()*K,l[F]=1+Math.floor(s()*3)}const P=new rt;return P.setAttribute("position",new U(n,3)),P.setAttribute("aColor",new U(r,3)),P.setAttribute("aSize",new U(i,1)),P.setAttribute("aPhase",new U(a,1)),P.setAttribute("aFreq",new U(l,1)),P.setAttribute("aBokeh",new U(c,1)),P.setAttribute("aHeightU",new U(u,1)),P.setAttribute("aNormalXZ",new U(h,2)),zn(P,n,u,o^826366246,!1),P}function di(e,t,o){const s=xt(o^1597463007),n=li(1024),r=n.length-1,i=new Float32Array(e*3),a=new Float32Array(e*3),l=new Float32Array(e),c=new Float32Array(e),u=new Float32Array(e),h=new Float32Array(e),d=new Float32Array(e),b=new Float32Array(e*2),x=new M(t.ribbonCoreHex),T=new M(t.ribbonHaloHex),P=new M;for(let I=0;I<e;I++){const V=I===e-1?1:(I+s())/e,L=V*r,j=Math.min(r,Math.floor(L)),z=Math.min(r,j+1),de=L-j,_=I===e-1?1:(n[j]??0)*(1-de)+(n[z]??1)*de,f=bn(_,.35),S=Math.pow(1-_,.92),w=vo(s)*.048*Fe.baseRadius*S,y=vo(s)*.055*Fe.baseRadius*S;i[I*3]=f.x+f.nx*w,i[I*3+1]=f.y+y,i[I*3+2]=f.z+f.nz*w,b[I*2]=f.nx,b[I*2+1]=f.nz,h[I]=_,d[I]=V;const g=Math.min(1,Math.hypot(w,y)/Math.max(1e-4,.09*Fe.baseRadius*Math.max(.08,S)));P.copy(x).lerp(T,g*.72),a[I*3]=P.r,a[I*3+1]=P.g,a[I*3+2]=P.b;const R=s()<.05;l[I]=R?13+s()*7:5.4+(1-g)*4.4+s()*2.2,c[I]=s()*K,u[I]=1+Math.floor(s()*3)}const F=new rt;return F.setAttribute("position",new U(i,3)),F.setAttribute("aColor",new U(a,3)),F.setAttribute("aSize",new U(l,1)),F.setAttribute("aPhase",new U(c,1)),F.setAttribute("aFreq",new U(u,1)),F.setAttribute("aRibbonU",new U(h,1)),F.setAttribute("aRibbonArc",new U(d,1)),F.setAttribute("aNormalXZ",new U(b,2)),zn(F,i,h,o^655894552,!1),F}function fi(e,t,o){const s=xt(o^2654435769),n=Fe.baseRadius,r=new Float32Array(e*3),i=new Float32Array(e*3),a=new Float32Array(e),l=new Float32Array(e),c=new Float32Array(e),u=new Float32Array(e),h=new M(t.vortexPalette[0]),d=new M(t.vortexPalette[1]),b=new M(t.vortexPalette[2]),x=new M,T=Fe.primaryRingFactors,P=[.068,.082,.105],F=Fe.darkGapOuterFactor,I=Fe.outerTailMaxFactor;for(let L=0;L<e;L++){const j=L%10;let z;j<2?z=T[0]+vo(s)*P[0]:j<4?z=T[1]+vo(s)*P[1]:j<6?z=T[2]+vo(s)*P[2]:(z=1.92+-Math.log(1-s()*.94)/2.25*2.4,z+=.045*Math.sin(z*9.5)),z<F&&(z=F+Math.abs(z-F)*.65),z=Math.min(I,z);const de=z*n;u[L]=Math.min(1,Math.max(0,(z-F)/(I-F)));let _=s()*K;const f=2*(_+1.25*z);_+=.14*Math.sin(f);const S=Math.max(.22,1-(z-1.2)/3.6),w=vo(s)*.024*n*(.6+.4*S);r[L*3]=de*Math.cos(_),r[L*3+1]=w,r[L*3+2]=de*Math.sin(_);const y=s();y<.52?x.copy(h):y<.83?x.copy(d):x.copy(b),x.multiplyScalar(.72+.35*S),i[L*3]=x.r,i[L*3+1]=x.g,i[L*3+2]=x.b;const g=s()<.03;a[L]=(g?10.5+s()*5.5:3.8+s()*4.2)*(.68+.32*S),l[L]=s()*K,c[L]=1+Math.floor(s()*3)}const V=new rt;return V.setAttribute("position",new U(r,3)),V.setAttribute("aColor",new U(i,3)),V.setAttribute("aSize",new U(a,1)),V.setAttribute("aPhase",new U(l,1)),V.setAttribute("aFreq",new U(c,1)),V.setAttribute("aRingOrder",new U(u,1)),zn(V,r,u,o^370672441,!0),V}function hi(e,t,o){const s=xt(o^1369960929),n=new Float32Array(e*3),r=new Float32Array(e*3),i=new Float32Array(e),a=new Float32Array(e),l=new M(t.snowPalette[0]),c=new M(t.snowPalette[1]),u=new M;for(let d=0;d<e;d++)n[d*3]=(s()-.5)*32,n[d*3+1]=-2.2+s()*15.5,n[d*3+2]=-5.5-s()*15,i[d]=2.2+s()*3.4,a[d]=s()*K,u.copy(s()<.72?l:c),r[d*3]=u.r,r[d*3+1]=u.g,r[d*3+2]=u.b;const h=new rt;return h.setAttribute("position",new U(n,3)),h.setAttribute("aColor",new U(r,3)),h.setAttribute("aSize",new U(i,1)),h.setAttribute("aPhase",new U(a,1)),h}function pi(e,t,o){const s=xt(o^668265261),n=new xn(1,1),r=new Va;r.index=n.index,r.setAttribute("position",n.getAttribute("position")),r.setAttribute("uv",n.getAttribute("uv")),r.instanceCount=e;const i=new Float32Array(e*3),a=new Float32Array(e*4),l=new Float32Array(e),c=new Float32Array(e*3),u=new M(t.snowPalette[0]),h=new M(t.snowPalette[1]),d=new M("#F8FDFF"),b=new M;for(let x=0;x<e;x++){const T=x<Math.ceil(e*.34);i[x*3]=(s()-.5)*(T?13.5:19.5),i[x*3+1]=s(),i[x*3+2]=T?1.5+s()*5.8:-4.5+s()*7.5;const P=i[x*3+1]??0,F=.16+s()*.36,I=T?.24+s()*.16:.13+s()*.12,L=(s()<.5?-1:1)*(1+Math.floor(s()*2));a[x*4]=P,a[x*4+1]=F,a[x*4+2]=I,a[x*4+3]=L,l[x]=s()*K,b.copy(s()<.65?d:s()<.5?u:h),c[x*3]=b.r,c[x*3+1]=b.g,c[x*3+2]=b.b}return r.setAttribute("aSnowOrigin",new Cs(i,3)),r.setAttribute("aSnowParams",new Cs(a,4)),r.setAttribute("aSnowPhase",new Cs(l,1)),r.setAttribute("aSnowColor",new Cs(c,3)),n.dispose(),r}function mi(e=Fe.starOuterRadius,t=Fe.starInnerRadius){const o=new Wa,s=5;for(let n=0;n<s*2;n++){const r=n%2===0?e:t,i=Math.PI/2+n*Math.PI/s,a=Math.cos(i)*r,l=Math.sin(i)*r;n===0?o.moveTo(a,l):o.lineTo(a,l)}return o.closePath(),o}function pr(e,t,o=38){const s=Math.max(240,e),n=Math.max(240,t),r=s/n,i=O.degToRad(27),a=Math.PI/2-i,l=O.degToRad(o*.5),c=Math.atan(Math.tan(l)*r),u=Bs()+Fe.starOuterRadius*1.45,h=r<.78?2.35:2.25,b=(u-h)/.66/Math.tan(l),T=Fe.baseRadius*1.72/.86/Math.tan(c),P=Math.max(b,T,12.8);return{fovDeg:o,pitchRad:i,polarRad:a,distance:P,targetY:h}}const gs=`
precision highp float;

varying vec3 vColor;
varying float vAlpha;
varying float vBokeh;

void main() {
  if (vAlpha <= 0.001) discard;
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered) * 2.0;
  if (dist > 1.0) discard;

  float core = exp(-dist * dist * mix(13.0, 4.2, vBokeh));
  float halo = exp(-dist * dist * mix(3.4, 1.85, vBokeh)) * mix(0.46, 0.78, vBokeh);
  float edgeMask = 1.0 - smoothstep(0.70, 1.0, dist);

  float intensity = (core + halo) * edgeMask;
  vec3 finalColor = vColor * (0.85 + core * 0.55);

  gl_FragColor = vec4(finalColor * intensity * vAlpha, intensity * vAlpha);
}
`,Dn=`
uniform float uScatter;
uniform float uScatterDim;
uniform float uScatterAspectScale;
uniform float uReformWave;
uniform vec2 uWindOffset;

attribute vec3 aScatterTarget;
attribute vec3 aScatterArc;
attribute float aScatterDelay;

vec3 evaluatePetalScatter(vec3 basePos, float orderHint, out float rippleBoost) {
  rippleBoost = 0.0;
  if (uReformWave > 0.001) {
    float waveFront = abs(orderHint - uReformWave);
    rippleBoost = exp(-waveFront * waveFront * 42.0) * sin(uReformWave * 3.14159265);
  }
  if (uScatter <= 0.0001) {
    return basePos;
  }
  float d = clamp(aScatterDelay, 0.0, 0.45);
  float u = smoothstep(d, 1.0, clamp(uScatter, 0.0, 1.0));
  float parabola = 4.0 * u * (1.0 - u);

  vec3 target = vec3(
    aScatterTarget.x * uScatterAspectScale,
    aScatterTarget.y,
    aScatterTarget.z * uScatterAspectScale
  );
  vec3 arc = vec3(
    aScatterArc.x * uScatterAspectScale,
    aScatterArc.y,
    aScatterArc.z * uScatterAspectScale
  );

  vec3 pos = mix(basePos, target, u) + parabola * arc;
  // Gentle floating breeze & palm wind sway while scattered
  float floatWave = sin(uPhase * 1.4 + aPhase) * 0.14 * u;
  pos.x += uWindOffset.x * u * 0.85 + cos(uPhase + aPhase) * 0.08 * u;
  pos.y += floatWave + uWindOffset.y * u * 0.55;
  return pos;
}
`;function gi(e){return new Ve({uniforms:{uPhase:{value:0},uAspect:{value:1},uSkyTop:{value:new M(e.auroraSkyTopHex)},uSkyMid:{value:new M(e.backgroundHex)},uSkyHorizon:{value:new M(e.auroraSkyHorizonHex)},uAuroraPrimary:{value:new M(e.auroraBandPrimaryHex)},uAuroraSecondary:{value:new M(e.auroraBandSecondaryHex)},uAuroraAccent:{value:new M(e.auroraBandAccentHex)},uStageDim:{value:0},uNightBackdrop:{value:0},uAuroraBoost:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = position.xy * 0.5 + 0.5;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,fragmentShader:`
      precision highp float;

      uniform float uPhase;
      uniform float uAspect;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyMid;
      uniform vec3 uSkyHorizon;
      uniform vec3 uAuroraPrimary;
      uniform vec3 uAuroraSecondary;
      uniform vec3 uAuroraAccent;
      uniform float uStageDim;
      uniform float uNightBackdrop;
      uniform float uAuroraBoost;

      varying vec2 vUv;

      float curtainWave(vec2 uv, float h1, float h2, float freq, float offset) {
        float sx = uv.x * freq + offset;
        return sin(sx + uPhase * h1) * 0.55 +
               sin(sx * 2.13 - uPhase * h2) * 0.30 +
               cos(sx * 3.7 + uPhase * h1) * 0.15;
      }

      void main() {
        // Luminous twilight polar gradient (seamless 10s periodic via integer harmonics of uPhase)
        float h = clamp(vUv.y, 0.0, 1.0);
        vec3 sky = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.52, h));
        sky = mix(sky, uSkyTop, smoothstep(0.48, 1.0, h));

        float horizonGlow = exp(-pow((h - 0.08) * 4.2, 2.0)) * 0.20;
        sky += uAuroraPrimary * horizonGlow * 0.45;

        vec2 p = vec2((vUv.x - 0.5) * max(0.82, min(1.45, uAspect)), vUv.y);
        float arch1 = 0.64 + 0.09 * curtainWave(p, 1.0, 2.0, 3.2, 0.4) - p.x * p.x * 0.12;
        float dist1 = h - arch1;
        float band1 = smoothstep(-0.09, 0.015, dist1) * exp(-max(0.0, dist1) * 5.8);
        float striations1 = 0.62 + 0.38 * sin(p.x * 26.0 + sin(h * 9.0 + uPhase) * 2.2 - uPhase * 2.0);

        float arch2 = 0.74 + 0.08 * curtainWave(p, -1.0, -2.0, 2.6, 2.1) + p.x * p.x * 0.05;
        float dist2 = h - arch2;
        float band2 = smoothstep(-0.11, 0.02, dist2) * exp(-max(0.0, dist2) * 5.0);
        float striations2 = 0.65 + 0.35 * cos(p.x * 19.0 - uPhase + h * 6.0);

        float arch3 = 0.50 + 0.07 * curtainWave(p, 1.0, 1.0, 4.1, 4.2);
        float wingMask = smoothstep(0.12, 0.48, abs(p.x));
        float dist3 = h - arch3;
        float band3 = smoothstep(-0.08, 0.02, dist3) * exp(-max(0.0, dist3) * 6.5) * wingMask;

        vec3 aurora =
          uAuroraPrimary * (band1 * striations1 * 0.48) +
          uAuroraSecondary * (band2 * striations2 * 0.38) +
          uAuroraAccent * (band3 * 0.28);

        aurora *= (1.0 + uAuroraBoost * 0.55);

        // Contrast protection behind central tree crown & greeting area
        vec2 treeFocus = vec2((vUv.x - 0.5) * 1.65, (vUv.y - 0.48) * 1.25);
        float centerAttenuation = mix(0.54, 1.0, smoothstep(0.14, 0.68, length(treeFocus)));
        // Extra calm behind top-left greeting card text
        vec2 textZone = vec2((vUv.x - 0.18) * 2.1, (vUv.y - 0.84) * 2.8);
        float textCalm = mix(0.60, 1.0, smoothstep(0.15, 0.85, length(textZone)));

        vec3 color = sky + aurora * centerAttenuation * textCalm;

        // Stage dim for dramatic dark-to-light opening in Scene 5 (Flowing Heart)
        float stageSpot = 1.0 - smoothstep(0.10, 0.78, length(vec2((vUv.x - 0.5) * 1.3, vUv.y - 0.48)));
        color *= (1.0 - uStageDim * stageSpot * 0.52);

        vec2 distanceFromCenter = (vUv - vec2(0.5, 0.55)) * vec2(min(uAspect, 1.6), 1.0);
        float vignette = 1.0 - smoothstep(0.0, 0.84, length(distanceFromCenter));
        vec3 night = mix(vec3(0.064, 0.067, 0.078), vec3(0.121, 0.122, 0.139), vignette);
        gl_FragColor = vec4(mix(color, night, uNightBackdrop), 1.0);
      }
    `,depthTest:!1,depthWrite:!1})}function vi(e){return new Ve({uniforms:{uVisibility:{value:1},uPhase:{value:0},uPixelRatio:{value:e},uScaleFactor:{value:1}},vertexShader:`
      uniform float uVisibility;
      uniform float uPhase;
      uniform float uPixelRatio;
      uniform float uScaleFactor;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vColor = aColor;
        vAlpha = (0.50 + 0.50 * sin(2.0 * uPhase + aPhase)) * 0.76 * uVisibility;
        vBokeh = 0.0;

        float pointSize = aSize * uPixelRatio * uScaleFactor * (12.5 / max(2.0, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 1.0, 18.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:gs,transparent:!0,depthWrite:!1,blending:We})}function yi(){return new Ve({uniforms:{uProgress:{value:0},uPhase:{value:0},uReveal:{value:1},uCenterClear:{value:0},uVisibility:{value:1}},vertexShader:`
      uniform float uProgress;
      uniform float uPhase;
      uniform float uReveal;
      uniform float uCenterClear;
      uniform float uVisibility;

      attribute vec3 aSnowOrigin;
      attribute vec4 aSnowParams; // [fallSeed, swayAmp, worldSize, spinHarmonic]
      attribute float aSnowPhase;
      attribute vec3 aSnowColor;

      varying vec2 vFlakeUv;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float fallSeed = aSnowParams.x;
        float swayAmp = aSnowParams.y;
        float worldSize = aSnowParams.z;
        float spinHarmonic = aSnowParams.w;

        float h = fract(fallSeed + uProgress);
        vec3 center = vec3(
          aSnowOrigin.x + sin(uPhase + aSnowPhase) * swayAmp,
          9.6 - h * 11.8,
          aSnowOrigin.z + cos(uPhase + aSnowPhase * 0.8) * swayAmp * 0.65
        );

        float angle = aSnowPhase + uPhase * spinHarmonic;
        float c = cos(angle);
        float s = sin(angle);
        vec2 rotated = vec2(
          position.x * c - position.y * s,
          position.x * s + position.y * c
        ) * worldSize;

        // Camera-facing billboard vectors from viewMatrix
        vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 worldPos = center + camRight * rotated.x + camUp * rotated.y;

        float fadeIn = smoothstep(0.0, 0.10, h);
        float fadeOut = 1.0 - smoothstep(0.86, 1.0, h);
        float snowReveal = mix(0.38, 1.0, clamp(uReveal, 0.0, 1.0));

        // During 5-scene showcase playback, gently thin foreground snow right over center stage
        float centerDist = length(vec2(center.x * 0.42, (center.y - 2.6) * 0.36));
        float stageClear = mix(1.0, mix(0.34, 1.0, smoothstep(0.45, 1.45, centerDist)), uCenterClear);

        vFlakeUv = (uv - 0.5) * 2.0;
        vColor = aSnowColor;
        vAlpha = fadeIn * fadeOut * snowReveal * stageClear * 0.92 * uVisibility;

        gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
      }
    `,fragmentShader:`
      precision highp float;

      varying vec2 vFlakeUv;
      varying vec3 vColor;
      varying float vAlpha;

      float sdSegment(vec2 p, vec2 a, vec2 b) {
        vec2 pa = p - a;
        vec2 ba = b - a;
        float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
        return length(pa - ba * h);
      }

      void main() {
        if (vAlpha <= 0.002) discard;
        float r = length(vFlakeUv);
        if (r > 1.0) discard;

        // Fold polar angle into a symmetric 60-degree (PI / 3) crystal sector
        const float SECTOR = 1.04719755; // PI / 3
        float ang = atan(vFlakeUv.y, vFlakeUv.x);
        float folded = mod(ang + SECTOR * 0.5, SECTOR) - SECTOR * 0.5;
        vec2 q = vec2(cos(folded), abs(sin(folded))) * r;

        // 1. Primary hexagonal crystal shaft
        float dMain = sdSegment(q, vec2(0.0, 0.0), vec2(0.86, 0.0)) - 0.036;

        // 2. Inner hexagonal core plate edge (60-deg normal)
        float dHexRing = abs(dot(q, vec2(0.8660254, 0.5)) - 0.20) - 0.024;
        dHexRing = max(dHexRing, r - 0.25);

        // 3. First pair of 60-degree dendritic side branches
        float dBranch1 = sdSegment(q, vec2(0.36, 0.0), vec2(0.53, 0.255)) - 0.028;

        // 4. Second pair of 60-degree dendritic side branches
        float dBranch2 = sdSegment(q, vec2(0.60, 0.0), vec2(0.73, 0.19)) - 0.024;

        // 5. Delicate crystal tip prong
        float dTip = sdSegment(q, vec2(0.75, 0.0), vec2(0.83, 0.085)) - 0.020;

        float d = min(dMain, min(dHexRing, min(dBranch1, min(dBranch2, dTip))));

        float aa = max(0.018, fwidth(d) * 1.15);
        float crystalBody = 1.0 - smoothstep(-aa * 0.35, aa, d);
        float softFrostHalo = exp(-max(0.0, d) * 14.0) * 0.28 * (1.0 - smoothstep(0.72, 1.0, r));
        float centerGem = exp(-r * r * 36.0) * 0.42;

        float alpha = clamp(crystalBody + softFrostHalo + centerGem, 0.0, 1.0) * vAlpha;
        if (alpha <= 0.004) discard;

        vec3 icyCol = mix(vColor, vec3(1.0), clamp(crystalBody * 0.55 + centerGem, 0.0, 1.0));
        gl_FragColor = vec4(icyCol * alpha, alpha);
      }
    `,transparent:!0,depthWrite:!1,blending:We,side:is})}function Si(e,t="#FFE29E"){return new Ve({uniforms:{uPhase:{value:0},uPixelRatio:{value:e},uScaleFactor:{value:1},uReveal:{value:1},uNebulaSpread:{value:0},uScatter:{value:0},uScatterDim:{value:1},uScatterAspectScale:{value:1},uReformWave:{value:0},uWindOffset:{value:new Bn(0,0)},uCrestColor:{value:new M(t)}},vertexShader:`
      uniform float uPhase;
      uniform float uPixelRatio;
      uniform float uScaleFactor;
      uniform float uReveal;
      uniform float uNebulaSpread;
      uniform vec3 uCrestColor;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aFreq;
      attribute float aBokeh;
      attribute float aHeightU;
      attribute vec2 aNormalXZ;

      ${Dn}

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        float t0 = 0.12 + (0.82 - 0.12 - 0.055) * aHeightU;
        float m = uReveal >= 0.9999 ? 1.0 : smoothstep(t0, t0 + 0.055, uReveal);
        float crest = 4.0 * m * (1.0 - m);

        vec3 basePos = position;
        float radialScale = mix(0.18, 1.0, m) * (1.0 + uNebulaSpread * 0.08 * (0.4 + 0.6 * (1.0 - aHeightU)));
        basePos.xz *= radialScale;
        basePos.y = mix(max(0.14, position.y - 0.42), position.y, m);

        float rippleBoost = 0.0;
        vec3 localPos = evaluatePetalScatter(basePos, aHeightU, rippleBoost);

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vec4 mvPosition = viewMatrix * worldPos;

        vec3 worldNormal = normalize((modelMatrix * vec4(aNormalXZ.x, 0.18, aNormalXZ.y, 0.0)).xyz);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        float facing = clamp(dot(worldNormal, viewDir) * 0.5 + 0.5, 0.0, 1.0);
        float depthShade = mix(0.58, 1.14, facing);

        float twinkle = 0.82 + 0.18 * sin(aFreq * uPhase + aPhase);
        vColor = aColor * depthShade + uCrestColor * (crest * 0.65 + rippleBoost * 0.85);
        vAlpha = twinkle * mix(0.86, 0.55, aBokeh) * m * uScatterDim;
        vBokeh = aBokeh;

        float pointSize = aSize * (1.0 + crest * 0.28 + rippleBoost * 0.30) * uPixelRatio * uScaleFactor * (13.5 / max(1.5, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 0.0, 48.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:gs,transparent:!0,depthWrite:!1,blending:We})}function wi(e,t="#FFF8F0"){return new Ve({uniforms:{uPhase:{value:0},uPixelRatio:{value:e},uScaleFactor:{value:1},uReveal:{value:1},uNebulaSpread:{value:0},uScatter:{value:0},uScatterDim:{value:1},uScatterAspectScale:{value:1},uReformWave:{value:0},uWindOffset:{value:new Bn(0,0)},uCrestColor:{value:new M(t)}},vertexShader:`
      uniform float uPhase;
      uniform float uPixelRatio;
      uniform float uScaleFactor;
      uniform float uReveal;
      uniform float uNebulaSpread;
      uniform vec3 uCrestColor;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aFreq;
      attribute float aRibbonU;
      attribute float aRibbonArc;
      attribute vec2 aNormalXZ;

      ${Dn}

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        float t0 = 0.18 + (0.90 - 0.18 - 0.04) * aRibbonArc;
        float m = uReveal >= 0.9999 ? 1.0 : smoothstep(t0, t0 + 0.04, uReveal);
        float comet = 4.0 * m * (1.0 - m);

        vec3 basePos = position;
        basePos.xz *= (1.0 + uNebulaSpread * 0.06 * (1.0 - aRibbonU));

        float rippleBoost = 0.0;
        vec3 localPos = evaluatePetalScatter(basePos, aRibbonU, rippleBoost);

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vec4 mvPosition = viewMatrix * worldPos;

        vec3 worldNormal = normalize((modelMatrix * vec4(aNormalXZ.x, 0.12, aNormalXZ.y, 0.0)).xyz);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        float frontFactor = smoothstep(-0.35, 0.55, dot(worldNormal, viewDir));
        float backAttenuation = mix(0.32, 1.22, frontFactor);

        float flowWave = 0.90 + 0.10 * sin(2.0 * uPhase - aRibbonU * 12.56637);
        float twinkle = 0.84 + 0.16 * sin(aFreq * uPhase + aPhase);

        vColor = aColor * backAttenuation * flowWave + uCrestColor * (comet * 0.85 + rippleBoost * 0.90);
        vAlpha = twinkle * mix(0.48, 0.98, frontFactor) * m * uScatterDim;
        vBokeh = 0.18;

        float pointSize = aSize * (1.0 + comet * 0.45 + rippleBoost * 0.25) * uPixelRatio * uScaleFactor * (13.8 / max(1.5, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 0.0, 44.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:gs,transparent:!0,depthWrite:!1,blending:We})}function xi(e,t="#FFE29E"){return new Ve({uniforms:{uPhase:{value:0},uPixelRatio:{value:e},uScaleFactor:{value:1},uReveal:{value:1},uNebulaSpread:{value:0},uScatter:{value:0},uScatterDim:{value:1},uScatterAspectScale:{value:1},uReformWave:{value:0},uWindOffset:{value:new Bn(0,0)},uCrestColor:{value:new M(t)}},vertexShader:`
      uniform float uPhase;
      uniform float uPixelRatio;
      uniform float uScaleFactor;
      uniform float uReveal;
      uniform float uNebulaSpread;
      uniform vec3 uCrestColor;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aFreq;
      attribute float aRingOrder;

      ${Dn}

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        float t0 = 0.0 + (0.18 - 0.045) * aRingOrder;
        float rawMask = uReveal >= 0.9999 ? 1.0 : smoothstep(t0, t0 + 0.045, uReveal);
        float seedGlimmer = (1.0 - smoothstep(0.0, 0.07, aRingOrder)) * 0.36;
        float m = uReveal >= 0.9999 ? 1.0 : max(rawMask, seedGlimmer);
        float crest = 4.0 * rawMask * (1.0 - rawMask);

        vec3 basePos = position;
        basePos.xz *= (1.0 + uNebulaSpread * 0.06);

        float rippleBoost = 0.0;
        vec3 localPos = evaluatePetalScatter(basePos, aRingOrder * 0.35, rippleBoost);

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vec4 mvPosition = viewMatrix * worldPos;

        float radialDist = length(position.xz);
        float outerEdgeFade = 1.0 - smoothstep(6.2, 8.8, radialDist);
        float twinkle = 0.80 + 0.20 * sin(aFreq * uPhase + aPhase);

        vColor = aColor + uCrestColor * (crest * 0.55 + rippleBoost * 0.65);
        vAlpha = twinkle * outerEdgeFade * 0.90 * m * uScatterDim;
        vBokeh = 0.12;

        float pointSize = aSize * (1.0 + crest * 0.25) * uPixelRatio * uScaleFactor * (13.5 / max(1.5, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 0.0, 36.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:gs,transparent:!0,depthWrite:!1,blending:We})}function bi(e,t){return new Ve({uniforms:{uCoreColor:{value:new M(e)},uCoronaColor:{value:new M(t)},uIntensity:{value:1}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      precision highp float;
      uniform vec3 uCoreColor;
      uniform vec3 uCoronaColor;
      uniform float uIntensity;
      varying vec2 vUv;

      void main() {
        if (uIntensity <= 0.001) discard;
        vec2 p = (vUv - vec2(0.5)) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        float inner = exp(-r * r * 9.0) * 0.55;
        float outer = exp(-r * r * 3.2) * 0.36;
        float edge = 1.0 - smoothstep(0.68, 1.0, r);
        float glow = (inner + outer) * edge * uIntensity;

        vec3 col = mix(uCoronaColor, uCoreColor, clamp(inner * 1.4, 0.0, 1.0));
        gl_FragColor = vec4(col * glow, glow);
      }
    `,transparent:!0,depthWrite:!1,blending:We})}const Eo=Math.PI*2,qn=Math.PI*(3-Math.sqrt(5)),Ci=new M("#702B38"),Mi=new M("#D96065"),Gr=new M("#FFC5B3"),Pi=new M("#FFF0E5"),Fi=new M("#594F44"),Wr=new M("#CABDA8"),Vr=new M("#FFF2E7"),Ei=new M("#743E46"),Ai=new M("#B27C72");function fn(e,t,o,s,n){const r=.5+.5*Math.sin(e*6.1+t*4.8);return{x:t*Math.cos(e),z:t*Math.sin(e),y:o,radius:s,tilt:n,cos:Math.cos(e),sin:Math.sin(e),phase:1.7*e,petalColor:Mi.clone().lerp(Gr,.07+.77*r**1.7),rimLight:.4+.36*r}}const hn=[fn(1,.12,1.15,.56,.36),...Array.from({length:5},(e,t)=>fn(t*Eo/5+.46,.51,.83+.18*Math.sin(2.1*t),.57+.09*Math.cos(t*2.5),.55+.13*Math.cos(t*1.7))),...Array.from({length:8},(e,t)=>fn(t*Eo/8+.13,.83+.1*Math.cos(t*2.2),.5+.18*Math.sin(t*2.4),.53+.1*Math.sin(1.8*t),1.04+.18*Math.cos(t)))];function Ri(e,t,o){const s=e(),n=s<.11?hn[0]:s<.56?hn[1+Math.floor(e()*5)]:hn[6+Math.floor(e()*8)],r=Math.floor(Math.sqrt(e())*21),i=(r+.5)/21,l=e()<.29?.94+.06*e():Math.sqrt(e()),c=e()*2-1,u=n.phase+r*qn+(1-l)*1.09+c*(1.15-.52*i)*(.48+.52*Math.sin(l*Math.PI*.5)),h=l**4,d=n.radius*(.04+.16*i+l**1.32*(.1+.8*i)+h*i*(.16-.24*c*c)),b=n.radius*(-.64+l*(1.18-i*.37)+.16*Math.sin(l*Math.PI)+h*(.18-.36*c*c+.08*Math.sin(5*c+r))),x=Math.cos(u)*d,T=Math.sin(u)*d,P=x*Math.cos(n.tilt)+b*Math.sin(n.tilt);t.set(n.x+P*n.cos-T*n.sin,n.y+b*Math.cos(n.tilt)-x*Math.sin(n.tilt),n.z+P*n.sin+T*n.cos),t.y=(t.y-.22)*1.13+.22;const F=e()<.16?.095:.018;t.x+=(e()-e())*F,t.y+=(e()-e())*F,t.z+=(e()-e())*F;const I=O.smoothstep(l,.84,1),V=Math.exp(-(((l-.73)/.13)**2)),L=O.smoothstep(d/n.radius,.12,.65),j=.5+.5*Math.cos(u+n.phase-.7),z=(.7+.34*j)*(1-.39*V),de=L*j*(.09+.5*n.rimLight);return o.copy(Ci).lerp(n.petalColor,(.32+.64*l)*(.36+.64*L)).lerp(Gr,de*(1-V)).lerp(Pi,I*n.rimLight*(.1+.9*L)*(.84+.16*e())).multiplyScalar(z*(.85+.15*e())),1.13+e()*1.65}function ki(e,t,o){const s=Math.floor(e()*12),n=s>=7,r=e()*2-1,i=e()<.19,a=i?.95+.05*e():e()**.36,l=(n?(s-7)*Eo/5+.38:s*Eo/7)+r*(n?.8:.62)+(1-a)*.46,c=1-r*r,u=Math.cos(r*Math.PI*2.7+.42*s),h=(n?.99:1.12)+.1*Math.sin(s*2.17),d=.16+a**.92*h+a**2*(.14*c+.11*u)+(e()-e())*.075;t.set(d*Math.cos(l),-.75+a*(n?1.13:.84)+a**2*(.12*c+.13*u+.13*Math.sin(3*l+s*1.03))+(e()-e())*.07,d*Math.sin(l));const b=.28+.26*(.5+.5*u)+a*.28;return o.copy(Fi).lerp(Wr,b).lerp(Vr,i?.85:.63*a**2*c).multiplyScalar(.69+.31*e()),1.1+e()*1.4}function Ti(e,t,o){const s=e(),n=Eo*e();if(s<.44){const r=.21+.035*Math.cos(n*4)+(e()-.5)*.1;t.set(Math.cos(n)*r,-.77+(e()-.5)*.19,Math.sin(n)*r)}else{const r=Math.floor(e()*8),i=e(),a=r*qn,l=r%3!==0,c=l?.14+(.3+.08*Math.sin(r))*Math.sin(Math.PI*i):.12+.48*i,u=(e()-.5)*(l?.23:.12);t.set(Math.cos(a)*c-Math.sin(a)*u,-.77+(l?.09*Math.sin(Eo*i):.13*Math.sin(Math.PI*i)-.26*i)+.5*u,Math.sin(a)*c+Math.cos(a)*u)}return o.copy(Wr).lerp(Vr,.51+.48*e()),1.2+e()*1.5}function Yr(e,t,o){const s=e();if(s<.7)return Ri(e,t,o);if(s<.935)return ki(e,t,o);if(s<.969)return Ti(e,t,o);const n=Math.floor(e()*15),r=e(),i=n*qn+(e()-.5)*.73+r*.42,a=.13+.08*r+.052*Math.sin(n*2.7+r*2.3)+(e()-.5)*.09;return t.set(Math.cos(i)*a,-.75-r*(.57+.18*Math.cos(n)),Math.sin(i)*a),o.copy(Ei).lerp(Ai,e()*.59),1+e()*1.5}function Ii(e,t){const o=new Float32Array(e*3),s=new Float32Array(e*3),n=new Float32Array(e),r=new wt,i=new M,a=xt(t);for(let c=0;c<e;c++)n[c]=Yr(a,r,i),r.toArray(o,3*c),i.toArray(s,3*c);const l=new rt;return l.setAttribute("position",new U(o,3)),l.setAttribute("color",new U(s,3)),l.setAttribute("aSize",new U(n,1)),l}const Nt=(e,t)=>({tint:new M(e),finish:t}),nt=Nt("#D5CCE5",0),Ze=Nt("#ACB4DA",0),jt=Nt("#A8BFFF",1),Fs=Nt("#7B8DC9",1),ve=Nt("#EEF1FF",2),uo=Nt("#222738",3),fo=Nt("#505878",4),Li=Nt("#6F92C8",1),lt=(e,t,o)=>new wt(e,t,o),Xr=e=>Math.floor(e*.64);function Oi(e,t){return new Ve({side:is,vertexColors:!0,uniforms:e,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1,vertexShader:`
      uniform float uCollect;
      uniform vec3 uCollectTargetLocal;
      attribute float aFinish;
      varying vec3 vLocal, vNormal, vView, vTint;
      varying float vFinish;
      ${t}
      void main() {
        vLocal = position;
        vFinish = aFinish;
        vTint = color;
        vNormal = normalize(normalMatrix * normal);
        vec3 collected = collectPosition(position, uCollect, uCollectTargetLocal);
        vec4 mv = modelViewMatrix * vec4(collected, 1.0);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,fragmentShader:`
      uniform float uBokehBlur;
      varying vec3 vLocal, vNormal, vView, vTint;
      varying float vFinish;
      void main() {
        float grain = fract(dot(gl_FragCoord.xy, vec2(0.754878, 0.569841)));
        if (grain < uBokehBlur) discard;
        vec3 normal = normalize(vNormal);
        vec3 view = normalize(vView);
        if (dot(normal, view) < 0.0) normal = -normal;
        vec3 reflected = reflect(-view, normal);
        float y = vLocal.y;
        float upper = smoothstep(-1.48, 0.86, y);
        float angle = atan(reflected.x, reflected.z);
        // A cut crystal returns the tall window lights in narrow vertical
        // strips. Intersecting cuts split a few of the highlights into color.
        float flute = sin(vLocal.x * 16.0 + vLocal.z * 12.0 + 0.28 * sin(y * 4.3));
        float facet = angle + 0.21 * flute + 0.16 * sin(3.4 * y + 5.6 * vLocal.x);
        float strip = pow(0.5 + 0.5 * cos(3.0 * facet + reflected.y * 1.4), 8.0);
        float fine = pow(0.5 + 0.5 * cos(10.0 * facet - reflected.y * 1.8 + y * 0.95), 22.0);
        float edge = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 2.7);
        float sky = 0.5 + 0.5 * reflected.y;
        vec3 body = vTint * (0.12 + 0.26 * sky + 0.62 * strip) * mix(0.24, 1.12, upper);
        vec3 prism = 0.5 + 0.5 * cos(vec3(0.05, 2.1, 4.3) + 9.0 * facet + 3.6 * y);
        float enamel = 1.0 - smoothstep(0.01, 1.0, abs(vFinish - 1.0));
        float caustic = pow(0.5 + 0.5 * cos(4.6 * facet + y * 3.1 - 1.3 * reflected.y), 7.0);
        float flare = pow(max(0.0, cos(13.0 * facet + y * 2.5)), 20.0);
        body += (0.13 + 0.58 * enamel) * prism * caustic * (0.36 + 0.64 * sky);
        body += vec3(0.77, 0.82, 1.0) * (fine * 0.72 + edge * 0.38 + flare * 0.27) * (0.34 + 0.66 * upper);
        if (vFinish > 1.5 && vFinish < 2.5) {
          body = vTint * (0.36 + 0.71 * sky + 0.63 * strip) * mix(0.6, 1.0, upper);
        } else if (vFinish > 3.5) {
          body = vTint * (0.4 + 0.45 * sky) + prism * flare * 0.32;
        } else if (vFinish > 2.5) {
          body = vTint * (0.13 + 0.42 * sky + 0.55 * strip);
        }
        // In the ground shadow the towers and curtain wall disappear at
        // different heights, leaving a handful of bright reflected edges.
        float ground = smoothstep(-1.65, -0.55, y + 0.18 * sin(3.8 * vLocal.x + 3.1 * vLocal.z));
        if (grain > 0.20 + 2.8 * ground) discard;
        gl_FragColor = vec4(body * mix(0.02, 1.0, ground), 1.0);
        #include <colorspace_fragment>
      }`})}function Hi(e,t,o,s,n){const r=[],i=[],a=[],l=[],c=lt(0,0,0),u=lt(0,0,0);let h=0;function d(f,S,w,y){const g=c.subVectors(S,f).cross(u.subVectors(w,f)).length()*.5;if(!(g<1e-7)&&(h+=g*.36,r.push({a:f,b:S,c:w,material:y,end:h}),n))for(const R of[f,S,w])i.push(R.x,R.y,R.z),a.push(y.tint.r,y.tint.g,y.tint.b),l.push(y.finish)}function b(f,S,w,y,g){d(f,S,w,g),d(f,w,y,g)}function x(f,S,w,y=.085){const g=f.distanceTo(S);g<1e-7||(h+=g*y,r.push({a:f,b:S,material:w,end:h}))}function T(f,S,w,y,g,R,E){const ne=lt(f-w,g,S+y),Y=lt(f+w,g,S+y),te=lt(f+w,g,S-y),ee=lt(f-w,g,S-y),G=X=>lt(X.x,R,X.z);for(const[X,fe]of[[ne,Y],[Y,te],[te,ee],[ee,ne]])b(X,fe,G(fe),G(X),E);b(G(ne),G(Y),G(te),G(ee),E)}function P(f,S,w,y){const g=(R,E,ne)=>{const Y=(R-.5)*Math.PI*2/y;return lt(f+ne*Math.sin(Y),E,S+ne*Math.cos(Y))};for(let R=1;R<w.length;R++){const[E,ne]=w[R-1],[Y,te,ee]=w[R];for(let G=0;G<y;G++){const X=g(G,E,ne),fe=g(G+1,E,ne),ae=g(G+1,Y,te),Ee=g(G,Y,te);b(X,fe,ae,Ee,ee),ee===ve&&x(Ee,ae,ve,.08),ne>te*1.12&&(G%2===0||y<=6)&&x(X,Ee,jt,.055)}}}function F(f,S,w,y,g,R=Li){const E=(ee,G,X=0)=>lt(f+ee,w+G,S+X),ne=[E(-y,0),E(y,0),E(y,g*.62),E(y*.66,g*.83),E(0,g),E(-y*.66,g*.83),E(-y,g*.62)],Y=ee=>lt(f+(ee.x-f)*1.18,w+(ee.y-w)*1.06,S+.005);for(let ee=0;ee<ne.length;ee++){const G=ne[ee],X=ne[(ee+1)%ne.length];d(E(0,g*.45),G,X,R),b(G,X,Y(X),Y(G),Ze),x(Y(G),Y(X),ve,.1)}x(E(0,0,.002),E(0,g*.84,.002),Ze,.08);const te=Math.max(.002,y*.051);b(E(-te,0,.006),E(te,0,.006),E(te,g*.8,.006),E(-te,g*.8,.006),nt),b(E(-y,g*.49,.006),E(y,g*.49,.006),E(y,g*.49+te*1.5,.006),E(-y,g*.49+te*1.5,.006),Ze)}function I(f,S,w,y,g,R,E){const ne=E?nt:Ze,Y=E?jt:Fs;if(P(f,S,[[w,g*.9,ne],[w+.09,g,fo],[y-.18,g,ne],[y-.11,g*1.28,Ze],[y-.085,g*1.31,ve],[y-.025,g*1.21,nt],[y,g*1.3,ve],[y+.065*R,g*1.25,Y],[y+.29*R,g*.77,Y],[y+.72*R,g*.27,jt],[y+.82*R,g*.26,ve],[y+.9*R,g*.105,nt],[y+R,g*.03,ve],[y+R*1.09,0,ve]],12),g>.1){for(let te=0;te<8;te++){const ee=te*Math.PI/4,G=f+Math.sin(ee)*g*.96,X=S+Math.cos(ee)*g*.96,fe=y-.16,ae=w+.04,Ee=g*.065;P(G,X,[[ae,Ee*1.6,nt],[ae+.05,Ee,ve],[fe,Ee,Ze],[fe+.045,Ee*1.7,ve]],4)}F(f,S+g*1.015,y-.48*R-.09,g*.18,Math.min(.35,R*.4),uo)}}function V(f,S,w,y,g,R,E,ne){T(f,S,w,y,g,R,nt);const Y=(G,X,fe)=>lt(f+G,X,S+fe),te=y+.013,ee=-y-.013;for(const G of[-1,1]){const X=Y(G*w*1.09,R-.015,te),fe=Y(G*w*1.09,R-.015,ee),ae=Y(0,E,te),Ee=Y(0,E,ee);b(X,fe,Ee,ae,ne),x(X,ae,ve,.12),x(X,fe,jt,.09);for(let et=1;et<=4;et++)x(X.clone().lerp(ae,et/5),fe.clone().lerp(Ee,et/5),ne,.045)}d(Y(-w,R,te+.002),Y(w,R,te+.002),Y(0,E,te+.002),Fs),d(Y(-w*.79,R+.024,te+.008),Y(w*.79,R+.024,te+.008),Y(0,R+(E-R)*.81,te+.008),fo),F(f,S+te+.005,R+.018,w*.22,(E-R)*.65,uo),x(Y(0,E,te),Y(0,E,ee),ve,.15),T(f,S,w*1.035,y*1.03,R-.07,R-.035,ve)}T(-.08,-.08,1.5,.43,-1.72,-.7,fo);for(const f of[-1,1]){T(f*1.02,.48,.65,.125,-1.68,-.67,fo),T(f*1.02,.48,.66,.14,-.7,-.64,Ze);for(let S=0;S<11;S++)T(f*(.42+S*.12),.54,.028,.062,-.65,-.56,Ze);for(let S=0;S<4;S++){const w=f*(.48+S*.25);F(w,.607,-1.65,.087,.69,uo),T(w+f*.122,.6,.019,.045,-1.65,-.69,fo)}}V(-.41,-.12,.51,.5,-1.5,.22,1,Fs),V(.02,.49,.28,.34,-1.62,-.51,.07,Fs),F(.02,.841,-1.54,.173,.91,uo),V(.69,-.27,.33,.36,-1.44,-.24,.27,jt),P(.29,-.13,[[-1.51,.32,fo],[-.62,.31,Ze],[.25,.29,nt],[.31,.345,ve],[.4,.34,Ze],[.44,.35,ve],[.51,.225,nt],[.62,.18,Ze],[1.19,.151,nt],[1.26,.223,Ze],[1.29,.244,ve],[1.32,.19,nt],[1.44,.166,Ze],[1.49,.179,ve],[1.64,.075,jt],[1.73,.057,ve],[2.02,.02,nt],[2.15,.012,ve],[2.25,0,ve]],16);for(let f=0;f<8;f++){const S=f*Math.PI/4,w=Math.sin(S),y=Math.cos(S);P(.29+.164*w,-.13+.164*y,[[.53,.024,Ze],[.6,.018,ve],[1.2,.016,nt],[1.28,.039,ve]],5),P(.29+.156*w,-.13+.156*y,[[1.42,.029,nt],[1.47,.031,ve],[1.58,.013,jt],[1.68,0,ve]],5)}I(-1.07,.19,-1.5,.38,.17,.58,!0),I(-1.57,.56,-1.64,-.61,.175,.39,!1),I(1.53,.55,-1.68,-.53,.186,.52,!1),I(.94,-.05,-1.48,-.03,.133,.58,!0),I(.52,-.48,-.43,.7,.12,.43,!0),I(-.81,-.45,-.66,.47,.12,.52,!1),I(-.12,-.48,.17,.68,.083,.41,!0),I(.74,.42,-1.36,-.27,.092,.36,!0);for(const f of[-1,1]){for(const S of[-.56,.22])I(-.41+f*.47,S,-.52,.19,.046,.24,!0);I(.02+f*.285,.77,-1.39,-.47,.054,.22,!0)}for(let f=0;f<5;f++)F(-.79+f*.16,.388,-.59,.046,.62,uo);for(let f=0;f<5;f++)F(-.82+f*.17,.389,.07,.048,.105,uo);const L=lt(0,0,0);let j=0,z=0;const de=Xr(o.length);for(let f=0;f<de;f++){const S=(f+s())*h/de;for(;S>=r[j].end;)z=r[j].end,j++;const{a:w,b:y,c:g,material:R,end:E}=r[j];g?L.copy(y).lerp(g,s()).lerp(w,1-Math.sqrt(s())):L.lerpVectors(w,y,(S-z)/(E-z)),L.toArray(e,f*3);const ne=(g?.28:.79)*(.65+.35*s());t[f*3]=R.tint.r*ne,t[f*3+1]=R.tint.g*ne,t[f*3+2]=R.tint.b*ne,o[f]=(g?1.25:2.3)+s()*1.5}for(let f=de;f<o.length;f++){const S=s(),w=s()+s()+s()-1.5,y=1.39-S*2.83+(s()-.5)*.78;L.set(-1.2+S*2.96+w*(.17+.35*S),-1.63+4.38*S+(s()-.5)*.31,y),L.toArray(e,f*3);const g=.34+.66*s();t[f*3]=g*.86,t[f*3+1]=g*.83,t[f*3+2]=g,o[f]=2.7+Math.pow(s(),2.1)*9.4}if(!n)return;const _=new rt;return _.setAttribute("position",new ct(i,3)),_.setAttribute("color",new ct(a,3)),_.setAttribute("aFinish",new ct(l,1)),_.computeVertexNormals(),_}const _n=[.3,.47,.28,.43,.33,.49,.31],Ao=.69,cs=e=>(e-3)*Ao,Jo=new M("#eeedff"),zs=new M("#abb4ff"),Bi=new M("#797ee7"),Ys=[{section:0,offset:-.09,radius:1.43,phase:.31},{section:0,offset:.02,radius:1.18,phase:1.45},{section:1,offset:-.12,radius:.86,phase:2.77},{section:2,offset:.14,radius:1.35,phase:.35},{section:3,offset:.04,radius:.73,phase:2.48},{section:5,offset:-.07,radius:1.13,phase:1.77},{section:6,offset:.07,radius:1.57,phase:.2},{section:6,offset:-.12,radius:1.29,phase:2.52}],Cn=`
  uniform float uStationBuild;
  vec3 deployStation(vec3 p, float section, out float built) {
    built = smoothstep(section, section + 0.85, uStationBuild);
    float center = (section - 3.0) * ${Ao};
    p.x -= center;
    p *= mix(0.68, 1.0, built);
    p.x += center - (1.0 - built) * 0.23;
    return p;
  }
  vec3 spinHalo(vec3 p, float section, float time) {
    float a = time * (mod(section, 2.0) < 0.5 ? 0.26 : -0.33);
    p.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.yz;
    return p;
  }
`;function Mn(e,t){const o=Math.exp(-(((t-.18)*12)**2))+Math.exp(-(((t-.82)*12)**2)),s=(.5+.5*Math.cos(t*K*4))**3,n=e===0?.05+.95*Math.sin(t*Math.PI/2):e===6?.13+.87*Math.cos(t*Math.PI/2):1;return _n[e]*(.72+.25*o+.17*s)*n}function Xs(e,t,o,s=0){const n=t.radius+s;e.set(cs(t.section)+t.offset+n*.12*Math.cos(o+t.phase),Math.cos(o)*n,Math.sin(o)*n)}function zi(e,t,o,s,n,r,i){const a=new wt,l=new M;for(let c=0;c<o.length;c++){const u=i();if(s[c]=i(),u<.67){const h=c%7,d=i()<.36,b=i(),x=d?K*(b*3.5+c%3/3)+(i()-.5)*.11:i()*K,T=Mn(h,b)+(i()-.5)*(d?.012:.047);a.set(cs(h)+(b-.5)*Ao,Math.cos(x)*T,Math.sin(x)*T),r[c*3]=h,l.copy(zs).lerp(Jo,d?.82:i()*.55),o[c]=d?3.3+2.3*i():5+2.6*i()}else if(u<.94){const h=c%Ys.length,d=Ys[h],b=9+h%4,x=Math.floor(i()*b),T=i()<.62,P=T?jr(d.phase,x,b)-i()**1.7*.42:i()*K,F=.016+(T?.06:.036)*i();Xs(a,d,P,(i()-.5)*F),a.x+=(i()-.5)*F,n[c]=1,r[c*3]=d.section,l.copy(Bi).lerp(Jo,(T?.3:.08)+.6*i()),o[c]=3+2.6*i()}else a.set(0,0,0),n[c]=2,r[c*3]=i(),r[c*3+1]=Math.sqrt(i()),r[c*3+2]=i()*K,l.copy(Jo),o[c]=3+2.4*i();a.toArray(e,c*3),l.toArray(t,c*3)}}function Di(){const e=[],t=[],o=[],s=[],n=new wt,r=new wt;function i(l,c,u,h,d,b){b(0,n);for(let x=1;x<=c;x++){b(x/c,r),e.push(n.x,n.y,n.z,r.x,r.y,r.z);for(let T=0;T<2;T++)t.push(u.r*h,u.g*h,u.b*h),o.push(l),s.push(d?1:0);n.copy(r)}}for(let l=0;l<_n.length;l++){for(const c of[.035,.16,.2,.79,.83,.965]){const u=Mn(l,c);i(l,72,Jo,.32,!1,(h,d)=>{d.set(cs(l)+(c-.5)*Ao,Math.cos(h*K)*u,Math.sin(h*K)*u)})}for(let c=0;c<3;c++)i(l,155,zs,.4,!1,(u,h)=>{const d=Mn(l,u),b=K*(u*3.5+c/3);h.set(cs(l)+(u-.5)*Ao,Math.cos(b)*d,Math.sin(b)*d)});for(let c=0;c<10;c++)i(l,24,zs,c%3?.37:.59,!1,(u,h)=>{const d=(l+u)/7,b=(c/10+.1*d)*K,x=.93+.44*(2*d-1)**4+.07*Math.sin(d*K+c*.22);h.set((d-.5)*4.97,Math.cos(b)*x,Math.sin(b)*x)})}for(const l of Ys)i(l.section,144,zs,.53,!0,(c,u)=>Xs(u,l,c*K)),i(l.section,86,Jo,.28,!0,(c,u)=>Xs(u,l,l.phase+c*Math.PI*1.3,-.025));const a=new rt;return a.setAttribute("position",new ct(e,3)),a.setAttribute("color",new ct(t,3)),a.setAttribute("aSection",new ct(o,1)),a.setAttribute("aHalo",new ct(s,1)),a}function jr(e,t,o){return(t+.19*Math.sin(t))*K/o+e}function qi(){const e=[],t=[],o=[],s=[],n=new wt;for(const[i,a]of Ys.entries()){const l=9+i%4;for(let c=0;c<l;c++){const u=(c*3+i*5)%7;Xs(n,a,jr(a.phase,c,l)),e.push(n.x,n.y,n.z),t.push(u),o.push(a.section),s.push(u===0?20:u===5?25:11.5+2*(c%3))}}for(const i of[0,6])e.push(cs(i)+(i===0?-.5:.5)*Ao,0,0),t.push(5),o.push(i),s.push(i===0?60:32);const r=new rt;return r.setAttribute("position",new ct(e,3)),r.setAttribute("aKind",new ct(t,1)),r.setAttribute("aSize",new ct(s,1)),r.setAttribute("aSection",new ct(o,1)),r}const _i=`
  varying float vKind;
  varying float vAlpha;
  void main() {
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    p.y *= -1.0;
    float angle = atan(p.x, p.y), r = length(p);
    float d;
    if (vKind < 0.5) {
      float a = abs(mod(angle + 0.62832, 1.25664) - 0.62832);
      d = r * (cos(a) + 2.1 * sin(a)) - 0.88;
    } else if (vKind < 1.5) {
      d = abs(max(abs(p.x), abs(p.y)) - 0.61) - 0.105;
    } else if (vKind < 2.5) {
      d = abs(abs(p.x) + abs(p.y) - 0.74) - 0.115;
    } else if (vKind < 3.5) {
      float tri = max(-p.y - 0.46, abs(p.x) * 0.866 + p.y * 0.5 - 0.38);
      d = abs(tri) - 0.085;
    } else if (vKind < 4.5) {
      float note = length((p - vec2(-0.20,-0.32)) * vec2(0.85,1.15)) - 0.28;
      d = min(note, max(abs(p.x - 0.03) - 0.075, abs(p.y - 0.04) - 0.48));
      d = min(d, max(abs(p.x - 0.20) - 0.24, abs(p.y - 0.49 + 0.28 * p.x) - 0.085));
    } else if (vKind < 5.5) {
      d = pow(abs(p.x), 0.58) + pow(abs(p.y), 0.58) - 0.91;
    } else {
      d = abs(r - 0.55) - 0.12;
    }
    float alpha = 1.0 - smoothstep(-0.06, 0.10, d);
    if (vKind < 0.5 || (vKind > 4.5 && vKind < 5.5)) alpha = max(alpha, 0.42 * exp(-5.5 * r * r));
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vec3(0.89, 0.9, 1.0), alpha * vAlpha);
  }
`,pn=2.62,$i={orbit:12,rose:9,castle:13,umbrella:15,heart:15},Ui={orbit:{scale:2.18,halfWidth:2.66,frontDepth:1.55},rose:{scale:2.02,halfWidth:1.99,frontDepth:2.08},castle:{scale:1.82,halfWidth:1.86,frontDepth:1.65},umbrella:{scale:1.55,halfWidth:2.9,frontDepth:2.6},heart:{scale:1.85,halfWidth:2.1,frontDepth:1.65}},Ds=`
  vec3 collectPosition(vec3 p, float progress, vec3 target) {
    float c = smoothstep(0.0, 1.0, progress);
    return mix(p * (1.0 - 0.55 * c), target, c) + vec3(0.0, 0.95, 0.45) * (4.0 * c * (1.0 - c));
  }
`;function Ni(e){return new Ve({uniforms:{uTime:{value:0},uCueTime:{value:0},uStationBuild:{value:7},uOrbitBeam:{value:0},uSceneIndex:{value:0},uPixelRatio:{value:e},uScaleFactor:{value:1},uOpacity:{value:1},uBokehBlur:{value:0},uDiagonalReveal:{value:1},uAscentCloud:{value:0},uHeartbeat:{value:0},uSeaScale:{value:1},uCollect:{value:0},uCollectTargetLocal:{value:new wt(0,-1.6,0)}},vertexShader:`
      uniform float uTime;
      uniform float uCueTime;
      uniform float uOrbitBeam;
      ${Cn}
      uniform float uSceneIndex;
      uniform float uPixelRatio;
      uniform float uScaleFactor;
      uniform float uOpacity;
      uniform float uBokehBlur;
      uniform float uDiagonalReveal;
      uniform float uAscentCloud;
      uniform float uHeartbeat;
      uniform float uSeaScale;
      uniform float uCollect;
      uniform vec3 uCollectTargetLocal;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aRole;
      attribute vec3 aAux;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      ${Ds}

      void main() {
        if (aSize <= 0.01 || uOpacity <= 0.001) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          vColor = vec3(0.0);
          vBokeh = 0.0;
          return;
        }

        vec3 p = position;
        float alpha = 1.0;
        float bokeh = 0.14;
        float extraSize = 1.0;

        // Scene 0: an assembling orbital station and a timed ion stream.
        if (uSceneIndex < 0.5) {
          if (aRole > 1.5) {
            float streamT = fract(aPhase + uTime * (0.30 + aAux.x * 0.20));
            p.x = -2.41 - streamT * 1.58;
            float coneR = (0.014 + streamT * 0.16) * aAux.y;
            float angle = aAux.z + uTime * 1.8;
            p.yz = vec2(sin(angle), cos(angle)) * coneR;
            alpha = uOrbitBeam * (1.0 - smoothstep(0.22, 1.0, streamT));
            extraSize = 1.65;
          } else {
            float assembled;
            if (aRole > 0.5) p = spinHalo(p, aAux.x, uTime);
            p = deployStation(p, aAux.x, assembled);
            alpha = assembled * (0.86 + 0.14 * sin(uTime * 1.6 + aPhase * 6.28318));
          }
        }
        // Scene 1: Eternal Particle Rose — gentle petal breath & rim sparkle
        else if (uSceneIndex < 1.5) {
          float shimmer = 0.85 + 0.15 * sin(uTime * 2.6 + aPhase * 6.28318);
          p.y += sin(uTime * 1.5 + aPhase * 6.28318) * 0.015;
          alpha = shimmer;
          bokeh = aRole > 2.5 ? 0.55 : 0.12;
        }
        // Scene 2: Stardust Digital Castle — rack-focus bokeh blur at opening
        else if (uSceneIndex < 2.5) {
          float flash = pow(.5+.5*sin(uTime*2.4+aPhase*43.), 7.0);
          alpha = .46 + .54*flash;
          if (aRole > 0.5) {
            alpha = (1.0-smoothstep(3.5,7.5,uCueTime)*.87)*(.67+.47*flash);
            p.y += .025*sin(uTime*.55+aPhase*16.);
          }
          if (uBokehBlur > .001) {
            p += aAux*uBokehBlur*.52;
            float glint = step(.994,aPhase);
            bokeh = mix(.14,.99,uBokehBlur);
            extraSize = mix(1., 1.+glint*52.,uBokehBlur);
            alpha = mix(alpha, glint*.83, uBokehBlur);
          }
        }
        // Scene 3: Floating Dream Umbrella — diagonal wipe, swaying pearl chains, falling petals & rising S-cloud
        else if (uSceneIndex < 3.5) {
          float diagCoord = (p.x * 0.24 + p.y * 0.22 + 0.65);
          float wipe = smoothstep(diagCoord - 0.18, diagCoord + 0.12, uDiagonalReveal);
          alpha *= wipe;

          if (aRole > 1.5 && aRole < 2.5) {
            // Swaying pearl chains under canopy rim
            float chainDepth = aAux.x;
            p.x += sin(uTime * 2.1 + aPhase * 6.28318) * 0.09 * chainDepth;
            p.z += cos(uTime * 1.7 + aPhase * 6.28318) * 0.07 * chainDepth;
          } else if (aRole > 2.5 && aRole < 3.5) {
            // Falling sakura blossom petals
            float fall = fract(aPhase + uTime * 0.14);
            p.y = 2.1 - fall * 4.2;
            p.x = aAux.x + sin(uTime * 1.4 + aPhase * 12.0) * 0.36;
            p.z = aAux.z + cos(uTime * 1.1 + aPhase * 9.0) * 0.32;
            alpha *= sin(fall * 3.14159265) * aAux.y;
            bokeh = 0.42;
          } else if (aRole > 3.5) {
            // Trailing S-curve ascent cloud ribbon (visible in second half)
            alpha *= uAscentCloud;
            p.x += sin(uTime * 1.8 + p.y * 1.7) * 0.12;
            bokeh = 0.48;
          }
        }
        // Scene 4: Flowing Particle Heart — volumetric pulse, cascading side veils & sea-of-light waves
        else {
          if (aRole < 0.5) {
            // 3D volumetric heart shell + interior beat
            p *= (1.0 + uHeartbeat * 0.065);
            alpha = 0.88 + 0.12 * sin(uTime * 3.2 + aPhase * 6.28318);
          } else if (aRole < 1.5) {
            // Cascading gossamer side light veils
            float flow = fract(aPhase + uTime * 0.22);
            p.y = aAux.y - flow * 2.15;
            p.x = aAux.x + sin(flow * 5.2 + uTime * 1.6 + aAux.z) * 0.22;
            p.z = sin(flow * 4.0 + aAux.z) * 0.35;
            alpha = sin(flow * 3.14159265) * 0.82;
            bokeh = 0.32;
          } else {
            // Bottom undulating sea-of-light wave carpet & rising bokeh
            p.xz *= uSeaScale;
            float wave1 = sin(p.x * 1.35 + uTime * 1.85 + p.z * 0.8) * 0.20;
            float wave2 = cos(p.z * 1.55 - uTime * 1.35 + p.x * 0.6) * 0.14;
            p.y = -1.78 + wave1 + wave2 + aAux.y;
            alpha = (0.62 + 0.38 * sin(p.x * 1.35 + uTime * 1.85)) * aAux.x;
            bokeh = aRole > 2.5 ? 0.78 : 0.24;
          }
        }

        // Auto-shrink collect arc toward exact target badge slot
        if (uCollect > 0.001) {
          float c = smoothstep(0.0, 1.0, clamp(uCollect, 0.0, 1.0));
          p = collectPosition(p, uCollect, uCollectTargetLocal);
          extraSize *= mix(1.0, 0.42, c);
        }

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        vColor = aColor;
        if (uSceneIndex > 1.5 && uSceneIndex < 2.5 && uBokehBlur > .001 && aPhase > .994) {
          vColor = mix(vColor, mix(vec3(.57,.43,.92),vec3(.91,.93,1.),aAux.y+.5),uBokehBlur);
        }
        vAlpha = alpha * uOpacity;
        vBokeh = bokeh;

        float pointSize = aSize * extraSize * uPixelRatio * uScaleFactor * (13.6 / max(1.6, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 0.0, 52.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:gs,transparent:!0,depthWrite:!1,blending:We})}function Gi(e,t,o,s,n){let r=Math.max(1200,t),i=null;const a=new wo;a.position.set(0,pn,0),a.visible=!1,e.add(a);const l=Ni(n);let c=new rt,u=new vt(c,l);u.frustumCulled=!1,a.add(u);function h(v){c.dispose(),c=new rt,c.setAttribute("position",new U(new Float32Array(v*3),3)),c.setAttribute("aColor",new U(new Float32Array(v*3),3)),c.setAttribute("aSize",new U(new Float32Array(v),1)),c.setAttribute("aPhase",new U(new Float32Array(v),1)),c.setAttribute("aRole",new U(new Float32Array(v),1)),c.setAttribute("aAux",new U(new Float32Array(v*3),3)),u.geometry=c,i=null}h(r);const d=new wo;d.visible=!1,a.add(d);const b=[],x=Di();b.push(x);const T=new Ve({vertexColors:!0,transparent:!0,depthWrite:!1,blending:We,uniforms:{uStationBuild:l.uniforms.uStationBuild,uCollect:l.uniforms.uCollect,uTime:l.uniforms.uTime},vertexShader:`
      ${Cn}
      uniform float uCollect;
      attribute float aSection;
      attribute float aHalo;
      uniform float uTime;
      varying vec3 vTint;
      varying float vAlpha;
      void main() {
        float assembled;
        vec3 p = aHalo > 0.5 ? spinHalo(position, aSection, uTime) : position;
        p = deployStation(p, aSection, assembled);
        vTint = color;
        vAlpha = assembled * (1.0 - smoothstep(0.0, 0.55, uCollect)) * 0.87;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,fragmentShader:`
      varying vec3 vTint;
      varying float vAlpha;
      void main() { gl_FragColor = vec4(vTint, vAlpha); }
    `});d.add(new hr(x,T));const P=qi();b.push(P);const F=new Ve({transparent:!0,depthWrite:!1,blending:We,uniforms:{...T.uniforms,uPixelRatio:l.uniforms.uPixelRatio},vertexShader:`
      ${Cn}
      uniform float uTime, uPixelRatio, uCollect;
      attribute float aSection, aKind, aSize;
      varying float vKind, vAlpha;
      void main() {
        float assembled;
        vec3 p = deployStation(spinHalo(position, aSection, uTime), aSection, assembled);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vAlpha = assembled * (1.0 - smoothstep(0.0, 0.55, uCollect));
        vKind = aKind;
        gl_PointSize = clamp(aSize * uPixelRatio * 15.0 / max(2.0, -mv.z), 2.0, 62.0 * uPixelRatio);
        gl_Position = projectionMatrix * mv;
      }`,fragmentShader:_i}),I=new vt(P,F);I.frustumCulled=!1,d.add(I);const V=new Ya(.16,1.58,40,1,!0);V.rotateZ(-Math.PI*.5),V.translate(-3.2,0,0),b.push(V);const L=new Ve({uniforms:{uBeamIntensity:l.uniforms.uOrbitBeam},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      precision highp float;
      uniform float uBeamIntensity;
      varying vec2 vUv;
      void main() {
        if (uBeamIntensity <= 0.002) discard;
        float axial = smoothstep(0.0, 0.76, vUv.y);
        vec3 col = mix(vec3(0.62, 0.66, 1.0), vec3(0.98, 0.97, 1.0), vUv.y);
        gl_FragColor = vec4(col, axial * 0.55 * uBeamIntensity);
      }
    `,transparent:!0,depthWrite:!1,side:is,blending:We}),j=new eo(V,L);d.add(j);const z=new Xa(3,3.5,2.65),de=new ja(z);z.dispose(),b.push(de);const _=new Ka({color:16777215,transparent:!0,opacity:.82,blending:We}),f=new hr(de,_);f.visible=!1,a.add(f);const S=new Ve({uniforms:{uBokehBlur:l.uniforms.uBokehBlur,uCollect:l.uniforms.uCollect,uCollectTargetLocal:l.uniforms.uCollectTargetLocal},vertexColors:!0,side:is,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1,vertexShader:`
      uniform float uCollect;
      uniform vec3 uCollectTargetLocal;
      varying vec3 vColor;
      ${Ds}
      void main() {
        vColor = color;
        vec3 p = collectPosition(position, uCollect, uCollectTargetLocal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      uniform float uBokehBlur;
      varying vec3 vColor;
      void main() {
        // Let the particle bokeh resolve into solid facets during the castle's focus pull.
        if (uBokehBlur > 0.001 && fract(dot(gl_FragCoord.xy, vec2(0.754878, 0.569841))) < uBokehBlur) discard;
        gl_FragColor = vec4(vColor, 1.0);
        #include <colorspace_fragment>
      }`}),w=new Ve({uniforms:{uMist:{value:0},uPixelRatio:l.uniforms.uPixelRatio,uScaleFactor:l.uniforms.uScaleFactor,uCollect:l.uniforms.uCollect,uCollectTargetLocal:l.uniforms.uCollectTargetLocal},vertexColors:!0,transparent:!0,depthWrite:!0,vertexShader:`
      attribute float aSize;
      uniform float uPixelRatio, uScaleFactor, uCollect, uMist;
      uniform vec3 uCollectTargetLocal;
      varying vec3 vColor;
      ${Ds}
      void main() {
        vColor = color;
        vec3 p = collectPosition(position, uCollect, uCollectTargetLocal);
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * eye;
        float size = aSize * uPixelRatio * uScaleFactor * mix(19.0, 52.0, uMist) / max(1.0, -eye.z);
        gl_PointSize = clamp(size * mix(1.0, 0.32, uCollect), 1.0, 22.0);
      }`,fragmentShader:`
      uniform float uMist;
      varying vec3 vColor;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.;
        if (r > .95) discard;
        float grain = (1.0 - smoothstep(.44, 1., r)) * .90;
        float haze = exp(-3.8 * r * r) * .24;
        gl_FragColor = vec4(vColor, mix(grain, haze, uMist));
        #include <colorspace_fragment>
      }`}),y=w.clone();y.uniforms={...w.uniforms,uMist:{value:1}},y.depthWrite=!1;let g;const R=Oi({uCollect:l.uniforms.uCollect,uCollectTargetLocal:l.uniforms.uCollectTargetLocal,uBokehBlur:l.uniforms.uBokehBlur},Ds);let E;const ne=2700,Y=new Float32Array(ne*3),te=xt(s^835604);for(let v=0;v<Y.length;v++)Y[v]=te();const ee=new rt;ee.setAttribute("position",new U(Y,3)),ee.setAttribute("aTail",new ct(Array.from({length:ne},(v,q)=>q/(ne-1)),1)),b.push(ee);const G=new Ve({uniforms:{uHead:{value:0},uOpacity:{value:0},uDpr:l.uniforms.uPixelRatio},vertexShader:`
      uniform float uHead, uDpr;
      attribute float aTail;
      varying float vTail, vMote, vHead, vValid;
      void main() {
        float t = uHead - aTail * 0.83;
        vValid = step(0.0, t);
        t = clamp(t, 0.0, 1.0);
        float angle = -3.03 + 11.9 * t;
        float radius = mix(2.68, 0.73, pow(t, 1.22));
        vec3 p = vec3(
          0.19 + cos(angle) * radius,
          -1.57 + 4.06 * t + 0.13 * sin(angle),
          0.12 + sin(angle) * radius * 0.77
        );
        vMote = step(0.24, position.x);
        vHead = 1.0 - step(0.0001, aTail);
        float scatter = (0.019 + 0.102 * sqrt(aTail)) * vMote * (1.0 - vHead);
        p += (position * 2.0 - 1.0) * scatter;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        vTail = aTail;
        float size = mix(12.0 + 9.0 * position.y, 1.5 + 3.8 * position.z, vMote);
        gl_PointSize = uDpr * mix(size, 38.0, vHead);
      }`,fragmentShader:`
      uniform float uOpacity;
      varying float vTail, vMote, vHead, vValid;
      void main() {
        vec2 p = (gl_PointCoord - 0.5) * 2.0;
        float radius = length(p);
        float radiusSquared = dot(p, p);
        float haze = exp(-3.8 * radiusSquared) * (1.0 - smoothstep(0.76, 1.0, radius));
        vec2 crosslight = exp(-20.0 * abs(p)) * exp(-3.7 * abs(p.yx));
        float star = exp(-10.0 * radiusSquared) + 0.45 * (crosslight.x + crosslight.y);
        float fade = pow(1.0 - vTail, 0.85) * uOpacity * vValid;
        vec3 hue = mix(vec3(0.91, 0.90, 1.0), vec3(0.48, 0.37, 0.82), min(1.0, vTail * 1.7));
        float glow = mix(haze * mix(0.26, 0.65, vMote), star + 1.5 * exp(-26.0 * radiusSquared), vHead);
        gl_FragColor = vec4(hue, glow * fade);
      }`,transparent:!0,depthWrite:!1,blending:We}),X=new vt(ee,G);X.frustumCulled=!1,X.visible=!1,a.add(X);const fe=8,ae=46,Ee=fe*ae,et=new Float32Array(ae*3),qo=xt(s^2292859938);for(let v=0;v<ae;v++){const q=v/(ae-1),pe=q<.55?Math.sin(q/.55*Math.PI)*.11:(.04+(q-.55)*.34)*(v%2===0?1:-1),W=q<.55?(1-q)*.065:(q-.55)*.16;et[v*3]=-q*.62,et[v*3+1]=(qo()-.5)*W*2,et[v*3+2]=pe*(.65+.35*qo())}const rn=new Float32Array(Ee*3),Tt=new Float32Array(Ee*3),Wt=new M("#FFD79A"),Vt=new M("#FF8EC2"),Yt=new M("#FFF0F8"),ht=new M;for(let v=0;v<fe;v++)for(let q=0;q<ae;q++){const pe=v*ae+q,W=q/(ae-1);W<.25?ht.copy(Wt).lerp(Vt,W/.25):ht.copy(Vt).lerp(Yt,(W-.25)/.75),Tt[pe*3]=ht.r,Tt[pe*3+1]=ht.g,Tt[pe*3+2]=ht.b}const qt=new rt;qt.setAttribute("position",new U(rn,3)),qt.setAttribute("color",new U(Tt,3)),b.push(qt);const Xt=new $r({size:.115,vertexColors:!0,transparent:!0,opacity:0,depthWrite:!1,blending:We}),Mt=new vt(qt,Xt);Mt.frustumCulled=!1,Mt.visible=!1,a.add(Mt);const ke=new wo;ke.position.set(0,3.1,0),ke.visible=!1,e.add(ke);const at=new Map,ze=[],Ge=new Za(.11,0);b.push(Ge),Ue.forEach((v,q)=>{const pe=new Ur({color:new M(v.accentHex),transparent:!0,opacity:.9,blending:We});ze.push(pe);const W=new eo(Ge,pe),Ie=q/Ue.length*K;W.position.set(Math.cos(Ie)*2.15,Math.sin(q*1.4)*.35,Math.sin(Ie)*2.15),W.visible=!1,at.set(v.id,W),ke.add(W)});function it(v){if(i===v)return;i=v;const q=c.getAttribute("position"),pe=c.getAttribute("aColor"),W=c.getAttribute("aSize"),Ie=c.getAttribute("aPhase"),$e=c.getAttribute("aRole"),J=c.getAttribute("aAux"),D=q.array,Le=pe.array,be=W.array,Oe=Ie.array,Pe=$e.array,Se=J.array;D.fill(0),be.fill(0),Pe.fill(0),Se.fill(0);const A=xt(s^(Ue.findIndex(ge=>ge.id===v)+1)*73244475),Q=new M;if(v==="orbit")zi(D,Le,be,Oe,Pe,Se,A);else if(v==="rose"){if(!g){g=new vt(Ii(r*10,s^386093),w),g.frustumCulled=!1;const ie=new vt(g.geometry,y);ie.frustumCulled=!1,ie.renderOrder=1,g.renderOrder=2,g.add(ie),a.add(g)}const ge=new wt;for(let ie=0;ie<r;ie++)Oe[ie]=A(),be[ie]=Yr(A,ge,Q),ge.toArray(D,ie*3),Q.toArray(Le,ie*3)}else if(v==="castle"){const ge=Hi(D,Le,be,A,!E);ge&&(E=new eo(ge,R),E.frustumCulled=!1,a.add(E));const ie=Xr(r);for(let re=0;re<r;re++)Oe[re]=A(),Pe[re]=re<ie?0:1,Se[re*3]=(A()-.5)*2.8,Se[re*3+1]=(A()-.5)*2.4,Se[re*3+2]=(A()-.5)*2.4}else if(v==="umbrella"){const ge=new M("#FF9EC7"),ie=new M("#F3E8FF"),re=new M("#FFF7ED"),Ce=new M("#FEF3C7"),he=Math.floor(r*.44),C=Math.floor(r*.18),$=Math.floor(r*.16),we=Math.floor(r*.1),pt=Math.floor(r*.07);for(let m=0;m<r;m++){if(Oe[m]=A(),m<he){const ue=Math.sqrt(A()),le=A()*K,Ae=Math.abs(Math.cos(le*4))*.05*ue,tt=ue*1.72,Lt=1.05-Math.pow(ue,1.55)*.62+Ae;D[m*3]=Math.cos(le)*tt,D[m*3+1]=Lt,D[m*3+2]=Math.sin(le)*tt;const mt=Math.abs(Math.sin(le*4))<.09;Q.copy(mt?ie:ge),Pe[m]=0,be[m]=mt?5.8:4.2+A()*3.4}else if(m<he+C){const ue=A()*K,le=.12*Math.sin(ue*10),Ae=1.68+(A()-.5)*.22;D[m*3]=Math.cos(ue)*Ae,D[m*3+1]=.42+le+(A()-.5)*.16,D[m*3+2]=Math.sin(ue)*Ae,Q.copy(ie),Pe[m]=1,be[m]=7.2+A()*5.2}else if(m<he+C+$){if(m%2===0){const ue=A()*.68,le=A()*K;D[m*3]=Math.cos(le)*ue,D[m*3+1]=.72+(A()-.5)*.24,D[m*3+2]=Math.sin(le)*ue,Q.copy(A()<.55?re:ge),be[m]=5.4+A()*3.8}else{const ue=A();if(ue<.82){const le=1.02-ue/.82*2.45,Ae=le*4.2,tt=A()<.45?.025:.14+A()*.12;D[m*3]=Math.cos(Ae)*tt,D[m*3+1]=le,D[m*3+2]=Math.sin(Ae)*tt}else{const le=(ue-.82)/.18*Math.PI;D[m*3]=.22-Math.cos(le)*.22,D[m*3+1]=-1.43-Math.sin(le)*.22,D[m*3+2]=(A()-.5)*.04}Q.copy(A()<.5?re:ie),be[m]=4.8+A()*3.6}Pe[m]=1}else if(m<he+C+$+we){const ue=m%8,le=ue/8*K,Ae=(m>>3)%14/13;D[m*3]=Math.cos(le)*1.66,D[m*3+1]=.4-Ae*(.68+ue%2*.26),D[m*3+2]=Math.sin(le)*1.66,Pe[m]=2,Se[m*3]=Ae,Oe[m]=ue/8,Q.copy(Ae>.9?Ce:re),be[m]=Ae>.9?8.8:4.8}else if(m<he+C+$+we+pt)Pe[m]=3,Se[m*3]=(A()-.5)*3.8,Se[m*3+1]=.78,Se[m*3+2]=(A()-.5)*3.2,Q.copy(ge),be[m]=6.5+A()*4.5;else{const ue=A();D[m*3]=Math.sin(ue*Math.PI*2.2)*.65+(A()-.5)*.22,D[m*3+1]=-1.6+ue*3.4,D[m*3+2]=Math.cos(ue*Math.PI*2.2)*.35+(A()-.5)*.22,Pe[m]=4,Se[m*3+1]=0,Q.copy(ie),be[m]=6.8+A()*5}Le[m*3]=Q.r,Le[m*3+1]=Q.g,Le[m*3+2]=Q.b}}else{const ge=new M("#FFFFFF"),ie=new M("#FFD1E8"),re=new M("#E0F2FE"),Ce=Math.floor(r*.5),he=Math.floor(r*.18);for(let C=0;C<r;C++){if(Oe[C]=A(),C<Ce){const $=A()*K,we=.58+.42*Math.pow(A(),.36),pt=16*Math.pow(Math.sin($),3)/13.5,m=(13*Math.cos($)-5*Math.cos(2*$)-2*Math.cos(3*$)-Math.cos(4*$))/13.5,ue=.52*Math.sin(Math.min(1,Math.max(0,(m+1.25)/2.25))*Math.PI),le=(A()-.5)*Math.PI;D[C*3]=pt*we*1.12,D[C*3+1]=m*we*1.08+.52,D[C*3+2]=Math.sin(le)*ue*we,Pe[C]=0,Q.copy(A()<.62?ge:ie),be[C]=we>.92?5.6+A()*4.2:3.8+A()*3.2}else if(C<Ce+he){const $=C%2===0?-1:1,we=C%6/5;Pe[C]=1,Se[C*3]=$*(.95+we*.85),Se[C*3+1]=1.25-we*.25,Se[C*3+2]=we*2.4,D[C*3]=Se[C*3],D[C*3+1]=.4,D[C*3+2]=0,Q.copy(A()<.5?ge:ie),be[C]=4.5+A()*3.8}else{const $=A()<.08;D[C*3]=(A()-.5)*6.8,D[C*3+1]=-1.78,D[C*3+2]=(A()-.5)*4.8+.4,Pe[C]=$?3:2;const we=1-Math.min(1,Math.hypot(D[C*3]/3.6,D[C*3+2]/2.8));Se[C*3]=.35+.65*we,Se[C*3+1]=$?.35+A()*.95:(A()-.5)*.06,Q.copy($?ie:A()<.55?ge:re),be[C]=$?14+A()*9:4.2+A()*3.5}Le[C*3]=Q.r,Le[C*3+1]=Q.g,Le[C*3+2]=Q.b}}q.needsUpdate=!0,pe.needsUpdate=!0,W.needsUpdate=!0,Ie.needsUpdate=!0,$e.needsUpdate=!0,J.needsUpdate=!0}const Xe=new Ja,_e=new wt,je=new wt,Te=new wt;function It(v,q){if(ke.visible&&(ke.rotation.y=v.ambientPhase*.85),v.mode==="hidden")return a.visible=!1,{auroraStageDim:0,auroraBoost:0,snowCenterClear:0};a.visible=!0,it(v.sceneId);const pe=Ye(v.sceneId),W=v.mode==="preview",Ie=$i[v.sceneId],$e=W?v.previewSeconds??v.ambientPhase/K*Ie:O.clamp(v.localSeconds,0,pe.durationSeconds),J=W?$e%Ie:$e/pe.durationSeconds*Ie;a.position.set(0,pn,0),a.rotation.set(0,0,0);const D=Ui[v.sceneId],Le=Math.tan(O.degToRad(q.fov*.5))*q.aspect,be=q.position.distanceTo(a.position),Oe=Le*.9,Pe=Math.min(D.scale,be*Oe/(D.halfWidth+D.frontDepth*Oe)),Se=Pe*.48,A=W?0:v.mode==="expanding"?v.expandProgress:1;a.scale.setScalar(O.lerp(Se,Pe,A)),l.uniforms.uSeaScale.value=Math.min(1,be*Oe/(3.65+3.05*Oe)/Pe),l.uniforms.uTime.value=$e,l.uniforms.uCueTime.value=J,l.uniforms.uSceneIndex.value=pe.index,l.uniforms.uOpacity.value=W?.86:1,l.uniforms.uBokehBlur.value=0,l.uniforms.uDiagonalReveal.value=1,l.uniforms.uAscentCloud.value=0,l.uniforms.uHeartbeat.value=0,d.visible=!1,f.visible=!1,g&&(g.visible=v.sceneId==="rose"),E&&(E.visible=v.sceneId==="castle"),X.visible=!1,Mt.visible=!1;let Q=0,ge=W?.12:.28;const ie=W?.35:1;if(v.sceneId==="orbit"){d.visible=!0;const re=.72,Ce=_n.length;if(l.uniforms.uStationBuild.value=W||v.reducedMotion?Ce:v.mode==="expanding"?O.lerp(Ce,re,v.expandProgress):Math.min(Ce,re+J*1.58),W||v.reducedMotion)a.rotation.set(.06,.68+(v.reducedMotion?0:Math.sin(J*.4)*.16),-.23),L.uniforms.uBeamIntensity.value=.1;else{const he=O.smoothstep(J,.9,7.3),C=O.smoothstep(J,8.1,11.1),$=O.smoothstep(q.aspect,.87,1.45),we=C*$;a.rotation.set(.1+.06*Math.sin(J*.4),1.02-.94*he+.85*C,-.58+.58*he-.19*C),a.scale.multiplyScalar(1+.45*we),a.position.x+=2.1*we,a.position.y+=A*(.18+.83*we);const pt=O.smoothstep(J,8.2,9)*(1-O.smoothstep(J,10.8,11.9));L.uniforms.uBeamIntensity.value=pt,ge+=pt*.35}}else if(v.sceneId==="rose")f.visible=!0,_.opacity=W?.18:.27,a.rotation.y=K*J/Ie,a.rotation.x=-.31;else if(v.sceneId==="castle"){const re=W||v.reducedMotion?0:O.smoothstep(J,2.2,12.1);if(a.rotation.x=-.49,a.rotation.y=-.51+(W?.055*Math.sin(J*.45):.07*re),a.scale.multiplyScalar(.95+.12*re),!W){const Ce=1-O.smoothstep(J,.25,2.15);l.uniforms.uBokehBlur.value=v.reducedMotion?Ce*.26:Ce,X.visible=J>4.35&&J<12.85&&v.mode!=="collecting",G.uniforms.uHead.value=O.clamp((J-4.35)/7.65,0,1),G.uniforms.uOpacity.value=O.smoothstep(J,4.35,4.85)*(1-O.smoothstep(J,11.95,12.85))}}else if(v.sceneId==="umbrella"){Mt.visible=!0;const re=W?1:O.smoothstep(J,0,1.85);l.uniforms.uDiagonalReveal.value=re;const Ce=qt.getAttribute("position"),he=W?.75:O.smoothstep(J,1.2,3.2),C=W||v.reducedMotion?0:O.smoothstep(J,10,13.6);Xt.opacity=he*(1-C*.65);for(let $=0;$<fe;$++){const we=1.85+$%3*.34,pt=($%2===0?1:-1)*(.62+$%3*.11),m=$e*pt+$/fe*K,ue=.38+Math.sin($e*1.2+$*1.1)*.52+C*2.1,le=Math.cos(m)*we,Ae=Math.sin(m)*we,tt=m+(pt>0?Math.PI*.5:-Math.PI*.5),Lt=Math.cos(tt),mt=Math.sin(tt);for(let ot=0;ot<ae;ot++){const an=$*ae+ot,ws=et[ot*3],_o=et[ot*3+1],He=Math.sin($e*6.5-ot*.22+$)*(ot/ae)*.09,$o=et[ot*3+2]+He;Ce.setXYZ(an,le+ws*Lt-$o*mt,ue+_o,Ae+ws*mt+$o*Lt)}}if(Ce.needsUpdate=!0,a.rotation.y=J*.22,!W&&!v.reducedMotion&&J>9.6){const $=O.smoothstep(J,10,13.5);a.position.y=pn+$*2.35,a.rotation.z=-$*.24,a.rotation.x=$*.18,l.uniforms.uAscentCloud.value=O.smoothstep(J,9.8,11.4)*.88}}else if(v.sceneId==="heart"){const re=W?1:O.smoothstep(J,.05,1.9);l.uniforms.uOpacity.value=W?.88:re;const Ce=$e*1.15%1,he=Math.exp(-Math.pow((Ce-.14)*12,2))+.6*Math.exp(-Math.pow((Ce-.32)*14,2));l.uniforms.uHeartbeat.value=v.reducedMotion?he*.3:he,a.rotation.y=Math.sin(J*.42)*.22,W||(Q=(1-O.smoothstep(J,.3,2.2))*.72)}if(v.mode==="collecting"&&v.collectProgress>0){const re=Math.min(1,Math.max(0,v.collectProgress));l.uniforms.uCollect.value=re,a.updateMatrixWorld(!0);const[Ce,he]=v.collectTargetNdc??[0,-.78];_e.set(Ce,he,.5).unproject(q),je.copy(_e).sub(q.position).normalize();const C=q.position.distanceTo(a.position);Te.copy(q.position).addScaledVector(je,C),Xe.copy(a.matrixWorld).invert(),Te.applyMatrix4(Xe),l.uniforms.uCollectTargetLocal.value.copy(Te);const $=1-Math.min(1,re*1.6);d.visible=d.visible&&$>.05,f.visible=f.visible&&$>.05,_.opacity*=$,X.visible=!1,Xt.opacity*=$}else l.uniforms.uCollect.value=0;return{auroraStageDim:Q,auroraBoost:ge,snowCenterClear:ie}}return{group:a,emblemsGroup:ke,update:It,setCollectedScenes:v=>{ke.visible=v.size>0;const q=v.size>=Ue.length;at.forEach((pe,W)=>{pe.visible=v.has(W),pe.scale.setScalar(q?1.28:.95)})},setPixelRatioAndScale:(v,q)=>{l.uniforms.uPixelRatio.value=v,l.uniforms.uScaleFactor.value=q},setPreset:v=>{},rebuildCapacity:v=>{const q=Math.max(1200,v);q!==r&&(r=q,g&&(a.remove(g),g.geometry.dispose(),g=void 0),h(r))},getFilledSceneId:()=>i,dispose:()=>{e.remove(a),e.remove(ke),c.dispose(),l.dispose(),b.forEach(v=>v.dispose()),T.dispose(),F.dispose(),L.dispose(),_.dispose(),g?.geometry.dispose(),w.dispose(),y.dispose(),E?.geometry.dispose(),R.dispose(),S.dispose(),G.dispose(),Xt.dispose(),ze.forEach(v=>v.dispose())}}}function Wi(){const e=[];for(let t=0;t<6;t++){const o=t*60;e.push(`<g transform="rotate(${o})"><line x1="0" y1="0" x2="0" y2="-10" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><line x1="0" y1="-4.5" x2="-2.8" y2="-6.8" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><line x1="0" y1="-4.5" x2="2.8" y2="-6.8" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><line x1="0" y1="-7.2" x2="-2.0" y2="-8.9" stroke="currentColor" stroke-width="1.0" stroke-linecap="round"/><line x1="0" y1="-7.2" x2="2.0" y2="-8.9" stroke="currentColor" stroke-width="1.0" stroke-linecap="round"/></g>`)}return`<g id="crystalFlake">${e.join("")}</g>`}function Kr(e="douyin-rose-gold",t="portrait"){const o=so[e],s=t==="portrait"?780:1440,n=t==="portrait"?1688:900,r=s*.5,i=n*(t==="portrait"?.25:.23),a=n*(t==="portrait"?.6:.62),l=s*(t==="portrait"?.24:.135),c=s*(t==="portrait"?.44:.34),u=n*(t==="portrait"?.095:.135),h=[],d=160;for(let L=0;L<=d;L++){const j=L/d,z=Math.PI*2*4.75*j+.35,de=l*Math.pow(1-j,1.04),_=r+Math.cos(z)*de,f=a-(a-i)*j+Math.sin(z)*de*.16*(1-j);h.push(`${L===0?"M":"L"}${_.toFixed(1)},${f.toFixed(1)}`)}const b=[],x=t==="portrait"?20:22,T=x*.4;for(let L=0;L<10;L++){const j=L%2===0?x:T,z=-Math.PI/2+L*Math.PI/5;b.push(`${(r+Math.cos(z)*j).toFixed(1)},${(i+Math.sin(z)*j).toFixed(1)}`)}const P=[[.14,.16,1.15,18,.72],[.84,.14,1.35,-22,.78],[.21,.36,.9,34,.58],[.79,.39,1.05,12,.64],[.12,.66,1.25,-14,.66],[.88,.68,.95,28,.6]].map(([L,j,z,de,_])=>`<use href="#crystalFlake" transform="translate(${(s*L).toFixed(1)} ${(n*j).toFixed(1)}) rotate(${de}) scale(${z})" color="${o.snowPalette[0]}" opacity="${_}"/>`).join(""),F=(n*.18).toFixed(1),I=(n*.32).toFixed(1),V=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${n}" width="${s}" height="${n}">
  <defs>
    <linearGradient id="auroraSky" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="${o.auroraSkyTopHex}"/>
      <stop offset="58%" stop-color="${o.backgroundHex}"/>
      <stop offset="100%" stop-color="${o.auroraSkyHorizonHex}"/>
    </linearGradient>
    <linearGradient id="auroraRibbonA" x1="0%" y1="0%" x2="100%" y2="15%">
      <stop offset="0%" stop-color="${o.auroraBandPrimaryHex}" stop-opacity="0.06"/>
      <stop offset="32%" stop-color="${o.auroraBandPrimaryHex}" stop-opacity="0.34"/>
      <stop offset="68%" stop-color="${o.auroraBandSecondaryHex}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${o.auroraBandAccentHex}" stop-opacity="0.08"/>
    </linearGradient>
    <radialGradient id="treeContrastMask" cx="50%" cy="45%" r="36%">
      <stop offset="0%" stop-color="${o.auroraSkyTopHex}" stop-opacity="0.52"/>
      <stop offset="100%" stop-color="${o.auroraSkyTopHex}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${o.starCoreHex}" stop-opacity="0.95"/>
      <stop offset="40%" stop-color="${o.starCoronaHex}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${o.backgroundHex}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="coneGlow" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="${o.foliagePalette[1]}" stop-opacity="0.48"/>
      <stop offset="55%" stop-color="${o.foliagePalette[0]}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${o.foliagePalette[2]}" stop-opacity="0.24"/>
    </linearGradient>
    <radialGradient id="ringField" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${o.backgroundHex}" stop-opacity="0"/>
      <stop offset="26%" stop-color="${o.backgroundHex}" stop-opacity="0.88"/>
      <stop offset="36%" stop-color="${o.vortexPalette[0]}" stop-opacity="0.46"/>
      <stop offset="52%" stop-color="${o.vortexPalette[1]}" stop-opacity="0.35"/>
      <stop offset="70%" stop-color="${o.vortexPalette[2]}" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="${o.backgroundHex}" stop-opacity="0"/>
    </radialGradient>
    <filter id="softBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5"/>
    </filter>
    <filter id="auroraBlur" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="24"/>
    </filter>
    ${Wi()}
  </defs>
  <rect width="100%" height="100%" fill="url(#auroraSky)"/>
  <path d="M0,${F} Q${(s*.28).toFixed(1)},${(n*.08).toFixed(1)} ${(s*.56).toFixed(1)},${(n*.22).toFixed(1)} T${s},${(n*.14).toFixed(1)} L${s},${I} Q${(s*.62).toFixed(1)},${(n*.38).toFixed(1)} ${(s*.26).toFixed(1)},${(n*.26).toFixed(1)} T0,${I} Z" fill="url(#auroraRibbonA)" filter="url(#auroraBlur)"/>
  <rect width="100%" height="100%" fill="url(#treeContrastMask)"/>
  ${P}
  <ellipse cx="${r}" cy="${a+u*.28}" rx="${c*1.42}" ry="${u*1.65}" fill="url(#ringField)"/>
  <ellipse cx="${r}" cy="${a+u*.24}" rx="${c*.72}" ry="${u*.72}" fill="none" stroke="${o.vortexPalette[0]}" stroke-opacity="0.46" stroke-width="3" stroke-dasharray="3 9"/>
  <ellipse cx="${r}" cy="${a+u*.26}" rx="${c*.92}" ry="${u*.94}" fill="none" stroke="${o.vortexPalette[1]}" stroke-opacity="0.38" stroke-width="2.5" stroke-dasharray="2 10"/>
  <ellipse cx="${r}" cy="${a+u*.28}" rx="${c*1.14}" ry="${u*1.18}" fill="none" stroke="${o.vortexPalette[0]}" stroke-opacity="0.28" stroke-width="2" stroke-dasharray="2 12"/>
  <polygon points="${r},${i} ${r-l},${a} ${r+l},${a}" fill="url(#coneGlow)" filter="url(#softBlur)"/>
  <path d="${h.join(" ")}" fill="none" stroke="${o.ribbonHaloHex}" stroke-opacity="0.56" stroke-width="7" stroke-linecap="round" filter="url(#softBlur)"/>
  <path d="${h.join(" ")}" fill="none" stroke="${o.ribbonCoreHex}" stroke-opacity="0.9" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 4"/>
  <circle cx="${r}" cy="${i}" r="${x*2.6}" fill="url(#starGlow)"/>
  <polygon points="${b.join(" ")}" fill="${o.starCoreHex}"/>
</svg>`;return`data:image/svg+xml;charset=utf-8,${encodeURIComponent(V)}`}const Vi=20261225,Es=O.degToRad(36),As=O.degToRad(82),Rs=.68,ks=1.56,mr=2200;function Yi(){if(typeof window>"u")return"balanced";const e=Math.min(window.innerWidth,window.innerHeight),t=navigator.hardwareConcurrency||4;return e>=768&&t>=6?"high":t<=2?"lite":"balanced"}function Xi(e,t={}){const o=t.seed??Vi;let s=so[t.presetId??"douyin-rose-gold"],n=t.quality??Yi(),r=Math.min(1,Math.max(0,t.initialRevealProgress??1));const i=t.autoStepDown??!0,a=t.enableInteraction??!1,l=t.rendererAdapter??new Qa({canvas:e,antialias:!0,alpha:!1,powerPreference:"high-performance"});l.outputColorSpace=ei,l.setClearColor(new M(s.backgroundHex),1);const c=new ti,u=new oi(38,1,.2,90),h=new xn(2,2),d=gi(s),b=new eo(h,d);b.frustumCulled=!1,b.renderOrder=-100,c.add(b);const x=new wo,T=new wo,P=new wo;P.position.set(0,Bs(),0),c.add(T),c.add(x),c.add(P);const F=mi(),I=new si(F),V=new Ur({color:new M(s.starCoreHex),side:is,transparent:!0,opacity:1,depthWrite:!1}),L=new eo(I,V),j=new xn(2.3,2.3),z=bi(s.starCoreHex,s.starCoronaHex),de=new eo(j,z);P.add(de),P.add(L);let _=Math.min(typeof window<"u"&&window.devicePixelRatio||1,Ms[n].maxDpr);const f=Si(_,s.starCoronaHex),S=wi(_,s.ribbonCoreHex),w=xi(_,s.starCoronaHex),y=vi(_),g=yi(),R=Gi(c,Ms[n].stagePointCount,s,o,_);let E={scatterProgress:0,reformRipple:0},ne=!1,Y=new Set;function te(){f.uniforms.uReveal.value=r,S.uniforms.uReveal.value=r,w.uniforms.uReveal.value=r,g.uniforms.uReveal.value=r}te();let ee=null,G=null,X=null,fe=null,ae=null;const Ee=90,et=new Float32Array(Ee*3),qo=new Float32Array(Ee),rn=xt(o^2004292133);for(let p=0;p<Ee;p++)qo[p]=p/Ee+rn()*.02;const Tt=new rt;Tt.setAttribute("position",new U(et,3));const Wt=new $r({color:new M(s.starCoronaHex),size:.24,transparent:!0,opacity:0,depthWrite:!1,blending:We}),Vt=new vt(Tt,Wt);Vt.visible=!1,c.add(Vt);let Yt=null,ht=null;const qt=1450,Xt=950;function Mt(){const p=Ms[n];ee&&(x.remove(ee),ee.geometry.dispose()),G&&(x.remove(G),G.geometry.dispose()),X&&(T.remove(X),X.geometry.dispose()),fe&&(c.remove(fe),fe.geometry.dispose()),ae&&(c.remove(ae),ae.geometry.dispose()),ee=new vt(ui(p.foliageCount,s,o),f),ee.frustumCulled=!1,G=new vt(di(p.ribbonCount,s,o),S),G.frustumCulled=!1,X=new vt(fi(p.vortexCount,s,o),w),X.frustumCulled=!1,fe=new vt(hi(p.starfieldCount,s,o),y),fe.frustumCulled=!1,fe.renderOrder=-50,ae=new eo(pi(p.snowCount,s,o),g),ae.frustumCulled=!1,ae.renderOrder=25,x.add(ee),x.add(G),T.add(X),c.add(fe),c.add(ae),R.rebuildCapacity(p.stagePointCount),te()}Mt();let ke=e.clientWidth||1280,at=e.clientHeight||720,ze=pr(ke,at,38),Ge=0,it=0,Xe=ze.polarRad,_e=ze.polarRad,je=1,Te=1,It=!1,v=!1,q=!1,pe=0,W=0,Ie=0,$e=0,J=0,D=0,Le=0,be=0,Oe=0,Pe=0,Se=null,A=!1;const Q=new Map;let ge=null,ie=!1,re=null,Ce=1,he=null,C=!1;function $(){const p=Ge+pe,oe=Xe+Ie;return Math.abs(p)>.018||Math.abs(oe-ze.polarRad)>.018||Math.abs(je-1)>.018}function we(){const p=O.clamp(E.scatterProgress,0,1),oe=O.lerp(je,1,p),se=ze.distance*oe,ce=(Ge+pe)*(1-p*.82),me=O.clamp(O.lerp(Xe+Ie,ze.polarRad,p*.75),Es,As),Be=Math.sin(me),Ke=Math.cos(me);u.position.set(se*Be*Math.sin(ce),ze.targetY+se*Ke,se*Be*Math.cos(ce)),u.lookAt(0,ze.targetY,0),u.updateMatrixWorld(),P.quaternion.copy(u.quaternion)}function pt(p,oe){if(!a&&!It&&J<.001&&Math.abs(Le)<.001&&Math.abs(Oe)<.001)return;!A&&!It&&Q.size===0&&he!==null&&p-he>=mr&&(it=0,_e=ze.polarRad,Te=1),!It&&Se!==null&&p-Se>=mr&&(W=0,$e=0,D=0,be=0,Pe=0);const se=1-Math.exp(-Math.min(.1,oe)*9);Ge+=(it-Ge)*se,Xe+=(_e-Xe)*se,je+=(Te-je)*se,pe+=(W-pe)*se,Ie+=($e-Ie)*se,J+=(D-J)*se,Le+=(be-Le)*se,Oe+=(Pe-Oe)*se,f.uniforms.uNebulaSpread.value=J,S.uniforms.uNebulaSpread.value=J,w.uniforms.uNebulaSpread.value=J,f.uniforms.uWindOffset.value.set(Le,Oe),S.uniforms.uWindOffset.value.set(Le,Oe),w.uniforms.uWindOffset.value.set(Le,Oe);const ce=$();ce!==C&&(C=ce,t.onCameraOffsetChange?.(ce))}const m=new ai(0,t.autoPlay??!0),ue=new ii(3e3,2e3,35);let le=null,Ae=null,tt=!1,Lt=!1,mt=!1;function ot(p,oe,se){ke=Math.max(1,p),at=Math.max(1,oe);const ce=se??(typeof window<"u"&&window.devicePixelRatio||1);_=Math.min(ce,Ms[n].maxDpr),l.setPixelRatio(_),l.setSize(ke,at,!1);const me=ke/at;u.aspect=me,ze=pr(ke,at,38),u.fov=ze.fovDeg,u.updateProjectionMatrix(),C||(Xe=ze.polarRad,_e=ze.polarRad);const Be=Math.max(.75,Math.min(1.35,at/820)),Ke=me<.75?.72:me<1?.85:1;d.uniforms.uAspect.value=me,f.uniforms.uPixelRatio.value=_,S.uniforms.uPixelRatio.value=_,w.uniforms.uPixelRatio.value=_,y.uniforms.uPixelRatio.value=_,f.uniforms.uScaleFactor.value=Be,S.uniforms.uScaleFactor.value=Be,w.uniforms.uScaleFactor.value=Be,y.uniforms.uScaleFactor.value=Be,f.uniforms.uScatterAspectScale.value=Ke,S.uniforms.uScatterAspectScale.value=Ke,w.uniforms.uScatterAspectScale.value=Ke,R.setPixelRatioAndScale(_,Be),we(),tt&&!m.isPlaying()&&He(m.getSeconds())}ot(ke,at);function an(p){if(Yt===null)return 0;const oe=p-Yt;if(oe>=qt)return Yt=null,Vt.visible=!1,Wt.opacity=0,0;const se=oe/qt;Vt.visible=!0;const ce=Tt.getAttribute("position"),me=Bs();for(let Be=0;Be<Ee;Be++){const Ke=qo[Be]??0,st=Math.min(1,Math.max(0,se*1.28-Ke*.28)),Pt=Fe.baseRadius*1.15*Math.pow(1-st,1.15),ln=st*K*2.6+Ke*K;ce.setXYZ(Be,Math.cos(ln)*Pt,.08+(me-.08)*st,Math.sin(ln)*Pt)}return ce.needsUpdate=!0,Wt.opacity=Math.sin(Math.PI*se)*.95,.55*Math.exp(-Math.pow((se-.78)*5,2))}function ws(p){if(ht===null)return 0;const oe=p-ht;if(oe>=Xt)return ht=null,0;const se=oe/Xt;return .65*Math.sin(Math.PI*se)}let _o=0;function He(p,oe){if(Lt||mt)return;ne=!1;const se=Number.isFinite(p)?p:0,ce=ri(se),me=O.clamp(E.scatterProgress,0,1),Be=O.clamp(E.reformRipple??0,0,1);x.rotation.y=ce.treeRotationY,T.rotation.y=ce.vortexRotationY;const Ke=E.showcase,st=Ke?.mode??"hidden";let Pt=_o*O.smoothstep(me,0,1);if(Ke&&st!=="hidden"){const Na=Ye(Ke.sceneId).backdrop==="night",Ga=st==="expanding"?Ke.expandProgress:st==="collecting"?1-Ke.collectProgress:st==="playing"?1:0;Pt=Na?.38+.62*O.smoothstep(Ga,0,1):0,_o=Pt}else me<=0&&(_o=0);d.uniforms.uNightBackdrop.value=Pt,g.uniforms.uVisibility.value=1-Pt,y.uniforms.uVisibility.value=1-Pt*.84,ae&&(ae.visible=Pt<.999);const cn=(st==="expanding"||st==="playing"||st==="collecting"?.34:st==="preview"?.66:1)*(1-Pt);f.uniforms.uPhase.value=ce.phase,S.uniforms.uPhase.value=ce.phase,w.uniforms.uPhase.value=ce.phase,f.uniforms.uScatter.value=me,S.uniforms.uScatter.value=me,w.uniforms.uScatter.value=me,f.uniforms.uScatterDim.value=cn,S.uniforms.uScatterDim.value=cn,w.uniforms.uScatterDim.value=cn*(1-me*.25),f.uniforms.uReformWave.value=Be,S.uniforms.uReformWave.value=Be,w.uniforms.uReformWave.value=Be,y.uniforms.uPhase.value=ce.phase,g.uniforms.uProgress.value=ce.progress,g.uniforms.uPhase.value=ce.phase,d.uniforms.uPhase.value=ce.phase,we();const un=R.update(E.showcase?{...E.showcase,ambientPhase:ce.phase,previewSeconds:Math.max(0,se)}:{mode:"hidden",sceneId:"orbit",localSeconds:0,expandProgress:0,collectProgress:0,ambientPhase:ce.phase,previewSeconds:0},u);R.emblemsGroup.visible=Y.size>0&&me<.08&&r>.85,d.uniforms.uStageDim.value=un.auroraStageDim,d.uniforms.uAuroraBoost.value=un.auroraBoost+(Y.size>=5?.22:0)+Be*.35,g.uniforms.uCenterClear.value=un.snowCenterClear;const fr=r>=.9999?1:ci(0,r,.9,1,.095);let bs=0;oe!==void 0&&(bs+=an(oe),bs+=ws(oe));const _a=st==="hidden"?1-me*.35:Math.max(0,1-me*1.4),dn=fr*_a;P.position.y=O.lerp(Bs(),2.75,me),P.visible=dn>.004,V.opacity=dn;const $a=.97+(ce.starPulse-.94)*.6,Ua=(.15+.85*fr)*(1-me*.32);P.scale.setScalar(Math.max(.01,$a*Ua*(1+bs*.18))),z.uniforms.uIntensity.value=(ce.starPulse+bs)*dn,l.render(c,u),tt||(tt=!0,t.onFirstFrame?.())}function $o(p){if(mt||(le=requestAnimationFrame($o),Lt))return;const oe=Ae!==null?p-Ae:16.67;if(Ae=p,m.isPlaying()&&i&&n!=="lite"&&ue.recordFrame(oe)){const me=n==="high"?"balanced":"lite";ur(me),t.onQualityChange?.(me)}pt(p,Math.max(.001,oe/1e3));const se=m.tick(p);(m.isPlaying()||ne||It||C||Yt!==null||ht!==null||!tt)&&He(se,p)}const nr=p=>{if(!(!a||A||E.scatterProgress>.05)){if(e.setPointerCapture(p.pointerId),Q.set(p.pointerId,{x:p.clientX,y:p.clientY}),he=null,Q.size===1)ge={x:p.clientX,y:p.clientY},ie=!1;else if(Q.size===2){const oe=[...Q.values()];re=Math.hypot(oe[0].x-oe[1].x,oe[0].y-oe[1].y),Ce=je,Te=je,q=!0,t.onManualCameraTakeover?.("zoom"),ie=!0}}},rr=p=>{if(!a||A||E.scatterProgress>.05)return;const oe=Q.get(p.pointerId);if(oe){if(Q.set(p.pointerId,{x:p.clientX,y:p.clientY}),Q.size===1){const se=p.clientX-oe.x,ce=p.clientY-oe.y;ge&&Math.hypot(p.clientX-ge.x,p.clientY-ge.y)>5&&(ie||(Ge+=pe,it=Ge,pe=0,W=0,Xe=O.clamp(Xe+Ie,Es,As),_e=Xe,Ie=0,$e=0,v=!0,t.onManualCameraTakeover?.("rotate")),ie=!0),ie&&(it-=se*.0065,_e=O.clamp(_e-ce*.0052,Es,As),m.isPlaying()||(Ge=it,Xe=_e,C=$(),t.onCameraOffsetChange?.(C),He(m.getSeconds())))}else if(Q.size===2&&re&&re>10){const se=[...Q.values()],ce=Math.hypot(se[0].x-se[1].x,se[0].y-se[1].y),me=re/Math.max(10,ce);Te=O.clamp(Ce*me,Rs,ks),m.isPlaying()||(je=Te,C=$(),t.onCameraOffsetChange?.(C),He(m.getSeconds()))}}},xs=p=>{Q.has(p.pointerId)&&(Q.delete(p.pointerId),e.hasPointerCapture(p.pointerId)&&e.releasePointerCapture(p.pointerId),Q.size<2&&(re=null),Q.size===0&&(ie?(Ge=((Ge+Math.PI)%K+K)%K-Math.PI,it=Ge,he=performance.now()):t.onBlankCanvasWake?.(),ge=null))},ar=p=>{!a||A||E.scatterProgress>.05||(p.preventDefault(),q=!0,t.onManualCameraTakeover?.("zoom"),Te=O.clamp(je+Math.sign(p.deltaY)*.08,Rs,ks),he=performance.now(),m.isPlaying()||(je=Te,C=$(),t.onCameraOffsetChange?.(C),He(m.getSeconds())))},ir=p=>{if(!a||A||E.scatterProgress>.05)return;let oe=!0;switch(p.key){case"ArrowLeft":v=!0,it-=.14;break;case"ArrowRight":v=!0,it+=.14;break;case"ArrowUp":v=!0,_e=Math.max(Es,_e-.08);break;case"ArrowDown":v=!0,_e=Math.min(As,_e+.08);break;case"+":case"=":q=!0,Te=Math.max(Rs,Te-.08);break;case"-":case"_":q=!0,Te=Math.min(ks,Te+.08);break;case"Home":dr(!m.isPlaying());return;default:oe=!1}oe&&(p.preventDefault(),he=performance.now(),m.isPlaying()||(Ge=it,Xe=_e,je=Te,C=$(),t.onCameraOffsetChange?.(C),He(m.getSeconds())))},lr=p=>{p.preventDefault(),Lt=!0,t.onContextLostChange?.(!0)},cr=()=>{Lt=!1,l.setClearColor(new M(s.backgroundHex),1),Mt(),ot(ke,at),He(m.getSeconds()),t.onContextLostChange?.(!1)};e.addEventListener("webglcontextlost",lr),e.addEventListener("webglcontextrestored",cr),a&&(e.addEventListener("pointerdown",nr),e.addEventListener("pointermove",rr),e.addEventListener("pointerup",xs),e.addEventListener("pointercancel",xs),e.addEventListener("wheel",ar,{passive:!1}),e.addEventListener("keydown",ir));function Ra(p){r=Math.min(1,Math.max(0,p)),te(),m.isPlaying()||He(m.getSeconds())}function ka(p){E={scatterProgress:O.clamp(p.scatterProgress,0,1),reformRipple:O.clamp(p.reformRipple??0,0,1),showcase:p.showcase},ne=!0,le===null&&!m.isPlaying()&&He(m.getSeconds())}function Ta(p){Y=new Set(p),R.setCollectedScenes(Y),m.isPlaying()||He(m.getSeconds())}function Ia(p){const oe=It;if(It=p.active,!p.active){oe&&(Se=performance.now(),v=!1,q=!1),D=0,be=0,Pe=0;return}if(Se=null,p.visualScale!==void 0&&!q&&E.scatterProgress<.02){const se=O.clamp(p.visualScale,.64,1.45);Te=O.clamp(1/se,Rs,ks)}v||(p.azimuthOffset!==void 0&&(W=O.clamp(p.azimuthOffset,-.52,.52)),p.polarOffset!==void 0&&($e=O.clamp(p.polarOffset,-.24,.24))),be=O.clamp(p.windX??0,-1,1)*.48,Pe=O.clamp(p.windY??0,-1,1)*.36,D=O.clamp(p.nebulaSpread??0,0,1)}function La(p){s.id!==p&&(s=so[p],l.setClearColor(new M(s.backgroundHex),1),d.uniforms.uSkyTop.value.set(s.auroraSkyTopHex),d.uniforms.uSkyMid.value.set(s.backgroundHex),d.uniforms.uSkyHorizon.value.set(s.auroraSkyHorizonHex),d.uniforms.uAuroraPrimary.value.set(s.auroraBandPrimaryHex),d.uniforms.uAuroraSecondary.value.set(s.auroraBandSecondaryHex),d.uniforms.uAuroraAccent.value.set(s.auroraBandAccentHex),V.color.set(s.starCoreHex),z.uniforms.uCoreColor.value.set(s.starCoreHex),z.uniforms.uCoronaColor.value.set(s.starCoronaHex),f.uniforms.uCrestColor.value.set(s.starCoronaHex),S.uniforms.uCrestColor.value.set(s.ribbonCoreHex),w.uniforms.uCrestColor.value.set(s.starCoronaHex),Wt.color.set(s.starCoronaHex),Mt(),He(m.getSeconds()))}function ur(p){n!==p&&(n=p,ue.reset(),Mt(),ot(ke,at),He(m.getSeconds()))}function dr(p=!1){it=0,_e=ze.polarRad,Te=1,W=0,$e=0,v=!1,q=!1,he=null,(p||!m.isPlaying())&&(Ge=0,Xe=ze.polarRad,je=1,pe=0,Ie=0,C&&(C=!1,t.onCameraOffsetChange?.(!1)),He(m.getSeconds()))}function Oa(){if(!m.isPlaying()){He(m.getSeconds());return}Yt=performance.now()}function Ha(){m.isPlaying()&&(ht=performance.now())}function Ba(){le===null&&!mt&&(Ae=null,He(m.getSeconds()),le=requestAnimationFrame($o))}function za(){m.pause(performance.now())}function Da(){m.resume(performance.now())}function qa(){mt||(mt=!0,le!==null&&(cancelAnimationFrame(le),le=null),e.removeEventListener("webglcontextlost",lr),e.removeEventListener("webglcontextrestored",cr),a&&(e.removeEventListener("pointerdown",nr),e.removeEventListener("pointermove",rr),e.removeEventListener("pointerup",xs),e.removeEventListener("pointercancel",xs),e.removeEventListener("wheel",ar),e.removeEventListener("keydown",ir)),ee?.geometry.dispose(),G?.geometry.dispose(),X?.geometry.dispose(),fe?.geometry.dispose(),ae?.geometry.dispose(),h.dispose(),Tt.dispose(),I.dispose(),j.dispose(),d.dispose(),f.dispose(),S.dispose(),w.dispose(),y.dispose(),g.dispose(),Wt.dispose(),V.dispose(),z.dispose(),R.dispose(),l.dispose())}return{renderAt:p=>{m.seek(p),He(p)},start:Ba,pause:za,resume:Da,isPlaying:()=>m.isPlaying(),getCurrentSeconds:()=>m.getSeconds(),setRevealProgress:Ra,getRevealProgress:()=>r,setGestureInput:Ia,setScatterState:ka,getScatterProgress:()=>E.scatterProgress,setCollectedScenes:Ta,setPreset:La,getPreset:()=>s,setQuality:ur,getQuality:()=>n,resize:ot,setInteractionLocked:p=>{A=p,p?(Q.clear(),he=null):C&&!It&&(he=performance.now())},resetView:dr,triggerSparkBurst:Oa,triggerCompletionPulse:Ha,dispose:qa}}class At extends Error{detail;constructor(t){super(t.message),this.name="ApiClientError",this.detail=t}}async function ji(e){let t=null;try{t=await e.json()}catch{t=null}if(e.ok)return t;const o=e.headers.get("Retry-After"),s=o?Number.parseInt(o,10):NaN,n=t&&typeof t=="object"&&"error"in t?t.error:void 0,r=n?.retryAfterSeconds??(Number.isFinite(s)&&s>0?s:void 0);throw new At({status:e.status,code:n?.code??`HTTP_${e.status}`,message:n?.message??"请求未完成，请稍后重试",field:n?.field,retryAfterSeconds:r,isOffline:!1})}async function Js(e,t={},o=8e3){const s=new AbortController,n=window.setTimeout(()=>s.abort(),o);try{const r=await fetch(e,{...t,signal:s.signal});return await ji(r)}catch(r){if(r instanceof At)throw r;const i=typeof navigator<"u"&&!navigator.onLine;throw new At({status:0,code:i?"OFFLINE":"NETWORK_ERROR",message:i?"网络连接已断开，恢复后可重试":"网络请求超时或连接异常，请稍后重试",isOffline:i})}finally{window.clearTimeout(n)}}async function Ki(){try{return await Js("/api/share-config",{method:"GET"},2200)}catch{return null}}async function Zi(e){return Js("/api/cards",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e)},3500)}async function Ji(e,t){return Js(`/api/cards/${encodeURIComponent(e)}`,{method:"GET",headers:{"X-Spark-Token":t}})}async function Qi(e,t){return Js(`/api/cards/${encodeURIComponent(e)}/spark`,{method:"POST",headers:{"Content-Type":"application/json","X-Spark-Token":t},body:JSON.stringify({clientToken:t})})}const mn=[[67,1],[72,1],[72,.5],[74,.5],[72,.5],[71,.5],[69,1],[69,1],[69,1],[74,1],[74,.5],[76,.5],[74,.5],[72,.5],[71,1],[67,1],[67,1],[76,1],[76,.5],[77,.5],[76,.5],[74,.5],[72,1],[69,1],[67,.5],[67,.5],[69,1],[74,1],[71,1],[72,2.2]];function el(e){return 440*Math.pow(2,(e-69)/12)}class tl{ctx=null;masterGain=null;schedulerId=null;noteIndex=0;nextNoteTime=0;desiredOn=!1;isRunning(){return!!(this.desiredOn&&this.ctx&&this.ctx.state==="running")}playStarChimeIfActive(){if(!this.isRunning()||!this.ctx)return;const t=this.ctx.currentTime+.02;this.playChime(79,t,.35),this.playChime(84,t+.11,.55)}wantsPlayback(){return this.desiredOn}async toggle(){return this.isRunning()?(await this.stop(),!1):this.start()}async start(){try{const t=window.AudioContext||window.webkitAudioContext;return t?(this.ctx||(this.ctx=new t,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=.12,this.masterGain.connect(this.ctx.destination)),this.ctx.state!=="running"&&await this.ctx.resume(),this.ctx.state!=="running"?(this.desiredOn=!1,!1):(this.desiredOn=!0,this.nextNoteTime=this.ctx.currentTime+.06,this.schedulerId===null&&(this.schedulerId=window.setInterval(()=>this.scheduleNotes(),120)),!0)):!1}catch{return this.desiredOn=!1,!1}}async stop(){if(this.desiredOn=!1,this.schedulerId!==null&&(window.clearInterval(this.schedulerId),this.schedulerId=null),this.ctx&&this.ctx.state==="running")try{await this.ctx.suspend()}catch{}}async suspendForBackground(){if(!(!this.desiredOn||!this.ctx)&&(this.schedulerId!==null&&(window.clearInterval(this.schedulerId),this.schedulerId=null),this.ctx.state==="running"))try{await this.ctx.suspend()}catch{}}async resumeFromBackground(){if(!this.desiredOn||!this.ctx)return!1;try{if(await this.ctx.resume(),this.ctx.state==="running")return this.nextNoteTime=this.ctx.currentTime+.08,this.schedulerId===null&&(this.schedulerId=window.setInterval(()=>this.scheduleNotes(),120)),!0}catch{}return!1}scheduleNotes(){if(!this.ctx||!this.masterGain||this.ctx.state!=="running")return;const t=.44;for(;this.nextNoteTime<this.ctx.currentTime+.35;){const o=mn[this.noteIndex%mn.length];this.playChime(o[0],this.nextNoteTime,o[1]*t),this.nextNoteTime+=o[1]*t,this.noteIndex=(this.noteIndex+1)%mn.length}}playChime(t,o,s){if(!this.ctx||!this.masterGain)return;const n=el(t),r=this.ctx.createOscillator(),i=this.ctx.createOscillator(),a=this.ctx.createGain();r.type="sine",r.frequency.setValueAtTime(n,o),i.type="triangle",i.frequency.setValueAtTime(n*3,o);const l=this.ctx.createGain();l.gain.setValueAtTime(.14,o),l.gain.exponentialRampToValueAtTime(.001,o+.28),a.gain.setValueAtTime(1e-4,o),a.gain.linearRampToValueAtTime(.85,o+.016),a.gain.exponentialRampToValueAtTime(8e-4,o+Math.max(.65,s*1.45)),r.connect(a),i.connect(l),l.connect(a),a.connect(this.masterGain);const c=o+Math.max(.7,s*1.5);r.start(o),i.start(o),r.stop(c),i.stop(c)}}const ol=.88,sl=.45,nl=.68,gr=.82,vr=.85;class rl{constructor(t={}){this.events=t}phase="TREE";selectedIndex=0;scatterProgress=0;reformStartScatter=1;reformElapsedSec=0;reformDurationSec=gr;reformRippleElapsedSec=null;expandProgress=0;collectProgress=0;playLocalSeconds=0;playbackSeq=0;activePlayCardKey="default-home";frozen=!1;reducedMotion=!1;setReducedMotion(t){this.reducedMotion=t}setFrozen(t){this.frozen=t}isFrozen(){return this.frozen}getPhase(){return this.phase}getSelectedSceneId(){return Ue[this.selectedIndex]?.id??"orbit"}getSelectedIndex(){return this.selectedIndex}triggerScatter(){return this.phase!=="TREE"?!1:(this.reformRippleElapsedSec=null,this.reducedMotion?(this.scatterProgress=1,this.transitionTo("SELECT"),!0):(this.transitionTo("SCATTER"),!0))}selectByIndex(t){if(this.phase!=="SELECT")return!1;const o=Ue.length;return this.selectedIndex=(t%o+o)%o,!0}stepSelection(t){if(this.phase!=="SELECT")return null;const o=Ue.length;return this.selectedIndex=((this.selectedIndex+t)%o+o)%o,this.getSelectedSceneId()}triggerPlaySelected(t="default-home"){return this.phase!=="SELECT"?!1:(this.playbackSeq+=1,this.activePlayCardKey=t,this.playLocalSeconds=0,this.collectProgress=0,this.reducedMotion?(this.expandProgress=1,this.transitionTo("PLAY"),!0):(this.expandProgress=0,this.transitionTo("EXPAND"),!0))}resetToTree(){this.playbackSeq+=1,this.scatterProgress=0,this.expandProgress=0,this.collectProgress=0,this.playLocalSeconds=0,this.reformRippleElapsedSec=null,this.transitionTo("TREE")}returnToSelect(){if(this.phase!=="PLAY"&&this.phase!=="EXPAND")return!1;const t=Ye(this.getSelectedSceneId());return this.phase==="PLAY"&&this.playLocalSeconds>=t.durationSeconds&&this.events.onSceneComplete?.(this.getSelectedSceneId(),this.playbackSeq,this.activePlayCardKey),this.playbackSeq+=1,this.expandProgress=0,this.collectProgress=0,this.playLocalSeconds=0,this.scatterProgress=1,this.transitionTo("SELECT"),!0}triggerReformToTree(){if(this.phase==="TREE"||this.phase==="REFORM")return!1;const t=Ye(this.getSelectedSceneId());return this.phase==="PLAY"&&this.playLocalSeconds>=t.durationSeconds&&this.events.onSceneComplete?.(this.getSelectedSceneId(),this.playbackSeq,this.activePlayCardKey),this.playbackSeq+=1,this.expandProgress=0,this.collectProgress=0,this.playLocalSeconds=0,this.reducedMotion||this.scatterProgress<=.02?(this.scatterProgress=0,this.reformRippleElapsedSec=0,this.transitionTo("TREE"),!0):(this.reformStartScatter=this.scatterProgress,this.reformElapsedSec=0,this.reformDurationSec=Math.max(.24,gr*this.reformStartScatter),this.transitionTo("REFORM"),!0)}tick(t){const o=this.frozen||!Number.isFinite(t)?0:Math.max(0,t),s=Math.min(.15,o);switch(this.reformRippleElapsedSec!==null&&!this.frozen&&(this.reformRippleElapsedSec+=s,this.reformRippleElapsedSec>=vr&&(this.reformRippleElapsedSec=null)),this.phase){case"SCATTER":{this.scatterProgress=Math.min(1,this.scatterProgress+s/ol),this.scatterProgress>=1&&(this.scatterProgress=1,this.transitionTo("SELECT"));break}case"EXPAND":{this.scatterProgress=1,this.expandProgress=Math.min(1,this.expandProgress+s/sl),this.expandProgress>=1&&(this.expandProgress=1,this.playLocalSeconds=0,this.transitionTo("PLAY"));break}case"PLAY":{this.scatterProgress=1;const n=Ye(this.getSelectedSceneId());this.playLocalSeconds+=o,this.playLocalSeconds>=n.durationSeconds&&(this.playLocalSeconds=n.durationSeconds,this.events.onSceneComplete?.(this.getSelectedSceneId(),this.playbackSeq,this.activePlayCardKey),this.reducedMotion?(this.collectProgress=0,this.transitionTo("SELECT")):(this.collectProgress=0,this.transitionTo("COLLECT")));break}case"COLLECT":{this.scatterProgress=1,this.collectProgress=Math.min(1,this.collectProgress+s/nl),this.collectProgress>=1&&(this.collectProgress=0,this.expandProgress=0,this.transitionTo("SELECT"));break}case"REFORM":{this.reformElapsedSec+=s;const n=Math.min(1,this.reformElapsedSec/this.reformDurationSec),r=1-n*n*(3-2*n);this.scatterProgress=Math.max(0,this.reformStartScatter*r),(n>=1||this.scatterProgress<=.001)&&(this.scatterProgress=0,this.reformRippleElapsedSec=0,this.transitionTo("TREE"));break}}return this.getSnapshot()}getSnapshot(){const t=this.getSelectedSceneId(),o=Ye(t);let s="hidden";this.phase==="SELECT"?s="preview":this.phase==="EXPAND"?s="expanding":this.phase==="PLAY"?s="playing":this.phase==="COLLECT"&&(s="collecting");const n=this.reformRippleElapsedSec!==null?Math.min(1,this.reformRippleElapsedSec/vr):0;return{phase:this.phase,selectedIndex:this.selectedIndex,selectedSceneId:t,scatterProgress:this.scatterProgress,reformRipple:n,expandProgress:this.expandProgress,collectProgress:this.collectProgress,playLocalSeconds:this.playLocalSeconds,playDurationSeconds:o.durationSeconds,playbackSeq:this.playbackSeq,showcaseMode:s}}transitionTo(t){if(this.phase===t)return;const o=this.phase;this.phase=t,this.events.onPhaseChange?.(t,o)}}function gt(e,t,o,s){return Math.hypot((e.x-t.x)*o,(e.y-t.y)*s)}function Et(e,t,o){return Math.min(o,Math.max(t,e))}function al(e,t,o,s){const n=[];for(const r of[5,9,13,17]){const i=e[r],a=e[r+3],l=gt(i,a,t,o),c=gt(i,e[r+1],t,o)+gt(e[r+1],e[r+2],t,o)+gt(e[r+2],a,t,o);if(l<.4*s||l<.76*c||(i.y-a.y)*o<.18*s)return;n.push((i.x-a.x)*t/l)}return n}function il(e,t,o,s){if(e.length<21||t<=0||o<=0)return{valid:!1,palmScalePx:0,openness:.5,pinchRatio:1,middleRingExtended:!1,mirroredX:0,screenX:.5,screenY:.5,normalizedY:0};const n=e[0],r=e[4],i=e[5],a=e[8],l=e[9],c=e[12],u=e[16],h=e[17],d=e[20],b=.02;if(n.x<b||n.x>1-b||n.y<b||n.y>1-b||l.x<b||l.x>1-b)return{valid:!1,palmScalePx:0,openness:.5,pinchRatio:1,middleRingExtended:!1,mirroredX:0,screenX:.5,screenY:.5,normalizedY:0};const x=gt(i,h,t,o),T=gt(n,l,t,o),P=(x+T)*.5;if(P<14)return{valid:!1,palmScalePx:P,openness:.5,pinchRatio:1,middleRingExtended:!1,mirroredX:0,screenX:.5,screenY:.5,normalizedY:0};const F=gt(n,a,t,o)/P,I=gt(n,c,t,o)/P,V=gt(n,u,t,o)/P,L=gt(n,d,t,o)/P,j=(F+I+V+L)*.25,z=Et((j-1.02)/(1.84-1.02),0,1),de=gt(r,a,t,o)/P,_=I>=1.42&&V>=1.34,f=(n.x+i.x+h.x)/3,S=(n.y+l.y)/2,w=Et(1-f,0,1),y=Et(S,0,1),g=Et((w-.5)*2,-1,1),R=Et((y-.5)*2,-1,1);return{valid:!0,fingerDirections:al(e,t,o,P),palmScalePx:P,openness:z,pinchRatio:de,middleRingExtended:_,mirroredX:g,screenX:w,screenY:y,normalizedY:R,handedness:s}}class ll{smoothedOpenness=.55;smoothedX=0;smoothedY=0;hasInitialized=!1;pinchArmed=!1;pinchHoldStartMs=null;lastPinchFiredMs=-1/0;reset(){this.hasInitialized=!1,this.pinchArmed=!1,this.pinchHoldStartMs=null}update(t,o){if(!t||!t.valid)return this.pinchArmed=!1,this.pinchHoldStartMs=null,{hasHand:!1,posture:"no-hand",openness:this.smoothedOpenness,screenX:.5,screenY:.5,mirroredX:0,normalizedY:0,visualScale:1,nebulaSpread:0,palmFollowProgress:this.computePalmFollowProgress(this.smoothedOpenness),growthVelocityPerSec:0,azimuthOffset:0,polarOffset:0,pinchTriggered:!1};t.middleRingExtended&&t.pinchRatio>=.42&&t.openness>=.35&&(this.pinchArmed=!0);const s=this.pinchArmed&&t.middleRingExtended&&t.pinchRatio<=.27;let n=!1;s?this.pinchHoldStartMs===null?this.pinchHoldStartMs=o:o-this.pinchHoldStartMs>=120&&o-this.lastPinchFiredMs>=1800&&(n=!0,this.lastPinchFiredMs=o,this.pinchArmed=!1,this.pinchHoldStartMs=null):(this.pinchHoldStartMs=null,!t.middleRingExtended&&t.openness<.25&&(this.pinchArmed=!1)),this.hasInitialized?(s||(this.smoothedOpenness+=(t.openness-this.smoothedOpenness)*.32),this.smoothedX+=(t.mirroredX-this.smoothedX)*.28,this.smoothedY+=(t.normalizedY-this.smoothedY)*.26):(this.smoothedOpenness=t.openness,this.smoothedX=t.mirroredX,this.smoothedY=t.normalizedY,this.hasInitialized=!0);const r=this.smoothedOpenness,i=Et(.64+r*.8,.64,1.44),a=r>.76?Et((r-.76)/.24,0,1):0,l=this.computePalmFollowProgress(r),c=r>=.42?.16+.14*((r-.42)/.58):0;let u="neutral";n||s?u="pinch":r<=.28?u="fist":r>=.74&&(u="open");const h=Et(.5+this.smoothedX*.5,0,1),d=Et(.5+this.smoothedY*.5,0,1);return{hasHand:!0,fingerDirections:t.fingerDirections,posture:u,openness:r,screenX:h,screenY:d,mirroredX:this.smoothedX,normalizedY:this.smoothedY,visualScale:i,nebulaSpread:a,palmFollowProgress:l,growthVelocityPerSec:c,azimuthOffset:this.smoothedX*.44,polarOffset:this.smoothedY*.16,pinchTriggered:n,handedness:t.handedness}}computePalmFollowProgress(t){return t>=.72?1:t<=.16?.06:Et(.06+(t-.16)/(.72-.16)*.94,.06,1)}}const gn=.28,ho=.4,yr=120,cl=40,ul=1500,dl=400;class fl{activeHandedness;lastFrameMs=null;lastFrameClosed=!1;treeOpenStartMs=null;requireTreeOpenRelease=!1;requireFistRelease=!1;afterLongReturn=null;fist=null;neutralFingers=null;neutralStartMs=null;lastNeutralMs=-1/0;awaitingUprightFingers=!1;waveCandidate=null;result(t="none"){return{intent:t,playArmed:this.fist?.armed??!1,awaitingUprightFingers:this.awaitingUprightFingers}}clearFingerWave(){this.neutralFingers=null,this.neutralStartMs=null,this.lastNeutralMs=-1/0,this.awaitingUprightFingers=!1,this.waveCandidate=null}evaluateFingerWave(t,o){if(!t)return this.clearFingerWave(),this.result();const s=t.reduce((l,c)=>l+c,0)/t.length;if(Math.abs(s)<=.22&&t.every(l=>Math.abs(l)<=.6))return this.waveCandidate=null,this.neutralStartMs??=o,o-this.neutralStartMs>=100&&(this.neutralFingers??=t,this.lastNeutralMs=o,this.awaitingUprightFingers=!1),this.result();this.neutralStartMs=null,o-this.lastNeutralMs>700&&(this.neutralFingers=null);const r=this.neutralFingers;if(!r||this.awaitingUprightFingers)return this.result();const i=Math.sign(s);if(!(Math.abs(s)>=.35&&t.every((l,c)=>(l-r[c])*i>=.26)))this.waveCandidate=null;else if(this.waveCandidate?.direction!==i)this.waveCandidate={direction:i,startMs:o};else if(o-this.waveCandidate.startMs>=40)return this.clearFingerWave(),this.awaitingUprightFingers=!0,this.result(i>0?"wave-next":"wave-prev");return this.result()}clearTracking(){this.activeHandedness=void 0,this.lastFrameMs=null,this.lastFrameClosed=!1,this.treeOpenStartMs=null,this.fist=null,this.clearFingerWave()}resetAll(){this.clearTracking(),this.requireTreeOpenRelease=!1,this.requireFistRelease=!1,this.afterLongReturn=null}notifyManualTransition(t){this.requireFistRelease||=this.lastFrameClosed,this.clearTracking(),this.requireTreeOpenRelease=t==="TREE",t!=="TREE"&&t!=="REFORM"&&(this.afterLongReturn=null)}notifyEnteredSelectFromScatter(){this.clearFingerWave()}notifyReturnedToTree(){this.notifyManualTransition("TREE")}evaluate(t,o,s,n=0){const r=t.handedness&&this.activeHandedness&&t.handedness!==this.activeHandedness,i=this.lastFrameMs!==null&&s-this.lastFrameMs>dl;if((!t.hasHand||r||i)&&(this.requireFistRelease||=this.lastFrameClosed,this.clearTracking(),!t.hasHand))return this.result();this.activeHandedness=t.handedness??this.activeHandedness,this.lastFrameMs=s;const a=t.openness;if(this.lastFrameClosed=a<=gn||this.fist!==null&&a<ho,this.requireTreeOpenRelease&&a<.62&&(this.requireTreeOpenRelease=!1),a>=ho&&(this.requireFistRelease=!1),this.afterLongReturn&&(o==="TREE"||o==="REFORM"))return this.afterLongReturn==="await-release"&&a>=ho?this.afterLongReturn="await-new-close":this.afterLongReturn==="await-new-close"&&o==="TREE"&&a<=gn&&(this.afterLongReturn=null),this.result();if(t.posture==="pinch")return this.requireFistRelease||=this.fist!==null,this.fist=null,this.treeOpenStartMs=null,o==="SELECT"&&!this.requireFistRelease?this.evaluateFingerWave(t.fingerDirections,s):(this.clearFingerWave(),this.result());if(o==="TREE"){if(this.fist=null,!this.requireTreeOpenRelease&&a>=.76){if(this.treeOpenStartMs??=s,s-this.treeOpenStartMs>=200)return this.treeOpenStartMs=null,this.requireTreeOpenRelease=!0,this.result("scatter")}else this.treeOpenStartMs=null;return this.result()}if(o==="REFORM")return this.fist=null,this.result();if(this.fist===null&&!this.requireFistRelease&&a<=gn&&(this.fist={startMs:s,releaseStartMs:null,playIndex:o==="SELECT"?n:null,armed:!1},this.clearFingerWave()),this.fist){(o!=="SELECT"||this.fist.playIndex!==n)&&(this.fist.playIndex=null,this.fist.armed=!1),a>=ho?this.fist.releaseStartMs??=s:this.fist.releaseStartMs=null;const l=(this.fist.releaseStartMs??s)-this.fist.startMs;if(l>ul)return this.fist=null,this.requireFistRelease=a<ho,this.requireTreeOpenRelease=!0,this.afterLongReturn=a<ho?"await-release":"await-new-close",this.result("reform-tree");if(this.fist.releaseStartMs!==null){if(s-this.fist.releaseStartMs<cl)return this.result();const c=this.fist.playIndex!==null&&l>=yr;return this.fist=null,this.result(c?"expand-play":"none")}return this.fist.armed=this.fist.playIndex!==null&&l>=yr,this.result()}return o==="SELECT"&&!this.requireFistRelease?this.evaluateFingerWave(t.fingerDirections,s):(this.clearFingerWave(),this.result())}}const hl=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]],pl="modulepreload",ml=function(e){return"/christmas-particle-tree/"+e},Sr={},gl=function(t,o,s){let n=Promise.resolve();if(o&&o.length>0){let i=function(c){return Promise.all(c.map(u=>Promise.resolve(u).then(h=>({status:"fulfilled",value:h}),h=>({status:"rejected",reason:h}))))};document.getElementsByTagName("link");const a=document.querySelector("meta[property=csp-nonce]"),l=a?.nonce||a?.getAttribute("nonce");n=i(o.map(c=>{if(c=ml(c),c in Sr)return;Sr[c]=!0;const u=c.endsWith(".css"),h=u?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${c}"]${h}`))return;const d=document.createElement("link");if(d.rel=u?"stylesheet":pl,u||(d.as="script"),d.crossOrigin="",d.href=c,l&&d.setAttribute("nonce",l),document.head.appendChild(d),u)return new Promise((b,x)=>{d.addEventListener("load",b),d.addEventListener("error",()=>x(new Error(`Unable to preload CSS for ${c}`)))})}))}function r(i){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=i,window.dispatchEvent(a),!a.defaultPrevented)throw i}return n.then(i=>{for(const a of i||[])a.status==="rejected"&&r(a.reason);return t().catch(r)})};let No=null;function vl(e="/christmas-particle-tree/",t=document.baseURI){const o=e.endsWith("/")?e:`${e}/`,s=new URL(o,t);return{wasmBaseUrl:new URL("mediapipe/wasm",s).toString().replace(/\/+$/,""),modelUrl:new URL("mediapipe/hand_landmarker.task",s).toString()}}async function yl(){return No||(No=(async()=>{try{const e=await gl(()=>import("./vision_bundle-CR52OEzc.js"),[]),{wasmBaseUrl:t,modelUrl:o}=vl(),s=await e.FilesetResolver.forVisionTasks(t);try{return await e.HandLandmarker.createFromOptions(s,{baseOptions:{modelAssetPath:o,delegate:"GPU"},runningMode:"VIDEO",numHands:1,minHandDetectionConfidence:.5,minHandPresenceConfidence:.5,minTrackingConfidence:.5})}catch{return await e.HandLandmarker.createFromOptions(s,{baseOptions:{modelAssetPath:o,delegate:"CPU"},runningMode:"VIDEO",numHands:1})}}catch(e){throw No=null,e}})(),No)}class Sl{constructor(t,o){this.callbacks=o,this.mirrorCanvas=t,this.mirrorCtx=t.getContext("2d"),this.videoEl=document.createElement("video"),this.videoEl.playsInline=!0,this.videoEl.muted=!0,this.videoEl.autoplay=!0}sessionId=0;status="idle";stream=null;videoEl;mirrorCanvas;mirrorCtx;showMirroredVideo=!1;stateMachine=new ll;timerId=null;slowPermissionTimer=null;inferenceBusy=!1;lastVideoTime=-1;lastHandSeenMs=0;getStatus(){return this.status}setShowMirroredVideo(t){this.showMirroredVideo=t}isShowingMirroredVideo(){return this.showMirroredVideo}async start(){if(this.status==="requesting-permission"||this.status==="loading-model"||this.status==="running")return;const t=++this.sessionId;if(this.showMirroredVideo=!1,this.stateMachine.reset(),typeof window<"u"&&!window.isSecureContext&&window.location.hostname!=="localhost"&&window.location.hostname!=="127.0.0.1"){this.status="error",this.callbacks.onStatusChange("error","当前连接不支持调用摄像头，请通过 HTTPS 或 localhost 打开，或直接使用星轨进度。","insecure-context");return}if(!navigator.mediaDevices?.getUserMedia){this.status="error",this.callbacks.onStatusChange("error","当前浏览器不支持摄像头接口，可使用星轨进度或自动生长。","no-device");return}this.status="requesting-permission",this.callbacks.onStatusChange("requesting-permission","正在等待浏览器摄像头授权…"),window.clearTimeout(this.slowPermissionTimer??void 0),this.slowPermissionTimer=window.setTimeout(()=>{this.sessionId===t&&this.status==="requesting-permission"&&this.callbacks.onStatusChange("requesting-permission","仍在等待浏览器授权，可点击取消开启或使用星轨进度。")},4500);let o;try{o=await navigator.mediaDevices.getUserMedia({audio:!1,video:{facingMode:"user",width:{ideal:640},height:{ideal:480}}})}catch(n){if(window.clearTimeout(this.slowPermissionTimer??void 0),this.sessionId!==t)return;const r=n instanceof DOMException?n.name:"";r==="NotAllowedError"||r==="PermissionDeniedError"?(this.status="error",this.callbacks.onStatusChange("error","未获得摄像头权限，可在浏览器网站权限中允许后再点重试，或使用星轨进度。","denied")):r==="NotFoundError"||r==="DevicesNotFoundError"?(this.status="error",this.callbacks.onStatusChange("error","未检测到可用摄像头，连接摄像头后可重试，或使用星轨进度。","no-device")):(this.status="error",this.callbacks.onStatusChange("error","摄像头暂时无法打开（可能被其他应用占用），可使用星轨进度。","unknown"));return}if(window.clearTimeout(this.slowPermissionTimer??void 0),this.sessionId!==t){o.getTracks().forEach(n=>n.stop());return}this.stream=o;for(const n of o.getVideoTracks())n.addEventListener("ended",()=>{this.sessionId===t&&(this.sessionId+=1,this.cleanupSessionResources(),this.status="error",this.callbacks.onStatusChange("error","摄像头连接已中断，重新连接后可重试。","disconnected"))});this.videoEl.srcObject=o;try{await this.videoEl.play()}catch{if(this.sessionId!==t){o.getTracks().forEach(n=>n.stop());return}this.cleanupSessionResources(),this.status="error",this.callbacks.onStatusChange("error","摄像头画面未能正常播放，请点击重试或使用星轨进度。","unknown");return}if(this.sessionId!==t){o.getTracks().forEach(n=>n.stop());return}this.status="loading-model",this.callbacks.onStatusChange("loading-model","正在加载本机手势识别组件…");let s;try{s=await yl()}catch{if(this.sessionId!==t){o.getTracks().forEach(n=>n.stop());return}this.cleanupSessionResources(),this.status="error",this.callbacks.onStatusChange("error","手势识别组件加载未成功，可点击重试或使用星轨进度。","model-failed");return}if(this.sessionId!==t){o.getTracks().forEach(n=>n.stop());return}this.status="running",this.lastHandSeenMs=performance.now(),this.lastVideoTime=-1,this.callbacks.onStatusChange("running","摄像头已开启，仅显示手部骨架"),this.timerId=window.setInterval(()=>{this.sessionId!==t||this.status!=="running"||this.processVideoFrame(s,t)},50)}stop(t="本页已停止使用摄像头"){this.status!=="idle"&&(this.sessionId+=1,this.cleanupSessionResources(),this.status="idle",this.callbacks.onFrame(this.stateMachine.update(null,performance.now()),!1),this.callbacks.onStatusChange("idle",t))}cleanupSessionResources(){if(window.clearTimeout(this.slowPermissionTimer??void 0),this.slowPermissionTimer=null,this.timerId!==null&&(window.clearInterval(this.timerId),this.timerId=null),this.stream){for(const t of this.stream.getTracks())t.stop();this.stream=null}this.videoEl.pause(),this.videoEl.srcObject=null,this.inferenceBusy=!1,this.clearMirrorCanvas()}processVideoFrame(t,o){if(this.inferenceBusy||this.videoEl.readyState<2||this.videoEl.videoWidth<=0||this.videoEl.currentTime===this.lastVideoTime)return;this.inferenceBusy=!0,this.lastVideoTime=this.videoEl.currentTime;const s=performance.now();try{const n=t.detectForVideo(this.videoEl,s);if(this.sessionId!==o)return;const r=n.landmarks?.[0],i=n.handednesses?.[0]?.[0]?.categoryName,a=r?il(r,this.videoEl.videoWidth,this.videoEl.videoHeight,i):null;a?.valid&&(this.lastHandSeenMs=s);const l=this.stateMachine.update(a,s);this.drawMirrorOverlay(r&&a?.valid?r:null),this.callbacks.onFrame(l,s-this.lastHandSeenMs>=3e3)}catch{}finally{this.inferenceBusy=!1}}clearMirrorCanvas(){this.mirrorCtx&&this.mirrorCtx.clearRect(0,0,this.mirrorCanvas.width,this.mirrorCanvas.height)}drawMirrorOverlay(t){const o=this.mirrorCtx;if(!o)return;const s=this.mirrorCanvas.width,n=this.mirrorCanvas.height;if(o.clearRect(0,0,s,n),this.showMirroredVideo&&this.videoEl.readyState>=2&&(o.save(),o.globalAlpha=.36,o.translate(s,0),o.scale(-1,1),o.drawImage(this.videoEl,0,0,s,n),o.restore()),!t||t.length<21)return;o.save(),o.lineCap="round",o.lineJoin="round",o.strokeStyle="rgba(246, 178, 208, 0.78)",o.lineWidth=2,o.shadowColor="rgba(255, 213, 115, 0.65)",o.shadowBlur=6;for(const[i,a]of hl){const l=t[i],c=t[a];o.beginPath(),o.moveTo((1-l.x)*s,l.y*n),o.lineTo((1-c.x)*s,c.y*n),o.stroke()}const r=new Set([4,8,12,16,20]);for(let i=0;i<t.length;i++){const a=t[i],l=(1-a.x)*s,c=a.y*n,u=r.has(i);o.beginPath(),o.fillStyle=u?"#FFE299":"#FFF2F7",o.arc(l,c,u?3.3:2.1,0,Math.PI*2),o.fill()}o.restore()}}const wl=new Intl.Segmenter("zh",{granularity:"grapheme"}),xl=/^[A-Za-z0-9]{6,12}$/,wr=/^[A-Za-z0-9_-]{8,64}$/,kt=/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,$n=/[\r\n\u2028\u2029]/u,Zr=/\r\n|[\r\n\u2028\u2029]/gu;function ut(e){if(!e)return 0;let t=0;for(const o of wl.segment(e))t+=1;return t}function Ot(e){return e.replace(kt,"").replace(Zr," ").trim()}function xr(e){return e.replace(Zr,`
`).replace(kt,"").trim()}function bl(e){return xl.test(e)}function Bt(e){return e==="instant"||e==="summon"}function Jr(e){if(kt.test(e))return kt.lastIndex=0,{valid:!1,normalized:Ot(e),count:ut(e.trim()),errorMessage:"画面主标题不能包含控制字符"};if($n.test(e))return{valid:!1,normalized:Ot(e),count:ut(e.trim()),errorMessage:"画面主标题不支持换行"};const t=Ot(e),o=ut(t);return o>36?{valid:!1,normalized:t,count:o,errorMessage:"画面主标题最多 36 个字符"}:{valid:!0,normalized:t||"Merry Christmas",count:o,errorMessage:""}}function Qr(e){if(kt.test(e))return kt.lastIndex=0,{valid:!1,normalized:Ot(e),count:ut(e.trim()),errorMessage:"收件人称呼不能包含控制字符"};if($n.test(e))return{valid:!1,normalized:Ot(e),count:ut(e.trim()),errorMessage:"收件人称呼不支持换行"};const t=Ot(e),o=ut(t);return o===0?{valid:!1,normalized:"",count:0,errorMessage:"请填写收件人称呼"}:o>24?{valid:!1,normalized:t,count:o,errorMessage:"收件人称呼最多 24 个字符"}:{valid:!0,normalized:t,count:o,errorMessage:""}}function ea(e){if(kt.test(e))return kt.lastIndex=0,{valid:!1,normalized:xr(e),count:ut(e.trim()),errorMessage:"祝福内容不能包含控制字符"};const t=xr(e),o=ut(t);return o===0?{valid:!1,normalized:"",count:0,errorMessage:"请填写祝福内容"}:o>160?{valid:!1,normalized:t,count:o,errorMessage:"祝福内容最多 160 个字符"}:t.split(`
`).length>6?{valid:!1,normalized:t,count:o,errorMessage:"祝福内容最多支持 6 行"}:{valid:!0,normalized:t,count:o,errorMessage:""}}function ta(e){if(kt.test(e))return kt.lastIndex=0,{valid:!1,normalized:Ot(e),count:ut(e.trim()),errorMessage:"署名不能包含控制字符"};if($n.test(e))return{valid:!1,normalized:Ot(e),count:ut(e.trim()),errorMessage:"署名不支持换行"};const t=Ot(e),o=ut(t);return o>24?{valid:!1,normalized:t,count:o,errorMessage:"署名最多 24 个字符"}:{valid:!0,normalized:t,count:o,errorMessage:""}}function Un(e){const t={};ls(e.presetId)||(t.presetId="不支持的主题配色"),Bt(e.revealMode)||(t.revealMode="不支持的呈现方式");const o=Jr(e.headline);o.valid||(t.headline=o.errorMessage);const s=Qr(e.recipient);s.valid||(t.recipient=s.errorMessage);const n=ea(e.message);n.valid||(t.message=n.errorMessage);const r=ta(e.sender);return r.valid||(t.sender=r.errorMessage),{valid:Object.keys(t).length===0,payload:{presetId:ls(e.presetId)?e.presetId:"douyin-rose-gold",revealMode:Bt(e.revealMode)?e.revealMode:"summon",headline:o.normalized,recipient:s.normalized,message:n.normalized,sender:r.normalized},errors:t}}const br="christmas_tree_spark_token_v1";let Ts=null;function Cl(){try{const s=window.localStorage.getItem(br);if(s&&wr.test(s))return s}catch{}if(Ts&&wr.test(Ts))return Ts;const e=new Uint8Array(12);crypto.getRandomValues(e);const o=`tok_${Array.from(e,s=>s.toString(16).padStart(2,"0")).join("")}`;Ts=o;try{window.localStorage.setItem(br,o)}catch{}return o}const Cr=1800,Ml=2400,Qs=/^[A-Za-z0-9_-]{6,24}$/,Mr="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";function Nn(e=8){const t=new Uint8Array(e);crypto.getRandomValues(t);let o="";for(let s=0;s<e;s++)o+=Mr[t[s]%Mr.length];return o}function Pl(e){let t="";for(let o=0;o<e.length;o++)t+=String.fromCharCode(e[o]);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function Fl(e){if(!e||!/^[A-Za-z0-9_-]+$/.test(e))return null;const t=e.length%4;if(t===1)return null;const o=e.replace(/-/g,"+").replace(/_/g,"/")+(t===0?"":"=".repeat(4-t));try{const s=atob(o),n=new Uint8Array(s.length);for(let r=0;r<s.length;r++)n[r]=s.charCodeAt(r);return n}catch{return null}}function El(e){const t={v:1,id:Qs.test(e.id)?e.id:Nn(8),presetId:e.presetId,revealMode:e.revealMode,headline:e.headline,recipient:e.recipient,message:e.message,sender:e.sender},o=new TextEncoder().encode(JSON.stringify(t));return`#card=v1.${Pl(o)}`}function oa(e){const t=e.trim().toLowerCase().replace(/^\[|\]$/g,"").replace(/\.$/,"");if(!t||t==="localhost"||t==="0.0.0.0"||t==="::"||t==="::1"||t.endsWith(".local")||/^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(t)||/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(t)||/^192\.168\.\d{1,3}\.\d{1,3}$/.test(t))return!0;const o=/^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(t);if(o){const s=Number(o[1]);if(s>=16&&s<=31)return!0}return!1}function en(e){const t=e?.trim();if(!t)return null;try{const o=new URL(t);if(o.protocol!=="https:"||o.username||o.password||o.search||o.hash||oa(o.hostname))return null;const s=o.pathname.replace(/\/+$/,"");return`${o.origin}${s}/`}catch{return null}}function Al(e,t=window.location){const o=en(e);if(o)return{baseUrl:o,isPublicHttps:!0};const s=n=>{const r=n.replace(/\/c\/[^/]+\/?$/,"/");return r.endsWith("/")?r:r.replace(/\/[^/]*$/,"/")};return t.protocol==="https:"&&!oa(t.hostname)?{baseUrl:`${t.origin}${s(t.pathname)}`,isPublicHttps:!0}:{baseUrl:`${t.origin}${s(t.pathname)}`,isPublicHttps:!1}}function Pr(e,t,o,s=window.location){const n=Un(e);if(!n.valid)return{ok:!1,errorMessage:Object.values(n.errors).find(Boolean)??"请检查贺卡填写内容"};const r=Qs.test(t)?t:Nn(8),i=El({id:r,...n.payload}),{baseUrl:a,isPublicHttps:l}=Al(o,s),c=`${a}${i}`;if(c.length>Cr)return{ok:!1,errorMessage:`链接超出 ${c.length-Cr} 个字符，请精简文字或表情`};const u={slug:r,presetId:n.payload.presetId,revealMode:n.payload.revealMode,headline:n.payload.headline,recipient:n.payload.recipient,message:n.payload.message,sender:n.payload.sender,sparkCount:0,viewCount:0,createdAt:new Date().toISOString()};return{ok:!0,cardId:r,shareHash:i,shareUrl:c,isPublicHttps:l,card:u}}function Rl(e){if(!e)return{kind:"none"};let t=e.trim();const o=t.indexOf("#");if(o>=0)t=t.slice(o);else if(t.startsWith("card="))t=`#${t}`;else return{kind:"none"};if(!t.startsWith("#card="))return{kind:"none"};if(t.length>Ml)return{kind:"invalid",message:"链接不完整，已打开默认贺卡"};const s=t.slice(6),n=s.indexOf(".");if(n<=0)return{kind:"invalid",message:"链接不完整，已打开默认贺卡"};const r=s.slice(0,n),i=s.slice(n+1);if(!/^v\d+$/.test(r))return{kind:"invalid",message:"链接不完整，已打开默认贺卡"};if(r!=="v1")return{kind:"unsupported-version",message:"暂不支持此版本，已打开默认贺卡"};const a=Fl(i);if(!a)return{kind:"invalid",message:"链接不完整，已打开默认贺卡"};let l;try{const d=new TextDecoder("utf-8",{fatal:!0}).decode(a);l=JSON.parse(d)}catch{return{kind:"invalid",message:"链接不完整，已打开默认贺卡"}}if(!l||typeof l!="object"||Array.isArray(l))return{kind:"invalid",message:"链接不完整，已打开默认贺卡"};const c=l;if(c.v!==1||typeof c.id!="string"||!Qs.test(c.id)||!ls(c.presetId)||!Bt(c.revealMode)||typeof c.headline!="string"||typeof c.recipient!="string"||typeof c.message!="string"||typeof c.sender!="string")return{kind:"invalid",message:"链接不完整，已打开默认贺卡"};const u=Un({presetId:c.presetId,revealMode:c.revealMode,headline:c.headline,recipient:c.recipient,message:c.message,sender:c.sender});if(!u.valid)return{kind:"invalid",message:"链接不完整，已打开默认贺卡"};const h={v:1,id:c.id,...u.payload};return{kind:"ok",payload:h,card:{slug:h.id,presetId:h.presetId,revealMode:h.revealMode,headline:h.headline,recipient:h.recipient,message:h.message,sender:h.sender,sparkCount:0,viewCount:0,createdAt:""}}}const sa="christmas_tree_v3_collections",Pn=new Map;function na(e){const t=e?.trim();return t&&Qs.test(t)?t:"default-home"}function ra(){const e=Object.create(null);try{const t=window.localStorage.getItem(sa);if(!t)return e;const o=JSON.parse(t);if(!o||typeof o!="object"||Array.isArray(o))return e;for(const[s,n]of Object.entries(o))Object.hasOwn(o,s)&&Array.isArray(n)&&(e[s]=n.filter(ni));return e}catch{return e}}function tn(e){const t=na(e),o=ra(),s=Object.hasOwn(o,t)?o[t]:void 0,n=Pn.get(t),r=new Set([...s??[],...n?[...n]:[]]);return Pn.set(t,r),new Set(r)}function kl(e,t){const o=na(e),s=tn(o),n=s.has(t),r=s.size>=Ue.length;s.add(t),Pn.set(o,new Set(s));try{const i=ra();delete i[o],i[o]=[...s];const a=Object.entries(i).slice(-60);window.localStorage.setItem(sa,JSON.stringify(Object.fromEntries(a)))}catch{}return{collected:new Set(s),newlyLit:!n,completedAllFive:!r&&s.size>=Ue.length}}const Je=document.querySelector("#stage"),St=document.querySelector("#scene-poster"),Tl=document.querySelector("#scene-canvas"),Wo=document.querySelector("#card-loading-pill"),vs=document.querySelector("#preview-banner"),Fn=document.querySelector("#btn-exit-preview"),vn=document.querySelector("#greeting-title"),Qo=document.querySelector("#hud-bottom"),Il=document.querySelector("#camera-guard-widget"),Gn=document.querySelector("#mirror-frame"),Ll=document.querySelector("#constellation-mirror"),Kt=document.querySelector("#mirror-posture-badge"),aa=document.querySelector("#btn-camera-guard-stop"),Ro=document.querySelector("#seal-panel"),Ol=document.querySelector("#seal-recipient"),mo=document.querySelector("#btn-seal-camera"),Hl=document.querySelector("#btn-seal-direct-open"),Ut=document.querySelector("#wish-panel"),Wn=document.querySelector("#wish-recipient"),es=document.querySelector("#btn-toggle-wish"),yn=document.querySelector("#wish-full-headline"),Bl=document.querySelector("#wish-message"),Is=document.querySelector("#wish-sender"),yt=document.querySelector("#btn-spark"),Fr=document.querySelector("#btn-make-own"),De=document.querySelector("#spark-feedback"),js=document.querySelector("#notice-panel"),zl=document.querySelector("#notice-text"),xo=document.querySelector("#btn-retry-load"),Er=document.querySelector("#btn-notice-create"),ao=document.querySelector("#gesture-stage-panel"),Dl=document.querySelector("#reveal-stage-readout"),ql=document.querySelector("#btn-close-stage-panel"),ko=document.querySelector("#input-reveal-slider"),Vo=document.querySelector("#btn-auto-grow"),bo=document.querySelector("#btn-panel-camera"),ia=document.querySelector("#btn-resume-gesture-progress"),_l=document.querySelector("#camera-running-options"),Ar=document.querySelector("#btn-palm-follow"),En=document.querySelector("#btn-mirror-video"),An=document.querySelector("#camera-status-text"),Rr=document.querySelector("#control-dock"),qs=document.querySelector("#btn-open-customize"),ts=document.querySelector("#btn-open-showcase"),os=document.querySelector("#btn-open-gesture"),Co=document.querySelector("#btn-open-growth"),Rn=document.querySelector("#btn-music-box"),Yo=document.querySelector("#btn-motion-toggle"),kn=document.querySelector("#btn-reset-view"),la=document.querySelector("#btn-hide-ui"),us=document.querySelector("#btn-show-ui"),Ks=document.querySelector("#showcase-hud"),Go=document.querySelector("#showcase-title-card"),$l=document.querySelector("#showcase-scene-index"),Ul=document.querySelector("#showcase-scene-title"),Nl=document.querySelector("#showcase-scene-subtitle"),Xo=document.querySelector("#showcase-select-row"),kr=document.querySelector("#gallery-dock"),Gl=document.querySelector("#btn-scene-prev"),Wl=document.querySelector("#btn-scene-next"),Ls=document.querySelector("#showcase-select-actions"),Vn=document.querySelector("#btn-scene-play"),Vl=document.querySelector("#btn-reform-tree"),Os=document.querySelector("#showcase-play-capsule"),Yl=document.querySelector("#play-capsule-title"),Xl=document.querySelector("#play-capsule-progress"),jl=document.querySelector("#btn-back-to-select"),Kl=document.querySelector("#btn-play-reform"),jo=document.querySelector("#gesture-hint-bar"),Tr=document.querySelector("#toast-region"),N=document.querySelector("#customize-dialog"),ds=document.querySelector("#dialog-form-view"),To=document.querySelector("#dialog-result-view"),ca=document.querySelector("#result-title"),Io=document.querySelector("#customize-form"),Zl=document.querySelector("#btn-dialog-close-top"),Jl=document.querySelector("#btn-result-close-top"),Ql=document.querySelector("#btn-dialog-cancel"),Ft=document.querySelector("#btn-submit-card"),go=document.querySelector("#form-submit-error"),_t=document.querySelector("#form-submit-error-text"),Yn=document.querySelector("#input-headline"),ys=document.querySelector("#input-recipient"),Xn=document.querySelector("#input-message"),jn=document.querySelector("#input-sender"),ec=document.querySelector("#count-headline"),tc=document.querySelector("#count-recipient"),oc=document.querySelector("#count-message"),sc=document.querySelector("#count-sender"),_s=document.querySelector("#output-share-url"),nc=document.querySelector("#share-local-warning"),ua=document.querySelector("#btn-share-card"),po=document.querySelector("#btn-copy-url"),Jt=document.querySelector("#copy-status-bubble"),ss=document.querySelector("#copy-feedback"),rc=document.querySelector("#btn-preview-recipient"),ac=document.querySelector("#btn-continue-edit"),ic=document.querySelector("#btn-create-another"),Ir=document.querySelector("#live-announcer");let Lr,Or="";function Z(e,t=120){window.clearTimeout(Lr),Ir.textContent="";let o=e;o===Or&&(o+=" "),Or=o,Lr=window.setTimeout(()=>{Ir.textContent=o},t)}let Hr,$s=null;function Us(e){if(N.open){$s=e;return}window.clearTimeout(Hr),Tr.textContent="";const t=document.createElement("div");t.className="toast-pill",t.textContent=e,Tr.append(t),Hr=window.setTimeout(()=>{t.remove()},2400)}const da="christmas_tree_draft_v3",Tn="christmas_tree_generated_v3",In="christmas_tree_unsealed_slugs_v1";function fa(e){try{const t=window.localStorage.getItem(In);if(!t)return!1;const o=JSON.parse(t);return Array.isArray(o)&&o.includes(e)}catch{return!1}}function lc(e){try{const t=window.localStorage.getItem(In),o=t?JSON.parse(t):[],s=Array.isArray(o)?o.filter(n=>typeof n=="string"):[];s.includes(e)||(s.push(e),window.localStorage.setItem(In,JSON.stringify(s.slice(-100))))}catch{}}let io={presetId:"douyin-rose-gold",revealMode:"summon",headline:"",recipient:"",message:"",sender:""},Re=null;function cc(){try{const e=window.sessionStorage.getItem(da);if(e){const o=JSON.parse(e);io={presetId:ls(o.presetId)?o.presetId:"douyin-rose-gold",revealMode:Bt(o.revealMode)?o.revealMode:"summon",headline:typeof o.headline=="string"?o.headline:"",recipient:typeof o.recipient=="string"?o.recipient:"",message:typeof o.message=="string"?o.message:"",sender:typeof o.sender=="string"?o.sender:""}}const t=window.sessionStorage.getItem(Tn);if(t){const o=JSON.parse(t);o?.card?.slug&&o.shareUrl&&(Re={card:o.card,shareUrl:o.shareUrl,isPublicHttps:!!o.isPublicHttps})}}catch{}}function Kn(e){io={...e};try{window.sessionStorage.setItem(da,JSON.stringify(io))}catch{}}function uc(e){Re=e;try{e?window.sessionStorage.setItem(Tn,JSON.stringify(e)):window.sessionStorage.removeItem(Tn)}catch{}Bo()}cc();let Ns=en("https://wxy331-hub.github.io/christmas-particle-tree/");Ki().then(e=>{if(e?.publicShareOrigin){const t=en(e.publicShareOrigin);t&&(Ns=t)}});let qe={mode:"home",presetId:"douyin-rose-gold",headline:"Merry Christmas",card:null,isStatelessCard:!1,viewerHasSparked:!1,wishCollapsed:!1,cardUnsealed:!0,revealProgress:1,errorMessage:"",errorCanRetry:!1},k=qe,ye=!1,fs=!1,hs=null,Gs=0,Gt=!1,Ln=!1,ha=!1,pa=!1,xe=!1,Ko=null,no="gesture",Ws=!1,Lo=!1,Zn=!1,Mo=null,Zt=null,ro=!0;const dc=5.6,ma=Cl(),Ht=new tl,dt=window.matchMedia("(prefers-reduced-motion: reduce)");let lo=null;function Oo(){return lo!==null?lo:!dt.matches}function Do(){return k.card?.slug??"default-home"}const Ss=new Map;let to=!1,ns=!1,Br="",bt=!1,Zo=0;const Qe=new fl,H=new rl({onPhaseChange:(e,t)=>{bt=!0,e==="SELECT"&&t==="SCATTER"?Qe.notifyEnteredSelectFromScatter():e==="TREE"&&Qe.notifyReturnedToTree(),Me(),$t()},onSceneComplete:(e,t,o)=>{const s=Ye(e),{collected:n,newlyLit:r,completedAllFive:i}=kl(o,e);if(o===Do()&&(B?.setCollectedScenes(n),ga(n)),Ht.playStarChimeIfActive(),i)Us("五境已集齐，回到圣诞树看星环"),Z("五境已集齐，回到圣诞树可看五曜星环");else if(r){const a=`已点亮《${s.title}》 · ${n.size}/5`;Us(a),Z(a)}else{const a=`已重温《${s.title}》`;Us(a),Z(a)}}});H.setReducedMotion(dt.matches);function fc(){kr.textContent="",Ue.forEach((e,t)=>{const o=document.createElement("button");o.type="button",o.role="tab",o.className="gallery-slot",o.dataset.sceneId=e.id,o.dataset.sceneIndex=String(t),o.setAttribute("aria-selected",t===0?"true":"false"),o.tabIndex=t===0?0:-1;const s=document.createElement("span");s.className="gallery-slot-mark",s.setAttribute("aria-hidden","true"),s.textContent="✦";const n=document.createElement("span");n.textContent=e.badgeLabel,o.append(s,n),o.addEventListener("click",r=>{if(performance.now()<xa){r.preventDefault();return}H.selectByIndex(t)&&(bt=!0,Me(!0))}),Ss.set(e.id,o),kr.append(o)})}fc();function ga(e=tn(Do())){const t=e.size;t>=Ue.length?ts.textContent="进入五境 · 5/5 ✦":t>0?ts.textContent=`进入五境 · ${t}/5`:ts.textContent="进入五境",Ue.forEach(s=>{const n=Ss.get(s.id);if(!n)return;const r=e.has(s.id);n.classList.toggle("is-collected",r),n.setAttribute("aria-label",r?`${s.title}（已点亮）`:`${s.title}（未点亮）`)});const o=H.getSelectedSceneId();Vn.textContent=e.has(o)?"再看一次":"播放"}function Me(e=!1){const t=H.getSnapshot(),o=t.phase,s=Ye(t.selectedSceneId),n=tn(Do()),r=!xe&&o!=="TREE"&&o!=="REFORM";if(Je.classList.toggle("is-showcase-open",r),Je.classList.toggle("has-night-backdrop",r&&s.backdrop==="night"),Je.classList.toggle("is-showcase-playing",o==="EXPAND"||o==="PLAY"),ts.hidden=o!=="TREE"||xe,Co.hidden=xe||o!=="TREE",!r||Gt||xe){Ks.hidden=!0;return}if(Ks.hidden=!1,$l.textContent=`0${s.index+1} / 05 · ${s.durationSeconds}s`,Ul.textContent=s.title,Nl.textContent=s.subtitle,Go.classList.toggle("is-armed",o==="SELECT"&&to),Ue.forEach((i,a)=>{const l=Ss.get(i.id);if(!l)return;const c=a===t.selectedIndex;if(l.setAttribute("aria-selected",c?"true":"false"),l.tabIndex=c?0:-1,c&&e)try{l.scrollIntoView({block:"nearest",inline:"nearest",container:"nearest"})}catch{l.scrollIntoView({block:"nearest",inline:"nearest"})}}),Vn.textContent=n.has(t.selectedSceneId)?"再看一次":"播放",o==="SCATTER")Go.hidden=!1,Xo.hidden=!1,Ls.hidden=!0,Os.hidden=!0;else if(o==="SELECT")Go.hidden=!1,Xo.hidden=!1,Ls.hidden=!1,Os.hidden=!0;else if(o==="COLLECT")Go.hidden=!0,Xo.hidden=!1,Ls.hidden=!0,Os.hidden=!0;else{Go.hidden=!0,Xo.hidden=!0,Ls.hidden=!0,Os.hidden=!1;const i=Math.max(0,Math.ceil(t.playDurationSeconds-t.playLocalSeconds));Yl.textContent=`《${s.title}》 · ${i}s`,Xl.value=t.playDurationSeconds>0?Math.min(1,t.playLocalSeconds/t.playDurationSeconds):0}}function hc(e){const t=Ss.get(e);if(!t||Ks.hidden||Xo.hidden)return;const o=t.getBoundingClientRect(),s=Math.max(1,window.innerWidth),n=Math.max(1,window.innerHeight);if(o.width<=0||o.height<=0)return;const r=o.left+o.width*.5,i=o.top+o.height*.5;return[r/s*2-1,-(i/n*2-1)]}function $t(){if(!(Ne.getStatus()==="running")||Gt||xe||N.open){jo.hidden=!0;return}const t=H.getPhase();let o="";if(t==="TREE"?o="张开手掌，进入五境":t==="SELECT"?to?o="松开播放 · 继续握满 1.5 秒回树":ns?o="四指摆回正中，可再次选片":o="四指左摆上一幕，右摆下一幕 · 短握后松开播放 · 长握 1.5 秒回树":t==="PLAY"&&(o="播完点亮图鉴 · 长握 1.5 秒回树"),!o){jo.hidden=!0;return}jo.hidden=!1,o!==Br&&(Br=o,jo.textContent=o)}let oo=null;function zt(){const e=N.open||document.hidden||Ln||xe||lo===!1;e&&!H.isFrozen()&&(Qe.notifyManualTransition(H.getPhase()),to=!1,ns=!1),e!==H.isFrozen()&&(oo=null),H.setFrozen(e)}function pc(e){return e>=.995?"树顶星已点亮":e>=.88?"正在点亮树顶五角星":e>=.42?"树身与流光丝带生长中":e>=.14?"正在凝聚圆锥树身":"正在唤醒底部星环"}function Jn(){Lo?Vo.textContent="暂停生长":k.revealProgress>=.995?Vo.textContent="重新生长":Zn&&k.revealProgress>.01?Vo.textContent="继续生长":Vo.textContent="自动生长"}function on(){const e=Ne.getStatus()==="running";ia.hidden=!(e&&no!=="gesture")}function Ct(e,t={}){const o=Math.min(1,Math.max(0,e));k.revealProgress=o,B?.setRevealProgress(o),o<.95&&(ro=!1);const s=Math.round(o*100),n=pc(o);ko.value=String(s),ko.setAttribute("aria-valuetext",`${s}%，${n}`),Dl.textContent=`${s}% · ${n}`,o>=.995&&(!ro&&(t.celebrateOnComplete??!0)&&(ro=!0,Oo()&&B?.triggerCompletionPulse(),Ht.playStarChimeIfActive()),k.mode==="recipient"&&!k.cardUnsealed&&Qn({moveFocusToWish:!1,collapseStageOnNarrow:!0})),Jn()}function ft(e=!1){Lo=!1,Zn=e&&k.revealProgress<.995,Zt=null,Mo!==null&&(cancelAnimationFrame(Mo),Mo=null),Jn()}function mc(e=!0){if(xe)return;H.getPhase()!=="TREE"&&(Qe.notifyManualTransition("REFORM"),H.triggerReformToTree()),no="auto",on(),k.revealProgress>=.995&&e&&(ro=!1,Ct(0,{celebrateOnComplete:!1})),Lo=!0,Zn=!1,Zt=null,Jn();const t=o=>{if(!Lo)return;if(Mo=requestAnimationFrame(t),document.hidden||N.open){Zt=null;return}if(Zt===null){Zt=o;return}const s=Math.min(.2,Math.max(0,(o-Zt)/1e3));Zt=o;const n=Math.min(1,k.revealProgress+s/dc);Ct(n,{celebrateOnComplete:!0}),n>=1&&ft(!1)};Mo===null&&(Mo=requestAnimationFrame(t))}function Dt(e){if(xe){ao.hidden=!0,os.hidden=!0,Co.hidden=!0;return}os.hidden=!1,Co.hidden=H.getPhase()!=="TREE",ao.hidden=!e,os.setAttribute("aria-expanded",e?"true":"false"),Co.setAttribute("aria-expanded",e?"true":"false")}function Qn(e){!k.card||k.cardUnsealed||(k.cardUnsealed=!0,ye||lc(k.card.slug),Ro.hidden=!0,sn(k.card,k.viewerHasSparked,k.wishCollapsed),e.collapseStageOnNarrow&&window.innerWidth<=680&&Ne.getStatus()!=="running"&&Dt(!1),Z("圣诞树已点亮，专属祝福已展开"),e.moveFocusToWish&&Wn.focus())}const gc=/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;function Ho(e,t){const o=so[e],s=t.trim()||"Merry Christmas";vn.textContent=s;const n=gc.test(s);vn.classList.toggle("is-cjk",n),vn.lang=n?"zh-CN":"en",document.documentElement.style.setProperty("--bg-cosmos",o.backgroundHex),document.documentElement.style.setProperty("--ink-blossom",o.headlineColor),document.documentElement.style.setProperty("--accent-rose-glow",o.headlineGlowPrimary),document.documentElement.style.setProperty("--accent-rose-soft",o.headlineGlowSecondary);const r=window.innerWidth<window.innerHeight?"portrait":"landscape";St.src=Kr(e,r),B?.setPreset(e)}function Bo(){qs.textContent=Re&&!ye?"查看已生成链接":"定制祝福"}function yo(e,t,o=!1){if(o){yt.disabled=!0,yt.textContent="正在点亮…";return}yt.disabled=t,t?yt.textContent=e>0?`✦ 星光已送达 · ${e}`:"✦ 星光已点亮":e>0?yt.textContent=`✦ 点亮一颗星 · ${e}`:yt.textContent="✦ 点亮一颗星"}function sn(e,t,o=!1){js.hidden=!0,Ro.hidden=!0,Ut.hidden=!1,Wn.textContent=`给 ${e.recipient}`,Bl.textContent=e.message,e.headline!=="Merry Christmas"?(yn.textContent=e.headline,yn.hidden=!1):yn.hidden=!0,e.sender?(Is.textContent=`— ${e.sender}`,Is.hidden=!1):(Is.textContent="",Is.hidden=!0),Ut.classList.toggle("is-collapsed",o),es.setAttribute("aria-expanded",o?"false":"true"),es.textContent=o?"读完整祝福":"收起祝福";const s=Math.ceil((Gs-Date.now())/1e3);!t&&!ye&&!k.isStatelessCard&&s>0?(yo(e.sparkCount,!1,!1),yt.disabled=!0,De.textContent=`点亮太频繁，请 ${s} 秒后再试。`,De.hidden=!1):(De.hidden=!0,yo(e.sparkCount,t,!1))}function vc(e){js.hidden=!0,Ut.hidden=!0,Ro.hidden=!1,Ol.textContent=`给 ${e.recipient}`,Dt(!0)}function Rt(e){Ho(e.presetId,e.headline),Ct(e.revealProgress,{celebrateOnComplete:!1});const t=tn(e.card?.slug??"default-home");B?.setCollectedScenes(t),ga(t),e.mode==="recipient"&&e.card?e.cardUnsealed||xe||dt.matches?(e.cardUnsealed=!0,(xe||dt.matches)&&Ct(1,{celebrateOnComplete:!1}),sn(e.card,e.viewerHasSparked,e.wishCollapsed)):vc(e.card):e.mode==="error"?(Ro.hidden=!0,Ut.hidden=!0,js.hidden=!1,zl.textContent=e.errorMessage||"贺卡内容加载未成功，请稍后重试。",xo.hidden=!e.errorCanRetry,e.errorCanRetry&&(xo.disabled=!1,xo.textContent="重新加载")):(Ro.hidden=!0,Ut.hidden=!0,js.hidden=!0),Me()}let B=null,Po=!1;function rs(){if(xe||!B){Yo.hidden=!0;return}if(dt.matches||lo!==null){Yo.hidden=!1;const e=B.isPlaying();Yo.textContent=e?"暂停动画":"播放动画"}else Yo.hidden=!0}let Vs=null;const Ne=new Sl(Ll,{onStatusChange:(e,t,o)=>{const s=e==="requesting-permission"||e==="loading-model",n=e==="running";Il.hidden=!(s||n),Gn.hidden=!n||Gt,aa.textContent=s?"取消":"关闭摄像头",_l.hidden=!n,s?(bo.textContent="取消",mo.textContent="取消"):n?(bo.textContent="关闭手势",mo.textContent="手势已开启",mo.disabled=!0,!Lo&&no!=="manual"&&(no="gesture")):(Qe.resetAll(),to=!1,ns=!1,bo.textContent=e==="error"?o==="model-failed"?"重新加载手势":"重试手势":"开启摄像头",mo.textContent="开启摄像头",mo.disabled=!1,B?.setGestureInput({active:!1})),n||En.setAttribute("aria-pressed","false"),t&&(An.textContent=t,(e==="error"||e==="running"||e==="idle")&&Z(t)),on(),Me(),$t()},onFrame:(e,t)=>{const o=performance.now(),s=Vs!==null?Math.min(.15,Math.max(0,(o-Vs)/1e3)):.05;if(Vs=o,!e.hasHand){Qe.evaluate(e,H.getPhase(),o),to=!1,ns=!1,Kt.textContent="等待手入镜",t&&(An.textContent="竖掌进入五境，掌根保持原位，四指左右摆动选片。短握后松开播放，持续握拳超过 1.5 秒回树。"),B?.setGestureInput({active:!1}),Me(),$t();return}if(H.getPhase()==="TREE"&&k.revealProgress<.995&&no==="gesture"&&Oo()){Kt.textContent=e.posture==="open"?"张掌 · 唤醒圣诞树":"手掌已识别",Ws?Ct(e.palmFollowProgress,{celebrateOnComplete:!0}):e.growthVelocityPerSec>0&&Ct(Math.min(1,k.revealProgress+e.growthVelocityPerSec*s),{celebrateOnComplete:!0}),Qe.notifyReturnedToTree(),B?.setGestureInput({active:!0,azimuthOffset:e.azimuthOffset,polarOffset:e.polarOffset});return}if(!H.isFrozen()){const r=Qe.evaluate(e,H.getPhase(),o,H.getSelectedIndex());switch(to=r.playArmed,ns=r.awaitingUprightFingers,r.intent){case"scatter":H.triggerScatter()&&Z("五境已展开，四指向左摆选上一幕，向右摆选下一幕");break;case"wave-next":{const i=H.stepSelection(1);i&&(bt=!0,Me(!0),Z(`已选中 ${Ye(i).title}`));break}case"wave-prev":{const i=H.stepSelection(-1);i&&(bt=!0,Me(!0),Z(`已选中 ${Ye(i).title}`));break}case"expand-play":{const i=Ye(H.getSelectedSceneId());H.triggerPlaySelected(Do())&&Z(`开始播放 ${i.title}`);break}case"reform-tree":H.triggerReformToTree()&&Z("已收拢回到圣诞树");break}}const n=H.getPhase();n==="SELECT"&&to?Kt.textContent="松开播放 · 长握回树":e.posture==="fist"?Kt.textContent=n==="TREE"?"握拳":"长握 1.5 秒回树":e.posture==="open"?Kt.textContent=n==="TREE"?"张掌 · 天女散花":"手掌张开":e.posture==="pinch"?Kt.textContent="轻捏 · 摘星流光":Kt.textContent="手掌已识别",e.pinchTriggered&&n==="TREE"&&(B?.triggerSparkBurst(),Ht.playStarChimeIfActive()),B?.setGestureInput({active:!0,nebulaSpread:e.nebulaSpread,azimuthOffset:e.azimuthOffset,polarOffset:e.polarOffset,windX:e.mirroredX,windY:-e.normalizedY}),Me(),$t()}});try{B=Xi(Tl,{presetId:"douyin-rose-gold",initialRevealProgress:1,autoPlay:Oo(),enableInteraction:!0,autoStepDown:!0,onFirstFrame:()=>{Po=!0,Je.classList.contains("is-awaiting-card")||St.classList.add("is-hidden")},onCameraOffsetChange:t=>{kn.hidden=!t||xe||Gt||H.getPhase()!=="TREE"},onContextLostChange:t=>{xe=t,zt(),t?(ft(!1),ps(),Ne.stop("图形上下文已切换为静态海报，已停止摄像头"),Dt(!1),k.mode==="recipient"&&k.card&&(k.cardUnsealed=!0,sn(k.card,k.viewerHasSparked,k.wishCollapsed)),Ho(k.presetId,k.headline),St.classList.remove("is-hidden"),kn.hidden=!0):(ps(),St.classList.add("is-hidden"),os.hidden=!1,Co.hidden=!1),Me(),rs()},onBlankCanvasWake:()=>{co()}});const e=()=>{Qe.resetAll(),B?.resize(window.innerWidth,window.innerHeight,window.devicePixelRatio||1)};e(),Oo()?B.start():B.renderAt(0),rs(),window.addEventListener("resize",()=>{const t=B?.getPreset().id??k.presetId,o=window.innerWidth<window.innerHeight?"portrait":"landscape";St.src=Kr(t,o),e()})}catch{xe=!0,Dt(!1),Ho("douyin-rose-gold","Merry Christmas"),St.classList.remove("is-hidden"),rs()}let On=0;typeof ResizeObserver<"u"&&new ResizeObserver(()=>{const t=Qo.hidden?0:Qo.offsetHeight;Je.style.setProperty("--hud-bottom-clearance",`${Math.ceil(t)}px`)}).observe(Qo);function ps(){H.getPhase()!=="TREE"&&H.resetToTree(),On=0,B?.setScatterState({scatterProgress:0,reformRipple:0}),Me()}function va(e){if(requestAnimationFrame(va),xe||!B){oo=null;return}zt();const t=oo!==null?Math.max(0,(e-oo)/1e3):0;oo=e;const o=H.getPhase(),s=H.isFrozen()||!B.isPlaying(),n=H.tick(t);if(!s&&(n.phase!=="TREE"||o!=="TREE"||n.reformRipple>0||On>0)||bt){bt=!1,On=n.reformRipple;const r=n.phase==="COLLECT"?hc(n.selectedSceneId):void 0;B.setScatterState({scatterProgress:n.scatterProgress,reformRipple:n.reformRipple,showcase:{mode:n.showcaseMode,sceneId:n.selectedSceneId,localSeconds:n.playLocalSeconds,expandProgress:n.expandProgress,collectProgress:n.collectProgress,collectTargetNdc:r,reducedMotion:dt.matches}}),(n.phase==="PLAY"||n.phase==="EXPAND")&&Me()}}requestAnimationFrame(va);function ya(){xe||(ft(!1),k.revealProgress<1&&Ct(1,{celebrateOnComplete:!1}),Qe.notifyManualTransition("SCATTER"),H.triggerScatter()&&(Me(),Z("已进入五境星光选择")))}ts.addEventListener("click",ya);Gl.addEventListener("click",()=>{const e=H.stepSelection(-1);e&&(bt=!0,Me(!0),Z(`已选中 ${Ye(e).title}`))});Wl.addEventListener("click",()=>{const e=H.stepSelection(1);e&&(bt=!0,Me(!0),Z(`已选中 ${Ye(e).title}`))});Vn.addEventListener("click",()=>{Qe.notifyManualTransition("EXPAND");const e=Ye(H.getSelectedSceneId());H.triggerPlaySelected(Do())&&(Me(),Z(`开始播放 ${e.title}`))});jl.addEventListener("click",()=>{Qe.notifyManualTransition("SELECT"),H.returnToSelect()&&(Me(),Z("已返回选片"))});function nn(){Qe.notifyManualTransition("REFORM"),H.triggerReformToTree()&&(Me(),Z("正在收拢回到圣诞树"))}Vl.addEventListener("click",nn);Kl.addEventListener("click",nn);let Fo=null,Sa=0,wa=0,Hn=!1,xa=0;function yc(e){H.getPhase()!=="SELECT"||N.open||!e.isPrimary||(Fo=e.pointerId,Sa=e.clientX,wa=e.clientY,Hn=!1)}function Sc(e){if(Fo!==e.pointerId||Hn)return;if(H.getPhase()!=="SELECT"){Fo=null;return}const t=e.clientX-Sa,o=e.clientY-wa;if(Math.abs(o)>36&&Math.abs(o)>Math.abs(t)){Fo=null;return}if(Math.abs(t)>=44&&Math.abs(t)>=Math.abs(o)*1.5){Hn=!0,xa=performance.now()+380;const s=H.stepSelection(t<0?1:-1);s&&(bt=!0,Me(!0),Z(`已选中 ${Ye(s).title}`))}}function ba(e){Fo===e.pointerId&&(Fo=null)}Je.addEventListener("pointerdown",yc,{passive:!0});Je.addEventListener("pointermove",Sc,{passive:!0});Je.addEventListener("pointerup",ba,{passive:!0});Je.addEventListener("pointercancel",ba,{passive:!0});window.addEventListener("keydown",e=>{if(e.isComposing||N.open)return;const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable))return;const o=H.getPhase();if(e.key==="Escape"){if(!ao.hidden){Dt(!1),e.preventDefault();return}o!=="TREE"&&o!=="REFORM"&&(nn(),e.preventDefault());return}if(o==="SELECT"&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();const s=e.key==="ArrowLeft"?-1:1,n=H.stepSelection(s);n&&(bt=!0,Me(!0),t?.classList.contains("gallery-slot")&&Ss.get(n)?.focus())}});let zr;function co(){Rr.classList.remove("is-idle"),window.clearTimeout(zr),zr=window.setTimeout(()=>{!N.open&&!Gt&&ao.hidden&&H.getPhase()==="TREE"&&Rr.classList.add("is-idle")},4e3)}window.addEventListener("pointermove",co,{passive:!0});window.addEventListener("pointerdown",co,{passive:!0});window.addEventListener("keydown",co);co();document.addEventListener("visibilitychange",()=>{zt(),document.hidden?(B?.pause(),Ne.getStatus()!=="idle"&&(Ne.stop("页面切回前台后可点击重新开启手势"),bo.textContent="恢复手势"),Ht.suspendForBackground()):(oo=null,Oo()&&B?.resume(),Ht.wantsPlayback()&&Ht.resumeFromBackground().then(e=>{Rn.setAttribute("aria-pressed",e?"true":"false")}))});window.addEventListener("pagehide",()=>{Ne.stop()});dt.addEventListener("change",()=>{H.setReducedMotion(dt.matches),lo===null&&B&&(dt.matches?(ft(!1),B.pause(),k.mode==="recipient"&&k.card&&!k.cardUnsealed&&(Ct(1,{celebrateOnComplete:!1}),Qn({moveFocusToWish:!1,collapseStageOnNarrow:!1})),B.renderAt(B.getCurrentSeconds())):document.hidden||(B.resume(),B.start())),rs()});ko.addEventListener("keydown",e=>{(e.key.startsWith("Arrow")||e.key==="Home"||e.key==="End"||e.key==="+"||e.key==="-")&&e.stopPropagation()});ko.addEventListener("input",()=>{ft(!1),no="manual",on();const e=Number(ko.value)/100;Ct(e,{celebrateOnComplete:!0})});Vo.addEventListener("click",()=>{if(Lo){ft(!0);return}mc(!0)});function Ca(){const e=Ne.getStatus();e==="running"||e==="requesting-permission"||e==="loading-model"?Ne.stop("已关闭手势识别，可继续用触屏或鼠标操作"):(Vs=null,Ne.start())}bo.addEventListener("click",Ca);mo.addEventListener("click",Ca);aa.addEventListener("click",()=>{Ne.stop("已关闭手势识别"),Gt&&us.focus()});ia.addEventListener("click",()=>{ft(!1),no="gesture",on()});Ar.addEventListener("click",()=>{Ws=!Ws,Ar.setAttribute("aria-pressed",Ws?"true":"false")});En.addEventListener("click",()=>{const e=!Ne.isShowingMirroredVideo();Ne.setShowMirroredVideo(e),En.setAttribute("aria-pressed",e?"true":"false"),An.textContent=e?"仅在本机显示半透明镜像画面，不会上传。":"摄像头已开启，仅显示手部骨架。"});os.addEventListener("click",()=>{const e=ao.hidden;Dt(e),e&&bo.focus()});Co.addEventListener("click",()=>{const e=ao.hidden;Dt(e),e&&ko.focus()});ql.addEventListener("click",()=>{Dt(!1)});Hl.addEventListener("click",()=>{ft(!1),Ne.stop("已直接展开祝福"),Qn({moveFocusToWish:!0,collapseStageOnNarrow:!0}),Ct(1,{celebrateOnComplete:!0}),Wn.focus()});function Ma(){const e=window.location.pathname.match(/\/c\/([^/?#]+)\/?$/);if(e?.[1])try{return decodeURIComponent(e[1])}catch{return e[1]}return null}function er(e){return window.innerWidth>480?!1:ut(e)>56||e.split(`
`).length>2}function Pa(e){const t=Rl(e);if(t.kind==="none")return!1;if(Zo+=1,document.documentElement.classList.remove("is-card-route-booting"),Je.classList.remove("is-awaiting-card"),Wo.hidden=!0,t.kind==="ok"){const{card:o}=t,n=(Bt(o.revealMode)?o.revealMode:"instant")==="instant"||fa(o.slug)||dt.matches||xe;return qe={mode:"recipient",presetId:o.presetId,headline:o.headline,card:o,isStatelessCard:!0,viewerHasSparked:!1,wishCollapsed:er(o.message),cardUnsealed:n,revealProgress:n?1:.06,errorMessage:"",errorCanRetry:!1},ye||(k=qe,ro=n,N.open||Rt(k)),Po&&!xe&&St.classList.add("is-hidden"),document.title=`${o.headline} · 给 ${o.recipient} 的圣诞树`,!0}return qe={mode:"error",presetId:"douyin-rose-gold",headline:"Merry Christmas",card:null,isStatelessCard:!1,viewerHasSparked:!1,wishCollapsed:!1,cardUnsealed:!0,revealProgress:1,errorMessage:t.message,errorCanRetry:!1},ye||(k=qe,N.open||Rt(k)),Po&&!xe&&St.classList.add("is-hidden"),Z(t.message),!0}const Zs=Ma();async function tr(e){const t=++Zo;if(!bl(e)){document.documentElement.classList.remove("is-card-route-booting"),Je.classList.remove("is-awaiting-card"),Wo.hidden=!0,qe={mode:"error",presetId:"douyin-rose-gold",headline:"Merry Christmas",card:null,isStatelessCard:!1,viewerHasSparked:!1,wishCollapsed:!1,cardUnsealed:!0,revealProgress:1,errorMessage:"贺卡链接格式有误，请向发送者确认。",errorCanRetry:!1},ye||(k=qe,N.open||Rt(k)),Po&&St.classList.add("is-hidden"),Z("贺卡链接格式有误，请向发送者确认。");return}!N.open&&!ye&&Je.classList.add("is-awaiting-card");const o=window.setTimeout(()=>{t===Zo&&!N.open&&!ye&&(Wo.hidden=!1)},250);xo.disabled=!0,xo.textContent="正在加载…";try{const{card:s,viewerHasSparked:n}=await Ji(e,ma);if(window.clearTimeout(o),t!==Zo)return;Wo.hidden=!0;const i=(Bt(s.revealMode)?s.revealMode:"instant")==="instant"||fa(s.slug)||dt.matches||xe;qe={mode:"recipient",presetId:s.presetId,headline:s.headline,card:s,isStatelessCard:!1,viewerHasSparked:n,wishCollapsed:er(s.message),cardUnsealed:i,revealProgress:i?1:.06,errorMessage:"",errorCanRetry:!1},ye||(k=qe,ro=i,N.open||Rt(k)),document.documentElement.classList.remove("is-card-route-booting"),Je.classList.remove("is-awaiting-card"),Po&&!xe&&St.classList.add("is-hidden"),document.title=`${s.headline} · 给 ${s.recipient} 的圣诞树`}catch(s){if(window.clearTimeout(o),t!==Zo)return;Wo.hidden=!0,document.documentElement.classList.remove("is-card-route-booting"),Je.classList.remove("is-awaiting-card");const n=s instanceof At&&s.detail.status===404,r=n?"未找到这张定制贺卡，当前展示默认圣诞树。":s instanceof At?s.detail.message:"贺卡内容加载未成功，请稍后重试。";qe={mode:"error",presetId:"douyin-rose-gold",headline:"Merry Christmas",card:null,isStatelessCard:!1,viewerHasSparked:!1,wishCollapsed:!1,cardUnsealed:!0,revealProgress:1,errorMessage:r,errorCanRetry:!n},ye||(k=qe,N.open||Rt(k)),Po&&!xe&&St.classList.add("is-hidden"),Z(r)}}Pa(window.location.hash)?Bo():Zs!==null?tr(Zs):(document.documentElement.classList.remove("is-card-route-booting"),Rt(k),Bo());window.addEventListener("hashchange",()=>{if(ye=!1,vs.hidden=!0,ps(),!Pa(window.location.hash)){const e=Ma();e!==null?tr(e):(qe={mode:"home",presetId:"douyin-rose-gold",headline:"Merry Christmas",card:null,isStatelessCard:!1,viewerHasSparked:!1,wishCollapsed:!1,cardUnsealed:!0,revealProgress:1,errorMessage:"",errorCanRetry:!1},k=qe,document.title="Merry Christmas · 定制三维粒子圣诞树",N.open||Rt(k),Bo())}});xo.addEventListener("click",()=>{Zs&&tr(Zs)});es.addEventListener("click",()=>{const e=!Ut.classList.contains("is-collapsed");Ut.classList.toggle("is-collapsed",e),k.wishCollapsed=e,es.setAttribute("aria-expanded",e?"false":"true"),es.textContent=e?"读完整祝福":"收起祝福"});let Sn;yt.addEventListener("click",async()=>{if(ye||k.isStatelessCard){B?.triggerSparkBurst(),Ht.playStarChimeIfActive(),k.isStatelessCard&&!ye?(k.viewerHasSparked=!0,yo(0,!0,!1),Z("星光已点亮")):(De.textContent="预览演示：朋友打开正式链接后可在此点亮星光。",De.hidden=!1,Z(De.textContent));return}const e=qe,t=e.card;if(!(!t||e.viewerHasSparked)){window.clearInterval(Sn),De.hidden=!0,yo(t.sparkCount,!1,!0);try{const o=await Qi(t.slug,ma);t.sparkCount=o.sparkCount,e.viewerHasSparked=!0,!N.open&&!ye&&(B?.triggerSparkBurst(),yo(t.sparkCount,!0,!1)),Z(`星光已送达，当前已点亮 ${t.sparkCount} 次`)}catch(o){if(!N.open&&!ye&&(yo(t.sparkCount,!1,!1),De.hidden=!1),o instanceof At&&o.detail.status===429){const s=o.detail.retryAfterSeconds;s&&s>0?(Gs=Date.now()+s*1e3,!N.open&&!ye&&(yt.disabled=!0,De.textContent=`点亮太频繁，请 ${s} 秒后再试。`,De.hidden=!1),Z(`点亮太频繁，请 ${s} 秒后再试。`),Sn=window.setInterval(()=>{const n=Math.ceil((Gs-Date.now())/1e3);n<=0?(window.clearInterval(Sn),Gs=0,!N.open&&!ye&&!qe.viewerHasSparked&&(yt.disabled=!1,De.hidden=!0)):!N.open&&!ye&&(yt.disabled=!0,De.hidden=!1,De.textContent=`点亮太频繁，请 ${n} 秒后再试。`)},1e3)):(De.textContent="点亮太频繁，请稍后再试。",Z(De.textContent))}else De.textContent="暂未确认点亮结果，可点击重试。",Z(De.textContent)}}});Rn.addEventListener("click",async()=>{const e=await Ht.toggle();Rn.setAttribute("aria-pressed",e?"true":"false"),e?Z("八音盒已开启"):Ht.wantsPlayback()?Z("暂时无法播放八音盒，请点按重试"):Z("八音盒已关闭")});Yo.addEventListener("click",()=>{B&&(B.isPlaying()?(lo=!1,ft(!0),B.pause(),B.renderAt(B.getCurrentSeconds()),Z("已暂停动画")):(lo=!0,B.resume(),B.start(),Z("已开始播放动画")),zt(),rs())});kn.addEventListener("click",()=>{B?.resetView(!Oo())});la.addEventListener("click",()=>{Gt=!0,ha=k.wishCollapsed,pa=!ao.hidden,Qo.hidden=!0,Ks.hidden=!0,jo.hidden=!0,vs.hidden=!0,Gn.hidden=!0,us.hidden=!1,us.focus()});us.addEventListener("click",()=>{Gt=!1,us.hidden=!0,Qo.hidden=!1,Ne.getStatus()==="running"&&(Gn.hidden=!1),ye&&(vs.hidden=!1),Dt(pa),k.wishCollapsed=ha,Rt(k),Me(),$t(),co(),la.focus()});if(!("closedBy"in HTMLDialogElement.prototype)){const e=(o,s)=>{const n=s.getBoundingClientRect();return o.clientX<n.left||o.clientX>n.right||o.clientY<n.top||o.clientY>n.bottom};let t=!1;N.addEventListener("pointerdown",o=>{t=o.target===N&&e(o,N)}),N.addEventListener("pointerup",o=>{t&&o.target===N&&e(o,N)&&N.close(),t=!1})}if(window.visualViewport){const e=()=>{!N.open||!window.visualViewport||(window.innerWidth<=680?N.style.maxHeight=`${Math.max(220,window.visualViewport.height-12)}px`:N.style.maxHeight="")};window.visualViewport.addEventListener("resize",e)}const Hs=new WeakSet,Qt=new WeakMap,wn=new WeakSet,wc=CSS.supports("selector(:user-invalid)");function Fa(e,t){const o=e.dataset.error;if(!o)return;const s=(e.getAttribute("aria-describedby")||"").split(/\s+/).filter(n=>n&&n!==o);t&&s.push(o),s.length>0?e.setAttribute("aria-describedby",s.join(" ")):e.removeAttribute("aria-describedby")}function xc(e){switch(e.name){case"headline":{const t=Jr(e.value);return{valid:t.valid,count:t.count,max:36,errorMessage:t.errorMessage}}case"recipient":{const t=Qr(e.value);return{valid:t.valid,count:t.count,max:24,errorMessage:t.errorMessage}}case"message":{const t=ea(e.value);return{valid:t.valid,count:t.count,max:160,errorMessage:t.errorMessage}}case"sender":{const t=ta(e.value);return{valid:t.valid,count:t.count,max:24,errorMessage:t.errorMessage}}default:return{valid:!0,count:0,max:100,errorMessage:""}}}function So(e,t=!1,o=!1){const s=xc(e);e.setCustomValidity(s.valid?"":s.errorMessage);const r={headline:ec,recipient:tc,message:oc,sender:sc}[e.name];r&&(r.textContent=`${s.count} / ${s.max}`,r.classList.toggle("is-over",s.count>s.max));const i=e.dataset.error,l=(i?document.getElementById(i):null)?.querySelector(".error-text");l&&s.errorMessage&&(l.textContent=s.errorMessage);let c=!1;if(wc)c=e.matches(":user-invalid");else{const u=Qt.get(e),h=o||!!(u?.interacted&&u?.blurred);c=h&&!s.valid,e.classList.toggle("user-invalid-fallback",c),e.classList.toggle("user-valid-fallback",h&&s.valid)}if(e.setAttribute("aria-invalid",c?"true":"false"),Fa(e,c),c){if(t&&!wn.has(e)){const u=e.labels?.[0]?.textContent?.trim()??"";Z(`${u}：${s.errorMessage}`,500),wn.add(e)}}else wn.delete(e);return s.valid}const or=[Yn,ys,Xn,jn];for(const e of or)e.addEventListener("compositionstart",()=>{Hs.add(e)}),e.addEventListener("compositionend",()=>{Hs.delete(e),So(e,!1),zo()}),e.addEventListener("input",()=>{const t=Qt.get(e)??{interacted:!1,blurred:!1};t.interacted=!0,Qt.set(e,t),Hs.has(e)||(So(e,!1),zo())}),e.addEventListener("blur",()=>{const t=Qt.get(e)??{interacted:!1,blurred:!1};t.blurred=!0,Qt.set(e,t),Hs.has(e)||So(e,!0)}),e.addEventListener("invalid",()=>{Qt.set(e,{interacted:!0,blurred:!0}),So(e,!1,!0)});function Ea(){const e=Io.querySelector('input[name="presetId"]:checked')?.value,t=Io.querySelector('input[name="revealMode"]:checked')?.value;return{presetId:ls(e)?e:"douyin-rose-gold",revealMode:Bt(t)?t:"summon",headline:Yn.value,recipient:ys.value,message:Xn.value,sender:jn.value}}function sr(e){const t=Io.querySelector(`input[name="presetId"][value="${e.presetId}"]`);t&&(t.checked=!0);const o=Io.querySelector(`input[name="revealMode"][value="${e.revealMode}"]`);o&&(o.checked=!0),Yn.value=e.headline,ys.value=e.recipient,Xn.value=e.message,jn.value=e.sender;for(const s of or)s.classList.remove("user-invalid-fallback","user-valid-fallback"),s.setAttribute("aria-invalid","false"),Fa(s,!1),So(s,!1)}function zo(){const e=Ea();if(Kn(e),!N.open||!To.hidden)return;const t=e.headline.trim()||"Merry Christmas";Ho(e.presetId,t),H.getPhase()==="TREE"&&B?.setRevealProgress(1),(e.recipient.trim().length>0||e.message.trim().length>0)&&H.getPhase()==="TREE"?sn({presetId:e.presetId,revealMode:e.revealMode,headline:t,recipient:e.recipient.trim()||"朋友",message:e.message.trim()||"圣诞快乐",sender:e.sender.trim(),sparkCount:0,createdAt:new Date().toISOString()},!1,!1):(Ut.hidden=!0,Ro.hidden=!0)}Io.querySelectorAll('input[name="presetId"], input[name="revealMode"]').forEach(e=>{e.addEventListener("change",()=>{zo()})});function Aa(e){_s.value=e.shareUrl,nc.hidden=e.isPublicHttps;const t=e.isPublicHttps&&typeof navigator.share=="function";ua.hidden=!t,Jt.textContent="",Jt.classList.remove("is-visible"),ss.hidden=!0}function ms(e,t){if(Ko=t??document.activeElement,ft(!1),Ne.stop("打开定制窗口，本页已停止使用摄像头"),Qe.resetAll(),ye&&(ye=!1,vs.hidden=!0,ps(),k=qe),B?.setInteractionLocked(!0),go.hidden=!0,ss.hidden=!0,e==="result"&&Re){ds.hidden=!0,To.hidden=!1,Aa(Re),Ho(Re.card.presetId,Re.card.headline),N.showModal(),zt(),$t(),ca.focus();return}e==="new-from-friend"&&(fs=!1,hs=null),Ft.textContent=fs?"生成新链接":"生成专属链接",ds.hidden=!1,To.hidden=!0,sr(io),N.showModal(),zt(),$t(),zo()}qs.addEventListener("click",()=>{ms(Re&&!ye?"result":"draft",qs)});Fr.addEventListener("click",()=>{ms("new-from-friend",Fr)});Er.addEventListener("click",()=>{ms("draft",Er)});Zl.addEventListener("click",()=>N.close());Jl.addEventListener("click",()=>N.close());Ql.addEventListener("click",()=>N.close());N.addEventListener("close",()=>{if(N.returnValue="",N.style.maxHeight="",B?.setInteractionLocked(!1),oo=null,zt(),$t(),ye||(k=qe,Rt(k)),Bo(),co(),$s){const e=$s;$s=null,Us(e)}Ko&&Ko.isConnected&&Ko.focus({preventScroll:!0}),Ko=null});let as;function Dr(){as!==void 0&&(window.clearInterval(as),as=void 0)}Io.addEventListener("submit",async e=>{e.preventDefault(),go.hidden=!0;let t=null;for(const a of or)Qt.set(a,{interacted:!0,blurred:!0}),!So(a,!1,!0)&&!t&&(t=a);const o=Ea(),s=Un(o);if(!s.valid||t){t?.focus();return}const n=Nn(8),r=Pr(s.payload,n,Ns);if(!r.ok){go.hidden=!1,_t.textContent=r.errorMessage,go.scrollIntoView({block:"nearest"}),Z(r.errorMessage);return}Dr(),Ft.disabled=!0;const i=Ft.textContent;Ft.textContent="正在生成链接…";try{let a=r.card,l=r.shareUrl,c=r.isPublicHttps,u=!1;try{const d=await Zi(s.payload);if(u=!0,a={...d.card,revealMode:d.card.revealMode??s.payload.revealMode},d.publicShareUrl)l=d.publicShareUrl,c=!0;else if(Ns){const b=Pr(s.payload,a.slug,Ns);b.ok&&(l=b.shareUrl,c=b.isPublicHttps)}else l=new URL(d.sharePath,window.location.origin).toString(),c=window.location.protocol==="https:"&&!!en(window.location.origin)}catch(d){if(d instanceof At&&d.detail.status===429||d instanceof At&&d.detail.status===400&&d.detail.code==="VALIDATION_ERROR")throw d}const h={card:a,shareUrl:l,isPublicHttps:c};uc(h),fs=!1,hs=a.slug,N.open&&(Aa(h),ds.hidden=!0,To.hidden=!1,Ho(a.presetId,a.headline),ca.focus()),Z("专属圣诞树贺卡链接已生成")}catch(a){if(N.open&&(go.hidden=!1),a instanceof At&&a.detail.status===429){const l=a.detail.retryAfterSeconds;if(l&&l>0){let c=l;_t.textContent=`生成过于频繁，请 ${c} 秒后再试。`,Z(_t.textContent),as=window.setInterval(()=>{c-=1,c<=0?(Dr(),Ft.disabled=!1,Ft.textContent=i,go.hidden=!0):_t.textContent=`生成过于频繁，请 ${c} 秒后再试。`},1e3);return}_t.textContent="生成过于频繁，请稍后再试。"}else a instanceof At?_t.textContent=a.detail.message:_t.textContent="暂时无法生成链接，请稍后重试。";Z(_t.textContent)}finally{as===void 0&&(Ft.disabled=!1,Ft.textContent=i)}});ua.addEventListener("click",async()=>{if(!(!Re||typeof navigator.share!="function")){Ln=!0,zt();try{await navigator.share({title:`${Re.card.headline} · 给 ${Re.card.recipient} 的圣诞贺卡`,text:Re.card.message,url:Re.shareUrl})}catch{}finally{Ln=!1,zt()}}});let qr,_r="";po.addEventListener("click",async()=>{const e=_s.value;if(e){window.clearTimeout(qr),po.removeAttribute("data-copied"),po.removeAttribute("data-failed");try{await navigator.clipboard.writeText(e);let t="链接已复制";t===_r&&(t+=" "),_r=t,po.setAttribute("data-copied",""),Jt.textContent="",requestAnimationFrame(()=>{Jt.textContent=t,Jt.classList.add("is-visible")}),ss.hidden=!0,qr=window.setTimeout(()=>{po.removeAttribute("data-copied"),Jt.classList.remove("is-visible"),Jt.textContent=""},2200)}catch{po.setAttribute("data-failed",""),_s.focus(),_s.select();const o=window.matchMedia("(pointer: coarse)").matches||navigator.maxTouchPoints>0?"长按上方链接选择“复制”":"已选中链接，按 Ctrl+C 或 ⌘C 复制";ss.textContent=o,ss.hidden=!1,Z(o)}}});ac.addEventListener("click",()=>{if(!Re)return;const{card:e}=Re;if(hs!==e.slug){const t={presetId:e.presetId,revealMode:Bt(e.revealMode)?e.revealMode:"summon",headline:e.headline==="Merry Christmas"?"":e.headline,recipient:e.recipient,message:e.message,sender:e.sender};Kn(t),hs=e.slug}fs=!0,Ft.textContent="生成新链接",To.hidden=!0,ds.hidden=!1,sr(io),zo(),ys.focus()});ic.addEventListener("click",()=>{const e=Re?.card.presetId??io.presetId,t=Re?.card.sender??io.sender,o={presetId:e,revealMode:"summon",headline:"",recipient:"",message:"",sender:t};Kn(o),fs=!1,hs=null,Ft.textContent="生成专属链接",To.hidden=!0,ds.hidden=!1,sr(o),zo(),ys.focus()});rc.addEventListener("click",()=>{if(!Re)return;ye=!0,ps(),N.close();const e={...Re.card},o=(Bt(e.revealMode)?e.revealMode:"summon")==="instant"||dt.matches||xe;k={mode:"recipient",presetId:e.presetId,headline:e.headline,card:e,isStatelessCard:!0,viewerHasSparked:!1,wishCollapsed:er(e.message),cardUnsealed:o,revealProgress:o?1:.06,errorMessage:"",errorCanRetry:!1},ro=o,Rt(k),vs.hidden=!1,Bo(),Fn.focus(),Z("已进入收件人视角预览")});Fn.addEventListener("click",()=>{ft(!1),ms("result",Fn)});window.__christmasScene={renderAt:e=>{B?.pause(),B?.renderAt(e)},pause:()=>B?.pause(),resume:()=>B?.resume(),getQuality:()=>B?.getQuality()??"balanced",setRevealProgress:e=>{ft(!1),Ct(e,{celebrateOnComplete:!0})},getRevealProgress:()=>B?.getRevealProgress()??1,getScatterProgress:()=>B?.getScatterProgress()??0};window.__christmasExperience={getSnapshot:()=>H.getSnapshot(),enterShowcase:()=>ya(),selectScene:e=>{H.selectByIndex(e),bt=!0,Me(!0)},playSelected:()=>{H.triggerPlaySelected(Do()),Me()},reformTree:()=>nn()};
