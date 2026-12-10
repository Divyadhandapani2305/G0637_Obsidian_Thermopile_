(() => {
"use strict";

const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const $ = id => document.getElementById(id);
const keys = Object.create(null);

const LEVELS = [
  {
    name:"Calm Cut", time:100, leak:0.8, guards:2, gusts:[42], randomWind:false,
    taus:[55,60], doors:[[380,30,18,480],[640,30,18,480]],
    walls:[], embers:[[210,110],[520,420]], tokenLedges:[0,1],
    ledges:[[80,380,110,24],[420,138,110,24]]
  },
  {
    name:"Split Lanes", time:90, leak:2.0, guards:2, gusts:[24,48], randomWind:false,
    taus:[34,32], doors:[[520,30,18,220],[520,290,18,220]],
    walls:[[260,250,520,40]], embers:[[340,95],[340,445]],
    tokenLedges:[0,1], ledges:[[70,88,100,24],[70,428,100,24]]
  },
  {
    name:"Windstorm Quarry", time:85, leak:3.0, guards:3, gusts:[17,34,51], randomWind:true,
    taus:[32,29,35], doors:[[320,30,18,480],[610,30,18,480]],
    walls:[[430,170,100,28],[430,342,100,28]],
    embers:[[190,120],[470,270],[735,420]], tokenLedges:[0,1,2],
    ledges:[[70,390,110,24],[390,90,110,24],[700,390,110,24]]
  },
  {
    name:"Shattered Obsidian", time:82, leak:4.2, guards:2, gusts:[13,27,41,55], randomWind:true,
    taus:[27,25,29,26], doors:[[260,30,18,480],[470,30,18,480],[690,30,18,480]],
    walls:[[330,135,70,24],[540,365,70,24]],
    embers:[[155,115],[370,420],[575,115],[790,420]], tokenLedges:[0,1,2,3],
    ledges:[[65,380,100,24],[280,85,100,24],[500,380,100,24],[720,85,100,24]]
  },
  {
    name:"Obsidian Core", time:95, leak:5.0, guards:3, gusts:[11,22,33,44,55,66], randomWind:true,
    taus:[25,24,23,26], doors:[[220,30,18,480],[410,30,18,480],[600,30,18,480],[780,30,18,480]],
    walls:[[300,170,70,24],[500,345,70,24],[690,170,55,24]],
    embers:[[125,110],[315,425],[510,110],[700,425]], tokenLedges:[0,1,2,3],
    ledges:[[45,375,105,24],[245,80,105,24],[445,375,105,24],[650,80,105,24]]
  }
];

let levelIndex = 0;
let S = null;
let lastFrame = performance.now();
let gameState = "menu";
let muted = false;

function say(message, seconds = 2) {
  if (!S) return;
  S.message = message;
  S.messageTime = seconds;
  $("message").textContent = message;
}
function distance(a,b) { return Math.hypot(a.x-b.x,a.y-b.y); }
function rectHit(x,y,r,rect) {
  const nx = Math.max(rect.x,Math.min(x,rect.x+rect.w));
  const ny = Math.max(rect.y,Math.min(y,rect.y+rect.h));
  return (x-nx)**2 + (y-ny)**2 < r*r;
}
function activeSolids() {
  return S.walls.concat(S.doors.filter(d => !d.open));
}
function blocked(x,y,r=10) {
  return activeSolids().some(w => rectHit(x,y,r,w));
}
function tokenPosition(token) {
  if (token.state === "socket") return {x:token.thermo.x+28,y:token.thermo.y-3};
  return {x:token.x,y:token.y};
}
function tokenInThermo(thermo) {
  return S.tokens.some(token => token.state === "socket" && token.thermo === thermo);
}
function updateHud() {
  $("levelText").textContent = `${levelIndex+1} / ${LEVELS.length}`;
  $("timeText").textContent = `${Math.max(0,Math.ceil(S.time))}s`;
  $("doorText").textContent = `${S.doors.filter(d=>d.open).length} / ${S.doors.length}`;
  $("guardText").textContent = S.guards;
  $("carryText").textContent = S.player.carry ? "Carrying" : "Empty";
}
function showOverlay(title,text,buttonText) {
  $("overlayTitle").textContent = title;
  $("overlayText").textContent = text;
  $("overlayBtn").textContent = buttonText;
  $("overlay").classList.remove("hidden");
}
function hideOverlay() { $("overlay").classList.add("hidden"); }

function init(index) {
  levelIndex = Math.max(0,Math.min(LEVELS.length-1,index));
  const L = LEVELS[levelIndex];
  const thermos = L.embers.map((ember,i) => ({
    x:ember[0], y:ember[1]+42, emberIndex:i, doorIndex:i,
    stress:0, broken:0, active:false, harvestClock:0
  }));
  const ledges = L.ledges.map(r => ({x:r[0],y:r[1],w:r[2],h:r[3],guarded:false}));
  const tokens = L.tokenLedges.map((ledgeIndex,i) => {
    const ledge = ledges[ledgeIndex];
    return {x:ledge.x+ledge.w/2,y:ledge.y-8,state:"ledge",ledgeIndex,vx:0,vy:0,alpha:1,id:i};
  });
  S = {
    L, elapsed:0, time:L.time, over:null, reason:"", message:"", messageTime:0,
    player:{x:58,y:270,carry:null}, thermos, ledges, tokens,
    embers:L.embers.map((p,i)=>({x:p[0],y:p[1],tau:L.taus[i],temp:100})),
    doors:L.doors.map(d=>({x:d[0],y:d[1],w:d[2],h:d[3],power:0,open:false})),
    walls:[[0,0,W,30],[0,510,W,30],[0,0,30,H],[892,0,8,H],...L.walls].map(r=>({x:r[0],y:r[1],w:r[2],h:r[3]})),
    guards:L.guards, gustTimes:[...L.gusts], nextGust:L.gusts[0] ?? Infinity,
    gustWarning:false, gustFlash:0, particles:[], toneClock:0, lastWarningAt:-1
  };
  gameState = "playing";
  hideOverlay();
  say(`${L.name}: seat each token, hold Space by each thermopile, then reach the exit.`,4);
  updateHud();
}
function restart() { init(levelIndex); }
function burst(x,y,color) {
  for(let i=0;i<18;i++) S.particles.push({
    x,y,vx:(Math.random()-.5)*260,vy:(Math.random()-.5)*260,
    life:.65,maxLife:.65,color
  });
}
function interact() {
  if (gameState !== "playing" || S.over) return;
  const p = S.player;
  if (p.carry) {
    const target = S.thermos.filter(t=>!tokenInThermo(t)&&distance(p,t)<62)
      .sort((a,b)=>distance(p,a)-distance(p,b))[0];
    if (target) {
      const token=p.carry;
      token.state="socket"; token.thermo=target; token.ledgeIndex=-1;
      p.carry=null;
      tone(520,.12,"square",.07);
      say("Token seated. Harvest rate increased and stress rises faster.",2.5);
      updateHud();
    } else say("Move close to an empty thermopile socket to seat the token.",2);
    return;
  }
  const nearby=S.tokens.filter(t=>t.state==="ledge"||t.state==="socket")
    .sort((a,b)=>distance(p,tokenPosition(a))-distance(p,tokenPosition(b)))[0];
  if (nearby && distance(p,tokenPosition(nearby))<48) {
    nearby.state="carried"; nearby.thermo=null; p.carry=nearby;
    tone(700,.1,"triangle",.08);
    say("Token collected. It is protected while you carry it.",2);
    updateHud();
  } else say("Move close to a loose token and press E to collect it.",1.7);
}
function loseToken(token) {
  const pos=tokenPosition(token);
  token.x=pos.x; token.y=pos.y; token.state="lost";
  token.thermo=null; token.ledgeIndex=-1;
  token.vx=(Math.random()<.5?-1:1)*(180+Math.random()*90);
  token.vy=-90; token.alpha=1;
}
function respawnLostTokens() {
  // Lost tokens return to their original ledge after a short delay, so the level remains completable.
  for (const token of S.tokens) {
    if (token.state!=="lost") continue;
    token.respawn-=0; // keep this field explicit for clarity
    token.x+=token.vx*.016;
    token.y+=token.vy*.016;
    token.vy+=500*.016;
    token.alpha-=.018;
    if (token.alpha<=0 || token.y>H+25) {
      const ledge=S.ledges[token.id % S.ledges.length];
      token.x=ledge.x+ledge.w/2; token.y=ledge.y-8;
      token.state="ledge"; token.vx=0; token.vy=0; token.alpha=1;
      say("A lost token has returned to a ledge.",1.8);
    }
  }
}
function triggerGust() {
  S.gustFlash=.55;
  noise(.8,.2);
  const direction=Math.random()<.5?-1:1;
  let blown=0;
  for (const token of S.tokens) {
    if (token.state!=="ledge" && token.state!=="socket") continue;
    const ledge=S.ledges[token.ledgeIndex];
    if (ledge && !ledge.guarded) {
      loseToken(token);
      blown++;
    }
  }
  say(blown ? `Wind gust! ${blown} loose token(s) blown away. They will return.` : "Wind gust blocked by your windbreaks or carried tokens.",2.5);
  const next = S.gustTimes.length ? S.gustTimes.shift() : (S.L.randomWind ? S.elapsed+7+Math.random()*3 : Infinity);
  S.nextGust=next;
  S.gustWarning=false;
}
function placeWindbreakAt(x,y) {
  if (gameState!=="playing" || S.over) return;
  const ledge=S.ledges.find(l=>x>=l.x-10&&x<=l.x+l.w+10&&y>=l.y-10&&y<=l.y+l.h+10);
  if (!ledge) return;
  if (ledge.guarded) {ledge.guarded=false;S.guards++;say("Windbreak removed. One charge returned.",1.5);}
  else if (S.guards>0) {ledge.guarded=true;S.guards--;say("Windbreak placed on this ledge.",1.5);}
  else say("No windbreak charges left. Remove one to reuse it.",2);
  updateHud();
}
function finish(result,reason="") {
  if (S.over) return;
  S.over=result; S.reason=reason;
  if (result==="win") {
    tone(523,.22,"triangle",.11); setTimeout(()=>tone(659,.22,"triangle",.11),100);
    setTimeout(()=>tone(784,.3,"triangle",.11),200);
  } else { tone(300,.8,"sawtooth",.12,60); }
}
function update(dt) {
  if (!S) return;
  S.messageTime=Math.max(0,S.messageTime-dt);
  S.gustFlash=Math.max(0,S.gustFlash-dt);
  for (const part of S.particles) {
    part.x+=part.vx*dt; part.y+=part.vy*dt; part.life-=dt;
  }
  S.particles=S.particles.filter(p=>p.life>0);
  if (gameState!=="playing" || S.over) { updateHud(); return; }

  S.elapsed+=dt; S.time-=dt;
  const p=S.player, speed=155*dt;
  let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
  let dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  if(dx&&dy){dx*=Math.SQRT1_2;dy*=Math.SQRT1_2;}
  if(!blocked(p.x+dx*speed,p.y,10))p.x+=dx*speed;
  if(!blocked(p.x,p.y+dy*speed,10))p.y+=dy*speed;

  S.embers.forEach(e=>e.temp=20+80*Math.exp(-S.elapsed/e.tau));
  if(S.elapsed>=S.nextGust-1.7&&!S.gustWarning) {
    S.gustWarning=true;
    tone(440,.2,"square",.06);
    setTimeout(()=>tone(440,.2,"square",.05),260);
  }
  if(S.elapsed>=S.nextGust)triggerGust();
  respawnLostTokens();

  const nearby=S.thermos.filter(t=>distance(p,t)<62)
    .sort((a,b)=>distance(p,a)-distance(p,b))[0];
  for (const t of S.thermos) {
    const door=S.doors[t.doorIndex], ember=S.embers[t.emberIndex];
    if(t.broken>0)t.broken=Math.max(0,t.broken-dt);
    const gradient=ember.temp-20;
    const seated=tokenInThermo(t);
    const harvesting=keys[" "] && t===nearby && t.broken<=0 && !door.open && gradient>2;
    if(harvesting) {
      const multiplier=seated?1.8:1;
      door.power+=gradient*.25*multiplier*dt;
      t.stress+=gradient/80*18*(seated?1.4:1)*dt;
      t.active=true;
      t.harvestClock+=dt;
      if(t.harvestClock>.14){tone(160+gradient*3,.08,"sawtooth",.025);t.harvestClock=0;}
      if(t.stress>=100) {
        t.broken=3; t.stress=40; t.active=false;
        door.power=Math.max(0,door.power-15);
        burst(t.x,t.y,"#9ff"); noise(.35,.15); tone(900,.3,"square",.07,100);
        say("Cleavage plane shattered! This thermopile is offline for 3 seconds.",2.8);
      }
    } else {
      t.active=false;
      t.stress=Math.max(0,t.stress-14*dt);
    }
  }
  S.doors.forEach((door,i)=>{
    if(door.open)return;
    const thermo=S.thermos.find(t=>t.doorIndex===i);
    if(!thermo || !thermo.active)door.power=Math.max(0,door.power-S.L.leak*dt);
    if(door.power>=100) {
      door.power=100;door.open=true;
      burst(door.x+door.w/2,door.y+door.h/2,"#fc6");
      [392,523,659].forEach((f,j)=>setTimeout(()=>tone(f,.18,"triangle",.08),j*85));
      say(`Auxiliary door ${i+1} powered open!`,2);
    }
  });
  const allOpen=S.doors.every(d=>d.open);
  if(allOpen&&p.x>815&&p.y>220&&p.y<320)finish("win");
  if(S.time<=0)finish("lose","Time ran out");
  else if(S.doors.some((d,i)=>!d.open&&S.embers[i].temp-20<3))finish("lose","A cooling ember lost its useful heat before the door was powered");
  updateHud();
}

function rect(x,y,w,h,fill,stroke) {
  ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);
  if(stroke){ctx.strokeStyle=stroke;ctx.strokeRect(x+.5,y+.5,w,h);}
}
function draw() {
  const gradient=ctx.createLinearGradient(0,0,0,H);
  gradient.addColorStop(0,"#171522");gradient.addColorStop(1,"#090a10");
  ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
  for(let i=0;i<48;i++){
    const x=(i*173)%W,y=(i*97)%H;
    ctx.fillStyle="rgba(130,115,165,.07)";
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+40,y+10);ctx.lineTo(x+14,y+36);ctx.closePath();ctx.fill();
  }
  S.walls.forEach(w=>rect(w.x,w.y,w.w,w.h,"#1d1b27","#403b56"));
  // Windbreak ledges
  S.ledges.forEach(l=>{
    rect(l.x,l.y,l.w,l.h,"#282437",l.guarded?"#78e8ef":"#514b6b");
    if(l.guarded){
      ctx.save();ctx.strokeStyle="#70eaff";ctx.lineWidth=2;ctx.setLineDash([5,4]);
      ctx.strokeRect(l.x-5,l.y-5,l.w+10,l.h+10);ctx.setLineDash([]);ctx.restore();
    }
  });
  const allOpen=S.doors.every(d=>d.open);
  rect(820,230,60,80,allOpen?"rgba(80,255,170,.22)":"rgba(255,255,255,.04)",allOpen?"#70ffaa":"#5c5869");
  ctx.fillStyle=allOpen?"#8fffc4":"#8c8797";ctx.font="12px system-ui";ctx.textAlign="center";
  ctx.fillText(allOpen?"EXIT":"LOCKED",850,274);

  S.thermos.forEach(t=>{
    const ember=S.embers[t.emberIndex],heat=(ember.temp-20)/80;
    const glow=ctx.createRadialGradient(ember.x,ember.y,2,ember.x,ember.y,38);
    glow.addColorStop(0,`rgba(255,${Math.floor(120+heat*100)},40,${.25+heat*.65})`);
    glow.addColorStop(1,"rgba(255,60,0,0)");
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(ember.x,ember.y,38,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=`rgb(${Math.floor(120+heat*135)},${Math.floor(40+heat*60)},20)`;
    ctx.beginPath();ctx.arc(ember.x,ember.y,13,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#e7d8c8";ctx.font="11px system-ui";ctx.fillText(`${Math.round(ember.temp)}°`,ember.x,ember.y-21);
    ctx.strokeStyle=`rgba(255,160,60,${.18+heat*.45})`;ctx.beginPath();ctx.moveTo(ember.x,ember.y+13);ctx.lineTo(t.x,t.y-10);ctx.stroke();

    const broken=t.broken>0;
    ctx.fillStyle=broken?"#533":"#12303c";ctx.beginPath();
    ctx.moveTo(t.x-18,t.y+10);ctx.lineTo(t.x-10,t.y-10);ctx.lineTo(t.x+10,t.y-10);ctx.lineTo(t.x+18,t.y+10);ctx.closePath();ctx.fill();
    ctx.strokeStyle=t.active?"#8ff":"#4ab";ctx.stroke();
    if(broken){ctx.strokeStyle="#f88";ctx.beginPath();ctx.moveTo(t.x-8,t.y-8);ctx.lineTo(t.x+2,t.y);ctx.lineTo(t.x-3,t.y+9);ctx.stroke();}
    rect(t.x-24,t.y+16,48,5,"#222");
    rect(t.x-24,t.y+16,48*t.stress/100,5,t.stress>70?"#f55":"#7cf");
    if(tokenInThermo(t)){ctx.fillStyle="#f4f0c8";ctx.beginPath();ctx.arc(t.x+28,t.y-3,5,0,Math.PI*2);ctx.fill();}
    if(distance(S.player,t)<62){ctx.strokeStyle="rgba(120,255,255,.3)";ctx.beginPath();ctx.arc(t.x,t.y,62,0,Math.PI*2);ctx.stroke();}
  });

  S.doors.forEach(door=>{
    if(!door.open)rect(door.x,door.y,door.w,door.h,"#2a3b52","#6ab");
    else rect(door.x,door.y,door.w,door.h,"rgba(100,255,200,.08)","#385");
    const bx=door.x+door.w/2-30,by=door.y+14;
    rect(bx,by,60,8,"#111");rect(bx,by,60*door.power/100,8,door.open?"#6f9":"#fc4");
  });

  S.tokens.forEach(token=>{
    if(token.state==="carried")return;
    const pos=tokenPosition(token);
    ctx.globalAlpha=token.state==="lost"?Math.max(0,token.alpha):1;
    ctx.fillStyle="#f4f0c8";ctx.beginPath();ctx.moveTo(pos.x,pos.y-8);
    ctx.lineTo(pos.x+7,pos.y);ctx.lineTo(pos.x,pos.y+8);ctx.lineTo(pos.x-7,pos.y);ctx.closePath();ctx.fill();
    ctx.globalAlpha=1;
  });
  const p=S.player;
  ctx.fillStyle="#ffd27a";ctx.beginPath();ctx.arc(p.x,p.y,10,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#fff";ctx.stroke();
  if(p.carry){ctx.fillStyle="#f4f0c8";ctx.beginPath();ctx.moveTo(p.x,p.y-26);ctx.lineTo(p.x+7,p.y-18);ctx.lineTo(p.x,p.y-10);ctx.lineTo(p.x-7,p.y-18);ctx.closePath();ctx.fill();}

  S.particles.forEach(part=>{
    ctx.globalAlpha=Math.max(0,part.life/part.maxLife);ctx.fillStyle=part.color;ctx.fillRect(part.x,part.y,4,4);
  });ctx.globalAlpha=1;

  if(S.gustWarning){
    ctx.fillStyle="#c5e5f2";ctx.font="bold 15px system-ui";ctx.textAlign="center";
    ctx.fillText("WIND GUST INCOMING — protect loose tokens with windbreaks",W/2,62);
    ctx.strokeStyle="rgba(180,220,255,.3)";
    for(let i=0;i<8;i++){const y=85+i*48,x=(S.elapsed*170+i*90)%W;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+55,y);ctx.stroke();}
  }
  if(S.gustFlash>0){ctx.fillStyle=`rgba(200,230,255,${S.gustFlash*.35})`;ctx.fillRect(0,0,W,H);}
  ctx.textAlign="left";ctx.fillStyle="#eee9f3";ctx.font="bold 14px system-ui";
  ctx.fillText(`LEVEL ${levelIndex+1}: ${S.L.name}     TIME ${Math.max(0,S.time).toFixed(0)}s`,40,22);
  ctx.textAlign="center";ctx.font="12px system-ui";ctx.fillStyle="#9a96aa";
  ctx.fillText("WASD/Arrows: move  •  E: collect/seat token  •  Hold SPACE: harvest  •  Click ledge: windbreak  •  R: restart",W/2,H-14);
  if(S.messageTime>0){ctx.fillStyle="#ffd27a";ctx.font="bold 14px system-ui";ctx.fillText(S.message,W/2,H-37);}
  if(S.over){
    ctx.fillStyle="rgba(0,0,0,.76)";ctx.fillRect(0,0,W,H);
    ctx.fillStyle=S.over==="win"?"#8fffc4":"#ff9999";ctx.font="bold 34px system-ui";
    ctx.fillText(S.over==="win"?(levelIndex===LEVELS.length-1?"QUARRY CONQUERED!":"LEVEL CLEARED!"):"QUARRY LOST",W/2,225);
    ctx.fillStyle="#e5e1eb";ctx.font="16px system-ui";
    ctx.fillText(S.over==="win"?(levelIndex===LEVELS.length-1?"You completed all five levels!":"Press Enter or click Continue for the next level."):`${S.reason}. Press R to retry.`,W/2,267);
  }
}
function frame(now) {
  const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;
  update(dt);draw();requestAnimationFrame(frame);
}

window.addEventListener("keydown",event=>{
  const key=event.key.toLowerCase();
  if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(key))event.preventDefault();
  if(!keys[key]){
    if(key==="e")interact();
    if(key==="r")restart();
    if(key==="enter"&&S.over==="win"){
      if(levelIndex<LEVELS.length-1)init(levelIndex+1);
      else {init(0);showOverlay("Obsidian Thermopile","You completed all five levels. Play again and master the quarry!","Play Again");gameState="menu";}
    }
  }
  keys[key]=true;
});
window.addEventListener("keyup",event=>{keys[event.key.toLowerCase()]=false;});
canvas.addEventListener("pointerdown",event=>{
  if(typeof ac==="function")ac();
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*W/rect.width;
  const y=(event.clientY-rect.top)*H/rect.height;
  placeWindbreakAt(x,y);
});
$("restartBtn").addEventListener("click",restart);
$("muteBtn").addEventListener("click",()=>{
  muted=!muted;setSoundEnabled(!muted);
  $("muteBtn").textContent=`Sound: ${muted?"Off":"On"}`;
});
$("overlayBtn").addEventListener("click",()=>{
  if(gameState==="menu"){init(0);return;}
  if(S.over==="win"&&levelIndex<LEVELS.length-1){init(levelIndex+1);return;}
  if(S.over==="win"&&levelIndex===LEVELS.length-1){init(0);return;}
  restart();
});

init(0);
gameState="menu";
showOverlay("Obsidian Thermopile","Collect cooling embers, seat tokens in thermopiles, hold Space to harvest heat, and power every auxiliary door. Protect loose tokens from wind gusts with clickable windbreaks.","Start Level 1");
requestAnimationFrame(frame);
})();
