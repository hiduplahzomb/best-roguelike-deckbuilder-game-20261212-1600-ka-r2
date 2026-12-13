// PAPER TIDE — a bright origami roguelike deckbuilder. Canvas 2D, no libraries, offline.
import {CARDS,CARD,ENEMIES,RELICS,ACTS,STARTER} from './data.js';
import {backdrop,boatNami,beast,cardArt,rr,circ,ell,poly,INK,CREAM,CORAL,ORANGE,SUN,TEAL,CYAN,PINK,GREEN,PURPLE} from './art.js';

const cv=document.getElementById('c'),g=cv.getContext('2d');
const Q=new URLSearchParams(location.search);
let seed=(parseInt(Q.get('seed')||'7',10)||7)>>>0;
function rng(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
const ri=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=a=>a[Math.floor(rng()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let AC=null;function beep(f=660,d=.09,type='triangle'){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(.06,AC.currentTime);v.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(v).connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}

const S={screen:'map',started:false,act:1,floor:1,hp:72,maxhp:72,gold:99,deck:STARTER.map(id=>({id,up:0})),
 relics:[],map:[],node:null,visited:new Set(),combat:null,log:'The tide is rising. Fold something brave.',
 stats:{kills:0,played:0,damage:0,turns:0,goldEarned:0,elites:0,floors:0},draft:null,shop:null,event:null,rest:null,
 floaters:[],banner:'',bannerT:0,sel:-1,over:false,score:0,time0:Date.now(),finalTime:'',rewardGold:0,newRelic:null,nodeKind:''};
let buttons=[],T=0;

function genMap(act){
 const rows=[];const kinds=['battle','battle','battle','event','rest','shop','treasure','elite'];
 for(let r=0;r<8;r++){const n=r===0?3:ri(3,4),row=[];
  for(let i=0;i<n;i++){let kind=r===0?'battle':pick(kinds);
   if(r===3&&i===1)kind='elite'; if(r===6&&i===0)kind='rest'; if(r===5&&i===n-1)kind='shop';
   row.push({id:`a${act}r${r}n${i}`,row:r,col:i,kind,x:190+i*(720/Math.max(1,n-1||1))+(n===1?360:0),y:788-r*60,edges:[]});}
  rows.push(row);}
 const boss={id:`a${act}boss`,row:8,col:0,kind:'boss',x:550,y:246,edges:[]};
 for(let r=0;r<8;r++){const next=r<7?rows[r+1]:[boss];
  for(const nd of rows[r]){const sorted=[...next].sort((a,b)=>Math.abs(a.x-nd.x)-Math.abs(b.x-nd.x));
   nd.edges=[sorted[0].id];if(next.length>1&&rng()<.55&&sorted[1])nd.edges.push(sorted[1].id);}
  // guarantee every next node reachable
  for(const nx of next)if(!rows[r].some(nd=>nd.edges.includes(nx.id))){
   const near=[...rows[r]].sort((a,b)=>Math.abs(a.x-nx.x)-Math.abs(b.x-nx.x))[0];near.edges.push(nx.id);}}
 return [...rows.flat(),boss];
}
function nodeById(id){return S.map.find(n=>n.id===id);}
function available(){if(!S.node)return S.map.filter(n=>n.row===0);const cur=nodeById(S.node);return cur?cur.edges.map(nodeById).filter(Boolean):[];}
function hasRelic(id){return S.relics.some(r=>r.id===id);}
function gainRelic(specific){const pool=RELICS.filter(r=>!hasRelic(r.id));if(!pool.length)return null;
 const r=specific||pick(pool);S.relics.push(r);
 if(r.id==='lucky-crane'){S.maxhp+=8;S.hp=Math.min(S.maxhp,S.hp+8);} return r;}
function gainGold(n){if(hasRelic('golden-fold'))n=Math.round(n*1.25);S.gold+=n;S.stats.goldEarned+=n;return n;}

function startRun(){S.act=1;S.floor=1;S.hp=S.maxhp=72;S.gold=99;S.deck=STARTER.map(id=>({id,up:0}));
 S.relics=[];S.stats={kills:0,played:0,damage:0,turns:0,goldEarned:0,elites:0,floors:0};
 S.map=genMap(1);S.node=null;S.visited=new Set();S.screen='map';S.over=false;S.time0=Date.now();
 S.log='Act I — Shallows of Salt. Choose an island.';}

function spawnEnemy(def,scale=1){const hp=Math.round(def.hp*scale*(0.94+rng()*0.12));
 return{def,name:def.name,kind:def.kind,hp,maxhp:hp,block:0,soak:0,torn:0,soggy:0,str:0,move:0,hurt:0,phase:1,
  intent:def.moves[0]};}
function startCombat(kind){
 const pool=ENEMIES.filter(e=>e.act===S.act&&e.tier===kind);
 let defs=[];
 if(kind==='boss')defs=[ENEMIES.find(e=>e.id===ACTS[S.act-1].boss)];
 else if(kind==='elite')defs=[pick(pool)];
 else{const n=S.act===1?ri(1,2):ri(2,3);for(let i=0;i<n;i++)defs.push(pick(pool));}
 const enemies=defs.map(d=>spawnEnemy(d,1+(S.floor%9)*0.02));
 if(hasRelic('storm-jar'))enemies.forEach(e=>e.soak+=3);
 if(hasRelic('final-page')&&kind==='boss')enemies.forEach(e=>e.torn+=3);
 S.combat={enemies,hand:[],draw:shuffle(S.deck.map(c=>({...c}))),discard:[],exhaust:[],
  energy:3,maxEnergy:3,turn:1,block:hasRelic('tide-bell')?8:0,str:hasRelic('paper-crown')?1:0,
  powers:{},chain:0,kind,playedThisTurn:0};
 if(hasRelic('sun-sail'))S.combat.energy+=1;
 drawCards(5+(hasRelic('brass-compass')?1:0));
 S.screen='combat';S.sel=-1;
 S.banner=kind==='boss'?`${defs[0].name} — PHASE 1/3`:kind==='elite'?'ELITE — '+defs[0].name:defs.map(d=>d.name).join(' + ');
 S.bannerT=3;S.log=`Turn 1 — ${defs.map(d=>d.name).join(', ')} block the channel!`;beep(440,.12);
}
function drawCards(n){const c=S.combat;for(let i=0;i<n;i++){
 if(!c.draw.length){if(!c.discard.length)break;c.draw=shuffle(c.discard);c.discard=[];S.log='Discard pile reshuffled into the deck.';}
 if(c.hand.length<10)c.hand.push(c.draw.pop());}}
function effOf(inst){const base=CARD(inst.id),e={...base.eff};
 if(inst.up){if(e.dmg)e.dmg+=3;if(e.block)e.block+=3;if(e.heal)e.heal+=3;if(e.soak)e.soak+=1;if(e.torn)e.torn+=1;if(e.soggy)e.soggy+=1;}
 return e;}
function needsTarget(inst){const e=effOf(inst);return (e.dmg&&!e.aoe)||((e.soak||e.torn||e.soggy)&&!e.aoe);}
function floater(x,y,text,color=CORAL,size=54,hold=false){S.floaters.push({x,y,text,color,size,t:0,hold});}
function damageEnemy(e,amount,x=1080,y=330){let dmg=amount;if(e.torn>0)dmg=Math.round(dmg*1.5);
 const blocked=Math.min(e.block,dmg);e.block-=blocked;dmg-=blocked;e.hp-=dmg;e.hurt=.35;
 S.stats.damage+=dmg;floater(x,y,'-'+dmg,CORAL,58);
 if(e.def.tier==='boss'){const ph=e.hp>e.maxhp*.66?1:e.hp>e.maxhp*.33?2:3;
  if(ph>e.phase){e.phase=ph;S.banner=`PHASE ${ph}/3 — ${e.name} ${ph===3?'TEARS THE MAP':'UNFOLDS FURTHER'}`;S.bannerT=3.4;e.str+=2;beep(196,.3,'sawtooth');}}
 return dmg;}
function playCard(idx,targetIdx=-1){const c=S.combat;if(!c||S.screen!=='combat')return;
 const inst=c.hand[idx];if(!inst)return;const card=CARD(inst.id),e=effOf(inst);
 if(card.cost>c.energy){S.log=`Not enough Energy for ${card.name} (cost ${card.cost}).`;beep(180,.1);return;}
 const alive=c.enemies.map((en,i)=>[en,i]).filter(([en])=>en.hp>0);
 if(needsTarget(inst)&&targetIdx<0){if(S.sel===idx)targetIdx=alive[0][1];else{S.sel=idx;S.log=`Choose a target for ${card.name} — click a beast (or press ${idx+1} again).`;return;}}
 c.energy-=card.cost;c.hand.splice(idx,1);S.sel=-1;c.chain++;c.playedThisTurn++;S.stats.played++;
 if(hasRelic('ink-bottle')&&S.stats.played%3===0)drawCards(1);
 const targets=e.aoe?alive.map(([en])=>en):targetIdx>=0?[c.enemies[targetIdx]]:[];
 if(e.dmg){const hits=e.hits||1;for(let h=0;h<hits;h++)for(const en of targets)if(en.hp>0)
   damageEnemy(en,e.dmg+c.str,enemyX(c.enemies.indexOf(en)),300-h*36);}
 if(e.block){c.block+=e.block;floater(300,330,'+'+e.block+' HULL',TEAL,38);}
 if(e.soak)targets.forEach(en=>en.soak+=e.soak);
 if(e.torn)targets.forEach(en=>en.torn+=e.torn);
 if(e.soggy)targets.forEach(en=>en.soggy+=e.soggy);
 if(e.str)c.str+=e.str;
 if(e.power)c.powers[e.power]=(c.powers[e.power]||0)+1;
 if(e.heal)S.hp=Math.min(S.maxhp,S.hp+e.heal);
 if(e.self)S.hp-=e.self;
 if(e.energy)c.energy+=e.energy;
 if(e.draw)drawCards(e.draw);
 if(card.type==='Power'||e.exhaust)c.exhaust.push(inst);else c.discard.push(inst);
 S.log=`${card.name}${inst.up?'+':''} folded! ${c.chain>1?'FOLD CHAIN x'+c.chain+'.':''}`;beep(620+c.chain*70,.09);
 checkCombatEnd();}
function enemyX(i){const c=S.combat;if(!c)return 1080;const n=c.enemies.length;
 return n===1?1090:n===2?[950,1300][i]:[830,1090,1350][i];}
function checkCombatEnd(){const c=S.combat;if(!c)return false;
 if(S.hp<=0){S.hp=0;endRun(false);return true;}
 if(c.enemies.every(e=>e.hp<=0)){const kind=c.kind;
  S.stats.kills+=c.enemies.length;if(kind==='elite')S.stats.elites++;
  let gold=kind==='boss'?150:kind==='elite'?ri(38,55):ri(14,28);
  if(kind==='elite'&&hasRelic('whale-song'))gold+=40;
  S.rewardGold=gainGold(gold);
  if(hasRelic('coral-heart'))S.hp=Math.min(S.maxhp,S.hp+6);
  S.newRelic=(kind==='elite'||kind==='boss')?gainRelic():null;
  S.combat=null;
  if(kind==='boss'&&S.act===3){endRun(true);return true;}
  if(kind==='boss'){S.act++;S.map=genMap(S.act);S.node=null;S.visited=new Set();
   S.hp=Math.min(S.maxhp,S.hp+Math.round(S.maxhp*.3));S.screen='map';
   S.log=`${ACTS[S.act-1].name} — the boat sails on, patched and proud.`;return true;}
  makeDraft(kind);return true;}
 return false;}
function makeDraft(kind){const pool=CARDS.filter(c=>kind==='elite'?c.rarity!=='Common':true);
 const choices=[];while(choices.length<3){const c=pick(pool);
  if(kind!=='elite'&&rng()<.45&&c.rarity==='Rare')continue;
  if(!choices.includes(c.id))choices.push(c.id);}
 S.draft={choices,kind};S.screen='draft';}
function endTurn(){const c=S.combat;if(!c||S.screen!=='combat')return;
 S.stats.turns++;S.sel=-1;
 for(const e of c.enemies){if(e.hp<=0)continue;
  if(e.soak>0){e.hp-=e.soak;floater(enemyX(c.enemies.indexOf(e)),360,'-'+e.soak+' SOAK',CYAN,34);e.soak=Math.max(0,e.soak-1);}
  if(e.hp<=0)continue;
  const [type,val]=e.intent;
  if(type==='ATK'){let dmg=val+e.str+(e.def.tier==='boss'?(e.phase-1)*3:0);
   if(e.soggy>0)dmg=Math.round(dmg*.75);
   const blocked=Math.min(c.block,dmg);c.block-=blocked;S.hp-=(dmg-blocked);
   floater(300,300,'-'+(dmg-blocked),CORAL,52);S.log=`${e.name} hits for ${dmg}${blocked?` (${blocked} blocked by Hull)`:''}.`;beep(220,.14,'sawtooth');}
  else if(type==='WARD'){e.block+=val;S.log=`${e.name} folds a Ward (+${val}).`;}
  else if(type==='HEX'){c.discard.push({id:'splash',up:0});S.hp-=2;S.log=`${e.name} hexes the boat — soggy card shuffled in, -2 HP.`;}
  else if(type==='BUFF'){e.str+=val;S.log=`${e.name} puffs up (+${val} Strength).`;}
  if(e.torn>0)e.torn--; if(e.soggy>0)e.soggy--;
  e.move++;e.intent=e.def.moves[e.move%e.def.moves.length];}
 if(checkCombatEnd())return;
 // new turn
 const keep=c.hand.filter(inst=>effOf(inst).retain);
 c.discard.push(...c.hand.filter(inst=>!effOf(inst).retain));c.hand=keep;
 c.turn++;c.energy=c.maxEnergy;c.block=0;c.chain=0;c.playedThisTurn=0;
 if(c.powers.tidepool)c.block+=3*c.powers.tidepool;
 if(c.powers.heart)S.hp=Math.min(S.maxhp,S.hp+2*c.powers.heart);
 drawCards(5+(c.powers.cranes||0));
 S.log=`Turn ${c.turn} — fresh folds, ${c.energy} Energy.`;beep(520,.08);}
function endRun(won){S.over=true;S.screen=won?'victory':'defeat';
 const mins=Math.max(1,Math.round((Date.now()-S.time0)/60000));
 S.finalTime=S.finalTime||`${Math.floor(mins/60)}:${String(mins%60).padStart(2,'0')}:00`;
 S.score=Math.round(S.stats.floors*220+S.stats.kills*95+S.stats.elites*450+S.deck.length*40+S.relics.length*260+S.gold*2+(won?6000+S.hp*35:0));}
function enterNode(nd){S.node=nd.id;S.visited.add(nd.id);S.floor=(S.act-1)*9+nd.row+1;S.stats.floors=Math.max(S.stats.floors,S.floor);
 S.nodeKind=nd.kind;
 if(['battle','elite','boss'].includes(nd.kind))startCombat(nd.kind);
 else if(nd.kind==='rest'){S.screen='rest';S.rest=null;S.log='A quiet cove. Rest, or sharpen a fold?';}
 else if(nd.kind==='shop'){makeShop();}
 else if(nd.kind==='treasure'){S.newRelic=gainRelic();S.rewardGold=gainGold(ri(30,60));S.screen='treasure';}
 else if(nd.kind==='event'){makeEvent();}}
function makeShop(){const disc=hasRelic('moon-pearl')?.8:1;
 const cards=[];while(cards.length<3){const c=pick(CARDS);if(!cards.find(x=>x.id===c.id))
  cards.push({id:c.id,price:Math.round((c.rarity==='Rare'?150:c.rarity==='Uncommon'?95:55)*disc),sold:false});}
 const pool=RELICS.filter(r=>!hasRelic(r.id));
 S.shop={cards,relic:pool.length?{...pick(pool),price:Math.round(160*disc),sold:false}:null,removePrice:75};
 S.screen='shop';S.log='The Gull Market — everything smells of salt and bargains.';}
const EVENTS=[
 {title:'A CRANE WITH A MAP',body:'A paper crane drops a map inked in seawater. X marks a sunken lighthouse.',choices:[
  ['Dig at the X','Gain 70 gold, lose 6 HP',()=>{gainGold(70);S.hp-=6;}],
  ['Follow the crane','Gain a relic',()=>{S.newRelic=gainRelic();}],
  ['Sail on','Heal 8 HP',()=>{S.hp=Math.min(S.maxhp,S.hp+8);}]]},
 {title:'THE SINGING REEF',body:'Coral chimes sing your name. The water glows gold, then violet.',choices:[
  ['Sing back','Upgrade 2 random cards',()=>{shuffle(S.deck).slice(0,2).forEach(c=>c.up=1);}],
  ['Dive for pearls','Gain 55 gold',()=>gainGold(55)],
  ['Listen quietly','Draw strength: +6 Max HP',()=>{S.maxhp+=6;S.hp+=6;}]]},
 {title:'A STORM IN A BOTTLE',body:'A bottled storm begs to be opened — or sold to a very nervous crab.',choices:[
  ['Open it','Gain Paper Storm, lose 5 HP',()=>{S.deck.push({id:'storm',up:0});S.hp-=5;}],
  ['Sell it','Gain 90 gold',()=>gainGold(90)],
  ['Release it gently','Heal 12 HP',()=>{S.hp=Math.min(S.maxhp,S.hp+12);}]]},
];
function makeEvent(){S.event=pick(EVENTS);S.screen='event';}
function toMap(msg){S.screen='map';if(msg)S.log=msg;if(S.hp<=0)endRun(false);}

// ---------- drawing helpers ----------
function txt(s,x,y,size=24,color=INK,align='left',weight=800){g.fillStyle=color;g.font=`${weight} ${size}px "Trebuchet MS",Verdana,sans-serif`;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y);}
function wrap(s,x,y,maxW,size=20,color=INK,align='center',lh=25){g.font=`700 ${size}px "Trebuchet MS",Verdana,sans-serif`;
 const words=s.split(' ');let line='',yy=y;
 for(const w of words){if(g.measureText(line+' '+w).width>maxW&&line){txt(line,x,yy,size,color,align,700);line=w;yy+=lh;}else line=line?line+' '+w:w;}
 if(line)txt(line,x,yy,size,color,align,700);return yy;}
function pill(x,y,w,h,fill,label,size=22,color='#fff'){rr(g,x,y,w,h,h/2);g.fillStyle=fill;g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();txt(label,x+w/2,y+h/2+1,size,color,'center',900);}
function panel(x,y,w,h,fill='#fffaf0'){g.save();g.shadowColor='#17365d33';g.shadowBlur=24;g.shadowOffsetY=10;rr(g,x,y,w,h,26);g.fillStyle=fill;g.fill();g.restore();rr(g,x,y,w,h,26);g.strokeStyle='#fff';g.lineWidth=6;g.stroke();}
function btn(x,y,w,h,label,fn,fill=CORAL,size=24){pill(x,y,w,h,fill,label,size);buttons.push({x,y,w,h,fn});}
function hpBar(x,y,w,hp,max,label){rr(g,x,y,w,30,15);g.fillStyle='#17365d';g.fill();rr(g,x+3,y+3,(w-6)*clamp(hp/max,0,1),24,12);g.fillStyle=hp/max>.35?'#ff5d73':'#ff9f2e';g.fill();txt(`${label} ${Math.max(0,hp)} / ${max}`,x+w/2,y+16,19,'#fff','center',900);}
const RARITY={Common:'#12b5a5',Uncommon:'#35a7e8',Rare:'#ff9f2e'};
function drawCard(x,y,w,h,inst,opts={}){const card=CARD(inst.id),e=effOf(inst);
 g.save();if(opts.rot){g.translate(x+w/2,y+h/2);g.rotate(opts.rot);x=-w/2;y=-h/2;}
 g.shadowColor='#17365d44';g.shadowBlur=16;g.shadowOffsetY=8;
 rr(g,x,y,w,h,18);g.fillStyle=opts.sel?'#fff3b0':'#fffaf0';g.fill();g.shadowBlur=0;g.shadowOffsetY=0;g.shadowColor='transparent';
 rr(g,x,y,w,h,18);g.strokeStyle=opts.sel?CORAL:RARITY[card.rarity];g.lineWidth=opts.sel?8:6;g.stroke();
 // header
 rr(g,x+8,y+8,w-16,h*.13,12);g.fillStyle=RARITY[card.rarity];g.fill();
 {let fs=Math.min(25,w*.108);g.font=`900 ${fs}px "Trebuchet MS",sans-serif`;const nm=card.name+(inst.up?'+':'');while(g.measureText(nm).width>w-64&&fs>11){fs--;g.font=`900 ${fs}px "Trebuchet MS",sans-serif`;}txt(nm,x+w/2+14,y+8+h*.065,fs,'#fff','center',900);}
 cardArt(g,card.art,x+12,y+h*.155,w-24,h*.42);
 pill(x+10,y+h*.595,w*.56,28,INK,`${card.type} · ${card.rarity}`,Math.min(15,w*.078));
 if(e.retain)txt('RETAIN',x+w-10,y+h*.595+14,13,TEAL,'right',900);
 if(e.exhaust)txt('EXHAUST',x+w-10,y+h*.595+14,13,CORAL,'right',900);
 wrap(card.desc+(inst.up?' (upgraded)':''),x+w/2,y+h*.755,w-28,Math.min(22,w*.105),INK,'center',Math.min(25,w*.12));
 if(h>330){const FLAVOR={kraken:'Eight arms, each a folded storm.',unfold:'Open the world. Mind the creases.',
   thousand:'One wish, folded a thousand times.',tsunami:'The sea, folded once, falls twice.',
   fortress:'A castle that floats. Mostly.',phoenix:'Burns bright, refolds brighter.',
   compass:'It points where the paper bends.',leviathan:'The deep, creased into a whale.',
   moon:'The tide answers to a paper moon.',dragon:'Scales of vellum, breath of gales.',
   heart:'It beats in careful creases.',finalfold:'One last crease ends the storm.'};
  const fl=FLAVOR[card.id]||{Attack:'Fold it sharp. Throw it true.',Skill:'A clever crease saves the boat.',Power:'It stays folded all fight long.'}[card.type];
  let ffs=19;g.font=`700 ${ffs}px "Trebuchet MS",sans-serif`;while(g.measureText(fl).width>w-24&&ffs>12){ffs--;g.font=`700 ${ffs}px "Trebuchet MS",sans-serif`;}
  txt(fl,x+w/2,y+h-58,ffs,'#8a7a5f','center',700);pill(x+w/2-86,y+h-44,172,32,RARITY[card.rarity],`COST ${card.cost} · ${card.rarity.toUpperCase()}`,16);}
 // cost sun
 const cr=Math.min(34,Math.max(24,w*.15));circ(g,x+10,y+10,cr,SUN);txt(String(card.cost),x+10,y+11,cr*1.15,INK,'center',900);
 g.restore();
 if(opts.fn)buttons.push({x,y,w,h,fn:opts.fn});}
function relicStrip(){let x=22;const y=76;
 txt('RELICS',x,y+17,16,INK,'left',900);x+=74;
 for(const r of S.relics.slice(0,7)){g.font='800 17px "Trebuchet MS",sans-serif';const w=g.measureText(r.name).width+44;
  rr(g,x,y,w,34,17);g.fillStyle='#ffffffdd';g.fill();g.strokeStyle=ORANGE;g.lineWidth=3;g.stroke();
  circ(g,x+19,y+17,10,SUN,INK,2);txt(r.name,x+36,y+18,17,INK,'left',800);x+=w+9;if(x>1180)break;}
 if(!S.relics.length)txt('none yet — elites carry them',x,y+17,17,'#5a6b84','left',700);}
function hud(){rr(g,-10,-10,1620,72,18);g.fillStyle='#fffaf0ee';g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();
 txt('PAPER TIDE',22,32,27,INK,'left',900);
 pill(268,13,330,40,CORAL,`ACT ${['I','II','III'][S.act-1]} · FLOOR ${S.floor}/27`,21);
 hpBar(618,16,250,S.hp,S.maxhp,'HP');
 pill(886,13,150,40,'#ffb703',`${S.gold} GOLD`,21,INK);
 pill(1052,13,170,40,TEAL,`DECK ${S.deck.length}`,21);
 pill(1238,13,160,40,PURPLE,`RELICS ${S.relics.length}`,21);
 pill(1414,13,164,40,INK,`SEED ${Q.get('seed')||7}`,19);
 relicStrip();
 if(S.combat)txt(`TURN ${S.combat.turn}`,1578,93,21,INK,'right',900);}
function banner(){if(S.bannerT<=0||!S.banner)return;g.font='900 30px "Trebuchet MS",sans-serif';
 const w=Math.min(1180,g.measureText(S.banner).width+90);
 pill(800-w/2,116,w,52,CORAL,S.banner,29);}
function footer(s='Click card → click beast · 1–5 play · E / Space end turn · M map · R restart'){txt(s,800,889,16,'#ffffff','center',800);}
function intentPill(e,x,y){const [type,val]=e.intent;
 const dmg=type==='ATK'?val+e.str+(e.def.tier==='boss'?(e.phase-1)*3:0):val;
 const label=type==='ATK'?`ATK ${dmg} !`:type==='WARD'?`WARD ${val}`:type==='HEX'?`HEX ${val}`:`BUFF +${val}`;
 const fill=type==='ATK'?CORAL:type==='WARD'?TEAL:type==='HEX'?PURPLE:ORANGE;
 pill(x-105,y,210,52,fill,label,29);
 txt(type==='ATK'?'hits next turn':type==='WARD'?'gains Hull':type==='HEX'?'curses your deck':'grows stronger',x,y+68,16,INK,'center',800);
 g.save();g.shadowColor='#17365d88';g.shadowBlur=6;txt(type==='ATK'?'hits next turn':type==='WARD'?'gains Hull':type==='HEX'?'curses your deck':'grows stronger',x,y+68,16,INK,'center',800);g.restore();}

function drawCombat(){const c=S.combat;backdrop(g,T,S.act);hud();banner();
 // log line
 rr(g,150,176,660,38,19);g.fillStyle='#17365dcc';g.fill();
 {let fs=20;g.font=`700 ${fs}px "Trebuchet MS",sans-serif`;while(g.measureText(S.log).width>630&&fs>13){fs--;g.font=`700 ${fs}px "Trebuchet MS",sans-serif`;}txt(S.log,480,196,fs,'#fff','center',700);}
 boatNami(g,305,438,1.0,T);
 // player status
 let px=92;const statuses=[[`HULL ${c.block}`,TEAL]];
 if(c.str)statuses.push([ `STR ${c.str}`,CORAL]);
 if(c.powers.tidepool)statuses.push(['TIDE POOL',CYAN]);
 if(c.powers.cranes)statuses.push(['1000 CRANES',PURPLE]);
 if(c.powers.heart)statuses.push(['PAPER HEART',PINK]);
 for(const [label,fill] of statuses){g.font='900 19px "Trebuchet MS",sans-serif';const w=g.measureText(label).width+34;
  pill(px,566,w,38,fill,label,19);px+=w+10;}
 txt('NAMI · PAPER BOAT',305,622,18,'#fff','center',900);
 // enemies
 c.enemies.forEach((e,i)=>{if(e.hp<=0)return;const x=enemyX(i);
  const boss=e.def.tier==='boss',s=boss?1.12:c.enemies.length>2?.7:.88;
  const y=boss?462:472;
  beast(g,e.kind,x,y,s,T,e.hurt>0);
  intentPill(e,x,boss?182:220);
  txt(e.name,x,588,boss?26:22,'#fff','center',900);
  g.save();g.shadowColor='#17365d99';g.shadowBlur=5;txt(e.name,x,588,boss?26:22,'#fff','center',900);g.restore();
  hpBar(x-150,602,300,e.hp,e.maxhp,'HP');
  let sx=x-150;const st=[];
  if(e.block)st.push([`WARD ${e.block}`,TEAL]);if(e.soak)st.push([`SOAK ${e.soak}`,CYAN]);
  if(e.torn)st.push([`TORN ${e.torn}`,CORAL]);if(e.soggy)st.push([`SOGGY ${e.soggy}`,PURPLE]);
  if(e.str)st.push([`STR ${e.str}`,ORANGE]);
  for(const [label,fill] of st){g.font='900 16px "Trebuchet MS",sans-serif';const w=g.measureText(label).width+26;
   pill(sx,538,w,28,fill,label,15);sx+=w+7;}
  buttons.push({x:x-170,y:220,w:340,h:440,fn:()=>{if(S.sel>=0)playCard(S.sel,i);}});});
 // piles + energy (left column)
 if(c.chain>1)pill(22,616,182,38,CORAL,`FOLD CHAIN x${c.chain}`,19);
 circ(g,96,742,62,SUN);circ(g,96,742,50,'#ffe066',null);
 txt(`${c.energy}/${c.maxEnergy}`,96,730,42,INK,'center',900);txt('ENERGY',96,766,17,INK,'center',900);
 const piles=[['DRAW',c.draw.length,TEAL],['DISCARD',c.discard.length,ORANGE],['EXHAUST',c.exhaust.length,PURPLE]];
 piles.forEach(([label,n,fill],i)=>{const x=22+i*104;rr(g,x,818,96,52,12);g.fillStyle='#fffaf0';g.fill();g.strokeStyle=fill;g.lineWidth=4;g.stroke();
  txt(String(n),x+48,838,26,INK,'center',900);txt(label,x+48,860,13,fill,'center',900);});
 // hand
 const n=c.hand.length, cw=178,ch=238,gap=14,total=n*cw+(n-1)*gap,startX=800-total/2+40;
 c.hand.forEach((inst,i)=>{const sel=S.sel===i;
  drawCard(startX+i*(cw+gap),sel?612:640,cw,ch,inst,{sel,rot:(i-(n-1)/2)*0.018,fn:()=>playCard(i)});
  circ(g,startX+i*(cw+gap)+cw-15,(sel?612:640)+ch-15,15,INK,null);txt(String(i+1),startX+i*(cw+gap)+cw-15,(sel?612:640)+ch-14,16,'#fff','center',900);});
 btn(1332,700,238,92,'END TURN ▶',()=>endTurn(),CORAL,31);
 txt('E / Space',1451,812,17,'#fff','center',800);
 footer();}
const NODE_STYLE={battle:['X','BATTLE',CORAL],elite:['★','ELITE','#e63946'],event:['?','EVENT',PURPLE],rest:['☾','REST',TEAL],shop:['●','SHOP','#ffb703'],treasure:['$','TREASURE',ORANGE],boss:['♛','FINAL BOSS','#d90429']};
function drawMap(){backdrop(g,T,S.act);hud();
 panel(60,128,1020,742);
 txt(`${ACTS[S.act-1].name.toUpperCase()}`,92,162,30,INK,'left',900);
 txt('27 islands are sinking — sail the bright path',92,194,19,'#5a6b84','left',700);
 const avail=new Set(available().map(n=>n.id));
 // edges (map coords already in panel space: x 170..930, y 150..742)
 for(const nd of S.map)for(const eid of nd.edges){const to=nodeById(eid);if(!to)continue;
  const traveled=S.visited.has(nd.id)&&S.visited.has(eid);
  g.strokeStyle=traveled?CORAL:'#17365d55';g.lineWidth=traveled?8:4;g.setLineDash(traveled?[]:[9,9]);
  g.beginPath();g.moveTo(nd.x,nd.y);g.quadraticCurveTo((nd.x+to.x)/2,(nd.y+to.y)/2-14,to.x,to.y);g.stroke();g.setLineDash([]);}
 for(const nd of S.map){const [icon,label,fill]=NODE_STYLE[nd.kind];
  const isBoss=nd.kind==='boss',r=isBoss?50:22,visited=S.visited.has(nd.id),can=avail.has(nd.id)&&!visited;
  if(can){g.beginPath();g.arc(nd.x,nd.y,r+12+Math.sin(T*4)*4,0,7);g.strokeStyle=CORAL;g.lineWidth=6;g.stroke();}
  circ(g,nd.x,nd.y,r,visited?'#b8e6c9':fill,'#fff',6);
  txt(visited?'✓':icon,nd.x,nd.y+2,isBoss?44:24,'#fff','center',900);
  if(!isBoss)txt(label,nd.x,nd.y+r+11,13,INK,'center',900);
  if(isBoss){txt(S.act===3?'FINAL BOSS':'BOSS',nd.x+66,nd.y-14,23,'#d90429','left',900);txt(ENEMIES.find(e=>e.id===ACTS[S.act-1].boss).name,nd.x+66,nd.y+16,20,INK,'left',900);}
  if(can)buttons.push({x:nd.x-r-8,y:nd.y-r-8,w:(r+8)*2,h:(r+8)*2,fn:()=>enterNode(nd)});}
 txt('START at the bottom — pick a glowing island',570,848,18,TEAL,'center',900);
 // right run panel
 panel(1112,128,428,742,'#fff3d6');
 txt('RUN LEDGER',1326,168,30,INK,'center',900);
 const rows=[['Captain','Nami (lighthouse kid)'],['Act',`${S.act} / 3 — ${ACTS[S.act-1].short}`],
  ['Floor',`${S.floor} / 27 islands`],['Hull (HP)',`${S.hp} / ${S.maxhp}`],['Gold',`${S.gold}`],
  ['Deck',`${S.deck.length} fold-cards`],['Relics',`${S.relics.length} / 14`],['Beasts felled',`${S.stats.kills}`],
  ['Elites felled',`${S.stats.elites}`],['Cards folded',`${S.stats.played}`],['Damage dealt',`${S.stats.damage}`]];
 rows.forEach(([k,v],i)=>{const y=214+i*40;txt(k,1144,y,19,'#5a6b84','left',800);txt(String(v),1508,y,19,INK,'right',900);});
 txt('LEGEND',1144,666,22,INK,'left',900);
 Object.values(NODE_STYLE).forEach(([icon,label,fill],i)=>{const x=1144+(i%2)*196,y=696+Math.floor(i/2)*37;
  circ(g,x+16,y,16,fill,'#fff',3);txt(icon,x+16,y+1,17,'#fff','center',900);txt(label,x+42,y,16,INK,'left',800);});
 wrap(S.log,1326,850,396,16,'#5a6b84','center',20);
 footer('Click a glowing island · M map · R restart · Enter start');}
function drawDraft(){backdrop(g,T,S.act);hud();
 txt(S.draft.kind==='elite'?'★ ELITE FELLED ★':'VICTORY — CHOOSE A FOLD',800,168,52,'#fff','center',900);
 g.save();g.shadowColor='#17365d77';g.shadowBlur=8;txt(S.draft.kind==='elite'?'★ ELITE FELLED ★':'VICTORY — CHOOSE A FOLD',800,168,52,'#fff','center',900);g.restore();
 panel(250,196,1100,86);
 txt(`Spoils:  +${S.rewardGold} gold   ·   HP ${S.hp}/${S.maxhp}   ·   Deck ${S.deck.length} cards${S.newRelic?`   ·   Relic gained: ${S.newRelic.name}`:''}`,800,228,24,INK,'center',900);
 txt('Pick 1 of 3 — it sails with you for the rest of the run',800,258,19,'#5a6b84','center',700);
 S.draft.choices.forEach((id,i)=>{drawCard(238+i*392,312,340,470,{id,up:0},{fn:()=>{
   S.deck.push({id,up:0});S.log=`${CARD(id).name} added to the deck (${S.deck.length} cards).`;S.draft=null;toMap();}});});
 btn(672,806,256,58,'SKIP — SAIL ON',()=>{S.draft=null;toMap('Skipped the draft. The tide waits for no one.');},TEAL,22);
 footer('Click a card to add it to your deck · or skip');}
function choicePanel(title,body,choices){panel(360,190,880,520);
 txt(title,800,258,42,INK,'center',900);wrap(body,800,318,760,24,'#41506b','center',32);
 choices.forEach(([label,sub,fn],i)=>{const y=400+i*96;
  btn(470,y,660,78,label,fn,[CORAL,TEAL,PURPLE][i%3],27);txt(sub,800,y+58,17,'#5a6b84','center',700);});}
function drawShop(){backdrop(g,T,S.act);hud();panel(180,140,1240,700);
 txt('THE GULL MARKET',800,196,44,INK,'center',900);
 txt(`Gold ${S.gold} · Deck ${S.deck.length} · HP ${S.hp}/${S.maxhp}`,800,240,23,'#5a6b84','center',800);
 S.shop.cards.forEach((it,i)=>{const x=250+i*300;
  drawCard(x,272,258,362,{id:it.id,up:0},{});
  if(it.sold)pill(x+34,440,190,52,INK,'SOLD',26);
  else btn(x+34,648,190,52,`BUY · ${it.price}g`,()=>{if(S.gold>=it.price){S.gold-=it.price;it.sold=true;S.deck.push({id:it.id,up:0});S.log=`Bought ${CARD(it.id).name}.`;beep(880);}else S.log='Not enough gold!';},'#ffb703',23);});
 const rx=1180;
 if(S.shop.relic){panel(rx-8,272,222,362,'#fff3d6');txt('RELIC',rx+103,306,20,PURPLE,'center',900);
  circ(g,rx+103,372,44,SUN);txt('$',rx+103,374,44,INK,'center',900);
  wrap(S.shop.relic.name,rx+103,446,196,25,INK,'center',30);wrap(S.shop.relic.desc,rx+103,516,190,19,'#41506b','center',24);
  if(S.shop.relic.sold)pill(rx+16,648,174,52,INK,'SOLD',24);
  else btn(rx+16,648,174,52,`BUY · ${S.shop.relic.price}g`,()=>{if(S.gold>=S.shop.relic.price){S.gold-=S.shop.relic.price;S.shop.relic.sold=true;gainRelic(RELICS.find(r=>r.id===S.shop.relic.id));S.log=`Relic gained: ${S.shop.relic.name}.`;}else S.log='Not enough gold!';},PURPLE,21);}
 btn(250,730,430,60,`REMOVE A CARD · ${S.shop.removePrice}g (random)`,()=>{if(S.gold>=S.shop.removePrice&&S.deck.length>5){S.gold-=S.shop.removePrice;const [gone]=S.deck.splice(ri(0,S.deck.length-1),1);S.log=`Removed ${CARD(gone.id).name} from the deck.`;}else S.log='Cannot remove (gold or deck too small).';},CORAL,22);
 btn(920,730,430,60,'LEAVE MARKET ▶',()=>toMap('Back to the bright water.'),TEAL,24);
 txt(S.log,800,822,20,INK,'center',700);footer();}
function drawRest(){backdrop(g,T,S.act);hud();
 if(!S.rest){choicePanel('QUIET COVE','The paper boat rests in warm shallows. Gulls argue softly overhead.',[
  [`REST — heal ${Math.round(S.maxhp*.3)} HP`,`HP ${S.hp}/${S.maxhp} → ${Math.min(S.maxhp,S.hp+Math.round(S.maxhp*.3)+(hasRelic('anchor-charm')?10:0))}`,()=>{
    S.hp=Math.min(S.maxhp,S.hp+Math.round(S.maxhp*.3)+(hasRelic('anchor-charm')?10:0));toMap('Rested. Hull patched, heart lighter.');}],
  ['SHARPEN — upgrade a card','Choose 1 card to upgrade (+)',()=>{S.rest='upgrade';}],
  ['SAIL ON','No rest — the storm is coming',()=>toMap('No rest. Brave, or soggy.')]]);}
 else{panel(180,150,1240,660);txt('CHOOSE A CARD TO UPGRADE',800,216,40,INK,'center',900);
  const opts=S.deck.map((c,i)=>[c,i]).filter(([c])=>!c.up).slice(0,4);
  if(!opts.length){txt('Every card is already upgraded!',800,400,28,INK,'center',800);btn(640,500,320,64,'SAIL ON',()=>toMap(),TEAL,26);}
  opts.forEach(([inst,i],k)=>drawCard(250+k*300,268,258,362,inst,{fn:()=>{S.deck[i].up=1;toMap(`${CARD(inst.id).name}+ — sharper folds!`);}}));}
 footer();}
function drawEvent(){backdrop(g,T,S.act);hud();
 choicePanel(S.event.title,S.event.body,S.event.choices.map(([label,sub,fn])=>[label,sub,()=>{fn();S.event=null;toMap(label+' — done.');}]));
 footer();}
function drawTreasure(){backdrop(g,T,S.act);hud();
 choicePanel('SUNKEN TREASURE',`A waterproof chest! +${S.rewardGold} gold${S.newRelic?` and the relic ${S.newRelic.name} (${S.newRelic.desc})`:''}.`,
  [['TAKE IT ALL','Back to the map',()=>toMap('Treasure secured. The boat sits lower, happier.')]]);
 footer();}
function drawEnd(won){ // clean data-only end screen: no gameplay HUD, no prompts
 const gr=g.createLinearGradient(0,0,0,900);gr.addColorStop(0,'#fff6e3');gr.addColorStop(.6,'#ffe3b3');gr.addColorStop(1,'#b8ecdf');
 g.fillStyle=gr;g.fillRect(0,0,1600,900);
 circ(g,1420,120,66,SUN);ell(g,240,110,110,36,'#fff',null);ell(g,560,76,84,28,'#fff',null);
 // confetti stars first, so the side panels sit cleanly on top of them
 if(won)for(let i=0;i<26;i++){const x=i%2?90+(i*53)%250:1260+(i*47)%260,y=200+(i*89)%600;poly(g,[[x,y-13],[x+5,y-4],[x+14,y-3],[x+7,y+4],[x+9,y+13],[x,y+7],[x-9,y+13],[x-7,y+4],[x-14,y-3],[x-5,y-4]],[SUN,CORAL,TEAL,PINK][i%4],null);}
 txt(won?'THE TIDE TURNS':'THE PAPER SINKS',800,104,76,won?INK:'#8a4b3a','center',900);
 txt(won?'PAPER TIDE: 27 Islands — 40-Card Origami Deckbuilder':'PAPER TIDE — the storm keeps the map… this time',800,162,27,'#5a6b84','center',800);
 // side panels fill the empty margins; centre panel stays x400-1200, boat/gull below y700
 const DOT=[CORAL,TEAL,ORANGE,PURPLE,PINK,CYAN,SUN,GREEN];
 panel(32,206,336,400,'#fff3d6');
 txt('RELICS CARRIED',200,244,24,PURPLE,'center',900);
 g.strokeStyle='#17365d22';g.lineWidth=2;g.beginPath();g.moveTo(64,270);g.lineTo(336,270);g.stroke();
 if(S.relics.length)S.relics.slice(0,8).forEach((r,i)=>{const y=300+i*38;
  circ(g,72,y,10,DOT[i%DOT.length],'#fff',3);txt(r.name,96,y,22,INK,'left',800);});
 else txt('none carried',200,320,21,'#5a6b84','center',700);
 if(S.relics.length>8)txt(`+${S.relics.length-8} more in the hold`,200,584,17,'#5a6b84','center',700);
 panel(1232,206,336,400,'#fff3d6');
 txt(`FINAL DECK — ${S.deck.length} FOLDS`,1400,244,24,TEAL,'center',900);
 g.strokeStyle='#17365d22';g.lineWidth=2;g.beginPath();g.moveTo(1264,270);g.lineTo(1536,270);g.stroke();
 const strength=inst=>{const c=CARD(inst.id),e=c.eff;
  return {Rare:3000,Uncommon:2000,Common:1000}[c.rarity]+(e.dmg||0)*(e.hits||1)*(e.aoe?2:1)
   +(e.block||0)+(e.heal||0)+(e.draw||0)*4+(e.energy||0)*6+(e.power?18:0)+c.cost*2+(inst.up?5:0);};
 const seen=new Set(),topDeck=[...S.deck].sort((a,b)=>strength(b)-strength(a))
  .filter(inst=>!seen.has(inst.id)&&seen.add(inst.id)).slice(0,8);
 if(topDeck.length)topDeck.forEach((inst,i)=>{const y=300+i*38,c=CARD(inst.id);
  circ(g,1272,y,10,RARITY[c.rarity],'#fff',3);txt(c.name+(inst.up?'+':''),1296,y,22,INK,'left',800);});
 else txt('no folds left',1400,320,21,'#5a6b84','center',700);
 panel(400,206,800,470);
 const rows=[['Islands sailed',`${S.stats.floors} / 27`],['Beasts felled',S.stats.kills],['Elites felled',S.stats.elites],
  ['Cards folded',S.stats.played],['Damage dealt',S.stats.damage.toLocaleString('en-US')],
  ['Gold earned',S.stats.goldEarned.toLocaleString('en-US')],['Final deck',`${S.deck.length} fold-cards`],
  ['Relics carried',`${S.relics.length} / 14`],['Hull remaining',`${Math.max(0,S.hp)} / ${S.maxhp}`],['Run time',S.finalTime||'—']];
 rows.forEach(([k,v],i)=>{const y=252+i*42;txt(k,470,y,24,'#5a6b84','left',800);txt(String(v),1130,y,26,INK,'right',900);
  if(i<rows.length-1){g.strokeStyle='#17365d18';g.lineWidth=2;g.beginPath();g.moveTo(470,y+21);g.lineTo(1130,y+21);g.stroke();}});
 txt('FINAL SCORE',800,714,34,CORAL,'center',900);
 txt(S.score.toLocaleString('en-US'),800,800,120,INK,'center',900);
 boatNami(g,238,742,.62,T);beast(g,'gull',1370,720,.62,T);}
function drawTitle(){g.fillStyle='#17365d55';g.fillRect(0,0,1600,900);panel(330,190,940,520);
 txt('PAPER TIDE',800,282,84,INK,'center',900);
 txt('27 Islands, One Paper Boat',800,344,34,CORAL,'center',900);
 wrap('You are Nami, the lighthouse keeper’s kid. Sail a paper boat across sinking origami islands, fold crane-and-whale cards into weapons, and face THE UNFOLDING — the kraken opening the world like a letter.',800,420,800,24,'#41506b','center',33);
 txt('40 cards · 18 paper beasts · 14 relics · 3 acts · 27 islands',800,522,24,TEAL,'center',900);
 btn(560,566,480,84,'SET SAIL  (Enter)',()=>{S.started=true;},CORAL,34);
 txt('Click cards, click beasts. E ends the turn. Do not get soggy.',800,682,20,'#5a6b84','center',700);}

// ---------- screenshot states (consistent run: map → draft → climax → victory) ----------
function shotRun(){S.started=true;S.act=3;S.maxhp=84;
 S.deck=['crane','kite','wave','shell','sail','frog','gull','whale','storm','turtle','lantern','riptide','manta','shark','dragon','finalfold','moon','compass','phoenix','fortress','thousand','kraken']
  .map((id,i)=>({id,up:i%4===0?1:0}));
 S.relics=['brass-compass','coral-heart','sun-sail','tide-bell','storm-jar','paper-crown','moon-pearl'].map(id=>RELICS.find(r=>r.id===id));
 S.stats={kills:38,played:196,damage:3418,turns:64,goldEarned:1106,elites:5,floors:25};
 S.map=genMap(3);}
function setupShot(kind){shotRun();
 if(kind==='map'){S.hp=58;S.gold=342;S.floor=24;S.stats.floors=24;
  // mark a believable sailed path up to row 6, next row glowing
  let cur=S.map.filter(n=>n.row===0)[1];S.visited.add(cur.id);
  for(let r=0;r<6;r++){const nxt=nodeById(cur.edges[0]);if(!nxt)break;cur=nxt;S.visited.add(cur.id);}
  S.node=cur.id;S.screen='map';
  S.log='One reef from the FINAL BOSS.';}
 else if(kind==='draft'){S.hp=52;S.gold=386;S.floor=25;S.rewardGold=44;
  S.newRelic=RELICS.find(r=>r.id==='moon-pearl');
  S.draft={choices:['tsunami','fortress','thousand'],kind:'elite'};S.screen='draft';}
 else if(kind==='climax'){S.hp=47;S.gold=386;S.floor=27;S.stats.floors=27;
  S.deck.push({id:'tsunami',up:0}); // the drafted card, now 23
  const boss=spawnEnemy(ENEMIES.find(e=>e.id==='boss3'));boss.hp=118;boss.maxhp=340;boss.phase=3;boss.intent=['ATK',20];boss.torn=2;boss.soak=3;boss.str=2;
  const ling=spawnEnemy(ENEMIES.find(e=>e.id==='krakenling'));ling.hp=34;ling.maxhp=84;ling.intent=['HEX',3];
  S.combat={enemies:[boss,ling],hand:[{id:'tsunami',up:0},{id:'finalfold',up:1},{id:'fortress',up:0},{id:'compass',up:0},{id:'dragon',up:1}],
   draw:Array.from({length:9},(_,i)=>({id:STARTER[i%STARTER.length],up:0})),
   discard:Array.from({length:6},(_,i)=>({id:STARTER[(i+3)%STARTER.length],up:0})),
   exhaust:[{id:'breeze',up:0},{id:'double',up:0}],energy:2,maxEnergy:3,turn:7,block:14,str:3,powers:{cranes:1},chain:4,kind:'boss',playedThisTurn:4};
  S.screen='combat';S.banner='PHASE 3/3 — THE UNFOLDING TEARS THE MAP';S.bannerT=99;
  S.log='Turn 7 — Tsunami hit 42! Chain x4.';
  floater(880,330,'-42',CORAL,88,true);floater(1215,392,'-42',CORAL,62,true);}
 else if(kind==='victory'){S.hp=47;S.gold=536;S.floor=27;S.deck.push({id:'tsunami',up:0});
  S.relics.push(RELICS.find(r=>r.id==='final-page'));
  S.stats={kills:41,played:214,damage:3842,turns:71,goldEarned:1246,elites:6,floors:27};
  S.finalTime='0:38:42';S.over=true;S.screen='victory';
  S.score=27*220+41*95+6*450+23*40+8*260+536*2+6000+47*35;}
}
// ---------- input ----------
function toGame(ev){const r=cv.getBoundingClientRect();
 return{x:(ev.clientX-r.left)*1600/r.width,y:(ev.clientY-r.top)*900/r.height};}
cv.addEventListener('click',ev=>{const p=toGame(ev);
 if(!S.started){S.started=true;beep(660);return;}
 for(let i=buttons.length-1;i>=0;i--){const b=buttons[i];
  if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){b.fn();return;}}});
addEventListener('keydown',ev=>{const k=ev.key.toLowerCase();
 if(k==='enter'&&!S.started){S.started=true;return;}
 if(k==='r'){seed=(parseInt(Q.get('seed')||'7',10)||7)>>>0;startRun();S.started=true;return;}
 if(k==='m'&&S.screen!=='combat'){S.screen='map';return;}
 if(S.screen==='combat'){
  if(k>='1'&&k<='5')playCard(parseInt(k,10)-1);
  if(k==='e'||k===' '){ev.preventDefault();endTurn();}}});
// ---------- boot + loop ----------
startRun();
const shot=Q.get('shot');
if(shot&&['climax','map','draft','victory'].includes(shot))setupShot(shot);
else if(Q.get('auto')==='combat'){S.started=true;enterNode(S.map.filter(n=>n.row===0)[0]);}
let last=performance.now();
function frame(now){T=now/1000;const dt=Math.min(.05,(now-last)/1000);last=now;
 if(S.bannerT>0&&S.bannerT<90)S.bannerT-=dt;
 for(const f of S.floaters){if(!f.hold){f.t+=dt;f.y-=46*dt;}}
 S.floaters=S.floaters.filter(f=>f.t<2.6);
 if(S.combat)for(const e of S.combat.enemies)if(e.hurt>0)e.hurt-=dt;
 buttons=[];
 if(S.screen==='combat')drawCombat();
 else if(S.screen==='map')drawMap();
 else if(S.screen==='draft')drawDraft();
 else if(S.screen==='shop')drawShop();
 else if(S.screen==='rest')drawRest();
 else if(S.screen==='event')drawEvent();
 else if(S.screen==='treasure')drawTreasure();
 else if(S.screen==='victory')drawEnd(true);
 else if(S.screen==='defeat')drawEnd(false);
 for(const f of S.floaters){g.save();g.globalAlpha=clamp(1.4-f.t,0,1);
  g.font=`900 ${f.size}px "Trebuchet MS",Verdana,sans-serif`;g.textAlign='center';g.textBaseline='middle';
  g.lineJoin='round';g.miterLimit=2;g.strokeStyle='#fff';g.lineWidth=Math.max(6,f.size*.14);
  g.strokeText(f.text,f.x,f.y);
  g.shadowColor='#fff';g.shadowBlur=10;txt(f.text,f.x,f.y,f.size,f.color,'center',900);g.restore();}
 if(!S.started)drawTitle();
 requestAnimationFrame(frame);}
requestAnimationFrame(frame);
