/* Orbit physics in the plane of flight. x points east from the pad, y points up, metres, origin at Earth's centre.
   Earth here is 1/10 scale (like Kerbal Space Program), so reaching orbit takes about two and a half minutes. */
const PH=(()=>{
const RE=640e3,G0=9.81,MU=G0*RE*RE,ATM=70e3,TARGET=85e3,VE=3000;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),D=Math.PI/180;
/* stage = [push at ignition in m/s², total Δv in m/s] */
const stageOf=([a0,dv])=>{const tau=VE/a0;return{a0,dv,tau,tb:tau*(1-Math.exp(-dv/VE))}};
const rho=h=>h>ATM?0:Math.exp(-Math.max(h,0)/7000);
const DRAG=4.5e-5;
/* one step; th = nose angle above the horizon, thr = throttle 0–1; f = seconds of full-throttle burn already used */
const accel=(st,f)=>st.a0/(1-f/st.tau);
let TUNE=[48,24000,.5];
/* local directions at a point: u = up, e = east along the flight plane, n = sideways (+z) */
const axes=s=>{const z=s.z||0,q=Math.hypot(s.x,s.y)||1e-6,r=Math.hypot(q,z),u=[s.x/r,s.y/r,z/r],e=[s.y/q,-s.x/q,0];return{r,u,e,n:[e[1]*u[2]-e[2]*u[1],e[2]*u[0]-e[0]*u[2],e[0]*u[1]-e[1]*u[0]]}};
/* nose direction from th (angle above the horizon) and si (angle sideways, out of the flight plane) */
const dir=(q,th,si=0)=>{const c=Math.cos(th)*Math.cos(si),n=Math.sin(th)*Math.cos(si),w=Math.sin(si);return[0,1,2].map(i=>q.e[i]*c+q.u[i]*n+q.n[i]*w)};
const step=(s,st,th,thr,dt,boost=1,si=0)=>{
 const q=axes(s),r=q.r,h=r-RE,vz=s.vz||0,v=Math.hypot(s.vx,s.vy,vz);
 const a=thr>0&&s.f<st.tb?accel(st,s.f)*thr*boost:0,g=MU/(r*r),d=DRAG*rho(h)*v,t=dir(q,th,si);
 s.vx+=(-g*q.u[0]+a*t[0]-d*s.vx)*dt;s.vy+=(-g*q.u[1]+a*t[1]-d*s.vy)*dt;s.vz=vz+(-g*q.u[2]+a*t[2]-d*vz)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z=(s.z||0)+s.vz*dt;if(a>0)s.f=Math.min(st.tb,s.f+thr*dt);return a};
const info=s=>{const q=axes(s),r=q.r,z=s.vz||0,vr=s.vx*q.u[0]+s.vy*q.u[1]+z*q.u[2],ve=s.vx*q.e[0]+s.vy*q.e[1],vn=s.vx*q.n[0]+s.vy*q.n[1]+z*q.n[2],vt=(ve<0?-1:1)*Math.hypot(ve,vn),v2=vr*vr+vt*vt,E=v2/2-MU/r,L=r*vt,e=Math.sqrt(Math.max(0,1+2*E*L*L/(MU*MU))),a=-MU/(2*E);
 return{r,h:r-RE,vr,vt,ve,vn,v:Math.sqrt(v2),e,a,ap:e<1?a*(1+e)-RE:Infinity,pe:(e<1?a*(1-e):L*L/MU/(1+e))-RE,ang:Math.atan2(s.x,s.y),E,L}};
/* seconds of burn needed for a given Δv across the stages that are left */
const burnTime=(dv,stages,k,f)=>{let t=0;for(;k<stages.length;k++,f=0){const s=stages[k],left=-VE*Math.log((1-s.tb/s.tau)/(1-f/s.tau));if(left>=dv){return t+(s.tau-f)*(1-Math.exp(-dv/VE))}t+=s.tb-f;dv-=left}return t+dv/25};
/* Guidance: where should the nose point right now to end up in a circular orbit at `target`? */
const guide=(s,stages,k,f,target=TARGET)=>{const i=info(s),h=i.h,rt=RE+target,vo=Math.sqrt(MU/rt);
 const early=90-TUNE[0]*Math.pow(clamp((h-250)/TUNE[1],0,1),TUNE[2]);
 if(h<9000)return early*D;
 const st=stages[Math.min(k,stages.length-1)],a=accel(st,Math.min(f,st.tb*.999)),dv=Math.max(vo-i.vt,5)*1.03;
 const T=Math.max(6,burnTime(dv,stages,k,f)),ar=6*(target-h)/(T*T)-4*i.vr/T+MU/(i.r*i.r)-i.vt*i.vt/i.r;
 const late=clamp(Math.asin(clamp(ar/a,-.7,.95))/D,-30,60),w=clamp((h-9000)/9000,0,1);return(early*(1-w)+late*w)*D};
/* Fly the guidance ahead of time: this path is the line the player follows. */
const plan=(s0,stages,k,target=TARGET,th=null)=>{const s={...s0,z:0,vz:0},pts=[],dt=.25;let t=0,wait=0,ok=false;
 for(let n=0;n<2400;n++){const i=info(s);if(n%3===0)pts.push({x:s.x,y:s.y,h:i.h,t,v:i.v,th:th??Math.PI/2});
  if(i.pe>target-6000||(i.pe>ATM+4000&&i.vt>Math.sqrt(MU/i.r))){ok=true;break}if(i.h<-50)break;
  const g=guide(s,stages,k,s.f,target);th=th===null?g:th+clamp(g-th,-9*D*dt,9*D*dt);
  if(s.f>=stages[k].tb&&k<stages.length-1&&(wait+=dt)>.8){k++;s.f=0;wait=0}
  if(k===stages.length-1&&s.f>=stages[k].tb)break;step(s,stages[k],th,1,dt);t+=dt}
 pts.push({x:s.x,y:s.y,h:info(s).h,t,v:info(s).v,th:th??0});return{pts,ok,t,k,left:1-s.f/stages[k].tb,end:s}};
/* The free-flight path: at(d, r) gives the point d radians further round the orbit */
const orbit=s=>{const i=info(s),q=axes(s),w=Math.hypot(i.ve,i.vn)||1e-9,k=[0,1,2].map(j=>(q.e[j]*i.ve+q.n[j]*i.vn)/w),p=i.L*i.L/MU,e=i.e||1e-9,nu0=(i.vr>=0?1:-1)*Math.acos(clamp((p/i.r-1)/e,-1,1));
 return{i,p,e,nu0,at:(d,r)=>{const c=Math.cos(d)*r,n=Math.sin(d)*r;return{x:q.u[0]*c+k[0]*n,y:q.u[1]*c+k[1]*n,z:q.u[2]*c+k[2]*n,h:r-RE}}}};
/* …and this is the slice of it ahead of us, cut off where it meets the ground */
const conic=(s,n=160)=>{const {i,p,e,nu0,at}=orbit(s),out=[];if(!(p>1))return out;let lim=e<1?2*Math.PI:Math.acos(-1/e)-nu0-.05;const cr=(p/RE-1)/e;if(e<1&&Math.abs(cr)<1&&i.h>0)lim=(nu0>=0?2*Math.PI:0)-Math.acos(cr)-nu0;
 for(let j=0;j<=n;j++){const d=lim*j/n,rr=p/(1+e*Math.cos(nu0+d));if(j&&rr<RE&&i.h>0){out.push(at(d,RE));break}out.push(at(d,rr))}return out};
const period=i=>2*Math.PI*Math.sqrt(i.a**3/MU);
return{TUNE,RE,G0,MU,ATM,TARGET,VE,D,stageOf,rho,axes,dir,step,info,guide,plan,orbit,conic,accel,period,burnTime};
})();
if(typeof module!=='undefined')module.exports=PH;
