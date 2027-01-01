// Turns the shots of an episode file into pictures. The words, moods and timing come from timeline.json.
const PLACE={1:[[540,1815,1.5]],2:[[285,1700,1.2],[765,1700,1.2]],3:[[205,1700,1.08],[540,1700,1.08],[875,1700,1.08]],4:[[160,1690,.93],[415,1690,.93],[670,1690,.93],[920,1690,.93]]};
const DRAW={gogo,dolly,vusi,thandi,jun},TALL={gogo:776,dolly:776,vusi:786,thandi:782,jun:617};
// Hands for each pose: [x, y, hand, turn, bend]. Junior is smaller, so his are scaled.
const POSE={
 down:{L:[-150,-250,'fist'],R:[150,-250,'fist']},
 hips:{L:[-104,-296,'fist',.6,70],R:[104,-296,'fist',2.6,70]},
 up:{L:[-170,-560,'open',-2,-30],R:[170,-560,'open',-1.1,30]},
 shrug:{L:[-176,-400,'open',-2.6,-44],R:[176,-400,'open',-.5,44]},
 head:{L:[-60,-600,'open',-1.1,-60],R:[60,-600,'open',-2,60]},
 mouth:{L:[-150,-250,'fist'],R:[48,-500,'open',-2.1,46]},
 think:{L:[-60,-330,'fist',.2,-46],R:[56,-500,'fist',-1.9,48]},
 hold:{L:[-150,-250,'fist'],R:[160,-480,'fist',-1.3,46]},
 heart:{L:[-150,-250,'fist'],R:[50,-390,'open',-2.6,46]},
 wave:{L:[-150,-250,'fist'],R:[170,-560,'open',-1.2,34]},
 fold:{L:[56,-352,'fist',.2,-46],R:[-56,-330,'fist',2.9,46]},
 pointR:{L:[-150,-250,'fist'],R:[196,-430,'point',0,24]},
 pointL:{L:[-196,-430,'point',Math.PI,-24],R:[150,-250,'fist']}};
const ITEM={ // drawn in the right hand
 phone:(x,y)=>phone(x,y-56,.86,.1,0),selfie:(x,y)=>phone(x,y-56,.86,.1,1),chicken:(x,y)=>drum(x,y-56,.9,.1),bone:(x,y)=>drum(x,y-56,.9,.1,1),spoon:(x,y)=>spoon(x,y-62,1,.12),
 slipper:(x,y)=>slipper(x,y-46,.9,-1.2),cake:(x,y)=>cake(x,y-30,.8),pizza:(x,y)=>pizza(x,y-40,.9),paper:(x,y)=>paper(x,y-70,.9,.08),mug:(x,y)=>mug(x,y-20,.8),money:(x,y)=>money(x,y-40,.9),remote:(x,y)=>remote(x,y-50,.9),
 broom:(x,y)=>broom(x,y,.95),plate:(x,y)=>plate(x,y-26,.9),bag:(x,y)=>bag(x,y+70,.8),key:(x,y)=>key(x,y-40,.8),gift:(x,y)=>gift(x,y-40,.75),book:(x,y)=>book(x,y-50,.85),balm:(x,y)=>jar(x,y-40,.8),takeout:(x,y)=>sack(x+4,y+60,.95,'TAKEOUT'),meat:(x,y)=>sack(x+4,y+60,.95,'MEAT'),tin:(x,y)=>tin(x,y-30,.9),needles:(x,y)=>tin(x,y-30,.9,1)};
const slipper=(x,y,s,r)=>G(x,y,s,r,()=>{cel(P('M-84 0 Q-92 -36 -50 -38 Q0 -26 48 -40 Q96 -40 94 0 Q90 36 46 36 Q0 24 -50 34 Q-86 32 -84 0Z'),'#ff7fae',{d:9});cel(P('M4 -42 Q50 -78 88 -30 Q100 6 82 34 Q40 50 2 34 Q22 0 4 -42Z'),'#ff4f8b',{d:9});cel(ell(56,-4,18,16),'#fff',{lw:5,d:3})});
const cake=(x,y,s)=>G(x,y,s,0,()=>{cel(P('M-70 20 L-70 -44 Q0 -76 70 -44 L70 20Z'),'#b5653a',{d:10,in(){c.fillStyle='#fff3d8';c.fillRect(-80,-16,160,12)}});cel(P('M-76 -40 Q0 -84 76 -40 Q70 -14 50 -26 Q36 -6 18 -28 Q0 -8 -20 -28 Q-40 -6 -52 -26 Q-72 -14 -76 -40Z'),'#ff9ac0',{d:6});cel(ell(0,-74,13,13),'#e0303a',{lw:5,d:3});cel(ell(0,24,96,14),'#fff',{lw:7,d:4})});
const pizza=(x,y,s)=>G(x,y,s,.1,()=>{cel(P('M-66 -44 Q0 -78 66 -44 L4 78Z'),'#ffc94a',{d:10});cel(P('M-76 -40 Q0 -86 76 -40 Q80 -60 60 -66 Q0 -96 -60 -66 Q-80 -60 -76 -40Z'),'#d98b3a',{d:5});for(const q of[[-22,-24],[24,-28],[2,14]])cel(ell(...q,14,13),'#d8333c',{lw:5,d:3})});
const paper=(x,y,s,r)=>G(x,y,s,r,()=>{cel(P('M-60 -84 H60 V84 H-60Z'),'#fff',{d:8});c.fillStyle='#e0454a';c.fillRect(-44,-66,88,18);for(let i=0;i<5;i++)ln(`M-42 ${-28+i*22} H${i==4?6:42}`,5,'#9fb0bd')});
const mug=(x,y,s)=>G(x,y,s,0,()=>{ln('M48 -30 q46 0 38 34 q-8 22 -40 20',20);ln('M48 -30 q46 0 38 34 q-8 22 -40 20',8,'#2f6fe0');cel(P('M-52 -56 H52 V44 Q50 56 36 56 H-36 Q-50 56 -52 44Z'),'#2f6fe0',{d:10});cel(ell(0,-56,52,12),'#6b3a1c',{lw:6,d:0});for(const q of[-18,16])ln(`M${q} -76 q-12 -18 0 -34 q12 -16 0 -30`,7,'rgba(255,255,255,.75)')});
const money=(x,y,s)=>G(x,y,s,0,()=>{for(const a of[-.35,0,.35])G(0,20,1,a,()=>cel(P('M-34 -96 H34 V20 H-34Z'),'#8fce7a',{lw:6,d:5,in(){c.fillStyle='#3d7f3b';c.fill(ell(0,-38,14,18))}}))});
const remote=(x,y,s)=>G(x,y,s,.1,()=>{cel(rr(-26,-80,52,150,16),'#2b2b36',{d:7});cel(ell(0,-56,10,10),'#e02b2b',{lw:4,d:0});for(let i=0;i<6;i++)cel(ell(i%2?11:-11,-24+Math.floor(i/2)*26,7,7),'#c9ced6',{lw:3,d:0})});
const broom=(x,y,s)=>G(x,y,s,.06,()=>{ln('M0 -250 V190',26);ln('M0 -250 V190',13,'#c98f4e');cel(P('M-34 180 H34 L70 300 H-70Z'),'#ffc94a',{d:10,in(){for(let i=-3;i<4;i++)ln(`M${i*9} 180 L${i*20} 304`,4,'#b9801f')}});cel(rr(-38,170,76,24,8),'#e0454a',{lw:6,d:4})});
const plate=(x,y,s)=>G(x,y,s,0,()=>{cel(ell(0,0,104,30),'#fff',{d:8});c.save();c.lineWidth=5;c.strokeStyle='#9fd0e8';c.stroke(ell(0,-3,66,16));c.restore()});
const bag=(x,y,s)=>G(x,y,s,0,()=>{ln('M-40 -90 Q0 -170 40 -90',18);ln('M-40 -90 Q0 -170 40 -90',7,'#8a4a2a');cel(P('M-84 -96 H84 L98 70 H-98Z'),'#c9702a',{d:14});cel(rr(-24,-30,48,34,8),'#ffd24a',{lw:6,d:4})});
const key=(x,y,s)=>G(x,y,s,.3,()=>{ln('M0 0 V80 M0 80 H24 M0 54 H20',24);ln('M0 0 V80 M0 80 H24 M0 54 H20',11,'#ffd24a');cel(ell(0,-26,34,34),'#ffd24a',{d:6});cel(ell(0,-26,12,12),'#fff3d8',{lw:6,d:0})});
const gift=(x,y,s)=>G(x,y,s,0,()=>{cel(rr(-80,-60,160,130,8),'#e0454a',{d:14,in(){c.fillStyle='#ffd21f';c.fillRect(-16,-70,32,150);c.fillRect(-90,-10,180,28)}});for(const q of[-1,1])G(0,-62,[q,1],0,()=>cel(P('M0 0 Q20 -60 66 -46 Q80 -8 0 0Z'),'#ffd21f',{d:5}))});
const book=(x,y,s)=>G(x,y,s,.08,()=>{cel(rr(-60,-80,120,160,8),'#2f7f3f',{d:12});c.fillStyle='#fff3d8';c.fillRect(-36,-48,72,40);ln('M-46 -78 V78',6,'#1d5a2b')});
const tin=(x,y,s,open)=>G(x,y,s,0,()=>{if(open)for(const[a,b]of[[-40,'#e0454a'],[-6,'#ffd21f'],[30,'#5fc06a']])cel(rr(a-14,-84,28,60,8),b,{lw:6,d:5});cel(rr(-84,-50,168,96,20),'#2f5fc0',{d:14,in(){c.fillStyle='#ffd24a';c.fillRect(-90,-10,180,12)}});if(!open)cel(rr(-92,-74,184,38,16),'#4a7fe0',{d:7});else for(const q of[-54,54])ln(`M${q} -96 v52`,6,'#c9ced6');txt('COOKIES',0,24,30,'#fff')});
const sack=(x,y,s,t)=>G(x,y,s,.04,()=>{cel(P('M-84 -96 L-62 -110 L-40 -96 L-18 -110 L4 -96 L26 -110 L48 -96 L66 -110 L84 -96 L78 110 H-78Z'),'#d9a765',{d:14});cel(rr(-70,-42,140,62,10),'#fff',{lw:6,d:0});txt(t,0,-10,t.length>5?34:46,'#e02b2b')});
const jar=(x,y,s)=>G(x,y,s,0,()=>{cel(rr(-50,-50,100,116,18),'#ffb84a',{d:11});cel(rr(-54,-78,108,34,8),'#fff',{lw:7,d:5});cel(rr(-38,-20,76,48,6),'#fff',{lw:5,d:3});G(0,2,.42,0,()=>cel(P('M0 34 Q-50 -4 -28 -30 Q-8 -44 0 -18 Q8 -44 28 -30 Q50 -4 0 34Z'),'#e0454a',{lw:6,d:0}))});
// ---------- things that stand on the floor ----------
const FLOOR={
 suitcases:(x,y)=>{for(const[a,b,s,r]of[[-70,0,1.1,0],[95,0,.95,0],[-50,-172,1,.05],[70,-150,.8,-.06],[5,-330,.85,.08]])suitcase(x+a,y+b,s,r)},
 vase:(x,y,t,k)=>k?[[-70,.4],[-10,-.6],[60,1.1],[110,.2]].forEach(([a,r],i)=>G(x+a,y-14,1,r,()=>cel(P('M-34 -20 L10 -30 L36 6 L-6 26Z'),i%2?'#2f6fe0':'#4a8af0',{lw:7,d:5}))):G(x,y,1,0,()=>cel(P('M-30 -190 H30 Q24 -150 60 -110 Q80 -40 34 0 H-34 Q-80 -40 -60 -110 Q-24 -150 -30 -190Z'),'#2f6fe0',{d:14,in(){ln('M-90 -100 Q0 -70 90 -100 M-90 -60 Q0 -30 90 -60',9,'#fff')}})),
 scale:(x,y)=>{cel(rr(x-110,y-34,220,46,14),'#e9eef4',{d:8});cel(ell(x,y-24,34,10),'#24120f',{lw:0,d:0})},
 fan:(x,y,t)=>G(x,y,1,0,()=>{ln('M0 0 V-230',26);ln('M0 0 V-230',11,'#c9ced6');cel(ell(0,0,80,18),'#c9ced6',{d:5});cel(ell(0,-320,118,118),'rgba(190,230,255,.55)',{d:0});for(let i=0;i<3;i++)G(0,-320,1,t*9+i*2.09,()=>cel(P('M0 0 Q30 -100 -30 -96 Q-46 -40 0 0Z'),'#2f6fe0',{lw:6,d:4}));cel(ell(0,-320,20,20),'#fff',{lw:6,d:4})}),
 cooler:(x,y)=>{cel(rr(x-130,y-150,260,150,18),'#2fa7e0',{d:14});cel(rr(x-140,y-186,280,50,14),'#fff',{lw:8,d:7})},
 hen:(x,y,t)=>G(x,y,1.15,0,()=>{ln('M-10 0 V26 M12 0 V26',7,'#f0a020');cel(P('M-60 -50 Q-50 0 0 4 Q50 0 48 -50 Q44 -96 62 -104 Q40 -134 16 -104 Q6 -60 -20 -58 Q-50 -90 -60 -50Z'),'#fff',{d:9});G(36,-108,1,sin(t*8)*.12,()=>{cel(P('M-14 -16 q0 -22 12 -12 q8 -18 14 0 q14 -6 8 14z'),'#e02b2b',{lw:5,d:0});cel(P('M22 -2 L48 8 L22 16Z'),'#ffb400',{lw:5,d:0});c.fillStyle=OUT;c.fill(ell(8,0,6,7))})}),
 box:(x,y)=>G(x,y,1,0,()=>{cel(rr(-120,-170,240,170,6),'#c98f4e',{d:16,in(){c.fillStyle='#e8c48a';c.fillRect(-26,-180,52,190)}})})};
// ---------- the other rooms ----------
function lounge(){c.fillStyle='#f6b9a0';c.fillRect(-400,-500,1900,1900);for(let i=0;i<24;i++){c.fillStyle='rgba(255,255,255,.2)';c.fillRect(-400+i*84,-500,38,1900)}cel(P('M-420 1330 H1520 V1392 H-420Z'),'#fff3d8',{lw:8,d:8});
 c.fillStyle='#b5714a';c.fillRect(-400,1390,1900,1000);for(let i=0;i<9;i++)ln(`M-400 ${1450+i*70+i*i*6} H1500`,5,'rgba(80,30,10,.35)');cel(ell(540,1720,620,150),'#2fa8a0',{lw:9,d:0});c.save();c.lineWidth=12;c.strokeStyle='#ffd24a';c.stroke(ell(540,1720,560,124));c.restore();
 const frame=(x,y,w,h2,f)=>{cel(rr(x-w/2,y-h2/2,w,h2,6),'#c98f4e',{lw:9,d:10});let p=rr(x-w/2+18,y-h2/2+18,w-36,h2-36,3);cel(p,'#cfeaf5',{lw:5,d:0});wr(p,f)};
 frame(250,600,220,260,()=>G(250,630,.72,0,()=>HD.gogo({look:[0,0],lid:0,brow:-.7,raise:0},{o:0,s:-.5,w:44})));frame(540,560,200,190,()=>drum(540,555,.72,.4));frame(830,600,220,260,()=>G(830,630,.7,0,()=>HD.vusi({look:[0,0],lid:.4,brow:0,raise:.4},{o:.4,s:.8})));
 txt('HE ATE IT',540,682,24,'#24120f');
 cel(rr(40,960,1000,330,60),'#ffb84a',{lw:10,d:26});for(const x of[300,560,820])cel(rr(x-150,1130,270,170,34),'#ffcb74',{lw:8,d:14});for(const x of[10,960])cel(rr(x,1060,120,290,44),'#f0a030',{lw:10,d:16});for(const[x,r,k]of[[200,-.2,'#e0454a'],[880,.2,'#7a3fb0']])G(x,1120,1,r,()=>cel(rr(-70,-60,140,120,24),k,{lw:8,d:12}));
 cel(P('M1090 1390 V820 h20 V1390Z'),'#8a4a2a',{lw:7,d:4});cel(P('M1010 830 L1050 640 H1150 L1190 830Z'),'#ffe9a0',{lw:9,d:12})}
function yard(){let g=c.createLinearGradient(0,-300,0,1200);g.addColorStop(0,'#2f9fe0');g.addColorStop(1,'#cdf0ff');c.fillStyle=g;c.fillRect(-400,-500,1900,1900);cel(ell(900,240,80,80),'#fff2a0',{lw:0,d:0});
 for(const[x,y,k]of[[150,250,1.2],[620,380,.8],[980,520,.7]])G(x,y,k,0,()=>{let p=new Path2D();[[0,0,60],[60,-24,70],[130,-6,56],[180,10,40],[-50,14,40]].forEach(a=>p.addPath(ell(a[0],a[1],a[2],a[2]*.7)));c.fillStyle='#fff';c.fill(p)});
 for(let i=0;i<7;i++)cel(ell(-150+i*230,1120,170,150),i%2?'#4f9a3e':'#66b04a',{lw:7,d:14});
 cel(P('M-60 700 H470 V1390 H-60Z'),'#ffd9a0',{lw:10,d:20});cel(P('M-130 710 L200 470 L540 710Z'),'#c4483a',{lw:10,d:18});cel(rr(40,820,170,190,8),'#bfeaff',{lw:10,d:0});ln('M125 820 V1010 M40 915 H210',8,'#fff');cel(rr(290,880,140,510,8),'#2f7fe0',{lw:10,d:12});cel(ell(404,1140,11,11),'#ffd24a',{lw:5,d:3});
 for(let i=0;i<9;i++)cel(P(`M${500+i*82} 1390 V1130 l33 -36 l33 36 V1390Z`),'#fff',{lw:7,d:8});ln('M500 1210 H1300 M500 1320 H1300',14,'#e4e8ee');
 ln('M470 690 Q760 780 1180 660',8);G(610,728,1,.05,()=>cel(P('M-54 0 H54 L64 90 Q30 74 0 96 Q-30 74 -64 90Z'),'#ff9ac0',{d:10}));G(780,744,1,0,()=>{cel(P('M-76 0 H76 L88 130 H16 L0 70 L-16 130 H-88Z'),'#fff',{d:12,in(){for(let i=0;i<12;i++){c.fillStyle='#e0454a';c.fill(ell(-70+h(i)*140,14+h(i+7)*100,8,8))}}})});G(960,722,1,-.05,()=>cel(P('M-60 0 H60 V96 H-60Z'),'#0e9f98',{d:10}));
 c.fillStyle='#7cc255';c.fillRect(-400,1388,1900,1100);ln('M-400 1388 H1500',9);for(let i=0;i<60;i++){let x=-300+h(i)*1700,y=1430+h(i+80)*760;ln(`M${x} ${y} l-8 -20 M${x} ${y} l2 -26 M${x} ${y} l12 -18`,5,'#4f9a3e')}}
const SETS={};function place(name,t,open){if(name=='kitchen'||!name)return world(t,open);if(!SETS[name])SETS[name]=mk(1700,2700,1.3,()=>{c.translate(310,400);({lounge,yard})[name]()});c.drawImage(SETS[name],-310,-400,1700,2700)}
// ---------- one shot ----------
const has=(s,w)=>s.cast.includes(w);
function spot(s,w){let q=PLACE[s.cast.length][s.cast.indexOf(w)],k=w=='jun'?1.16:1;return[q[0],q[1]+(w=='jun'&&s.cast.length>1?40:0),q[2]*k]}
// The latest mood or pose a character was given, and when.
function now(s,w,t,key){let v=(s[key]||{})[w],at=s.a,old=v;for(const p of linesOf(s.i))if(t>=p.a-.12){let n=p.w==w||p.w=='all'?p[key=='moods'?'mood':'pose']:null;n=n||((key=='moods'?p.react:p.poses)||{})[w];if(n){old=v;v=n;at=p.a-.12}}return[v,at,old]}
function gaze(s,w,t){let p=null;for(const q of linesOf(s.i))if(t>=q.a-.1)p=q;if(s.look&&s.look[w])return s.look[w];if(!p)return[0,.05];if(p.w=='all'||p.to=='cam'&&p.w==w)return[0,0];
 let me=spot(s,w)[0],o=p.w!=w?p.w:p.to&&p.to!='cam'?p.to:s.cast.length==1?null:s.cast.filter(q=>q!=w).sort((a,b)=>Math.abs(spot(s,a)[0]-me)-Math.abs(spot(s,b)[0]-me))[0];if(!o||!has(s,o))return[0,0];let d=spot(s,o)[0]-me;return[cl(d/300,-.9,.9),o=='jun'?.25:w=='jun'?-.25:0]}
const events=(s,type)=>(s.ev||[]).filter(e=>e.type==type);
// The person on the right holds things in the hand on the inside, or they would leave the picture.
const flip=a=>[-a[0],a[1],a[2],a[3]==null?a[3]:PI-a[3],a[4]==null?a[4]:-a[4]],MIRROR=Object.fromEntries(Object.entries(POSE).map(([k,p])=>[k,{L:flip(p.R),R:flip(p.L)}]));
const inside=(s,w)=>s.cast.length>1&&s.cast[s.cast.length-1]==w&&!!((s.props||{})[w]||linesOf(s.i).some(p=>p.w==w&&p.prop));
function person2(s,w,t){let[x,y,sc]=spot(s,w),[md]=now(s,w,t,'moods'),[ps,at,old]=now(s,w,t,'poses'),k=w=='jun'?.78:1,u=ss(at,at+.2,t),rest=s.props&&s.props[w]?'hold':'down',flat=k=>inside(s,w)&&!String(k).startsWith('point'),pose=k=>(flat(k)?MIRROR:POSE)[k],A=pose(ps||rest),B=pose(old||rest),near=flat(ps||rest)?'L':'R',v=says(w,t);
 for(const p of linesOf(s.i))if(t>=p.a-.12&&p.prop&&p.w==w)s.now={...(s.now||{}),[w]:p.prop};let it=(s.now||{})[w]||(s.props||{})[w];
 const arm=q=>{let a=A[q],b=B[q]||a,f=q=='L'?-1:1,yk=w=='jun'?(Y=>-300+(Y+430)*.8):(Y=>Y),wob=v&&['up','hold','shrug','wave','pointR','pointL'].includes(ps||(it?'hold':''))?sin(t*13+f)*10:0,p=[lerp(b[0],a[0],u)*(w=='jun'?.86:1),yk(lerp(b[1],a[1],u))+wob],o={p,k:u>.5?a[2]:b[2],r:a[3],b:a[4]};if(ps=='wave'&&q==near)p[0]+=sin(t*12)*18;if(q==near&&it&&it!='none')o.item=()=>ITEM[it](...p);return o};
 let hop=0,lean=0,X=x;for(const e of events(s,'enter'))if(e.who==w){let q=ss(e.t,e.t+.5,t),from=x<540?-420:1500;X=lerp(from,x,q);hop=q>0&&q<1?Math.abs(sin((t-e.t)*14))*22:0}
 for(const e of events(s,'jump'))if(e.who==w&&t>e.t&&t<e.t+.4)hop=sin((t-e.t)/.4*PI)*90;
 let fall=null;for(const e of events(s,'faint'))if(e.who==w&&t>e.t)fall=e;if(fall){let q=ss(fall.t,fall.t+.42,t);lean=(x<540?1:-1)*q*q*1.5;X=x+(x<540?-170:170)*q}
 shadow(X,y+12,(fall?210:165)*sc);let f=face(w,t,fall&&t>fall.t+.42?'sad':md||'calm',gaze(s,w,t));if(fall&&t>fall.t+.42)f[0].lid=1;
 DRAW[w](X,y-hop,sc,t,{face:f,lean,L:arm('L'),R:arm('R'),K:w=='dolly'?{shades:now(s,w,t,'moods')[0]=='cool'?0:1}:w=='vusi'?{sauce:s.sauce?1:0}:{}});
 if((md=='guilty'||md=='sweat')&&!fall)sweat(X-86*sc,y-hop-TALL[w]*sc+150*sc,t);
 if(fall&&t>fall.t+.42)for(let i=0;i<4;i++){let b=t*4+i*PI/2,hx=X+(x<540?1:-1)*590*sc;G(hx+cos(b)*100,y-90+sin(b)*30,.5,t*3,()=>cel(P('M0 -50 L14 -16 L50 -14 L22 8 L32 44 L0 24 L-32 44 L-22 8 L-50 -14 L-14 -16Z'),'#ffd21f',{lw:9,d:5}))}}
function shotScene(s,t,k,d){s.now=null;let n=s.cast.length,sh1=0;for(const e of events(s,'shake'))if(t>e.t&&t<e.t+.4)sh1=sin((t-e.t)*80)*16*(1-(t-e.t)/.4);
 let zoom=events(s,'zoom')[0],zu=zoom?ss(zoom.t,zoom.t+.18,t):0,z=(n==1?1.04:n==4?1.06:1.13)+.05*k/d,cx=540+sh1,cy=n==1?1010:n==4?1130:1095;if(k<.35&&s.i==0){z+=.35*(1-ss(0,.35,k))}
 if(zoom){let q=spot(s,zoom.who),hy=q[1]-590*q[2];z=lerp(z,1.75,zu);cx=lerp(cx,cl(q[0],310,770),zu);cy=lerp(cy,hy+250,zu)}
 let open=0;for(const e of events(s,'door'))open=ss(e.t,e.t+.4,t);
 cam(cx,cy,z,()=>{place(s.place,t,open);let brk=events(s,'break').some(e=>t>e.t),lay=front=>{for(const[nm,x,y=1480]of s.floor||[])if((y>1700&&nm!='scale')==front)FLOOR[nm](x,y,t,brk)};lay(false);
  if(open>.2&&s.visitor){shadow(925,1392,150);DRAW[s.visitor](925,1385,.95,t,{face:face(s.visitor,t,'happy',[-.6,.2]),K:{shades:0},L:{p:[-190,-540+sin(t*12)*14],k:'open',r:-1.8,b:-40},R:{p:[140,-250]}})}
  let sp=linesOf(s.i).filter(q=>t>=q.a-.1).pop(),down=w=>+events(s,'faint').some(e=>e.who==w&&t>e.t),order=[...s.cast].sort((a,b)=>down(a)-down(b)||spot(s,a)[1]-spot(s,b)[1]||(sp&&sp.w==a)-(sp&&sp.w==b)||0);for(const w of order)person2(s,w,t);lay(true);
  for(const e of events(s,'slipper')){let q=(t-e.t)/.85;if(q>0){let to=spot(s,e.who),hx=to[0],hy=to[1]-600*to[2];if(q<1){let u=q,X=lerp(-100,hx,u)+sin(u*2*PI)*330,Y=lerp(1500,hy,u)-sin(u*PI)*380+sin(u*3*PI)*90;for(let i=1;i<5;i++){c.globalAlpha=.4-i*.08;let u2=Math.max(0,u-i*.035);slipper(lerp(-100,hx,u2)+sin(u2*2*PI)*330,lerp(1500,hy,u2)-sin(u2*PI)*380+sin(u2*3*PI)*90,1.2,t*16-i)}c.globalAlpha=1;slipper(X,Y,1.2,t*16)}else if(q<1.9){let v=q-1;slipper(hx+v*300,hy-sin(v*3)*170+v*v*700,1.2,t*9)}}}
  for(const e of events(s,'dark'))if(t>=e.t&&!(e.end&&t>=e.end)){c.fillStyle='rgba(6,8,30,.9)';c.fillRect(-900,-900,3000,4000);for(const w of s.cast){let[x,y,sc]=spot(s,w),q=face(w,t,now(s,w,t,'moods')[0]||'calm',gaze(s,w,t));G(x,y+(w=='jun'?-462:-590)*sc,sc,0,()=>{eyes({...q[0],lid:q[0].lid==1?1:0,bw:.1,bc:'rgba(0,0,0,0)'},'#0b0d22',0,44)})}}});
 let tip=w=>{if(w=='all')return[540,720];if(!has(s,w))return[w==s.visitor?860:1040,900];let[x,y,sc]=spot(s,w);let p=S2(x-20,y-(TALL[w]-20)*sc,cx,cy,z);return[cl(p[0],90,990),Math.max(p[1],560)]},p=null;for(const q of linesOf(s.i))if(t>=q.a-.1)p=q;
 if(p)say(t,p.w=='all'?540:lerp(540,tip(p.w)[0],.45),p.w=='all'?430:400,w=>tip(w));
 for(const e of events(s,'title')){let q=t-e.t;if(q>0&&q<(e.len||1.1))title(e.text,540+(e.dx||0),e.y||620,Math.min(230,1500/e.text.length*1.25),e.col||'#ffd21f',pop(q*2)*(q>(e.len||1.1)-.12?((e.len||1.1)-q)/.12:1),-.06)}}
// "3 hours later"
function card(s,t,k,d){burst(t,'#7a3fb0','#8a4fc4',540,900);title(s.text.toUpperCase(),540,900,Math.min(230,1500/s.text.length*1.25),'#ffd21f',pop(k*2),-.05);G(540,1250,1,0,()=>{cel(ell(0,0,120,120),'#fff',{d:10});G(0,0,1,t*9,()=>ln('M0 0 V-84',12));G(0,0,1,t*.9,()=>ln('M0 0 V-56',16));cel(ell(0,0,12,12),OUT,{lw:0,d:0})})}
// The closing shot: Junior names the next episode
function next(s,t,k,d){burst(t,'#0e9f98','#17b3ab',540,900);title("GOGO'S HOUSE",540,190,170,'#ffd21f',pop(k*1.5+.1),-.03);G(300,1700,1,0,()=>{shadow(0,10,190);gogo(0,0,1.18,t,{face:face('gogo',t,'smug',[.5,.5]),L:{p:[-150,-250]},R:{p:[170,-480],b:46,r:-1.3,item(){spoon(170,-542,1,.12)}}})});G(790,1700,1,0,()=>{shadow(0,10,190);vusi(0,0,1.16,t,{face:face('vusi',t,'happy',[-.5,.5]),K:{sauce:1},L:{p:[-150,-250]},R:{p:[160,-480],b:46,r:-1.3,item(){drum(160,-536,.9,.1,1)}}})});
 jun(540,2130,1.15,t,{face:face('jun',t,'happy',[0,-.1]),L:{p:[-190,-470+sin(t*12)*14],k:'open',r:-1.9,b:-30},R:{p:[190,-470-sin(t*12)*14],k:'open',r:-1.2,b:30}});say(t,540,560,()=>[540,860])}
// The headline of the first seconds: a question that only the end of the story answers. It is there from the first frame, which is also the cover.
function hook(t){if(!TL.hook||t>3.2)return;let w=TL.hook.toUpperCase().split(' '),rows=[w.join(' ')],n=w.length;if(rows[0].length>15){let best=1e9;for(let i=1;i<n;i++){let a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(a.length,b.length);if(m<best){best=m;rows=[a,b]}}}
 c.font='118px Bangers';let wide=Math.max(...rows.map(r=>c.measureText(r).width)),fs=Math.min(118,118*900/wide),hw=wide*fs/118/2+44,hh=rows.length*fs*.56+22,z=t>3?(3.2-t)/.2:1;
 G(540,1400,z*(1+.03*sin(t*9)*(t<1)),-.035,()=>{cel(rr(-hw,-hh,hw*2,hh*2,22),'#e02b2b',{lw:12,d:14});rows.forEach((r,i)=>txt(r,0,(i-(rows.length-1)/2)*fs*1.1+6,fs,'#fff',null,'Bangers'))})}
function render(t){T=t;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.filter='none';c.textAlign='left';let s=TL.sh.find(q=>t<q.b)||TL.sh[TL.sh.length-1],k=t-s.a;c.save();({card,next}[s.scene]||shotScene)(s,t,k,s.b-s.a);c.restore();
 c.textAlign='left';if(!s.scene)G(540,82,.58,0,()=>{cel(P('M-270 -46 h540 v92 h-540z'),'#ffd21f',{lw:9,d:9});txt("GOGO'S HOUSE",0,3,68,'#17171c')});
 hook(t);
 if(k<.09&&s.a>0){c.fillStyle=`rgba(255,255,255,${.6*(1-k/.09)})`;c.fillRect(0,0,W,H)}}
