/* Fifteen more rockets, described in real metres: height above the pad, and distance from the middle.
   They are only built when you pick them, so that they don't fill the memory of a tablet. */
{
const {R,ids,H}=MODELS,{R4,txt,rings,strs,ogive,pair,poly,V,flag,mk}=H,TAU=Math.PI*2,W='#efeee9',K='#1b1d21',G='#9aa0a5',OR='#c07a36';
const add=(id,o)=>{const U=580/o.H,Y=y=>594-y*U;
 const run=()=>{const P=[],e=o.burn.map(()=>[]),f=o.burn.map(()=>[]);const put=(p,two)=>two?P.push(...pair(p)):P.push(p),line=(step,a)=>(c,C)=>rings(c,C,14,594,step*U,a);
  const k={U,Y,
   /* a round body: [height, radius] from the top down */
   cyl(s,col,pts,q={}){put({s,f:col,skin:q.skin,cx:(q.x||0)*U,cz:(q.z||0)*U,rings:pts.map(([y,r])=>[Y(y),Math.max(.05,r*U)]),deco:q.deco,over:q.over||line(q.step||4,q.a??.2),fair:q.fair},q.two)},
   /* a nose cone that runs into a round body */
   nose(s,col,r,top,sh,bot,q={}){put({s,f:col,skin:q.skin,cx:(q.x||0)*U,cz:(q.z||0)*U,rings:[...ogive(Y(top),Y(sh),r*U,r*U,12,q.blunt||.55),...(q.mid||[]).map(([y,w])=>[Y(y),w*U]),[Y(bot),(q.rb||r)*U]],deco:q.deco,over:q.over||line(q.step||4,q.a??.18)},q.two)},
   /* engines: [x, z, width] each, y: where the gas comes out. on: the stages during which they burn */
   bells(s,list,y,h,kind,on=[s]){P.push({s,raw:1,bells:list.map(([x,z,w])=>[x*U,Y(y+h),z*U,w*U,h*U])});for(const g of on)for(const [x,z,w] of list){e[g].push([x*U,Y(y),z*U,w*U*1.05]);f[g].push(kind)}},
   fins(s,col,n,pts,t=.25,a0=0){for(let i=0;i<n;i++)P.push({s,f:col,t:Math.max(2,t*U),rot:a0+i*TAU/n,plate:pts.map(([r,y])=>[r*U,Y(y)])})},
   lat(s,a,b,w){P.push({s,raw:1,lat:[0,Y(b),Y(a),w*U]})},box(s,...b){P.push({s,raw:1,boxes:b.map(([x,y,z,w,h,d])=>[x*U,Y(y),z*U,w*U,h*U,d*U])})},grid(s,x,y,z,a,m=1){P.push({s,raw:1,grid:[x*U,Y(y),z*U,a,m]})},
   ring:(n,r,w,a0=0)=>Array.from({length:n},(_,i)=>[Math.sin(a0+i*TAU/n)*r,Math.cos(a0+i*TAU/n)*r,w]),
   /* writing on the front and on the back, read from the bottom up */
   word:(c,C,s,y,px,col='#22303c')=>{for(const x of [0,-C/2,C/2])txt(c,s,x,Y(y),px*U,col,V)},
   band:(c,C,col,a,b)=>R4(c,col,-C/2,Y(b),C,(b-a)*U),
   soot:(c,C,a,b,m=.7)=>{const q=c.createLinearGradient(0,Y(b),0,Y(a));q.addColorStop(0,'rgba(40,36,34,0)');q.addColorStop(1,`rgba(40,36,34,${m})`);c.fillStyle=q;c.fillRect(-C/2,Y(b),C,(b-a)*U)}};
  o.draw(k);return{P,e,f}};
 const q=run();R[id]={name:o.name,short:o.short,text:`${o.text} About ${Math.round(o.H)} m tall.`,fact:o.fact,m:o.H,burn:o.burn,turn:o.turn,base:594,top:14,e:q.e,fl:q.f,parts:()=>run().P};ids.push(id)};
const disc=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()},star=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.4:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()};

add('heavy',{name:'Falcon Heavy',H:70,turn:10,burn:[[16.5,1500],[15.5,1650],[13.5,1500]],text:'Three Falcon 9 first stages side by side, with 27 engines burning at once.',fact:'On its first flight in 2018, Falcon Heavy sent a red sports car into space. It is still going round the Sun.',draw(k){
 const oct=x=>[[x,0,.95],...k.ring(8,1.25,.95).map(([a,b,w])=>[a+x,b,w])],legs=(s,x)=>{for(let i=0;i<4;i++){const a=(i+.5)*TAU/4;k.cyl(s,'#24272d',[[13,.07],[12,.36],[3.4,.7],[1.6,.5]],{x:x+Math.sin(a)*1.7,z:Math.cos(a)*1.7})}};
 k.nose(2,W,2.6,70,64.8,58,{mid:[[58.8,2.6]],rb:1.85});k.cyl(2,W,[[58,1.85],[49.5,1.85]],{deco:(c,C)=>flag(c,-k.U*1.3,k.Y(56),k.U*2.6)});k.bells(2,[[0,0,2.8]],41.8,5,'k');
 k.cyl(1,'#22252b',[[49.5,1.86],[42.6,1.86]],{a:.4});k.cyl(1,W,[[42.6,1.83],[1.8,1.83]],{deco:(c,C)=>{k.word(c,C,'FALCON HEAVY',28,1.9);k.soot(c,C,1.8,18)}});k.bells(1,oct(0),0,1.7,'k',[0,1]);legs(1,0);for(let i=0;i<4;i++){const a=(i+.5)*TAU/4;k.grid(1,Math.sin(a)*2.4,46,Math.cos(a)*2.4,a)}
 k.nose(0,W,1.83,48,42.6,1.8,{two:1,x:-3.95,deco:(c,C)=>k.soot(c,C,1.8,20)});for(const x of [-3.95,3.95]){k.bells(0,oct(x),0,1.7,'k');legs(0,x);for(let i=0;i<4;i++){const a=(i+.5)*TAU/4;k.grid(0,x+Math.sin(a)*2.4,41,Math.cos(a)*2.4,a)}}k.box(0,[0,40,0,5,.5,.5],[0,4,0,5,.5,.5])}});

add('sls',{name:'SLS',H:98,turn:7,burn:[[17,1350],[14,1950],[13.5,1550]],text:'NASA’s Moon rocket. An orange core with a giant white booster on each side.',fact:'SLS sent the Orion capsule around the Moon and back in 2022. No people were on board that time.',draw(k){
 k.cyl(2,W,[[98,.1],[96.5,.45],[90.5,.45],[89.8,.75],[88,.75]]);k.lat(2,85,88.5,.7);k.nose(2,W,2.5,86,79.5,77,{blunt:.7});k.cyl(2,'#e4e5e3',[[77,2.5],[74,2.6],[72,2.6]],{deco:(c,C)=>flag(c,-k.U*1.5,k.Y(76.4),k.U*3)});k.cyl(2,OR,[[72,2.55],[65.5,2.55]],{skin:'foam'});k.bells(2,[[0,0,2.1]],61,3.4,'h');
 k.cyl(1,W,[[66,2.6],[58,4.2],[57,4.2]],{deco:(c,C)=>{for(let i=0;i<4;i+=1)R4(c,K,-C/2+i*C/4,k.Y(64),C/8,k.U*3)}});k.cyl(1,OR,[[57,4.2],[7,4.2]],{skin:'foam',deco:(c,C)=>{k.band(c,C,'#a9622b',40,42);k.word(c,C,'SLS',28,5.4,'#4a2c12')},over:(c,C)=>{rings(c,C,k.Y(57),k.Y(7),k.U*7,.25);strs(c,C,k.Y(46),k.Y(38),50,.3)}});k.cyl(1,'#e6e4de',[[7,4.25],[3.6,4.1]]);k.bells(1,[[-1.9,-1.9,2.4],[1.9,-1.9,2.4],[-1.9,1.9,2.4],[1.9,1.9,2.4]],.2,3.8,'h',[0,1]);
 k.nose(0,W,1.86,56,50.5,3,{two:1,x:-6.15,blunt:.75,mid:[[4,1.86]],rb:2.5,deco:(c,C)=>{for(let i=0;i<2;i++)k.band(c,C,i?'#c9501c':'#7d8388',45+i*2.4,46.2+i*2.4);k.word(c,C,'USA',30,2.6,'#22303c');k.band(c,C,K,9,10)},over:(c,C)=>{for(const y of [14,24,34,44])k.band(c,C,'rgba(30,34,40,.45)',y,y+.35)}});k.bells(0,[[-6.15,0,3.6],[6.15,0,3.6]],0,3.4,'s');k.box(0,[0,49,0,8.6,.7,.7],[0,8,0,8.6,.7,.7])}});

add('glenn',{name:'New Glenn',H:98,turn:8,burn:[[14.5,2350],[14.5,2400]],text:'Tall and white with seven big methane engines. Its first stage lands on a ship.',fact:'New Glenn is named after John Glenn. In 1962 he was the first American to go round Earth.',draw(k){
 k.nose(1,W,3.5,98,86,58,{deco:(c,C)=>{poly(c,'#2a6fb0',-C*.12,k.Y(66),0,k.Y(86),C*.12,k.Y(66),0,k.Y(70));flag(c,C*.18,k.Y(70),k.U*3.4)}});k.bells(1,[[-1.5,0,2.3],[1.5,0,2.3]],50.5,4.4,'h');
 k.cyl(0,'#2b3036',[[58,3.5],[51,3.5]],{a:.35});k.cyl(0,W,[[51,3.5],[7,3.5],[3,3.9],[2.4,3.7]],{deco:(c,C)=>{k.word(c,C,'NEW GLENN',29,3.7,'#1d4f86');k.soot(c,C,2.4,14,.5)}});k.bells(0,[[0,0,2],...k.ring(6,2.3,2)],0,3.2,'m');k.fins(0,'#d9dcdc',4,[[3.4,57],[5.8,55.5],[5.8,53],[3.4,52]],.4,TAU/8);k.fins(0,'#d9dcdc',2,[[3.4,20],[5.6,9],[5.6,5],[3.4,4]],.5);for(let i=0;i<6;i++){const a=(i+.5)*TAU/6;k.cyl(0,'#dfe1df',[[12,.1],[10.5,.6],[3,.7],[2.4,.4]],{x:Math.sin(a)*3.4,z:Math.cos(a)*3.4})}}});

const strap=(k,s,n,r,at,top,sh,col,kind,w,h,a0,deco)=>{for(const [x,z] of k.ring(n,at,0,a0))k.nose(s,col,r,top,sh,1.6,{x,z,blunt:.75,deco});k.bells(s,k.ring(n,at,w,a0),0,h,kind)};
add('vulcan',{name:'Vulcan',H:62,turn:9.5,burn:[[17,1300],[14.5,1700],[13.5,1650]],text:'A new American rocket with four small boosters around a methane first stage.',fact:'Vulcan first flew in January 2024. Its two big engines burn methane, like the ones on New Glenn.',draw(k){
 k.nose(2,W,2.7,62,53,46,{deco:(c,C)=>flag(c,-k.U*1.7,k.Y(50.5),k.U*3.4)});k.cyl(2,'#dfe2e3',[[46,2.7],[39,2.7]],{skin:'steel'});k.bells(2,[[-1.1,0,1.7],[1.1,0,1.7]],34.6,3,'h');
 k.cyl(1,'#e7e8e6',[[39,2.7],[34,2.7]],{a:.35});k.cyl(1,'#b9402b',[[34,2.7],[2.6,2.7]],{deco:(c,C)=>{poly(c,W,-C/2,k.Y(34),C/2,k.Y(34),C/2,k.Y(24),C*.25,k.Y(17),0,k.Y(24),-C*.25,k.Y(17),-C/2,k.Y(24));k.word(c,C,'VULCAN',12,2.9,W);k.band(c,C,'#33373c',2.6,4)}});k.bells(1,[[-1.35,0,2.1],[1.35,0,2.1]],.2,2.8,'m',[0,1]);
 strap(k,0,4,.8,3.55,22,19,W,'s',1.2,1.5,TAU/8)}});

add('atlas',{name:'Atlas V',H:58,turn:11,burn:[[17,1150],[15,1850],[13.5,1600]],text:'A slim copper-coloured rocket that has sent many explorers to other planets.',fact:'Atlas V sent both the Curiosity and the Perseverance rovers to Mars.',draw(k){
 k.nose(2,W,2.7,58,49,38,{mid:[[39.5,2.7]],rb:1.95,deco:(c,C)=>flag(c,-k.U*1.6,k.Y(47),k.U*3.2)});k.bells(2,[[0,0,1.6]],32.2,2.8,'h');k.cyl(1,'#dedcd6',[[38,1.95],[32,1.95]],{a:.4});k.cyl(1,'#a8693c',[[32,1.9],[2.6,1.9]],{deco:(c,C)=>{k.word(c,C,'ATLAS V',18,2.3,W);k.band(c,C,'#dcd9d2',2.6,5)}});k.bells(1,[[-.9,0,1.5],[.9,0,1.5]],0,2.8,'k',[0,1]);
 for(const x of [-2.75,2.75])k.nose(0,W,.8,20,17,1.5,{x,blunt:.75});k.bells(0,[[-2.75,0,1.2],[2.75,0,1.2]],0,1.5,'s')}});

add('delta',{name:'Delta IV Heavy',short:'Delta IV Heavy',H:72,turn:8.5,burn:[[15,1500],[14.5,1700],[13.5,1500]],text:'Three orange cores that all burn hydrogen.',fact:'Hydrogen drifting around Delta IV Heavy caught fire at every lift-off, so the rocket looked as if it was burning. It was made to survive that.',draw(k){
 k.nose(2,W,2.57,72,63,51,{deco:(c,C)=>flag(c,-k.U*1.6,k.Y(60),k.U*3.2)});k.bells(2,[[0,0,2.2]],43,3.6,'h');k.cyl(1,W,[[51,2.57],[42,2.57]],{a:.35});
 const core=(s,x,two,nose)=>{k.cyl(s,OR,[[42,2.57],[6,2.57]],{x,two,skin:'foam',deco:(c,C)=>{k.band(c,C,W,24,27.5);k.word(c,C,'DELTA IV',15,2.6,'#3a2410')}});k.cyl(s,W,[[6,2.57],[3.2,2.3]],{x,two})};core(1,0);core(0,-5.4,1);k.nose(0,W,2.57,51,43,42,{x:-5.4,two:1,blunt:.85});k.bells(1,[[0,0,2.6]],0,3.6,'h',[0,1]);k.bells(0,[[-5.4,0,2.6],[5.4,0,2.6]],0,3.6,'h');k.box(0,[0,39,0,6,.6,.6],[0,8,0,6,.6,.6])}});

add('ariane5',{name:'Ariane 5',H:52,turn:9,burn:[[17,1450],[14,1850],[13,1450]],text:'Europe’s big rocket for 27 years, with two tall solid boosters.',fact:'Ariane 5 launched the James Webb telescope on Christmas Day in 2021. It aimed so well that Webb saved fuel for many extra years.',draw(k){
 k.nose(2,W,2.7,52,42,34,{deco:(c,C)=>{k.word(c,C,'ARIANE 5',38.5,1.9,'#1f4c8f')}});k.cyl(2,'#e2e3e1',[[34,2.7],[31,2.7]]);k.bells(2,[[0,0,1.6]],27.4,2.8,'h');k.cyl(1,W,[[31,2.7],[27,2.7]],{a:.35});k.cyl(1,'#ece5d2',[[27,2.7],[3.6,2.7],[2.8,2.2]],{deco:(c,C)=>{k.word(c,C,'EUROPE',15,2.4,'#1f4c8f')}});k.bells(1,[[0,0,2.2]],.3,3.2,'h',[0,1]);
 k.nose(0,W,1.53,31,26,2.6,{two:1,x:-4.3,blunt:.8,mid:[[3.6,1.53]],rb:1.75,deco:(c,C)=>{k.band(c,C,'#23272c',22,22.8);k.band(c,C,'#23272c',11,11.8)}});k.bells(0,[[-4.3,0,2.8],[4.3,0,2.8]],0,2.8,'s');k.box(0,[0,25,0,6,.5,.5],[0,5,0,6,.5,.5])}});

add('ariane6',{name:'Ariane 6',H:62,turn:9.5,burn:[[17.5,1400],[14,1700],[13.5,1650]],text:'Europe’s newest big rocket, with four boosters around a slim body.',fact:'Ariane 6 first flew in July 2024. Its top engine can stop and start again to drop satellites off in different orbits.',draw(k){
 k.nose(2,W,2.7,62,50,40,{deco:(c,C)=>{k.word(c,C,'ARIANE 6',46,2,'#2a2f6b');poly(c,'#4a57c8',-C/2,k.Y(41),C/2,k.Y(41),C/2,k.Y(42.5),-C/2,k.Y(44))}});k.cyl(2,'#e6e7e5',[[40,2.7],[34,2.7]]);k.bells(2,[[0,0,1.8]],29.6,3,'h');k.cyl(1,'#2d3138',[[34,2.7],[30,2.7]],{a:.4});k.cyl(1,W,[[30,2.7],[3.6,2.7],[2.8,2.2]],{deco:(c,C)=>poly(c,'#4a57c8',-C/2,k.Y(6),C/2,k.Y(12),C/2,k.Y(10),-C/2,k.Y(4))});k.bells(1,[[0,0,2.2]],.2,3.3,'h',[0,1]);strap(k,0,4,1.7,4.65,22.5,18,W,'s',2.4,2.2,TAU/8,(c,C)=>k.band(c,C,'#2a2f6b',3,4))}});

add('soyuz',{name:'Soyuz',H:50,turn:12,burn:[[16,1500],[14.5,1650],[13,1450]],text:'Four carrot-shaped boosters around a core. Twenty engine nozzles light at once.',fact:'Rockets of the Soyuz family have flown more often than any others in the world. When the boosters drop off, they make a cross in the sky.',draw(k){
 const gr='#7f8a80',four=(x,z,w=.72)=>[[x-.55,z-.55,w],[x+.55,z-.55,w],[x-.55,z+.55,w],[x+.55,z+.55,w]];k.cyl(2,W,[[50,.1],[49.4,.3],[45.8,.3],[45.4,.6],[43.6,.6]]);k.nose(2,W,1.5,44,39,33,{mid:[[34.2,1.5]],rb:1.33,deco:(c,C)=>{k.band(c,C,'#d46a1f',34.6,35.4)}});k.cyl(2,gr,[[33,1.33],[27.4,1.33]],{deco:(c,C)=>k.band(c,C,'#d46a1f',27.4,29)});k.bells(2,four(0,0,.8),25.2,1.6,'k');k.lat(1,25.2,27.5,1.1);
 k.cyl(1,gr,[[25.2,1.3],[22,1.48],[18,1.03],[1.6,1.03]],{deco:(c,C)=>k.band(c,C,W,20,22)});k.bells(1,four(0,0),0,1.4,'k',[0,1]);
 for(const [x,z] of k.ring(4,1,0)){k.cyl(0,gr,[[20.5,.05,],[19.6,.25],[9,.98],[3,1.34],[1.5,1.34]].map(([y,r])=>[y,r]),{x:x*1.95,z:z*1.95,deco:(c,C)=>{k.band(c,C,'#d46a1f',1.5,3);k.band(c,C,W,8.6,9.2)}});k.bells(0,four(x*2.1,z*2.1),0,1.4,'k')}}});

add('proton',{name:'Proton',H:58,turn:9,burn:[[16,1700],[14.5,1650],[13,1400]],text:'A strong Russian rocket with six fuel tanks round its first stage.',fact:'In 1998 a Proton launched Zarya, the very first piece of the International Space Station.',draw(k){
 k.nose(2,W,2.15,58,49,42,{deco:(c,C)=>{R4(c,W,-C*.12,k.Y(48),C*.24,k.U*.8);R4(c,'#2b55a8',-C*.12,k.Y(47.2),C*.24,k.U*.8);R4(c,'#c8322b',-C*.12,k.Y(46.4),C*.24,k.U*.8)}});k.cyl(2,W,[[42,2.05],[38,2.05]]);k.bells(2,[[0,0,1.5]],35.4,2.2,'p');k.cyl(1,'#d9dad6',[[38,2.05],[24,2.05]],{deco:(c,C)=>k.word(c,C,'PROTON',31,2)});k.bells(1,[[-.8,-.8,1.1],[.8,-.8,1.1],[-.8,.8,1.1],[.8,.8,1.1]],21.4,2,'p');k.lat(0,21.2,24,1.7);
 k.cyl(0,W,[[21.2,2.05],[2,2.05]]);for(const [x,z] of k.ring(6,2.9,0)){k.cyl(0,'#e4e5e1',[[20,.3],[19,.8],[4.2,.8],[2.4,1.05],[1.4,1.05]],{x,z,deco:(c,C)=>k.band(c,C,'#6d757a',1.4,4)})}k.bells(0,k.ring(6,2.9,1.4),0,1.5,'p')}});

add('cz5',{name:'Long March 5',H:57,turn:8.5,burn:[[16.5,1500],[14,1700],[13.5,1550]],text:'China’s strongest rocket so far, with four fat boosters.',fact:'In 2024 a Long March 5 sent a robot to the far side of the Moon. It brought back the first rocks ever collected there.',draw(k){
 const red='#c62a20';k.nose(2,W,2.6,57,47,37,{deco:(c,C)=>{R4(c,red,-k.U*1.8,k.Y(46),k.U*3.6,k.U*2.4);star(c,-k.U*1.1,k.Y(45),k.U*.6,'#ffd63a')}});k.cyl(2,W,[[37,2.5],[33,2.5]]);k.bells(2,[[-.95,0,1.4],[.95,0,1.4]],28.4,2.8,'h');k.cyl(1,W,[[33,2.5],[2.8,2.5]],{deco:(c,C)=>{k.word(c,C,'LONG MARCH 5',18,1.9,'#1f4c8f');k.band(c,C,'#1f4c8f',30,31)}});k.bells(1,[[-1.05,0,1.6],[1.05,0,1.6]],.2,2.9,'h',[0,1]);
 for(const [x,z] of k.ring(4,4.3,0,TAU/8)){k.nose(0,W,1.67,27.5,22,2.4,{x,z,blunt:.7,deco:(c,C)=>{k.band(c,C,'#1f4c8f',20,20.7)}});k.bells(0,[[x-.7,z,1.2],[x+.7,z,1.2]],0,2.2,'k')}}});

add('h3',{name:'H3',H:63,turn:10,burn:[[17,1250],[14,1800],[13.5,1600]],text:'Japan’s newest rocket, with a tall orange body and two small boosters.',fact:'The first H3 failed in 2023. Its makers found the fault, and the next one reached orbit less than a year later.',draw(k){
 k.nose(2,W,2.6,63,54,47,{deco:(c,C)=>{R4(c,'#fff',-k.U*2,k.Y(53),k.U*4,k.U*2.7);disc(c,0,k.Y(51.65),k.U*.85,'#c8102e')}});k.cyl(2,OR,[[47,2.6],[42,2.6]],{skin:'foam'});k.bells(2,[[0,0,1.8]],38,3,'h');k.cyl(1,W,[[42,2.6],[37,2.6]],{a:.35});k.cyl(1,OR,[[37,2.6],[6,2.6]],{skin:'foam',deco:(c,C)=>{k.word(c,C,'H3',25,4,'#2e1c0d')}});k.cyl(1,W,[[6,2.6],[2.8,2.6]]);k.bells(1,[[-1.1,0,1.8],[1.1,0,1.8]],.1,3,'h',[0,1]);
 k.nose(0,W,1.26,17,14,1.8,{two:1,x:-4,blunt:.75,deco:(c,C)=>k.word(c,C,'JAPAN',9,1.5)});k.bells(0,[[-4,0,2],[4,0,2]],0,1.9,'s')}});

add('lvm3',{name:'LVM3',H:44,turn:9.5,burn:[[17,1500],[14,1650],[13,1500]],text:'India’s heavy rocket. Two huge solid boosters lift it off the pad.',fact:'In 2023 an LVM3 sent Chandrayaan-3 to the Moon. It was the first craft to land close to the Moon’s south pole.',draw(k){
 k.nose(2,W,2.5,44,36.5,31,{deco:(c,C)=>{const a=k.U*1.7;R4(c,'#f39a35',-a,k.Y(36),a*2,k.U*.75);R4(c,'#fff',-a,k.Y(35.25),a*2,k.U*.75);R4(c,'#2a8a3c',-a,k.Y(34.5),a*2,k.U*.75);disc(c,0,k.Y(34.87),k.U*.3,'#20408f')}});k.cyl(2,'#d8dbda',[[31,2.5],[29.6,2],[24,2]]);k.bells(2,[[0,0,1.5]],20.4,2.6,'h');k.cyl(1,'#e5e5e0',[[24,2],[2.6,2]],{deco:(c,C)=>{k.word(c,C,'INDIA',14,2.2,'#20408f');k.band(c,C,'#23272c',20,21)}});k.bells(1,[[-.9,0,1.4],[.9,0,1.4]],.2,2.4,'p',[0,1]);
 k.nose(0,W,1.6,26,21,2.6,{two:1,x:-3.7,blunt:.7,deco:(c,C)=>{for(const y of [7,12,17])k.band(c,C,'#6a7075',y,y+.4)}});k.bells(0,[[-3.7,0,2.7],[3.7,0,2.7]],0,2.6,'s')}});

add('electron',{name:'Electron',H:18,turn:13,burn:[[15.5,2450],[14,2200]],text:'Small, black and very nimble. The littlest rocket here.',fact:'Electron’s body is made of carbon fibre, like a racing bike. Its fuel pumps run on batteries.',draw(k){
 k.nose(1,'#17181b',.6,18,15.8,12.6,{step:1.4,deco:(c,C)=>{k.word(c,C,'ELECTRON',14.4,.55,W)}});k.cyl(1,'#1b1c1f',[[12.6,.6],[11.6,.6]],{step:1});k.bells(1,[[0,0,.8]],10.2,1.1,'k');k.cyl(0,'#26282c',[[11.6,.6],[10.3,.6]],{step:.6,a:.4});k.cyl(0,'#17181b',[[10.3,.6],[.75,.6]],{step:1.6,deco:(c,C)=>{k.word(c,C,'ROCKETRY',5.6,.72,W);k.band(c,C,'#c9302c',10,10.15);k.band(c,C,'#85898c',.75,1.3)}});k.bells(0,[[0,0,.3],...k.ring(8,.41,.3)],0,.7,'k')}});

add('n1',{name:'N1',H:105,turn:6,burn:[[15,1700],[14.5,1650],[13.5,1500]],text:'The Soviet Moon rocket: a giant cone with 30 engines.',fact:'The N1 flew four times between 1969 and 1972, and it never reached orbit. Can you do better?',draw(k){
 const g='#8c968c',w='#e9e8e2',side=(a,b)=>(c,C)=>{for(let i=0;i<4;i+=2)R4(c,g,-C/2+i*C/4,k.Y(b),C/4,(b-a)*k.U)};k.cyl(2,w,[[105,.1],[104,.45],[98,.45],[97,1],[93.5,1]]);k.nose(2,w,3,94,84,68,{mid:[[70,3]],rb:3.8,deco:side(70,80)});k.cyl(2,w,[[68,3.8],[59,4.6]],{deco:side(59,64)});k.bells(2,k.ring(4,2,1.7),56.4,2.4,'k');k.lat(1,56,59,3.6);
 k.cyl(1,w,[[56,4.7],[38,6.2]],{deco:(c,C)=>{side(38,47)(c,C);k.word(c,C,'N1',48,5,'#b3261e')}});k.bells(1,k.ring(8,4.3,1.7),34.8,2.8,'k');k.lat(0,33.6,38,5);k.cyl(0,w,[[33.6,6.4],[4.4,8.4],[2.6,8.5]],{deco:(c,C)=>{side(16,33.6)(c,C);k.band(c,C,'#6e776f',2.6,6)},over:(c,C)=>{rings(c,C,k.Y(33),k.Y(4),k.U*5,.25);strs(c,C,k.Y(33),k.Y(4),48,.12)}});k.bells(0,[...k.ring(24,7,1.4),...k.ring(6,2.6,1.4)],0,2.8,'k');k.fins(0,'#d5d6cf',4,[[8.3,9],[11.6,4.6],[11.6,3],[8.3,3]],.5,TAU/8)}});
}
