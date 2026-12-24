// world.js — the Crescent Roads: geography, landmarks, route and quest chain.
'use strict';
const WORLD = { w: 4200, h: 3000 };
function mulberry(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0;
  let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296; }; }
const rng = mulberry(20261224);
const LANDMARKS = [
 {id:'gate', name:'Jade Gate Caravanserai', x:520, y:2380, kind:'caravanserai', icon:'⌂',
  blurb:'Where every road begins, and every camel is fed.'},
 {id:'market', name:'Saffron Market', x:1180, y:1980, kind:'market', icon:'✦',
  blurb:'Spice, silk, glass and gossip — priced by the handful.'},
 {id:'lake', name:'Crescent Moon Lake', x:1780, y:1500, kind:'lake', icon:'☾',
  blurb:'A silver crescent that never surrenders to the sand.'},
 {id:'beacon', name:'Wolf-Smoke Beacon', x:2380, y:1080, kind:'beacon', icon:'♜',
  blurb:'One fire here can be seen three valleys away.'},
 {id:'ruins', name:'Ruins of Loulan Gate', x:2980, y:1420, kind:'ruins', icon:'♞',
  blurb:'A city the river left behind, still keeping its bells.'},
 {id:'pagoda', name:'Pagoda of Nine Winds', x:3480, y:820, kind:'pagoda', icon:'♝',
  blurb:'Nine roofs, nine winds, one very patient bell-keeper.'},
 {id:'salt', name:'White Salt Flats', x:3560, y:2050, kind:'salt', icon:'◇',
  blurb:'A sea that dried into a mirror.'},
 {id:'oasis', name:'Apricot Oasis', x:900, y:900, kind:'oasis', icon:'❀',
  blurb:'Apricots in spring, shade all year.'},
 {id:'canyon', name:'Red Canyon Pass', x:2100, y:2300, kind:'canyon', icon:'⛰',
  blurb:'The short road, if the wind allows it.'},
];
const ROUTE = ['gate','market','lake','beacon','ruins','pagoda'].map(id=>LANDMARKS.find(l=>l.id===id));
const QUESTS = [
 {at:'market', title:'A Letter for the Spice Merchant', giver:'Old Ma, gatekeeper',
  text:'Carry this sealed letter to Saffron Market. Follow the dashed road — or cut across the dunes, if your camel agrees.',
  done:'The merchant breaks the seal and laughs: “He still owes me saffron.” +30 coins'},
 {at:'lake', title:'Water for the Crossing', giver:'Saffron merchant',
  text:'Fill the caravan skins at Crescent Moon Lake. The water is sweetest where the reeds sing.',
  done:'Skins filled, reeds still singing. The road north is yours. +1 water skin'},
 {at:'beacon', title:'Light the Wolf-Smoke Beacon', giver:'Lake fisherwoman',
  text:'Climb to the beacon and light the signal fire, so the north caravan knows the pass is open.',
  done:'Smoke rises straight and true. Somewhere north, bells answer. +40 coins'},
 {at:'ruins', title:'The Lost Bell of Loulan', giver:'Beacon keeper',
  text:'A bronze bell fell in the ruins a hundred years ago. Ring yours (Space) and listen for its echo.',
  done:'Bronze on bronze — the lost bell is found, green with age and perfect. +60 coins'},
 {at:'pagoda', title:'Nine Winds, One Bell', giver:'Ruins cartographer',
  text:'Deliver the bell to the Pagoda of Nine Winds before the day ends. Ride hard, courier.',
  done:'Nine roofs hum as the bell is hung. The Crescent Roads are open again. You win!'},
];
// deterministic decoration
const DECOR = { dunes:[], palms:[], rocks:[], grass:[], flowers:[], cacti:[], shrubs:[] };
for(let i=0;i<340;i++) DECOR.dunes.push({x:rng()*WORLD.w,y:rng()*WORLD.h,r:90+rng()*260,a:rng()*Math.PI});
function scatter(list,n,cx,cy,rad){ for(let i=0;i<n;i++){ const a=rng()*Math.PI*2,d=Math.sqrt(rng())*rad;
  list.push({x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d*0.72,s:0.7+rng()*0.7,ph:rng()*6.28}); } }
for(const lm of LANDMARKS){
  if(['lake','oasis','market','gate'].includes(lm.kind)) scatter(DECOR.palms,17,lm.x,lm.y,330);
  scatter(DECOR.grass,42,lm.x,lm.y,380); scatter(DECOR.flowers,24,lm.x,lm.y,320);
}
for(let i=0;i<260;i++) DECOR.rocks.push({x:rng()*WORLD.w,y:rng()*WORLD.h,s:0.5+rng()*1.6,ph:rng()*6.28});
for(let i=0;i<150;i++) DECOR.shrubs.push({x:rng()*WORLD.w,y:rng()*WORLD.h,s:0.6+rng(),ph:rng()*6.28});
for(let i=0;i<38;i++) DECOR.cacti.push({x:rng()*WORLD.w,y:1600+rng()*1300,s:0.7+rng()*0.8,ph:rng()*6.28});
const NPCS = [
 {x:600,y:2310,name:'Old Ma',color:'#8a4b2a',line:'Every road begins here, courier. Feed your camel before you feed your pride.'},
 {x:1120,y:1920,name:'Saffron merchant',color:'#b03a5b',line:'Saffron by the handful, gossip by the sack. Both keep well in the desert.'},
 {x:1240,y:2050,name:'Glassblower',color:'#2a6f8a',line:'I blow glass thin as lake ice. One sneeze and the whole stall sings.'},
 {x:1700,y:1430,name:'Fisherwoman',color:'#2a7a5b',line:'The crescent never dries, not even in the year the river forgot us.'},
 {x:2320,y:1010,name:'Beacon keeper',color:'#5b4a8a',line:'One fire here is seen three valleys away. Mind you light it true.'},
 {x:2920,y:1360,name:'Cartographer',color:'#8a6d2a',line:'I map ruins by their echoes. Ring your bell — Loulan answers.'},
 {x:3420,y:900,name:'Bell-keeper',color:'#a03a2a',line:'Nine roofs, nine winds. Bring me a bell and I will teach them harmony.'},
 {x:960,y:840,name:'Apricot girl',color:'#c46a9a',line:'Apricots in spring, shade all year. Take two, the tree insists.'},
 {x:2050,y:2240,name:'Canyon guide',color:'#6a5a3a',line:'Red Canyon is the short road — if the wind allows it. Today it might.'},
 {x:3500,y:1980,name:'Salt harvester',color:'#7a8a9a',line:'We rake a sea that dried into a mirror. Mind the glare at noon.'},
 {x:460,y:2240,name:'Camel groom',color:'#7a5a2a',line:'Your camel judges everyone kindly. It is a gift. E to mount, by the way.'},
 {x:1300,y:1880,name:'Silk dyer',color:'#9a3a6a',line:'Lost silk bundles glitter along the roads. Finders keepers — +15 coins each.'},
 {x:1880,y:1620,name:'Reed piper',color:'#3a7a6a',line:'The reeds sing where the water is sweetest. Follow the music, courier.'},
 {x:3120,y:1280,name:'Relic hunter',color:'#6a4a7a',line:'Loulan kept its bells and buried its secrets. One of them is green bronze.'},
];
// collectible silk bundles scattered off the beaten path (+15 coins each)
const RELICS = [[760,2060],[1420,1720],[980,1240],[2050,940],[2620,1620],[3260,1080],
 [3820,1560],[3380,2380],[1620,2620],[640,1480],[2480,2060],[3820,760]]
 .map(([x,y],i)=>({x,y,ph:i*1.37,got:false}));
const GOATS = Array.from({length:16},(_,i)=>({x:800+rng()*2600,y:700+rng()*1800,ph:rng()*6.28,dir:rng()*6.28}));
