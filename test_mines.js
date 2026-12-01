// Mines self-check: first click is always safe and opens an area, numbers match neighbours, chord opens around a
// fully-flagged number, revealing every safe tile wins, clicking a mine loses. Run: node test_mines.js
const html=require('fs').readFileSync(__dirname+'/index.html','utf8');
var ink=()=>'',INK=()=>'',LIGHT=false,burst=()=>{},shake=()=>{},hitstop=()=>{},floatTxt=()=>{},FX={low:()=>true},ease={clamp:t=>t,outBack:t=>t,outCubic:t=>t};
const localStorage={},best=()=>0,c={},rr=()=>{};let W=300,H=300;
eval(html.slice(html.indexOf('const MCOL='),html.indexOf('const GAMES='))+';globalThis.mines=mines');
const assert=require('assert'),{z,x0,y0}=(()=>{const s=mines.init();return mines.geo(s)})();
const at=(s,i)=>[x0+(i%s.cols+.5)*z,y0+((i/s.cols|0)+.5)*z];
for(let g=0;g<300;g++){const s=mines.init(),k=Math.random()*s.g.length|0;mines.click(s,...at(s,k));
 assert(!s.over,'first click must be safe');assert(s.g.filter(q=>q.mine).length==s.m,'mine count');
 for(const j of[k,...mines.nb(s,k)])assert(!s.g[j].mine,'no mine around the first click');
 assert(s.g[k].open&&s.g[k].n==0&&s.score>1,'first click opens an area');
 s.g.forEach((q,i)=>assert.equal(q.n,mines.nb(s,i).filter(j=>s.g[j].mine).length));
 // solve by cheating: flag every mine, chord/open the rest → must win
 s.g.forEach((q,i)=>{if(q.mine&&!q.flag)mines.click(s,...at(s,i),true)});
 s.g.forEach((q,i)=>{if(!q.mine&&!q.open&&!s.win)mines.click(s,...at(s,i))});
 assert(s.win&&!s.over,'revealing all safe tiles wins');
 const t=mines.init();mines.click(t,...at(t,0));const bad=t.g.findIndex(q=>q.mine);mines.click(t,...at(t,bad));assert(t.over||t.win,'mine click loses (unless the first click already won)')}
{const s=mines.init();mines.click(s,...at(s,0));const k=s.g.findIndex((q,i)=>q.open&&q.n>0&&mines.nb(s,i).some(j=>!s.g[j].open&&!s.g[j].mine));
 if(k>=0){mines.nb(s,k).forEach(j=>{if(s.g[j].mine&&!s.g[j].flag)mines.click(s,...at(s,j),true)});mines.click(s,...at(s,k));
  assert(mines.nb(s,k).every(j=>s.g[j].open||s.g[j].flag),'chord opens all unflagged neighbours')}}
// no-guess: every generated grid (3 difficulties, square and wide widget) can be cleared by logic from the first click
for(const[w,h]of[[300,300],[600,300]]){W=w;H=h;for(let d=0;d<3;d++){localStorage.mines_lvl=String(d);let worst=0;
 for(let g=0;g<25;g++){const s=mines.init(),k=Math.random()*s.g.length|0,t0=Date.now();mines.gen(s,k);worst=Math.max(worst,Date.now()-t0);assert(mines.solvable(s,k),'grid needs a guess (d'+d+' '+w+'x'+h+')')}
 assert(worst<400,'generation too slow: '+worst+'ms');console.log('  mines d'+d,w+'x'+h,'worst gen',worst+'ms')}}
localStorage.mines_lvl='0';W=300;H=300;
console.log('mines OK');
