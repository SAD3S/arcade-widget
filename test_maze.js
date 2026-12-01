// Maze self-check: every map is 15×15, fully connected (wrap tunnel included) and has the player/enemy spots open. Run: node test_maze.js
const html=require('fs').readFileSync(__dirname+'/index.html','utf8');
var ink=()=>'',INK=()=>'',LIGHT=false; // theme helpers (visual only)
var burst=()=>{},shake=()=>{},hitstop=()=>{},floatTxt=()=>{},kick=()=>{},FX={low:()=>true},ease={outCubic:t=>t,outBack:t=>t,clamp:t=>t}; // effects are visual only
eval(html.slice(html.indexOf('const MAPS='),html.indexOf('const DIRS=[[1,0]'))+';globalThis.MAPS=MAPS');
const assert=require('assert');
MAPS.forEach((m,n)=>{assert(m.length==15&&m.every(r=>r.length==15),'map '+n+' not 15x15');
 const open=(x,y)=>y>=0&&y<15&&m[y][(x+15)%15]!='#',seen=new Set(['7,11']),q=[[7,11]];
 while(q.length){const[x,y]=q.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=(x+dx+15)%15,ny=y+dy;if(open(nx,ny)&&!seen.has(nx+','+ny)){seen.add(nx+','+ny);q.push([nx,ny])}}}
 m.forEach((r,y)=>[...r].forEach((t,x)=>{if(t!='#')assert(seen.has(x+','+y),`map ${n}: (${x},${y}) unreachable`)}));
 for(const x of[6,7,8])assert(m[7][x]==' ','map '+n+': enemy start blocked');
 assert(m[11][7]=='P','map '+n+': player start');
 assert([...m.join('')].filter(t=>t=='o').length==4,'map '+n+': needs 4 power pellets');
 assert(m[5][7]!='#','map '+n+': ghost start (7,5) blocked');
 for(let y=0;y<14;y++)for(let x=0;x<14;x++)assert([m[y][x],m[y][x+1],m[y+1][x],m[y+1][x+1]].some(t=>t=='#'),`map ${n}: open 2×2 at ${x},${y} (corridors only)`)});
// movement: random play never puts the player or a ghost inside a wall, and the game never crashes
const src=html.slice(html.indexOf('const MAPS='),html.indexOf('/* ---------- Blocks'));
const S=300,c={},rr=()=>{},dpr=1,DIRK={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
eval(src+';globalThis.maze=maze;globalThis.mt=mt;globalThis.mc=mc');
const inWall=(s,x,y)=>!maze.open(s,mt((x+300)%300),mt(y));
for(let g=0;g<6;g++){const s=maze.init();s.lives=1e9;
 for(let t=0;t<30000;t++){if(Math.random()<.03)maze.key(s,Object.keys(DIRK)[Math.random()*4|0]);maze.step(s);
  assert(!inWall(s,s.p.x,s.p.y),'player in wall at '+[s.p.x,s.p.y]);for(const e of s.e)assert(!inWall(s,e.x,e.y),'ghost in wall at '+[e.x,e.y])}}
// no ghost farming: a ghost eaten during a power pellet comes back dangerous, even if the pellet is still active
{const s=maze.init();s.ready=0;s.t=1000;s.fright=999;const e=s.e[0];e.x=s.p.x;e.y=s.p.y;maze.step(s);assert(e.home,'ghost should be eaten');
 for(let t=0;t<600&&e.home;t++){s.fright=999;maze.step(s)}assert(!e.home,'eyes should reach the house');assert(!maze.scared(s,e),'revived ghost must not be edible again');}
for(let l=1;l<=50;l++){const s={lvl:l};assert(maze.ghostSpeed(s,0)<=maze.speed(s)*.9+1e-9,'ghosts must stay slower than the player (lvl '+l+')')}
// bonus fruit: appears at 70% and 30% dots left, worth points when you reach the start spot, gone after 10 s
{const s=maze.init();s.ready=0;const pts=[];s.dots=Math.floor(s.dots0*.7)+1;s.g[11][7]='.';s.p.x=mc(7);s.p.y=mc(11);maze.eat(s);assert(s.fruit,'fruit appears');
 const sc=s.score;s.p.x=mc(7);s.p.y=mc(11);s.t=1000;s.e.forEach(e=>{e.x=mc(1);e.y=mc(1);e.wake=1e9});maze.step(s);assert(!s.fruit&&s.score>=sc+100,'fruit eaten for points');
 s.fruit={t:2,k:0};s.p.x=mc(1);s.p.y=mc(13);maze.step(s);maze.step(s);assert(!s.fruit,'fruit expires')}
// fruit powers: cherries +1 life, strawberry slows ghosts, orange ×2 points, apple = chase, grapes freeze ghosts; collected fruits are kept
{const s=maze.init();s.ready=0;s.t=1000;const P=(k)=>{s.fruit={t:100,k};s.p.x=mc(7);s.p.y=mc(11);s.e.forEach(e=>{e.x=mc(1);e.y=mc(1)});maze.step(s)};
 const l0=s.lives;P(0);assert(s.lives==l0+1,'cherries: +1 life');P(1);assert(s.slowG>0,'strawberry slows');P(2);assert(s.x2>0,'orange doubles');
 const sc=s.score;s.g[11][6]='.';s.p.x=mc(6);s.p.y=mc(11);maze.eat(s);assert(s.score-sc==20,'dots worth double');P(3);assert(s.fright>0,'apple starts a chase');
 P(4);assert(s.freeze>0,'grapes freeze');const e=s.e[0],x=e.x;e.wake=0;maze.step(s);assert(e.x==x,'frozen ghost stays put');
 assert(s.bag.length==5,'collected fruits kept for the HUD')}
console.log('maze OK: '+MAPS.length+' maps connected, movement stays in lanes, no ghost farming');
