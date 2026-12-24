// main.js — game loop, input, quests, HUD, minimap, full map, sound.
'use strict';
const cv=document.getElementById('game'), ctx=cv.getContext('2d');
let W=0,H=0; function resize(){W=cv.width=innerWidth;H=cv.height=innerHeight;} addEventListener('resize',resize);resize();
const P={x:560,y:2420,face:1,mounted:false,walk:false,speed:0};
const CAMEL={x:660,y:2460,face:-1};
const S={quest:0,coins:20,water:2,bells:0,relics:0,started:false,map:false,won:false,msg:'',msgT:0,
  waypoint:null,day:.32,bellFx:0,talked:-1,seen:new Set(),camOff:{x:0,y:0}};
const keys={}; addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;
  if(e.key.toLowerCase()==='m')S.map=!S.map;
  if(e.key===' '){e.preventDefault();ringBell();}
  if(e.key.toLowerCase()==='e')interact();
  if(!S.started&&(e.key==='Enter'||e.key===' '))S.started=true; });
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('click',e=>{ if(!S.started){S.started=true;return;}
  if(S.map){S.map=false;return;}
  const cam=camera(); S.waypoint={x:e.clientX+cam.x,y:e.clientY+cam.y}; });
let AC=null; function tone(f,d=.5,g=.12,type='sine'){ try{
  AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.value=f;
  gn.gain.setValueAtTime(g,AC.currentTime);gn.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);
  o.connect(gn).connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){} }
function ringBell(){ S.bellFx=1; tone(880,1.2,.14); tone(1318,1.6,.08); setTimeout(()=>tone(660,1.4,.07),140); }
function say(m){S.msg=m;S.msgT=6;}
function interact(){
  if(!S.started){S.started=true;return;}
  if(!P.mounted && Math.hypot(P.x-CAMEL.x,P.y-CAMEL.y)<110){P.mounted=true;say('Mounted! Camels cross dunes twice as fast. E to dismount.');tone(520,.3,.08,'triangle');return;}
  if(P.mounted){P.mounted=false;CAMEL.x=P.x+70*P.face;CAMEL.y=P.y+16;CAMEL.face=P.face;say('Dismounted. Your camel waits, judging you kindly.');return;}
  const ni=NPCS.findIndex(n=>Math.hypot(P.x-n.x,P.y-n.y)<95);
  if(ni>=0){S.talked=ni;say(NPCS[ni].name+': “'+(NPCS[ni].line||'')+'”');tone(700,.25,.06,'triangle');}
}
function camera(){ return {x:Math.max(0,Math.min(WORLD.w-W,P.x-W/2+S.camOff.x)),
  y:Math.max(0,Math.min(WORLD.h-H,P.y-H/2+S.camOff.y)),w:W,h:H}; }
function questTarget(){ return S.quest<QUESTS.length?LANDMARKS.find(l=>l.id===QUESTS[S.quest].at):null; }
function update(dt,t){
  S.day=(S.day+dt/420)%1; if(S.msgT>0)S.msgT-=dt; if(S.bellFx>0)S.bellFx-=dt*.7;
  if(!S.started||S.map||S.won)return;
  let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
  let dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  if(!dx&&!dy&&S.waypoint){const vx=S.waypoint.x-P.x,vy=S.waypoint.y-P.y,d=Math.hypot(vx,vy);
    if(d<26)S.waypoint=null; else{dx=vx/d;dy=vy/d;}}
  const len=Math.hypot(dx,dy); P.walk=len>0;
  if(len){dx/=len;dy/=len; if(dx)P.face=dx>0?1:-1;
    const sp=(P.mounted?430:keys.shift?330:215);
    P.x=Math.max(60,Math.min(WORLD.w-60,P.x+dx*sp*dt));
    P.y=Math.max(360,Math.min(WORLD.h-60,P.y+dy*sp*dt));
    if(P.mounted){CAMEL.x=P.x;CAMEL.y=P.y;CAMEL.face=P.face;}
    if(Math.random()<dt*8)tone(P.mounted?180:140,.08,.015,'triangle');}
  for(const r of RELICS)if(!r.got&&Math.hypot(P.x-r.x,P.y-r.y)<64){
    r.got=true;S.relics++;S.coins+=15;ringBell();
    say('✦ Silk bundle found ('+S.relics+' / '+RELICS.length+')  +15 coins');}
  for(const lm of LANDMARKS)if(!S.seen.has(lm.id)&&Math.hypot(P.x-lm.x,P.y-lm.y)<330){
    S.seen.add(lm.id);
    if(S.seen.size>1)say('⌖ Discovered: '+lm.name+' — '+lm.blurb+'  ('+S.seen.size+' / 9)');}
  const tgt=questTarget();
  if(tgt&&Math.hypot(P.x-tgt.x,P.y-tgt.y)<190){
    const q=QUESTS[S.quest]; S.coins+=[30,0,40,60,100][S.quest];
    if(S.quest===1)S.water++; if(S.quest===3)S.bells++;
    say('✓ '+q.done); ringBell(); S.quest++;
    if(S.quest>=QUESTS.length){S.won=true;}
  }
  for(const g of GOATS){g.x+=Math.cos(g.dir)*14*dt;g.y+=Math.sin(g.dir)*9*dt;
    if(Math.random()<dt*.08)g.dir=Math.random()*6.28;
    g.x=Math.max(200,Math.min(WORLD.w-200,g.x));g.y=Math.max(500,Math.min(WORLD.h-200,g.y));}
}
function drawQuestBeacon(c,tgt,t){
  const pulse=1+Math.sin(t*3)*.12;
  const g=c.createRadialGradient(tgt.x,tgt.y,10,tgt.x,tgt.y,210*pulse);
  g.addColorStop(0,'rgba(255,220,120,.5)');g.addColorStop(1,'rgba(255,220,120,0)');
  c.fillStyle=g;c.beginPath();c.arc(tgt.x,tgt.y,210*pulse,0,7);c.fill();
  c.strokeStyle='#ffdf8a';c.lineWidth=4;c.setLineDash([14,12]);c.lineDashOffset=-t*40;
  c.beginPath();c.arc(tgt.x,tgt.y,120*pulse,0,7);c.stroke();c.setLineDash([]);
  const by=tgt.y-300+Math.sin(t*2.4)*14;
  c.fillStyle='#c43a2e';c.beginPath();c.moveTo(tgt.x,by+44);c.lineTo(tgt.x-24,by);c.lineTo(tgt.x+24,by);c.closePath();c.fill();
  c.fillStyle='#fff3d0';c.beginPath();c.arc(tgt.x,by-16,17,0,7);c.fill();
  c.fillStyle='#8a5a10';c.font='bold 24px Georgia';c.textAlign='center';c.fillText('!',tgt.x,by-8);
}
function panel(c,x,y,w,h){const g=c.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,'rgba(74,44,18,.88)');g.addColorStop(1,'rgba(38,22,9,.9)');
  c.fillStyle=g;rr(c,x,y,w,h,16);c.fill();
  c.strokeStyle='rgba(255,214,140,.8)';c.lineWidth=2;rr(c,x,y,w,h,16);c.stroke();
  c.strokeStyle='rgba(255,214,140,.28)';c.lineWidth=1.4;rr(c,x+5,y+5,w-10,h-10,12);c.stroke();}
function coinIcon(c,x,y){c.fillStyle='#f2c84a';c.beginPath();c.arc(x,y,11,0,7);c.fill();
  c.strokeStyle='#c4922e';c.lineWidth=2.6;c.stroke();
  c.fillStyle='#a8741a';c.font='bold 13px Georgia';c.textAlign='center';c.fillText('S',x,y+4.6);c.textAlign='left';}
function dropIcon(c,x,y){c.fillStyle='#5fb8d8';c.beginPath();c.moveTo(x,y-13);
  c.quadraticCurveTo(x+10,y+2,x+8,y+7);c.quadraticCurveTo(x,y+15,x-8,y+7);
  c.quadraticCurveTo(x-10,y+2,x,y-13);c.fill();
  c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(x-3,y+4,2.6,0,7);c.fill();}
function bellIcon(c,x,y){c.fillStyle='#f2c84a';c.beginPath();c.moveTo(x-10,y+9);
  c.quadraticCurveTo(x-9,y-8,x,y-11);c.quadraticCurveTo(x+9,y-8,x+10,y+9);c.closePath();c.fill();
  c.fillStyle='#c4922e';rr(c,x-12,y+8,24,4.4,2);c.fill();
  c.beginPath();c.arc(x,y+15,3.6,0,7);c.fill();}
function silkIcon(c,x,y){c.fillStyle='#b03a5b';rr(c,x-13,y-9,26,18,6);c.fill();
  c.fillStyle='#e8b84a';rr(c,x-3.4,y-9,6.8,18,2);c.fill();}
function wrap(c,text,x,y,maxW,lh){const words=text.split(' ');let line='',yy=y;
  for(const wd of words){const test=line?line+' '+wd:wd;
    if(c.measureText(test).width>maxW&&line){c.fillText(line,x,yy);line=wd;yy+=lh;}else line=test;}
  if(line)c.fillText(line,x,yy);return yy;}
function drawHUD(c,t){
  // quest tracker
  panel(c,22,22,430,172);c.textAlign='left';
  c.fillStyle='#e8b84a';c.font='bold 17px Georgia';
  c.fillText('☾  SILK & SAND',42,54);
  if(S.quest<QUESTS.length){const q=QUESTS[S.quest],tgt=questTarget();
    const dist=Math.round(Math.hypot(P.x-tgt.x,P.y-tgt.y)/10);
    c.fillStyle='#fff3d0';c.font='bold 22px Georgia';c.fillText('◆ '+q.title,42,88);
    c.fillStyle='#f2ddae';c.font='16px Georgia';
    wrap(c,q.text,42,114,392,21);
    c.fillStyle='#ffdf8a';c.font='bold 16px Georgia';
    c.fillText('→ '+tgt.name+'  ·  '+dist+' m',42,182);
  } else {c.fillStyle='#fff3d0';c.font='bold 22px Georgia';c.fillText('◆ All roads open. Courier of the Crescent!',42,96);}
  // quest progress pips
  for(let i=0;i<QUESTS.length;i++){const px=352+i*18,py=47;
    c.fillStyle=i<S.quest?'#7ab86a':i===S.quest?'#ffdf8a':'rgba(255,233,189,.3)';
    c.save();c.translate(px,py);c.rotate(Math.PI/4);c.fillRect(-5,-5,10,10);c.restore();}
  // resources with drawn icons
  panel(c,22,206,430,52);c.font='bold 19px Georgia';c.fillStyle='#ffe9bd';c.textAlign='left';
  coinIcon(c,52,232);c.fillText(S.coins,70,239);
  dropIcon(c,142,232);c.fillText(S.water,160,239);
  bellIcon(c,204,230);c.fillText(S.bells+' / 1',222,239);
  silkIcon(c,292,232);c.fillText(S.relics+' / '+RELICS.length,312,239);
  c.fillStyle='#ffdf8a';c.font='bold 16px Georgia';
  c.fillText(P.mounted?'◆ riding':'◇ on foot',372,239);
  // sun clock
  const sx=W-372,sy=52;c.strokeStyle='rgba(255,230,170,.6)';c.lineWidth=3;
  c.beginPath();c.arc(sx,sy,34,Math.PI,7);c.stroke();
  const a=Math.PI+S.day*Math.PI;
  c.fillStyle=S.day<.72?'#ffd84a':'#e8ecf2';c.beginPath();
  c.arc(sx+Math.cos(a)*34,sy+Math.sin(a)*34,11,0,7);c.fill();
  c.fillStyle='#ffe9bd';c.font='bold 15px Georgia';c.textAlign='center';
  c.fillText(S.day<.5?'morning':S.day<.72?'afternoon':'dusk',sx,sy+24);
  drawMinimap(c,t);
  if(S.msgT>0){panel(c,W/2-430,H-118,860,62);c.fillStyle='#fff3d0';
    c.font='19px Georgia';c.textAlign='center';wrap(c,S.msg,W/2,H-82,820,24);}
  // compass arrow to quest
  const tgt=questTarget();
  if(tgt&&S.started){const ang=Math.atan2(tgt.y-P.y,tgt.x-P.x);
    c.save();c.translate(W/2,64);c.rotate(ang);
    c.fillStyle='rgba(196,58,46,.92)';c.beginPath();
    c.moveTo(34,0);c.lineTo(-16,-15);c.lineTo(-6,0);c.lineTo(-16,15);c.closePath();c.fill();
    c.restore();c.fillStyle='#ffe9bd';c.font='bold 14px Georgia';c.textAlign='center';
    c.fillText('quest',W/2,104);}
}
function drawMinimap(c,t){
  const mw=286,mh=204,mx=W-mw-22,my=96,sx=mw/WORLD.w,sy=mh/WORLD.h;
  panel(c,mx-8,my-30,mw+16,mh+44);
  c.fillStyle='#ffe9bd';c.font='bold 15px Georgia';c.textAlign='left';
  c.fillText('MAP — CRESCENT ROADS (M)',mx,my-10);
  const g=c.createLinearGradient(mx,my,mx+mw,my+mh);
  g.addColorStop(0,'#e8c078');g.addColorStop(1,'#d9a85e');
  c.fillStyle=g;rr(c,mx,my,mw,mh,10);c.fill();c.save();rr(c,mx,my,mw,mh,10);c.clip();
  c.fillStyle='#f4ecd8';c.beginPath();c.ellipse(mx+3560*sx,my+2050*sy,520*sx,360*sy,.3,0,7);c.fill();
  c.fillStyle='#7ab86a';for(const [x,y,r] of [[900,900,360],[1780,1500,430],[520,2380,340]]){
    c.beginPath();c.ellipse(mx+x*sx,my+y*sy,r*sx,r*sy*.72,0,0,7);c.fill();}
  c.fillStyle='#4fa8c8';crescentPath(c,mx+1780*sx,my+1500*sy,348*sx,244*sy,-.42);c.fill('evenodd');
  c.strokeStyle='#8a5c34';c.lineWidth=5;c.beginPath();
  ROUTE.forEach((l,i)=>i?c.lineTo(mx+l.x*sx,my+l.y*sy):c.moveTo(mx+l.x*sx,my+l.y*sy));c.stroke();
  c.strokeStyle='#f7e3ae';c.lineWidth=2;c.setLineDash([6,5]);c.stroke();c.setLineDash([]);
  for(const l of LANDMARKS){c.fillStyle='#5a3410';c.beginPath();
    c.arc(mx+l.x*sx,my+l.y*sy,5,0,7);c.fill();
    c.fillStyle='#fff3d0';c.font='11px Georgia';c.fillText(l.icon,mx+l.x*sx-5,my+l.y*sy-8);}
  const tgt=questTarget();
  if(tgt){c.strokeStyle='#c43a2e';c.lineWidth=3;c.beginPath();
    c.arc(mx+tgt.x*sx,my+tgt.y*sy,11+Math.sin(t*4)*3,0,7);c.stroke();}
  c.fillStyle='#c43a2e';c.beginPath();c.arc(mx+P.x*sx,my+P.y*sy,6,0,7);c.fill();
  c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.restore();
}
function drawFullMap(c,t){
  c.fillStyle='rgba(24,14,6,.78)';c.fillRect(0,0,W,H);
  const mw=Math.min(W-220,1040),mh=mw*WORLD.h/WORLD.w,mx=(W-mw)/2,my=(H-mh)/2+16;
  const sx=mw/WORLD.w,sy=mh/WORLD.h;
  c.fillStyle='#efdcb2';rr(c,mx-26,my-58,mw+52,mh+96,22);c.fill();
  c.strokeStyle='#8a5c34';c.lineWidth=4;rr(c,mx-26,my-58,mw+52,mh+96,22);c.stroke();
  c.fillStyle='#5a3410';c.font='bold 34px Georgia';c.textAlign='center';
  c.fillText('☾  Map of the Crescent Roads  ☾',W/2,my-18);
  const g=c.createLinearGradient(mx,my,mx+mw,my+mh);
  g.addColorStop(0,'#e8c078');g.addColorStop(1,'#d9a85e');
  c.fillStyle=g;rr(c,mx,my,mw,mh,14);c.fill();c.save();rr(c,mx,my,mw,mh,14);c.clip();
  c.fillStyle='#9a6a4a';c.beginPath();c.moveTo(mx,my+330*sy);
  for(let i=0;i<=26;i++)c.lineTo(mx+i*175*sx,my+(330-((i*73)%130)-90)*sy);
  c.lineTo(mx+mw,my+330*sy);c.closePath();c.fill();
  c.fillStyle='#f4ecd8';c.beginPath();c.ellipse(mx+3560*sx,my+2050*sy,520*sx,360*sy,.3,0,7);c.fill();
  c.fillStyle='#7ab86a';for(const [x,y,r] of [[900,900,360],[1780,1500,430],[520,2380,340],[1180,1980,300]]){
    c.beginPath();c.ellipse(mx+x*sx,my+y*sy,r*sx,r*sy*.72,0,0,7);c.fill();}
  c.strokeStyle='#4fa8c8';c.lineWidth=9;c.lineCap='round';c.beginPath();
  c.moveTo(mx+1620*sx,my+1420*sy);
  c.bezierCurveTo(mx+1300*sx,my+1200*sy,mx+1150*sx,my+1080*sy,mx+980*sx,my+960*sy);c.stroke();
  c.fillStyle='#4fa8c8';crescentPath(c,mx+1780*sx,my+1500*sy,348*sx,244*sy,-.42);c.fill('evenodd');
  c.strokeStyle='rgba(138,92,52,.8)';c.lineWidth=10;c.beginPath();
  ROUTE.forEach((l,i)=>i?c.lineTo(mx+l.x*sx,my+l.y*sy):c.moveTo(mx+l.x*sx,my+l.y*sy));c.stroke();
  c.strokeStyle='#f7e3ae';c.lineWidth=3;c.setLineDash([12,9]);c.stroke();c.setLineDash([]);
  c.restore();
  for(const l of LANDMARKS){const lx=mx+l.x*sx,ly=my+l.y*sy;
    c.fillStyle='#5a3410';c.beginPath();c.arc(lx,ly,7,0,7);c.fill();
    c.fillStyle='#fff3d0';c.beginPath();c.arc(lx,ly,4,0,7);c.fill();
    c.fillStyle='#4a2c10';c.font='bold 17px Georgia';c.textAlign='center';
    c.fillText(l.icon+' '+l.name,lx,ly-16);}
  const tgt=questTarget();
  if(tgt){c.strokeStyle='#c43a2e';c.lineWidth=4;c.beginPath();
    c.arc(mx+tgt.x*sx,my+tgt.y*sy,22+Math.sin(t*4)*5,0,7);c.stroke();
    c.fillStyle='#c43a2e';c.font='bold 19px Georgia';
    c.fillText('◆ quest: '+QUESTS[S.quest].title,mx+tgt.x*sx,my+tgt.y*sy+46);}
  c.fillStyle='#c43a2e';c.beginPath();c.arc(mx+P.x*sx,my+P.y*sy,10,0,7);c.fill();
  c.strokeStyle='#fff';c.lineWidth=3;c.stroke();
  c.fillStyle='#5a3410';c.font='bold 17px Georgia';c.fillText('you are here',mx+P.x*sx,my+P.y*sy+34);
  // compass rose
  c.save();c.translate(mx+mw-56,my+64);c.fillStyle='#8a5c34';
  for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.beginPath();
    c.moveTo(0,-40);c.lineTo(8,0);c.lineTo(-8,0);c.closePath();c.fill();}
  c.fillStyle='#5a3410';c.font='bold 20px Georgia';c.fillText('N',0,-50);c.restore();
  c.fillStyle='#5a3410';c.font='17px Georgia';
  c.fillText('Dashed line: the caravan route · M or click to close',W/2,my+mh+30);
}
function drawStart(c,t){
  const g=c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'rgba(30,16,40,.55)');g.addColorStop(.55,'rgba(60,28,10,.25)');g.addColorStop(1,'rgba(30,16,6,.72)');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  c.textAlign='center';
  c.fillStyle='#ffdf8a';c.font='bold 30px Georgia';
  c.fillText('☾  A  C A R A V A N   C O U R I E R   A D V E N T U R E  ☾',W/2,H*.20);
  c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=18;c.shadowOffsetY=5;
  c.fillStyle='#fff3d0';c.font='bold 104px Georgia';c.fillText('SILK & SAND',W/2,H*.335);
  c.font='italic 44px Georgia';c.fillStyle='#ffe0a0';
  c.fillText('— The Crescent Roads —',W/2,H*.41);c.shadowBlur=0;c.shadowOffsetY=0;
  panel(c,W/2-470,H*.47,940,196);
  c.fillStyle='#f7e8c8';c.font='21px Georgia';
  wrap(c,'Cross a living desert on foot or by camel: nine landmarks, one caravan route, five quests. '+
    'Deliver the letter, fill the water skins, light the beacon, find the lost bell of Loulan — '+
    'and hang it in the Pagoda of Nine Winds before dusk.',W/2,H*.47+48,860,30);
  c.fillStyle='#ffdf8a';c.font='bold 20px Georgia';
  c.fillText('WASD walk · Shift run · E mount / talk · M map · Space ring bell · Click waypoint',W/2,H*.47+162);
  const bw=460,bx=W/2-bw/2,by=H*.76;
  c.fillStyle='#c43a2e';rr(c,bx,by,bw,72,36);c.fill();
  c.strokeStyle='#ffdf8a';c.lineWidth=3;rr(c,bx,by,bw,72,36);c.stroke();
  c.fillStyle='#fff3d0';c.font='bold 30px Georgia';
  c.fillText('▶  BEGIN THE CROSSING',W/2,by+47);
}
function drawWin(c,t){
  c.fillStyle='rgba(24,14,40,.62)';c.fillRect(0,0,W,H);c.textAlign='center';
  c.fillStyle='#ffdf8a';c.font='bold 76px Georgia';
  c.fillText('🔔  THE BELL RINGS AGAIN',W/2,H*.36);
  c.fillStyle='#fff3d0';c.font='26px Georgia';
  wrap(c,'Nine winds carry the sound across the Crescent Roads. Caravans turn toward the light. '+
    'You crossed the desert, courier — coins earned: '+S.coins+'.',W/2,H*.46,900,36);
  c.font='bold 22px Georgia';c.fillStyle='#ffdf8a';
  c.fillText('Refresh the page to ride again',W/2,H*.62);
  for(let i=0;i<90;i++){const x=(i*167+t*60*(1+i%3))%W,y=(i*211+t*90)%H;
    c.fillStyle=['#e86a8a','#f2c84a','#7ab8e8','#7ab86a'][i%4];
    c.save();c.translate(x,y);c.rotate(t*3+i);c.fillRect(-6,-3,12,6);c.restore();}
}
function draw(t){
  DAY=S.day;T=t;
  const cam=camera(),c=ctx;
  c.save();c.translate(-cam.x,-cam.y);
  drawTerrain(c,cam,t);drawRoad(c);
  const tgt=questTarget(); if(tgt&&S.started)drawQuestBeacon(c,tgt,t);
  if(S.waypoint){c.strokeStyle='#fff3d0';c.lineWidth=3;c.setLineDash([8,8]);
    c.beginPath();c.moveTo(P.x,P.y);c.lineTo(S.waypoint.x,S.waypoint.y);c.stroke();c.setLineDash([]);
    c.fillStyle='#c43a2e';c.beginPath();c.arc(S.waypoint.x,S.waypoint.y,10+Math.sin(t*5)*3,0,7);c.fill();}
  drawDecor(c,cam,t,false);
  for(const lm of [...LANDMARKS].sort((a,b)=>a.y-b.y)) drawLandmark(c,lm,t);
  drawDecor(c,cam,t,true);
  for(const n of NPCS) if(n.x>cam.x-80&&n.x<cam.x+cam.w+80&&n.y>cam.y-80&&n.y<cam.y+cam.h+80){
    person(c,n.x,n.y,n.color,t,false,1,.95);
    c.font='bold 15px Georgia';c.textAlign='center';
    const tw=c.measureText(n.name).width;
    c.fillStyle='rgba(43,26,10,.7)';rr(c,n.x-tw/2-9,n.y-84,tw+18,24,12);c.fill();
    c.fillStyle='#ffe9bd';c.fillText(n.name,n.x,n.y-67);}
  for(const g of GOATS){shadow(c,g.x,g.y+14,24,7);
    c.fillStyle='#e8e0d0';c.beginPath();c.ellipse(g.x,g.y,24,14,0,0,7);c.fill();
    c.beginPath();c.ellipse(g.x+26,g.y-10,11,8,.4,0,7);c.fill();
    c.strokeStyle='#8a7a62';c.lineWidth=3;c.beginPath();
    c.moveTo(g.x+22,g.y-16);c.quadraticCurveTo(g.x+16,g.y-28,g.x+24,g.y-30);c.stroke();
    c.strokeStyle='#c8bca4';c.lineWidth=5;
    for(const lx of [-14,12]){c.beginPath();c.moveTo(g.x+lx,g.y+8);c.lineTo(g.x+lx,g.y+22);c.stroke();}}
  // birds
  c.strokeStyle='rgba(60,40,30,.75)';c.lineWidth=3;
  for(let i=0;i<9;i++){const bx=cam.x+((i*331+t*46)%(cam.w+200))-100,
      by=cam.y+90+((i*97)%260)+Math.sin(t*2+i)*12,fl=Math.sin(t*9+i)*7;
    c.beginPath();c.moveTo(bx-15,by+fl);c.quadraticCurveTo(bx,by-7,bx,by);
    c.quadraticCurveTo(bx,by-7,bx+15,by+fl);c.stroke();}
  if(P.mounted) camel(c,P.x,P.y,t,P.walk,P.face,true);
  else { camel(c,CAMEL.x,CAMEL.y,t,false,CAMEL.face,false);
    if(Math.hypot(P.x-CAMEL.x,P.y-CAMEL.y)<110){c.font='bold 19px Georgia';c.textAlign='center';
      c.fillStyle='rgba(43,26,10,.85)';rr(c,CAMEL.x-92,CAMEL.y-168,184,36,18);c.fill();
      c.fillStyle='#ffdf8a';c.fillText('E — mount camel 🐪',CAMEL.x,CAMEL.y-144);}
    person(c,P.x,P.y,'#2a6f8a',t,P.walk,P.face,1.08); }
  if(S.bellFx>0){c.strokeStyle=`rgba(255,220,130,${S.bellFx})`;c.lineWidth=5;
    for(let i=1;i<4;i++){c.beginPath();c.arc(P.x,P.y-30,(1-S.bellFx)*260*i/2.2,0,7);c.stroke();}}
  // drifting sand
  c.fillStyle='rgba(255,232,180,.35)';
  for(let i=0;i<70;i++){const x=cam.x+((i*197+t*130)%(cam.w+60))-30,
      y=cam.y+((i*149+Math.sin(t+i)*30)%cam.h);
    c.beginPath();c.ellipse(x,y,16,2.4,.12,0,7);c.fill();}
  c.restore();
  // day tint + vignette
  const dusk=Math.max(0,S.day-.62)/.38;
  // warm sun wash by day, amber-to-violet dusk with early stars
  const sunX=W*(.12+S.day*.76),sunY=H*.16;
  const sg=c.createRadialGradient(sunX,sunY,10,sunX,sunY,H*.85);
  sg.addColorStop(0,dusk>0?'rgba(255,150,70,.34)':'rgba(255,240,190,.30)');
  sg.addColorStop(1,'rgba(255,200,120,0)');
  c.fillStyle=sg;c.fillRect(0,0,W,H);
  if(dusk>0){const dg=c.createLinearGradient(0,0,0,H);
    dg.addColorStop(0,`rgba(52,26,84,${dusk*.42})`);
    dg.addColorStop(.62,`rgba(120,44,64,${dusk*.26})`);
    dg.addColorStop(1,`rgba(255,140,60,${dusk*.14})`);
    c.fillStyle=dg;c.fillRect(0,0,W,H);
    for(let i=0;i<110;i++){const x=(i*173)%W,y=(i*97)%(H*.55);
      c.fillStyle=`rgba(255,248,225,${dusk*(.35+.6*Math.abs(Math.sin(t*1.8+i)))})`;
      c.beginPath();c.arc(x,y,i%7?1.6:2.6,0,7);c.fill();}
    // crescent moon rising
    c.fillStyle=`rgba(255,244,205,${dusk})`;c.beginPath();
    c.arc(W*.86,H*.13,26,0,7);c.arc(W*.86+13,H*.13-7,22,0,7);
    c.fill('evenodd');}
  const vg=c.createRadialGradient(W/2,H/2,H*.42,W/2,H/2,H*.95);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(40,18,4,.38)');
  c.fillStyle=vg;c.fillRect(0,0,W,H);
  if(S.started)drawHUD(c,t);
  if(S.map)drawFullMap(c,t);
  if(!S.started)drawStart(c,t);
  if(S.won)drawWin(c,t);
}
// screenshot beats: ?shot=1..4 (also handy for play-testing)
const shot=new URLSearchParams(location.search).get('shot');
if(shot){S.started=true;
  if(shot==='1'){P.x=500;P.y=2490;CAMEL.x=700;CAMEL.y=2520;CAMEL.face=-1;S.quest=0;S.day=.3;S.camOff={x:-150,y:-40};}
  if(shot==='2'){P.x=1990;P.y=1760;S.camOff={x:-90,y:-30};P.mounted=true;P.walk=true;P.face=1;S.quest=2;S.coins=50;S.water=3;S.relics=2;S.day=.42;
    say('Crescent Moon Lake — skins filled. North to the beacon!');}
  if(shot==='3'){P.x=1780;P.y=1500;S.quest=2;S.map=true;S.day=.4;}
  if(shot==='4'){P.x=3210;P.y=1060;P.mounted=true;P.walk=true;P.face=1;S.quest=4;S.coins=150;S.bells=1;S.relics=5;S.day=.88;S.camOff={x:90,y:-190};RELICS.forEach(r=>r.got=true);
    say('✓ Bronze on bronze — the lost bell is found. +60 coins');}
}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  update(dt,now/1000);draw(now/1000);requestAnimationFrame(frame);}
requestAnimationFrame(frame);
