/* Huge waves. A few roll towards the coast by the launch site, and now and then one rises in front of you when you are low over
   the sea, or runs at the island you are walking on. If one swallows you, you drown.
   Positions are measured from Earth's centre, like everything that moves. */
const WAVES=(()=>{
const T=THREE,{RE,D}=PH,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rnd=(a=1,b=0)=>b+(a-b)*Math.random();
let group=null,L=[],pool=[],smoke=null,wait=9,coastT=0,mat;
/* the outline of a breaking wave from behind to in front, 1 high: a long back, a crest and a lip that curls over */
const PR=[[-4.4,-.03],[-3.2,.1],[-2.1,.34],[-1.2,.68],[-.5,.94],[0,1.03],[.38,1],[.64,.87],[.74,.68],[.6,.7],[.42,.74],[.24,.66],[.12,.48],[.12,.28],[.28,.12],[.62,.03],[1.1,-.03]];
const TOP=s=>{if(s<-4.4||s>.74)return 0;for(let i=0;i<8;i++)if(s<=PR[i+1][0])return PR[i][1]+(PR[i+1][1]-PR[i][1])*(s-PR[i][0])/(PR[i+1][0]-PR[i][0]);return 0};
const geo=()=>{const c=new T.CatmullRomCurve3(PR.map(([s,y])=>V(0,y,s)),false,'centripetal').getSpacedPoints(34),N=64,A=[],C=[],U=[],I=[],k=new T.Color(),deep=new T.Color(0x0c3f52),mid=new T.Color(0x1c7f86),foam=new T.Color(0xf4fbfb);for(let i=0;i<=N;i++){const u=i/N*2-1,a=Math.pow(Math.cos(u*Math.PI/2),.7),curl=ss(0,.7,a);c.forEach((p,j)=>{const w=1+.05*LAND.nz(u*9,j*.3,4)*a;let s=p.z,y=p.y*a*w;if(s>0&&j>12)s*=.45+.55*curl;A.push(u,y,s*(.55+.45*a)+.16*Math.sin(u*7)*a);const t=j/34,q=LAND.nz(u*22,j*.5,1);k.copy(deep).lerp(mid,ss(.25,.95,p.y));k.lerp(foam,clamp(ss(.4,.54,t)*ss(.7,.58,t)*(1.1+q)+ss(.78,.9,t)*(.7+q)+ss(.5,.8,q)*.5*ss(.3,.9,p.y)));C.push(k.r,k.g,k.b);U.push(u*7,t*3)});if(i)for(let j=0;j<34;j++){const b=(i-1)*35+j,d=b+35;I.push(b,b+1,d,b+1,d+1,d)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
const init=(scene,s)=>{smoke=s;group=new T.Group();scene.add(group);const b=MODELS.tex.foam.clone();b.needsUpdate=true;mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.05,side:T.DoubleSide,bumpMap:b,bumpScale:3,envMapIntensity:.9});const g=geo();for(let i=0;i<5;i++){const m=new T.Mesh(g,mat);m.visible=false;m.frustumCulled=false;m.castShadow=m.receiveShadow=false;group.add(m);pool.push(m)}};
/* make a wave: where its middle is, which way it runs, how high and how wide (half) */
const add=(p,dir,A,W,sp,kind)=>{if(L.length>=5)return null;const u=p.clone().normalize(),d=dir.clone().addScaledVector(u,-dir.dot(u)).normalize(),w={p:u.multiplyScalar(RE),d,H:A,A:0,W,sp,t:0,life:46,kind};L.push(w);return w};
const wetAt=(p)=>PLANE.water(V().copy(p).normalize());
const step=dt=>{for(const w of L){w.t+=dt;const u=V().copy(w.p).normalize();w.p.addScaledVector(w.d,w.sp*dt).setLength(RE);w.d.addScaledVector(u,-w.d.dot(u)).normalize();
  if(!w.end){const front=V().copy(w.p).addScaledVector(w.d,w.H*1.2);if(w.kind==='isle'){const q=w.isle,r=Math.hypot(w.p.x-q.x,w.p.z-q.z);w.lo=1-.78*ss(q.r*1.25,q.r*.75,r);if(w.t>8&&(w.p.x-q.x)*w.d.x+(w.p.z-q.z)*w.d.z>q.r*.2)w.end=w.t+4}else if(!wetAt(front))w.end=w.t+5;if(w.t>w.life)w.end=w.t+7}
  w.A=w.H*ss(0,w.kind==='sea'?3.5:6,w.t)*(w.lo??1)*(w.end?clamp((w.end-w.t)/5):1);if(w.end&&w.t>w.end)w.dead=1;
  if(smoke&&w.A>5&&smoke.n<800&&Math.random()<dt*(w.near?26:7)){const s=V().copy(w.d).cross(u),k=rnd(.8,-.8),a=Math.pow(Math.cos(k*Math.PI/2),.7)*w.A,q=V().copy(w.p).addScaledVector(s,k*w.W).addScaledVector(w.d,a*.5);smoke.add({x:q.x+u.x*a*.92,y:q.y-RE+u.y*a*.92,z:q.z+u.z*a*.92,vx:w.d.x*w.sp*1.15+u.x*rnd(7,2),vy:w.d.y*w.sp+u.y*rnd(7,2),vz:w.d.z*w.sp*1.15+u.z*rnd(7,2),r:w.A*.07,gr:w.A*.07,l:rnd(3,1.5),a:.6,drag:.4})}}
 L=L.filter(w=>!w.dead);
 /* there are always some rolling in along the coast by the launch site */
 if((coastT-=dt)<=0&&L.filter(w=>w.kind==='coast').length<2){coastT=rnd(16,8);const z=rnd(1500,-1500);add(V(rnd(3200,2700),RE,z),V(-1,0,rnd(.16,-.16)),rnd(36,20),rnd(330,190),rnd(24,18),'coast')}};
/* a wave for you: p is where you are, v which way you go (m/s), ag how high */
const chase=(dt,p,v,ag)=>{if(ag>330||!wetAt(p)){wait=Math.max(wait,3);return null}if((wait-=dt)>0)return null;wait=rnd(30,15);const sp=v.length(),dir=sp>8?v.clone().normalize():V(rnd(1,-1),0,rnd(1,-1)).cross(V(0,1,0)).normalize(),u=p.clone().normalize();dir.addScaledVector(u,-dir.dot(u)).normalize();const q=p.clone().addScaledVector(dir,Math.max(sp*8.5,330));if(!wetAt(q)||!wetAt(q.clone().addScaledVector(dir,300)))return null;const w=add(q,dir.clone().negate().applyAxisAngle(u,rnd(.5,-.5)),rnd(125,70),rnd(520,380),24,'sea');if(w)w.near=1;return w};
/* one that runs over the beach of an island */
const isleWave=q=>{const a=rnd(TAU),d=V(Math.cos(a),0,Math.sin(a)),w=add(V(q.x-d.x*(q.r+330),RE-3,q.z-d.z*(q.r+330)),d,rnd(46,34),q.r*1.5,23,'isle');if(w){w.isle=q;w.near=1;w.life=99}return w};
const top=(w,p)=>{const x=p.x-w.p.x,y=p.y-w.p.y,z=p.z-w.p.z,s=(x*w.d.x+y*w.d.y+z*w.d.z)/Math.max(w.A,1);if(s<-4.4||s>.9)return 0;const u=V().copy(w.p).normalize(),d=V().copy(w.d).cross(u),k=(x*d.x+y*d.y+z*d.z)/w.W;return Math.abs(k)>=1?0:TOP(s)*Math.pow(Math.cos(k*Math.PI/2),.7)*w.A};
/* how high the water stands at this place */
const at=p=>{let h=0;for(const w of L)if(w.A>2&&p.distanceToSquared(w.p)<(w.W+w.A*5)**2)h=Math.max(h,top(w,p));return h};
const swallow=(p,low)=>{const h=at(p);return h>3&&p.length()-RE-low<h*.96};
const mB=new T.Matrix4,draw=(x,y,z,t=0)=>{mat.bumpMap.offset.set(0,-t*.12);for(let i=0;i<pool.length;i++){const m=pool[i],w=L[i];m.visible=!!w&&w.A>.6;if(!m.visible)continue;const u=V().copy(w.p).normalize(),s=V().crossVectors(u,w.d);m.position.set(w.p.x-x,w.p.y-y,w.p.z-z);m.quaternion.setFromRotationMatrix(mB.makeBasis(s,u,w.d));m.scale.set(w.W,w.A,w.A)}};
return{init,step,chase,isleWave,add,at,swallow,draw,clear(k){L=k?L.filter(w=>w.kind===k):[];wait=9},get list(){return L},set list(v){L=v}};
})();
