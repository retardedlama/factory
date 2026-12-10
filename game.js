const W=16,H=12,S=36,cv=document.getElementById('c'),g=cv.getContext('2d');
cv.width=W*S;cv.height=H*S;
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]],ARW=['→','↓','←','↑'];
const TOOLS={belt:{n:'Belt',c:5},miner:{n:'Miner',c:25},smelter:{n:'Smelter',c:60},seller:{n:'Seller',c:40},remove:{n:'Remove',c:0}};
let money=100,tool='belt',dir=0,tick=0;
const ore=new Set();for(let i=0;i<22;i++)ore.add(((Math.random()*W)|0)+','+((Math.random()*H)|0));
const grid={};const key=(x,y)=>x+','+y;
const bar=document.getElementById('bar');
for(const t in TOOLS){const b=document.createElement('button');b.textContent=TOOLS[t].n+(TOOLS[t].c?' $'+TOOLS[t].c:'');b.onclick=()=>{tool=t;draw()};b.id='t_'+t;bar.appendChild(b)}
const rb=document.createElement('button');rb.textContent='↻ Rotate';rb.onclick=()=>{dir=(dir+1)%4};bar.appendChild(rb);
addEventListener('keydown',e=>{if(e.key=='r'||e.key=='R')dir=(dir+1)%4});
cv.addEventListener('pointerdown',e=>{
  const r=cv.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*W)|0,y=((e.clientY-r.top)/r.height*H)|0,k=key(x,y);
  if(tool=='remove'){if(grid[k]){money+=Math.floor(TOOLS[grid[k].t].c/2);delete grid[k]}return}
  if(grid[k])return;
  if(tool=='miner'&&!ore.has(k))return;
  if(money<TOOLS[tool].c)return;
  money-=TOOLS[tool].c;grid[k]={t:tool,d:dir,item:null,timer:0,buf:0};
});
function push(x,y,d,item){const[dx,dy]=DIRS[d],n=grid[key(x+dx,y+dy)];if(!n)return false;
  if(n.t=='belt'&&!n.item){n.item=item;n.moved=true;return true}
  if(n.t=='smelter'&&item=='ore'&&n.buf<5){n.buf++;return true}
  if(n.t=='seller'){money+=item=='ore'?1:5;return true}return false}
function step(){tick++;
  for(const k in grid)grid[k].moved=false;
  for(const k in grid){const[x,y]=k.split(',').map(Number),b=grid[k];
    if(b.t=='miner'&&tick%30==0)push(x,y,b.d,'ore');
    if(b.t=='smelter'){if(b.buf>0&&++b.timer>=45){if(!b.item){b.buf--;b.item='plate'}b.timer=0}
      if(b.item&&push(x,y,b.d,b.item))b.item=null}
    if(b.t=='belt'&&b.item&&!b.moved&&tick%8==0){if(push(x,y,b.d,b.item))b.item=null}}
}
function draw(){g.clearRect(0,0,cv.width,cv.height);
  for(let x=0;x<W;x++)for(let y=0;y<H;y++){g.strokeStyle='#30343e';g.strokeRect(x*S,y*S,S,S);
    if(ore.has(key(x,y))){g.fillStyle='#6b4f2a';g.fillRect(x*S+4,y*S+4,S-8,S-8)}}
  g.textAlign='center';g.textBaseline='middle';
  for(const k in grid){const[x,y]=k.split(',').map(Number),b=grid[k],px=x*S,py=y*S;
    g.fillStyle={belt:'#3d4250',miner:'#3a7bd5',smelter:'#d5533a',seller:'#3ad57b'}[b.t];
    g.fillRect(px+2,py+2,S-4,S-4);g.fillStyle='#fff';g.font='16px sans-serif';
    g.fillText(b.t=='seller'?'$':ARW[b.d],px+S/2,py+S/2);
    if(b.item){g.fillStyle=b.item=='ore'?'#c08a3e':'#cfd6e0';g.beginPath();g.arc(px+S/2,py+S/2-9,6,0,7);g.fill()}
    if(b.t=='smelter'&&b.buf){g.font='10px sans-serif';g.fillText(b.buf,px+S-8,py+S-8)}}
  document.getElementById('hud').textContent='💰 $'+money+'   Facing: '+ARW[dir];
  for(const t in TOOLS)document.getElementById('t_'+t).className=t==tool?'sel':'';
}
(function loop(){step();draw();requestAnimationFrame(loop)})();
