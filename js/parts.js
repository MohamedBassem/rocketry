/* 3D engines, fuel tanks and satellites for the garage, the cards and the flights. */
const PARTS=(()=>{
const T=THREE,TAU=Math.PI*2,{merge,mk}=MODELS;
const std=(c,r=.45,m=.2,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const add=(g,geo,mt,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,mt);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const tex=(w,h,fn)=>{const c=mk(w,h);fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const lathe=(p,seg=48)=>new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),seg);
const cyl=(a,b,h,s=32,open=false)=>new T.CylinderGeometry(a,b,h,s,1,open),box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const tube=(pts,r,s=40)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),s,r,10);

/* ── engines: 34 tall, standing on the bell */
const bell=(h,w,t)=>{const o=[];for(let i=0;i<=22;i++){const k=i/22;o.push([w*(t+(1-t)*Math.pow(1-k,.62)),k*h])}for(let i=22;i>=0;i--){const k=i/22;o.push([w*(t+(1-t)*Math.pow(1-k,.62))-.18,k*h])}return lathe(o,64)};
const engine=id=>{const e=PRO.ENGINES.findIndex(x=>x.id===id),g=new T.Group(),col=PRO.ENGINES[e].col,paint=std(col,.32,.35),steel=std(0xaeb4b9,.28,.9),dark=std(0x3b3f45,.45,.8),copper=std(0xb8764a,.3,.85),inside=std(0x1c1512,.9,.2,{side:T.DoubleSide});
 const nozzle=(x,z,h,w,y)=>{add(g,bell(h,w,.26),std(new T.Color(col).lerp(new T.Color(0x9aa0a6),.35),.34,.75,{side:T.DoubleSide}),x,y,z);const r=[];for(let i=1;i<9;i++){const k=i/9,q=new T.TorusGeometry(w*(.26+.74*Math.pow(1-k,.62))+.05,.13,8,56);q.rotateX(Math.PI/2);q.translate(0,k*h,0);r.push(q)}add(g,merge(r),steel,x,y,z);add(g,lathe([[w*.26,0],[w*.24,.6],[w*.5,2.2],[w*.52,5],[w*.4,6],[0,6]]),copper,x,y+h,z);add(g,new T.CircleGeometry(w*.9,40),inside,x,y+.6,z,-Math.PI/2)};
 const H=[17,18,17,12,21][e],W=[7.4,8,8,4.700,10.500][e],top=H+6;
 if(e===3)for(const [x,z] of [[-5.300,-5.300],[5.300,-5.300],[-5.300,5.300],[5.300,5.300]])nozzle(x,z,H,W,0);else nozzle(0,0,H,W,0);
 add(g,cyl(5.400,4.200,3.400,40),paint,0,top+1.4);add(g,cyl(6.600,6.600,1.200,48),steel,0,top+3.700);const bolts=[];for(let i=0;i<14;i++){const a=i/14*TAU,b=cyl(.35,.35,.7,8);b.translate(Math.cos(a)*5.900,top+4.600,Math.sin(a)*5.900);bolts.push(b)}add(g,merge(bolts),dark);
 /* pumps and pipes */
 const n=[1,2,2,2,3][e];for(let i=0;i<n;i++){const a=i/n*TAU+.6,x=Math.cos(a)*(e===3?10.500:8),z=Math.sin(a)*(e===3?10.500:8),y=H+1;add(g,cyl(1.900,1.900,6.500,28),i%2?steel:paint,x,y,z);add(g,new T.TorusGeometry(2.100,.85,14,32),steel,x,y-1.900,z,Math.PI/2);add(g,new T.SphereGeometry(1.900,24,14,0,TAU,0,Math.PI/2),dark,x,y+3.250,z);add(g,tube([[x,y+4.500,z],[x*.95,y+7.500,z*.95],[x*.55,top+3,z*.55],[x*.3,top+4.500,z*.3]],.7),copper);add(g,tube([[x,y-3,z],[x*1.050,y-5.500,z*1.050],[x*.8,y-7,z*.8],[x*.5,y-6.500,z*.5]],.55),steel);
  add(g,tube([[x*Math.cos(.5)-z*Math.sin(.5),y+2,x*Math.sin(.5)+z*Math.cos(.5)],[x*.9,y+.5,z*.9+.6],[x*.8,y-2,z*.8]],.32),dark)}
 if(e>1)for(const a of [0,Math.PI/2]){const d=[Math.cos(a+.2),Math.sin(a+.2)];add(g,tube([[d[0]*6.200,top+3,d[1]*6.200],[d[0]*7,H+2,d[1]*7],[d[0]*(W*.75),H*.55,d[1]*(W*.75)]],.42),std(0xe8ecee,.2,.95))}
 if(e===4){const q=new T.TorusGeometry(6.800,.5,12,60);add(g,q,std(0xe9c14e,.25,.95),0,top-1,0,Math.PI/2);add(g,new T.TorusGeometry(10.450,.35,10,72),std(0xe9c14e,.25,.95),0,.35,0,Math.PI/2)}
 if(e===3)add(g,cyl(5.600,9.500,2.600,4),dark,0,top-1.800,0,0,Math.PI/4);
 /* fuel line up to the tank */
 add(g,cyl(1.700,1.700,6,28),steel,0,top+7);add(g,cyl(2.500,2.500,.8,28),dark,0,top+9.600);g.userData.h=top+10;return g};

/* ── fuel tanks: 34 tall */
const tank=id=>{const f=PRO.FUELS.find(x=>x.id===id),i=PRO.FUELS.indexOf(f),g=new T.Group(),gold=i===4,steel=std(gold?0xe7bd52:0xb9bfc4,.22,.95),dark=std(0x33373c,.5,.7);
 const map=tex(2048,768,(c,w,h)=>{c.fillStyle='#f2f1ec';c.fillRect(0,0,w,h);c.fillStyle=f.col;c.fillRect(0,h*.17,w,h*.09);c.fillRect(0,h*.77,w,h*.12);c.fillStyle='#1b2026';c.textAlign='center';c.textBaseline='middle';c.font=`150px "Saira Stencil One",Impact,sans-serif`;for(const x of [.25,.75]){c.fillText(f.name.toUpperCase(),w*x,h*.52)}c.fillStyle=f.col;for(const x of [0,.5,1]){c.save();c.translate(w*x,h*.52);c.beginPath();c.moveTo(0,-82);c.bezierCurveTo(62,-6,58,64,0,64);c.bezierCurveTo(-58,64,-62,-6,0,-82);c.fill();c.restore()}c.strokeStyle='rgba(20,24,30,.22)';c.lineWidth=3;for(const y of [.14,.3,.74,.93]){c.beginPath();c.moveTo(0,h*y);c.lineTo(w,h*y);c.stroke()}});
 const R=[9,8,9,10.500,8.500][i],hh=[17,18,19,17,18][i],y0=6,body=std(0xffffff,.28,.08,{map});add(g,cyl(R,R,hh,72,true),body,0,y0+hh/2,0,0,Math.PI/2);
 const dm=new T.SphereGeometry(R,56,20,0,TAU,0,Math.PI/2);dm.scale(1,.45,1);add(g,dm,steel,0,y0+hh);add(g,dm,steel,0,y0,0,Math.PI);for(const y of [y0,y0+hh])add(g,new T.TorusGeometry(R+.05,.35,10,72),steel,0,y,0,Math.PI/2);
 const legs=[];for(let k=0;k<4;k++){const a=(k+.5)*Math.PI/2,b=box(1.100,y0+3,1.100);b.translate(Math.cos(a)*(R+.2),(y0+3)/2,Math.sin(a)*(R+.2));legs.push(b);const p=box(3,.5,3);p.translate(Math.cos(a)*(R+.4),.25,Math.sin(a)*(R+.4));legs.push(p)}add(g,merge(legs),dark);
 const top=y0+hh+R*.45;add(g,cyl(1.400,1.800,2.600,28),steel,0,top+.6);add(g,new T.TorusGeometry(2.300,.32,10,36),std(new T.Color(f.col),.35,.3),0,top+2.400,0,Math.PI/2);add(g,merge([box(4.400,.35,.35),box(.35,.35,4.400)]),std(new T.Color(f.col),.35,.3),0,top+2.400);
 add(g,tube([[0,top+.6,0],[3.500,top+1.200,1],[R*.8,top-1,R*.6],[R*.85,y0+hh*.7,R*.66],[R*.85,y0+2,R*.66],[R*.4,2.500,R*.4]],.42,70),gold?steel:std(0xb8764a,.3,.85));
 const gm=tex(128,128,c=>{c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,TAU);c.fill();c.lineWidth=14;c.strokeStyle='#39b54a';c.beginPath();c.arc(64,64,44,Math.PI*.8,Math.PI*1.700);c.stroke();c.strokeStyle='#e23b2e';c.beginPath();c.arc(64,64,44,Math.PI*1.700,Math.PI*2.200);c.stroke();c.lineWidth=7;c.strokeStyle='#111';c.beginPath();c.moveTo(64,64);c.lineTo(88,34);c.stroke()});add(g,cyl(1.900,1.900,.8,32),steel,R*.95,y0+hh*.93,R*.75,Math.PI/2);add(g,new T.CircleGeometry(1.650,32),std(0xffffff,.4,0,{map:gm}),R*.95,y0+hh*.93,R*.75+.45);
 if(i===3){for(const y of [.35,.65]){add(g,new T.TorusGeometry(R+.15,.18,8,72),std(0xdfefff,.2,.4),0,y0+hh*y,0,Math.PI/2)}}
 if(gold){const q=new T.IcosahedronGeometry(1.900,0);add(g,q,std(0x2fd39a,.08,.1,{emissive:0x0f7a55}),0,top+5.200)}
 g.userData.h=top+(gold?7:4);return g};
/* tank sizes, holding whatever fuel you use now */
const tanks=id=>{const g=new T.Group(),one=(x,z,y=1)=>{const t=tank(PRO.S.f);t.position.set(x,0,z);t.scale.y=y;g.add(t)};if(id==='regular')one(0,0);else if(id==='large')one(0,0,1.550);else if(id==='huge'){one(-11.500,0,1.300);one(11.500,0,1.300)}else{one(-12.500,7,1.300);one(12.500,7,1.300);one(0,-13,1.750)}return g};
return{tanks,engine,tank,std,add,tex,lathe,cyl,box,tube,bell};
})();
