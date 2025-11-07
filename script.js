const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

const ASSETS = { bg: 'images/bg.svg', bird: 'images/bird.svg', pipe: 'images/pipe.svg' };
let images = {}, loaded = 0, total = Object.keys(ASSETS).length;
for (const key in ASSETS) {
  const img = new Image(); img.src = ASSETS[key]; img.onload = () => { images[key] = img; loaded++; };
}

let bird = { x: 90, y: H/2, w: 34, h: 24, vy: 0, rotation: 0 };
let gravity = 0.45, jump = -8.3;
let pipes = [], pipeGap = 150, pipeWidth = 52, speed = 2.2;
let frame = 0, score = 0, alive = true;

function spawnPipe(){ const topH = 80 + Math.random() * (H - 300); pipes.push({ x: W + 10, top: topH, passed:false }); }
function reset(){ bird.y = H/2; bird.vy = 0; pipes = []; score = 0; alive = true; frame = 0; }

function update(){
  if (!alive) return; frame++; bird.vy += gravity; bird.y += bird.vy; bird.rotation = Math.min(Math.PI/4, bird.vy / 10);
  if (frame % 100 === 0) spawnPipe();
  for (let i = pipes.length-1; i>=0; i--){ pipes[i].x -= speed;
    if (!pipes[i].passed && pipes[i].x + pipeWidth < bird.x){ pipes[i].passed = true; score++; document.getElementById('score').innerText = score; }
    if (pipes[i].x < -pipeWidth) pipes.splice(i,1);
  }
  if (bird.y + bird.h/2 >= H){ alive = false; }
  for (const p of pipes){ const topRect = {x:p.x, y:0, w:pipeWidth, h:p.top};
    const bottomRect = {x:p.x, y:p.top+pipeGap, w:pipeWidth, h:H - (p.top+pipeGap)};
    if (rectIntersect(birdRect(), topRect) || rectIntersect(birdRect(), bottomRect)){ alive = false; break; }
  }
}
function birdRect(){ return { x: bird.x - bird.w/2, y: bird.y - bird.h/2, w: bird.w, h: bird.h }; }
function rectIntersect(a,b){ return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function draw(){
  ctx.clearRect(0,0,W,H);
  if (images.bg) ctx.drawImage(images.bg, 0, 0, W, H); else { ctx.fillStyle = '#70c5ce'; ctx.fillRect(0,0,W,H); }
  for (const p of pipes){
    if (images.pipe){ ctx.save(); ctx.translate(p.x + pipeWidth/2, p.top); ctx.scale(1,-1);
      ctx.drawImage(images.pipe, -pipeWidth/2, 0, pipeWidth, p.top); ctx.restore();
      ctx.drawImage(images.pipe, p.x, p.top + pipeGap, pipeWidth, H - (p.top + pipeGap)); }
    else { ctx.fillStyle = '#5aa469'; ctx.fillRect(p.x, 0, pipeWidth, p.top);
      ctx.fillRect(p.x, p.top + pipeGap, pipeWidth, H - (p.top+pipeGap)); }
  }
  ctx.save(); ctx.translate(bird.x, bird.y); ctx.rotate(bird.rotation);
  if (images.bird) ctx.drawImage(images.bird, -bird.w/2, -bird.h/2, bird.w, bird.h);
  else { ctx.fillStyle='yellow'; ctx.fillRect(-bird.w/2, -bird.h/2, bird.w, bird.h); } ctx.restore();
  if (!alive){ ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(0,0,W,H); ctx.fillStyle = '#fff'; ctx.font = '28px sans-serif'; ctx.textAlign='center'; ctx.fillText('Bạn đã thua', W/2, H/2 - 10); ctx.font = '16px sans-serif'; ctx.fillText('Nhấn CHƠI LẠI để thử', W/2, H/2 + 20); }
}
function loop(){ update(); draw(); requestAnimationFrame(loop); }
function flap(){ if (!alive) return; bird.vy = jump; }
window.addEventListener('keydown', e => { if (e.code === 'Space') { flap(); } });
canvas.addEventListener('mousedown', flap);
canvas.addEventListener('touchstart', e => { e.preventDefault(); flap(); }, {passive:false});
document.getElementById('restart').addEventListener('click', ()=>{ reset(); document.getElementById('score').innerText = 0; });
loop();
