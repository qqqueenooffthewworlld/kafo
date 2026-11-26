(()=> {
"use strict";
const $=id=>document.getElementById(id);
const canvas=$("gameCanvas"),ctx=canvas.getContext("2d");
const names=["النفود","الواحة","الحارة","الجبال","الرياض"];
const themes=[
 {sky:["#f6c879","#d88755"],ground:"#9a6845",top:"#d6a16a",accent:"#f3d27d"},
 {sky:["#9bd8d0","#4b9a91"],ground:"#775d3f",top:"#b18b55",accent:"#65c9a5"},
 {sky:["#f3b78b","#c76e5c"],ground:"#765044",top:"#bd8b68",accent:"#f2d49a"},
 {sky:["#9ac3d2","#466a85"],ground:"#596c70",top:"#9ca8a0",accent:"#e6d5a6"},
 {sky:["#8cc9d4","#4d7f9a"],ground:"#4f6265",top:"#9d9b7d",accent:"#f4cf72"}
];
const levelData=[
 [ // Rashed: five deliberately distinct layouts
  {platforms:[[0,470,960,70],[180,375,120,18],[390,315,120,18],[610,385,110,18],[790,300,100,18]],gaps:[],hazards:[[320,445,45,25],[535,445,48,25],[735,445,42,25]],coins:[[220,330],[430,270],[650,340],[830,255]],finish:900},
  {platforms:[[0,470,250,70],[330,410,150,18],[550,340,130,18],[760,420,200,50],[90,330,95,16]],hazards:[[170,445,38,25],[405,385,38,25],[620,315,42,25],[815,395,38,25]],coins:[[130,290],[375,370],[590,300],[820,380]],finish:910},
  {platforms:[[0,470,960,70],[110,390,95,16],[280,340,110,16],[470,390,105,16],[650,320,110,16],[810,380,100,16]],hazards:[[220,445,50,25],[405,445,40,25],[590,445,48,25],[765,445,40,25]],coins:[[150,350],[325,300],[520,350],[700,280],[855,340]],finish:920},
  {platforms:[[0,470,180,70],[250,420,140,18],[455,355,135,18],[660,290,130,18],[840,390,120,80]],hazards:[[120,445,35,25],[315,395,35,25],[520,330,35,25],[720,265,35,25]],coins:[[290,380],[500,315],[705,250],[880,350]],finish:910},
  {platforms:[[0,470,960,70],[130,370,100,16],[300,300,100,16],[490,360,100,16],[670,280,100,16],[830,365,100,16]],hazards:[[250,445,42,25],[445,445,42,25],[630,445,42,25],[790,445,42,25]],coins:[[175,330],[345,260],[535,320],[715,240],[875,325]],finish:920}
 ],
 [ // Noura: separate platform/hazard patterns
  {platforms:[[0,470,140,70],[210,410,110,16],[385,350,115,16],[565,405,110,16],[740,330,100,16],[875,420,85,50]],hazards:[[95,445,30,25],[335,445,40,25],[520,445,38,25],[690,445,38,25],[835,445,30,25]],coins:[[250,370],[425,310],[605,365],[780,290]],finish:915},
  {platforms:[[0,470,960,70],[90,360,110,16],[270,405,90,16],[430,315,100,16],[600,380,100,16],[770,300,120,16]],hazards:[[220,445,45,25],[390,445,35,25],[560,445,45,25],[735,445,40,25]],coins:[[140,320],[315,365],[475,275],[645,340],[820,260]],finish:920},
  {platforms:[[0,470,960,70],[150,395,90,16],[330,325,100,16],[510,390,95,16],[690,315,100,16],[850,390,80,16]],hazards:[[270,445,40,25],[460,445,40,25],[640,445,40,25],[805,445,40,25]],coins:[[190,355],[370,285],[550,350],[730,275],[885,350]],finish:920},
  {platforms:[[0,470,210,70],[285,395,110,16],[455,325,110,16],[625,395,110,16],[800,315,160,70]],hazards:[[155,445,35,25],[355,445,38,25],[555,445,38,25],[745,445,38,25]],coins:[[325,355],[495,285],[665,355],[845,275]],finish:920},
  {platforms:[[0,470,960,70],[100,390,100,16],[260,330,100,16],[430,390,100,16],[600,310,100,16],[770,370,100,16]],hazards:[[220,445,42,25],[390,445,42,25],[560,445,42,25],[730,445,42,25],[875,445,35,25]],coins:[[145,350],[305,290],[475,350],[645,270],[815,330]],finish:920}
 ]
];
let selected="rashed",level=0,coins=0,lives=3,playing=false,muted=false,raf=0,keys={},touch={left:false,right:false,jump:false},player,world,enemy=[],collected=[],camera=0,completed={rashed:0,noura:0},unlockedCamel=false;
try{const s=JSON.parse(localStorage.getItem("kafo-save")||"{}");completed={...completed,...s.completed};unlockedCamel=!!s.unlockedCamel}catch(e){}
const charName=()=>selected==="rashed"?"راشد":selected==="noura"?"نورة":"الجمل";
function save(){localStorage.setItem("kafo-save",JSON.stringify({completed,unlockedCamel}))}
function drawHero(c,x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);
 // body / legs
 c.fillStyle="#f5f0e5";c.beginPath();c.roundRect(-20,-48,40,55,9);c.fill();
 c.fillStyle="#e7dfcf";c.fillRect(-16,0,11,25);c.fillRect(5,0,11,25);
 c.fillStyle="#2b2630";c.fillRect(-19,22,17,7);c.fillRect(4,22,17,7);
 // head and neck
 c.fillStyle="#bd815d";c.fillRect(-7,-54,14,10);c.beginPath();c.arc(0,-68,20,0,Math.PI*2);c.fill();
 // hair: Noura is explicitly black
 c.fillStyle=selected==="noura"?"#111116":"#493126";
 c.beginPath();c.arc(0,-76,20,Math.PI,Math.PI*2);c.lineTo(20,-66);
 if(selected==="noura"){c.quadraticCurveTo(25,-45,19,-32);c.lineTo(12,-43);c.lineTo(10,-57)}
 else{c.lineTo(15,-66);c.lineTo(8,-62);c.lineTo(3,-66);c.lineTo(-4,-62);c.lineTo(-12,-67)}
 c.closePath();c.fill();
 // face
 c.fillStyle="#241d1a";c.beginPath();c.arc(-7,-69,2,0,7);c.arc(7,-69,2,0,7);c.fill();
 c.strokeStyle="#8b4d42";c.lineWidth=1.5;c.beginPath();c.arc(0,-62,5,.15,Math.PI-.15);c.stroke();
 if(selected==="noura"){c.fillStyle="#17171c";c.beginPath();c.moveTo(-20,-48);c.quadraticCurveTo(-34,-27,-22,3);c.lineTo(-14,0);c.lineTo(-12,-35);c.fill();c.fillStyle="#24212a";c.beginPath();c.moveTo(20,-48);c.quadraticCurveTo(34,-20,21,3);c.lineTo(13,0);c.lineTo(12,-36);c.fill();}
 c.restore()}
function drawPortrait(id){const c=$(id).getContext("2d");c.clearRect(0,0,100,120);const old=selected;selected=id==="nouraPortrait"?"noura":"rashed";drawHero(c,50,94,1.15);selected=old}
drawPortrait("rashedPortrait");drawPortrait("nouraPortrait");drawHero($("heroCharacter").getContext("2d"),110,220,1.45);
document.querySelectorAll(".character-card").forEach(b=>b.addEventListener("click",()=>{selected=b.dataset.character;document.querySelectorAll(".character-card").forEach(x=>x.classList.toggle("selected",x===b));drawHero($("heroCharacter").getContext("2d"),110,220,1.45)}));
function show(id){["home","levels","game"].forEach(x=>$(x).classList.toggle("hidden",x!==id))}
function updateProgress(){$("progressLabel").textContent=`التقدم: ${completed.rashed+completed.noura} / 10`}
function buildLevels(){ $("levelsCharacterName").textContent=charName();const grid=$("levelGrid");grid.innerHTML="";const done=completed[selected]||0;names.forEach((n,i)=>{const b=document.createElement("button");b.className="level-card"+(i<done?" done":"");b.disabled=i>done;b.innerHTML=`<span class="num">0${i+1}</span><b>${n}</b><small>${i<done?"مكتملة":"تحدي جديد"}</small>`;b.onclick=()=>startLevel(i);grid.appendChild(b)});if(unlockedCamel){const b=document.createElement("button");b.className="level-card";b.innerHTML='<span class="num">★</span><b>سر الجمل</b><small>مرحلة سرية صعبة جدًا</small>';b.onclick=()=>{selected="camel";startLevel(0)};grid.appendChild(b)}}
$("startBtn").onclick=()=>{buildLevels();show("levels")};$("backHome").onclick=()=>show("home");$("exitGame").onclick=()=>{cancelAnimationFrame(raf);playing=false;buildLevels();show("levels")};
function startLevel(i){level=i;coins=0;lives=3;camera=0;collected=[];const data=selected==="camel"?camelLevel():levelData[selected==="rashed"?0:1][i];world=JSON.parse(JSON.stringify(data));player={x:55,y:410,vx:0,vy:0,w:32,h:55,onGround:false,inv:0};enemy=world.hazards.map((h,j)=>({x:h[0],y:h[1],w:h[2],h:h[3],base:h[0],dir:j%2?1:-1}));$("stageName").textContent=selected==="camel"?"سر الجمل":names[i];$("stageNumber").textContent=selected==="camel"?"المرحلة السرية":`المرحلة ${i+1} من 5`;$("coinCount").textContent=coins;$("lifeCount").textContent=lives;$("gameOverlay").classList.add("hidden");$("nextBtn").textContent=i===4?"العودة للمراحل":"المرحلة التالية ←";show("game");playing=true;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function camelLevel(){return {platforms:[[0,470,180,70],[260,420,100,16],[430,350,100,16],[610,400,90,16],[780,300,100,16],[970,390,100,16],[1170,320,100,16],[1370,420,120,16],[1580,340,100,16],[1790,470,260,70]],hazards:[[120,445,50,25],[330,395,45,25],[500,325,50,25],[690,375,45,25],[870,275,45,25],[1080,365,50,25],[1270,295,45,25],[1460,395,50,25],[1680,315,45,25]],coins:[[290,380],[465,310],[645,360],[815,260],[1000,350],[1200,280],[1400,380],[1610,300],[1830,420]],finish:1980}}
let last=0;
function loop(t){if(!playing)return;const dt=Math.min((t-last)/16.67,2);last=t;update(dt);render();raf=requestAnimationFrame(loop)}
function update(dt){const speed=selected==="noura"?3.6:selected==="camel"?4.2:4;let move=(keys.ArrowRight||keys.KeyD||touch.right?1:0)-(keys.ArrowLeft||keys.KeyA||touch.left?1:0);player.vx=move*speed;player.x+=player.vx*dt;player.vy+=.58*dt;player.y+=player.vy*dt;player.onGround=false;
 for(const p of world.platforms){if(player.x+player.w>p[0]&&player.x<p[0]+p[2]&&player.y+player.h>=p[1]&&player.y+player.h-player.vy*dt<=p[1]+7&&player.vy>=0){player.y=p[1]-player.h;player.vy=0;player.onGround=true}}
 if((keys.Space||keys.ArrowUp||touch.jump)&&player.onGround){player.vy=selected==="noura"?-11.8:-12.5;player.onGround=false}
 for(const e of enemy){e.x+=e.dir*.8*dt;if(Math.abs(e.x-e.base)>45)e.dir*=-1;if(player.x+player.w>e.x&&player.x<e.x+e.w&&player.y+player.h>e.y&&player.y+player.h<e.y+e.h+18&&player.vy>0){e.dead=true;player.vy=-8}else if(!e.dead&&player.x+player.w>e.x&&player.x<e.x+e.w&&player.y+player.h>e.y+5&&player.y<e.y+e.h){hurt()}}
 enemy=enemy.filter(e=>!e.dead);
 world.coins=world.coins||[];world.coins.forEach((c,i)=>{if(!collected.includes(i)&&Math.hypot(player.x+16-c[0],player.y+25-c[1])<29){collected.push(i);coins++;$("coinCount").textContent=coins;if(!muted)beep(780,.07)}})
 if(player.y>620)hurt();if(player.inv>0)player.inv-=dt;
 camera=Math.max(0,Math.min(player.x-260,Math.max(world.finish-850,0)));
 if(player.x>world.finish){win()}
}
function hurt(){if(player.inv>0)return;lives--;$("lifeCount").textContent=lives;player.inv=70;player.vy=-6;player.x=Math.max(20,player.x-45);if(lives<=0){playing=false;showResult(false)}}
function win(){if(!playing)return;playing=false;if(selected!=="camel"){completed[selected]=Math.max(completed[selected]||0,level+1);if(completed.rashed>=5&&completed.noura>=5)unlockedCamel=true;save();updateProgress()}showResult(true)}
function showResult(won){$("gameOverlay").classList.remove("hidden");$("resultEyebrow").textContent=won?"إنجاز جديد":"حاول مرة ثانية";$("resultTitle").textContent=won?"كفو عليك!":"ولا يهمك";$("resultText").textContent=won?`جمعت ${coins} عملة وتجاوزت التحدي. ${unlockedCamel&&selected!=="camel"?"انفتحت لك مرحلة الجمل السرية!":""}`:"خسرت محاولاتك. خذ نفس وجرّب من جديد.";const stars=won?(coins>=4?3:coins>=2?2:1):0;$("resultStars").textContent="★".repeat(stars)+"☆".repeat(3-stars);$("nextBtn").textContent=won?(selected==="camel"?"إعادة المرحلة":level===4?"قائمة المراحل":"المرحلة التالية ←"):"إعادة المحاولة";$("nextBtn").onclick=()=>{if(!won){startLevel(level);return}if(selected==="camel"){startLevel(0)}else if(level===4){buildLevels();show("levels")}else startLevel(level+1)};$("levelsBtn").onclick=()=>{buildLevels();show("levels")}}
function render(){const w=canvas.width,h=canvas.height;const th=selected==="camel"?{sky:["#e9a85e","#6c493e"],ground:"#8a5737",top:"#d19b59",accent:"#f1d08b"}:themes[level];const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 // distant silhouettes
 ctx.fillStyle="#ffffff18";for(let i=0;i<7;i++){let x=((i*190-camera*.18)%1200+1200)%1200;ctx.beginPath();ctx.arc(x,220+(i%3)*25,70,Math.PI,0);ctx.fill()}
 ctx.save();ctx.translate(-camera,0);
 // platforms and scenery
 for(const p of world.platforms){ctx.fillStyle=th.ground;ctx.fillRect(...p);ctx.fillStyle=th.top;ctx.fillRect(p[0],p[1],p[2],7);ctx.fillStyle="#ffffff18";for(let x=p[0]+12;x<p[0]+p[2];x+=35)ctx.fillRect(x,p[1]+12,15,3)}
 // cacti / skyline accents
 for(let x=60;x<world.finish;x+=260){ctx.fillStyle=th.accent;ctx.globalAlpha=.55;ctx.fillRect(x,420,9,48);ctx.fillRect(x-12,438,12,7);ctx.fillRect(x+8,430,12,7);ctx.globalAlpha=1}
 for(const e of enemy){ctx.fillStyle="#693c36";ctx.beginPath();ctx.roundRect(e.x,e.y,e.w,e.h,8);ctx.fill();ctx.fillStyle="#fff";ctx.fillRect(e.x+9,e.y+7,5,5);ctx.fillRect(e.x+e.w-14,e.y+7,5,5);ctx.fillStyle="#211c22";ctx.fillRect(e.x+11,e.y+9,2,3);ctx.fillRect(e.x+e.w-12,e.y+9,2,3)}
 world.coins.forEach((c,i)=>{if(collected.includes(i))return;ctx.fillStyle="#ffe08a";ctx.beginPath();ctx.arc(c[0],c[1],10,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#c68b34";ctx.lineWidth=3;ctx.stroke();ctx.fillStyle="#a96f2c";ctx.font="bold 12px sans-serif";ctx.textAlign="center";ctx.fillText("★",c[0],c[1]+4)})
 // finish flag
 ctx.fillStyle="#f7f0df";ctx.fillRect(world.finish,300,5,170);ctx.fillStyle="#d5a84d";ctx.beginPath();ctx.moveTo(world.finish+5,302);ctx.lineTo(world.finish+75,325);ctx.lineTo(world.finish+5,350);ctx.fill();
 if(player.inv<=0||Math.floor(player.inv/6)%2===0){ctx.save();ctx.translate(player.x+16,player.y+player.h);drawHero(ctx,0,0,.78);ctx.restore()}
 ctx.restore();
}
function beep(freq,duration){try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),gain=a.createGain();o.frequency.value=freq;gain.gain.value=.045;o.connect(gain);gain.connect(a.destination);o.start();gain.gain.exponentialRampToValueAtTime(.001,a.currentTime+duration);o.stop(a.currentTime+duration)}catch(e){}}
$("soundBtn").onclick=()=>{muted=!muted;$("soundBtn").textContent=muted?"♪̸":"♫"};
window.addEventListener("keydown",e=>{keys[e.code]=true;if(["Space","ArrowUp","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault()});window.addEventListener("keyup",e=>keys[e.code]=false);
document.querySelectorAll("[data-control]").forEach(b=>{const k=b.dataset.control;const set=v=>{touch[k]=v};b.addEventListener("pointerdown",e=>{e.preventDefault();set(true);b.setPointerCapture(e.pointerId)});["pointerup","pointercancel","lostpointercapture"].forEach(ev=>b.addEventListener(ev,()=>set(false)))});
updateProgress();show("home");
})();