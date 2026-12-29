/* True things to learn, shown at the moment they matter. Each moment has a few, so later flights teach new ones. */
const FACTS={
pad:[['p1','Rockets launch from Florida because it is close to the equator. Earth spins faster there, and that gives a free push to the east.'],['p2','Most of a rocket is fuel. For a real Saturn V on the pad, about nine tenths of the weight was fuel and oxygen.']],
lift:[['l1','A rocket pushes gas down, and the gas pushes the rocket up. Isaac Newton worked out this rule more than 300 years ago.'],['l2','A lot of the white cloud at lift-off is steam. Launch pads are flooded with water to quiet the noise.'],['l3','A rocket gets lighter as its fuel burns away, so it speeds up more and more.']],
turn:[['t1','Why tip over? Getting to space is about going up. Staying there is about going sideways, really fast.'],['t2','The sky looks blue because air scatters blue sunlight more than red.']],
maxq:[['q1','The air pushes on the rocket hardest a minute or so into a real flight. Engineers call this max Q.'],['q2','Half of all the air on Earth is below about 5.5 km. Climb a little and it gets thin quickly.']],
sep:[['s1','Empty tanks are dead weight. Dropping them makes the rocket lighter, so the next engine works better.'],['s2','Falcon 9 first stages fly back and land, so they can be used again. Most other rockets drop theirs in the sea.']],
high:[['h1','The sky is turning black. There is hardly any air up here to scatter the sunlight.'],['h2','A rocket carries its own oxygen, because fire needs oxygen and there is no air in space.']],
space:[['x1','Space officially starts 100 km up, at the Kármán line. This game’s Earth is 10 times smaller, so space starts at 70 km here.'],['x2','There is no sound in space. Sound needs air to travel through.'],['x3','Space is not far away. If you could drive a car straight up, you would be there in about an hour.']],
orbit:[['o1','Orbit is falling sideways. You fall towards Earth, but you move so fast that the ground curves away under you.'],['o2','The Space Station goes round Earth every 90 minutes, so the crew sees about 16 sunrises a day.'],['o3','Astronauts float because they and their ship are falling together, not because gravity is gone.']],
coast:[['c1','With the engine off you keep going. There is no air to slow you down, so an orbit can last for years.'],['c2','The higher the orbit, the slower you go. The Moon is so far up that one lap takes 27 days.'],['c3','To come home, a spaceship turns backwards and fires its engine to slow down.']],
fair:[['f1','The nose cone that just split is called a fairing. It protects the satellite from the wind on the way up.'],['f2','SpaceX scoops fairing halves out of the sea and flies them again. They steer down under parachutes.']],
release:[['r1','Satellites are let go with springs that give a gentle push. No engine is needed.'],['r2','Most satellites fold up their solar panels to fit in the rocket and open them in space.']],
crash:[['k1','Crashes teach engineers a lot. The first three SpaceX rockets failed. The fourth one reached orbit.'],['k2','Rockets often blow up in tests, and that is why they are tested without people on board.']],
burn:[['b1','Coming back fast squashes the air in front of you, and it gets hotter than lava. Spaceships need heat shields.']],
dry:[['d1','No fuel left. Most of the work is speed, so wasting fuel by going straight up costs you the orbit.']],
taxi:[['a1','A wing makes lift by pushing air down as it moves forward. That is why a plane must speed up before it can fly.'],['a2','The Wright brothers flew the first aeroplane with an engine in 1903. It lasted 12 seconds.']],
air:[['a3','Four forces act on a plane: lift pulls up, weight pulls down, thrust pushes forward and drag holds back.'],['a4','To turn, a plane leans over. Its lift then pulls it sideways as well as up.']],
cloud:[['a5','Clouds are made of tiny drops of water or ice. A fluffy white cloud can weigh as much as 100 elephants.'],['a6','Most airliners fly about 10 km up, where the thin air is easier to push through.']],
trail:[['a7','Those white lines are contrails. Hot, wet air from the engines freezes into ice in the cold sky.']],
thin:[['a8','Wings and jet engines need air. That is why planes cannot fly to space, and rockets can.']],
stall:[['a9','Too slow! Wings need fast air to make lift. Losing it is called a stall. Put the nose down to speed up.']],
land:[['a10','Pilots lift the nose just before touching down. It is called a flare, and it makes the landing soft.']],
night:[['a11','You have reached the night side. It is always night on half of Earth, because the Sun only lights one side.']]};
/* places to fly to: name, latitude, longitude, fact */
const PLACES=[
['canaveral','Launch site',28.55,-80.75,'Astronauts left for the Moon from this coast in Florida in 1969.'],
['miami','Miami',25.76,-80.19,'Miami sits next to the Everglades, the only place where alligators and crocodiles live side by side in the wild.'],
['houston','Houston',29.55,-95.1,'NASA’s Mission Control is here. The team in this city heard “The Eagle has landed” from the Moon in 1969.'],
['newyork','New York',40.71,-74.0,'The Statue of Liberty was a gift from France. It was shipped here in 350 pieces.'],
['canyon','Grand Canyon',36.1,-112.1,'The Colorado River carved this canyon over millions of years. It is about 1.8 km deep.'],
['hawaii','Hawaii',19.8,-155.5,'Hawaii is made of volcanoes. Measured from the sea floor, Mauna Kea is taller than Mount Everest.'],
['kourou','Kourou',5.24,-52.77,'Europe launches its rockets from here. The James Webb telescope left from Kourou in 2021.'],
['machu','Machu Picchu',-13.16,-72.55,'The Inca built this stone city on a mountain more than 500 years ago.'],
['rio','Rio de Janeiro',-22.91,-43.2,'Sugarloaf, the famous rock above the bay, is made of granite hundreds of millions of years old.'],
['iceland','Iceland',64.5,-19,'Iceland sits where two pieces of Earth’s crust are pulling apart, about 2 cm every year.'],
['london','London',51.5,-0.12,'Longitude is counted from Greenwich in London. That line is zero degrees.'],
['paris','Paris',48.86,2.35,'The Eiffel Tower grows about 15 cm taller in summer, because warm metal gets bigger.'],
['rome','Rome',41.89,12.49,'The Colosseum could hold around 50,000 people, nearly 2,000 years ago.'],
['pyramids','The Pyramids',29.98,31.13,'The Great Pyramid was the tallest building in the world for more than 3,800 years.'],
['nairobi','Nairobi',-1.29,36.82,'Nairobi has a national park with wild lions right beside the city.'],
['capetown','Cape Town',-33.93,18.42,'African penguins live on a beach close to Cape Town.'],
['baikonur','Baikonur',45.92,63.34,'Sputnik 1 and Yuri Gagarin, the first person in space, both launched from here.'],
['everest','Mount Everest',27.99,86.93,'Everest is 8,849 m high, and it still grows a few millimetres every year.'],
['beijing','Beijing',39.9,116.4,'The Great Wall passes north of Beijing. You cannot really see it from the Moon.'],
['tokyo','Tokyo',35.68,139.69,'Around 37 million people live in and around Tokyo. That is nearly as many as in all of Canada.'],
['sydney','Sydney',-33.87,151.21,'The roof of the Sydney Opera House has more than a million tiles.'],
['southpole','South Pole',-90,0,'At the South Pole the Sun rises once a year and sets once a year.'],
['northpole','North Pole',90,0,'There is no land at the North Pole, only sea ice floating on a deep ocean.']].map(([id,name,la,lo,fact])=>({id,name,la,lo,fact,at:(/Pole|Canyon/.test(name)?'the ':'')+name,c:/miami|houston|newyork|rio|london|paris|rome|nairobi|capetown|beijing|tokyo|sydney/.test(id)}));
/* places near the launch site, in site metres: x east, z south. d: how close you have to come */
for(const [id,name,x,z,d,fact] of [
['fujy','Mount Fujy',-1700,-8900,3900,'The real Mount Fuji is in Japan. It is a volcano 3,776 m high, and it last erupted in 1707.'],
['city','The city',-3300,1900,900,'The first skyscraper went up in Chicago in 1885. It had only 10 floors.'],
['town','The town',-2500,-2300,650,'Cars go slowly round a roundabout, so there are far fewer bad crashes than at a normal crossing.']])PLACES.push({id,name,x,z,d,near:1,la:28.55-z/11170,lo:-80.75+x/9812,fact,at:name.replace(/^The/,'the')});
/* where rockets can take off. Each one has the sea to the east, like the launch site you see */
const SITES=[
['florida','Florida',28.55,-80.75,'Cape Canaveral, USA','Rockets fly east over the Atlantic from here, so nothing falls on a town.'],
['england','England',52.72,1.7,'On the Norfolk coast','Britain has sent up one satellite with its own rocket. It was Prospero, in 1971, and it took off from Australia.'],
['guiana','French Guiana',5.24,-52.77,'Near the equator','Earth spins fastest at the equator. Launching here gives a rocket about 460 metres per second for free.'],
['japan','Japan',30.4,130.97,'Tanegashima island','Japan launches its big rockets from Tanegashima, an island in the south with long sandy beaches.'],
['newzealand','New Zealand',-39.26,177.86,'Mahia peninsula','Small Electron rockets launch from here. Most of each engine is made on a 3D printer.']].map(([id,name,la,lo,sub,fact])=>({id,name,la,lo,sub,fact}));
const FACT_ALL=()=>[...Object.values(FACTS).flat(),...PRO.ENGINES.map(e=>['e_'+e.id,e.fact]),...PRO.FUELS.map(e=>['u_'+e.id,e.fact]),...PRO.TANKS.map(e=>['t_'+e.id,e.fact]),...MODELS.ids.map(i=>['k_'+i,MODELS.R[i].fact]),...FLEET.LIST.map(p=>['l_'+p.id,p.fact]),...FLEET.AIR.map(a=>['n_'+a.id,a.fact]),...SITES.map(e=>['w_'+e.id,e.fact]),...SATS.LIST.map(s=>['s_'+s.id,s.fact]),...PLACES.map(p=>['g_'+p.id,p.fact]),...MISSIONS.map(q=>['m_'+q.id,q.why]),...FOOT.facts.filter(f=>!/^v/.test(f[0]))];
