/* The menu along the bottom and its screens: engine and fuel cards, satellites, milestones, money and the account. */
const MENU=(()=>{
const $=i=>document.getElementById(i),S=PRO.S,fmt=n=>Math.round(n).toLocaleString('en-US'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let X=null;const coin=()=>`<span class="coin">${ICON.coin()}</span>`,lb=n=>`<span class="lb">${coin()}${fmt(n)}</span>`;
const TABS=[['home','Launch',ICON.launch],['garage','Garage',ICON.garage],['sats','Satellites',ICON.sats],['miles','Milestones',ICON.miles],['money','Money',ICON.coin()],['acct','Account',ICON.acct]];
const tabs=()=>{$('tabs').innerHTML=TABS.map(([i,n,p])=>`<button data-s="${i}"><span class="ic">${p}</span>${n}</button>`).join('');$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){X.audio();X.go(b.dataset.s)}}};
const badge=()=>{const n=PRO.ready().length,b=$('tabs').querySelector('[data-s=miles] .ic');if(!b)return;b.dataset.n=n||'';const a=$('tabs').querySelector('[data-s=acct] .ic');if(S.acc&&a.dataset.e!==S.acc.emoji){a.dataset.e=S.acc.emoji;a.innerHTML=`<b class="em">${S.acc.emoji}</b>`}};

/* ── engine and fuel cards */
let seg='rocket',sel={eng:null,fuel:null,tank:null};const WORD={eng:'engine',fuel:'fuel',tank:'tank'},model=(k,id)=>k==='eng'?PARTS.engine(id):k==='fuel'?PARTS.tank(id):k==='tank'?PARTS.tanks(id):SATS.make(id),used=k=>S[PRO.KEY[k]],nm=(k,p)=>esc(PRO.nameOf(k,p));const pics={};
const picOf=(k,id)=>{const q=k+id;if(!pics[q]){const c=pics[q]=document.createElement('canvas');c.width=200;c.height=220;X.shot(model(k,id),c,k)}return pics[q]};
const copy=(k,id,c)=>{const s=picOf(k,id);c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)};
const setSeg=v=>{seg=v;for(const b of $('seg').children)b.setAttribute('aria-pressed',b.dataset.g===v);$('segR').hidden=v!=='rocket';$('segP').hidden=v==='rocket';if(v==='rocket')X.showRocket();else{sel[v]=used(v);if(v==='tank')for(const p of PRO.TANKS)delete pics['tank'+p.id];parts(true)}};
const parts=(show)=>{const k=seg;if(k==='rocket')return;const L=PRO.list(k),id=sel[k],p=L.find(x=>x.id===id),own=PRO.has(k,id),on=used(k)===id,need=p.cost-S.money,wait=p.last&&PRO.left();
 $('pName').textContent=PRO.nameOf(k,p);$('bName').hidden=k!=='eng'||!own;$('pText').textContent=p.text;$('pFact').textContent=p.fact;$('pFact').hidden=!own;
 $('pBars').innerHTML=(k==='eng'?[['Push',(p.push-.85)/.35],['Steering',(p.turn-.6)/.9]]:k==='fuel'?[['Distance',(p.dv-.85)/.32]]:[['Distance',(p.dv-.85)/.32],['Push',(p.push-.8)/.2]]).map(([n,v])=>`<div class="bar">${n}<i><b style="width:${v*100}%"></b></i></div>`).join('');
 const b=$('bGet');b.disabled=on&&own||!own&&!!wait;b.className=own&&on?'':'go';b.innerHTML=own?on?'Fitted to your rocket':'Use this '+WORD[k]:wait?`Unlock every other card first`:need>0?`${lb(p.cost)} Earn ${fmt(need)} more`:`Unlock for ${lb(p.cost)}`;b.dataset.a=own?'use':need>0?'earn':'buy';
 $('pMoney').innerHTML=`You have ${lb(S.money)}`;
 $('cards').innerHTML=L.map(q=>{const o=PRO.has(k,q.id);return`<button class="card${o?'':' locked'}" data-id="${q.id}" style="--c:${q.col}" aria-pressed="${q.id===id}" aria-label="${nm(k,q)}${o?'':', locked'}"><canvas></canvas>${o?'':`<i class="lk">${ICON.lock}</i>`}<span>${nm(k,q)}</span>${o?used(k)===q.id?'<em>In use</em>':'<em>Yours</em>':lb(q.cost)}</button>`}).join('');
 for(const c of $('cards').children)copy(k,c.dataset.id,c.querySelector('canvas'));if(show)X.showObj(model(k,id),k)};
const buy=()=>{const k=seg,id=sel[k],a=$('bGet').dataset.a;if(a==='earn')return X.go('miles');if(a==='use'){PRO.use(k,id);X.fitted();X.beep(420,.1,'triangle',640);parts();return}if(PRO.buy(k,id)){X.fitted();reveal(k,id);parts()}};
/* the card turns over */
const reveal=(k,id)=>{const p=PRO.list(k).find(x=>x.id===id),r=$('reveal');$('rvFront').style.setProperty('--c',p.col);$('rvFront').innerHTML=`<small>${{eng:'Engine',fuel:'Fuel',tank:'Tank'}[k]} card</small><canvas></canvas><h2>${p.name}</h2><p>${esc(p.fact)}</p>`;copy(k,id,$('rvFront').querySelector('canvas'));r.classList.remove('on');r.hidden=false;r.offsetWidth;r.classList.add('on');PRO.learn({eng:'e_',fuel:'u_',tank:'t_'}[k]+id);
 [523,659,784,1047].forEach((f,i)=>setTimeout(()=>X.beep(f,.35,'triangle',f,.1),350+i*110));$('rvOk').focus({preventScroll:true})};

/* ── satellites */
const showSat=(id,obj=true)=>{S.sat=id;PRO.save();const s=SATS.by(id);$('sName').textContent=s.name;$('sBy').textContent=s.by;$('sText').textContent=s.text;$('sFact').textContent=s.fact;$('sJob').innerHTML=`<dt>Job</dt><dd>${s.job}</dd><dt>Real size</dt><dd>${s.size}</dd>${S.sats[id]?`<dt>In orbit</dt><dd>You put up ${S.sats[id]}</dd>`:''}`;for(const b of $('satl').children){b.setAttribute('aria-pressed',b.dataset.id===id);b.classList.toggle('up',!!S.sats[b.dataset.id]);if(b.dataset.id===id){const l=$('satl');if(l.scrollWidth>l.clientWidth+4)l.scrollLeft=b.offsetLeft-l.offsetLeft-l.clientWidth/2+b.offsetWidth/2}}if(obj)X.showObj(SATS.make(id),'sat')};
let satJob=0;const satList=()=>{SATS.setFace(S.acc?.emoji);if(!$('satl').children.length){$('satl').innerHTML=SATS.LIST.map(s=>`<button data-id="${s.id}"><canvas width="200" height="220"></canvas>${s.name}</button>`).join('');$('satl').onclick=e=>{const b=e.target.closest('button');if(b)showSat(b.dataset.id)}}
 const my=++satJob;let i=0;const one=()=>{if(my!==satJob)return;const b=$('satl').children[i++];if(!b)return;if(!b.dataset.ok){copy('sat',b.dataset.id,b.querySelector('canvas'));b.dataset.ok=1}setTimeout(one,30)};one();showSat(S.sat)};

/* ── milestones */
const miles=()=>{const L=PRO.MILES,rk=q=>S.claimed[q.id]?2:PRO.done(q)?0:1,n=L.filter(q=>S.claimed[q.id]).length;$('mTop').innerHTML=`${n} of ${L.length} done. You have ${lb(S.money)}`;
 const row=q=>{const d=rk(q),v=Math.min(q.val(),q.goal);return`<li class="${['ready','','done'][d]}"><span class="tick">${ICON.miles}</span><div><b>${q.name}</b><small>${q.text}</small>${d===1&&q.goal>1?`<i class="pb"><u style="width:${v/q.goal*100}%"></u></i>`:''}</div>${d===0?`<button class="go" data-id="${q.id}">Get ${lb(q.pay)}</button>`:d===2?'<em>Done</em>':`<span class="pay">${q.goal>1?`<small>${fmt(v)} / ${fmt(q.goal)}</small>`:''}${lb(q.pay)}</span>`}</li>`};
 const top=L.filter(q=>rk(q)===0),gs=[...new Set(L.map(q=>q.group))];$('mList').innerHTML=(top.length?`<h3>Ready to collect</h3><ul>${top.map(row).join('')}</ul>`:'')+gs.map(g=>{const a=L.filter(q=>q.group===g&&rk(q)!==0).sort((x,y)=>rk(x)-rk(y));return a.length?`<h3>${g}</h3><ul>${a.map(row).join('')}</ul>`:''}).join('')};
const fly=(from,n)=>{if(calm)return;const a=from.getBoundingClientRect(),t=$('tabs').querySelector('[data-s=money]').getBoundingClientRect();for(let i=0;i<Math.min(12,4+n/80);i++){const c=document.createElement('span');c.className='flyc';c.innerHTML=ICON.coin();c.style.left=a.left+a.width/2+'px';c.style.top=a.top+a.height/2+'px';document.body.append(c);const dx=(Math.random()-.5)*150,dy=-40-Math.random()*90;c.animate([{transform:'translate(-50%,-50%) scale(.6)'},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1)`,offset:.35},{transform:`translate(calc(-50% + ${t.left+t.width/2-a.left-a.width/2}px),calc(-50% + ${t.top+24-a.top-a.height/2}px)) scale(.5)`}],{duration:800+i*55,easing:'cubic-bezier(.4,0,.5,1)'}).onfinish=()=>c.remove()}};
const claim=e=>{const b=e.target.closest('button[data-id]');if(!b)return;const n=PRO.claim(b.dataset.id);if(!n)return;fly(b,n);X.beep(880,.12,'triangle',1320,.12);setTimeout(()=>X.beep(1320,.25,'triangle',1760,.12),110);const y=$('mList').scrollTop;miles();$('mList').scrollTop=y};

/* ── money */
const money=()=>{$('coinBig').innerHTML=ICON.coin();$('cash').textContent=fmt(S.money);$('cashAll').textContent=`You have earned ${fmt(S.earned)} in total.`;
 const nx=[...PRO.ENGINES.map(p=>['eng',p]),...PRO.FUELS.map(p=>['fuel',p]),...PRO.TANKS.map(p=>['tank',p])].filter(([k,p])=>!PRO.has(k,p.id)).sort((a,b)=>a[1].cost-b[1].cost)[0];$('cashNext').innerHTML=nx?`Next card: <b>${nx[1].name}${nx[0]==='tank'?' tank':''}</b> for ${lb(nx[1].cost)}`+(S.money>=nx[1].cost&&!(nx[1].last&&PRO.left())?'. You can unlock it now!':''):'You have every card. Wow!'};

/* ── account */
const EM=['😀','😎','🤩','🥳','🤖','👽','👾','🐱','🐶','🦊','🐼','🐸','🦁','🐯','🦄','🐲','🐙','🦖','🐧','🦉','🐿️','🌍','🌙','⭐','⚡','🔥','🍕','🎮','⚽','🎧'];let pickE=EM[0],edit=false;
const acct=()=>{const a=S.acc,ed=!a||edit;$('aForm').hidden=!ed;$('aView').hidden=ed;$('aH').textContent=a&&!edit?'Your account':a?'Change your account':'Make an account';if(ed){if(!$('aName').value&&a)$('aName').value=a.name;if(a&&!acct.t){pickE=a.emoji;acct.t=1}$('aEm').innerHTML=EM.map(e=>`<button type="button" aria-pressed="${e===pickE}">${e}</button>`).join('');$('aFace').textContent=pickE}
 else{$('vFace').textContent=a.emoji;$('vName').textContent=a.name;const o=X.orbits(),q=n=>Object.keys(n).length;$('vStats').innerHTML=[['Launches',Math.max(S.st.launch||0,o)],['Orbits',o],['Satellites up',q(S.sats)],['Places visited',q(S.places)],['Milestones',Object.keys(S.claimed).length]].map(([n,v])=>`<div><b class="num">${fmt(v)}</b>${n}</div>`).join('')}
 const all=FACT_ALL();$('bFacts').textContent=`Fact book: ${all.filter(f=>S.facts[f[0]]).length} of ${all.length}`};
const no=(e=$('aName'))=>{e.classList.remove('shake');e.offsetWidth;e.classList.add('shake');X.audio();X.buzz();try{navigator.vibrate?.(140)}catch{}};
const typed=v=>{const e=v.target,l=[...e.value];if(l.length>PRO.LONG){e.value=l.slice(0,PRO.LONG).join('');no(e)}};
const saveA=ev=>{ev.preventDefault();const v=$('aName').value;if(!PRO.nameOk(v)){no();$('aName').focus();return}PRO.account(v,pickE);SATS.setFace(pickE);delete pics['satsatgus'];const b=$('satl').querySelector('[data-id=satgus]');if(b)b.dataset.ok='';edit=false;acct.t=0;$('aName').value='';document.activeElement?.blur?.();X.beep(660,.15,'triangle',990,.12);badge();acct()};
/* give an engine your own name */
const namer=v=>{$('namer').hidden=!v;if(v){const p=PRO.ENGINES.find(q=>q.id===sel.eng);$('nN').value=S.names[p.id]||'';$('nN').placeholder=p.name;$('nOld').textContent='Call it '+p.name;$('nOld').hidden=!S.names[p.id];$('nN').focus({preventScroll:true})}else document.activeElement?.blur?.()};
const saveN=e=>{e.preventDefault();const v=$('nN').value;if(!PRO.nameOk(v)){no($('nN'));$('nN').focus();return}PRO.rename(sel.eng,v);X.beep(660,.15,'triangle',990,.12);namer(false);parts()};
const book=v=>{$('book').hidden=!v;if(v){const all=FACT_ALL(),k=all.filter(f=>S.facts[f[0]]);$('bkN').textContent=k.length?`You have learned ${k.length} of ${all.length}. Fly to find more.`:'No facts yet. Fly a rocket or the aeroplane to find some.';$('bkL').innerHTML=k.map(f=>`<li>${esc(f[1])}</li>`).join('');$('bkX').focus({preventScroll:true})}};

/* ── little messages on top of a flight */
const tq=[];let tb=0;const toast=()=>{if(tb||!tq.length)return;if(!$('reveal').hidden){tb=1;setTimeout(()=>{tb=0;toast()},600);return}const q=tq.shift(),t=$('toast');tb=1;t.innerHTML=`<span class="tick">${ICON.miles}</span><div><small>Milestone done</small><b>${q.name}</b></div>${lb(q.pay)}`;t.hidden=false;t.classList.remove('in');t.offsetWidth;t.classList.add('in');X.beep(784,.15,'triangle',1047,.1);setTimeout(()=>{t.hidden=true;tb=0;toast()},3600)};
let fq=[],fT=0;const factShow=()=>{const f=fq[0],e=$('fact');e.hidden=!f;if(f){$('fTx').textContent=f[1];$('fN').textContent=f[2]||'Did you know?';e.classList.remove('in');e.offsetWidth;e.classList.add('in');fT=Math.max(7,f[1].length*.075)}};
const fact=(f,h,now)=>{PRO.learn(f[0]);if(fq.some(q=>q[0]===f[0]))return;if(now){fq=[[f[0],f[1],h]];factShow();return}fq.push([f[0],f[1],h]);if(fq.length>3)fq.splice(1,1);if(fq.length===1)factShow()};
const factStep=dt=>{if(fq.length&&(fT-=dt)<=0){fq.shift();factShow()}},factClear=()=>{fq=[];$('fact').hidden=true};
/* pick a fact for this moment: one you haven't seen first */
const pickFact=k=>{const L=FACTS[k];if(!L)return null;const n=L.filter(f=>!S.facts[f[0]]);return(n.length?n[0]:L[Math.random()*L.length|0])};

const init=x=>{X=x;tabs();badge();PRO.on(f=>{badge();for(const q of f)tq.push(q);if(f.length)toast()});
 $('seg').onclick=e=>{if(e.target.dataset.g)setSeg(e.target.dataset.g)};$('cards').onclick=e=>{const b=e.target.closest('button');if(b){sel[seg]=b.dataset.id;parts(true)}};$('bGet').onclick=buy;$('rvOk').onclick=()=>{$('reveal').hidden=true};
 $('mList').onclick=claim;$('cMiles').onclick=()=>X.go('miles');$('cCards').onclick=()=>{X.go('garage');setSeg('eng')};
 $('aEm').onclick=e=>{const b=e.target.closest('button');if(b){pickE=b.textContent;for(const q of $('aEm').children)q.setAttribute('aria-pressed',q===b);$('aFace').textContent=pickE}};$('aName').oninput=$('nN').oninput=typed;$('nForm').onsubmit=saveN;$('bName').onclick=()=>namer(true);$('nX').onclick=()=>namer(false);$('nOld').onclick=()=>{PRO.rename(sel.eng,'');namer(false);parts()};$('aForm').onsubmit=saveA;$('aEdit').onclick=()=>{edit=true;acct();};$('bFacts').onclick=()=>book(true);$('bkX').onclick=()=>book(false);$('fact').onclick=()=>{fT=0;factStep(0)};$('sFly').onclick=()=>X.flySat(S.sat)};
return{init,badge,setSeg,parts,satList,miles,money,acct,fact,pickFact,factStep,factClear,showSat,get seg(){return seg},draft(v){if(v===undefined)return $('aName').value;$('aName').value=v},book};
})();
