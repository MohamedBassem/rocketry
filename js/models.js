/* The five rockets as 3D models, and the paint that goes on them.
   Units: 600 tall, y measured DOWN from the nose in the tables below (flipped to y-up when built).
   +z is the front (windows side), ±x are left and right.
   Parts: loft = rings [y, rx, rz] swept into a body; plate = flat outline with thickness (wings, fins); bell = engine nozzle. */
const MODELS=(()=>{
const T=THREE,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let seed=7;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* shared surface textures */
const noiseTex=(n,fn,srgb)=>{const c=mk(n,n),x=c.getContext('2d'),im=x.createImageData(n,n);fn(im.data,n);x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const smoothNoise=(n,cells)=>{const g=Array.from({length:cells*cells},sr),o=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=x/n*cells,b=y/n*cells,i=a|0,j=b|0;let u=a-i,v=b-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(p,r)=>g[(p%cells)+(r%cells)*cells];o[y*n+x]=(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}return o};
const layers=(n,cs)=>{const o=new Float32Array(n*n);let a=.5,t=0;for(const c of cs){const s=smoothNoise(n,c);for(let i=0;i<o.length;i++)o[i]+=s[i]*a;t+=a;a*=.6}for(let i=0;i<o.length;i++)o[i]/=t;return o};
let tex=null;
const makeTex=()=>{const gray=f=>(d,n)=>{const o=f(n);for(let i=0;i<n*n;i++){d[i*4]=d[i*4+1]=d[i*4+2]=clamp(o[i])*255;d[i*4+3]=255}};
 tex={foam:noiseTex(256,gray(n=>layers(n,[16,32,64,128]))),smooth:noiseTex(256,gray(n=>layers(n,[4,8,16]).map(v=>.5+(v-.5)*.8))),
  steel:noiseTex(256,gray(n=>{const s=layers(n,[4,8,32]),o=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)o[y*n+x]=.5+(s[y*n+x]-.5)*.7+(y%64<2?-.35:0);return o}))};
 /* grime: long faint streaks */
 const g=mk(512,512),c=g.getContext('2d');for(let i=0;i<520;i++){const x=sr()*512,y=sr()*512,l=20+sr()*190;const q=c.createLinearGradient(0,y,0,y+l),a=.02+sr()*.07;q.addColorStop(0,`rgba(50,42,34,${a})`);q.addColorStop(1,'rgba(50,42,34,0)');c.fillStyle=q;c.fillRect(x,y,1+sr()*5,l)}tex.grime=g};

/* geometry */
const geo=(pos,nor,uv,idx)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);return g};
const loftGeo=(p,seg=56)=>{const R=p.rings.map(r=>({y:r[0],rx:r[1],rz:r[2]??r[1],cx:(p.cx||0)+(r[3]||0),cz:(p.cz||0)+(r[4]||0)})),n=p.n||2,y0=R[0].y,y1=R.at(-1).y,pos=[],nor=[],uv=[],idx=[];
 const pt=(r,a)=>{const s=Math.sin(a),c=Math.cos(a),e=2/n;return[r.cx+Math.sign(s)*Math.abs(s)**e*r.rx,600-r.y,r.cz+Math.sign(c)*Math.abs(c)**e*r.rz]};
 const sn=[];for(let j=0;j<R.length-1;j++){const row=[];for(let i=0;i<=seg;i++){const a=(i/seg-.5)*TAU,A=pt(R[j],a),B=pt(R[j+1],a),C=pt(R[j],a+.02),D=pt(R[j+1],a+.02),E=pt(R[j],a-.02),F=pt(R[j+1],a-.02);
   const u=new T.Vector3(C[0]+D[0]-E[0]-F[0],0,C[2]+D[2]-E[2]-F[2]),v=new T.Vector3(A[0]-B[0],A[1]-B[1],A[2]-B[2]),m=v.cross(u).negate();if(m.lengthSq()<1e-12)m.set(Math.sin(a),0,Math.cos(a));m.normalize();if(m.x*Math.sin(a)+m.z*Math.cos(a)<-1e-3)m.negate();row.push(m)}sn.push(row)}
 for(let j=0;j<R.length-1;j++){const b=pos.length/3;for(const e of [0,1])for(let i=0;i<=seg;i++){const a=(i/seg-.5)*TAU,q=pt(R[j+e],a);let m=sn[j][i];const o=sn[j+(e?1:-1)]?.[i];if(o&&o.dot(m)>.8)m=m.clone().add(o).normalize();pos.push(...q);nor.push(m.x,m.y,m.z);uv.push(i/seg,1-(R[j+e].y-y0)/(y1-y0))}
  for(let i=0;i<seg;i++){const a=b+i,c=a+seg+1;idx.push(a,c,a+1,a+1,c,c+1)}}
 const G=geo(pos,nor,uv,idx);G.userData.seg=seg;return G};
const plateGeo=p=>{const s=new T.Shape(p.plate.map(([x,y])=>new T.Vector2(x,600-y))),t=p.t||6;const g=new T.ExtrudeGeometry(s,{depth:t*.3,bevelEnabled:true,bevelThickness:t*.35,bevelSize:t*.45,bevelOffset:-t*.45,bevelSegments:3,curveSegments:1});g.translate(0,0,-t*.15);
 const P=g.attributes.position,N=g.attributes.normal,uv=[],[x0,x1,y0,y1]=p.bb;for(let i=0;i<P.count;i++){const f=N.getZ(i)>=-.01;uv.push(f?(P.getX(i)-x0)/(x1-x0)*.5:.5+(x1-P.getX(i))/(x1-x0)*.5,1-(600-P.getY(i)-y0)/(y1-y0))}g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 if(p.rot)g.rotateY(p.rot);g.translate(p.cx||0,0,p.cz||0);return g};
const merge=gs=>{const pos=[],nor=[],idx=[];for(const g of gs){const b=pos.length/3,P=g.attributes.position,N=g.attributes.normal,I=g.index;for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N.getX(i),N.getY(i),N.getZ(i))}if(I)for(let i=0;i<I.count;i++)idx.push(b+I.getX(i));else for(let i=0;i<P.count;i++)idx.push(b+i)}return geo(pos,nor,null,idx)};
const bellGeo=([x,y,z,w,h])=>loftGeo({cx:x,cz:z,rings:[[y,w*.2],[y+h*.12,w*.15],[y+h*.3,w*.27],[y+h*.55,w*.39],[y+h*.8,w*.465],[y+h,w*.5]]},w<9?14:28);
const boxGeo=(x,y,z,w,h,d)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,600-y,z);return g};
const ogive=(top,sh,r,rz=r,n=12,blunt=.55)=>Array.from({length:n+1},(_,i)=>{const t=i/n,k=t**1.7,f=Math.pow(1-(1-k)**2,blunt);return[top+(sh-top)*k,Math.max(r*f,.05),Math.max(rz*f,.05)]});
const dome=(y,h,r)=>[.35,.62,.82,.95,1].map(t=>[y+h*t,r*Math.sqrt(1-t*t*.985)]);

/* drawing helpers: canvas is set up in part units, x = distance round the body from the front, y = down from the nose */
const wh='#eeebe3',bk='#1b1d21',or='#b9622b',red='#b3261e';
const R4=(c,f,...r)=>{c.fillStyle=f;for(let i=0;i<r.length;i+=4)c.fillRect(r[i],r[i+1],r[i+2],r[i+3])};
const txt=(c,s,x,y,px,col,rot=0,font='"Saira Stencil One",Impact,sans-serif')=>{c.save();c.translate(x,y);c.rotate(rot);c.font=`${px}px ${font}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,0,0);c.restore()};
const V=-Math.PI/2;
const flag=(c,x,y,w)=>{const h=w*.53;for(let i=0;i<13;i++)R4(c,i%2?'#f4f2ee':'#b22234',x,y+i*h/13,w,h/13+.05);R4(c,'#2f3565',x,y,w*.4,h*.54)};
const rings=(c,C,y0,y1,d,a=.22)=>{for(let y=y0;y<=y1;y+=d){R4(c,`rgba(20,22,28,${a})`,-C/2,y,C,.7);R4(c,`rgba(255,255,255,${a*.8})`,-C/2,y+.7,C,.5)}};
const strs=(c,C,y0,y1,n,a=.16)=>{for(let i=0;i<n;i++)R4(c,`rgba(20,22,28,${a})`,-C/2+i*C/n,y0,.55,y1-y0)};
const tiles=(c,x0,x1,y0,y1,d=5)=>{c.strokeStyle='rgba(120,126,136,.28)';c.lineWidth=.45;c.beginPath();for(let y=y0;y<y1;y+=d){c.moveTo(x0,y);c.lineTo(x1,y)}for(let x=x0;x<x1;x+=d){c.moveTo(x,y0);c.lineTo(x,y1)}c.stroke()};
const poly=(c,f,...p)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
const mirX=p=>({...p,plate:p.plate?.map(([x,y])=>[-x,y]),cx:-(p.cx||0),rings:p.rings?.map(r=>[r[0],r[1],r[2],-(r[3]||0),r[4]]),deco:p.deco2||p.deco,over:p.over2||p.over,twin:-1});
const pair=p=>[{...p,twin:1},mirX(p)];
const tank=(k,x,r,y0,sh,y1)=>({s:0,skin:'foam',f:or,cx:x,cz:-4,rings:[...ogive(y0,sh,r),[y1,r],...dome(y1,20,r)],deco:(c,C)=>{R4(c,'#a9561f',-C/2,sh+14,C,40);R4(c,'#d9c7ab',-C/2,y0,C,16)},over:(c,C)=>{strs(c,C,sh+14,sh+54,46,.4);rings(c,C,sh+14,sh+60,40,.35);rings(c,C,sh+110,y1,70,.12);R4(c,'rgba(60,40,24,.35)',C*.22,sh,2.4,y1-sh)},twin:k});
/* a winged orbiter; dorsal side faces +z, black heat tiles underneath */
const orbiter=(s,o)=>{const {w,d,z,top,bot,wing,name}=o,L=bot-top;const nose=[...ogive(top,top+L*.24,w,d,14,.5)].map(r=>[r[0],r[1],r[2],0,-(1-r[2]/d)*d*.42]);
 return [{s,f:wh,cz:z,n:2.7,rings:[...nose,[bot-10,w,d],[bot,w*.9,d*.88]],
  deco:(c,C)=>{R4(c,bk,-C/2,top,C*.21,L,C*.29,top,C*.21,L);R4(c,bk,-C/2,top,C,L*.028);poly(c,bk,-C*.3,top,-C*.12,top,-C*.3,top+L*.16);poly(c,bk,C*.3,top,C*.12,top,C*.3,top+L*.16);o.deco?.(c,C)},
  over:(c,C)=>{tiles(c,-C/2,-C*.29,top,bot);tiles(c,C*.29,C/2,top,bot);const a=top+L*.31,b=top+L*.8;c.strokeStyle='rgba(30,34,44,.5)';c.lineWidth=.9;c.strokeRect(-C*.17,a,C*.34,b-a);R4(c,'rgba(30,34,44,.6)',-.5,a,1,b-a);for(let i=1;i<5;i++)R4(c,'rgba(30,34,44,.28)',-C*.17,a+(b-a)*i/5,C*.34,.8);
   const y=top+L*.135,h=L*.036;for(const m of [-1,1]){poly(c,'#0b1016',m*C*.012,y,m*C*.062,y+h*.12,m*C*.07,y+h,m*C*.016,y+h*.9);poly(c,'#0b1016',m*C*.076,y+h*.2,m*C*.118,y+h*.7,m*C*.125,y+h*1.6,m*C*.084,y+h*1.05)}for(let i=0;i<3;i++)R4(c,'#15181d',-4+i*3,top+L*.07,1.8,1.8)}},
 ...pair({s,f:wh,t:9,cz:z-d*.62,plate:wing,deco:(c,q)=>{if(q)R4(c,bk,-150,top,300,L+60);else{c.strokeStyle=bk;c.lineWidth=11;c.beginPath();for(const [x,y] of wing.slice(0,-2))c.lineTo(x,y);c.stroke();o.left(c)}},deco2:(c,q)=>{if(q)R4(c,bk,-150,top,300,L+60);else{c.strokeStyle=bk;c.lineWidth=11;c.beginPath();for(const [x,y] of wing.slice(0,-2))c.lineTo(-x,y);c.stroke();o.right(c)}},over:(c,q)=>{if(q)tiles(c,-150,150,top,bot+40);else{R4(c,'rgba(30,34,44,.4)',-150,bot-46,300,.8);for(const x of [-90,-60,60,90])R4(c,'rgba(30,34,44,.4)',x,bot-46,.8,60)}}}),
 {s,f:wh,t:7,rot:-Math.PI/2,cz:z,plate:[[d*.8,bot-L*.24],[d*.8+L*.17,bot-L*.03],[d*.8+L*.17,bot+L*.045],[d*.8,bot]],deco:c=>{c.strokeStyle=bk;c.lineWidth=6;c.beginPath();c.moveTo(d*.8,bot-L*.24);c.lineTo(d*.8+L*.17,bot-L*.03);c.stroke()},over:c=>R4(c,'rgba(30,34,44,.4)',d*.8,bot-L*.05,L*.2,.8)},
 ...pair({s,f:wh,cx:-w*.6,cz:z+d*.62,rings:[...ogive(bot-L*.2,bot-L*.1,w*.42,w*.42,8),[bot+2,w*.42],[bot+4,w*.3]],over:(c,C)=>rings(c,C,bot-L*.08,bot,14,.25)}),
 {s,raw:1,bells:[[0,bot-6,z+d*.45,w*.78,L*.085],[-w*.52,bot-4,z-d*.12,w*.78,L*.085],[w*.52,bot-4,z-d*.12,w*.78,L*.085]]},
 {s,raw:1,bells:[[-w*.6,bot+2,z+d*.62,w*.3,9],[w*.6,bot+2,z+d*.62,w*.3,9]]}]};

const R={
cultoyg:{name:'Cultoyg',fact:'You will only find the Cultoyg here. Real rockets also carry their biggest tanks outside, like the orange one on the Space Shuttle.',text:'A shuttle-style ship with a giant orange fuel tank on each side. About 64 m tall.',m:64,burn:[[15.5,2400],[14.5,2250]],turn:8.5,ohw:104,
 e:[[[-72,558,-4,40],[72,558,-4,40],[0,566,14,24],[-18,568,-4,24],[18,568,-4,24]],[[0,566,14,24],[-18,568,-4,24],[18,568,-4,24]]],base:572,top:40,
 parts:()=>[...[-1,1].map(k=>tank(k<0?1:-1,k*72,30,86,176,506)),{s:0,raw:1,bells:[[-72,518,-4,42,42],[72,518,-4,42,42]]},{s:0,raw:1,boxes:[[0,238,-4,100,7,7],[0,262,-4,100,5,5],[0,420,-4,100,8,8]]},
  ...orbiter(1,{w:34,d:31,z:4,top:40,bot:534,wing:[[-28,286],[-40,350],[-62,404],[-112,470],[-116,500],[-28,528]],deco:(c,C)=>{R4(c,or,-C*.3,160,C*.6,8);R4(c,'#1c6a7a',-C*.3,171,C*.6,4);txt(c,'CULTOYG',0,330,29,'#16323c',V)},left:c=>txt(c,'C-1',-66,474,13,'#16323c'),right:c=>flag(c,46,464,38)})]},
saturn:{name:'Saturn V',fact:'Saturn V took people to the Moon six times between 1969 and 1972. It is still the only rocket that has landed anyone there.',text:'The three-stage giant that carried astronauts to the Moon. Lots of fuel, slow to turn. About 110 m tall.',m:110.6,burn:[[13.8,1500],[15.5,1700],[13,1600]],turn:6.5,ohw:62,
 e:[[[-13,594,-13,20],[13,594,-13,20],[0,594,0,20],[-13,594,13,20],[13,594,13,20]],[[0,386,0,30]],[[0,252,0,14]]],base:594,top:14,
 parts:()=>[{s:2,raw:1,bells:[[0,222,0,13,26]]},{s:2,raw:1,lat:[0,28,55,1.6]},{s:2,f:'#e8e6e0',rings:[[14,.1],[17,1.6],[30,1.8],[33,2.6],[36,1.8]]},{s:2,f:'#d9dadb',rings:[[52,2.2],[56,3.4],[73,10.2]],over:(c,C)=>R4(c,'#111',-2,62,4,3.4)},
  {s:2,skin:'steel',f:'#d3d8dc',rings:[[73,10.2],[112,10.2]],over:(c,C)=>{strs(c,C,73,112,8,.4);for(let i=0;i<4;i++)R4(c,'#f2f2ef',-C/2+i*C/4+3,82,C/4-7,14)}},{s:2,f:wh,rings:[[112,10.2],[146,17.3]],over:(c,C)=>rings(c,C,128,146,17,.3)},
  {s:2,f:wh,rings:[[146,17.3],[226,17.3]],deco:(c,C)=>{for(let i=0;i<4;i+=2)R4(c,bk,-C/2+i*C/4,150,C/4,20);R4(c,bk,-C/2,212,C,14);txt(c,'USA',0,190,11,red)},over:(c,C)=>{rings(c,C,150,226,20,.25);strs(c,C,170,212,24,.1)}},
  {s:1,raw:1,bells:[[-9,356,-9,12,22],[9,356,-9,12,22],[0,356,0,12,22],[-9,356,9,12,22],[9,356,9,12,22]]},
  {s:1,f:wh,rings:[[226,17.4],[250,26.5],[366,26.5]],deco:(c,C)=>{R4(c,bk,-C/2,226,C,5);R4(c,bk,-C/2,350,C,16);txt(c,'UNITED STATES',0,300,11,red)},over:(c,C)=>{rings(c,C,250,350,25,.22);strs(c,C,250,350,36,.1)}},
  {s:0,raw:1,bells:[[-13,560,-13,19,34],[13,560,-13,19,34],[0,560,0,19,34],[-13,560,13,19,34],[13,560,13,19,34]]},
  {s:0,f:wh,rings:[[366,26.6],[566,26.6]],deco:(c,C)=>{const q=C/8;for(let i=0;i<8;i+=2)R4(c,bk,-C/2+i*q,386,q,46,-C/2+i*q,474,q,40);txt(c,'USA',q*1.0,453,17,red,V);txt(c,'USA',-q*3,453,17,red,V);flag(c,-q*1.6,446,24)},over:(c,C)=>{rings(c,C,376,566,23.5,.25);strs(c,C,366,390,60,.3);strs(c,C,440,474,60,.2)}},
  ...[0,1,2,3].flatMap(i=>{const a=(i+.5)*Math.PI/2,x=Math.sin(a)*20,z=Math.cos(a)*20;return[{s:0,f:'#e5e2da',cx:x,cz:z,rings:[[532,3],[545,7],[575,11.5]],over:(c,C)=>strs(c,C,532,576,14,.3)},{s:0,f:'#d8d6d0',t:3,rot:a-Math.PI/2,plate:[[22,536],[44,560],[44,574],[24,574]]}]})]},
falcon:{name:'Falcon 9',fact:'Falcon 9 was the first big rocket to land its first stage and fly it again. Some of them have flown more than 30 times.',text:'Slim, quick and easy to steer, but it carries less fuel. About 70 m tall.',m:70,burn:[[16,2400],[14,2150]],turn:12,ohw:34,
 e:[[[0,580,0,27]],[[0,242,0,24]]],base:580,top:14,
 parts:()=>[{s:1,raw:1,bells:[[0,196,0,24,44]]},{s:0,raw:1,bells:[[0,566,0,8,15],...Array.from({length:8},(_,i)=>[Math.sin(i*TAU/8)*10.6,566,Math.cos(i*TAU/8)*10.6,8,15])]},
  {s:1,fair:1,f:'#f1f0ec',rings:[...ogive(14,58,22,22,14,.52),[112,22],[126,15.7]],over:(c,C)=>{R4(c,'rgba(20,22,28,.35)',C/4,14,.7,112,-C/4,14,.7,112);rings(c,C,62,112,50,.25)}},
  {s:1,f:'#f1f0ec',rings:[[126,15.7],[190,15.7]],deco:(c,C)=>flag(c,-11,140,22),over:(c,C)=>rings(c,C,130,190,20,.18)},
  {s:0,f:'#22252b',rings:[[190,15.8],[246,15.8]],over:(c,C)=>rings(c,C,196,246,24,.4)},
  {s:0,f:'#edece7',rings:[[246,15.7],[568,15.7]],deco:(c,C)=>{txt(c,'FALCON 9',0,365,17,'#23303f',V);const q=c.createLinearGradient(0,420,0,568);q.addColorStop(0,'rgba(40,36,34,0)');q.addColorStop(1,'rgba(40,36,34,.75)');c.fillStyle=q;c.fillRect(-C/2,420,C,150)},over:(c,C)=>{rings(c,C,246,560,22,.16);R4(c,'rgba(60,62,68,.6)',C*.3,250,2.4,310)}},
  ...[0,1,2,3].flatMap(i=>{const a=(i+.5)*Math.PI/2,x=Math.sin(a),z=Math.cos(a);return[{s:0,f:'#24272d',cx:x*15,cz:z*15,rings:[[448,.6],[456,3],[470,4],[545,5.6],[564,6.6],[568,4]],over:(c,C)=>rings(c,C,470,560,30,.3)},{s:0,raw:1,grid:[x*20,204,z*20,a]}]})]},
starship:{name:'Starship',fact:'Starship is the biggest rocket ever flown. The first stage flies back to the pad, and the launch tower catches it with two giant arms.',text:'Shiny steel and the tallest here, with a black heat shield on its back. About 120 m tall.',m:121,burn:[[15,2450],[15,2250]],turn:7.5,ohw:62,
 e:[[[0,585,0,40]],[[0,262,0,26]]],base:585,top:14,
 parts:()=>{const sh=(c,C,a,b)=>{R4(c,'#1a1c20',-C/2,a,C/4,b-a,C/4,a,C/4,b-a)};return[
  {s:1,raw:1,bells:[...[0,1,2].map(i=>[Math.sin(i*TAU/3)*5,244,Math.cos(i*TAU/3)*5,6.5,14]),...[0,1,2].map(i=>[Math.sin((i+.5)*TAU/3)*12,240,Math.cos((i+.5)*TAU/3)*12,11.5,20])]},
  {s:0,raw:1,bells:[...Array.from({length:20},(_,i)=>[Math.sin(i*TAU/20)*18.6,572,Math.cos(i*TAU/20)*18.6,5.6,13]),...Array.from({length:10},(_,i)=>[Math.sin(i*TAU/10)*11.6,572,Math.cos(i*TAU/10)*11.6,5.6,13]),...[0,1,2].map(i=>[Math.sin(i*TAU/3)*4.4,572,Math.cos(i*TAU/3)*4.4,5.6,13])]},
  {s:1,skin:'steel',f:'#c3c8cc',rings:[...ogive(14,90,21.6,21.6,16,.56),[256,21.6]],deco:(c,C)=>{sh(c,C,60,256);poly(c,'#1a1c20',-C/2,14,-C*.38,14,-C/4,62,-C/2,62);poly(c,'#1a1c20',C/2,14,C*.38,14,C/4,62,C/2,62)},over:(c,C)=>{rings(c,C,90,256,8.8,.2);tiles(c,-C/2,-C/4,40,256,3);tiles(c,C/4,C/2,40,256,3)}},
  {s:0,skin:'steel',f:'#8d9298',rings:[[256,21.7],[267,21.7]],over:(c,C)=>{for(let i=0;i<30;i++)R4(c,'#121316',-C/2+i*C/30+.8,258.5,C/30-1.6,6)}},
  {s:0,skin:'steel',f:'#bcc1c6',rings:[[267,21.6],[574,21.6]],deco:(c,C)=>{const q=c.createLinearGradient(0,440,0,574);q.addColorStop(0,'rgba(60,54,50,0)');q.addColorStop(1,'rgba(60,54,50,.55)');c.fillStyle=q;c.fillRect(-C/2,440,C,134)},over:(c,C)=>{rings(c,C,267,574,8.8,.18);strs(c,C,500,574,40,.2)}},
  ...pair({s:0,skin:'steel',f:'#a9aeb3',cx:-21,rings:[[400,.6],[412,3],[570,4],[574,3]]}),
  ...[0,1,2,3].map(i=>{const a=(i+.5)*Math.PI/2+(i%2?.25:-.25);return{s:0,raw:1,grid:[Math.sin(a)*28,282,Math.cos(a)*28,a,1.35]}}),
  ...pair({s:1,skin:'steel',f:'#b3b8bd',t:4,cz:-5,plate:[[-17,66],[-34,92],[-34,112],[-20,120]],deco:(c,q)=>{if(q)R4(c,'#1a1c20',-60,40,120,240)}}),...pair({s:1,skin:'steel',f:'#b3b8bd',t:5,cz:-5,plate:[[-20,194],[-42,218],[-42,254],[-20,256]],deco:(c,q)=>{if(q)R4(c,'#1a1c20',-60,40,120,240)}})]}},
shuttle:{name:'NASA Space Shuttle',short:'Shuttle',fact:'The Space Shuttles flew 135 times. They launched like a rocket and landed like a plane, with no engine power at all.',text:'The winged orbiter with one orange tank and two white boosters. Drops the boosters early. About 56 m tall.',m:56.1,burn:[[17,1200],[14.5,2050],[13,1500]],turn:9,ohw:84,
 e:[[[-68,588,-38,34],[68,588,-38,34],[0,577,58,20],[-14,579,41,20],[14,579,41,20]],[[0,577,58,20],[-14,579,41,20],[14,579,41,20]],[[0,577,58,20],[-14,579,41,20],[14,579,41,20]]],base:588,top:20,tops:[20,20,176],
 parts:()=>[{...tank(0,0,45,20,150,500),s:1,cz:-38,twin:0},{s:1,raw:1,boxes:[[-12,310,10,5,7,18],[12,310,10,5,7,18],[0,488,8,40,7,14]]},{s:0,raw:1,boxes:[[0,176,-38,108,8,8],[0,470,-38,108,7,7]]},{s:0,raw:1,bells:[[-68,566,-38,30,22],[68,566,-38,30,22]]},
  ...pair({s:0,f:'#efede8',cx:-68,cz:-38,rings:[[90,.4],[96,3],[132,19],[540,19],[544,22],[570,26],[572,20]],deco:(c,C)=>{R4(c,bk,-C/2,172,C,6)},over:(c,C)=>{rings(c,C,140,540,76,.4);rings(c,C,540,570,8,.3);R4(c,'rgba(40,44,52,.4)',C*.25,140,3,400)}}),
  ...orbiter(2,{w:28,d:29,z:44,top:176,bot:548,wing:[[-22,352],[-34,398],[-50,436],[-116,500],[-120,524],[-22,548]],deco:(c,C)=>{flag(c,-C*.27,352,16)},left:c=>{txt(c,'USA',-66,500,13,'#1c2026',0,'700 13px Arial,sans-serif');},right:c=>{flag(c,46,494,18);txt(c,'Rocketry',86,500,8,'#1c2026',0,'Arial,sans-serif')}})]}
};
const ids=Object.keys(R);

/* one built rocket per id, shared by every scene that shows it (each scene gets its own clone) */
const built={};
const rawMat=()=>new T.MeshStandardMaterial({color:0x6a6e74,metalness:.9,roughness:.42,side:T.DoubleSide});
let bellM,boxM,gridM;
/* q below 1 makes a quick, rough copy for a small picture; it is not kept */
const build=(id,q=1)=>{if(q===1&&built[id])return built[id];if(!tex)makeTex();bellM||=rawMat();boxM||=new T.MeshStandardMaterial({color:0x777a7e,metalness:.7,roughness:.5});
 if(!gridM){const c=mk(64,64),x=c.getContext('2d');x.strokeStyle='#8b8f94';x.lineWidth=7;for(let i=-64;i<128;i+=21){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.moveTo(i+64,0);x.lineTo(i,64);x.stroke()}x.strokeRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;gridM=new T.MeshStandardMaterial({map:t,alphaTest:.4,metalness:.7,roughness:.5,side:T.DoubleSide})}
 const r=R[id],g=new T.Group(),ns=r.burn.length,st=Array.from({length:ns},()=>new T.Group()),parts=[];st.forEach(s=>g.add(s));
 for(const p of r.parts()){let m;
  if(p.raw){if(p.bells)m=new T.Mesh(merge(p.bells.map(bellGeo)),bellM);else if(p.boxes)m=new T.Mesh(merge(p.boxes.map(b=>boxGeo(...b))),boxM);
   else if(p.lat){const [x,a,b,w]=p.lat,q=[];for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])q.push(boxGeo(x+i*w,(a+b)/2,j*w,.6,b-a,.6));for(let y=a;y<b;y+=4){q.push(boxGeo(x,y,w,w*2,.5,.5),boxGeo(x,y,-w,w*2,.5,.5),boxGeo(x+w,y,0,.5,.5,w*2),boxGeo(x-w,y,0,.5,.5,w*2))}m=new T.Mesh(merge(q),boxM)}
   else{const [x,y,z,a,k=1]=p.grid,q=new T.BoxGeometry(11*k,15*k,1.6);m=new T.Mesh(q,gridM);m.rotation.y=a;m.position.set(x,600-y,z)}
   m.castShadow=true;st[p.s].add(m);continue}
  let ge,W,H,k;if(p.rings){ge=loftGeo(p);const mr=Math.max(...p.rings.map(q=>(q[1]+(q[2]??q[1]))/2));p.C=TAU*mr;p.y0=p.rings[0][0];p.y1=p.rings.at(-1)[0];k=Math.min(clamp(820/p.C,2.4,6),2040/(p.y1-p.y0));W=p.C*k;H=(p.y1-p.y0)*k}
  else{const xs=p.plate.map(q=>q[0]),ys=p.plate.map(q=>q[1]);p.bb=[Math.min(...xs)-1,Math.max(...xs)+1,Math.min(...ys)-1,Math.max(...ys)+1];ge=plateGeo(p);k=4;W=(p.bb[1]-p.bb[0])*2*k;H=(p.bb[3]-p.bb[2])*k}
  k*=q;W*=q;H*=q;p.k=k;p.cn=mk(Math.max(16,W|0),Math.max(16,H|0));p.map=new T.CanvasTexture(p.cn);p.map.colorSpace=T.SRGBColorSpace;p.map.anisotropy=8;p.map.wrapS=T.RepeatWrapping;
  const sk=p.skin,b=(sk==='foam'?tex.foam:sk==='steel'?tex.steel:tex.smooth).clone();b.repeat.set(Math.max(1,Math.round(W/k/(sk==='foam'?26:90))),(p.rings?p.y1-p.y0:60)/(sk==='foam'?26:90));b.needsUpdate=true;
  p.mat=new T.MeshStandardMaterial({map:p.map,bumpMap:b,bumpScale:sk==='foam'?.8:sk==='steel'?.9:.35,roughness:.5,metalness:0,side:p.rings?T.FrontSide:T.FrontSide});
  m=new T.Mesh(ge,p.mat);m.castShadow=m.receiveShadow=true;p.i=parts.length;p.mesh=m;m.userData.part=p.i;parts.push(p);st[p.s].add(m)}
 parts.forEach((p,i)=>p.mir=p.twin?i+p.twin:p.plate||p.cx?-1:i);
 const M={id,r,g,st,parts,ops:[],redo:[],base:null,scale:r.m/(r.base-r.top)};if(q===1)built[id]=M;load(M);parts.forEach(p=>compose(M,p));return M};
/* give the memory of a rocket back */
const free=M=>{if(!M)return;for(const p of M.parts){p.map.dispose();p.mat.bumpMap?.dispose();p.mat.dispose();p.cn.width=p.cn.height=1;if(p.st)p.st.width=1}M.g.traverse(m=>m.geometry?.dispose());if(built[M.id]===M)delete built[M.id]};

/* paint */
const store={get(k,d){try{return JSON.parse(localStorage.getItem('rocketry.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('rocketry.'+k,JSON.stringify(v))}catch{}}};
const units=(p,c,half)=>{c.setTransform(p.k,0,0,p.k,0,0);if(p.rings){c.setTransform(p.cn.width/p.C,0,0,p.cn.height/(p.y1-p.y0),p.cn.width/2,-p.y0*p.cn.height/(p.y1-p.y0))}else{const [x0,x1,y0]=p.bb;half?c.setTransform(-p.k,0,0,p.k,p.cn.width/2+x1*p.k,-y0*p.k):c.setTransform(p.k,0,0,p.k,-x0*p.k,-y0*p.k)}};
const eachHalf=(p,c,fn)=>{if(p.rings){c.save();units(p,c);fn(p.C);c.restore();return}for(const q of [0,1]){c.save();c.beginPath();c.rect(q*p.cn.width/2,0,p.cn.width/2,p.cn.height);c.clip();units(p,c,q);fn(q);c.restore()}};
const compose=(M,p)=>{const c=p.cn.getContext('2d'),W=p.cn.width,H=p.cn.height;c.setTransform(1,0,0,1,0,0);c.fillStyle=M.base||p.f;c.fillRect(0,0,W,H);if(!M.base&&p.deco)eachHalf(p,c,q=>p.deco(c,q));if(p.st)c.drawImage(p.st,0,0);if(p.over)eachHalf(p,c,q=>p.over(c,q));
 c.globalAlpha=.8;for(let y=0;y<H;y+=512)for(let x=0;x<W;x+=512)c.drawImage(tex.grime,x,y);c.globalAlpha=1;p.map.needsUpdate=true;
 const s=p.skin,b=!!M.base;p.mat.metalness=s==='steel'?(b?.35:.92):0;p.mat.roughness=s==='steel'?(b?.34:.3):s==='foam'?(b?.55:.95):b?.4:.46};
const radiusAt=(p,v)=>{const y=p.y0+(1-v)*(p.y1-p.y0),R=p.rings;for(let j=0;j<R.length-1;j++)if(y<=R[j+1][0]){const t=(y-R[j][0])/(R[j+1][0]-R[j][0]||1),a=(R[j][1]+(R[j][2]??R[j][1]))/2,b=(R[j+1][1]+(R[j+1][2]??R[j+1][1]))/2,dy=R[j+1][0]-R[j][0];return[a+(b-a)*t,dy/Math.hypot(dy,b-a)]}return[R.at(-1)[1],1]};
const stamp=(p,u,v,o)=>{if(!p.st)p.st=mk(p.cn.width,p.cn.height);const c=p.st.getContext('2d'),W=p.st.width,H=p.st.height,x=u*W,y=(1-v)*H,w=o.w/2;c.globalCompositeOperation=o.e?'destination-out':'source-over';c.fillStyle=o.c||'#000';
 if(p.rings){const [r,cs]=radiusAt(p,v),rx=Math.min(W/2,w/(TAU*Math.max(r,.4))*W),ry=Math.max(1,w*cs*H/(p.y1-p.y0));for(const d of [0,-W,W])if(x+d+rx>0&&x+d-rx<W){c.beginPath();c.ellipse(x+d,y,rx,ry,0,0,TAU);c.fill()}}
 else{const h=u>=.5?W/2:0;c.save();c.beginPath();c.rect(h,0,W/2,H);c.clip();c.beginPath();c.arc(x,y,w*p.k,0,TAU);c.fill();c.restore()}c.globalCompositeOperation='source-over'};
const mirror=(p,u)=>p.rings?1-u:u<.5?.5-u:1.5-u;
/* paint op points from index `from`; returns the parts it touched */
const applyOp=(M,o,from=0,hit=new Set())=>{if('f' in o){M.base=o.f;M.parts.forEach(p=>{p.st=null;hit.add(p)});return hit}const q=o.s;for(let i=from;i<q.length;i+=3){const p=M.parts[q[i]];if(!p)continue;let u=q[i+1],v=q[i+2],n=1,pu=u,pv=v;if(i>=3&&q[i-3]===q[i]){pu=q[i-2];pv=q[i-1];if(p.rings){if(pu-u>.5)pu-=1;if(u-pu>.5)pu+=1}else if((pu<.5)!==(u<.5)){pu=u;pv=v}const L=p.rings?p.C:(p.bb[1]-p.bb[0])*2,Hh=p.rings?p.y1-p.y0:p.bb[3]-p.bb[2];n=clamp(Math.ceil(Math.hypot((u-pu)*L,(v-pv)*Hh)/Math.max(o.w*.16,.5)),1,200)}
  const m=o.m&&p.mir>=0?M.parts[p.mir]:null;for(let k=1;k<=n;k++){let a=pu+(u-pu)*k/n;const b=pv+(v-pv)*k/n;if(p.rings)a=((a%1)+1)%1;stamp(p,a,b,o);if(m)stamp(m,mirror(p,a),b,o)}hit.add(p);if(m)hit.add(m)}return hit};
const replay=M=>{M.base=null;M.parts.forEach(p=>p.st=null);let i=M.ops.length-1;while(i>0&&!('f' in M.ops[i]))i--;for(i=Math.max(0,i);i<M.ops.length;i++)applyOp(M,M.ops[i]);M.parts.forEach(p=>compose(M,p))};
const save=M=>store.set('paint3.'+M.id,M.ops);
/* designs drawn in the first, flat version of the game: project each stroke onto the front of the 3D rocket */
const convert=(M,old)=>{const rc=new T.Raycaster(),dir=new T.Vector3(0,0,-1),ms=M.parts.map(p=>p.mesh),hw=Math.max(...M.parts.flatMap(p=>p.rings?p.rings.map(r=>Math.abs(p.cx||0)+r[1]):[]))/({cultoyg:101,saturn:50,falcon:36,starship:44,shuttle:81})[M.id];M.g.updateMatrixWorld(true);
 return old.map(o=>{if('f' in o)return o;const s=[];for(let i=0;i<o.p.length;i+=2){rc.set(new T.Vector3(o.p[i]*hw,600-o.p[i+1],400),dir);const h=rc.intersectObjects(ms,false)[0];if(h)s.push(h.object.userData.part,+h.uv.x.toFixed(4),+h.uv.y.toFixed(4))}return{c:o.c,w:Math.max(2,+(o.w*hw).toFixed(1)),...(o.e?{e:1}:{}),...(o.m?{m:1}:{}),s}}).filter(o=>'f' in o||o.s.length)};
const load=M=>{let o=store.get('paint3.'+M.id,null);if(!Array.isArray(o)){const old=store.get('paint.'+M.id,null);o=[];if(Array.isArray(old)&&old.length)try{o=convert(M,old)}catch{}}M.ops=o;if(o.length){let i=o.length-1;while(i>0&&!('f' in o[i]))i--;for(i=Math.max(0,i);i<o.length;i++)applyOp(M,o[i])}};
/* a copy for another scene: shares geometry, textures and paint; origin at the engine exits, metres */
const instance=(id,from=0,only=false,q=1)=>{const M=build(id,q),o=new T.Group(),i=new T.Group();M.st.forEach((s,k)=>{if(only?k===from:k>=from)i.add(s.clone())});i.position.y=-(600-M.r.base)*M.scale;i.scale.setScalar(M.scale);o.add(i);o.userData={id,M};return o};
const refresh=()=>{for(const id in built)built[id].parts.forEach(p=>compose(built[id],p))};
/* the engine you have fitted changes the colour of every nozzle */
const setBell=c=>{bellM||=rawMat();bellM.color.set(c||0x6a6e74);if(c)bellM.color.lerp(new T.Color(0x6a6e74),.45)};
return{free,H:{R4,txt,rings,strs,ogive,pair,poly,V,flag,mk},setBell,loftGeo,plateGeo,bellGeo,R,ids,build,built,compose,applyOp,replay,save,instance,refresh,store,merge,mk,noiseTex,layers,sr,get tex(){if(!tex)makeTex();return tex}};
})();
