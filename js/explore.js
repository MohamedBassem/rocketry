/* Free roam and exploring. In free roam a rocket has endless fuel: fly where you like, land on an island, climb out,
   and look for buried treasure with a detector and a shovel. Places here are in site metres: x east, y up, z south. */
const FOOT=(()=>{
const $=i=>document.getElementById(i),T=THREE,{RE,D}=PH,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b=0)=>b+(a-b)*Math.random(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),S=PRO.S,fmt=n=>Math.round(n).toLocaleString('en-US'),smooth=t=>(t=clamp(t),t*t*(3-2*t));
/* pow: how deep it digs, 1 to 4 */
const SHOVELS=[
{id:'wood',pow:1,cost:100,name:'Wooden shovel',col:'#a8713a',text:'Finds treasure on Coconut Island, where it is not buried deep.',fact:'Thousands of years ago, people dug with sharp sticks and the antlers of deer.'},
{id:'iron',pow:2,cost:400,name:'Iron shovel',col:'#8d969d',text:'Digs faster. Also deep enough for Turtle Island.',fact:'Most of the middle of Earth is iron. That is why a compass works: the moving iron makes Earth a giant magnet.'},
{id:'gold',pow:3,cost:1000,name:'Golden shovel',col:'#f0b92c',text:'Digs deep enough for Whale Island and Skull Island.',fact:'Real gold is so soft that a pure gold shovel would bend. This one must have some magic in it.'},
{id:'diamond',pow:4,cost:2200,name:'Diamond shovel',col:'#5fd9ee',text:'The best one. It cuts through the hard rock of Volcano Island.',fact:'Diamond is the hardest natural material. It is made of carbon, the same stuff as the grey middle of a pencil.'}];
const INFO={
coconut:{lv:1,pay:100,fact:'A coconut can float across the sea for weeks, wash up on a beach and grow into a new palm tree.'},
turtle:{lv:2,pay:200,fact:'Sea turtles swim thousands of kilometres, and then come back to lay eggs near the beach where they hatched.'},
whale:{lv:3,pay:400,fact:'The blue whale is the biggest animal that has ever lived, bigger than any dinosaur. Its tongue weighs about as much as an elephant.'},
skull:{lv:3,pay:400,fact:'Real pirates hardly ever buried their treasure. They usually spent it as fast as they could.'},
volcano:{lv:4,pay:800,fact:'Many islands are the tops of volcanoes that grew up from the bottom of the sea. Hawaii was made that way.'}};
const WFACT=[['v1','The biggest wave anyone has surfed was about 26 metres high, in Nazaré in Portugal. That is as tall as a building with 8 floors.'],['v2','Earthquakes under the sea can make a tsunami. Far from land it moves as fast as a jet plane.']];
const best=()=>SHOVELS.filter(q=>S.shov.includes(q.id)).at(-1)||null,isleOf=id=>LAND.ISLES.find(q=>q.id===id);
let X=null,G=null;

/* ── models */
const shovel=id=>{const s=SHOVELS.find(q=>q.id===id),{std,add,cyl,tube}=PARTS,g=new T.Group(),wood=std(0x9a6a3a,.8,0),m=id==='wood'?std(0xa8713a,.75,0):id==='iron'?std(0x9aa3aa,.35,.85):id==='gold'?std(0xf2b830,.18,1):std(0x66dcf2,.08,.35,{emissive:0x0e5a6a,emissiveIntensity:.5});
 add(g,cyl(.035,.035,1.050,12),wood,0,.95);add(g,tube([[-.13,1.520,0],[-.12,1.660,0],[0,1.700,0],[.12,1.660,0],[.13,1.520,0]],.028,20),m);add(g,cyl(.028,.028,.26,10),wood,0,1.520,0,0,0,Math.PI/2);
 const sh=new T.Shape();sh.moveTo(-.17,.46);sh.lineTo(-.18,.16);sh.quadraticCurveTo(-.15,-.02,0,-.08);sh.quadraticCurveTo(.15,-.02,.18,.16);sh.lineTo(.17,.46);sh.quadraticCurveTo(0,.52,-.17,.46);const b=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});const p=b.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+p.getX(i)**2*1.600);b.computeVertexNormals();add(g,b,m);add(g,cyl(.05,.06,.2,14),m,0,.5,.01);return g};
const astronaut=()=>{const {std,add}=PARTS,g=new T.Group(),w=std(0xf0f1ef,.7,0),o=std(0xf0702a,.6,0),dk=std(0x2a3037,.6,.1),vis=std(0x1b2c3c,.04,.9,{emissive:0x3a2a08,emissiveIntensity:.25}),cap=(r,l)=>new T.CapsuleGeometry(r,l,6,16);
 const body=new T.Group();body.position.y=1.050;g.add(body);add(body,cap(.29,.34),w,0,.2);add(body,new T.TorusGeometry(.29,.035,8,28),o,0,.02,0,Math.PI/2);add(body,new T.BoxGeometry(.52,.7,.26),w,0,.27,-.34);add(body,new T.BoxGeometry(.4,.12,.05),o,0,.44,-.48);add(body,new T.BoxGeometry(.26,.18,.06),dk,0,.24,.28);add(body,new T.SphereGeometry(.03,10,8),std(0xff4a3a,.4,0),-.06,.26,.32);add(body,new T.SphereGeometry(.03,10,8),std(0x4ad06a,.4,0),.06,.26,.32);
 const head=new T.Group();head.position.y=.76;body.add(head);add(head,new T.SphereGeometry(.31,28,20),w);const v=add(head,new T.SphereGeometry(.275,28,18),vis,0,.01,.085);v.scale.set(.95,.82,.95);add(head,new T.TorusGeometry(.22,.035,8,24),dk,0,-.25,0,Math.PI/2);
 const limb=(x,y,r,l,foot)=>{const p=new T.Group();p.position.set(x,y,0);add(p,cap(r,l),w,0,-l*.5-.04);add(p,new T.TorusGeometry(r*1.020,.022,6,18),o,0,-l*.35,0,Math.PI/2);if(foot){const f=add(p,new T.BoxGeometry(.2,.13,.36),dk,0,-l-.2,.06);f.castShadow=true}else add(p,new T.SphereGeometry(r*.95,12,10),dk,0,-l-.16);return p};
 const L=limb(-.15,-.1,.125,.68,1),R=limb(.15,-.1,.125,.68,1),A=limb(-.37,.44,.095,.44),B=limb(.37,.44,.095,.44);body.add(L,R,A,B);const hand=new T.Group();hand.position.set(0,-.62,.03);B.add(hand);const back=new T.Group();back.position.set(.02,.95,-.56);back.rotation.z=Math.PI+.35;body.add(back);g.userData={body,head,L,R,A,B,hand,back};g.scale.setScalar(1.200);return g};
const chest=()=>{const {std,add}=PARTS,g=new T.Group(),w=std(0x7a4a22,.75,0,{side:T.DoubleSide}),gd=std(0xf0b62e,.22,1,{side:T.DoubleSide});add(g,new T.BoxGeometry(1.500,.7,.95),w,0,.35);for(const x of [-.62,0,.62])add(g,new T.BoxGeometry(.12,.74,.99),gd,x,.35);const l=new T.Group();l.position.set(0,.7,-.47);g.add(l);const c=new T.CylinderGeometry(.475,.475,1.500,20,1,false,0,Math.PI);c.rotateZ(Math.PI/2);add(l,c,w,0,0,.475);for(const x of [-.62,0,.62]){const r=new T.CylinderGeometry(.495,.495,.12,20,1,false,0,Math.PI);r.rotateZ(Math.PI/2);add(l,r,gd,x,0,.475)}add(g,new T.BoxGeometry(.2,.24,.06),gd,0,.62,.5);
 const coins=[];for(let i=0;i<46;i++){const q=new T.CylinderGeometry(.12,.12,.03,14);q.rotateX(rnd(1.200,-1.200));q.rotateZ(rnd(1.200,-1.200));q.translate(rnd(.62,-.62),.62+rnd(.16),rnd(.36,-.36));coins.push(q)}add(g,MODELS.merge(coins),std(0xffc93c,.16,1,{emissive:0x6a4200,emissiveIntensity:.6}));for(let i=0;i<5;i++)add(g,new T.OctahedronGeometry(.1),std([0xe0314a,0x2f8ff0,0x38c768][i%3],.1,.3),rnd(.5,-.5),.8,rnd(.28,-.28));g.userData.lid=l;return g};
let man=null,tool=null,toolId='',cross=null,pit=null,box=null;

/* ── the ground under your feet: the island you see is a little rounder than the exact one, so look at the picture itself */
const ray=new T.Raycaster(),ro=V(),down=V(0,-1,0);
const floor=(x,z,o={})=>{const q=LAND.isleAt(x,z);o.n=o.n||V();o.n.set(0,1,0);if(q&&q.mesh){const s=X.F.s;ray.set(ro.set(x-s.x,900-(s.y-RE),z-s.z),down);const h=ray.intersectObject(q.mesh,false)[0];if(h){if(h.face)o.n.copy(h.face.normal);return h.point.y+s.y-RE}}const y=Math.sqrt(RE*RE-x*x-z*z);return SITE.ground(ro.set(x,y,z).normalize())+LAND.sag(x,z)};
const deep=(x,z)=>{const q=LAND.isleAt(x,z);if(q)return-LAND.isleH(q,x,z);const y=Math.sqrt(RE*RE-x*x-z*z);return Math.hypot(x,z)>200&&PLANE.water(ro.set(x,y,z).normalize())?9:-1};
const steep=(q,x,z)=>Math.hypot(LAND.isleH(q,x+3,z)-LAND.isleH(q,x-3,z),LAND.isleH(q,x,z+3)-LAND.isleH(q,x,z-3))/6;
/* the best place to land on an island: flat, dry and without trees */
const pad=q=>{if(q.pad)return q.pad;let b=null,bs=1e9;for(let i=0;i<700;i++){const a=i*2.399,r=q.r*.8*Math.sqrt(i/700),x=q.x+Math.cos(a)*r,z=q.z+Math.sin(a)*r,h=LAND.isleH(q,x,z);if(h<2.200||h>q.H*.6+4)continue;let t=0;for(const [tx,tz,tr] of q.trees)t+=Math.max(0,17+tr-Math.hypot(tx-x,tz-z));const s=Math.max(steep(q,x,z),steep(q,x+8,z),steep(q,x-8,z),steep(q,x,z+8),steep(q,x,z-8))*60+t+Math.abs(h-5)*.5;if(s<bs){bs=s;b={x,z}}}return q.pad=b||{x:q.x,z:q.z}};
const bury=q=>{const s=X.F.s;for(let i=0;i<400;i++){const a=rnd(TAU),r=q.r*Math.sqrt(rnd(.8)),x=q.x+Math.cos(a)*r,z=q.z+Math.sin(a)*r,h=LAND.isleH(q,x,z);if(h<2||h>q.H*.7||steep(q,x,z)>.55||Math.hypot(x-s.x,z-s.z)<(i<200?60:34)||q.trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<t[2]+2.500))continue;return{x,z,lv:INFO[q.id].lv,pay:INFO[q.id].pay,got:false}}return null};

/* ── out of the rocket */
const start=()=>{const F=X.F,s=F.s,q=LAND.isleAt(s.x,s.z);if(!man){man=astronaut();man.traverse(o=>{if(o.isMesh)o.castShadow=true})}const a=q?Math.atan2(q.z-s.z,q.x-s.x):Math.PI/2,r=F.fat+6;
 G={q,x:s.x+Math.cos(a)*r,z:s.z+Math.sin(a)*r,y:0,vx:0,vz:0,yaw:a,cy:a+1.300,ph:0,sp:0,t:0,tre:q?bury(q):null,dig:null,wv:rnd(46,34),bt:0,hop:0};G.y=floor(G.x,G.z);X.live.add(man);tools();F.foot=G;Object.assign(X.view,{az:0,el:0,z:1});$('hud').classList.add('foot');document.activeElement?.blur?.();
 if(q){PRO.mark('isles',q.id);X.say('',`Welcome to ${q.name}! There is treasure buried here`,4.500);MENU.fact(['i_'+q.id,INFO[q.id].fact],q.name,1)}else X.say('','You are outside! Walk around, but remember where you parked',4);X.beep(520,.2,'triangle',780,.1);X.hud()};
const tools=()=>{const b=best(),id=b?.id||'';if(toolId!==id||!tool){if(tool)tool.parent?.remove(tool);tool=id?shovel(id):null;toolId=id}if(tool&&man){tool.position.set(0,-.85,0);tool.rotation.set(0,0,0);man.userData.back.add(tool)}};
const tidy=()=>{for(const o of [man,cross,pit,box])if(o)X.live.remove(o)};
const stop=(quiet)=>{if(!G)return;tidy();G=null;if(X.F)X.F.foot=null;WAVES.clear('isle');$('hud').classList.remove('foot');$('aux').hidden=true;Object.assign(X.view,{az:0,el:0,z:1});if(!quiet){X.say('','You are back in the rocket. Raise the power to take off',3.500);X.beep(780,.2,'triangle',520,.1);X.hud()}};
const nearShip=()=>{const s=X.F.s;return Math.hypot(G.x-s.x,G.z-s.z)<X.F.fat+9};
const heat=()=>{if(!G.tre||G.tre.got)return null;const d=Math.hypot(G.tre.x-G.x,G.tre.z-G.z);return{d,k:clamp(1-(d-3)/170),n:d<5?'Dig here!':d<16?'Very hot':d<40?'Hot':d<80?'Warm':d<140?'Cool':'Cold'}};

/* ── digging */
const act=()=>{if(!G||G.over||G.dig)return;const b=best();if(!b){shop(true);return}const h=heat(),on=!!h&&h.d<5;if(on&&b.pow<G.tre.lv){const n=SHOVELS.find(q=>q.pow>=G.tre.lv);X.say('',`It is buried too deep! You need the ${n.name.toLowerCase()}`,4);G.need=n.id;X.beep(150,.3,'square',110,.06);X.hud();return}
 G.dig={t:0,on,T:(on?3.2:1.700)*(1.150-.12*b.pow),n:0};G.sp=0;if(on){const a=Math.atan2(G.tre.z-G.z,G.tre.x-G.x);G.yaw=a;G.x=G.tre.x-Math.cos(a)*2.100;G.z=G.tre.z-Math.sin(a)*2.100;G.cyT=a+(WORLD.W<WORLD.H?.7:1.050);X.view.az=0}if(tool){tool.position.set(0,-.55,0);tool.rotation.set(-.5,0,0);man.userData.hand.add(tool)}};
const lay=(o,x,z,up=.05)=>{const q={n:V()},y=floor(x,z,q),s=X.F.s;o.userData.at=[x,y+up,z];o.quaternion.setFromUnitVectors(V(0,1,0),q.n);X.live.add(o);return o};
const digStep=dt=>{const d=G.dig,s=X.F.s;d.t+=dt;if(d.on)G.cy+=(G.cyT-TAU*Math.round((G.cyT-G.cy)/TAU)-G.cy)*Math.min(1,dt*3);const fx=G.x+Math.cos(G.yaw)*1.300,fz=G.z+Math.sin(G.yaw)*1.300,n=Math.floor(d.t/.62);if(n>d.n){d.n=n;X.beep(rnd(170,130),.12,'sawtooth',70,.05);for(let i=0;i<7;i++)X.smoke.add({x:fx+rnd(.4,-.4),y:G.y+.3,z:fz+rnd(.4,-.4),vx:rnd(2,-2),vy:rnd(3.500,1.500),vz:rnd(2,-2),r:.18,gr:.5,l:.8,a:.6,soot:.45,drag:1.500})}
 if(!pit){const {std,add}=PARTS;pit=new T.Group();const m=add(pit,new T.CircleGeometry(.95,28),std(0x2c2118,1,0,{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),0,.02,0,-Math.PI/2);m.castShadow=false;const r=new T.TorusGeometry(1.150,.3,8,26),p=r.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*(1+.35*Math.sin(i*1.7)));r.rotateX(Math.PI/2);add(pit,r,std(0xb79b67,1),0,-.05)}
 if(!d.laid){d.laid=1;lay(pit,d.on?G.tre.x:fx,d.on?G.tre.z:fz)}pit.scale.setScalar(.2+.8*smooth(d.t/d.T));
 if(d.t<d.T)return;G.dig=null;tools();if(!d.on){PRO.bump('holes');X.say('',G.tre&&!G.tre.got?'Nothing here. Follow the detector to somewhere hotter':'Just sand',2.500);return}
 const t=G.tre;t.got=true;if(cross)X.live.remove(cross);box||=chest();lay(box,t.x,t.z,-.05);box.scale.setScalar(1.250);box.rotateY(-Math.PI/2-G.yaw);G.open=0;const f=!S.tre[G.q.id];PRO.mark('tre',G.q.id);PRO.bump('treasure');PRO.gain(t.pay);X.say('Treasure!',`${fmt(t.pay)} Launch Bucks! ${f?'':'Fly away and come back, and there will be more'}`,5);X.won();X.hud()};

/* ── each moment */
const step=dt=>{if(!G||G.over)return;const k=X.keys(),st=X.stick,F=X.F;G.t+=dt;if(G.dig)digStep(dt);if(!G)return;
 let ix=clamp((k.d||k.ArrowRight||k.tR?1:0)-(k.a||k.ArrowLeft||k.tL?1:0)+st.x,-1,1),iy=clamp((k.w||k.ArrowUp||k.tU?1:0)-(k.s||k.ArrowDown||k.tD?1:0)+st.y,-1,1);const m=Math.min(1,Math.hypot(ix,iy));if(G.dig)ix=iy=0;
 const look=G.cy-X.view.az,mv=!G.dig&&m>.08;if(mv){const a=look+Math.atan2(ix,iy),wet=Math.max(0,deep(G.x,G.z)),q=G.q,up=q?steep(q,G.x,G.z):0,v=8.500*m*(k.Shift?1.300:1)*(1-.6*clamp(wet))/(1+up*.55);G.sp+=(v-G.sp)*Math.min(1,dt*8);const da=a-G.yaw;G.yaw+=(da-TAU*Math.round(da/TAU))*Math.min(1,dt*10);G.cy+=ix*dt*1.1;
  const go=(x,z)=>{if(deep(x,z)>1.150){if(!(G.wm>0)){G.wm=4;X.say('','Too deep! Astronauts cannot swim',2.200)}return false}if(LAND.hit(x,1,z,.4))return false;return true};G.wm=Math.max(0,(G.wm||0)-dt);let nx=G.x+Math.cos(G.yaw)*G.sp*dt,nz=G.z+Math.sin(G.yaw)*G.sp*dt;
  const push=(cx,cz,r)=>{const dx=nx-cx,dz=nz-cz,d=Math.hypot(dx,dz);if(d<r){const w=r/(d||1);nx=cx+dx*w;nz=cz+dz*w}};if(q)for(const [x,z,r] of q.trees)push(x,z,r+.5);push(F.s.x,F.s.z,F.fat+1);if(go(nx,nz)){G.x=nx;G.z=nz}else if(go(nx,G.z))G.x=nx;else if(go(G.x,nz))G.z=nz}else G.sp*=Math.exp(-dt*9);
 const y=floor(G.x,G.z);G.y+=(y-G.y)*Math.min(1,dt*16);G.ph+=G.sp*dt*1.500;
 /* the detector beeps faster when you get closer */
 const h=heat();if(h&&(G.bt-=dt)<=0){G.bt=lerp(2.600,.22,h.k*h.k);if(h.d<140)X.beep(lerp(420,1250,h.k),.06,'sine',lerp(420,1250,h.k),.035)}
 if(h&&h.d<13){if(!cross){cross=new T.Group();const mt=new T.MeshBasicMaterial({color:0xd8261c,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});for(const s of [-1,1]){const q=new T.Mesh(new T.PlaneGeometry(2.400,.42),mt);q.rotation.set(-Math.PI/2,0,s*Math.PI/4);cross.add(q)}}if(G.xx!==G.tre){G.xx=G.tre;lay(cross,G.tre.x,G.tre.z,.09)}}
 if(box?.parent&&G.open!==undefined){G.open=Math.min(1,G.open+dt*.9);box.userData.lid.rotation.x=-1.900*smooth(G.open)}
 /* now and then the sea comes for the island */
 if(G.q){if(!G.wave&&(G.wv-=dt)<=0){G.wave=WAVES.isleWave(G.q);G.wv=rnd(80,50);if(G.wave){X.say('Huge wave!','Run uphill, away from the beach!',4);for(let i=0;i<3;i++)setTimeout(()=>X.beep(300,.4,'sawtooth',620,.12),i*480);X.hud()}}
  else if(G.wave&&!WAVES.list.includes(G.wave)){G.wave=null;PRO.bump('wave');X.say('','You got away from the wave!',3);const f=WFACT.find(q=>!S.facts[q[0]])||WFACT[0];MENU.fact(f)}
  if(WAVES.swallow(ro.set(G.x,G.y+RE,G.z),1.700)){G.over=true;WRECK.splash(V(G.x,G.y+RE,G.z),.5);X.drown()}}};
/* the camera walks behind you */
const draw=(cam,dt)=>{const s=X.F.s,ox=s.x,oy=s.y-RE,oz=s.z,at=[G.x-ox,G.y-oy,G.z-oz],u=man.userData,w=Math.sin(G.ph),a=clamp(G.sp/7);man.position.set(...at);man.rotation.y=Math.PI/2-G.yaw;u.L.rotation.x=w*.85*a;u.R.rotation.x=-w*.85*a;u.A.rotation.x=-w*.7*a;u.B.rotation.x=G.dig?-1.100+.75*Math.sin(G.dig.t/.62*TAU):w*.7*a;u.A.rotation.z=-.12;u.B.rotation.z=.12;u.body.position.y=1.050+Math.abs(Math.cos(G.ph))*.05*a;u.body.rotation.x=G.dig?.35:.12*a;
 for(const o of [cross,pit,box])if(o?.parent&&o.userData.at)o.position.set(o.userData.at[0]-ox,o.userData.at[1]-oy,o.userData.at[2]-oz);
 const v=X.view,l=G.cy-v.az,el=clamp(.24+v.el,-.1,1.350),d=8.500*clamp(v.z,.4,9),tall=WORLD.W<WORLD.H;cam.fov=tall?62:52;cam.near=.3;cam.position.set(at[0]-Math.cos(l)*Math.cos(el)*d,at[1]+2+Math.sin(el)*d,at[2]-Math.sin(l)*Math.cos(el)*d);cam.up.set(0,1,0);X.lift(cam,{x:ox,y:oy,z:oz},.8);cam.lookAt(at[0],at[1]+2.300,at[2]);cam.updateProjectionMatrix();return at};
/* start again beside the rocket after a wave */
const again=()=>{const q=G?.q;tidy();G=null;WAVES.clear('isle');start()};

/* ── what the screen says */
const hud=()=>{const b=$('sep'),a=$('aux'),sh=best(),h=heat();b.hidden=false;b.disabled=!!G.dig;b.textContent=sh?'Dig':'Get a shovel';b.classList.toggle('hot',!!h&&h.d<5);b.classList.remove('warn');const ns=nearShip();a.hidden=!ns&&!G.need;a.textContent=ns?'Get in':'Shop';a.dataset.a=ns?'in':'shop';
 const e=$('detB');if(e){e.style.width=(h?Math.max(.03,h.k):0)*100+'%';e.style.background=h?`hsl(${lerp(210,4,h.k)} 85% 55%)`:'#888';$('detT').textContent=h?h.n:G.tre?.got?'Treasure found':'No treasure here';$('detM').innerHTML=`<span class="coin">${COIN}</span>${fmt(S.money)}`}
 return G.wave&&G.wave.t<14?'Run uphill!':h&&h.d<5?sh?'Dig here!':'The treasure is here! You need a shovel':''};
const COIN=ICON.coin(),panel=()=>`<div id="det"><span>Treasure detector</span><div class="tank"><b id="detB"></b></div><strong id="detT"></strong><span class="lb" id="detM"></span></div>`;

/* ── flying in free roam: the autopilot leans the rocket towards the place, then lowers it gently */
const target=F=>F.auto?.q?pad(F.auto.q):F.auto;
const guide=(F,dt,ag)=>{const t=target(F);if(!t)return;const s=F.s,i=PH.info(s),a0=F.st[F.k].a0,dx=t.x-s.x,dz=t.z-s.z,d=Math.hypot(dx,dz)||1,m=F.auto;if(ag>130||d<140)m.up=1;const low=d<14||m.dn&&d<60;if(low)m.dn=1;else if(d>90)m.dn=0;
 const vh=m.up?Math.min(i.h>9e3?500:190,Math.sqrt(4.4*Math.max(0,d-1)))*clamp(d/12):0,hd=clamp(130+d*.32,170,1100),vv=m.dn?-clamp(ag*.2,1.700,42):clamp((hd-ag)*.2,i.h>9e3?-400:-60,55);let ax=(dx/d*vh-i.ve)*.55,az=(dz/d*vh-i.vn)*.55;const al=Math.hypot(ax,az),mx=ag<40?2.200:5;if(al>mx){ax*=mx/al;az*=mx/al}
 const ay=clamp(PH.MU/(i.r*i.r)-i.vt*i.vt/i.r+(vv-i.vr)*.9,4.500,a0*1.050),l=Math.hypot(ax,ay,az),si=Math.asin(az/l),th=Math.atan2(ay,ax),w=38*D*dt;F.th+=clamp(th-F.th,-w,w);F.si+=clamp(si-F.si,-w,w);F.om=F.os=0;X.thr(clamp(l/a0,0,1))};
const legs=c=>{const {std}=PARTS,b=new T.Box3().setFromObject(c.inner),rx=b.max.x,rz=Math.max(b.max.z,-b.min.z),g=new T.Group(),L=[],f=c.foot,u=c.L*.05;for(const sx of [-1,1])for(const sz of [-1,1]){const a=V(sx*rx*.55,f+c.L*.17,sz*rz*.55),e=V(sx*(rx*.8+u),f+.25,sz*(rz*.8+u)),n=V(sx*rx*.5,f+c.L*.05,sz*rz*.5);L.push(SITE.beam(a,e,.55),SITE.beam(n,e,.35));const p=new T.CylinderGeometry(1.300,1.500,.5,16);p.translate(e.x,f+.25,e.z);L.push(p)}const m=new T.Mesh(MODELS.merge(L),std(0x3a4148,.45,.6));m.castShadow=true;g.add(m);c.g.add(g);return{g,fat:Math.max(rx,rz)}};

/* ── the small map */
let bg=null;const MX=[-5200,9000],MZ=[-4700,3190];const mini=(c,w,h)=>{const F=X.F,on=!!G?.q;let x0,x1,z0;if(on){const q=G.q,r=q.r*1.500;x0=q.x-r*w/h;x1=q.x+r*w/h;z0=q.z-r}else{[x0,x1]=MX;z0=MZ[0]}const k=w/(x1-x0),PX=x=>(x-x0)*k,PZ=z=>(z-z0)*k;c.fillStyle='#1c5f86';c.fillRect(0,0,w,h);
 if(!on){if(!bg){bg=MODELS.mk(135,75);const x=bg.getContext('2d');for(let i=0;i<135;i++)for(let j=0;j<75;j++){const a=x0+(i+.5)*(x1-x0)/135,b=z0+(j+.5)*(x1-x0)/135;if(PLANE.shore(a,b)>0){x.fillStyle=Math.hypot(a-LAND.CITY.x,b-LAND.CITY.z)<500||Math.hypot(a-LAND.TOWN.x,b-LAND.TOWN.z)<330?'#a9a59b':'#4f7d45';x.fillRect(i,j,1,1)}}}c.imageSmoothingEnabled=true;c.drawImage(bg,0,0,w,h)}
 c.textAlign='center';c.font='700 24px Barlow,Arial,sans-serif';for(const q of LAND.ISLES){if(on&&q!==G.q)continue;const t=F.auto?.q===q||!on&&F.dest===q;c.fillStyle='#e2cd9a';c.beginPath();for(let i=0;i<28;i++){const a=i/28*TAU;let r=q.r*.7;if(on)for(r=q.r*1.400;r>4&&LAND.isleH(q,q.x+Math.cos(a)*r,q.z+Math.sin(a)*r)<0;)r-=6;c.lineTo(PX(q.x+Math.cos(a)*r),PZ(q.z+Math.sin(a)*r))}c.fill();if(t){c.strokeStyle='#6df58c';c.lineWidth=5;c.stroke()}if(!on){c.fillStyle='#fff';c.strokeStyle='#0009';c.lineWidth=5;const n=q.name.replace(' Island','');c.strokeText(n,PX(q.x),PZ(q.z)-16);c.fillText(n,PX(q.x),PZ(q.z)-16)}}
 const dot=(x,z,col,r)=>{c.fillStyle=col;c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(clamp(PX(x),8,w-8),clamp(PZ(z),8,h-8),r,0,TAU);c.fill();c.stroke()};if(!on)dot(0,0,'#5d7487',6);dot(F.s.x,F.s.z,'#ff8a42',on?14:10);if(G){const X_=PX(G.x),Y_=PZ(G.z);c.save();c.translate(X_,Y_);c.rotate(G.yaw);c.fillStyle='#fff';c.strokeStyle='#000a';c.lineWidth=4;c.beginPath();c.moveTo(18,0);c.lineTo(-12,-12);c.lineTo(-6,0);c.lineTo(-12,12);c.closePath();c.stroke();c.fill();c.restore()}};

/* ── the shop */
const pics={};let over=false;
const shop=(o=false)=>{over=o;const e=$('shop');e.classList.toggle('over',o);e.hidden=false;$('shX').hidden=!o;$('shMore').hidden=o;if(o){X.pause(true)}shopList()};
const shopList=()=>{$('shM').innerHTML=`You have <span class="lb"><span class="coin">${COIN}</span>${fmt(S.money)}</span>`;const b=best();$('shL').innerHTML=SHOVELS.map(q=>{const own=S.shov.includes(q.id),need=q.cost-S.money;return`<div class="shr" style="--c:${q.col}"><canvas width="200" height="220" data-id="${q.id}"></canvas><div><h3>${q.name}</h3><p>${own?q.fact:q.text}</p><div class="dots" aria-label="Digs ${q.pow} of 4 deep">Depth ${[1,2,3,4].map(i=>`<i class="${i<=q.pow?'on':''}"></i>`).join('')}</div></div>${own?`<em>${b===q?'In use':'Yours'}</em>`:`<button class="${need>0?'':'go'}" data-id="${q.id}" ${need>0?'disabled':''}><span class="lb"><span class="coin">${COIN}</span>${fmt(q.cost)}</span>${need>0?`<small>Earn ${fmt(need)} more</small>`:'Buy'}</button>`}</div>`}).join('');
 for(const c of $('shL').querySelectorAll('canvas')){const i=c.dataset.id;if(!pics[i]){const p=pics[i]=document.createElement('canvas');p.width=200;p.height=220;const g=shovel(i);g.rotation.z=-.5;const w=new T.Group();w.add(g);X.shot(w,p,'shov')}c.getContext('2d').drawImage(pics[i],0,0)}};
const shopClose=()=>{if(!over)return;over=false;$('shop').hidden=true;$('shop').classList.remove('over');X.pause(false);tools();if(G)G.need=null;X.hud()};
const init=x=>{X=x;PRO.add('shov',SHOVELS);$('shL').onclick=e=>{const b=e.target.closest('button');if(b&&PRO.buy('shov',b.dataset.id)){PRO.learn('d_'+b.dataset.id);X.won();shopList()}};$('shX').onclick=shopClose;$('aux').onclick=()=>{if(!G)return;if($('aux').dataset.a==='in')stop();else shop(true)};$('shMore').onclick=e=>{const g=e.target.dataset.go;if(g)X.go(g)}};
for(const f of WFACT)(FACTS.wave||=[]).push(f);const FACTS_=[...Object.entries(INFO).map(([i,q])=>['i_'+i,q.fact]),...WFACT,...SHOVELS.map(q=>['d_'+q.id,q.fact])];
return{init,start,stop,step,draw,act,again,hud,panel,guide,target,legs,mini,shop,shopClose,pad,best,SHOVELS,INFO,facts:FACTS_,shovel,get on(){return!!G},get G(){return G},get shopping(){return over}};
})();
