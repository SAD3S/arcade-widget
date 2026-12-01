// Blocks self-check: 7-bag gives every piece once per 7, line clears count right, hold swaps once per piece,
// lock delay waits ~30 ticks on the floor, and a random game never crashes. Run: node test_blocks.js
const html=require('fs').readFileSync(__dirname+'/index.html','utf8');
var ink=()=>'',INK=()=>'',LIGHT=false; // theme helpers (visual only)
const burst=()=>{},shake=()=>{},hitstop=()=>{},floatTxt=()=>{},FX={low:()=>true},ease={outCubic:t=>t};
const S=300,c={},rr=()=>{};eval(html.slice(html.indexOf('const PCS='),html.indexOf('/* ---------- Loops'))+';globalThis.blocks=blocks');
const assert=require('assert');
{const s=blocks.init(),seen=[s.id];for(let k=0;k<6;k++){blocks.spawn(s);seen.push(s.id)}assert.deepStrictEqual([...seen].sort(),[0,1,2,3,4,5,6],'7-bag: '+seen)}
{const s=blocks.init();for(let y=16;y<20;y++)s.g[y]=[1,1,1,1,1,1,1,1,1,0].map(v=>v?'L':0); // 4 rows missing the last column
 blocks.spawn(s,0);blocks.key(s,'ArrowUp');for(let k=0;k<10;k++)blocks.key(s,'d'),blocks.keyup(s,'d');blocks.key(s,' ');
 assert(s.flash&&s.flash.rows.length==4,'vertical I should clear 4 rows');for(let k=0;k<12;k++)blocks.step(s);
 assert.equal(s.lines,4);assert(s.g.every(r=>r.every(v=>!v)),'board empty after tetra')}
{const s=blocks.init(),a=s.id;blocks.key(s,'c');assert.equal(s.hold,a);const b=s.id;blocks.key(s,'c');assert.equal(s.id,b,'hold only once per piece')}
{const s=blocks.init();while(!blocks.col(s,s.m,s.x,s.y+1))s.y++;const id=s.id;let n=0;while(s.m&&s.id==id&&n<100){blocks.step(s);n++}assert(n>=29&&n<=31,'lock delay ticks: '+n)}
for(let g=0;g<50;g++){const s=blocks.init();for(let t=0;t<20000&&!s.over;t++){if(Math.random()<.05)blocks.key(s,['a','d','w',' '][Math.random()*4|0]);if(Math.random()<.3)['a','d'].forEach(k=>blocks.keyup(s,k));blocks.step(s)}}
console.log('blocks OK');
