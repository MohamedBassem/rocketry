/* The aeroplane: model, flying, places to visit and its instruments. It flies in the same world as the rockets.
   Position is measured from Earth's centre; the nose direction is kept as a heading on the ground plus pitch and bank. */
const PLANE=(()=>{
const T=THREE,{RE,D}=PH,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=clamp(t),t*t*(3-2*t)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),wrap=a=>a-TAU*Math.round(a/TAU);
const RUN={x0:-900,x1:700,z:420,w:36},WHEEL=1.95;

/* ── model: 22 m long, nose along +z, up along +y */
const build=()=>{const g=new T.Group(),{std,add,tex,cyl,box}=PARTS,{loftGeo,plateGeo,merge}=MODELS,fix=q=>{q.translate(0,-600,0);q.rotateX(Math.PI/2);q.translate(0,0,11);return q};
 const rg=[[0,.04,.04,0,.32],[.15,.3,.26,0,.3],[.6,.62,.55,0,.24],[1.400,.92,.86,0,.14],[2.600,1.180,1.160,0,.04],[4,1.300,1.300],[13.500,1.300,1.300],[16,1.120,1.100,0,-.18],[18.500,.72,.72,0,-.5],[20.800,.3,.34,0,-.78],[21.600,.1,.14,0,-.86]];
 const skin=tex(1024,2048,(c,w,h)=>{const Y=y=>y/21.600*h;c.fillStyle='#f3f3ef';c.fillRect(0,0,w,h);c.fillStyle='#d9dcde';c.fillRect(w*.36,0,w*.28,h);
  for(const s of [.25,.75]){const d=s<.5?-1:1;c.fillStyle='#f0702a';c.beginPath();c.moveTo(w*(s-d*.045),Y(.8));c.lineTo(w*(s-d*.085),Y(14));c.lineTo(w*(s+d*.25),Y(19.500));c.lineTo(w*(s+d*.25),Y(21.600));c.lineTo(w*(s-d*.01),Y(21.600));c.lineTo(w*(s-d*.06),Y(14));c.lineTo(w*(s-d*.02),Y(.8));c.fill();
   c.fillStyle='#101a24';for(let i=0;i<11;i++){c.beginPath();c.roundRect(w*(s+d*.045)-15,Y(5+i*.78),30,40,13);c.fill()}
   c.save();c.translate(w*(s-d*.005),Y(9));c.rotate(d*Math.PI/2);c.fillStyle='#1b2a36';c.font='64px "Saira Stencil One",Impact,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ROCKETRY',0,0);c.restore();
   c.strokeStyle='rgba(30,40,50,.4)';c.lineWidth=3;c.strokeRect(w*(s-.03),Y(3.600),w*.07,Y(1))}
  c.fillStyle='#0c1722';for(const d of [-1,1]){const X=k=>((d<0?0:1)*w)+d*-1*k*w;c.beginPath();c.moveTo(X(.004),Y(1.550));c.lineTo(X(.1),Y(1.900));c.lineTo(X(.105),Y(2.700));c.lineTo(X(.004),Y(2.500));c.fill();c.beginPath();c.moveTo(X(.112),Y(1.980));c.lineTo(X(.17),Y(2.450));c.lineTo(X(.165),Y(3.050));c.lineTo(X(.115),Y(2.750));c.fill()}
  c.fillStyle='rgba(30,40,50,.16)';for(let y=3;y<21;y+=1.500)c.fillRect(0,Y(y),w,2)});
 const white=std(0xf0f0ec,.32,.08),grey=std(0xc4c9cd,.35,.4),or=std(0xf0702a,.34,.08),dark=std(0x1b1f24,.5,.5),chrome=std(0xe2e6e9,.12,1);
 add(g,fix(loftGeo({rings:rg},72)),std(0xffffff,.26,.08,{map:skin}));
 const plate=(pts,t,rot=0)=>{const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);return plateGeo({plate:pts,t,rot,bb:[Math.min(...xs)-1,Math.max(...xs)+1,Math.min(...ys)-1,Math.max(...ys)+1]})};
 for(const s of [-1,1]){const w=new T.Group();w.position.y=-.62;w.rotation.z=s*.07;g.add(w);add(w,fix(plate([[s*.6,7.400],[s*3,8.900],[s*10.200,12.600],[s*10.200,13.700],[s*3.200,12.100],[s*.6,12.400]],.3)),white);add(w,fix(plate([[s*3.200,11.900],[s*8.600,13.150],[s*8.600,13.500],[s*3.200,12.500]],.2)),grey,0,.02);
  const wl=fix(plate([[0,12.500],[1.300,13.500],[1.300,14],[0,13.700]],.12,Math.PI/2));add(w,wl,or,s*10.200,0,0,0,0,-s*.2);const nav=new T.Mesh(new T.SphereGeometry(.1,10,8),new T.MeshBasicMaterial({color:s>0?new T.Color(6,.3,.3):new T.Color(.3,6,.6)}));nav.position.set(s*10.300,.1,-1.700);w.add(nav);
  /* engines on the tail */
  const e=new T.Group();e.position.set(s*2.150,.5,-4);g.add(e);const pod=fix(loftGeo({rings:[[9.200,.5],[9.300,.6],[10.200,.68],[11.600,.64],[12.800,.42]]},36));add(e,pod,white);add(e,cyl(.52,.52,.1,32),dark,0,0,1.720,Math.PI/2);const bl=[];for(let i=0;i<14;i++){const b=box(.05,.46,.06);b.translate(0,.27,0);b.rotateZ(i/14*TAU);bl.push(b)}const fan=add(e,merge(bl),grey,0,0,1.780);(g.userData.fans||=[]).push(fan);add(e,new T.TorusGeometry(.56,.07,12,36),chrome,0,0,1.750);add(e,cyl(.36,.4,.3,24),dark,0,0,-1.850,Math.PI/2);add(g,box(1.100,.22,1.500),white,s*1.450,.45,-4)}
 add(g,fix(plate([[.9,15.300],[4.300,19.300],[4.300,21.300],[.8,20.400]],.26,Math.PI/2)),or);
 for(const s of [-1,1])add(g,fix(plate([[0,19.200],[s*3.900,20.700],[s*3.900,21.500],[0,21.200]],.18)),white,0,4.250);
 const bc=new T.Mesh(new T.SphereGeometry(.12,10,8),new T.MeshBasicMaterial({color:new T.Color(9,.4,.3)}));bc.position.set(0,1.360,2);g.add(bc);g.userData.beacon=bc;
 const gear=new T.Group();g.add(gear);const wh=cyl(.34,.34,.24,24);wh.rotateZ(Math.PI/2);for(const [x,z] of [[0,7.200],[-1.700,-.6],[1.700,-.6]]){add(gear,cyl(.07,.07,1,12),chrome,x,-1.150,z);for(const o of [-.17,.17])add(gear,wh,dark,x+o,-1.600,z)}g.userData.gear=gear;return g};

/* ── geography. world → latitude and longitude, and back */
const G=()=>WORLD.U.uG.value.elements,/* column-major */ toG=n=>{const e=G();return V(e[0]*n.x+e[3]*n.y+e[6]*n.z,e[1]*n.x+e[4]*n.y+e[7]*n.z,e[2]*n.x+e[5]*n.y+e[8]*n.z)};
const fromG=g=>{const e=G();return V(e[0]*g.x+e[1]*g.y+e[2]*g.z,e[3]*g.x+e[4]*g.y+e[5]*g.z,e[6]*g.x+e[7]*g.y+e[8]*g.z)};
const geo=n=>{const g=toG(n);return{la:Math.asin(clamp(g.y,-1,1)),lo:Math.atan2(-g.z,g.x)}},at=(la,lo)=>fromG(V(Math.cos(la)*Math.cos(lo),Math.sin(la),-Math.cos(la)*Math.sin(lo)));
const compass=u=>{const p=fromG(V(0,1,0)),e=p.cross(u);if(e.lengthSq()<1e-9)e.set(1,0,0);e.normalize();return{e,s:e.clone().cross(u).normalize()}};
/* the same coast the Earth shader draws, worked out on the CPU */
let maps=null;const loadMaps=()=>{if(maps)return;const rd=(im,w,h)=>{const c=MODELS.mk(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);return{w,h,d:x.getImageData(0,0,w,h).data}};maps={m:rd(WORLD.U.tM.value.image,2048,1024),e:rd(WORLD.U.tE.value.image,1024,512),n:rd(WORLD.U.tN.value.image,256,256)};if(!WORLD.U.tM.value.flipY)maps.up=1};
const pick=(m,la,lo)=>{const x=((lo/TAU+.5)*m.w|0)%m.w,y=clamp((.5-la/Math.PI)*m.h|0,0,m.h-1),i=(y*m.w+x)*4;return[m.d[i],m.d[i+1],m.d[i+2]]};
const n4=(u,v)=>{const m=maps.n,W=256,x=((u%1)+1)%1*W-.5,y=(1-((v%1)+1)%1)*W-.5,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,q=(p,r)=>(((r+W)%W)*W+(p+W)%W)*4,o=[];for(let c=0;c<3;c++)o.push(((m.d[q(i,j)+c]*(1-a)+m.d[q(i+1,j)+c]*a)*(1-b)+(m.d[q(i,j+1)+c]*(1-a)+m.d[q(i+1,j+1)+c]*a)*b)/255);return o};
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const water=n=>{const x=n.x*RE/1e3,z=n.z*RE/1e3,ds=Math.hypot(x,z);if(n.y>0&&ds<30&&1-ss(10,24,ds+n4(x*.02,z*.02)[0]*10-5)>.5){const a=n4(x*.045,z*.045),b=n4(x*.31+.2,z*.31+.2),c=n4(x*2.3+.7,z*2.3+.7),coast=1.15+(a[1]-.5)*1.4*ss(1,5,Math.abs(z))+(b[0]-.5)*.12+Math.sin(z*.7)*.12,s=x-coast+(c[0]-.5)*.015,lag=ss(.6,.64,a[0]+.12*(b[1]-.5)+.03*(c[1]-.5))*ss(.75,1.4,ds);return s>.002||lag>.5}
 const g=geo(n);return pick(maps.m,g.la,g.lo)[2]>127};
const POI=()=>{if(!PLACES[0].n)for(const p of PLACES)p.n=at(p.la*D,p.lo*D);return PLACES};

/* ── trees and houses that appear around a low-flying plane, wherever it is */
let trees,homes,cellAt='';const CELL=135,RAD=15;
const hash=(i,j,k)=>{let h=(i*374761393+j*668265263+k*974634777)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const scatter=(C,u,h)=>{const on=h<1800;trees.visible=homes.visible=on;if(!on){cellAt='';return}const g=geo(u),row=Math.floor(g.la*RE/CELL),cl=Math.max(.05,Math.cos(g.la)),col=Math.floor(g.lo*RE*cl/CELL),key=row+','+col;
 /* they stand still on the ground while the plane moves on, so their place is worked out again for every picture */
 C.gp.copy(C.p).sub(C.gp0);trees.position.copy(C.gp).negate();homes.position.copy(trees.position);if(key===cellAt)return;cellAt=key;C.gp0=u.clone().multiplyScalar(RE);C.gp.copy(C.p).sub(C.gp0);trees.position.copy(C.gp).negate();homes.position.copy(trees.position);
 const q=new T.Matrix4,Q=new T.Quaternion,Y=V(0,1,0),S=V(),P=V(),qy=new T.Quaternion,c=new T.Color;let t=0,b=0;
 for(let a=-RAD;a<=RAD;a++){const i=row+a,la0=(i+.5)*CELL/RE,k=Math.max(.05,Math.cos(la0)),jc=Math.floor(g.lo*RE*k/CELL);for(let d=-RAD;d<=RAD;d++){const j=jc+d;if(a*a+d*d>RAD*RAD)continue;for(let m=0;m<2;m++){const la=(i+hash(i,j,m))*CELL/RE,lo=(j+hash(i,j,m+5))*CELL/(RE*k),n=at(la,lo);if(n.y>0&&Math.hypot(n.x,n.z)*RE<1300)continue;const M=pick(maps.m,la,lo),town=M[1]>70||POI().some(p=>p.c&&p.n.dot(n)>.99999),r=hash(i,j,m+9);if(!town){if(r>.62)continue;const E=pick(maps.e,la,lo);if(E[0]>E[1]*1.12||E[0]+E[1]+E[2]>430)continue}if(water(n)||POI().some(p=>landmark[p.id]&&p.n.angleTo(n)*RE<(p.id==='pyramids'?1000:p.id==='everest'?2900:330)))continue;
   P.copy(n).multiplyScalar(RE);P.sub(C.gp0);Q.setFromUnitVectors(Y,n);qy.setFromAxisAngle(Y,hash(i,j,m+2)*TAU);Q.multiply(qy);const f=1-ss(.75,1,Math.hypot(a,d)/RAD);
   if(town&&b<900){const tall=r<.3&&(M[1]>170||hash(i,j,31)<.35)?rn(i,j,30,95):rn(i,j,6,16);S.set(rn(j,i,14,34),tall,rn(i,j+m,14,30)).multiplyScalar(Math.max(.02,f));homes.setMatrixAt(b,q.compose(P.addScaledVector(n,S.y/2-.5),Q,S));const v=.45+.5*r;c.setRGB(v,v*.96,v*.9);homes.setColorAt(b++,c)}
   else if(!town&&t<1500){const s=(7+9*r)*Math.max(.02,f);S.set(s*1.150,s,s*1.150);trees.setMatrixAt(t,q.compose(P.addScaledVector(n,s*.4),Q,S));const v=.55+.6*r;c.setRGB(.42*v,.5*v,.3*v);trees.setColorAt(t++,c)}}}}
 trees.count=t;homes.count=b;for(const o of [trees,homes]){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}};
const rn=(i,j,a,b)=>a+(b-a)*hash(i,j,17);

/* ── landmarks, real size, built the first time you come close */
const marks=[];const landmark={
paris(g,P){const b=[],H=324,w=y=>62.500*Math.pow(1-y/H,2.300)*1.020+1.800,L=[0,57,115,170,225,276,312];const pt=(i,y)=>V([-1,1,1,-1][i%4]*w(y),y,[-1,-1,1,1][i%4]*w(y)),bm=(a,c,t)=>{const v=c.clone().sub(a),q=new T.BoxGeometry(t,v.length(),t);q.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));const m=a.clone().add(c).multiplyScalar(.5);q.translate(m.x,m.y,m.z);b.push(q)};for(let k=0;k<L.length-1;k++){const n=4;for(let j=0;j<n;j++){const y=lerp(L[k],L[k+1],j/n),z=lerp(L[k],L[k+1],(j+1)/n),t=lerp(9,2.200,y/H);for(let i=0;i<4;i++){bm(pt(i,y),pt(i,z),t);bm(pt(i,y),pt(i+1,z).lerp(pt(i,z),y<57?.62:0),t*.35);if(y>=57)bm(pt(i+1,y),pt(i,z),t*.35)}}}for(const y of [57,115,276]){const q=new T.BoxGeometry(w(y)*2+9,7,w(y)*2+9);q.translate(0,y,0);b.push(q)}bm(V(0,300,0),V(0,330,0),1.800);P.add(g,MODELS.merge(b),P.std(0x7a5a3c,.6,.35))},
pyramids(g,P){for(const [x,z,h,r] of [[0,0,146,163],[-330,330,143,152],[-640,590,65,76]]){const q=new T.ConeGeometry(r,h,4,1);q.rotateY(Math.PI/4);q.translate(x,h/2,z);P.add(g,q,P.std(0xd9b679,.95,0))}},
rome(g,P){const b=[];for(let k=0;k<4;k++)for(let i=0;i<60;i++){const a=i/60*TAU;if(k>2&&i>22&&i<50)continue;const q=new T.BoxGeometry(5.500,12,9);q.rotateY(-a);q.translate(Math.cos(a)*94,6+k*12,Math.sin(a)*78);b.push(q)}P.add(g,MODELS.merge(b),P.std(0xd8c3a0,.9,0));const f=new T.CircleGeometry(50,40);f.rotateX(-Math.PI/2);f.translate(0,1,0);P.add(g,f,P.std(0xbfa377,1,0))},
sydney(g,P){P.add(g,new T.BoxGeometry(180,14,110),P.std(0xb59b84,.9),0,7);const m=P.std(0xf7f5ee,.35,.05,{side:T.DoubleSide});for(const [z,s] of [[-26,1],[28,.8]])for(let i=0;i<4;i++){const q=new T.SphereGeometry(34*s*(1-i*.12),24,14,0,Math.PI,0,Math.PI/2);q.scale(.62,1.500,.8);const o=P.add(g,q,m,-48+i*32,12,z,0,i>2?-Math.PI/2:Math.PI/2,0);o.rotation.x=0}},
everest(g,P){const q=new T.ConeGeometry(2600,2400,40,18,false),p=q.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(y+1200)/2400,a=Math.atan2(z,x),n=Math.sin(a*5+k*4)*.16+Math.sin(a*11-k*9)*.09+hash(Math.round(a*9),Math.round(k*18),3)*.1;p.setX(i,x*(1+n));p.setZ(i,z*(1+n));p.setY(i,y+1200+(k>.01&&k<.97?Math.sin(a*7+k*20)*70:0));const s=k>.36+n*.9;c.push(...(s?[.93,.95,1]:[.3,.27,.25]))}q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.computeVertexNormals();P.add(g,q,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true}));return{H:2400,r:2500}},
southpole:(g,P)=>pole(g,P),northpole:(g,P)=>pole(g,P)};
const pole=(g,P)=>{P.add(g,new T.CylinderGeometry(3,3,60,24),P.std(0xffffff,.5,0,{map:P.tex(8,256,c=>{for(let i=0;i<10;i++){c.fillStyle=i%2?'#fff':'#d62f2b';c.fillRect(0,i*26,8,26)}})}),0,30);P.add(g,new T.SphereGeometry(8,32,20),P.std(0xdfe6ea,.05,1),0,66)};
const showMarks=(u,h)=>{for(const p of PLACES){if(!landmark[p.id])continue;const d=p.n.angleTo(u)*RE;let m=marks.find(q=>q.id===p.id);if(!m){if(d>2.2e4)continue;const g=new T.Group(),x=landmark[p.id](g,PARTS)||{};g.quaternion.setFromUnitVectors(V(0,1,0),p.n);group.add(g);m={id:p.id,n:p.n,g,...x};marks.push(m)}m.g.visible=d<Math.min(2.2e4,Math.sqrt(2*RE*Math.max(h,5))+(m.H?3e4:12e3));if(m.g.visible)m.g.position.copy(p.n).multiplyScalar(RE-1).sub(C.p)}};

/* ── flight */
const KG=9.81,VS=52,VR=62,TM=7.2,VMAX=235;
let C=null,X=null,model,blob,group;
const init=x=>{X=x;group=new T.Group();x.scene.add(group);model=build();group.add(model);const s=X.site.userData.tree;trees=new T.InstancedMesh(s.geo,s.mat,1500);const hm=new T.MeshStandardMaterial({roughness:.8,emissive:0xffb050,emissiveIntensity:0});homes=new T.InstancedMesh(new T.BoxGeometry(1,1,1),hm,900);for(const o of [trees,homes]){o.frustumCulled=false;o.count=0;o.visible=false;group.add(o)}
 blob=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x060a10,map:PARTS.tex(128,128,c=>{c.fillStyle='#fff';c.filter='blur(3px)';c.beginPath();c.ellipse(64,64,8,56,0,0,TAU);c.fill();c.beginPath();c.moveTo(64,48);c.lineTo(118,84);c.lineTo(118,90);c.lineTo(64,76);c.lineTo(10,90);c.lineTo(10,84);c.fill();c.fillRect(44,108,40,8)})}));blob.visible=false;group.add(blob);group.visible=false};
const start=()=>{loadMaps();POI();const u=V(RUN.x0+70,RE,RUN.z).normalize();C={p:u.clone().multiplyScalar(RE+WHEEL),H:V(1,0,0),v:0,th:0,ga:0,b:0,om:0,rb:0,thr:0,gr:true,fly:false,h:0,top:0,far:0,t:0,warp:1,ph:'fly',auto:false,cH:V(1,0,0),ct:0,seen:{},gp:V(),gp0:V(),dist:0,msgT:0,shake:0,ring:null,dest:next(u)};C.H.addScaledVector(u,-C.H.dot(u)).normalize();C.cH.copy(C.H);cellAt='';group.visible=model.visible=true;return C};
const stop=()=>{C=null;for(const m of marks)m.g.visible=false;group.visible=false;trees.visible=homes.visible=blob.visible=false};
/* nearest place without a stamp */
const next=u=>POI().filter(p=>p.id!=='canaveral'&&!PRO.S.places[p.id]).sort((a,b)=>a.n.angleTo(u)-b.n.angleTo(u))[0]||PLACES[0];
const up=()=>C.p.clone().normalize();
const nose=(u,th=C.th)=>C.H.clone().multiplyScalar(Math.cos(th)).addScaledVector(u,Math.sin(th));
const site=()=>({x:C.p.x,y:C.p.y-RE,z:C.p.z});
const onRunway=()=>C.p.y>0&&C.p.x>RUN.x0-15&&C.p.x<RUN.x1+15&&Math.abs(C.p.z-RUN.z)<RUN.w/2+4;
/* which way is the chosen place? signed angle, right is positive */
const bearing=u=>{const t=C.dest.n.clone().addScaledVector(u,-C.dest.n.dot(u));if(t.lengthSq()<1e-12)return 0;t.normalize();return Math.atan2(C.H.clone().cross(u).dot(t),C.H.dot(t))};
const crash=why=>{C.ph='dead';C.end=5;C.why=why;const vs=-C.v*Math.sin(C.ga);C.hit=/tower|building|mountain/.test(why)?100:clamp(18+C.v*.42+Math.max(0,vs)*2.600+Math.abs(C.b)*12,20,100);C.warp=1;const p=site(),u=up(),wet=/sea/.test(why);X.smash(wet);model.visible=blob.visible=false;for(let i=0;i<110;i++){const a=Math.random()*TAU,k=Math.random()*(wet?26:44),q=V(Math.cos(a)*k,0,Math.sin(a)*k).addScaledVector(u,(wet?20:12)+Math.random()*(wet?34:26));X.smoke.add({x:p.x,y:p.y,z:p.z,vx:q.x+C.H.x*C.v*.25,vy:q.y+C.H.y*C.v*.25,vz:q.z+C.H.z*C.v*.25,r:3+Math.random()*4,gr:4+Math.random()*7,l:1.500+Math.random()*3,a:.85,heat:wet?0:.6+Math.random()*1.500,soot:wet?0:.3+Math.random()*.6,drag:1})}C.shake=1;X.boom(wet)};
const sim=(dt,ix,iy,ir)=>{const u=up(),air=Math.exp(-Math.max(0,C.h)/9000),thin=clamp((15500-C.h)/6000);
 /* autopilot: turn towards the place, climb to 5 km */
 const aoa=Math.min(6.500,2.600*(80/Math.max(C.v,30))**2)*D;/* slow wings need a bigger angle, so a slow plane sinks */
 if(C.auto){const e=bearing(u);ix=clamp((clamp(e*1.500,-.6,.6)-C.b)*3,-1,1);const w=clamp((clamp(C.dest.n.angleTo(u)*RE*.12,700,5000)-C.h)/2500,-.13,.2)+aoa;iy=clamp((w-C.th)*7,-1,1);ir=0}
 const auth=clamp((C.v-18)/45),rt=.52*auth;C.om+=clamp(iy*rt-C.om,-1.600*dt,1.600*dt);
 if(C.gr){C.th=clamp(C.th+C.om*dt,0,12*D);if(!iy)C.th*=Math.exp(-dt*1.500);C.b*=Math.exp(-dt*5);C.ga=0;const r=(ix||ir)*clamp(C.v/6)*lerp(.6,.12,clamp(C.v/70));C.H.applyAxisAngle(u,-r*dt)}
 else{const lv=!iy&&Math.abs(C.th)<5*D&&!C.auto?((C.thr>.35?aoa:0)-C.th)*.5:0;const mx=lerp(11,42,clamp((C.v-58)/70))*D;C.th=clamp(C.th+(C.om*Math.cos(C.b)+lv)*dt,-60*D,Math.max(mx,C.th-.35*dt));/* the slower you go, the less you can pull up */const wb=ix?ix*1.150*auth:clamp(-C.b*1.300,-.8,.8);C.rb+=clamp(wb-C.rb,-3.500*dt,3.500*dt);C.b=clamp(C.b+C.rb*dt,-68*D,68*D);if(Math.abs(C.b)>=68*D)C.rb=0;
  const w=KG*Math.tan(C.b)/Math.max(C.v,45)*1.700*auth+ir*.22*auth;C.H.applyAxisAngle(u,-w*dt)}
 const run=C.gr&&!onRunway(),T_=TM*C.thr*air*thin,dr=TM/(VMAX*VMAX)*C.v*C.v*air*(1+C.th*C.th*1.500);let a=T_-dr-(C.gr?0:KG*Math.sin(C.ga));if(C.gr&&C.v>.05)a-=(run?1.300:.15)+(C.thr<.05?4.500:0);C.v=Math.max(0,C.v+a*dt);
 if(C.gr){if(C.v>VR&&C.th>5.500*D){C.gr=false;C.fly=true;C.lift=C.t;C.ga=.01;X.event('takeoff')}}
 else{const st=clamp((VS-C.v)/14),tg=lerp(C.th-aoa,-.9,st);if(st>.15&&C.h>60)X.event('stall');if(st>0)C.th-=.5*st*dt;C.ga+=(tg-C.ga)*Math.min(1,dt*(C.h<25?3.200:2.200));/* a cushion of air under the wings close to the ground */if(C.h<9&&C.ga<-.03&&C.v>VS)C.ga=lerp(C.ga,-.03,Math.min(1,dt*1.300))}
 C.p.addScaledVector(C.H,C.v*Math.cos(C.ga)*dt).addScaledVector(u,C.v*Math.sin(C.ga)*dt);const n=up();C.H.addScaledVector(n,-C.H.dot(n)).normalize();C.h=C.p.length()-RE-WHEEL;C.dist+=C.v*dt;C.t+=dt;
 const px=C.p.x,pz=C.p.z,py=C.p.y-RE;
 if(C.p.y>0&&C.h<175){const d=Math.hypot(px,pz);if(Math.hypot(px-3,pz+16)<30&&py<150){crash('You hit the launch tower');return}const c=Math.cos(.42),s=Math.sin(.42),X0=px+430,Z0=pz+430,lx=X0*c-Z0*s,lz=X0*s+Z0*c;if(Math.abs(lx)<92&&Math.abs(lz)<72&&py<170){crash('You hit the rocket building');return}if(!C.gr&&d<380&&C.h<200)X.event('pass')}
 if(C.gr||C.h<=0){if(water(n)){crash('Splashed into the sea');return}
  if(!C.gr&&C.h<=0&&C.t-C.lift>1){const vs=-C.v*Math.sin(C.ga);if(vs>8||Math.abs(C.b)>24*D||C.th<-9*D){crash(vs>8?'Came down too hard':'Touched down on a wing');return}C.gr=true;C.om=0;C.auto=false;C.warp=1;C.soft=vs;C.runway=onRunway();X.event('touch');for(let i=0;i<10;i++)X.smoke.add({...site(),y:py-1.500,vx:Math.random()*6-3,vy:1,vz:Math.random()*6-3,r:1,gr:3,l:1.200,a:.4})}
  if(C.gr){C.p.setLength(RE+WHEEL);C.h=0}else if(C.h<0){C.p.setLength(RE+WHEEL);C.h=0;C.ga=Math.max(C.ga,0)}
  if(C.gr&&C.fly&&C.v<1.500){C.fly=false;X.event('landed',C.runway)}}
 {const e=marks.find(q=>q.id==='everest');if(e){const d=e.n.angleTo(n)*RE;if(d<e.r&&C.h<e.H*(1-d/e.r)*.92){crash('Flew into the mountain');return}}}
 C.top=Math.max(C.top,C.h)};
const step=dt=>{if(!C)return;C.shake=Math.max(0,C.shake-dt);if(C.ph==='dead'){C.end-=dt;if(C.end<=0&&C.ph==='dead'){C.ph='over';X.over()}return}if(C.ph==='over')return;const k=X.keys(),st=X.stick;
 let ix=clamp((k.d||k.ArrowRight||k.tR?1:0)-(k.a||k.ArrowLeft||k.tL?1:0)+st.x,-1,1),iy=clamp((k.s||k.ArrowDown||k.tU?1:0)-(k.w||k.ArrowUp||k.tD?1:0)+st.y,-1,1),ir=(k.e?1:0)-(k.q?1:0);
 if(k.Shift)X.thr(C.thr+dt*.6);if(k.c)X.thr(C.thr-dt*.6);if(ix||iy||ir){if(C.auto){C.auto=false;X.say('','Autopilot off. You are flying',2)}if(C.warp>2)C.warp=1}const mx=maxWarp();if(C.warp>mx)C.warp=mx;
 let left=dt*C.warp,g=0;const sub=C.warp>4?.06:1/60;while(left>1e-5&&C&&C.ph==='fly'&&g++<160){const q=Math.min(sub,left);sim(q,ix,iy,ir);left-=q}if(!C||C.ph!=='fly')return;
 const u=up();for(const p of PLACES){const d=p.n.angleTo(u)*RE;if(d>5000)continue;if(p.id==='canaveral'&&!C.away)continue;if(!C.seen['p_'+p.id]){C.seen['p_'+p.id]=1;C.warp=1;X.place(p);if(C.dest.id===p.id){C.auto=false;C.dest=next(u)}}}
 if(u.x*u.x+u.z*u.z>(4e4/RE)**2||u.y<0)C.away=1;if(C.warp>4&&C.dest.n.angleTo(u)*RE<6500+C.v*C.warp*1.200)C.warp=4;
 C.lit=u.dot(WORLD.SUN);if(C.lit<-.08)X.event('night');if(C.h>3000)X.event('cloud');if(C.h>7600)X.event('trail');if(C.h>11500)X.event('thin');if(!C.gr&&C.h>250)X.event('air');
 if(C.h>7600&&C.warp<=2){const l=left_(u),f=nose(u);for(const s of [-1,1])X.smoke.add({x:C.p.x+l.x*s*2.150-f.x*14,y:C.p.y-RE+l.y*s*2.150-f.y*14,z:C.p.z+l.z*s*2.150-f.z*14,r:.8,gr:1.100,l:9,a:.5,drag:.1})}};
const maxWarp=()=>C.gr||C.h<250?1:C.h<1200?4:C.h<3000?10:100;
const left_=u=>u.clone().cross(C.H);
const mB=new T.Matrix4;const axes=()=>{const u=up(),f=nose(u),y=C.H.clone().multiplyScalar(-Math.sin(C.th)).addScaledVector(u,Math.cos(C.th)),l=y.clone().cross(f),c=Math.cos(C.b),s=Math.sin(C.b);return{u,f,y:y.clone().multiplyScalar(c).addScaledVector(l,-s),l:l.clone().multiplyScalar(c).addScaledVector(y,s)}};
const draw=(dt,cam,view,map,scene,time)=>{const {u,f,y,l}=axes(),p=site(),h=C.h;model.quaternion.setFromRotationMatrix(mB.makeBasis(l,y,f));const gk=smooth((60-h)/40);model.userData.gear.scale.y=Math.max(.02,gk);model.userData.gear.position.y=-(1-gk)*.9;model.userData.gear.visible=gk>.03;model.userData.beacon.visible=time%1.200<.12;for(const q of model.userData.fans)q.rotation.z+=dt*(4+30*C.thr);
 C.cH.lerp(C.H,Math.min(1,dt*2.600));C.cH.addScaledVector(u,-C.cH.dot(u)).normalize();C.ct+=(C.th-C.ct)*Math.min(1,dt*2);
 const lit=u.dot(WORLD.SUN),night=smooth(.5+lit*4),far=Math.acos(clamp(u.y,-1,1))*RE,see=far<Math.min(2.6e4,Math.sqrt(2*RE*Math.max(h,3))+Math.sqrt(2*RE*60));X.world(p,far<2.6e4&&see,night);scatter(C,u,h);showMarks(u,h);homes.material.emissiveIntensity=(1-night)*.5;
 {const s=WORLD.SUN,d=s.dot(u),k=h+WHEEL,on=d>.12&&h<400&&(far>690||C.p.y<0)&&C.ph==='fly';blob.visible=on;if(on){blob.position.copy(u).multiplyScalar(-k).addScaledVector(s.clone().addScaledVector(u,-d),-k/d).addScaledVector(u,.12);blob.quaternion.setFromRotationMatrix(mB.makeBasis(l.clone().addScaledVector(u,-l.dot(u)).normalize().negate(),C.H,u));blob.material.opacity=.55*(1-h/400)}}
 if(map)return drawMap(cam,X.mview,u);
 const asp=WORLD.W/WORLD.H,dist=(asp<1?44:36)*view.z,az=view.az,el=clamp((C.gr?.1:.2)-C.ct*.3+view.el,-1.300,1.450),r=C.cH.clone().cross(u),back=C.cH.clone().multiplyScalar(-Math.cos(az)).addScaledVector(r,Math.sin(az));
 cam.position.copy(back.multiplyScalar(Math.cos(el)*dist)).addScaledVector(u,Math.sin(el)*dist);const gy=1.600-WHEEL-h;const cu=cam.position.dot(u);if(cu<gy)cam.position.addScaledVector(u,gy-cu);const sh=X.calm?0:C.shake*.5+(C.gr?C.v*.0006*(onRunway()?1:4):0);cam.position.x+=(Math.random()-.5)*sh;cam.position.y+=(Math.random()-.5)*sh;
 cam.up.copy(u).addScaledVector(r,X.calm?0:Math.sin(C.b)*.22);cam.fov=(asp<1?60:48)+(X.calm?0:clamp(C.v/VMAX)*7);cam.near=Math.max(.5,dist*.03);cam.far=6e4;const lk=f.clone().multiplyScalar(9).addScaledVector(u,asp<1?-1.500:-.5);cam.lookAt(lk);cam.updateProjectionMatrix();
 WORLD.U.uStar.value=lerp(.12,.6,smooth((h-1e4)/3e4));X.lights(p);X.smoke.draw(p.x,p.y,p.z);WORLD.frame(scene,p,time,{first:WRECK.pieces.length>0});X.pins();{const d=C.dest,q=d.n.clone().multiplyScalar(RE+30);X.pin('dest',d.name,'#6df58c',q.x,q.y,q.z,p)}};
const drawMap=(cam,mv,u)=>{const asp=WORLD.W/WORLD.H,d=mv.d*(asp<1?1/asp*.8:1),ce=Math.cos(mv.el);cam.fov=42;cam.near=1e3;cam.far=1e8;cam.position.set(Math.sin(mv.az)*ce*d,Math.sin(mv.el)*d,Math.cos(mv.az)*ce*d);cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();WORLD.U.uStar.value=.9;WORLD.frame(null,{x:0,y:-RE,z:0},0,{lines:false});
 for(const p of PLACES){const q=p.n.clone().multiplyScalar(RE);X.pin(p.id,p.name,p.id===C.dest.id?'#6df58c':PRO.S.places[p.id]?'#ffd257':'#c3ccd2',q.x,q.y,q.z)}const q=u.clone().multiplyScalar(RE+C.h+4000);X.pin('me','You','#ffffff',q.x,q.y,q.z)};
const lookHere=mv=>{const u=up();mv.az=Math.atan2(u.x,u.z);mv.el=clamp(Math.asin(clamp(u.y,-1,1)),-1.450,1.450)};
/* ── instruments */
const ball=()=>{const {u,f,y,l}=axes(),{e,s}=compass(u),q=v=>[v.dot(e),v.dot(u),v.dot(s)],t=C.dest.n.clone().addScaledVector(u,-C.dest.n.dot(u)).normalize();return{b:{n:q(f),x:q(l.negate()),y:q(y)},aim:C.ph==='fly'?q(t):null}};
const DIR=['North','North-east','East','South-east','South','South-west','West','North-west'];
const info=()=>{const u=up(),g=geo(u),{e,s}=compass(u),hd=(Math.atan2(C.H.dot(e),-C.H.dot(s))/D+360)%360,b=bearing(u),wet=water(u);return{h:C.h,v:C.v,dir:DIR[Math.round(hd/45)%8],deg:Math.round(hd)%360,lat:Math.abs(g.la/D).toFixed(1)+'° '+(g.la<0?'S':'N'),lon:Math.abs(g.lo/D).toFixed(1)+'° '+(g.lo<0?'W':'E'),wet,dest:C.dest,km:C.dest.n.angleTo(u)*RE,turn:Math.abs(b)<8*D?'straight ahead':Math.abs(b)>150*D?'behind you':b>0?'turn right':'turn left',b}};
let bg=null;const mini=(c,w,h)=>{const mh=w/2,y0=(h-mh)/2,XY=(la,lo)=>[(lo/TAU+.5)*w,y0+(.5-la/Math.PI)*mh];if(!bg){bg=MODELS.mk(w,mh);const x=bg.getContext('2d');x.drawImage(WORLD.U.tE.value.image,0,0,w,mh);x.fillStyle='rgba(120,190,255,.16)';x.fillRect(0,0,w,mh)}c.clearRect(0,0,w,h);c.drawImage(bg,0,y0);
 for(const p of PLACES){const [x,y]=XY(p.la*D,p.lo*D);c.fillStyle=PRO.S.places[p.id]?'#ffd257':'#fff';c.strokeStyle='#0009';c.lineWidth=3;c.beginPath();c.arc(x,clamp(y,y0+6,y0+mh-6),p.id===C.dest.id?0:6,0,TAU);c.stroke();c.fill()}
 const u=up(),a=geo(u);c.strokeStyle='#6df58c';c.lineWidth=5;c.beginPath();let px=null;for(let i=0;i<=40;i++){const q=u.clone().lerp(C.dest.n,i/40).normalize(),k=geo(q),[x,y]=XY(k.la,k.lo);px===null||Math.abs(x-px)>w/2?c.moveTo(x,y):c.lineTo(x,y);px=x}c.stroke();{const [x,y]=XY(C.dest.la*D,C.dest.lo*D);c.fillStyle='#6df58c';c.beginPath();c.arc(x,clamp(y,y0+9,y0+mh-9),10,0,TAU);c.fill();c.strokeStyle='#0b1016';c.lineWidth=3;c.stroke()}
 const [x,y]=XY(a.la,a.lo),{e,s}=compass(u);c.save();c.translate(x,y);c.rotate(Math.atan2(C.H.dot(e),-C.H.dot(s)));c.fillStyle='#ff8a42';c.strokeStyle='#fff';c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(0,-19);c.lineTo(13,14);c.lineTo(0,7);c.lineTo(-13,14);c.closePath();c.stroke();c.fill();c.restore()};
return{RUN,build,init,start,stop,step,draw,ball,info,mini,lookHere,maxWarp,water,at,geo,up:()=>up(),get model(){return model},setDest(id){const p=POI().find(q=>q.id===id);if(p&&C){C.dest=p;C.seen['p_'+id]=0}},km:p=>p.n.angleTo(up())*RE,scatterTest:(u,h)=>scatter(C,u,h),get C(){return C},get group(){return group},sim,loadMaps};
})();
