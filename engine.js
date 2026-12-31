// Pure rules: no page access here, so tests can load this block alone. s = the suspect, c = the investigator.
const FILMS=[
// name, art, place, witness, evidence. The last three are shifty: their alibis are fakes.
['The 39 Steps','stairs','Scottish moors','Pamela','Bullet-stopping hymnbook'],
['Young and Innocent','drum','The Grand Hotel',"The constable's daughter",'Stolen raincoat'],
['Saboteur','torch','Statue of Liberty','The blind man in the cabin',"Fry's envelope"],
['I Confess','church','Quebec church','Ruth','Bloodstained cassock'],
['Dial M for Murder','key','The London flat','Mark, the crime writer','Hidden latchkey'],
['To Catch a Thief','cat','Riviera rooftops','Frances','List of insured jewels'],
['The Wrong Man','hat','The Stork Club','A vacation card player','The swollen jaw'],
['North by Northwest','plane','Mount Rushmore','Eve Kendall','Microfilm in a statuette'],
['Frenzy','tie','Covent Garden','Babs','Potato dust'],
['Strangers on a Train','rails','The amusement park','The tipsy professor','Engraved lighter'],
['Les Diaboliques','pool','The school pool','Nicole','The dry-cleaned suit'],
['Charade','stamp','Paris stamp market','The man with too many names','Rare stamps']];
const TYPES=['Place','Witness','Evidence'];
const LIES=2,DAWN=9,START=4,DRAW=2,REAL=7,FAKE=9,MAXHAND=6;
const SDECK={sleight:2,lawyer:3,fixer:2,feet:2},CDECK={check:12,peek:5,lean:3,shake:3,bury:4,raid:2};
const SUSPECTS={
lonely:['The Lonely Man','Interrogate and Shakedown never work on him.','Nobody will take his case, so there is 1 fewer Lawyer in the deck.'],
business:['The Businessman','Starts with a Lawyer already hired.','Has 3 fewer real alibis in the deck.'],
charmer:['The Charmer',"The first lie you're caught in doesn't count.",'Can hold only 4 cards.'],
thief:['The Retired Thief','Sleight of Hand takes 2 cards.','Has a record, so dawn comes 1 turn sooner.'],
amnesia:['The Amnesiac','Throwing in your hand draws 6 cards, not 4.','Interrogate shows the whole hand.'],
schemer:['The Schemer','After replacing an alibi, play another card.','Has 1 fewer real alibi in the deck.']};
const COPS={
eye:['The Private Eye','After an Eyewitness, play another card.','Has no badge, so there are no Raids in the deck.'],
clean:['The Clean Cop','When a Check finds a real alibi, draw 2 cards.','Plays fair, so there are no Shakedowns in the deck.'],
dirty:['The Dirty Cop','Shakedown takes 2 cards.','When a Check finds a real alibi, lose a random card.'],
reporter:['The Reporter','Interrogate shows the whole hand, and you play another card.','Burns her sources, so there are 3 fewer Checks in the deck.'],
insure:['The Insurance Man','Buried Evidence works on face-down alibis too.','Has 5 fewer Checks and 1 fewer Buried Evidence.'],
chief:['The Inspector','Starts with 2 extra cards.','Goes by the book, so there are 3 fewer Checks in the deck.']};
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const alibi=c=>c.k==='real'||c.k==='fake';
const rep=o=>Object.entries(o).flatMap(([k,n])=>Array.from({length:n},()=>({k})));
const film=(a,z,n,k)=>shuffle(Array.from({length:(z-a)*3},(_,i)=>a*3+i)).slice(0,n).map(f=>({k,f,t:f%3}));
const limit=(G,w)=>w==='s'&&G.s.ch==='charmer'?4:MAXHAND;
const draw=(G,w,n=1)=>{const p=G[w],got=[];while(n-->0&&p.deck.length&&p.hand.length<limit(G,w)){const c=p.deck.pop();p.hand.push(c);got.push(c)}return got};
const newGame=(sch,cch)=>{let u=0;const tag=a=>shuffle(a).map(c=>({...c,u:u++})),cd={...CDECK};
 if(cch==='eye')cd.raid=0;if(cch==='clean')cd.shake=0;if(cch==='reporter')cd.check-=3;if(cch==='chief')cd.check-=3;if(cch==='insure'){cd.check-=5;cd.bury-=1}
 const sd=[...film(0,9,REAL-(sch==='schemer'?1:sch==='business'?3:0),'real'),...film(9,12,9,'fake'),...film(9,12,FAKE-9,'fake'),...rep(sch==='lonely'?{...SDECK,lawyer:2}:SDECK)];
 const G={v:2,s:{ch:sch,deck:tag(sd),hand:[],table:[null,null,null],lies:0,lawyer:sch==='business',pass:sch==='charmer'},c:{ch:cch,deck:tag(rep(cd)),hand:[]},turn:'s',round:1,over:null};
  draw(G,'s',START);draw(G,'c',START+(cch==='chief'?2:0));return G};
const dawn=G=>DAWN-(G.s.ch==='thief'?1:0);
const drop=(p,u)=>p.hand.splice(p.hand.findIndex(c=>c.u===u),1)[0];
const lose=(p,n)=>{const out=[];while(n-->0&&p.hand.length)out.push(p.hand.splice(rnd(p.hand.length),1)[0]);return out};
const down=G=>[0,1,2].filter(t=>G.s.table[t]&&!G.s.table[t].up);
const full=G=>G.s.table.every(Boolean);
const targets=(G,k)=>k==='bury'?[0,1,2].filter(t=>{const x=G.s.table[t];return x&&!x.lock&&(x.up||G.c.ch==='insure')}):k==='peek'?down(G).filter(t=>!G.s.table[t].peek):down(G).filter(t=>!G.s.table[t].lock);
const canPlay=(G,c)=>alibi(c)?!(G.s.table[c.t]&&(G.s.table[c.t].up||G.s.table[c.t].lock)):c.k==='sleight'?G.c.hand.length>0:c.k==='lawyer'?!G.s.lawyer:
 ['check','peek','bury','fixer','raid','feet'].includes(c.k)?targets(G,c.k).length>0:G.s.hand.length>0&&G.s.ch!=='lonely';
const checkOne=(G,t,r)=>{const x=G.s.table[t],p=G.c;if(x.c.k==='fake'){G.s.table[t]=null;(r.fakes=r.fakes||[]).push(x.c);if(G.s.pass){G.s.pass=false;r.charmed=true}else G.s.lies++}
 else{x.up=true;(r.reals=r.reals||[]).push(x.c);if(p.ch==='clean')r.drew=[...(r.drew||[]),...draw(G,'c',2)];if(p.ch==='dirty')r.lost=[...(r.lost||[]),...lose(p,1)]}};
// Play card u. at = the alibi (by type) it targets. Returns what happened; r.again means play another card.
const play=(G,w,u,at)=>{const p=G[w],c=drop(p,u),r={k:c.k,c,at};
 if(alibi(c)){r.old=G.s.table[c.t]?.c;G.s.table[c.t]={c,up:false,peek:false,lock:false};r.again=!!r.old&&p.ch==='schemer';return r}
 if(c.k==='sleight')r.took=lose(G.c,p.ch==='thief'?2:1);
 if(c.k==='lawyer')p.lawyer=true;
 if(c.k==='fixer')G.s.table[at].lock=true;
 if(c.k==='feet'){r.gone=G.s.table[at].c;G.s.table[at]=null;p.hand.push(r.gone);r.again=true}
 if(c.k==='check'||c.k==='raid'){if(G.s.lawyer){G.s.lawyer=false;r.blocked=true}else for(const t of c.k==='raid'?targets(G,'raid'):[at])checkOne(G,t,r)}
 if(c.k==='peek'){const x=G.s.table[at];x.peek=true;r.saw=x.c;r.again=p.ch==='eye'}
 if(c.k==='lean'){const all=G.c.ch==='reporter'||G.s.ch==='amnesia';r.hand=shuffle([...G.s.hand]).slice(0,all?99:2);r.again=p.ch==='reporter'}
 if(c.k==='shake')r.took=lose(G.s,p.ch==='dirty'?2:1);
 if(c.k==='bury'){r.gone=G.s.table[at].c;G.s.table[at]=null}
 return r};
const throwIn=(G,w)=>{G[w].hand=[];return draw(G,w,w==='s'&&G.s.ch==='amnesia'?6:4)};
const judge=G=>{if(G.s.lies>=LIES)G.over={win:'c',why:'lies'};return G.over};
// A full alibi has to survive the investigator's next turn
const nextTurn=G=>{if(G.turn==='s'){G.turn='c';return}G.turn='s';if(full(G))G.over={win:'s',why:'alibi'};else if(++G.round>dawn(G)){G.round--;G.over={win:'c',why:'dawn'}}};
// ---- Bots. Each returns {u,at} or null to throw in the hand.
const by=(a,f)=>a.reduce((x,y)=>f(y)>f(x)?y:x);
const botS=G=>{const s=G.s,ok=s.hand.filter(c=>canPlay(G,c)),k=n=>ok.find(c=>c.k===n),T=s.table,liar=[0,1,2].filter(t=>T[t]&&!T[t].up&&!T[t].lock&&T[t].c.k==='fake'),open=[0,1,2].filter(t=>!T[t]),left=dawn(G)-G.round;
 const real=ok.filter(c=>c.k==='real'),fake=ok.filter(c=>c.k==='fake'&&!T[c.t]),fresh=real.filter(c=>!T[c.t]),fix=real.filter(c=>liar.includes(c.t));
 if(liar.length&&k('fixer')&&Math.random()<.85)return{u:k('fixer').u,at:by(liar,t=>T[t].peek?1:0)};
 const known=fix.find(c=>T[c.t].peek);if(known)return{u:known.u};
 const seen=liar.find(t=>T[t].peek);if(seen!==undefined&&k('feet'))return{u:k('feet').u,at:seen};
 if(liar.length&&k('lawyer')&&Math.random()<(open.length?.5:.9))return{u:k('lawyer').u};
 if(fresh.length)return{u:fresh[rnd(fresh.length)].u};
 if(fix.length&&Math.random()<.7)return{u:fix[0].u};
 const brave=[.75,.35][Math.min(1,s.lies)]+(s.lawyer?.4:0)+(left<=open.length?.5:0);
 if(fake.length&&Math.random()<brave)return{u:fake[rnd(fake.length)].u};
 if(k('sleight'))return{u:k('sleight').u};if(k('lawyer'))return{u:k('lawyer').u};if(k('fixer')&&open.length<3)return{u:k('fixer').u,at:targets(G,'fixer')[0]};
 return Math.random()<.6||!fake.length?null:{u:fake[0].u}};
const botC=G=>{const s=G.s,h=G.c.hand,k=n=>h.find(c=>c.k===n&&canPlay(G,c)),T=s.table,un=targets(G,'check'),bad=un.find(t=>T[t].peek&&T[t].c.k==='fake'),q=un.filter(t=>!T[t].peek),last=full(G);
 if(bad!==undefined&&k('check')&&!s.lawyer)return{u:k('check').u,at:bad};
 if(k('raid')&&un.length>1&&(!s.lawyer||last))return{u:k('raid').u};
 if(last&&k('bury')){return{u:k('bury').u,at:targets(G,'bury')[0]}}
 if(k('peek')&&!last&&Math.random()<.6)return{u:k('peek').u,at:by(targets(G,'peek'),()=>Math.random())};
 if(k('check')&&q.length&&(last||Math.random()<.75))return{u:k('check').u,at:q[rnd(q.length)]};
 if(k('bury'))return{u:k('bury').u,at:targets(G,'bury')[0]};
 if(k('shake')&&Math.random()<.8)return{u:k('shake').u};
 if(k('lean')&&Math.random()<.6)return{u:k('lean').u};
 if(k('peek'))return{u:k('peek').u,at:targets(G,'peek')[0]};if(k('raid')&&!s.lawyer)return{u:k('raid').u};if(k('check')&&q.length)return{u:k('check').u,at:q[0]};if(k('shake'))return{u:k('shake').u};return null};
