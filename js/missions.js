/* Orbit missions: five small puzzles about how orbits work. Each one asks for a guess, lets you try it, then explains it. */
const MISSIONS=[
{id:'raise',name:'Raise one side',pay:200,pe:86e3,ap:86e3,from:90,nu:0,ghost:1,
 set:'You are in a round orbit, 86 km up. The engine is off.',ask:'If you push forward right here, which part of your orbit goes up the most?',
 opts:['The part where you are','The far side of Earth','All of it, the same amount'],right:1,goal:'Lift the highest point to 300 km',
 why:'A push forward makes you faster, so you fly further out before gravity pulls you back. But you always come back to the place where you pushed. So the far side goes up, and this side stays.',
 tip:'Point forward, turn up the power, and watch the highest point grow.'},
{id:'lap',name:'Fast or slow?',pay:200,pe:86e3,ap:300e3,from:90,nu:3,
 set:'You are at the lowest point of a stretched orbit. The engine is off.',ask:'You coast up to the highest point. What happens to your speed on the way?',
 opts:['You slow down','You speed up','It stays the same'],right:0,goal:'Fly one whole lap with the engine off',
 why:'Climbing away from Earth slows you down, like a ball thrown into the air. Falling back towards Earth speeds you up again.',
 tip:'Leave the engine off, and speed up time to fly the whole lap.'},
{id:'round',name:'Make it round again',pay:300,pe:86e3,ap:300e3,from:-90,nu:138,ghost:1,
 set:'Your orbit is high on one side and low on the other.',ask:'You want the low side to be high too. Where should you push forward?',
 opts:['At the highest point','At the lowest point','Anywhere, it makes no difference'],right:0,goal:'Lift the lowest point until the orbit is round',
 why:'A push lifts the opposite side of the orbit. So to lift the low side, you push on the high side. Real rockets need two pushes like these to move to a higher orbit.',
 tip:'Wait until you are at the highest point, then point forward and push.'},
{id:'home',name:'Come home',pay:300,pe:86e3,ap:86e3,from:90,nu:0,ghost:1,end:1,
 set:'Time to come back down. You are in a round orbit, 86 km up.',ask:'What is the best way to get down?',
 opts:['Point at the ground and push','Turn backward and push','Turn the engine off and wait'],right:1,goal:'Slow down and fall back into the air',
 why:'A push backward slows you down. Now you are too slow to keep missing the ground, so the far side of your orbit dips into the air. Real spaceships come home this way, with a heat shield and parachutes.',
 tip:'Point backward and push until the lowest point is under 40 km. Then turn the engine off and wait.'},
{id:'free',name:'No green line',pay:600,
 set:'This time you fly from the launch pad to orbit with no green line.',ask:'What keeps a rocket in orbit, so it does not fall down?',
 opts:['Being very high up','Going sideways very fast','Keeping the engine on'],right:1,goal:'Get the highest and lowest points above 72 km',
 why:'Fly straight up and you fall straight back down. Go sideways fast enough and you keep falling around Earth instead of into it. Then the engine can stay off.',
 tip:'Go up first, then tip over bit by bit. When the highest point is above 87 km, turn the engine off. Push sideways when you get near the top.'}];
const MIS=(()=>{
const $=i=>document.getElementById(i),D=Math.PI/180,TAU=Math.PI*2,wrap=a=>a-TAU*Math.round(a/TAU),clamp=v=>Math.max(0,Math.min(1,v)),S=PRO.S,open=n=>!n||!!S.mis[MISSIONS[n-1].id];
let X=null;
/* where a rocket is, nu degrees past the lowest point of an orbit whose lowest point is at the angle `from` */
const state=(pe,ap,from,nu)=>{const a=PH.RE+pe,b=PH.RE+ap,e=(b-a)/(b+a),p=2*a*b/(a+b),n=nu*D,g=(from+nu)*D,r=p/(1+e*Math.cos(n)),k=Math.sqrt(PH.MU/p),vr=k*e*Math.sin(n),vt=k*(1+e*Math.cos(n)),s=Math.sin(g),c=Math.cos(g);return{x:s*r,y:c*r,z:0,vx:s*vr+c*vt,vy:c*vr-s*vt,vz:0,f:0}};
const start=n=>{const q=MISSIONS[n];X.startFlight();X.setAgain(()=>start(n));const F=X.F,m=F.mis={...q,n,guess:-1};MENU.factClear();
 if(q.pe){X.lastStage();F.s=state(q.pe,q.ap,q.from,q.nu);F.ph='fly';F.orbit=true;F.t=300;F.th=F.cth=60*D;F.seen.sp=1;F.arm=1;F.i=PH.info(F.s);F.h=F.i.h;F.top=F.h;m.v0=m.v1=F.i.v;X.setThr(0);if(q.ghost)m.ghost=PH.conic(F.s,200)}else{F.can=false;F.i=PH.info(F.s);F.h=0}
 X.setMap(!!q.pe);X.say('');$('goal').hidden=true;ask()};
const show=v=>{$('quiz').hidden=!v;$('hud').classList.toggle('asking',v);X.pause(v);if(X.F)X.F.asking=v;X.hud()};
const btns=a=>{$('qB').innerHTML='';a.forEach(([t,f,go])=>{const b=document.createElement('button');b.textContent=t;if(go)b.className='go';b.onclick=()=>{document.activeElement?.blur?.();f()};$('qB').append(b)})};
const ask=()=>{const m=X.F.mis;$('qH').textContent=m.name;$('qH').className='';$('qS').textContent=m.set;$('qQ').textContent=m.ask;$('qP').innerHTML='';$('qB').className='opts';btns(m.opts.map((t,i)=>[t,()=>guess(i)]));show(true)};
const guess=i=>{const F=X.F,m=F.mis;m.guess=i;show(false);$('goal').hidden=false;$('gT').textContent=m.goal;X.beep(520,.12,'triangle',780);X.say('',F.ph==='ready'?X.touch?'Let’s find out! Press Launch':'Let’s find out! Press Space to launch':'Let’s find out!',F.ph==='ready'?0:2.500)};
/* what to do next, and which button to light up */
/* the highest point, also when flying straight up */
const top=i=>i.E<0?i.a*(1+i.e)-PH.RE:Infinity;
const toTop=F=>{const v=Math.PI-PH.orbit(F.s).nu0;return(v%TAU+TAU)%TAU};
const push=(F,back,then)=>{const i=F.i,g=back?-1:1,off=Math.abs(wrap(Math.atan2(g*i.vr,g*i.ve)-F.th));if(off>12*D)return F.sas===(back?'back':'fwd')?['Turning…']:[back?'Press the glowing button to point backward':'Press the glowing button to point forward',back?'back':'fwd'];return F.thr<.05?['Now turn up the power','thr']:[then]};
const timeToTop=F=>{const i=F.i;return i.vr/Math.max(.5,PH.MU/(i.r*i.r)-i.vt*i.vt/i.r)},burn=F=>PH.burnTime(Math.max(0,Math.sqrt(PH.MU/F.i.r)-F.i.vt),F.st,F.k,F.s.f);
const hint=F=>{const m=F.mis,i=F.i;if(F.ph!=='fly'||m.won)return[''];
 if(m.id==='raise')return push(F,false,'Watch the far side go up!');
 if(m.id==='lap')return F.thr>.05?['Turn the engine off','thr']:F.warp<100?['Speed up time','wU']:[m.top?'Falling back down. Watch your speed':'Coasting up. Watch your speed'];
 if(m.id==='round'){const t=toTop(F);return t<14*D||t>300*D||m.near&&F.thr>.05?push(F,false,'Watch the low side go up!'):F.thr>.05?['Turn the engine off and wait','thr']:[F.warp<100?'Speed up time and wait for the highest point':'Wait for the highest point…',F.warp<100?'wU':'']}
 if(m.id==='home')return m.low?F.thr>.05?['Turn the engine off','thr']:[F.warp<100?'Now speed up time and fall':'Falling back to Earth…',F.warp<100?'wU':'']:push(F,true,'Watch the far side come down!');
 /* no green line: say what matters now, not exactly where to point */
 const h=F.h,el=F.th/D,want=90-48*Math.sqrt(clamp((h-250)/24e3)),on=F.thr>.05,hi=top(i);if(h<600)return['Go straight up'];if(i.pe>PH.ATM+1500)return['Coast up into space'];
 if(hi<(on||h<2e4?87e3:78e3)&&i.vr>-20){if(!on)return['Turn up the power','thr'];m.tp=el>want+(m.tp?-4:7);return m.tp?['Tip the nose forward, bit by bit']:el<want-14&&h<4e4?['Too flat too soon. Nose up']:['Good! Keep going until the highest point is 87 km']}
 /* nearly there, but stretched: one more push from the highest point does it, just like in mission 3 */
 if(m.str||=hi>125e3&&i.vt>2100){const t=toTop(F);return t<14*D||t>(on?320:340)*D?push(F,false,'Go, go! This lifts the lowest point'):on?['Fast enough! Turn the engine off','thr']:['Now wait for the highest point, then push once more',F.warp<100?'wU':'']}
 /* a push only lifts the other side when you are at the top. It is a long push, so start with half of it still to go */
 if(m.go||=timeToTop(F)<burn(F)*.5+5)return push(F,false,'Go, go! Sideways speed lifts the lowest point');
 return on?['High enough! Turn the engine off','thr']:['Coast up to the highest point',F.warp<4?'wU':'']};
const GLOW={fwd:()=>$('sas').children[1],back:()=>$('sas').children[2],thr:()=>$('thr'),wU:()=>$('wU')};
const hud=F=>{const m=F.mis,i=F.i,[t,g]=hint(F);for(const k in GLOW)GLOW[k]().classList.toggle('glow',k===g);
 const lo=i.pe<0?'under ground':X.km(i.pe),hi=i.E<0?X.km(top(i)):'very far',spd=X.fmtN(i.v*3.6)+' km/h';let v=0,s='';
 if(m.id==='raise'){v=(i.ap-86e3)/214e3;s=`Highest point <b>${hi}</b>`}
 if(m.id==='lap'){v=(((PH.orbit(F.s).nu0%TAU)+TAU)%TAU)/TAU;s=`Speed <b>${spd}</b>`}
 if(m.id==='round'){v=1-(i.ap-i.pe)/214e3;s=`Highest point <b>${hi}</b><br>Lowest point <b>${lo}</b>`}
 if(m.id==='home'){v=m.low?.5+.5*(86e3-F.h)/24e3:.5*(86e3-i.pe)/46e3;s=m.low?`Altitude <b>${X.km(F.h)}</b>`:`Lowest point <b>${lo}</b>`}
 if(m.id==='free'){v=.5*clamp(top(i)/72e3)+.5*clamp((i.pe+PH.RE)/(72e3+PH.RE));if(F.ph==='ready'||F.ph==='count')v=0;s=`Highest point <b>${F.h>300?hi:'0 km'}</b><br>Lowest point <b>${lo}</b>`}
 $('gB').style.width=clamp(v)*100+'%';if($('gV').innerHTML!==s)$('gV').innerHTML=s;return t};
const win=F=>{const m=F.mis;if(m.won)return;m.won=1.300;X.setThr(0);F.warp=1;m.last={...F.i};$('gB').style.width='100%';X.say('','You did it!',3);[523,659,784,1047].forEach((f,j)=>setTimeout(()=>X.beep(f,.35,'triangle',f,.1),j*110))};
const fail=(F,why)=>{F.why=why;X.finish()};
/* called after every step of the flight */
const step=(F,dt)=>{const m=F.mis,i=F.i;if(m.won){if((m.won-=dt)<=0)result(F);return}if(F.ph!=='fly')return;
 if(i.E>=0||F.h>4e6){m.tip='You went so fast that Earth could not pull you back. That is how rockets go to the Moon and Mars! This time, use a shorter push.';return fail(F,'You left Earth behind!')}
 m.v0=Math.max(m.v0||0,i.v);m.v1=Math.min(m.v1??1e9,i.v);
 if(m.id==='raise'&&i.ap>=300e3)win(F);
 if(m.id==='lap'){if(i.vr<0)m.top=1;else if(m.top)win(F)}
 if(m.id==='round'){if(!m.near&&toTop(F)<5*D){m.near=1;F.warp=1;X.say('','You are at the highest point!',3)}if(i.ap-i.pe<40e3&&i.pe>150e3)win(F)}
 if(m.go&&!m.g1){m.g1=1;F.warp=1;X.say('','Nearly at the top. Get ready to push!',3)}
 if(m.id==='free'&&m.str&&F.warp>4&&toTop(F)<8*D){F.warp=1;X.say('','You are at the highest point!',3)}
 if(m.id==='home'){if(!m.low&&i.pe<40e3){m.low=1;X.setThr(0);X.say('','Slow enough! Engine off',3)}if(F.h<62e3)win(F)}
 const need=m.id==='raise'||m.id==='round'||m.id==='home'&&!m.low;if(need&&X.fuel()<=0&&(m.dry=(m.dry||0)+dt)>2)fail(F,'Out of fuel')};
const low=t=>t[0].toLowerCase()+t.slice(1);
const result=F=>{const m=F.mis;if(m.fin)return;m.fin=1;const ok=m.guess===m.right,q=m.last,pay=PRO.mission(m.id,m.pay);PRO.learn('m_'+m.id);$('goal').hidden=true;
 $('qH').textContent='Mission done!';$('qH').className='ok';$('qS').textContent=ok?`Your guess was right: ${low(m.opts[m.right])}.`:`Surprise! You guessed “${low(m.opts[Math.max(0,m.guess)])}”. The answer is “${low(m.opts[m.right])}”.`;
 const n=m.id==='raise'||m.id==='round'?`Highest point ${X.km(q.ap)}, lowest point ${X.km(q.pe)}.`:m.id==='lap'?`Lowest point: ${X.fmtN(m.v0*3.6)} km/h. Highest point: ${X.fmtN(m.v1*3.6)} km/h.`:m.id==='free'?`Your orbit runs from ${X.km(q.pe)} to ${X.km(q.ap)} up.`:'';
 $('qQ').textContent=m.why;$('qP').innerHTML=[n,pay?`You earned <span class="lb"><span class="coin">${ICON.coin()}</span>${X.fmtN(pay)}</span>`:''].filter(Boolean).join('<br>');$('qB').className='row';
 const next=m.n+1<MISSIONS.length,a=[];if(next)a.push(['Next mission',()=>start(m.n+1),1]);if(!m.end)a.push(['Keep flying',keep]);a.push(['Home',()=>X.go('home'),!next]);btns(a);show(true)};
const keep=()=>{const F=X.F;unglow();F.mis=null;show(false);$('mini').hidden=X.map;X.say('','Speed up time and watch the world go by',4)};
const unglow=()=>{for(const k in GLOW)GLOW[k]().classList.remove('glow')};
const clear=()=>{$('quiz').hidden=$('goal').hidden=true;$('hud').classList.remove('asking');unglow()};
const list=v=>{$('mis').hidden=!v;if(!v)return document.activeElement?.blur?.();$('miN').textContent=`${MISSIONS.filter(q=>S.mis[q.id]).length} of ${MISSIONS.length} done. Guess first, then try it.`;
 $('miL').innerHTML=MISSIONS.map((q,n)=>`<button data-n="${n}" class="${S.mis[q.id]?'been':''}"${open(n)?'':' disabled'}><span>${n+1}. ${q.name}<small>${open(n)?q.goal:'Finish the mission before this one first'}</small></span>${S.mis[q.id]?'<small>Done</small>':`<span class="lb"><span class="coin">${ICON.coin()}</span>${q.pay}</span>`}</button>`).join('');$('miX').focus({preventScroll:true})};
const init=x=>{X=x;$('bMis').onclick=()=>list(true);$('miX').onclick=()=>list(false);$('miL').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)start(+b.dataset.n)}};
return{init,start,guess,step,hud,win,clear,list,left:()=>MISSIONS.some(q=>!S.mis[q.id])}})();
