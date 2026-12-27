// Generic scenes for The Big 3 Yard. An episode file picks a scene, a place, moods and lines; nothing here is tied to one episode.
const TL=JSON.parse(document.getElementById('sp').textContent),D=TL.D;
const CAST=['sun','pir','chf'],HI={sun:'#1446b8',pir:'#e02b2b',chf:'#c77700',don:'#0b8f4a',all:'#e02b2b'};
const TEAM={sun:['SUNDOWNS','#ffd91a'],pir:['PIRATES','#fff'],chf:['CHIEFS','#ffb400']};
const BURST={sun:['#1446b8','#2358cf'],pir:['#d42a2a','#e5463c'],chf:['#ffb400','#ffc93a'],don:['#0f8a4c','#17a05b']};
const lines=(s)=>TL.ph.filter(p=>p.i==s.i);
function talk(w,t){for(const p of TL.ph)if((p.w==w||(p.w=='all'&&w!='don'))&&t>=p.a&&t<p.b){let x=(t-p.a)*30,i=Math.floor(x),e=p.env;return lerp(e[i]||0,e[i+1]||0,x-i)}return 0}
const blink=(t,s=0)=>((t+s)%2.7)<.1?1:0;
function cam(x,y,z,f){c.save();c.translate(540,960);c.scale(z,z);c.translate(-x,-y);f();c.restore()}
function shake(k,a){return k<0||k>.5?[0,0]:[sin(k*90)*a*(1-k/.5),cos(k*77)*a*(1-k/.5)]}
// a mood set by a line holds until the next line changes it
function moodOf(w,s,t){let m=(s.moods||{})[w]||'calm',a=s.a;for(const p of lines(s))if(t>=p.a-.05){if((p.w==w||p.w=='all')&&p.mood){m=p.mood;a=p.a}if(p.react&&p.react[w]){m=p.react[w];a=p.a+.25}}return [m,t-a]}
function held(prop,x,y,t){const f=PROP[prop];return f?()=>G(x,y,1,0,()=>f(t)):null}
const PROP={
 trophy:t=>trophy(0,-42,.9,.08,{shine:Math.abs(sin(t*4))}),
 phone:()=>{cel(P('M-34 -120 h68 q8 0 8 8 v124 q0 8 -8 8 h-68 q-8 0 -8 -8 v-124 q0 -8 8 -8z'),'#17171c',{lw:7,d:5});c.fillStyle='#7fd9ff';c.fillRect(-32,-106,64,100);c.fillStyle='#fff';c.fillRect(-22,-92,44,12);c.fillRect(-22,-70,30,12)},
 meat:t=>{ln('M0 20 L0 -70',22);ln('M0 20 L0 -70',9,'#c9ced6');cel(P('M-66 -96 Q-70 -150 -10 -146 Q70 -150 66 -100 Q60 -58 0 -62 Q-56 -58 -66 -96Z'),'#b5533a',{d:12});ln('M-34 -124 l22 40 M0 -128 l22 42',7,'#6e2a1c');for(const q of[-20,24])ln(`M${q} -166 q${sin(t*4+q)*14} -22 0 -46`,8,'rgba(255,255,255,.75)')},
 vuvuzela:()=>{cel(P('M-11 26 L11 26 L20 -150 L46 -214 L-46 -214 L-20 -150Z'),'#e02b2b',{d:9});cel(ell(0,-214,46,12),'#8f1717',{lw:6,d:0})},
 cash:()=>{for(const a of[-.5,-.17,.17,.5])G(0,0,1,a,()=>cel(P('M-26 -124 h52 v110 h-52z'),'#8fce7a',{lw:6,d:6,in(){c.fillStyle='#3d7f3b';c.fill(ell(0,-70,13,13))}}))},
 list:()=>{cel(P('M-52 -170 h104 v176 h-104z'),'#fffdf5',{lw:7,d:7});for(let i=0;i<6;i++)ln(`M-34 ${-146+i*24} h${i%2?46:66}`,6,'#8b8b99')},
 remote:()=>{cel(P('M-20 -110 h40 v124 h-40z'),'#2a2a33',{lw:7,d:5});cel(ell(0,-88,9,9),'#e02b2b',{lw:0,d:0});for(let i=0;i<6;i++){c.fillStyle='#c9ced6';c.fill(ell(i%2?9:-9,-62+(i>>1)*20,6,6))}},
 pot:()=>{cel(P('M-66 -80 h132 q4 88 -66 90 q-70 -2 -66 -90z'),'#2a2a33',{d:12});cel(ell(0,-80,72,17),'#f3e6c8',{lw:7,d:4});ln('M-72 -66 q-30 6 -20 30 M72 -66 q30 6 20 30',9)},
 whistle:()=>{cel(P('M-46 -60 h92 v26 h-40 q-2 40 -36 38 q-34 -4 -30 -40z'),'#ffd24a',{lw:7,d:7})},
 drink:()=>{cel(P('M-34 -76 L34 -76 L24 12 L-24 12Z'),'#ff8b2b',{lw:7,d:7});ln('M8 -70 L30 -132',8,'#e02b2b')}};
// how each mood looks. d is the side the character faces: 1 right, -1 left
function pose(w,s,t,d,prop,tight){let [m,k]=moodOf(w,s,t),o=talk(w,t),look=[d*.7,.05],T1=.45*d,b=blink(t,h(w.charCodeAt(0))*2),bob=sin(t*5+w.charCodeAt(1));
  let e={look,turn:T1,lid:b,brow:0,raise:.3},mo={o,s:.6},hr=o*.05*d+sin(t*4)*.02,g={sway:sin(t*4)*.4,wob:0};
  let down=q=>({x:q*130,y:-62,b:-60}),up=(q,y=-300)=>({x:q*(tight?150:200),y:y+bob*10,b:q*50*q,k:'open',r:-PI/2}),pt=q=>({x:q*(tight?160:206),y:-186+sin(t*12)*12,b:20,k:'point',r:q>0?0:PI,f:q>0?1:-1});
  let front=down(d),back=down(-d);
  if(m=='brag'){e={...e,raise:.6,one:1,lid:b||.12};mo.s=1;front=up(d);hr+=-.05*d}
  if(m=='point'){e={...e,raise:.5,brow:-.3};mo.s=.7;front=pt(d)}
  if(m=='angry'){e={...e,brow:-.9,raise:0};mo.s=-.5;mo.w=46;front=pt(d);hr+=sin(t*14)*.025}
  if(m=='shock'){e={look:[d*.4,0],wide:1,raise:.9,brow:.2};mo={o:Math.max(.55,o),s:-.2,w:38};front=up(d,-330);back=up(-d,-330);g.wob=sin(t*30)*.07}
  if(m=='laugh'){e={happy:1,tear:1,raise:.5,turn:T1,look};mo={o:Math.max(o,.55+.25*Math.abs(sin(t*14))),s:1,w:54};hr=sin(t*14)*.05;g.wob=sin(t*28)*.1;back={x:-d*40,y:-46,b:78,k:'open',r:d>0?0:PI};front=pt(d)}
  if(m=='sad'){e={...e,brow:.9,lid:b||.25,raise:.2,look:[d*.2,.7]};mo.s=-.9;hr+=.09*d}
  if(m=='cry'){e={happy:1,tear:1,raise:.2,brow:.9,turn:0,look};mo={o:Math.max(o,.4+.3*Math.abs(sin(t*9))),s:-.9,w:48};hr=sin(t*18)*.03}
  if(m=='smug'){e={...e,lid:b||.42,raise:.5,one:1};mo.s=1;hr+=-.07*d}
  if(m=='think'){e={...e,look:[d*.5,-.8],raise:.5,one:1};mo.s=-.1;mo.w=34;front={x:d*52,y:-196,b:84,k:'point',r:-PI/2-.5*d,f:d}}
  if(m=='sing'){e={happy:1,raise:.6,turn:T1,look};mo.s=1;front=up(d);back=up(-d);hr=sin(t*5.6)*.09}
  if(prop&&PROP[prop]){let y=m=='sad'||m=='cry'?-150:-236,x=-d*(tight?140:190);back={x,y:y+bob*8,b:52,r:-PI/2,item:held(prop,x,y+bob*8-10,t)}}
  let L=d>0?back:front,R=d>0?front:back;
  if(w=='sun'&&['brag','smug'].includes(m))g.y=0;else if(w=='sun')g.y=null;
  return {e,m:mo,hr,g,L,R}}
function drip(x,y,k){for(let i=0;i<3;i++)G(x-i*9,y+((k*500+i*120)%360),1.4,0,()=>cel(P('M0 26 Q-20 20 -16 0 Q-10 -20 0 -34 Q10 -20 16 0 Q20 20 0 26Z'),'#7fd9ff',{lw:4,d:5}))}
// speech bubble that shows exactly what is being said; words light up as they are spoken
function say(t,s,tip,y=350){let L=lines(s),p=null;for(const q of L)if(t>=q.a-.06)p=q;if(!p)return;
  let ws=p.show.split(' '),tot=p.show.length,n=Math.min(4,Math.max(1,Math.ceil(tot/17))),target=tot/n,ls=[[]],k=0,acc=0;
  for(const w of ws){if(k>0&&k+w.length*.6>target&&ls.length<n){ls.push([]);k=0}ls[ls.length-1].push(w);k+=w.length+1}
  let u=(t-p.a)/(p.b-p.a)*tot,mx=Math.max(...ls.map(l=>l.join(' ').length)),fs=Math.min(n>3?92:118,1640/mx);
  let out=ls.map(l=>l.map(w=>{let on=u>=acc-1&&u<acc+w.length+.5&&t<p.b;acc+=w.length+1;return on?`*${w}*`:w}).join(' '));
  bubble(540,y,out,tip(p.w),pop((t-p.a+.06)*1.6),{fs,hi:HI[p.w],burst:p.w=='all'})}
function board(b,q,y=1680){if(q<=0)return;let [l,x,r,z]=[b.home,b.hs,b.away,b.as],A=TEAM[l],B=TEAM[r];G(540,y,1+Math.max(0,1-q/.12)*2.2,-.05,()=>{cel(P('M-450 -190 h900 v370 h-900z'),'#17171c',{lw:14,d:0});ln('M-426 -166 h852 v322 h-852z',7,'#ffd24a');c.textAlign='center';c.textBaseline='middle';
  c.font='46px "Lilita One"';c.fillStyle='#ffd24a';c.fillText(b.label,0,-126,820);c.font='66px "Lilita One"';c.fillStyle=A[1];c.fillText(A[0],-232,-52);c.fillStyle=B[1];c.fillText(B[0],232,-52);c.font='190px "Lilita One"';c.fillStyle=A[1];c.fillText(x,-196,78);c.fillStyle='#fff';c.fillText('-',0,62);c.fillStyle=B[1];c.fillText(z,196,78);
  for(const[n,X]of[[l,-358],[r,358]])if(CRI[n])crest(n,X,72,.68)})}
// ---------- places: a back layer drawn once, and something in front that hides the hips ----------
const sky=(a,b,d)=>{let g=c.createLinearGradient(0,-200,0,1200);g.addColorStop(0,a);g.addColorStop(.6,b);g.addColorStop(1,d);c.fillStyle=g;c.fillRect(-200,-200,1480,2320)};
const cloud=(x,y,k)=>G(x,y,k,0,()=>{let p=new Path2D();[[0,0,60],[60,-24,70],[130,-6,56],[180,10,40],[-50,14,40]].forEach(a=>p.addPath(ell(a[0],a[1],a[2],a[2]*.7)));c.fillStyle='rgba(255,255,255,.9)';c.fill(p)});
function house(x,y,w,H1,col,roof){cel(P(`M${x} ${y} h${w} v${-H1} h${-w}z`),col,{d:18});cel(P(`M${x-26} ${y-H1} L${x+30} ${y-H1-100} H${x+w-30} L${x+w+26} ${y-H1}Z`),roof,{d:12,in(){for(let i=0;i<14;i++)ln(`M${x-20+i*40} ${y-H1-110} v120`,4,'rgba(0,0,0,.25)')}});cel(P(`M${x+40} ${y} v-170 h84 v170z`),'#7a4a2a',{d:8});cel(P(`M${x+w-150} ${y-90} h104 v-100 h-104z`),'#9be4ff',{d:7});ln(`M${x+w-98} ${y-90} v-100 M${x+w-150} ${y-140} h104`,7,'#fff')}
function taxiVan(x,y,s){G(x,y,s,0,()=>{cel(P('M-300 0 V-190 Q-296 -250 -230 -252 H180 Q230 -250 262 -150 L300 -120 V0Z'),'#fff',{d:18,in(){c.fillStyle='#ffd91a';c.fillRect(-320,-96,640,22);c.fillStyle='#17171c';c.fillRect(-320,-74,640,9)}});for(const q of[-268,-150,-32,86])cel(P(`M${q} -130 h100 v-92 h-100z`),'#6fc3e6',{lw:6,d:7});for(const q of[-190,190]){cel(ell(q,0,50,50),'#24242c',{d:6});cel(ell(q,0,22,22),'#c9ced6',{lw:5,d:4})}})}
const PLACE={
 street:{back(){sky('#2f9fe0','#aee6ff','#ffe9b8');cloud(160,150,1.1);cloud(760,260,.9);
   house(-120,1010,420,250,'#ff8f6b','#b03a2e');house(330,1010,430,220,'#7ad0a0','#3d6b9c');house(800,1010,420,270,'#ffd36b','#8a3f9c');
   cel(P('M392 782 h306 v70 h-306z'),'#e02b2b',{d:7});c.font='58px "Lilita One"';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('SPAZA SHOP',545,819);
   for(const x of[300,790]){ln(`M${x} 1010 V430`,22);ln(`M${x} 1010 V430`,10,'#7a5230');ln(`M${x-60} 480 H${x+60}`,16)}ln('M-100 500 Q100 560 300 482 Q545 580 790 482 Q960 560 1200 490',5);
   c.fillStyle='#d8a76a';c.fillRect(-200,1005,1480,1200);ln('M-200 1005 H1300',8);taxiVan(820,1200,.95)},
  front(){cel(P('M-100 1470 H1180 V2100 H-100Z'),'#c4593b',{lw:12,d:0});for(let r=0;r<9;r++){ln(`M-60 ${1530+r*52} H1140`,6,'#7d2f1e');for(let i=0;i<10;i++)ln(`M${(r%2?60:0)+i*120-20} ${1482+r*52} v46`,6,'#7d2f1e')}cel(P('M-100 1440 H1180 V1492 H-100Z'),'#e8b894',{lw:10,d:9})}},
 stadium:{back(){sky('#101a4a','#27408f','#4a6bd0');for(const x of[90,990]){ln(`M${x} 900 V180`,24);ln(`M${x} 900 V180`,12,'#8b93a8');cel(P(`M${x-110} 90 h220 v110 h-220z`),'#dfe6f5',{d:8});for(let i=0;i<8;i++){c.fillStyle='#fffbd0';c.fill(ell(x-78+(i%4)*52,120+(i>>2)*50,18,18))}}
   cel(P('M-200 480 Q540 330 1280 480 V1080 H-200Z'),'#2b3570',{d:0});let cs=['#ffd91a','#1446b8','#fff','#19191f','#ffb400','#e02b2b'];for(let r=0;r<13;r++)for(let i=0;i<34;i++){let x=-60+i*36+(r%2)*18,y=490+r*44-Math.cos((x-540)/520)*70+40;c.fillStyle=OUT;c.fill(ell(x,y,17,19));c.fillStyle=[SK.sun,SK.pir,SK.chf][(i*7+r)%3];c.fill(ell(x,y-3,12,13));c.fillStyle=cs[(i*5+r*3)%6];c.fillRect(x-14,y+10,28,18)}
   c.fillStyle='#2f9a48';c.fillRect(-200,1080,1480,1100);for(let i=0;i<7;i++){c.fillStyle=i%2?'#2f9a48':'#3bb058';c.fillRect(-200,1080+i*70,1480,70)}ln('M-200 1084 H1300',10,'#fff')},
  front(){cel(P('M-100 1450 H1180 V2100 H-100Z'),'#17171c',{lw:14,d:0});ln('M-60 1490 H1140 M-60 1700 H1140',8,'#ffd24a');c.font='120px "Lilita One"';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd91a';c.fillText('THE BIG 3 YARD',540,1598)}},
 lounge:{back(){c.fillStyle='#e9a86a';c.fillRect(-200,-200,1480,2400);c.fillStyle='rgba(255,255,255,.13)';for(let i=0;i<9;i++)c.fillRect(-160+i*170,-200,80,1500);
   cel(P('M250 480 h580 v350 h-580z'),'#17171c',{d:0,lw:12});c.fillStyle='#2f9a48';c.fillRect(276,506,528,298);c.fillStyle='#3bb058';for(let i=0;i<4;i++)c.fillRect(276+i*132,506,66,298);ln('M540 506 V804 M276 506 h528 v298 h-528z',6,'#fff');ln(ell(540,655,62,62),6,'#fff');cel(ell(610,700,14,14),'#fff',{lw:4,d:0});
   cel(P('M300 860 h480 v40 h-480z'),'#7a4a2a',{d:8});cel(P('M330 900 h420 v180 h-420z'),'#96603a',{d:12});
   for(const[x,k]of[[110,'sun'],[960,'chf']]){cel(P(`M${x-88} 520 h176 v220 h-176z`),'#fff3d8',{d:0,lw:11});if(CRI[k])crest(k,x,630,.62)}
   c.fillStyle='#a5643c';c.fillRect(-200,1080,1480,1100);ln('M-200 1080 H1300',9)},
  front(){cel(P('M-60 2100 V1520 Q-50 1440 60 1440 H1020 Q1130 1440 1140 1520 V2100Z'),'#5b2bd6',{lw:13,d:22});ln('M380 1470 V2000 M700 1470 V2000',9,'#3d1a9a');for(const x of[215,540,865])for(const y of[1600,1780])cel(ell(x,y,12,12),'#3d1a9a',{lw:0,d:0})}},
 braai:{back(){sky('#1c1a4f','#6a3a8c','#ff9a5a');c.fillStyle='#fff6c8';c.fill(ell(850,210,70,70));for(let i=0;i<40;i++){c.fillStyle='rgba(255,255,255,.8)';c.fill(ell(h(i)*1080,h(i+50)*500,3,3))}
   house(-80,1010,560,330,'#f0c48a','#7a3b2e');for(let i=0;i<8;i++)cel(ell(560+i*90,900-h(i)*60,90,100),i%2?'#2f6b3a':'#3b8246',{lw:7});cel(P('M480 1010 V850 H1280 V1010Z'),'#a8672f',{d:0});for(let i=0;i<14;i++)ln(`M${490+i*56} 850 V1010`,6,'#6e3d18');
   c.fillStyle='#3f8a45';c.fillRect(-200,1010,1480,1200);ln('M-200 1010 H1300',9);ln('M-60 470 Q300 640 560 480 Q820 640 1140 460',6);for(let i=0;i<15;i++){let u=i/14,x=-50+u*1180,y=470+Math.abs(sin(u*PI*2))*78;cel(ell(x,y+14,15,19),['#ffd91a','#fff','#ff8b2b','#7fd9ff'][i%4],{lw:5,d:4})}},
  front(t){for(let i=0;i<9;i++){let k=(t*.5+i/9)%1;c.globalAlpha=.35*(1-k);c.fillStyle='#fff';c.fill(ell(160+i*95+sin(t+i)*30,1440-k*420,40+k*50,40+k*50));c.globalAlpha=1}
   cel(P('M40 1500 H1040 L960 1740 H120Z'),'#24242c',{lw:13,d:20});for(let i=0;i<13;i++){let f=30+18*Math.abs(sin(t*9+i*2));cel(P(`M${70+i*76} 1504 q-24 ${-f} 0 ${-f*1.7} q24 ${f*.7} 0 ${f*1.7}z`),i%2?'#ff8b2b':'#ffd91a',{lw:4,d:0})}ln('M30 1490 H1050',22);ln('M30 1490 H1050',11,'#c9ced6');
   for(let i=0;i<4;i++)cel(P(`M${110+i*235} 1484 q-10 -56 50 -54 q80 -10 84 34 q0 26 -30 26z`),i%2?'#b5533a':'#8f3d2a',{d:9});for(const x of[170,910])ln(`M${x} 1750 L${x+(x<500?-60:60)} 2000`,34)}},
 taxi:{back(t){c.fillStyle='#d9dde6';c.fillRect(-200,-200,1480,2400);for(const x of[60,570]){c.save();let p=new Path2D();p.roundRect(x,560,450,420,46);cel(p,'#8fd4f5',{lw:14,d:0});c.clip(p);c.fillStyle='#d8a76a';c.fillRect(x,880,450,120);for(let i=0;i<5;i++){let X=((i*330-t*520)%1650+1650)%1650-300;cel(P(`M${X} 890 v-150 h170 v150z`),['#ff8f6b','#7ad0a0','#ffd36b','#c78be0','#7fb8ff'][i],{lw:7,d:9});cel(P(`M${X-14} 742 l40 -56 h118 l40 56z`),'#8a3f3a',{lw:7,d:6})}c.restore()}
   cel(P('M-100 400 H1180 V500 H-100Z'),'#9aa3b5',{d:10});c.font='58px "Lilita One"';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#17171c';c.fillText('PLEASE PASS THE MONEY FORWARD',540,452,980)},
  live:1,front(){for(const x of[215,540,865]){cel(P(`M${x-150} 2100 V1520 Q${x-146} 1440 ${x-80} 1440 H${x+80} Q${x+146} 1440 ${x+150} 1520 V2100Z`),'#33415f',{lw:12,d:18});ln(`M${x-90} 1500 H${x+90}`,9,'#ffd24a')}}},
 villa:{back(){villa()},pool:1}};
const CACHE={};
function back(n,t){const p=PLACE[n];if(p.live)return p.back(t);if(!CACHE[n])CACHE[n]=mk(1480,2320,1.25,()=>{c.translate(200,200);p.back()});c.drawImage(CACHE[n],-200,-200,1480,2320);if(p.pool)water(t)}
const front=(n,t)=>{if(PLACE[n].front)PLACE[n].front(t)};
function put(n,x,s,f,y=1500){if(PLACE[n].pool)inWater(x,1420,s*.94,()=>G(x,1435+sin(T*2+x)*8,s,0,f),150);else G(x,y,s,0,f)}
function donkeyIn(s,t,k){let v=(s.moods||{}).don,m=talk('don',t);G(540,1470,1.22,0,()=>donkeyFront(t,{o:Math.max(m,v=='laugh'?.4+.4*Math.abs(sin(t*9)):0),g:k>.5||v=='cool'?0:46,wink:(t%2.4)>1.9}))}
const SCENE={
solo(s,t,k,d){let w=s.who,p=s.place,b=s.board,L=lines(s),bt=b?L[Math.min(L.length-1,b.line||0)].a+.5:1e9,sh=shake(t-bt,24);c.save();c.translate(...sh);
  let body=()=>w=='don'?G(540,1880,1.7,0,()=>donkeyFront(t,{o:talk('don',t),g:0,wink:(t%2.4)>1.9})):G(540,b?1985:2030,2.1+ss(0,d,k)*.08,0,()=>person(w,pose(w,s,t,s.face||1,s.prop),t));
  if(p)cam(540,960,1.45,()=>back(p,t));else burst(t,...BURST[w]);body();
  let m=w!='don'&&moodOf(w,s,t)[0];if(m=='cry'||m=='sad')for(const q of[465,640])drip(q,1330,k);if(m=='sing'||w!='don'&&s.prop=='cash')cash(t,10);
  if(b)board(b,t-bt);say(t,s,()=>[540,w=='don'?930:b?700:740]);c.restore()},
duo(s,t,k,d){let [a,b]=s.who,p=s.place||'villa',pr=s.props||{},X={[a]:290,[b]:790};cam(540,lerp(880,900,k/d),lerp(1.02,1.09,k/d),()=>{back(p,t);
  put(p,290,1.16,()=>person(a,pose(a,s,t,1,pr[a]),t));put(p,790,1.16,()=>person(b,pose(b,s,t,-1,pr[b]),t));front(p,t)});
  say(t,s,w=>[w=='all'?540:X[w]??540,960])},
trio(s,t,k,d){let p=s.place||'villa',o=s.who||['sun','pir','chf'],pr=s.props||{},cur=(lines(s).filter(q=>t>=q.a-.05).pop()||{}).w;
  cam(540,lerp(880,900,k/d),lerp(1.0,1.07,k/d),()=>{back(p,t);o.forEach((w,i)=>{let x=[205,540,875][i],ci=o.indexOf(cur),f=i==0?1:i==2?-1:(ci==0?-1:1);put(p,x,.94,()=>person(w,pose(w,s,t,f,pr[w],1),t))});front(p,t);
   if(s.steal){let q=cl(k/d),x=lerp(-420,1450,q);donkeySide(x,1850,.9,t,{item:()=>PROP[s.steal]?G(0,-30,1.1,0,()=>PROP[s.steal](t)):0})}});
  say(t,s,w=>[w=='all'||w=='don'?540:[205,540,875][o.indexOf(w)],w=='don'?1200:1050])},
var(s,t,k,d){let p=s.place||'villa';cam(540,900,lerp(1.16,1.04,ss(0,.6,k)),()=>{back(p,t);if(PLACE[p].pool)inWater(540,1500,1.2,()=>donkeyIn(s,t,k),150);else donkeyIn(s,t,k);front(p,t)});
  if(s.stamp){let L=lines(s)[0];G(540,1600,pop(k),0,()=>{cel(P('M-400 -66 h800 v132 h-800z'),'#5b2bd6',{lw:10,d:10});c.font='80px "Lilita One"';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(t<L.b?'VAR CHECK...':s.stamp,0,4,760)})}
  say(t,s,()=>[540,860],350)},
next(s,t,k,d){burst(t,...BURST.don);G(540,1700,1.45,0,()=>donkeyFront(t,{o:talk('don',t),g:0,wink:(t%2.4)>1.9}));say(t,s,()=>[540,860],440);
  G(540,1560,pop(k),-.03,()=>{cel(P('M-450 -120 h900 v240 h-900z'),'#17171c',{lw:12,d:12});c.textAlign='center';c.textBaseline='middle';c.font='96px "Lilita One"';c.fillStyle='#ffd24a';c.fillText(s.when,0,-46,840);c.font='58px "Lilita One"';c.fillStyle='#fff';c.fillText("FOLLOW SO YOU DON'T MISS IT",0,56,840)})},
drop(s,t,k,d){let w=s.who,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b86d8');g.addColorStop(1,'#a9e8ff');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<26;i++){let l=200+h(i+3)*400;c.fillRect(h(i)*1080,2300-((h(i+8)*2600+t*3800)%2900),5+h(i)*9,l)}for(let i=0;i<3;i++)cloud(200+i*330,2300-((i*900+t*2100)%2900),1.7);
  G(540+sin(t*40)*5,lerp(900,1500,ss(0,.3,k)),1.5,sin(t*7)*.16,()=>{person(w,pose(w,{...s,moods:{[w]:'shock'},i:-1},t,1),t);for(const q of[-1,1])limb([q*52,10],[q*92,150+sin(t*20+q)*14],q*10,44,SK[w],{t:.5,col:KIT[w].b,trim:KIT[w].t})});say(t,s,()=>[540,840])}};
function render(t){T=t;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.textAlign='left';let s=TL.sh.find(q=>t<q.b)||TL.sh[TL.sh.length-1],k=t-s.a;c.save();SCENE[s.scene](s,t,k,s.b-s.a);c.restore();
  c.save();c.globalAlpha=.92;G(540,96,.62,0,()=>{cel(P('M-262 -46 h524 v92 h-524z'),'#e02b2b',{lw:9,d:9});c.font='58px "Lilita One"';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('THE BIG 3 YARD',0,3)});c.restore();
  if(k<.09&&s.a>0){c.fillStyle=`rgba(255,255,255,${.7*(1-k/.09)})`;c.fillRect(0,0,W,H)}}
