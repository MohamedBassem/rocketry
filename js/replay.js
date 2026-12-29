/* The replay after a crash. While you fly, the last 20 seconds or so are kept in memory: where the craft was, every piece of
   wreckage, every puff of smoke and the waves. Afterwards you can play them again, pause, go slower or faster, and move the camera. */
const REPLAY=(()=>{
const $=i=>document.getElementById(i),T=THREE,{RE,D}=PH,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),wrap=a=>a-Math.PI*2*Math.round(a/(Math.PI*2));
const KEEP=21,GAP=.05;let X=null,B=[],clock=0,next=0,hitT=0,done=false,kind='';
let on=false,pt=0,play=true,speed=1,mode='follow',end=null,last=0,extra=[],up_=V(0,1,0);
/* only these belong to the picture; the rest of the flight's state is left alone */
const PV=['p','H','cH'],PN=['th','ga','b','v','thr','h','ag','g','ct','shake'],PK=['gr','ph','gone','dmg'],FN=['th','si','ro','cth','csi','h','thr','shake','fov','zoomT','oldL','zs','cd','arm','boost'],FK=['burning','ph','k','craft','orbit'];
const grab=()=>{const C=PLANE.C,F=X.F,o={T:clock,smoke:WORLD.smoke.snap(),wreck:WRECK.snap(),waves:WAVES.list.map(w=>({...w,p:w.p.clone(),d:w.d.clone()}))};
 if(C){for(const k of PV)o[k]=C[k].clone();for(const k of [...PN,...PK])o[k]=C[k];o.wing=[...C.wing];o.pos=o.p;if(C.ph==='dead'||C.ph==='over')o.dmg=C.hit}
 else{o.s={...F.s};for(const k of [...FN,...FK])o[k]=F[k];o.vis=F.craft.g.visible;o.deb=F.deb.map(d=>({g:d.g,x:d.x,y:d.y,z:d.z,q:d.g.quaternion.clone()}));o.pos=V(F.s.x,F.s.y,F.s.z);o.dmg=F.ph==='dead'||F.ph==='over'?F.hit:F.dmg||0}
 return o};
const clear=()=>{B=[];clock=next=0;hitT=0;done=false;kind='';if(on)stop()};
/* called for every picture while you fly */
const rec=dt=>{if(on||done)return;const C=PLANE.C,c=C||X.F;if(!c)return;kind=C?'plane':'fly';clock+=dt;const ph=c.ph;if(ph==='dead'&&!hitT)hitT=clock;if(ph==='over'){if(hitT){B.push(grab());done=true}return}if(ph==='ready')return;if((next-=dt)>0&&ph!=='dead')return;next=GAP;B.push(grab());while(!hitT&&B.length&&clock-B[0].T>KEEP)B.shift()};
const has=()=>done&&hitT>0&&B.length>8;

/* put the world back as it was at moment t, in between two saved pictures */
const at=t=>{let i=0,j=B.length-1;while(i<j-1){const m=i+j>>1;B[m].T<=t?i=m:j=m}const a=B[i],b=B[j],k=b.T>a.T?clamp((t-a.T)/(b.T-a.T)):0,cut=a.pos.distanceTo(b.pos)>900;return{a,b,k:cut?0:k}};
const put=({a,b,k})=>{WORLD.smoke.play(a.smoke,b.smoke,k);WRECK.play(a.wreck,b.wreck,k);WAVES.list=a.waves.map((w,i)=>{const z=b.waves[i];return z?{...w,p:w.p.clone().lerp(z.p,k),A:lerp(w.A,z.A,k)}:w});
 if(kind==='plane'){const C=PLANE.C;for(const n of PV)C[n].copy(a[n]).lerp(b[n],k);C.H.normalize();C.cH.normalize();for(const n of PN)C[n]=lerp(a[n],b[n],k);for(const n of PK)if(n!=='dmg')C[n]=a[n];C.wing=[...a.wing];PLANE.model.visible=!a.gone;PLANE.model.userData.wing.forEach((w,i)=>{w.visible=!!a.wing[i]})}
 else{const F=X.F;for(const n in a.s)F.s[n]=lerp(a.s[n],b.s[n],k);for(const n of FN)F[n]=n==='ro'||n==='cth'||n==='th'?(a[n]||0)+wrap((b[n]||0)-(a[n]||0))*k:lerp(a[n]||0,b[n]||0,k);for(const n of FK)F[n]=a[n];F.i=PH.info(F.s);for(const o of extra)o.visible=false;F.craft.g.visible=a.vis;F.deb=a.deb.map(d=>{const z=b.deb.find(q=>q.g===d.g)||d;d.g.visible=true;d.g.quaternion.copy(d.q).slerp(z.q,k);return{g:d.g,x:lerp(d.x,z.x,k),y:lerp(d.y,z.y,k),z:lerp(d.z,z.z,k)}})}
 X.meter(lerp(a.dmg||0,b.dmg||0,k))};

/* ── cameras. Everything is measured from the craft, which is at 0, 0, 0 */
const flat=(v,u)=>{v.addScaledVector(u,-v.dot(u));return v.lengthSq()<1e-6?v.set(u.y,-u.x,0).normalize():v.normalize()};
const cam=(cm,view,p)=>{if(!on||mode==='follow')return;const here=V(p.x,p.y+RE,p.z),u=here.clone().normalize(),size=X.size(),f=X.nose(),asp=WORLD.W/WORLD.H;
 if(mode==='pilot'){const side=f.clone().cross(u).normalize(),q=new T.Quaternion().setFromAxisAngle(u,-view.az).multiply(new T.Quaternion().setFromAxisAngle(side,-view.el)),d=f.clone().applyQuaternion(q),hi=kind==='plane'?size*.07+1:0;cm.position.copy(f).multiplyScalar(size*(kind==='plane'?.36:.52)).addScaledVector(u,hi);cm.fov=asp<1?72:62;cm.near=.4;cm.up.copy(kind==='plane'||Math.abs(f.dot(u))<.9?u:flat(V(1,0,.01),u));X.lift(cm,p,1.6);cm.lookAt(cm.position.clone().add(d));cm.updateProjectionMatrix();return}
 /* from the ground at the crash, or from a place the craft is about to pass */
 let c;if(mode==='spot')c=B.find(q=>q.T>=hitT)?.pos||here;else{const n=4.2,g=Math.floor((pt-B[0].T)/n),m=B[0].T+(g+.62)*n;c=at(Math.min(m,Math.max(hitT,B[0].T+.1))).a.pos}
 const w=c.clone().normalize(),i=B.findIndex(q=>q.T>=hitT),bef=B[Math.max(0,i-25)].pos,path=flat(c.clone().sub(bef),w),r=path.clone().cross(w),az=view.az+(mode==='spot'?.75:1.35+(Math.floor((pt-B[0].T)/4.2)%2?Math.PI:0)*(mode==='spot'?0:1)),el=clamp((mode==='spot'?.2:.12)+view.el,.02,1.4),d=(mode==='spot'?26+size*2.2:16+size*1.25)*view.z;
 /* look over the houses if they stand in the way */
 const spot=e=>cm.position.copy(c).addScaledVector(path,Math.cos(az)*Math.cos(e)*d).addScaledVector(r,Math.sin(az)*Math.cos(e)*d).addScaledVector(w,Math.sin(e)*d),near=Math.hypot(c.x,c.z)<14e3;
 const shut=()=>{for(let i=1;i<=9;i++){const p=V().copy(c).addScaledVector(w,3).lerp(cm.position,i/9);if(LAND.hit(p.x,p.length()-RE,p.z,2))return true}return false};spot(el);for(let e=el;near&&e<1.3&&shut();)spot(e+=.12);cm.position.sub(here);X.lift(cm,p,2.2);const L=cm.position.length();cm.up.copy(u);cm.near=Math.min(2,L*.03);cm.fov=clamp(2*Math.atan(Math.max(size*1.5,16)/L)/D/(Math.min(1,asp)),9,mode==='spot'?52:58);cm.lookAt(0,0,0);cm.updateProjectionMatrix()};

/* ── the buttons */
const SP=[.1,.25,.5,1,2],CM=[['follow','Follow'],['spot','Crash spot'],['flyby','Fly past'],['pilot','Pilot']];
const time=()=>{const a=B[0].T,z=B.at(-1).T;$('rpS').value=Math.round((pt-a)/(z-a)*1000);$('rpT').textContent=`${(pt-a).toFixed(1)} s`};
const ui=()=>{$('rpP').innerHTML=play?'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="4"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>';$('rpP').setAttribute('aria-label',play?'Pause':'Play');for(const b of $('rpV').children)b.setAttribute('aria-pressed',+b.dataset.v===speed);for(const b of $('rpC').children)b.setAttribute('aria-pressed',b.dataset.c===mode)};
const start=()=>{if(!has()||on)return;end=B.at(-1);extra=[];if(kind==='fly'){const s=new Set;for(const q of B){s.add(q.craft.g);for(const d of q.deb)s.add(d.g)}extra=[...s].filter(g=>!g.parent);extra.forEach(g=>X.live.add(g))}on=true;PRO.bump('replay');pt=B[0].T;play=true;speed=1;mode='follow';last=pt;Object.assign(X.view,{az:0,el:0,z:1});document.body.classList.add('rep');$('dmg').classList.remove('big');$('rep').hidden=false;ui();time();X.fade()};
const stop=()=>{if(!on)return;put({a:end,b:end,k:0});for(const g of extra)X.live.remove(g);extra=[];on=false;document.body.classList.remove('rep');$('rep').hidden=true;X.rumble(0);X.closed();Object.assign(X.view,{az:0,el:0,z:1})};
/* one picture of the replay */
const step=dt=>{const z=B.at(-1).T;if(play){pt+=dt*speed;if(pt>=z){pt=z;play=false;ui()}}const q=at(pt);put(q);if(play&&last<hitT&&pt>=hitT)X.bang();X.rumble(play&&pt<hitT?(.05+.18*(q.a.thr||0))*(speed<1?.6:1):0);last=pt;time()};
const init=x=>{X=x;$('rpV').innerHTML=SP.map(v=>`<button data-v="${v}">${v}x</button>`).join('');$('rpC').innerHTML=CM.map(([c,n])=>`<button data-c="${c}">${n}</button>`).join('');
 $('rpP').onclick=()=>{if(!play&&pt>=B.at(-1).T-.01)pt=B[0].T;play=!play;ui()};$('rpV').onclick=e=>{const v=e.target.dataset.v;if(v){speed=+v;ui()}};$('rpC').onclick=e=>{const c=e.target.dataset.c;if(c){mode=c;Object.assign(X.view,{az:0,el:0,z:1});ui();X.fade()}};
 $('rpS').oninput=e=>{play=false;pt=lerp(B[0].T,B.at(-1).T,e.target.value/1000);last=pt;ui()};$('rpX').onclick=stop;$('oRep').onclick=start};
return{init,rec,clear,has,start,stop,step,cam,key(k){if(k===' ')$('rpP').click();else if(k==='Escape')stop();else if(k===','||k==='.'){speed=SP[clamp(SP.indexOf(speed)+(k==='.'?1:-1),0,SP.length-1)];ui()}else if(k==='c'){mode=CM[(CM.findIndex(q=>q[0]===mode)+1)%CM.length][0];ui()}},get on(){return on},get n(){return B.length},get hitT(){return hitT},get kind(){return kind},set(t,m,p){pt=B[0].T+t;if(m)mode=m;play=!!p;ui()},get len(){return B.at(-1).T-B[0].T}};
})();
