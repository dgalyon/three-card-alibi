// Plays thousands of bot-vs-bot games for every matchup and prints how often the suspect wins.
// Run:  node tests/balance.js      Fewer games:  set N first, e.g. in PowerShell  $env:N=500; node tests/balance.js
// Try a rule change without editing:  node tests/balance.js "DAWN=9=>DAWN=8"
let src=require('fs').readFileSync(require('path').join(__dirname,'../engine.js'),'utf8');for(const a of process.argv.slice(2)){const [x,y]=a.split('=>');if(!src.includes(x))throw x;src=src.replace(x,y)}
new Function("process",src+`
const M={turns:0,none:0,fakes:0,got:0};
function sim(a,b){const G=newGame(a,b);let guard=0;while(!G.over){if(guard++>99)throw 'long';const w=G.turn;draw(G,w,DRAW);M.turns++;
 for(let n=0;n<4;n++){const x=(w==='s'?botS:botC)(G);if(!x){if(!n){throwIn(G,w);M.none++}break}const c=G[w].hand.find(c=>c.u===x.u);if(!canPlay(G,c))throw 'illegal '+c.k;const r=play(G,w,x.u,x.at);if(c.k==='fake')M.fakes++;if(r.fakes)M.got+=r.fakes.length;if(judge(G)||!r.again)break}
 if(!G.over)nextTurn(G)}return G}
const N=+process.env.N||3000,P=x=>(100*x).toFixed(0).padStart(3),S=Object.keys(SUSPECTS),C=Object.keys(COPS);let W=0,R=0;const why={},cs={};
console.log('suspect wins %'.padEnd(12),C.map(c=>c.padStart(8)).join(''),'     avg');
for(const a of S){let t=0;const row=C.map(b=>{let w=0;for(let i=0;i<N;i++){const G=sim(a,b);w+=G.over.win==='s';R+=G.round;why[G.over.why]=(why[G.over.why]||0)+1}t+=w;cs[b]=(cs[b]||0)+w;return P(w/N).padStart(8)});W+=t;console.log(a.padEnd(14),row.join(''),P(t/N/6).padStart(8))}
console.log('avg'.padEnd(14),C.map(b=>P(cs[b]/N/6).padStart(8)).join(''),P(W/N/36).padStart(8),' turns',(R/N/36).toFixed(1),JSON.stringify(why),'no play',(100*M.none/M.turns).toFixed(0)+'%','fakes/game',(M.fakes/N/36).toFixed(1),'caught',(M.got/N/36).toFixed(1))`)(process);
