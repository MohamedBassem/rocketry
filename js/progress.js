/* Progress: engines, fuels, milestones, Launch Bucks, the account and the facts you have learned.
   Everything is kept in this browser, so each device has its own save. */
const PRO=(()=>{
const PRE='rocketry.',get=(k,d)=>{try{return JSON.parse(localStorage.getItem(PRE+k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(PRE+k,JSON.stringify(v))}catch{}};
/* push multiplies the engine's push, turn its steering; dv multiplies how far a full tank takes you */
const ENGINES=[
{id:'nettle',name:'Nettle',cost:0,push:1,turn:1,col:'#7d9a4a',text:'Your first engine. Simple, steady and always ready.',fact:'A rocket engine works by throwing hot gas out of the back very fast. The gas goes one way, so the rocket goes the other way.'},
{id:'bramble',name:'Bramble',cost:300,push:1.05,turn:1.12,col:'#8b5bb5',text:'A tougher pump squeezes in more fuel, so it pushes a bit harder.',fact:'Big rocket engines need pumps to force in fuel quickly. One pump on a Saturn V engine was more powerful than 30 railway engines.'},
{id:'thistle',name:'Thistle',cost:800,push:1.1,turn:1.25,col:'#d1568f',text:'The whole nozzle swings from side to side, so it steers better.',fact:'Rockets steer by tilting their engines. It is called gimbaling, and it is like balancing a broom on your hand.'},
{id:'hornet',name:'Hornet',cost:1600,push:1.15,turn:1.38,col:'#e3b023',text:'Four small nozzles working together. Quick off the pad.',fact:'Falcon 9 has nine engines on its first stage. If one stops, the others can burn longer and still reach orbit.'},
{id:'comet',name:'Comet',cost:3000,push:1.2,turn:1.5,col:'#3d9fe0',text:'The strongest engine in the garage, with a wide bell for thin air.',fact:'Engines for space have extra wide bells. With no air outside, the gas can spread out more and push harder.'}];
const FUELS=[
{id:'kerosene',name:'Kerosene',cost:0,dv:1,col:'#d8742a',text:'The fuel every rocket here starts with.',fact:'Rocket kerosene is close to the fuel in jet planes. Falcon 9 and the first stage of Saturn V both burned it.'},
{id:'propane',name:'Propane',cost:250,dv:1.04,col:'#d6433b',text:'Burns a little cleaner, so you get further.',fact:'Propane is the same gas people use in camping stoves. Chilled until it turns into a liquid, it can power a rocket.'},
{id:'methane',name:'Methane',cost:700,dv:1.08,col:'#7a62e6',text:'Leaves almost no soot and burns with a violet flame.',fact:'Starship burns methane. People hope to make methane on Mars one day, so a rocket could fill up there to fly home.'},
{id:'hydrogen',name:'Hydrogen',cost:1500,dv:1.12,col:'#4fa3ff',text:'Super light and super cold. A big step up.',fact:'Liquid hydrogen has to stay colder than -250 °C. When it burns with oxygen it makes water, so the exhaust is mostly steam.'},
{id:'hydyne',name:'Hydyne',cost:5000,dv:1.17,col:'#2fd39a',last:1,text:'The rarest fuel in the garage, and the last card you can unlock.',fact:'Hydyne is real. It powered the first stage of the rocket that carried Explorer 1, the first American satellite, in 1958. It was poisonous, so rockets stopped using it.'}];
/* a bigger tank takes you further, but it is heavier, so the rocket leaves the pad a little slower */
const TANKS=[
{id:'regular',name:'Regular',cost:0,dv:1,push:1,size:1,col:'#8fa3b0',text:'The tank every rocket here starts with.',fact:'A rocket carries two tanks: one for fuel and one for oxygen. There is no air in space to burn the fuel with.'},
{id:'large',name:'Large',cost:500,dv:1.05,push:.985,size:1.04,col:'#4fb0d8',text:'A taller tank. The whole rocket grows a little.',fact:'Some rocket tanks are thinner than a coin. The old Atlas rocket had to be pumped up like a balloon, or it would crumple.'},
{id:'huge',name:'Huge',cost:1300,dv:1.1,push:.97,size:1.08,col:'#e08a3c',text:'Two tanks side by side, for a much longer burn.',fact:'The first two Space Shuttle tanks were painted white. Leaving the paint off saved about 270 kg, so the rest stayed orange.'},
{id:'giant',name:'Giant',cost:2700,dv:1.16,push:.955,size:1.12,col:'#c94f6d',text:'Three tanks. The furthest any rocket here can go.',fact:'More fuel makes a rocket heavier, so it needs even more fuel to lift that fuel. It is the hardest puzzle in rocket building.'}];
const KEY={eng:'e',fuel:'f',tank:'t',plane:'pl',satl:'sat',shov:'sh'},LISTS={eng:ENGINES,fuel:FUELS,tank:TANKS};
const NAMES={cultoyg:'the Cultoyg',saturn:'Saturn V',falcon:'Falcon 9',starship:'Starship',shuttle:'the Space Shuttle'};if(typeof MODELS!=='undefined')for(const i of MODELS.ids)NAMES[i]||=(/^(SLS|Falcon Heavy|New Glenn|Ariane|Electron|LVM3|Long March)/.test(MODELS.R[i].name)?'':'the ')+MODELS.R[i].name;

const S=Object.assign({v:1,eng:['nettle'],fuel:['kerosene'],tank:['regular'],e:'nettle',f:'kerosene',t:'regular',names:{},site:'florida',from:{},money:0,earned:0,claimed:{},st:{},sats:{},places:{},mis:{},facts:{},acc:null,sat:'satgus',satl:[],shov:[],sh:'',plane:['cartera'],pl:'cartera',air:'rocketry',port:'florida',flown:{},isles:{},tre:{}},get('pro',{}));
if(!S.eng.includes('nettle'))S.eng.unshift('nettle');if(!S.fuel.includes('kerosene'))S.fuel.unshift('kerosene');if(!S.tank.includes('regular'))S.tank.unshift('regular');if(!S.tank.includes(S.t))S.t='regular';if(!S.eng.includes(S.e))S.e='nettle';if(!S.fuel.includes(S.f))S.f='kerosene';
let rec={};const n=k=>S.st[k]||0,orbits=()=>Object.values(rec).reduce((a,b)=>a+b.n,0),cnt=o=>Object.keys(o).length,cards=()=>S.eng.length+S.fuel.length+S.tank.length-3;
const m=(id,group,name,text,goal,pay,val)=>({id,group,name,text,goal,pay,val});
const MILES=[
m('launch1','Rockets','Lift-off','Launch a rocket',1,100,()=>n('launch')||(orbits()?1:0)),
m('space1','Rockets','Hello, space','Fly higher than 70 km',1,150,()=>n('space')||(orbits()?1:0)),
m('orbit1','Rockets','Round and round','Reach orbit',1,300,orbits),
m('clean1','Rockets','Clean cut','Separate in the green part of the fuel bar',1,100,()=>n('clean')),
m('launch10','Rockets','Frequent flyer','Launch 10 times',10,200,()=>Math.max(n('launch'),orbits())),
m('orbit3','Rockets','Hat-trick','Reach orbit 3 times',3,300,orbits),
m('orbit10','Rockets','Orbit expert','Reach orbit 10 times',10,1500,orbits),
m('launch25','Rockets','Veteran','Launch 25 times',25,600,()=>Math.max(n('launch'),orbits())),
m('orbit25','Rockets','Orbit legend','Reach orbit 25 times',25,2000,orbits),
m('clean10','Rockets','Smooth operator','Make 10 clean separations',10,400,()=>n('clean')),
m('line90','Rockets','Walking the line','Stay on the green line 90% of the way to orbit',90,500,()=>Math.max(0,...Object.values(rec).map(r=>r.best))),
...Object.keys(NAMES).map(i=>m('o_'+i,'Rockets','Orbit in '+NAMES[i],'Reach orbit flying '+NAMES[i],1,i==='n1'?600:300,()=>rec[i]?.n?1:0)),
m('sat1','Satellites','Special delivery','Put a satellite in orbit',1,400,()=>cnt(S.sats)),
m('satgus','Satellites','Say cheese','Put SatGus in orbit',1,300,()=>S.sats.satgus?1:0),
m('sat3','Satellites','Delivery service','Put 3 different satellites in orbit',3,600,()=>cnt(S.sats)),
m('sat5','Satellites','Sky builder','Put 5 different satellites in orbit',5,1000,()=>cnt(S.sats)),
m('sat11','Satellites','The full set','Put 11 different satellites in orbit',11,2500,()=>cnt(S.sats)),
m('sat21','Satellites','Sky full of friends','Put all 21 satellites in orbit',21,5000,()=>cnt(S.sats)),
m('satbuy','Satellites','Satellite shopper','Buy a satellite with Launch Bucks',1,150,()=>S.satl.length),
m('fly1','Aeroplane','Wheels up','Take off in the aeroplane',1,100,()=>n('takeoff')),
m('land1','Aeroplane','Happy landing','Land the aeroplane gently',1,250,()=>n('land')),
m('runway','Aeroplane','Right on the runway','Land back on the runway at the launch site',1,350,()=>n('runway')),
m('high','Aeroplane','Above the clouds','Fly the aeroplane 8 km up',8,200,()=>Math.floor((S.st.planeTop||0)/100)/10),
m('pass','Aeroplane','Close look','Fly past the launch pad, lower than 200 m',1,200,()=>n('pass')),
m('place1','Aeroplane','First stamp','Fly to a place on the map',1,250,()=>cnt(S.places)),
m('place5','Aeroplane','World traveller','Fly to 5 different places',5,700,()=>cnt(S.places)),
m('place8','Aeroplane','Seasoned pilot','Fly to 8 different places',8,900,()=>cnt(S.places)),
m('place12','Aeroplane','Round the world','Fly to 12 different places',12,1500,()=>cnt(S.places)),
m('plane2','Aeroplane','My own fleet','Buy a new plane',1,200,()=>S.plane.length-1),
m('plane13','Aeroplane','Whole hangar','Own all 13 planes',13,4000,()=>S.plane.length),
m('air6','Aeroplane','Airline boss','Fly for 6 different airlines',6,600,()=>cnt(S.flown)),
m('onewing','Aeroplane','One wing home','Land after a wing broke off',1,600,()=>n('onewing')),
m('fujy','Aeroplane','Top of the mountain','Fly to Mount Fujy',1,200,()=>S.places.fujy?1:0),
m('rland','Exploring','Standing tall','Land a rocket on its legs in free roam',1,250,()=>n('rland')),
m('isle1','Exploring','Island explorer','Land on an island and climb out of the rocket',1,300,()=>cnt(S.isles)),
m('isle5','Exploring','Island hopper','Explore all 5 islands',5,1200,()=>cnt(S.isles)),
m('shov1','Exploring','Ready to dig','Buy a shovel in the shop',1,150,()=>S.shov.length),
m('shov4','Exploring','Shovel collector','Own all 4 shovels',4,1000,()=>S.shov.length),
m('tre1','Exploring','X marks the spot','Dig up hidden treasure',1,200,()=>n('treasure')),
m('tre5','Exploring','Pirate legend','Find the treasure on all 5 islands',5,2000,()=>cnt(S.tre)),
m('tre15','Exploring','Treasure hunter','Dig up treasure 15 times',15,900,()=>n('treasure')),
m('wave','Exploring','Faster than the sea','Get away from a huge wave on foot',1,250,()=>n('wave')),
m('replay','Rockets','Film star','Watch the replay of a crash',1,100,()=>n('replay')),
m('from1','Launch sites','Somewhere new','Launch a rocket from outside Florida',1,200,()=>cnt(S.from)-(S.from.florida?1:0)),
m('from5','Launch sites','World launcher','Launch from all 5 launch sites',5,800,()=>cnt(S.from)),
m('name1','Garage','Name it','Give an engine your own name',1,100,()=>cnt(S.names)),
m('paint','Garage','Make it yours','Paint a rocket',1,100,()=>n('paint')),
m('card1','Garage','New parts','Unlock an engine, fuel or tank card',1,150,cards),
m('card4','Garage','Collector','Unlock 4 cards in the garage',4,400,cards),
m('fact10','Learning','Curious mind','Learn 10 facts',10,200,()=>cnt(S.facts)),
m('fact30','Learning','Rocket scientist','Learn 30 facts',30,700,()=>cnt(S.facts)),
m('rich1','Money','Piggy bank','Earn 1,000 Launch Bucks in total',1000,150,()=>S.earned),
m('rich2','Money','Treasure chest','Earn 5,000 Launch Bucks in total',5000,500,()=>S.earned)];

let told=null;const ls=[];const save=()=>{put('pro',S)};
const done=q=>q.val()>=q.goal,ready=()=>MILES.filter(q=>!S.claimed[q.id]&&done(q));
/* save, then report milestones that have just been finished */
const check=()=>{save();const now=ready().map(q=>q.id),fresh=told?now.filter(i=>!told.has(i)):[];told=new Set([...(told||[]),...now]);const F=MILES.filter(q=>fresh.includes(q.id));ls.forEach(f=>f(F))};
const api={S,ENGINES,FUELS,TANKS,KEY,MILES,save,check,done,ready,get,put,on:f=>ls.push(f),
 init(r){rec=r;check()},gain(v){S.money+=v;S.earned+=v;check()},
 bump(k,by=1){S.st[k]=(S.st[k]||0)+by;check()},max(k,v){if(v>(S.st[k]||0)){S.st[k]=v;check()}},mark(set,id){S[set][id]=(S[set][id]||0)+1;check()},
 claim(id){const q=MILES.find(x=>x.id===id);if(!q||S.claimed[id]||!done(q))return 0;S.claimed[id]=1;S.money+=q.pay;S.earned+=q.pay;check();return q.pay},
 /* an orbit mission pays once */
 mission(id,pay){if(S.mis[id])return 0;S.mis[id]=1;S.money+=pay;S.earned+=pay;check();return pay},
 list:k=>LISTS[k],/* the planes, satellites and shovels are listed in their own files */add(k,l){LISTS[k]=l},has:(k,id)=>S[k].includes(id)||LISTS[k].some(x=>x.id===id&&!x.cost),
 /* Hydyne only opens when every other card is yours */
 left(){return[...ENGINES.filter(e=>!S.eng.includes(e.id)),...FUELS.filter(f=>!f.last&&!S.fuel.includes(f.id)),...TANKS.filter(t=>!S.tank.includes(t.id))].length},
 can(k,id){const p=api.list(k).find(x=>x.id===id);return p&&!api.has(k,id)&&S.money>=p.cost&&!(p.last&&api.left())},
 buy(k,id){if(!api.can(k,id))return false;const p=api.list(k).find(x=>x.id===id);S.money-=p.cost;S[k].push(id);S[KEY[k]]=id;check();return true},
 use(k,id){if(api.has(k,id)){S[KEY[k]]=id;save()}},
 engine:()=>ENGINES.find(e=>e.id===S.e),fuel:()=>FUELS.find(f=>f.id===S.f),tank:()=>TANKS.find(t=>t.id===S.t),
 /* engines can have a name you made up */
 nameOf:(k,p)=>k==='eng'&&S.names[p.id]||p.name,rename(id,n){if(n)S.names[id]=n.trim();else delete S.names[id];check()},
 stages:burn=>burn.map(([a,d])=>[a*api.engine().push*api.tank().push,d*api.fuel().dv*api.tank().dv]),
 learn(id){const f=!S.facts[id];S.facts[id]=1;if(f)check();return f},
 /* true when the name fits; the page never says why it doesn't */
 LONG:20,nameOk:s=>{const l=[...s.trim()].length;return l>=3&&l<=20},account(name,emoji){S.acc={name:name.trim(),emoji};save()}};
return api})();
if(typeof module!=='undefined')module.exports=PRO;
