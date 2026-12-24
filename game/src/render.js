// render.js — all painting: terrain, roads, landmarks, people, camel, light.
'use strict';
let DAY=.32,T=0; // set by main.js each frame; drives lantern/window glow
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function shadow(c,x,y,rx,ry){c.fillStyle='rgba(70,35,8,.28)';c.beginPath();
  c.ellipse(x+rx*.35,y,rx,ry,-.18,0,7);c.fill();}
function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,2,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,'rgba(255,180,80,0)');
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
function lantern(c,x,y,s,t,ph){const sw=Math.sin(t*2.2+ph)*3*s;
  c.strokeStyle='rgba(60,35,15,.8)';c.lineWidth=2;c.beginPath();
  c.moveTo(x,y-16*s);c.lineTo(x+sw,y);c.stroke();
  if(DAY>.55)glow(c,x+sw,y+9*s,44*s,'rgba(255,190,90,.55)');
  c.fillStyle='#c43a2e';c.beginPath();c.ellipse(x+sw,y+9*s,9*s,11*s,0,0,7);c.fill();
  c.fillStyle='#ffd98a';c.beginPath();c.ellipse(x+sw,y+9*s,4.5*s,7*s,0,0,7);c.fill();
  c.fillStyle='#8a5a10';rr(c,x+sw-6*s,y-3*s,12*s,4*s,2);c.fill();
  c.strokeStyle='#e8b84a';c.lineWidth=2;c.beginPath();
  c.moveTo(x+sw,y+20*s);c.lineTo(x+sw,y+30*s);c.stroke();}
function flag(c,x,y,s,col,t,ph){c.strokeStyle='#6a4a22';c.lineWidth=3*s;
  c.beginPath();c.moveTo(x,y);c.lineTo(x,y-46*s);c.stroke();
  const w=Math.sin(t*5+ph)*5*s;c.fillStyle=col;c.beginPath();
  c.moveTo(x,y-46*s);c.quadraticCurveTo(x+20*s,y-44*s+w,x+36*s,y-38*s+w);
  c.quadraticCurveTo(x+18*s,y-34*s+w,x,y-30*s);c.closePath();c.fill();}

// true crescent: outer ellipse minus offset inner ellipse (even-odd)
function crescentPath(c,cx,cy,rx,ry,rot){
  c.save();c.translate(cx,cy);c.rotate(rot);c.beginPath();
  c.ellipse(0,0,rx,ry,0,0,7);
  c.ellipse(rx*.42,-ry*.24,rx*.84,ry*.86,0,0,7);
  c.restore();}
function drawLake(c,t){
  // wet sand rim
  crescentPath(c,1780,1500,368,262,-.42);
  c.fillStyle='rgba(196,150,88,.85)';c.fill('evenodd');
  crescentPath(c,1780,1500,348,244,-.42);
  const lg=c.createLinearGradient(1460,1280,2050,1720);
  lg.addColorStop(0,'#aee8f5');lg.addColorStop(.45,'#4fb2d4');lg.addColorStop(1,'#1f6f9e');
  c.fillStyle=lg;c.fill('evenodd');
  // inner shore highlight + outer rim light
  c.save();c.translate(1780,1500);c.rotate(-.42);
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=3.5;
  c.beginPath();c.ellipse(146,-59,292,210,0,Math.PI*.55,Math.PI*1.55);c.stroke();
  c.strokeStyle='rgba(255,244,200,.7)';
  c.beginPath();c.ellipse(0,0,348,244,0,Math.PI*.62,Math.PI*1.62);c.stroke();
  // ripples following the crescent curve
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=3;c.lineCap='round';
  for(let i=0;i<9;i++){const a=Math.PI*(.68+i*.115),r=318-Math.sin(i*2.1)*26;
    const x=Math.cos(a)*r,y=Math.sin(a)*r*.70,drift=Math.sin(t*1.6+i*1.7)*9;
    c.beginPath();c.moveTo(x-34+drift,y);
    c.quadraticCurveTo(x+drift,y+8,x+34+drift,y);c.stroke();}
  // sparkles
  for(let i=0;i<16;i++){const a=Math.PI*(.66+((i*37)%90)/100),r=250+((i*53)%80);
    const x=Math.cos(a)*r,y=Math.sin(a)*r*.70,s=3+((i*29)%5)*(0.7+0.3*Math.sin(t*3+i*2));
    c.fillStyle='rgba(255,255,255,.9)';c.beginPath();
    c.moveTo(x,y-s*2);c.lineTo(x+s*.6,y);c.lineTo(x,y+s*2);c.lineTo(x-s*.6,y);c.closePath();c.fill();}
  c.restore();
  // reeds along the inner shore
  c.strokeStyle='#3e8a4a';c.lineWidth=3;c.lineCap='round';
  for(let i=0;i<26;i++){const a=Math.PI*(.62+i*.038);
    const x=1780+Math.cos(a-.42)*300,y=1500+Math.sin(a-.42)*205;
    for(let b=-1;b<2;b++){c.beginPath();c.moveTo(x+b*5,y);
      c.quadraticCurveTo(x+b*8+Math.sin(t*2+i)*3,y-24,x+b*11,y-40-((i*13)%18));c.stroke();}
    if(i%4===0){c.fillStyle='#8a5a30';c.beginPath();
      c.ellipse(x,y-42,4,10,0,0,7);c.fill();}}
}

function drawTerrain(c,cam,t){
  const g=c.createLinearGradient(0,0,WORLD.w,WORLD.h);
  g.addColorStop(0,'#eec987');g.addColorStop(.45,'#e2b46e');g.addColorStop(.75,'#eac07e');g.addColorStop(1,'#dda95f');
  c.fillStyle=g;c.fillRect(cam.x-60,cam.y-60,cam.w+120,cam.h+120);
  // broad warm/cool sand patches
  for(let i=0;i<26;i++){const x=(i*613)%WORLD.w,y=(i*389)%WORLD.h;
    if(x<cam.x-420||x>cam.x+cam.w+420||y<cam.y-320||y>cam.y+cam.h+320)continue;
    const pg=c.createRadialGradient(x,y,20,x,y,380);
    pg.addColorStop(0,i%2?'rgba(255,224,160,.20)':'rgba(196,132,62,.16)');
    pg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=pg;
    c.beginPath();c.ellipse(x,y,380,240,i,0,7);c.fill();}
  // dune crest arcs — sparse, soft
  DECOR.dunes.forEach((d,i)=>{ if(i%3)return;
    if(d.x<cam.x-320||d.x>cam.x+cam.w+320||d.y<cam.y-320||d.y>cam.y+cam.h+320)return;
    c.save();c.translate(d.x,d.y);c.rotate(d.a);
    c.strokeStyle='rgba(186,126,54,.16)';c.lineWidth=13;c.lineCap='round';
    c.beginPath();c.ellipse(0,0,d.r,d.r*.34,0,Math.PI*1.12,Math.PI*1.88);c.stroke();
    c.strokeStyle='rgba(255,236,182,.34)';c.lineWidth=5;
    c.beginPath();c.ellipse(0,-8,d.r,d.r*.34,0,Math.PI*1.16,Math.PI*1.84);c.stroke();c.restore(); });
  // salt flats with cracked polygons
  c.fillStyle='#f6efdc';c.beginPath();c.ellipse(3560,2050,520,360,.3,0,7);c.fill();
  c.strokeStyle='rgba(190,170,140,.55)';c.lineWidth=2;
  for(let i=0;i<12;i++){c.beginPath();c.ellipse(3560,2050,60+i*36,40+i*26,.3,0,7);c.stroke();}
  c.strokeStyle='rgba(205,190,160,.7)';
  for(let i=0;i<22;i++){const a=i*2.4,x=3560+Math.cos(a)*(90+(i*67)%360),y=2050+Math.sin(a)*(60+(i*47)%240);
    c.beginPath();c.moveTo(x-34,y);c.lineTo(x,y-16);c.lineTo(x+36,y+4);c.lineTo(x+4,y+22);c.closePath();c.stroke();}
  // oasis grass
  for(const [x,y,r] of [[900,900,360],[1780,1500,450],[520,2380,350],[1180,1980,310]]){
    const gg=c.createRadialGradient(x,y,40,x,y,r);
    gg.addColorStop(0,'rgba(92,158,78,.88)');gg.addColorStop(.65,'rgba(112,168,84,.55)');gg.addColorStop(1,'rgba(112,168,84,0)');
    c.fillStyle=gg;c.beginPath();c.ellipse(x,y,r,r*.72,0,0,7);c.fill(); }
  // river from lake to oasis, with banks
  c.lineCap='round';
  c.strokeStyle='rgba(196,150,88,.8)';c.lineWidth=46;c.beginPath();c.moveTo(1560,1380);
  c.bezierCurveTo(1300,1200,1150,1080,980,960);c.stroke();
  const rg=c.createLinearGradient(980,960,1560,1380);
  rg.addColorStop(0,'#7cc8e2');rg.addColorStop(1,'#2f86b2');
  c.strokeStyle=rg;c.lineWidth=34;c.beginPath();c.moveTo(1560,1380);
  c.bezierCurveTo(1300,1200,1150,1080,980,960);c.stroke();
  c.strokeStyle='rgba(220,248,255,.8)';c.lineWidth=8;c.setLineDash([42,58]);
  c.lineDashOffset=-t*70;c.beginPath();c.moveTo(1552,1372);
  c.bezierCurveTo(1292,1192,1142,1072,972,952);c.stroke();c.setLineDash([]);
  drawLake(c,t);
  // north mountains — two ridges
  for(const [base,col,snow] of [[392,'#b0825e',0],[330,'#8f6042',1]]){
    for(let i=0;i<26;i++){const x=i*175-60,h=(base===330?150:105)+((i*73)%(base===330?130:80));
      const mg=c.createLinearGradient(x,base-h,x+190,base);
      mg.addColorStop(0,col);mg.addColorStop(1,'#6e4630');
      c.fillStyle=mg;c.beginPath();
      c.moveTo(x,base);c.lineTo(x+95,base-h);c.lineTo(x+190,base);c.closePath();c.fill();
      c.fillStyle='rgba(255,220,180,.28)';c.beginPath();
      c.moveTo(x+95,base-h);c.lineTo(x+190,base);c.lineTo(x+95,base);c.closePath();c.fill();
      if(snow){c.fillStyle='rgba(255,248,236,.95)';c.beginPath();
        c.moveTo(x+70,base-h+44);c.lineTo(x+95,base-h);c.lineTo(x+120,base-h+44);
        c.lineTo(x+104,base-h+30);c.lineTo(x+95,base-h+46);c.lineTo(x+85,base-h+30);c.closePath();c.fill();}}}
  // red canyon — stratified mesas
  for(let i=0;i<9;i++){const x=1740+i*98,y=2400+Math.sin(i*1.7)*84,h=150-((i*37)%60);
    shadow(c,x+60,y+h,86,16);
    const cg=c.createLinearGradient(x,y,x,y+h);
    cg.addColorStop(0,'#c46a42');cg.addColorStop(1,'#8a4026');
    c.fillStyle=cg;rr(c,x,y,126,h,16);c.fill();
    for(let s=1;s<5;s++){c.fillStyle=s%2?'rgba(255,196,150,.35)':'rgba(110,48,28,.35)';
      rr(c,x+4,y+s*h/5,118,9,4);c.fill();}
    c.fillStyle='#e09a68';rr(c,x-4,y-8,134,24,11);c.fill();}
}
function drawRoad(c){
  c.lineCap='round';c.lineJoin='round';
  const pts=[{x:300,y:2620},...ROUTE,{x:3750,y:640}];
  const path=()=>{c.beginPath();c.moveTo(pts[0].x,pts[0].y);
    for(let i=1;i<pts.length-1;i++){const mx=(pts[i].x+pts[i+1].x)/2,my=(pts[i].y+pts[i+1].y)/2;
      c.quadraticCurveTo(pts[i].x,pts[i].y,mx,my);}c.stroke();};
  c.strokeStyle='rgba(150,98,50,.5)';c.lineWidth=50;path();
  c.strokeStyle='rgba(214,168,104,.85)';c.lineWidth=38;path();
  c.strokeStyle='rgba(160,105,55,.55)';c.lineWidth=3;
  c.save();c.translate(0,-17);path();c.restore();
  c.save();c.translate(0,17);path();c.restore();
  c.strokeStyle='#fff0c0';c.lineWidth=5;c.setLineDash([26,20]);path();c.setLineDash([]);
  // milestone stones
  for(let i=0;i<ROUTE.length-1;i++){const a=ROUTE[i],b=ROUTE[i+1];
    for(let k=1;k<4;k++){const x=a.x+(b.x-a.x)*k/4+26,y=a.y+(b.y-a.y)*k/4+30;
      shadow(c,x,y+12,18,6);c.fillStyle='#c9b48c';
      rr(c,x-10,y-26,20,38,7);c.fill();c.fillStyle='#a83a2e';
      c.beginPath();c.arc(x,y-14,5,0,7);c.fill();}}
}
function palm(c,x,y,s,t,ph){ shadow(c,x+10*s,y+5*s,30*s,9*s);
  c.strokeStyle='#7a5230';c.lineWidth=8*s;c.lineCap='round';c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(x+9*s,y-44*s,x+22*s,y-82*s);c.stroke();
  c.strokeStyle='rgba(90,58,32,.7)';c.lineWidth=2.4*s;
  for(let i=1;i<5;i++){c.beginPath();c.moveTo(x+i*4*s-4*s,y-i*17*s);
    c.lineTo(x+i*4*s+5*s,y-i*17*s);c.stroke();}
  for(let i=0;i<9;i++){const a=i/9*6.28+Math.sin(t*1.3+ph)*.06;
    c.strokeStyle=i%2?'#2f7a42':'#439653';c.lineWidth=5.5*s;
    c.beginPath();c.moveTo(x+22*s,y-82*s);
    c.quadraticCurveTo(x+22*s+Math.cos(a)*40*s,y-82*s+Math.sin(a)*15*s-16*s,
      x+22*s+Math.cos(a)*66*s,y-82*s+Math.sin(a)*32*s+18*s);c.stroke();}
  c.fillStyle='#d98a2a';
  for(const [dx,dy] of [[12,-72],[30,-70],[21,-62]]){
    c.beginPath();c.arc(x+dx*s,y+dy*s,6.5*s,0,7);c.fill();} }
function apricot(c,x,y,s,t,ph){shadow(c,x+8*s,y+4*s,34*s,10*s);
  c.strokeStyle='#6a4630';c.lineWidth=9*s;c.lineCap='round';
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4*s,y-34*s,x,y-58*s);c.stroke();
  c.lineWidth=6*s;c.beginPath();c.moveTo(x,y-44*s);c.lineTo(x-30*s,y-70*s);
  c.moveTo(x,y-48*s);c.lineTo(x+32*s,y-74*s);c.stroke();
  for(const [dx,dy,r,col] of [[0,-96,46,'#4a9a52'],[-38,-76,34,'#57ab5e'],[38,-78,36,'#3f8f4c'],[0,-70,38,'#63b868']]){
    c.fillStyle=col;c.beginPath();c.arc(x+dx*s,y+dy*s,r*s,0,7);c.fill();}
  c.fillStyle='#f2a83a';
  for(let i=0;i<14;i++){const a=i*2.4+ph;c.beginPath();
    c.arc(x+Math.cos(a)*44*s,y-84*s+Math.sin(a)*30*s,5*s,0,7);c.fill();}}
function building(c,x,y,w,h,wall,roof){ shadow(c,x,y+h*.56,w*.66,15);
  // side shade + front
  c.fillStyle='rgba(120,80,45,.35)';rr(c,x-w/2+10,y-h/2+8,w,h,6);c.fill();
  const wg=c.createLinearGradient(x-w/2,y-h/2,x+w/2,y+h/2);
  wg.addColorStop(0,wall);wg.addColorStop(1,'#d9bc8a');
  c.fillStyle=wg;rr(c,x-w/2,y-h/2,w,h,6);c.fill();
  c.strokeStyle='rgba(140,100,60,.4)';c.lineWidth=2;
  for(let i=1;i<4;i++){c.beginPath();c.moveTo(x-w/2+6,y-h/2+i*h/4);
    c.lineTo(x+w/2-6,y-h/2+i*h/4);c.stroke();}
  // tiled roof
  const rg=c.createLinearGradient(x,y-h/2-38,x,y-h/2);
  rg.addColorStop(0,roof);rg.addColorStop(1,'rgba(60,25,15,.85)');
  c.fillStyle=rg;c.beginPath();c.moveTo(x-w/2-16,y-h/2+2);
  c.quadraticCurveTo(x,y-h/2-46,x+w/2+16,y-h/2+2);
  c.quadraticCurveTo(x,y-h/2-14,x-w/2-16,y-h/2+2);c.fill();
  c.strokeStyle='rgba(255,220,190,.35)';c.lineWidth=2;
  for(let i=-4;i<5;i++){c.beginPath();c.moveTo(x+i*w/9,y-h/2-30+Math.abs(i)*3);
    c.lineTo(x+i*w/8.2,y-h/2-2);c.stroke();}
  c.fillStyle='#e8b84a';c.beginPath();c.arc(x,y-h/2-40,6,0,7);c.fill();
  // arched door + glowing lattice windows
  c.fillStyle='#4a2c14';c.beginPath();c.moveTo(x-13,y+h/2);c.lineTo(x-13,y+h/2-30);
  c.arc(x,y+h/2-30,13,Math.PI,0);c.lineTo(x+13,y+h/2);c.closePath();c.fill();
  c.fillStyle='#e8b84a';c.beginPath();c.arc(x+7,y+h/2-18,3,0,7);c.fill();
  for(const s of [-1,1]){const wx=x+s*(w/2-30);
    if(DAY>.55)glow(c,wx,y-4,34,'rgba(255,200,100,.5)');
    c.fillStyle=DAY>.55?'#ffe2a0':'#ffd98a';rr(c,wx-10,y-18,20,28,4);c.fill();
    c.strokeStyle='#7a5230';c.lineWidth=2.4;rr(c,wx-10,y-18,20,28,4);c.stroke();
    c.beginPath();c.moveTo(wx,y-18);c.lineTo(wx,y+10);
    c.moveTo(wx-10,y-4);c.lineTo(wx+10,y-4);c.stroke();} }
function tent(c,x,y,s,color){ shadow(c,x,y+17*s,48*s,11*s);
  const tg=c.createLinearGradient(x-46*s,y,x+46*s,y);
  tg.addColorStop(0,color);tg.addColorStop(1,'#c8a878');
  c.fillStyle=tg;c.beginPath();c.moveTo(x-48*s,y+19*s);
  c.quadraticCurveTo(x-20*s,y-30*s,x,y-46*s);
  c.quadraticCurveTo(x+20*s,y-30*s,x+48*s,y+19*s);c.closePath();c.fill();
  c.strokeStyle='rgba(150,105,60,.55)';c.lineWidth=2.4*s;
  for(const f of [-.62,-.3,.3,.62]){c.beginPath();c.moveTo(x+f*46*s,y+19*s);
    c.quadraticCurveTo(x+f*22*s,y-24*s,x,y-46*s);c.stroke();}
  c.fillStyle='#b03a5b';rr(c,x-48*s,y+10*s,96*s,9*s,4*s);c.fill();
  c.fillStyle='#3a2410';c.beginPath();c.moveTo(x-13*s,y+19*s);
  c.quadraticCurveTo(x,y-16*s,x+13*s,y+19*s);c.closePath();c.fill();
  flag(c,x,y-44*s,s,'#c43a2e',T,x); }
function drawLandmark(c,lm,t){
  const {x,y}=lm;
  if(lm.kind==='caravanserai'){
    // courtyard walls with brick courses
    c.strokeStyle='#a87a48';c.lineWidth=22;rr(c,x-232,y-172,464,344,26);c.stroke();
    c.strokeStyle='rgba(255,226,180,.5)';c.lineWidth=4;rr(c,x-232,y-172,464,344,26);c.stroke();
    c.strokeStyle='rgba(110,72,38,.45)';c.lineWidth=2;
    for(let i=0;i<16;i++){c.beginPath();c.moveTo(x-232+i*31,y-184);c.lineTo(x-232+i*31,y-160);
      c.moveTo(x-232+i*31,y+160);c.lineTo(x-232+i*31,y+184);c.stroke();}
    for(const [dx,dy] of [[-232,-172],[232,-172],[-232,172],[232,172]]){
      shadow(c,x+dx,y+dy+34,50,13);
      c.fillStyle='#bd8f56';c.beginPath();c.arc(x+dx,y+dy,44,0,7);c.fill();
      c.fillStyle='#9a6c3c';c.beginPath();c.arc(x+dx,y+dy,33,0,7);c.fill();
      c.fillStyle='#a83a2e';c.beginPath();c.moveTo(x+dx-40,y+dy-14);
      c.quadraticCurveTo(x+dx,y+dy-76,x+dx+40,y+dy-14);
      c.quadraticCurveTo(x+dx,y+dy-30,x+dx-40,y+dy-14);c.fill();
      flag(c,x+dx,y+dy-58,.8,'#e8b84a',t,dx+dy);}
    building(c,x-96,y-62,176,112,'#eed6a6','#a83a2e');
    building(c,x+112,y+42,144,98,'#f2e0b4','#2a6f8a');
    tent(c,x+96,y-96,1,'#f4e8cc');tent(c,x-146,y+94,.9,'#e0ba84');
    // gate arch + lanterns + crates
    c.fillStyle='#7a4a22';rr(c,x-52,y+146,104,34,9);c.fill();
    c.fillStyle='#3a2410';c.beginPath();c.moveTo(x-24,y+180);c.lineTo(x-24,y+158);
    c.arc(x,y+158,24,Math.PI,0);c.lineTo(x+24,y+180);c.closePath();c.fill();
    lantern(c,x-70,y+128,1,t,1);lantern(c,x+70,y+128,1,t,3);
    for(const [dx,dy,col] of [[-180,30,'#b03a5b'],[-152,44,'#2a6f8a'],[176,-30,'#7a4a9a']]){
      shadow(c,x+dx,y+dy+16,26,8);c.fillStyle=col;rr(c,x+dx-22,y+dy-16,44,32,7);c.fill();
      c.strokeStyle='rgba(255,230,180,.7)';c.lineWidth=2.4;
      c.beginPath();c.moveTo(x+dx-22,y+dy);c.lineTo(x+dx+22,y+dy);c.stroke();}
  } else if(lm.kind==='market'){
    const cols=['#c43a5b','#2a8a7a','#e08a2a','#5b4a9a','#c4622a','#2a6fa8'];
    // bunting strings
    for(let r=0;r<3;r++){const y0=y-196+r*16;
      c.strokeStyle='rgba(90,55,25,.75)';c.lineWidth=2.4;c.beginPath();
      c.moveTo(x-280,y0);c.quadraticCurveTo(x,y0+44,x+280,y0);c.stroke();
      for(let i=0;i<13;i++){const f=i/12,bx=x-280+f*560,
          by=y0+Math.sin(f*Math.PI)*40;
        c.fillStyle=cols[(i+r)%6];c.beginPath();c.moveTo(bx-13,by);
        c.lineTo(bx+13,by);c.lineTo(bx,by+28);c.closePath();c.fill();}}
    for(let i=0;i<9;i++){const sx=x-212+(i%3)*204,sy=y-116+Math.floor(i/3)*132;
      shadow(c,sx,sy+40,70,13);
      c.fillStyle='#8a6238';rr(c,sx-58,sy-4,116,46,5);c.fill();
      c.fillStyle=cols[i%6];rr(c,sx-58,sy+26,116,16,4);c.fill();
      // striped canopy with scalloped edge
      for(let s=0;s<6;s++){c.fillStyle=s%2?'#f7ecd2':cols[i%6];
        c.beginPath();c.moveTo(sx-68+s*22.6,sy-6);c.lineTo(sx-42,sy-62);
        c.lineTo(sx-68+(s+1)*22.6,sy-6);c.closePath();c.fill();}
      c.fillStyle=cols[i%6];
      for(let s=0;s<7;s++){c.beginPath();c.arc(sx-60+s*20,sy-4,10,0,Math.PI);c.fill();}
      c.fillStyle='#e8b84a';c.beginPath();c.arc(sx-42,sy-66,6,0,7);c.fill();
      // spice cones + jars
      for(let b=0;b<4;b++){const bx=sx-40+b*26;
        c.fillStyle=cols[(i+b+2)%6];c.beginPath();
        c.moveTo(bx-11,sy+22);c.lineTo(bx,sy+2);c.lineTo(bx+11,sy+22);c.closePath();c.fill();
        c.fillStyle='rgba(255,255,255,.35)';c.beginPath();
        c.moveTo(bx,sy+2);c.lineTo(bx+11,sy+22);c.lineTo(bx,sy+22);c.closePath();c.fill();}
      lantern(c,sx+58,sy-34,.85,t,i*1.7);}
    // rugs + barrels
    for(const [dx,dy,col] of [[-120,196,'#b03a5b'],[60,210,'#2a6f8a'],[190,180,'#c4622a']]){
      c.save();c.translate(x+dx,y+dy);c.rotate(dx/300);
      c.fillStyle=col;rr(c,-56,-24,112,48,6);c.fill();
      c.strokeStyle='#f2ddae';c.lineWidth=3;rr(c,-46,-15,92,30,4);c.stroke();
      c.fillStyle='#f2ddae';c.beginPath();c.moveTo(0,-12);c.lineTo(14,0);
      c.lineTo(0,12);c.lineTo(-14,0);c.closePath();c.fill();c.restore();}
  } else if(lm.kind==='beacon'){
    shadow(c,x,y+118,122,24);
    const bg=c.createLinearGradient(x-84,y,x+84,y);
    bg.addColorStop(0,'#b08a62');bg.addColorStop(.55,'#96754f');bg.addColorStop(1,'#755636');
    c.fillStyle=bg;c.beginPath();c.moveTo(x-84,y+116);c.lineTo(x-48,y-152);
    c.lineTo(x+48,y-152);c.lineTo(x+84,y+116);c.closePath();c.fill();
    c.strokeStyle='rgba(80,52,30,.55)';c.lineWidth=3;
    for(let i=0;i<8;i++){const yy=y+86-i*32,w=78-i*4.4;
      c.beginPath();c.moveTo(x-w,yy);c.lineTo(x+w,yy);c.stroke();
      for(let b=0;b<4;b++){const bx=x-w+((i*37+b*43)%(w*2));
        c.beginPath();c.moveTo(bx,yy);c.lineTo(bx,yy-30);c.stroke();}}
    // door, window, banner, stairs
    c.fillStyle='#3a2410';c.beginPath();c.moveTo(x-17,y+116);c.lineTo(x-17,y+66);
    c.arc(x,y+66,17,Math.PI,0);c.lineTo(x+17,y+116);c.closePath();c.fill();
    if(DAY>.5)glow(c,x,y-58,40,'rgba(255,200,100,.55)');
    c.fillStyle='#ffe2a0';rr(c,x-11,y-76,22,32,9);c.fill();
    c.strokeStyle='#5a3a1c';c.lineWidth=2.4;rr(c,x-11,y-76,22,32,9);c.stroke();
    c.fillStyle='#a83a2e';c.beginPath();c.moveTo(x+30,y-140);
    c.lineTo(x+62,y-132+Math.sin(t*4)*4);c.lineTo(x+30,y-104);c.closePath();c.fill();
    c.fillStyle='#c9b48c';
    for(let i=0;i<5;i++)rr(c,x-96-i*4,y+116-i*15,34,13,4),c.fill();
    c.fillStyle='#6a4a2c';rr(c,x-66,y-182,132,36,7);c.fill();
    c.fillStyle='#4a3018';rr(c,x-52,y-196,104,20,6);c.fill();
    const fl=1+Math.sin(t*9)*.13;
    glow(c,x,y-222,150*fl,'rgba(255,170,70,.75)');
    for(const [dx,h,col] of [[0,96,'#ff9a3a'],[-16,72,'#ffb84a'],[17,66,'#ff8a2e'],[0,54,'#ffe9a0']]){
      c.fillStyle=col;c.beginPath();c.moveTo(x+dx,y-196-h*fl);
      c.quadraticCurveTo(x+dx+26,y-220,x+dx,y-192);
      c.quadraticCurveTo(x+dx-26,y-220,x+dx,y-196-h*fl);c.fill();}
    // embers + smoke
    for(let i=0;i<14;i++){const ey=y-230-((t*46+i*37)%170),
        ex=x+Math.sin(t*2+i*2.2)*30+((i*23)%40-20);
      c.fillStyle=`rgba(255,${150+(i*7)%80},60,${.85-((t*46+i*37)%170)/200})`;
      c.beginPath();c.arc(ex,ey,3.2,0,7);c.fill();}
    c.fillStyle='rgba(125,118,112,.38)';
    for(let i=0;i<6;i++){c.beginPath();
      c.arc(x+Math.sin(t*.7+i)*28+i*11,y-330-i*46,20+i*9,0,7);c.fill();}
    lantern(c,x-96,y+84,1,t,2);lantern(c,x+96,y+84,1,t,5);
  } else if(lm.kind==='ruins'){
    // broken colonnade with varied heights
    const heights=[210,150,235,96,190,240,128,205];
    heights.forEach((h,i)=>{const cx=x-224+i*64;
      shadow(c,cx,y+78,34,10);
      const cg=c.createLinearGradient(cx-18,y,cx+18,y);
      cg.addColorStop(0,'#e6d6b2');cg.addColorStop(1,'#b89a6e');
      c.fillStyle=cg;rr(c,cx-18,y+72-h,36,h,4);c.fill();
      c.strokeStyle='rgba(140,115,80,.6)';c.lineWidth=2.2;
      for(const f of [-9,0,9]){c.beginPath();c.moveTo(cx+f,y+68-h);
        c.lineTo(cx+f,y+66);c.stroke();}
      c.fillStyle='#cdb488';rr(c,cx-26,y+60-h,52,17,3);c.fill();
      rr(c,cx-26,y+58,52,17,3);c.fill();
      if(i===3){c.fillStyle='#e6d6b2';c.beginPath();
        c.moveTo(cx-18,y+72-h);c.lineTo(cx-4,y+52-h);c.lineTo(cx+10,y+70-h);
        c.lineTo(cx+18,y+56-h);c.lineTo(cx+18,y+72-h);c.closePath();c.fill();}});
    // cracked architrave, tilted fallen piece
    c.fillStyle='#d3ba90';rr(c,x-258,y-196,516,34,6);c.fill();
    c.strokeStyle='rgba(120,92,58,.7)';c.lineWidth=2.4;
    for(let i=0;i<8;i++){c.beginPath();c.moveTo(x-240+i*66,y-196);
      c.lineTo(x-240+i*66,y-162);c.stroke();}
    c.save();c.translate(x+150,y+128);c.rotate(.22);
    c.fillStyle='#c9b48c';rr(c,-90,-16,180,32,6);c.fill();
    c.strokeStyle='rgba(120,92,58,.6)';
    for(let i=0;i<4;i++){c.beginPath();c.moveTo(-70+i*44,-16);c.lineTo(-70+i*44,16);c.stroke();}
    c.restore();
    // fallen bell, half-buried, glinting
    shadow(c,x-40,y+150,64,15);
    const bellG=c.createLinearGradient(x-90,y+70,x+10,y+150);
    bellG.addColorStop(0,'#7fae8e');bellG.addColorStop(.5,'#4f8266');bellG.addColorStop(1,'#33543f');
    c.fillStyle=bellG;c.beginPath();c.moveTo(x-88,y+148);
    c.quadraticCurveTo(x-84,y+84,x-40,y+76);
    c.quadraticCurveTo(x+4,y+84,x+8,y+148);c.closePath();c.fill();
    c.fillStyle='#2c4636';rr(c,x-94,y+140,108,16,7);c.fill();
    c.strokeStyle='rgba(230,255,240,.75)';c.lineWidth=4;c.beginPath();
    c.moveTo(x-72,y+140);c.quadraticCurveTo(x-68,y+96,x-44,y+86);c.stroke();
    if(Math.sin(t*2.4)>.55){c.fillStyle='rgba(255,255,255,.95)';
      const sx=x-58,sy=y+100;c.beginPath();c.moveTo(sx,sy-16);c.lineTo(sx+4,sy);
      c.lineTo(sx,sy+16);c.lineTo(sx-4,sy);c.closePath();c.fill();}
    for(let i=0;i<10;i++){c.fillStyle='#bfa678';c.beginPath();
      c.ellipse(x-240+i*52,y+128+((i*37)%54),28,14,i,0,7);c.fill();}
  } else if(lm.kind==='pagoda'){
    shadow(c,x,y+162,150,26);
    // stone terrace + stairs
    c.fillStyle='#a8916e';rr(c,x-158,y+128,316,42,10);c.fill();
    c.fillStyle='#c2aa80';rr(c,x-142,y+116,284,24,8);c.fill();
    c.fillStyle='#b39a72';
    for(let i=0;i<4;i++)rr(c,x-44+i*6,y+140+i*11,88-i*12,11,4),c.fill();
    const tiers=[[244,88],[208,82],[174,76],[140,70],[106,64]];
    let ty=y+122;
    tiers.forEach(([w,h],i)=>{ ty-=h;
      // walls with pillars + lattice window
      const wg=c.createLinearGradient(x-w/2,ty,x+w/2,ty);
      wg.addColorStop(0,i%2?'#b8452f':'#c24c34');wg.addColorStop(1,'#8a2f20');
      c.fillStyle=wg;rr(c,x-w/2,ty,w,h,5);c.fill();
      c.fillStyle='#f4e4bc';rr(c,x-w/2+18,ty+20,w-36,h-34,4);c.fill();
      c.fillStyle='#8a2f20';
      for(const f of [-.5,-.25,0,.25,.5])rr(c,x+f*(w-40)-5,ty+16,10,h-26,3),c.fill();
      if(DAY>.5)glow(c,x,ty+h/2+4,58,'rgba(255,196,96,.6)');
      c.fillStyle=DAY>.5?'#ffdf9a':'#ffd98a';rr(c,x-15,ty+24,30,38,12);c.fill();
      c.strokeStyle='#7a3a20';c.lineWidth=2.4;rr(c,x-15,ty+24,30,38,12);c.stroke();
      c.beginPath();c.moveTo(x,ty+24);c.lineTo(x,ty+62);c.stroke();
      // wide upturned tiled eave
      const ew=w/2+52;
      const eg=c.createLinearGradient(x,ty-40,x,ty+16);
      eg.addColorStop(0,'#4a5e78');eg.addColorStop(1,'#2c3a4e');
      c.fillStyle=eg;c.beginPath();
      c.moveTo(x-ew,ty-8);c.quadraticCurveTo(x-ew*.55,ty+14,x,ty+12);
      c.quadraticCurveTo(x+ew*.55,ty+14,x+ew,ty-8);
      c.quadraticCurveTo(x+ew*.6,ty-30,x,ty-38);
      c.quadraticCurveTo(x-ew*.6,ty-30,x-ew,ty-8);c.fill();
      c.strokeStyle='rgba(190,215,245,.35)';c.lineWidth=2;
      for(let k=-5;k<6;k++){c.beginPath();
        c.moveTo(x+k*ew/6.4,ty-30+Math.abs(k)*3.4);
        c.lineTo(x+k*ew/5.6,ty+9-Math.abs(k)*1.6);c.stroke();}
      c.fillStyle='#e8b84a';
      for(const s of [-1,1]){c.beginPath();
        c.arc(x+s*ew,ty-6+Math.sin(t*3+i+s)*2.4,7.5,0,7);c.fill();
        c.strokeStyle='#c4922e';c.lineWidth=2;c.beginPath();
        c.moveTo(x+s*ew,ty+2);c.lineTo(x+s*ew,ty+14);c.stroke();}
      lantern(c,x-w/2+6,ty+22,.9,t,i*2.1);
      lantern(c,x+w/2-6,ty+22,.9,t,i*2.1+3); });
    // finial: stacked rings + jewel
    c.strokeStyle='#e8b84a';c.lineWidth=5;c.beginPath();
    c.moveTo(x,ty-34);c.lineTo(x,ty-96);c.stroke();
    for(let i=0;i<3;i++){c.strokeStyle='#d8a83a';c.lineWidth=4;
      c.beginPath();c.ellipse(x,ty-52-i*15,16-i*3,6,0,0,7);c.stroke();}
    if(DAY>.5)glow(c,x,ty-108,64,'rgba(255,210,110,.7)');
    c.fillStyle='#f2c84a';c.beginPath();c.arc(x,ty-108,14,0,7);c.fill();
    c.fillStyle='#fff3d0';c.beginPath();c.arc(x-4,ty-113,5,0,7);c.fill();
    flag(c,x-170,y+120,1,'#c43a2e',t,1);flag(c,x+170,y+120,1,'#2a6f8a',t,4);
  } else if(lm.kind==='oasis'){
    building(c,x-70,y+44,156,104,'#f4e2b8','#2a7a5b');
    tent(c,x+138,y-34,.95,'#f7ecd2');
    apricot(c,x-190,y-40,1.1,t,1);apricot(c,x+190,y+70,.95,t,3);
    apricot(c,x-40,y-150,.85,t,5);
    const pg=c.createRadialGradient(x+30,y+128,10,x+30,y+128,160);
    pg.addColorStop(0,'#aee8f5');pg.addColorStop(1,'#2f86b2');
    c.fillStyle=pg;c.beginPath();c.ellipse(x+30,y+134,156,64,.18,0,7);c.fill();
    c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=3;
    for(let i=0;i<3;i++){c.beginPath();
      c.ellipse(x+30,y+134,110-i*30,42-i*12,.18,.5+Math.sin(t+i)*.2,2.7);c.stroke();}
    lantern(c,x-160,y+96,1,t,2);lantern(c,x+150,y+150,1,t,6);
  } else if(lm.kind==='lake'){
    tent(c,x-356,y+168,.92,'#f4e8cc');
    building(c,x+322,y+186,126,88,'#f2e0b4','#2a6f8a');
    // wooden jetty + sail boat on the crescent's lower horn
    c.fillStyle='#8a6238';rr(c,x-392,y+96,168,17,6);c.fill();
    c.strokeStyle='rgba(70,44,20,.6)';c.lineWidth=2.4;
    for(let i=0;i<6;i++){c.beginPath();c.moveTo(x-380+i*28,y+96);
      c.lineTo(x-380+i*28,y+113);c.stroke();}
    const bobY=Math.sin(t*1.8)*4;
    shadow(c,x-268,y+92+bobY,52,10);
    c.fillStyle='#c43a2e';c.beginPath();c.moveTo(x-322,y+66+bobY);
    c.lineTo(x-212,y+66+bobY);c.lineTo(x-236,y+94+bobY);c.lineTo(x-300,y+94+bobY);
    c.closePath();c.fill();
    c.fillStyle='#e8b84a';rr(c,x-322,y+60+bobY,110,9,4);c.fill();
    c.strokeStyle='#5a4020';c.lineWidth=4.4;c.beginPath();
    c.moveTo(x-268,y+66+bobY);c.lineTo(x-268,y-24+bobY);c.stroke();
    const sg=c.createLinearGradient(x-268,y-24,x-214,y+60);
    sg.addColorStop(0,'#fff6de');sg.addColorStop(1,'#ecd9ae');
    c.fillStyle=sg;c.beginPath();c.moveTo(x-268,y-24+bobY);
    c.quadraticCurveTo(x-222,y+18+bobY,x-216,y+60+bobY);
    c.lineTo(x-268,y+60+bobY);c.closePath();c.fill();
    c.fillStyle='#b03a5b';c.beginPath();c.arc(x-244,y+30+bobY,11,0,7);c.fill();
    flag(c,x-268,y-20+bobY,.75,'#c43a2e',t,2);
    lantern(c,x-392,y+70,1,t,1);lantern(c,x+250,y+120,1,t,4);
  } else if(lm.kind==='salt'){
    for(let i=0;i<8;i++){const sx=x-238+i*70,sy=y+92+((i*41)%92),sh=44+((i*29)%36);
      shadow(c,sx,sy+24,40,10);
      c.fillStyle='#ffffff';c.beginPath();c.moveTo(sx-38,sy+24);
      c.lineTo(sx,sy-sh);c.lineTo(sx+38,sy+24);c.closePath();c.fill();
      c.fillStyle='rgba(178,200,222,.75)';c.beginPath();c.moveTo(sx,sy-sh);
      c.lineTo(sx+38,sy+24);c.lineTo(sx,sy+24);c.closePath();c.fill();
      if(Math.sin(t*3+i*1.9)>.4){c.fillStyle='rgba(255,255,255,.95)';
        c.beginPath();c.arc(sx-10,sy-sh*.55,3.4,0,7);c.fill();}}
    tent(c,x-70,y-128,.92,'#eef2f4');
    building(c,x+150,y-96,116,82,'#f2ead8','#7a8a9a');
    // salt cart
    shadow(c,x+30,y+196,56,12);
    c.fillStyle='#8a6238';rr(c,x-24,y+150,108,34,6);c.fill();
    c.fillStyle='#ffffff';c.beginPath();c.moveTo(x-14,y+152);
    c.quadraticCurveTo(x+30,y+112,x+74,y+152);c.closePath();c.fill();
    c.fillStyle='#5a4020';
    for(const dx of [-8,64]){c.beginPath();c.arc(x+dx,y+192,17,0,7);c.fill();
      c.fillStyle='#c9b48c';c.beginPath();c.arc(x+dx,y+192,6,0,7);c.fill();
      c.fillStyle='#5a4020';}
  } else if(lm.kind==='canyon'){
    // rock arch over the pass
    shadow(c,x,y+150,190,22);
    const ag=c.createLinearGradient(x-200,y-160,x+200,y+140);
    ag.addColorStop(0,'#c46a42');ag.addColorStop(1,'#8a4026');
    c.fillStyle=ag;c.beginPath();
    c.moveTo(x-210,y+150);c.lineTo(x-196,y-60);
    c.quadraticCurveTo(x,y-190,x+196,y-60);c.lineTo(x+210,y+150);
    c.lineTo(x+118,y+150);c.lineTo(x+104,y-30);
    c.quadraticCurveTo(x,y-104,x-104,y-30);c.lineTo(x-118,y+150);
    c.closePath();c.fill();
    c.strokeStyle='rgba(255,196,150,.4)';c.lineWidth=7;
    for(let i=0;i<4;i++){c.beginPath();
      c.moveTo(x-202+i*6,y+60-i*52);
      c.quadraticCurveTo(x,y-118-i*20,x+202-i*6,y+60-i*52);c.stroke();}
    tent(c,x-40,y+96,1,'#ecc9a2');
    building(c,x+196,y+118,112,82,'#e0b284','#7a3a22');
    lantern(c,x-120,y+40,1,t,3);lantern(c,x+120,y+40,1,t,6);
    flag(c,x,y-168,1.1,'#e8b84a',t,2);
  }
  // name banner with end ribbons
  c.font='bold 25px Georgia';const tw=c.measureText(lm.name).width;
  const by=y-(lm.kind==='pagoda'?486:lm.kind==='beacon'?430:lm.kind==='canyon'?238:262);
  c.fillStyle='#a83a2e';
  for(const s of [-1,1]){c.beginPath();c.moveTo(x+s*(tw/2+16),by-26);
    c.lineTo(x+s*(tw/2+46),by-18);c.lineTo(x+s*(tw/2+34),by-8);
    c.lineTo(x+s*(tw/2+46),by+4);c.lineTo(x+s*(tw/2+16),by+12);c.closePath();c.fill();}
  const bg2=c.createLinearGradient(x,by-32,x,by+16);
  bg2.addColorStop(0,'rgba(74,44,18,.92)');bg2.addColorStop(1,'rgba(43,26,10,.92)');
  c.fillStyle=bg2;rr(c,x-tw/2-22,by-32,tw+44,48,24);c.fill();
  c.strokeStyle='rgba(255,214,140,.9)';c.lineWidth=2.2;rr(c,x-tw/2-22,by-32,tw+44,48,24);c.stroke();
  c.fillStyle='#ffe9bd';c.textAlign='center';c.fillText(lm.icon+'  '+lm.name,x,by+1);
}
function drawDecor(c,cam,t,palmsOnly){
  const vis=(x,y,m=170)=>x>cam.x-m&&x<cam.x+cam.w+m&&y>cam.y-m&&y<cam.y+cam.h+m;
  if(palmsOnly){for(const p of [...DECOR.palms].sort((a,b)=>a.y-b.y))
    if(vis(p.x,p.y))palm(c,p.x,p.y,p.s,t,p.ph);return;}
  for(const r of DECOR.rocks) if(vis(r.x,r.y)){shadow(c,r.x,r.y+6*r.s,21*r.s,6.5*r.s);
    const rg=c.createLinearGradient(r.x,r.y-10*r.s,r.x,r.y+10*r.s);
    rg.addColorStop(0,'#c8a878');rg.addColorStop(1,'#96754f');
    c.fillStyle=rg;c.beginPath();c.ellipse(r.x,r.y,14*r.s,9*r.s,r.ph,0,7);c.fill();
    c.fillStyle='rgba(255,240,210,.5)';c.beginPath();
    c.ellipse(r.x-4*r.s,r.y-4*r.s,8*r.s,4.6*r.s,r.ph,0,7);c.fill();}
  for(const s of DECOR.shrubs) if(vis(s.x,s.y)){
    for(let i=0;i<6;i++){c.fillStyle=i%2?'rgba(110,132,64,.9)':'rgba(132,152,76,.9)';
      c.beginPath();c.arc(s.x+Math.cos(i*1.05+s.ph)*13*s.s,
        s.y+Math.sin(i*1.05)*7*s.s-4,12*s.s,0,7);c.fill();}
    c.fillStyle='rgba(240,220,150,.8)';
    for(let i=0;i<3;i++){c.beginPath();
      c.arc(s.x+Math.cos(i*2.2+s.ph)*12*s.s,s.y-10*s.s,2.6,0,7);c.fill();}}
  for(const s of DECOR.grass) if(vis(s.x,s.y)){c.strokeStyle='rgba(62,142,66,.85)';
    c.lineWidth=2.6;c.lineCap='round';
    for(let i=-2;i<3;i++){c.beginPath();c.moveTo(s.x+i*4.4,s.y);
      c.quadraticCurveTo(s.x+i*6+Math.sin(t*2+s.ph)*3.4,s.y-14*s.s,
        s.x+i*8.4,s.y-22*s.s);c.stroke();}}
  const fc=['#e86a8a','#f2c84a','#ffffff','#c46ae8'];
  DECOR.flowers.forEach((f,i)=>{ if(!vis(f.x,f.y))return;
    c.fillStyle=fc[i%4];for(let p=0;p<5;p++){c.beginPath();
      c.arc(f.x+Math.cos(p*1.26)*5.4,f.y+Math.sin(p*1.26)*5.4,4.8,0,7);c.fill();}
    c.fillStyle='#f2a81e';c.beginPath();c.arc(f.x,f.y,3.6,0,7);c.fill(); });
  for(const k of DECOR.cacti) if(vis(k.x,k.y)){shadow(c,k.x,k.y+5,19*k.s,6*k.s);
    const cg=c.createLinearGradient(k.x-9*k.s,0,k.x+9*k.s,0);
    cg.addColorStop(0,'#4a8a56');cg.addColorStop(1,'#2f623c');
    c.fillStyle=cg;rr(c,k.x-9*k.s,k.y-62*k.s,18*k.s,64*k.s,9*k.s);c.fill();
    rr(c,k.x-26*k.s,k.y-46*k.s,12*k.s,28*k.s,6*k.s);c.fill();
    rr(c,k.x+14*k.s,k.y-36*k.s,12*k.s,24*k.s,6*k.s);c.fill();
    c.fillStyle='#e86a8a';c.beginPath();c.arc(k.x,k.y-64*k.s,5*k.s,0,7);c.fill();}
  // collectible relics: floating silk bundles with sparkle
  if(typeof RELICS!=='undefined')for(const r of RELICS){if(r.got||!vis(r.x,r.y))continue;
    const fy=r.y-16+Math.sin(t*2.4+r.ph)*6;
    glow(c,r.x,fy,52,'rgba(255,214,120,.65)');
    shadow(c,r.x,r.y+14,24,7);
    c.fillStyle='#b03a5b';rr(c,r.x-20,fy-13,40,26,9);c.fill();
    c.fillStyle='#e8b84a';rr(c,r.x-5,fy-13,10,26,3);c.fill();
    c.strokeStyle='rgba(255,240,200,.8)';c.lineWidth=2;
    c.beginPath();c.moveTo(r.x-20,fy);c.lineTo(r.x+20,fy);c.stroke();
    c.fillStyle='rgba(255,255,255,.95)';
    const sx=r.x+24,sy=fy-18;c.beginPath();c.moveTo(sx,sy-11);
    c.lineTo(sx+3,sy);c.lineTo(sx,sy+11);c.lineTo(sx-3,sy);c.closePath();c.fill();}
}
const HATS=['#c43a2e','#2a6f8a','#e08a2a','#5b4a9a','#2a7a5b','#b03a5b'];
function person(c,x,y,color,t,walk,face=1,scale=1,hat){
  const bob=walk?Math.abs(Math.sin(t*10))*4.4:Math.sin(t*2+x)*1.3;
  shadow(c,x,y+27*scale,21*scale,6.5*scale);
  c.save();c.translate(x,y-bob);c.scale(face*scale,scale);
  const leg=walk?Math.sin(t*10)*12:0;
  c.strokeStyle='#4a3420';c.lineWidth=8.4;c.lineCap='round';
  c.beginPath();c.moveTo(0,8);c.lineTo(leg,27);c.moveTo(0,8);c.lineTo(-leg,27);c.stroke();
  c.fillStyle='#3a2812';
  c.beginPath();c.ellipse(leg+3,28,7,4,0,0,7);c.ellipse(-leg+3,28,7,4,0,0,7);c.fill();
  // robe with gradient + trim
  const rg=c.createLinearGradient(-16,-24,16,16);
  rg.addColorStop(0,color);rg.addColorStop(1,'rgba(40,20,10,.55)');
  c.fillStyle=rg;c.beginPath();c.moveTo(-15,13);
  c.quadraticCurveTo(-17,-20,0,-25);c.quadraticCurveTo(17,-20,15,13);
  c.quadraticCurveTo(0,20,-15,13);c.fill();
  c.strokeStyle='rgba(255,230,180,.75)';c.lineWidth=2.4;
  c.beginPath();c.moveTo(0,-24);c.lineTo(0,14);c.stroke();
  c.fillStyle='#e8b84a';rr(c,-15,-4,30,7.4,3);c.fill();
  c.fillStyle='#c43a2e';c.beginPath();c.arc(0,0,3.6,0,7);c.fill();
  // satchel
  c.fillStyle='#8a5a30';rr(c,-24,-8,15,17,4);c.fill();
  c.fillStyle='#a87440';rr(c,-24,-8,15,7,3);c.fill();
  c.strokeStyle=color;c.lineWidth=8.4;
  c.beginPath();c.moveTo(11,-15);c.lineTo(21,3+(walk?-leg*.6:Math.sin(t*2+x)*2));c.stroke();
  c.beginPath();c.moveTo(-11,-15);c.lineTo(-20,3+(walk?leg*.6:0));c.stroke();
  c.fillStyle='#eeb98e';c.beginPath();c.arc(21,4+(walk?-leg*.6:0),4.6,0,7);c.fill();
  // head, face, hat with trailing scarf
  c.fillStyle='#eeb98e';c.beginPath();c.arc(0,-37,13.6,0,7);c.fill();
  c.fillStyle='rgba(232,140,110,.55)';
  c.beginPath();c.arc(8,-32,4.4,0,7);c.fill();
  c.fillStyle='#2a1c10';c.beginPath();c.arc(5.4,-37,2.1,0,7);c.fill();
  c.strokeStyle='#8a5a3a';c.lineWidth=1.8;c.beginPath();
  c.arc(6,-31,4,.3,2.2);c.stroke();
  const hc=hat||HATS[Math.abs(Math.round(x+y))%HATS.length];
  c.fillStyle=hc;c.beginPath();c.ellipse(0,-48,16,7.6,0,Math.PI,7);c.fill();
  rr(c,-17,-51,34,6.4,3);c.fill();
  c.fillStyle='#e8b84a';rr(c,-17,-47,34,3.4,2);c.fill();
  c.strokeStyle=hc;c.lineWidth=5.4;c.beginPath();c.moveTo(-14,-45);
  c.quadraticCurveTo(-28,-32+Math.sin(t*6+x)*4.4,-32,-13);c.stroke();
  c.restore();
}
function camel(c,x,y,t,walk,face=1,rider=false){
  const bob=walk?Math.abs(Math.sin(t*7))*4.6:Math.sin(t*1.6)*1.2;
  shadow(c,x,y+52,86,17);
  c.save();c.translate(x,y-bob);c.scale(face*1.34,1.34);
  c.lineCap='round';
  // far legs (darker), then near legs with knees + hooves
  const legDraw=(lx,ph,col)=>{const sw=walk?Math.sin(t*7+ph)*21:0,
      lift=walk?Math.max(0,Math.cos(t*7+ph))*9:0;
    c.strokeStyle=col;c.lineWidth=11;
    c.beginPath();c.moveTo(lx,6);
    c.quadraticCurveTo(lx+sw*.45,26-lift,lx+sw,46-lift);c.stroke();
    c.fillStyle='#6a4a28';c.beginPath();
    c.ellipse(lx+sw+4,48-lift,8,4.6,0,0,7);c.fill();};
  legDraw(-34,3.14,'#9a7444');legDraw(34,0,'#9a7444');
  // tail with tuft
  c.strokeStyle='#8a6238';c.lineWidth=6.4;c.beginPath();c.moveTo(-60,-18);
  c.quadraticCurveTo(-78,6+Math.sin(t*3)*5,-70,32);c.stroke();
  c.fillStyle='#5a4020';c.beginPath();c.ellipse(-70,40,6,11,.3,0,7);c.fill();
  // body
  const bg=c.createLinearGradient(0,-58,0,26);
  bg.addColorStop(0,'#d8ae72');bg.addColorStop(.6,'#c49a62');bg.addColorStop(1,'#a87c4a');
  c.fillStyle=bg;c.beginPath();c.ellipse(0,-10,62,32,0,0,7);c.fill();
  c.fillStyle='rgba(255,238,200,.22)';c.beginPath();
  c.ellipse(-4,12,40,13,0,0,7);c.fill();
  // two humps, clear of the saddle
  for(const hx of [-30,32]){const hg=c.createLinearGradient(hx,-66,hx,-24);
    hg.addColorStop(0,'#e0b87c');hg.addColorStop(1,'#b98a52');
    c.fillStyle=hg;c.beginPath();c.moveTo(hx-24,-28);
    c.quadraticCurveTo(hx-14,-64,hx,-66);
    c.quadraticCurveTo(hx+16,-64,hx+24,-28);
    c.quadraticCurveTo(hx,-18,hx-24,-28);c.fill();
    c.fillStyle='rgba(122,82,44,.75)';
    for(let i=0;i<5;i++){c.beginPath();
      c.ellipse(hx-10+i*5,-62+Math.abs(i-2)*3,3.4,6,(i-2)*.3,0,7);c.fill();}}
  // long S neck with throat shading + mane
  c.strokeStyle='#c49a62';c.lineWidth=27;c.beginPath();
  c.moveTo(48,-22);c.quadraticCurveTo(84,-46,88,-92);c.stroke();
  c.strokeStyle='rgba(255,238,200,.45)';c.lineWidth=10;c.beginPath();
  c.moveTo(56,-26);c.quadraticCurveTo(88,-50,94,-88);c.stroke();
  c.strokeStyle='rgba(122,82,44,.8)';c.lineWidth=6;c.beginPath();
  c.moveTo(42,-30);c.quadraticCurveTo(72,-56,76,-96);c.stroke();
  legDraw(-46,0,'#b98a52');legDraw(46,3.14,'#b98a52');
  // head: skull, long muzzle, nostril, mouth, eye, ears, forelock
  const hx=94,hy=-102,chew=Math.sin(t*2.6)*1.6;
  c.fillStyle='#cda26a';c.beginPath();c.ellipse(hx,hy,21,16,-.28,0,7);c.fill();
  const mg=c.createLinearGradient(hx,hy,hx+44,hy+16);
  mg.addColorStop(0,'#cda26a');mg.addColorStop(1,'#e2c08a');
  c.fillStyle=mg;c.beginPath();c.moveTo(hx+8,hy-12);
  c.quadraticCurveTo(hx+40,hy-6,hx+46,hy+6+chew);
  c.quadraticCurveTo(hx+42,hy+17+chew,hx+24,hy+16);
  c.quadraticCurveTo(hx+6,hy+14,hx+2,hy+2);c.closePath();c.fill();
  c.fillStyle='#8a6238';c.beginPath();
  c.ellipse(hx+40,hy+3+chew,4.6,3,.5,0,7);c.fill();
  c.strokeStyle='#7a5230';c.lineWidth=2.6;c.beginPath();
  c.moveTo(hx+44,hy+12+chew);c.quadraticCurveTo(hx+32,hy+17+chew,hx+22,hy+14);c.stroke();
  // eye with lashes + brow
  c.fillStyle='#fff8ec';c.beginPath();c.ellipse(hx+2,hy-5,6.4,5.4,0,0,7);c.fill();
  c.fillStyle='#2a1a0c';c.beginPath();c.arc(hx+3.4,hy-5,3.6,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(hx+4.6,hy-6.6,1.4,0,7);c.fill();
  c.strokeStyle='#4a3018';c.lineWidth=2.2;
  for(const a of [-.7,-.25,.2]){c.beginPath();
    c.moveTo(hx+2+Math.cos(a-1.9)*6,hy-5+Math.sin(a-1.9)*5.4);
    c.lineTo(hx+2+Math.cos(a-1.9)*9.6,hy-5+Math.sin(a-1.9)*8.6);c.stroke();}
  // ears + forelock tuft
  for(const [ex,ey,rot] of [[hx-14,hy-14,-.6],[hx-4,hy-18,-.2]]){
    c.fillStyle='#b98a52';c.beginPath();c.ellipse(ex,ey,6,11,rot,0,7);c.fill();
    c.fillStyle='#e8c8a0';c.beginPath();c.ellipse(ex,ey+1,3,7,rot,0,7);c.fill();}
  c.fillStyle='rgba(122,82,44,.9)';
  for(let i=0;i<5;i++){c.beginPath();
    c.ellipse(hx-8+i*5,hy-17+Math.abs(i-2)*2,3.6,7.4,(i-2)*.34,0,7);c.fill();}
  // bridle, tassels, bell
  c.strokeStyle='#a83a2e';c.lineWidth=4.4;c.beginPath();
  c.moveTo(hx+30,hy-8);c.quadraticCurveTo(hx+38,hy+4,hx+30,hy+15);c.stroke();
  c.beginPath();c.moveTo(hx+12,hy-13);c.quadraticCurveTo(hx+2,hy+2,hx+10,hy+14);c.stroke();
  c.strokeStyle='#e8b84a';c.lineWidth=3;c.beginPath();
  c.moveTo(hx+16,hy+13);c.quadraticCurveTo(hx-16,hy+34,hx-26,hy+58);c.stroke();
  for(let i=0;i<3;i++){c.fillStyle=['#c43a5b','#e8b84a','#2a8a7a'][i];
    c.beginPath();c.moveTo(hx+26+i*7,hy+14);
    c.lineTo(hx+30+i*7,hy+14);c.lineTo(hx+28+i*7,hy+27);c.closePath();c.fill();}
  const bellY=hy+62+Math.sin(t*7)*3;
  if(DAY>.5)glow(c,hx-26,bellY,40,'rgba(255,210,110,.55)');
  c.fillStyle='#f2c84a';c.beginPath();c.arc(hx-26,bellY,9,0,7);c.fill();
  c.fillStyle='#c4922e';rr(c,hx-35,bellY+3,18,4.4,2);c.fill();
  // saddle blanket between humps + side packs
  c.fillStyle='#8a2f4c';rr(c,-54,-38,26,36,10);c.fill();
  c.fillStyle='#2a6f8a';rr(c,38,-38,26,36,10);c.fill();
  c.strokeStyle='rgba(255,230,180,.8)';c.lineWidth=2.4;
  rr(c,-49,-32,16,24,6);c.stroke();rr(c,43,-32,16,24,6);c.stroke();
  c.fillStyle='#e8b84a';c.beginPath();c.arc(-41,-20,3.4,0,7);c.arc(51,-20,3.4,0,7);c.fill();
  const sg=c.createLinearGradient(-26,-58,26,-16);
  sg.addColorStop(0,'#c43a5b');sg.addColorStop(1,'#8a2f4c');
  c.fillStyle=sg;rr(c,-27,-56,54,40,9);c.fill();
  c.fillStyle='#e8b84a';
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(-20+i*13,-24);
    c.lineTo(-14+i*13,-35);c.lineTo(-8+i*13,-24);c.closePath();c.fill();}
  c.fillStyle='#f2ddae';c.beginPath();c.moveTo(0,-50);c.lineTo(9,-41);
  c.lineTo(0,-32);c.lineTo(-9,-41);c.closePath();c.fill();
  if(rider)person(c,0,-66,'#2a6f8a',t,false,1,.94,'#c43a2e');
  c.restore();
}
