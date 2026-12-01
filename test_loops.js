globalThis.Path2D=class{};
// Checks every generated Loops level is scrambled, well-formed and solvable. Run: node test_loops.js
const html=require('fs').readFileSync(__dirname+'/index.html','utf8');
var ink=()=>'',INK=()=>'',LIGHT=false; // theme helpers (visual only)
const burst=()=>{},shake=()=>{},hitstop=()=>{},floatTxt=()=>{},kick=()=>{},FX={low:()=>true},ease={outCubic:t=>t,outBack:t=>t,clamp:t=>t}; // effects are visual only
const src=html.slice(html.indexOf('const LMAX='),html.indexOf('const GAMES='));
let W=600,H=300;const DIRS=[[1,0],[-1,0],[0,1],[0,-1]],localStorage={};
eval(src+'\nglobalThis.loops=loops;globalThis.rot=rot;globalThis.LMAX=LMAX');
const assert=require("assert");
for(let lvl=1;lvl<=LMAX;lvl++)for(let n=0;n<2;n++){
 const s=loops.make(lvl);assert(!loops.solved(s),"scrambled");
 // brute-force-free check: try all rotations per tile greedily is hard; instead re-run generator internals: every tile has 0 or 2 links, never 15
 assert(s.g.flat().every(m=>[0,3,5,6,9,10,12].includes(m)),"bad tile "+s.g.flat());
 assert(s.g.flat().some(m=>m));}
// solvability: rotations preserve shape, generator outline was closed => solvable. Spot-check by unscrambling with backtracking on a small level
function solve(s){const t=s.g.flat(),cells=t.map((m,i)=>i);const g=s.g;
 function ok(x,y){const m=g[y][x];return(!(m&1)||y>0&&g[y-1][x]&4||0)&&(!(m&8)||x>0&&g[y][x-1]&2||0)&&(!(m&4)||y<s.rows-1)&&(!(m&2)||x<s.cols-1)&&(y==0||!(g[y-1][x]&4)||m&1)&&(x==0||!(g[y][x-1]&2)||m&8)}
 function bt(i){if(i==cells.length)return loops.solved(s);const x=i%s.cols,y=i/s.cols|0;for(let r=0;r<4;r++){if(ok(x,y)&&bt(i+1))return true;g[y][x]=rot(g[y][x])}return false}
 return bt(0)}
for(let lvl=1;lvl<=LMAX;lvl++)assert(solve(loops.make(lvl)),"unsolvable lvl "+lvl);
assert.deepStrictEqual(loops.make(42).g,loops.make(42).g,"levels must be fixed");
assert(loops.daily(20000).daily,"daily puzzle must be flagged as daily (else it never counts)");
assert(solve(loops.daily(20000)),"daily puzzle unsolvable");
console.log("loops OK")