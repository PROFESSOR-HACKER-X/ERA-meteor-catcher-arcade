const cv=document.getElementById('game'),ctx=cv.getContext('2d');const $=id=>document.getElementById(id);
let running=false,paused=false,over=false,frame=0,score=0,lives=3,caught=0,spawnT=0,items=[];
let best=+localStorage.getItem('era-meteor-best')||0;
const shield={x:400,y:372,w:110,h:18};const keys={};
const stars=Array.from({length:90},()=>({x:Math.random()*900,y:Math.random()*380,r:Math.random()*1.7+.4}));
function update(){$('score').textContent=score;$('lives').textContent=lives;$('caught').textContent=caught;$('best').textContent=best;}
function reset(){frame=0;score=0;lives=3;caught=0;spawnT=20;items=[];shield.x=395;over=false;paused=false;update();draw();}
function spawn(){const bomb=Math.random()<0.24;items.push({x:30+Math.random()*840,y:-24,r:bomb?17:15,vy:2.6+Math.random()*2.2+frame/2600,vx:(Math.random()-.5)*1.4,bomb});}
function step(){if(!running||paused)return;frame++;
 if(keys.ArrowLeft)shield.x-=8;if(keys.ArrowRight)shield.x+=8;
 shield.x=Math.max(0,Math.min(900-shield.w,shield.x));
 if(--spawnT<=0){spawn();spawnT=Math.max(26,62-frame/90);}
 items.forEach(it=>{it.y+=it.vy;it.x+=it.vx;if(it.x<it.r||it.x>900-it.r)it.vx*=-1;});
 items=items.filter(it=>{
  const caughtIt=it.y+it.r>=shield.y&&it.y-it.r<shield.y+shield.h&&it.x>shield.x-8&&it.x<shield.x+shield.w+8;
  if(caughtIt){if(it.bomb){lives--;score=Math.max(0,score-30);flash('Bomb caught — life lost.');}else{caught++;score+=10+Math.floor(frame/600);}return false;}
  if(it.y-it.r>420){if(!it.bomb){lives--;flash('A meteor slipped past — life lost.');}return false;}
  return true;});
 update();draw();
 if(lives<=0){gameOver();return;}
 if(running)requestAnimationFrame(step);}
function flash(msg){$('status').className='status bad';$('status').textContent=msg+' Lives left: '+Math.max(0,lives);}
function gameOver(){over=true;running=false;if(score>best){best=score;localStorage.setItem('era-meteor-best',best);}
 $('status').className='status bad';$('status').textContent='Game over — score '+score+', meteors caught '+caught+'. Press Start to play again.';update();draw();}
function draw(){const g=ctx.createLinearGradient(0,0,0,420);g.addColorStop(0,'#050914');g.addColorStop(1,'#14233d');
 ctx.fillStyle=g;ctx.fillRect(0,0,900,420);ctx.fillStyle='#eaf2ff';
 stars.forEach(s=>{ctx.globalAlpha=.35+.45*Math.abs(Math.sin(frame/28+s.x));ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.fill();});ctx.globalAlpha=1;
 ctx.fillStyle='#f4f7fa';ctx.beginPath();ctx.arc(822,58,27,0,7);ctx.fill();ctx.fillStyle='#0a1730';ctx.beginPath();ctx.arc(810,50,23,0,7);ctx.fill();
 items.forEach(it=>{if(it.bomb){ctx.fillStyle='#ff4d5e';ctx.beginPath();ctx.arc(it.x,it.y,it.r,0,7);ctx.fill();
   ctx.strokeStyle='#ffd1d6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(it.x-8,it.y-8);ctx.lineTo(it.x+8,it.y+8);ctx.moveTo(it.x+8,it.y-8);ctx.lineTo(it.x-8,it.y+8);ctx.stroke();}
  else{const gr=ctx.createRadialGradient(it.x-5,it.y-5,2,it.x,it.y,it.r+8);gr.addColorStop(0,'#fff3c4');gr.addColorStop(.55,'#ffb454');gr.addColorStop(1,'rgba(255,120,40,0)');
   ctx.fillStyle=gr;ctx.beginPath();ctx.arc(it.x,it.y,it.r+7,0,7);ctx.fill();
   ctx.strokeStyle='rgba(255,180,84,.7)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(it.x,it.y-it.r);ctx.lineTo(it.x-it.vx*16,it.y-52);ctx.stroke();}});
 ctx.fillStyle='#0b0d11';ctx.fillRect(0,398,900,22);ctx.fillStyle='#2a2f38';ctx.fillRect(0,398,900,2);
 const sg=ctx.createLinearGradient(shield.x,0,shield.x+shield.w,0);sg.addColorStop(0,'#8fa3b8');sg.addColorStop(.5,'#f4f7fa');sg.addColorStop(1,'#8fa3b8');
 ctx.fillStyle=sg;ctx.beginPath();ctx.roundRect(shield.x,shield.y,shield.w,shield.h,9);ctx.fill();
 ctx.fillStyle='#ffb454';ctx.beginPath();ctx.roundRect(shield.x+8,shield.y+5,shield.w-16,5,3);ctx.fill();
 if(over){ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,900,420);ctx.fillStyle='#fff';ctx.font='900 46px Arial';ctx.textAlign='center';ctx.fillText('GAME OVER',450,200);}}
function moveTo(clientX){const r=cv.getBoundingClientRect();shield.x=(clientX-r.left)/r.width*900-shield.w/2;shield.x=Math.max(0,Math.min(900-shield.w,shield.x));if(!running)draw();}
cv.addEventListener('pointermove',e=>moveTo(e.clientX));
cv.addEventListener('pointerdown',e=>moveTo(e.clientX));
addEventListener('keydown',e=>{keys[e.key]=true;if(e.key.startsWith('Arrow'))e.preventDefault();});
addEventListener('keyup',e=>keys[e.key]=false);
$('startBtn').onclick=()=>{reset();running=true;$('status').className='status';$('status').textContent='Catch the gold meteors. Red bombs cost a life.';requestAnimationFrame(step);};
$('pauseBtn').onclick=()=>{if(!running)return;paused=!paused;$('pauseBtn').textContent=paused?'Resume':'Pause';$('status').textContent=paused?'Paused.':'Running.';if(!paused)requestAnimationFrame(step);};
$('resetBtn').onclick=()=>{running=false;reset();$('status').className='status';$('status').textContent='Reset. Press Start when ready.';};
reset();
