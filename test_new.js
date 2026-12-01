globalThis.Path2D=class{};
// Stack, Dodge, Flow self-checks. Run: node test_new.js
const html=require('fs').readFileSync(__dirname+'/index.html','utf8'),assert=require('assert');
var ink=()=>'',INK=()=>'',LIGHT=false;
const burst=()=>{},shake=()=>{},hitstop=()=>{},floatTxt=()=>{},kick=()=>{},FX={low:()=>true},ease={outCubic:t=>t,outBack:t=>t,clamp:t=>t};
const pick=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
const S=300,KPX=1,localStorage={},best=k=>+(localStorage['best_'+k]||0),bIcon=()=>{};globalThis.performance={now:()=>Date.now()};
const DIRK={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
let W=600,H=300;
eval(pick('const LMAX=','const rot=')+pick('/* ---------- Stack','const GAMES=')+';Object.assign(globalThis,{stack,dodge,flow,FMAX})');

// Stack: perfect drops keep the width, an offset drop cuts it, a full miss ends the game
{const s=stack.init();for(let i=0;i<5;i++){s.m.o=0;stack.place(s)}
 assert.equal(s.t.length,6);assert(s.t.every(b=>b.w>=140),'perfect drops keep width');
 s.m.o=30;const w=s.m.w;stack.place(s);assert.equal(s.t[s.t.length-1].w,w-30,'overhang cut');assert.equal(s.fall.length,1);
 s.m.o=stack.R;s.m.w=10;stack.place(s);assert(s.over,'miss ends the game');
 const t=stack.init();for(let i=0;i<5000&&!t.over;i++){stack.step(t);if(Math.abs(t.m.o)<2)stack.place(t)}assert(t.t.length>50,'bot builds a tall tower')}

// Dodge: runs end, nothing NaN, every pattern works, lasers telegraph, mines, boss, shrinking arena, graze combo, seeded daily
{const run=(s,n)=>{let i=0;for(;i<n&&!s.over&&!s.win;i++){s.mx=W/2+Math.sin(i/40)*100;s.my=H/2+Math.cos(i/53)*100;dodge.step(s);assert(isFinite(s.x)&&isFinite(s.y)&&isFinite(s.score))}return i};
 for(let n=0;n<5;n++){const s=dodge.init();assert(run(s,60000)>50&&s.over,'dodge ends, not before the first bullet')}
 const seen=new Set();for(let n=0;n<30;n++){const s=dodge.init(n);s.t=6000;for(let i=0;i<40;i++){dodge.pattern(s);seen.add(s.lastPat)}for(let i=0;i<300&&!s.over;i++)dodge.step(s)}
 for(const p of['salvo','wall','laser','spiral','mine','ring','turret','rain','shrink'])assert(seen.has(p),'pattern '+p);
 const clear=s=>{s.next=s.pat=1e9;s.b=[];s.it=[]};
 {const s=dodge.init(1);clear(s);s.lz.push({a:0,x:s.x,y:s.y,t:0});for(let i=0;i<60;i++)dodge.step(s);assert(!s.over,'laser warns first');for(let i=0;i<20;i++)dodge.step(s);assert(s.over,'laser beam kills')}
 {const s=dodge.init(1);clear(s);s.shield=600;s.lz.push({a:0,x:s.x,y:s.y,t:0});for(let i=0;i<100;i++)dodge.step(s);assert(!s.over&&!s.shield,'shield blocks the beam once')}
 {const s=dodge.init(1);clear(s);s.mn.push({x:s.x+10,y:s.y,t:5});for(let i=0;i<6;i++)dodge.step(s);assert(s.over,'mine blast kills nearby')}
 {const s=dodge.init(1);clear(s);s.mn.push({x:s.x+100,y:s.y,t:2});for(let i=0;i<3;i++)dodge.step(s);assert(!s.over&&s.b.length==12,'mine throws shrapnel')}
 {const s=dodge.init(1);clear(s);s.t=1799;dodge.step(s);assert(s.boss&&s.phase==1,'boss at each new phase');s.x=s.mx=W/2;s.y=s.my=H/2;for(let i=0;i<90&&!s.over;i++)dodge.step(s);assert(s.over,'boss core kills')}
 {const s=dodge.init(1);clear(s);s.arT=660;s.x=s.mx=8;s.y=s.my=H/2;for(let i=0;i<200&&!s.over;i++)dodge.step(s);assert(s.over,'closing arena kills at the border')}
 {const s=dodge.init(1);clear(s);for(let n=0;n<12;n++){s.b.push({x:s.x+14,y:s.y-30,vx:0,vy:3,t:'n',h:0});for(let i=0;i<25;i++)dodge.step(s)}assert(!s.over&&s.combo>=8&&dodge.mult(s)>=3,'grazing builds the multiplier ('+s.combo+')');
  for(let i=0;i<160;i++)dodge.step(s);assert(s.combo==0,'combo fades when you stop grazing')}
 {const s=dodge.init(4);s.t=6000;s.next=s.pat=1;s.b=[];s.em.push({x:20,y:20,a:0,da:.3,every:5,arms:2,n:150,t:0,bt:'s',v:1.7});const n0=s.b.length;for(let i=0;i<40;i++)dodge.step(s);
  assert(s.b.every(b=>b.t=='s')&&s.lz.length==0&&s.mn.length==0,'nothing else spawns during a swirl')}
 {const a=dodge.daily(77),b=dodge.daily(77);run(a,2000);run(b,2000);assert(a.score==b.score&&a.b.length==b.b.length,'daily run is the same for everyone');
  const d=dodge.daily(5);clear(d);d.t=2699;dodge.step(d);assert(d.win&&d.daily,'surviving 45 s wins the daily')}
 {localStorage.dodge_diff='2';const h=dodge.init();localStorage.dodge_diff='1';const z=dodge.init();localStorage.dodge_diff='0';assert(dodge.sp(h)>dodge.sp(z)*1.5,'Enfer is much faster than Zen')}
 {localStorage.best_dodge_enfer='900';localStorage.dodge_diff='2';assert(dodge.bk()=='dodge_enfer'&&dodge.init().best==900,'Enfer has its own record');localStorage.dodge_diff='1';assert(dodge.init().best!=900&&dodge.bk(dodge.init())=='dodge_zen','Zen record is separate');
  localStorage.dodge_diff='0';assert(dodge.bk(dodge.daily(3))=='dodge','daily counts as Normal')}
 const s=dodge.init();s.shield=600;s.b.push({x:s.x,y:s.y,vx:0,vy:0,t:'n',h:0});dodge.step(s);assert(!s.over&&!s.shield,'shield absorbs')}
// Flow: every level is a full, valid partition; replaying the solution by drag wins
for(const[w,h]of[[600,300],[300,300],[300,600]]){W=w;H=h;
 for(let lvl=1;lvl<=FMAX;lvl++){const s=flow.make(lvl),n=s.cols*s.rows,seen=new Set();
  for(const seg of s.sol){assert(seg.length>=3,'segment ≥3');seg.forEach((v,i)=>{assert(!seen.has(v));seen.add(v);if(i){const a=seg[i-1];assert(Math.abs(a%s.cols-v%s.cols)+Math.abs((a/s.cols|0)-(v/s.cols|0))==1,'adjacent')}})}
  assert.equal(seen.size,n,'covers grid');assert.equal(flow.make(lvl).sol.join('|'),s.sol.join('|'),'level is fixed');
  const g=flow.geo(s),at=v=>[g.x0+(v%s.cols+.5)*g.z,g.y0+((v/s.cols|0)+.5)*g.z];
  s.sol.forEach(seg=>{flow.click(s,...at(seg[0]));seg.slice(1).forEach(v=>flow.drag(s,...at(v)));flow.up(s)});
  assert(s.win,'solution wins lvl '+lvl)}}
// Flow rules: crossing another colour cuts it; connected-but-not-full does not win
{W=600;H=300;assert(flow.daily(20000).daily&&flow.daily(20000).k>=10,'flow daily is big');const s=flow.make(1),g=flow.geo(s),at=v=>[g.x0+(v%s.cols+.5)*g.z,g.y0+((v/s.cols|0)+.5)*g.z];
 const a=s.sol[0];flow.click(s,...at(a[0]));flow.drag(s,...at(a[1]));assert.deepEqual(s.paths[0],[a[0],a[1]]);
 flow.drag(s,...at(a[0]));assert.deepEqual(s.paths[0],[a[0]],'backtrack');flow.up(s);assert(!s.win)}
console.log('new games OK: stack, dodge, flow ('+FMAX+' levels × 3 shapes)');
