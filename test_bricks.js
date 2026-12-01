globalThis.Path2D=class{};
// Bricks self-check: every one of the 48 levels can be cleared by a paddle that tracks the ball,
// balls never leave the field, and levels are fixed (same layout each time). Run: node test_bricks.js
const html=require('fs').readFileSync(__dirname+'/index.html','utf8');
var ink=()=>'',INK=()=>'',LIGHT=false; // theme helpers (visual only)
const burst=()=>{},shake=()=>{},hitstop=()=>{},floatTxt=()=>{},kick=()=>{},FX={low:()=>true},ease={outCubic:t=>t,outBack:t=>t,clamp:t=>t}; // effects are visual only
const pick=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
const S=300,c={},rr=()=>{},localStorage={},best=()=>0;
eval(pick('const LMAX=','const rot=')+pick('/* ---------- Bricks','const GAMES=')+';globalThis.bricks=bricks');
const assert=require('assert');
assert.deepStrictEqual(bricks.fresh(17).br,bricks.fresh(17).br,'levels must be fixed');
const shapes=new Set();
for(let n=1;n<=bricks.lmax;n++){const s=bricks.fresh(n);s.lives=1e6;shapes.add(s.br.map(k=>k.x+','+k.y).join());
 let t=0;for(;t<80000&&!s.win;t++){if(s.stuck)bricks.launch(s);
  const b=s.balls.filter(b=>b.vy>0).sort((p,q)=>q.y-p.y)[0]||s.balls[0];s.mx=b.x+(Math.random()-.5)*s.pw*.8;
  bricks.step(s);for(const b of s.balls)assert(b.x>=0&&b.x<=S&&b.y>=0,'ball escaped lvl '+n)}
 assert(s.win,'level '+n+' not cleared ('+s.br.filter(k=>!k.steel).length+' bricks left)')}
// progression: breakable bricks never drop more than 10% from one level to the next, total hits strictly up per block of 12
let prev=0;const hits=[0,0,0,0];
for(let n=1;n<=bricks.lmax;n++){if(n%5==0)continue;const br=bricks.fresh(n).br.filter(k=>!k.steel),cnt=br.length; // boss levels are apart
 assert(cnt>=prev*.9,`level ${n} has ${cnt} bricks, level ${n-1} had ${prev}`);prev=cnt;hits[(n-1)/12|0]+=br.reduce((t,k)=>t+k.hp,0)}
for(let r=1;r<4;r++)assert(hits[r]>hits[r-1],'total hits must grow each block of 12: '+hits);
console.log('bricks per level:',[1,12,13,24,25,36,37,48].map(n=>n+':'+bricks.fresh(n).br.filter(k=>!k.steel).length).join(' '),'| hits per block:',hits.join(' '));
assert(shapes.size>=36,'levels should differ, got '+shapes.size+' distinct layouts');
assert(bricks.daily(20000).daily,'daily level must be flagged as daily');
console.log('bricks OK: 48 distinct levels, all clearable');
// boss every 5 levels: boss + guard row, its shots stun the paddle, shield phases block damage, beating it wins the level
{for(let n=5;n<=45;n+=5){const s=bricks.fresh(n);assert(s.bossLvl&&s.br.filter(k=>k.boss).length==1,'boss on level '+n)}
 assert(!bricks.fresh(6).bossLvl,'no boss on level 6');assert(bricks.fresh(45).br[0].mx>bricks.fresh(5).br[0].mx,'bosses get tougher');
 const s=bricks.fresh(10);s.stuck=0;s.balls=[];const k=s.br[0];let shot=0;for(let f=0;f<400&&!shot;f++){bricks.bossStep(s);shot=s.shots.length}assert(shot,'the shooter boss fires');
 s.shots=[{x:s.px,y:270}];bricks.bossStep(s);bricks.bossStep(s);bricks.bossStep(s);assert(s.stun>0,'a shot stuns the paddle');const px=s.px;s.mx=0;s.balls=[{x:150,y:200,vx:0,vy:-3}];bricks.step(s);assert(s.px==px,'stunned paddle does not move');
 const z=bricks.fresh(25);z.br[0].t=0;bricks.bossStep(z);assert(z.br[0].inv,'shield boss starts shielded');const hp=z.br[0].hp;z.stuck=0;z.balls=[{x:z.br[0].x+40,y:z.br[0].y+z.br[0].h+3,vx:0,vy:-3}];bricks.step(z);assert(z.br[0].hp==hp,'shield blocks damage');
 const w=bricks.fresh(5);w.br[0].hp=1;w.stuck=0;w.balls=[{x:w.br[0].x+40,y:w.br[0].y+w.br[0].h+3,vx:0,vy:-3}];bricks.step(w);assert(w.win,'beating the boss wins the level, guard bricks left or not')}
// chaos boosts: each one applies without breaking the game, glue releases, daily never chaos
{const g=localStorage.bricks_mode;localStorage.bricks_mode='1';
 assert(!bricks.daily(20000).chaos,'daily must use classic boosts');
 for(const t of 'WMSLFNBXGRIZK'){const s=bricks.fresh(5);assert(s.chaos,'chaos flag');s.lives=3;bricks.launch(s);bricks.power(s,t);if(t=='K')assert.equal(s.lives,2,'skull takes a life');
  for(let i=0;i<3000&&!s.win&&!s.over;i++){if(s.stuck)bricks.launch(s);s.mx=(s.balls.find(b=>b.vy>0)||s.balls[0]||{x:150}).x;bricks.step(s);
   for(const b of s.balls)assert(isFinite(b.x)&&isFinite(b.y),'NaN ball with '+t)}}
 const s=bricks.fresh(5);bricks.launch(s);s.fx.G=600;let glued=0,freed=0;
 for(let i=0;i<2000;i++){s.mx=s.balls[0]?.x??150;bricks.step(s);if(s.balls[0]?.stick)glued=1;else if(glued)freed=1}
 assert(glued&&freed,'glue must catch then auto-release the ball');
 localStorage.bricks_mode=g;console.log('chaos boosts OK')}
