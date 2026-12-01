// Fairness check for Goose Run: a look-ahead bot (tries jump / short jump / duck / nothing each frame)
// must survive long runs, i.e. the spawner never creates an impossible pattern. Run: node test_runner.js
const html=require('fs').readFileSync(__dirname+'/index.html','utf8');
var ink=()=>'',INK=()=>'',LIGHT=false; // theme helpers (visual only)
const burst=()=>{},shake=()=>{},hitstop=()=>{},floatTxt=()=>{},kick=()=>{},FX={low:()=>true},ease={outCubic:t=>t,outBack:t=>t,clamp:t=>t}; // effects are visual only
const src=html.slice(html.indexOf('const GY='),html.indexOf('/* ---------- Maze chase'));
let W=300,H=300,skin=0;const SKINS=[{n:""}],localStorage={};
eval(src+';globalThis.runner=runner');
const clone=s=>JSON.parse(JSON.stringify(s));
// play an action for n frames then idle; true if alive after `look` frames (spawns frozen by cloning → uses same RNG-free future as far as visible)
function survives(s,act,look){s=clone(s);act={hold:0,...act};const mx=Math.max(0,...s.o.map(o=>o.x)),tg=s.o.find(o=>o.x+o.w>30); // judge only obstacles already on screen
 {for(let t=0;t<look;t++){if(t==0){if(act.jump)runner.key(s,' ');if(act.duck)runner.key(s,'ArrowDown')}
  if(t==act.hold){runner.keyup(s,' ')}if(act.duck&&t==act.duckFor)runner.keyup(s,'ArrowDown');
  runner.step(s);s.o=s.o.filter(o=>o.x<=mx);if(s.over)return false
  if(s.y==0&&(!tg||tg.x+tg.w<30))return true} // nearest obstacle cleared and landed: re-plan from here
 return true}}
const ACTS=[{},{duck:1,duckFor:30},{jump:1,hold:2},{jump:1,hold:30}];
for(let run=0;run<15;run++){
 const s=runner.init();let plan=null,pt=0;
 for(let t=0;t<12000&&!s.over;t++){ // 12000 frames ≈ 3.3 min at 60fps, max speed reached at ~2 min
  const near=s.o.some(o=>o.x<46+s.v*40&&o.x+o.w>30);
  if(near&&(!plan||(pt>3&&s.y==0&&!s.duck))){plan=ACTS.find(a=>survives(s,a,90))||{};pt=0;
   if(plan.jump)runner.key(s,' ');if(plan.duck)runner.key(s,'ArrowDown')}
  if(plan&&plan.jump&&pt==plan.hold)runner.keyup(s,' ');if(plan&&plan.duck&&pt==plan.duckFor)runner.keyup(s,'ArrowDown');
  if(plan&&!plan.jump&&!plan.duck)plan=null; // idle: re-decide next frame
  pt++;runner.step(s);
 }
 if(s.over){console.log('bot died at frame',s.t,'speed',(s.v/runner.K).toFixed(2),'(Chrome units)');process.exit(1)}
}
console.log('runner OK: look-ahead bot survived 15 runs up to max speed');
