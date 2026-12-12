// Procedural paper-cut watercolor painters. Flat layered shapes, white torn edges, navy ink.
export const INK='#17365d',CREAM='#fff6e3',CORAL='#ff6b57',ORANGE='#ff9f2e',SUN='#ffd23f',TEAL='#12b5a5',CYAN='#35c4e8',PINK='#ff8fab',GREEN='#5ec962',PURPLE='#8b6fd8';
export function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
export function poly(g,pts,fill,edge='#ffffff',lw=6){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.lineJoin='round';g.stroke();}}
export function circ(g,x,y,r,fill,edge='#fff',lw=5){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=fill;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.stroke();}}
export function ell(g,x,y,rx,ry,fill,edge='#fff',lw=5){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=fill;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.stroke();}}
function eye(g,x,y,r,look=0){circ(g,x,y,r,'#fff',INK,3);circ(g,x+look*r*.35,y,r*.48,INK,null);circ(g,x+look*r*.35+r*.18,y-r*.18,r*.16,'#fff',null);}
function smile(g,x,y,w,open=false){g.strokeStyle=INK;g.lineWidth=5;g.lineCap='round';g.beginPath();if(open){g.arc(x,y,w*.45,0.15*Math.PI,0.85*Math.PI);}else g.arc(x,y-w*.25,w*.5,0.2*Math.PI,0.8*Math.PI);g.stroke();}
function waveRow(g,y,amp,color,phase=0){g.beginPath();g.moveTo(-20,900);g.lineTo(-20,y);for(let x=-20;x<=1620;x+=40)g.lineTo(x,y+Math.sin(x/95+phase)*amp);g.lineTo(1620,900);g.closePath();g.fillStyle=color;g.fill();
 g.strokeStyle='#ffffffcc';g.lineWidth=5;g.beginPath();for(let x=-20;x<=1620;x+=40){const yy=y+Math.sin(x/95+phase)*amp;x<0?g.moveTo(x,yy):g.lineTo(x,yy);}g.stroke();}
export function backdrop(g,t=0,act=3){
 const sky=g.createLinearGradient(0,0,0,620);sky.addColorStop(0,act===3?'#ffe3b3':'#fff3d6');sky.addColorStop(.55,'#ffd9a8');sky.addColorStop(1,'#ffb59e');
 g.fillStyle=sky;g.fillRect(0,0,1600,900);
 // sun with paper rays
 g.save();g.translate(1390,128);g.rotate(t*.02);for(let i=0;i<12;i++){g.rotate(Math.PI/6);poly(g,[[0,-18],[118,-7],[118,9]],i%2?ORANGE:SUN,null);}g.restore();
 circ(g,1390,128,74,SUN);circ(g,1390,128,56,'#ffe066',null);eye(g,1372,120,8);eye(g,1408,120,8);smile(g,1390,132,34);
 // clouds: stacked paper blobs
 for(const [x,y,s] of [[180,105,1],[520,70,.75],[920,120,.9],[1180,64,.6]]){ell(g,x,y,95*s,34*s,'#ffffff',null);ell(g,x-55*s,y+12*s,60*s,26*s,'#fff',null);ell(g,x+58*s,y+10*s,66*s,28*s,'#fff',null);}
 // distant origami islands + lighthouse
 poly(g,[[60,520],[250,390],[430,520]],'#7fd8c9');poly(g,[[250,390],[430,520],[250,520]],'#4dbfae');
 poly(g,[[1120,525],[1300,405],[1490,525]],'#8fd0e8');poly(g,[[1300,405],[1490,525],[1300,525]],'#5aa9d6');
 poly(g,[[690,530],[800,440],[915,530]],'#a8e063');poly(g,[[800,440],[915,530],[800,530]],'#77c04f');
 // tiny lighthouse on left island
 g.fillStyle='#fff';g.fillRect(228,300,42,96);g.fillStyle=CORAL;g.fillRect(228,322,42,20);g.fillRect(228,362,42,20);
 poly(g,[[220,302],[249,268],[278,302]],INK);circ(g,249,318,10,SUN,INK,3);
 // sea layers
 waveRow(g,545,13,'#37c8c3',t*.7);waveRow(g,610,16,'#18a8b8',2+t*.55);waveRow(g,700,18,'#0e7fa8',4+t*.4);
 // foam dots / sparkles
 g.fillStyle='#ffffffb8';for(let i=0;i<70;i++){const x=(i*233)%1600,y=565+(i*97)%300;g.beginPath();g.ellipse(x,y,14+(i%3)*7,3.5,0,0,7);g.fill();}
 // paper grain
 g.fillStyle='#17365d14';for(let i=0;i<260;i++){g.fillRect((i*389)%1600,(i*173)%900,2.4,2.4);}
}
export function boatNami(g,x,y,s=1,t=0,hurt=0){
 g.save();g.translate(x,y+Math.sin(t*2)*5);g.scale(s,s);if(hurt)g.translate(-8,0);
 ell(g,0,118,170,20,'#0b5e7d55',null);
 // paper boat hull (folded facets)
 poly(g,[[-175,35],[175,35],[105,118],[-105,118]],'#ffffff');poly(g,[[-175,35],[0,35],[-105,118]],'#ffe9c9');
 poly(g,[[0,35],[175,35],[105,118],[0,118]],'#ffd9a8');poly(g,[[-175,35],[175,35],[0,86]],'#fff6e3');
 g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(-175,35);g.lineTo(175,35);g.moveTo(0,35);g.lineTo(0,118);g.stroke();
 // mast + striped sail
 g.strokeStyle='#8a5a2b';g.lineWidth=9;g.beginPath();g.moveTo(18,40);g.lineTo(18,-190);g.stroke();
 poly(g,[[24,-188],[24,-18],[150,-18]],CORAL);poly(g,[[24,-140],[92,-18],[24,-18]],'#ffb59e');
 poly(g,[[12,-178],[12,-28],[-96,-28]],'#fff');poly(g,[[12,-130],[-58,-28],[12,-28]],CYAN);
 poly(g,[[18,-190],[86,-172],[18,-152]],SUN);
 // Nami: big head, coral bob, yellow raincoat, waving arm
 g.strokeStyle='#f2a65a';g.lineWidth=20;g.lineCap='round';g.beginPath();g.moveTo(-52,-28);g.lineTo(-112,-92);g.stroke(); // wave arm
 circ(g,-116,-98,15,'#ffd9b3',INK,3);
 poly(g,[[-78,42],[-58,-52],[2,-52],[22,42]],SUN);poly(g,[[-58,-52],[2,-52],[-28,42],[-78,42]],ORANGE);
 circ(g,-28,-92,52,'#ffd9b3'); // face
 g.beginPath();g.arc(-28,-104,56,Math.PI*1.02,Math.PI*2.02);g.lineTo(28,-92);g.quadraticCurveTo(-28,-138,-84,-92);g.closePath();g.fillStyle=CORAL;g.fill();g.strokeStyle='#fff';g.lineWidth=5;g.stroke();
 circ(g,24,-132,17,CORAL); // bun
 eye(g,-46,-88,9,1);eye(g,-10,-88,9,1);smile(g,-28,-66,30,true);
 circ(g,-62,-70,9,'#ff9e9e',null);circ(g,6,-70,9,'#ff9e9e',null);
 // lantern in other hand
 g.strokeStyle='#f2a65a';g.lineWidth=17;g.beginPath();g.moveTo(8,-20);g.lineTo(66,8);g.stroke();
 rr(g,52,-4,42,54,10);g.fillStyle='#fff3b0';g.fill();g.strokeStyle=INK;g.lineWidth=4;g.stroke();circ(g,73,23,13,ORANGE,null);
 g.restore();
}
export function beast(g,kind,x,y,s=1,t=0,hurt=0){
 g.save();g.translate(x,y+Math.sin(t*1.7+x)*6);g.scale(s,s);if(hurt)g.translate(10,-4);
 ell(g,0,128,150,20,'#0b5e7d55',null);
 const bob=Math.sin(t*3)*4;
 if(kind==='crab'){
  for(const d of[-1,1]){ // legs
   g.strokeStyle='#e64f3d';g.lineWidth=17;g.lineCap='round';
   for(let i=0;i<3;i++){g.beginPath();g.moveTo(d*78,58+i*22);g.lineTo(d*(150+i*12),92+i*24);g.stroke();}
   // giant claw
   g.save();g.translate(d*150,-72+bob*d);g.rotate(d*-.35);
   ell(g,0,0,72,58,CORAL);poly(g,[[d*20,-48],[d*105,-88],[d*58,-8]],'#ff8a75');poly(g,[[d*30,34],[d*102,58],[d*48,6]],ORANGE);g.restore();
   g.strokeStyle='#e64f3d';g.lineWidth=24;g.beginPath();g.moveTo(d*72,8);g.lineTo(d*138,-58+bob*d);g.stroke();
  }
  ell(g,0,28,122,88,CORAL);ell(g,0,52,88,58,'#ffb59e',null);
  poly(g,[[-122,28],[0,-60],[122,28],[0,86]],'#ff7a5c',null);
  for(const d of[-1,1]){g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.moveTo(d*38,-42);g.lineTo(d*46,-96);g.stroke();eye(g,d*48,-108,24,-d);}
  g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.arc(0,38,34,.15*Math.PI,.85*Math.PI);g.stroke();
  circ(g,-70,30,14,'#ff9e9e',null);circ(g,70,30,14,'#ff9e9e',null);
 }else if(kind==='kraken'){
  // tentacles behind
  for(let i=0;i<6;i++){const d=i<3?-1:1,k=i%3;g.strokeStyle=i%2?PURPLE:'#6d4fc2';g.lineWidth=42-k*6;g.lineCap='round';
   g.beginPath();g.moveTo(d*(50+k*38),70);g.quadraticCurveTo(d*(175+k*36),30-k*38+bob,d*(150+k*44),-58-k*30+Math.sin(t*2.4+i)*16);g.stroke();
   circ(g,d*(150+k*44),-58-k*30+Math.sin(t*2.4+i)*16,17,PINK);}
  // origami head facets
  poly(g,[[0,-205],[118,-92],[92,78],[0,128],[-92,78],[-118,-92]],PURPLE);
  poly(g,[[0,-205],[118,-92],[0,-30]],'#a58ae0',null);poly(g,[[0,-205],[-118,-92],[0,-30]],'#7a5cc9',null);
  poly(g,[[-92,78],[0,-30],[92,78],[0,128]],'#9a7ede',null);
  // angry brows + huge eyes
  eye(g,-46,-52,30,-1);eye(g,46,-52,30,1);
  g.strokeStyle=INK;g.lineWidth=11;g.lineCap='round';
  g.beginPath();g.moveTo(-82,-102);g.lineTo(-18,-78);g.moveTo(82,-102);g.lineTo(18,-78);g.stroke();
  // open beak mouth with paper teeth
  ell(g,0,42,52,40,INK,null);
  for(let i=-2;i<=2;i++)poly(g,[[i*19-9,12],[i*19+9,12],[i*19,36]],'#fff',null);
  circ(g,-78,8,15,PINK,null);circ(g,78,8,15,PINK,null);
  // crown fold on top
  poly(g,[[-42,-196],[-18,-230],[4,-204],[30,-234],[48,-194]],SUN);
 }else if(kind==='whale'){
  ell(g,0,10,185,105,CYAN);poly(g,[[-60,-72],[80,-96],[150,-10],[20,30]],'#7fd8f2',null);
  poly(g,[[168,-8],[248,-84],[238,26],[252,92],[172,48]],'#1b9bc4'); // tail
  ell(g,-28,58,128,52,'#e8fbff',null);
  for(let i=0;i<4;i++){g.strokeStyle='#9adcf0';g.lineWidth=5;g.beginPath();g.arc(-28,58,38+i*26,.15*Math.PI,.85*Math.PI);g.stroke();}
  poly(g,[[-8,62],[62,128],[96,52]],'#1b9bc4'); // fin
  eye(g,-118,-18,20,-1);smile(g,-142,28,38);
  circ(g,-86,22,15,PINK,null);
  // water spout hearts/stars
  g.strokeStyle='#fff';g.lineWidth=8;g.lineCap='round';
  for(const d of[-1,0,1]){g.beginPath();g.moveTo(-40,-92);g.quadraticCurveTo(-40+d*46,-158,-40+d*78,-132+bob);g.stroke();circ(g,-40+d*78,-136+bob,11,SUN,null);}
 }else if(kind==='gull'){
  poly(g,[[-30,10],[-215,-88+bob],[-150,38],[-40,62]],'#eaf6ff');poly(g,[[30,0],[205,-118-bob],[168,30],[42,58]],'#fff');
  ell(g,0,28,92,72,'#fff');ell(g,0,52,62,44,'#dff2ff',null);
  circ(g,-62,-42,50,'#fff');eye(g,-78,-52,13,-1);
  poly(g,[[-108,-38],[-178,-18],[-104,-6]],ORANGE); // beak
  poly(g,[[-92,-84],[-62,-122],[-38,-82]],CORAL); // crest / pirate band
  circ(g,-38,-22,12,PINK,null);
  g.strokeStyle=ORANGE;g.lineWidth=9;g.lineCap='round';
  g.beginPath();g.moveTo(-24,94);g.lineTo(-34,132);g.moveTo(26,94);g.lineTo(38,132);g.stroke();
 }else if(kind==='turtle'){
  ell(g,18,38,168,96,GREEN);poly(g,[[-70,-38],[40,-78],[150,-28],[120,66],[-40,76]],'#3da34a',null);
  // island on shell: palm + tiny house
  poly(g,[[-30,-52],[30,-96],[92,-52]],'#a8e063');
  g.strokeStyle='#8a5a2b';g.lineWidth=11;g.beginPath();g.moveTo(34,-84);g.quadraticCurveTo(48,-138,74,-152);g.stroke();
  for(let i=0;i<5;i++){const a=-.4-i*.55;g.strokeStyle=GREEN;g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(74,-152);g.quadraticCurveTo(74+Math.cos(a)*62,-152+Math.sin(a)*44-18,74+Math.cos(a)*96,-152+Math.sin(a)*58+16);g.stroke();}
  g.fillStyle='#fff';g.fillRect(-58,-104,52,44);poly(g,[[-66,-104],[-32,-136],[2,-104]],CORAL);
  circ(g,-168,6,52,'#8fe388');eye(g,-184,-8,14,-1);smile(g,-196,26,28);circ(g,-146,24,12,PINK,null);
  ell(g,-92,112,58,24,'#5ec962');ell(g,112,112,58,24,'#5ec962');
 }else if(kind==='frog'){
  ell(g,0,52,118,82,GREEN);ell(g,0,78,78,50,'#eaffd0',null);
  for(const d of[-1,1]){circ(g,d*58,-42,38,GREEN);eye(g,d*58,-48,24,d);
   ell(g,d*128,102,62,26,'#3da34a');}
  smile(g,0,28,86,true);circ(g,-72,34,15,PINK,null);circ(g,72,34,15,PINK,null);
  poly(g,[[-38,-66],[0,-112],[38,-66]],SUN); // paper crown
 }else if(kind==='jelly'){
  g.beginPath();g.arc(0,-6,118,Math.PI,0);g.quadraticCurveTo(70,66,0,44);g.quadraticCurveTo(-70,66,-118,-6);g.closePath();
  g.fillStyle='#ffb3d9';g.fill();g.strokeStyle='#fff';g.lineWidth=6;g.stroke();
  ell(g,-34,-52,52,34,'#ffd6ec',null);
  eye(g,-38,-18,17,-1);eye(g,38,-18,17,1);smile(g,0,14,34);
  g.strokeStyle=PINK;g.lineWidth=17;g.lineCap='round';
  for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*42,48);g.quadraticCurveTo(i*42+26,96,i*42-8,140+bob*(i%2?1:-1));g.stroke();}
  circ(g,0,-128,16,SUN);
 }else if(kind==='squid'){
  poly(g,[[0,-168],[86,-40],[62,84],[0,116],[-62,84],[-86,-40]],'#ff8fab');
  poly(g,[[0,-168],[86,-40],[0,-6]],'#ffb3c6',null);
  eye(g,-34,-28,21,-1);eye(g,34,-28,21,1);smile(g,0,24,36,true);
  g.strokeStyle='#e56b93';g.lineWidth=19;g.lineCap='round';
  for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*30,96);g.quadraticCurveTo(i*52,138,i*38,168+bob);g.stroke();}
 }else if(kind==='shark'){
  poly(g,[[-190,18],[-60,-72],[130,-52],[205,16],[120,72],[-70,82]],'#7fb8d8');
  poly(g,[[150,-44],[224,-118],[196,-6]],'#5a97bd');poly(g,[[-6,-66],[44,-138],[84,-58]],'#5a97bd');
  ell(g,-20,48,128,38,'#eef9ff',null);
  eye(g,-128,-14,16,-1);
  g.beginPath();g.arc(-148,26,52,.05*Math.PI,.62*Math.PI);g.strokeStyle=INK;g.lineWidth=6;g.stroke();
  for(let i=0;i<5;i++)poly(g,[[-196+i*24,42],[-184+i*24,42],[-190+i*24,66]],'#fff',null);
 }else if(kind==='manta'){
  poly(g,[[0,-58],[-228,26+bob],[-92,78],[0,52],[92,78],[228,26-bob]],PURPLE);
  poly(g,[[0,-58],[-92,78],[0,52]],'#a58ae0',null);poly(g,[[0,-58],[228,26-bob],[0,52]],'#7a5cc9',null);
  ell(g,0,66,72,38,'#e9e2ff',null);eye(g,-30,8,15,-1);eye(g,30,8,15,1);smile(g,0,38,36);
  g.strokeStyle=PURPLE;g.lineWidth=9;g.beginPath();g.moveTo(0,96);g.quadraticCurveTo(30,150,-16,186);g.stroke();
  for(const [x,y] of [[-140,28],[-86,6],[120,18],[74,-8]])circ(g,x,y,9,SUN,null);
 }else if(kind==='kite'){
  poly(g,[[0,-150],[104,-16],[0,132],[-104,-16]],CORAL);
  poly(g,[[0,-150],[104,-16],[0,-16]],ORANGE,null);poly(g,[[0,-150],[-104,-16],[0,-16]],SUN,null);
  poly(g,[[0,-16],[104,-16],[0,132]],PINK,null);poly(g,[[0,-16],[-104,-16],[0,132]],CYAN,null);
  eye(g,-28,-52,15,-1);eye(g,28,-52,15,1);smile(g,0,-8,34,true);
  g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(0,132);g.quadraticCurveTo(44,176,-8,214);g.stroke();
  for(let i=0;i<3;i++)poly(g,[[-16,158+i*26],[22,146+i*26],[4,176+i*26]],i%2?TEAL:SUN,null);
 }else if(kind==='dragon'){
  g.strokeStyle=TEAL;g.lineWidth=58;g.lineCap='round';g.beginPath();g.moveTo(150,92);g.quadraticCurveTo(60,-30,-40,42);g.quadraticCurveTo(-110,92,-128,-6);g.stroke();
  poly(g,[[28,-18],[128,-128],[142,-6],[62,34]],ORANGE); // wing
  circ(g,-140,-34,62,TEAL);poly(g,[[-196,-18],[-252,8],[-188,34]],'#7fe0d4'); // snout
  eye(g,-156,-52,17,-1);smile(g,-196,16,34);
  poly(g,[[-116,-88],[-92,-140],[-66,-84]],SUN);poly(g,[[-152,-90],[-146,-142],[-118,-92]],CORAL);
  for(let i=0;i<4;i++)poly(g,[[-60+i*52,-6-i*8],[-38+i*52,-52-i*8],[-14+i*52,-2-i*8]],SUN,null);
  circ(g,-104,-8,13,PINK,null);
 }else{ // generic origami blob (crane etc as enemy fallback)
  poly(g,[[0,-120],[110,60],[0,110],[-110,60]],CYAN);eye(g,-32,-18,18,-1);eye(g,32,-18,18,1);smile(g,0,26,40);
 }
 g.restore();
}
// Mini scene inside a card: gradient sky/sea + origami subject + sun/waves.
export function cardArt(g,art,x,y,w,h){
 g.save();rr(g,x,y,w,h,12);g.clip();
 const gr=g.createLinearGradient(x,y,x,y+h);
 const skies={kraken:['#c9b8ff','#ff9eb5'],storm:['#a8d8ff','#ffd9a8'],lighthouse:['#ffe9a8','#ffb59e'],whale:['#aee9ff','#37c8c3'],wave:['#b8f1ff','#18a8b8']};
 const [a,b]=skies[art]||['#fff0c2','#8fe3e0'];gr.addColorStop(0,a);gr.addColorStop(1,b);
 g.fillStyle=gr;g.fillRect(x,y,w,h);
 circ(g,x+w*.82,y+h*.24,h*.17,SUN,null);
 ell(g,x+w*.24,y+h*.2,w*.2,h*.11,'#ffffffcc',null);
 // sea strip
 g.fillStyle='#1597b8';g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+h*.78);
 for(let i=0;i<=8;i++)g.lineTo(x+w*i/8,y+h*.78+Math.sin(i*1.7)*h*.045);
 g.lineTo(x+w,y+h);g.closePath();g.fill();
 g.strokeStyle='#ffffffdd';g.lineWidth=3;g.beginPath();
 for(let i=0;i<=8;i++){const px=x+w*i/8,py=y+h*.78+Math.sin(i*1.7)*h*.045;i?g.lineTo(px,py):g.moveTo(px,py);}g.stroke();
 const cx=x+w/2,cy=y+h*.52,s=Math.min(w,h)/300;
 if(art==='crane'){
  poly(g,[[cx-70*s*2,cy+30],[cx,cy-58],[cx+86*s*2,cy+6],[cx+18,cy+26]],'#fff');
  poly(g,[[cx,cy-58],[cx+18,cy+26],[cx-26,cy+40]],'#ffe9c9',null);
  poly(g,[[cx+70,cy-6],[cx+118,cy-42],[cx+92,cy+16]],CORAL,null);
  circ(g,cx+92,cy-34,9,INK,null);
 }else if(art==='boat'){
  poly(g,[[cx-78,cy+34],[cx+78,cy+34],[cx+42,cy+72],[cx-42,cy+72]],'#fff');
  poly(g,[[cx,cy-74],[cx,cy+30],[cx+64,cy+30]],CORAL,null);
  poly(g,[[cx-6,cy-62],[cx-6,cy+30],[cx-56,cy+30]],CYAN,null);
 }else if(art==='lighthouse'){
  g.fillStyle='#fff';g.fillRect(cx-24,cy-58,48,118);g.fillStyle=CORAL;g.fillRect(cx-24,cy-30,48,22);g.fillRect(cx-24,cy+12,48,22);
  poly(g,[[cx-32,cy-58],[cx,cy-96],[cx+32,cy-58]],INK,null);circ(g,cx,cy-44,13,SUN,null);
  poly(g,[[cx+12,cy-44],[cx+112,cy-78],[cx+112,cy-8]],'#fff3b099',null);
 }else if(art==='shell'){
  for(let i=0;i<5;i++){g.beginPath();g.arc(cx,cy+44,74-i*13,Math.PI,0);g.fillStyle=[CORAL,ORANGE,SUN,PINK,'#fff'][i];g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();}
  circ(g,cx,cy+30,15,'#fff',INK,3);
 }else if(['crab','gull','turtle','frog','squid','shark','manta','kite','whale','kraken','dragon'].includes(art)){
  beast(g,art,cx,cy-6,s*.92,1.3);
 }else{ // wave / storm swirl
  g.strokeStyle='#fff';g.lineWidth=13;g.lineCap='round';
  g.beginPath();g.arc(cx,cy,58,Math.PI*.9,Math.PI*2.25);g.stroke();
  g.strokeStyle=CYAN;g.beginPath();g.arc(cx,cy,36,Math.PI*1.1,Math.PI*2.5);g.stroke();
  circ(g,cx,cy,15,SUN,null);
  for(const d of[-1,1])poly(g,[[cx+d*76,cy+30],[cx+d*112,cy-6],[cx+d*58,cy-2]],'#fff',null);
 }
 g.restore();rr(g,x,y,w,h,12);g.strokeStyle='#ffffff';g.lineWidth=4;g.stroke();
}
