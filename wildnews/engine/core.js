// Wild News: Scoop the meerkat, Leo the lion cameraman, props and the speech bubble.
const TL=JSON.parse(document.getElementById('sp').textContent),D=TL.D;
const EP=TL.ep||{},WHO={scoop:['SCOOP','#c8102e','#fff'],leo:['LEO','#e08a12','#fff'],animal:[(EP.name||'').toUpperCase(),'#1f8a4c','#fff']};
const FUR='#cf9a5c',PALE='#f3dcb0',MASK='#4a2c1c',MANE='#8a4a1c',GOLD='#f0b040';
const linesOf=id=>TL.ph.filter(p=>p.s==id);
function talk(w,t){for(const p of TL.ph)if(p.w==w&&t>=p.a&&t<p.b){let x=(t-p.a)*30,i=Math.floor(x),e=p.env;return lerp(e[i]||0,e[i+1]||0,x-i)}return 0}
const says=(w,t)=>TL.ph.some(p=>p.w==w&&t>=p.a-.05&&t<p.b+.08);
const blink=(t,s)=>((t+s)%2.9)<.1?1:0;
function cam(x,y,z,f){c.save();c.translate(540,960);c.scale(z,z);c.translate(-x,-y);f();c.restore()}
const S2=(x,y,cx,cy,z)=>[540+(x-cx)*z,960+(y-cy)*z];
const rr=(x,y,w,h2,r)=>{let p=new Path2D();p.roundRect(x,y,w,h2,r);return p};
const txt=(s,x,y,fs,col,max,font='Lilita One')=>{c.font=`${fs}px "${font}"`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;max?c.fillText(s,x,y,max):c.fillText(s,x,y)};
const shadow=(x,y,w)=>{c.fillStyle='rgba(30,10,20,.28)';c.fill(ell(x,y,w,w*.17))};
// ---------- Scoop, head origin at the face centre ----------
function scoopHead(e,m,K={}){for(const s of[-1,1])cel(ell(s*92,-46,27,31),FUR,{d:7,in(){c.fillStyle=MASK;c.fill(ell(s*94,-42,15,19))}});
 cel(P('M-92 -34 Q-88 -122 0 -126 Q88 -122 92 -34 Q104 30 58 82 Q0 122 -58 82 Q-104 30 -92 -34Z'),FUR,{d:14,in(){c.fillStyle='rgba(255,240,200,.35)';c.fill(ell(0,-104,34,26))}});
 G((e.turn||0)*18,0,1,0,()=>{for(const s of[-1,1]){c.fillStyle=MASK;c.fill(ell(s*41,-16,42,44,s*.35))}
  cel(P('M-54 44 Q-46 4 0 2 Q46 4 54 44 Q50 104 0 108 Q-50 104 -54 44Z'),PALE,{lw:0,d:7});
  eyes({...e,bw:10,bc:'#2a1510'},MASK,-18,40);G(0,52,1,0,()=>mouth({w:36,...m},PALE));
  ln('M0 32 V46',5);cel(P('M-23 14 Q0 -4 23 14 Q20 34 0 36 Q-20 34 -23 14Z'),'#1b0d0a',{lw:5,d:0});c.fillStyle='rgba(255,255,255,.7)';c.fill(ell(-7,14,6,4));
  for(const s of[-1,1])for(const q of[[56,50,30,-6],[56,62,30,6]])ln(`M${s*q[0]} ${q[1]} l${s*q[2]} ${q[3]}`,3.5,'rgba(40,20,10,.6)')});
 if(K.hat=='safari'){cel(P('M-78 -84 Q-70 -176 0 -178 Q70 -176 78 -84Z'),'#d9c48a',{d:10});ln('M-76 -96 Q0 -76 76 -96',16,'#7a5a30');cel(P('M-136 -78 Q0 -116 136 -78 Q126 -50 0 -68 Q-126 -50 -136 -78Z'),'#e6d29a',{d:7})}
 if(K.hat=='helmet'){cel(P('M-100 -50 Q-104 -154 0 -158 Q104 -154 100 -50 Q0 -86 -100 -50Z'),'#1f8a4c',{d:12});cel(P('M-104 -56 Q0 -98 104 -56 Q118 -36 104 -36 Q0 -70 -104 -36 Q-118 -36 -104 -56Z'),'#ffd21f',{d:4});for(const y of[-6,14,34])ln(`M-92 ${y} Q0 ${y+26} 92 ${y}`,5,'#d8dde3');ln('M-92 -40 V36 M92 -40 V36',6,'#d8dde3')}
 if(K.mic!==0&&!K.hat){ln('M-90 -60 Q-108 -150 0 -154 Q108 -150 90 -60',12);ln('M-90 -60 Q-108 -150 0 -154 Q108 -150 90 -60',5,'#8a92a5');cel(rr(74,-60,34,58,14),'#2b2b36',{lw:6,d:4});ln('M92 -8 Q96 56 60 66',7);cel(ell(56,68,10,9),'#2b2b36',{lw:4,d:0})}}
function lionHead(e,m,K={}){let p=new Path2D();for(let i=0;i<16;i++){let a=i/16*2*PI,r=132+(i%2)*14;p.addPath(ell(cos(a)*r,-4+sin(a)*r,48,48))}c.lineWidth=18;c.strokeStyle=OUT;c.stroke(p);c.fillStyle=MANE;c.fill(p);c.fill(ell(0,0,150,150));
 for(let i=0;i<22;i++){let a=i/22*2*PI;ln(`M${cos(a)*112} ${sin(a)*112} L${cos(a+.08)*158} ${sin(a+.08)*158}`,6,'#b56a2a')}
 for(const s of[-1,1])cel(ell(s*92,-92,32,32),GOLD,{d:6,in(){c.fillStyle='#8a4a1c';c.fill(ell(s*92,-88,16,17))}});
 cel(P('M-100 -34 Q-96 -108 0 -110 Q96 -108 100 -34 Q108 50 60 96 Q0 128 -60 96 Q-108 50 -100 -34Z'),GOLD,{d:15});
 G((e.turn||0)*16,0,1,0,()=>{eyes({...e,bw:15,bc:'#5a2c10'},GOLD,-24,44);for(const s of[-1,1])cel(ell(s*30,48,36,30),'#ffe6b0',{lw:0,d:5});G(0,62,1,0,()=>mouth({w:46,...m},GOLD));cel(P('M-28 14 Q0 2 28 14 Q22 40 0 44 Q-22 40 -28 14Z'),'#5a2430',{lw:6,d:4});for(const s of[-1,1])for(const q of[[34,44],[48,54]]){c.fillStyle='rgba(60,25,10,.6)';c.fill(ell(s*q[0],q[1],3.5,3.5))}})}
function face(w,t,mood,look=[0,0]){let o=talk(w,t),b=blink(t,w.length*1.3),e={look,turn:look[0]*.5,lid:b,brow:0,raise:.35},m={o,s:.6};
 if(mood=='shock'){e.wide=1;e.raise=.9;m={o:Math.max(.5,o),s:-.2,w:30}}if(mood=='angry'){e.brow=.95;e.raise=0;m.s=-.6}if(mood=='sad'){e.brow=-.8;e.raise=.3;m.s=-.6}if(mood=='guilty'){e.brow=-.6;e.raise=.5;m.s=-.3}
 if(mood=='calm')m.s=.05;if(mood=='happy'){e.raise=.8;m.s=1}if(mood=='smug'){e.lid=b||.4;e.raise=.5;e.one=1;m.s=1}if(mood=='sus'){e.lid=b||.35;e.brow=.3;e.one=1;m.s=-.3}return[e,m]}
// body, origin at the feet; the desk hides the legs in the studio
function scoop(x,y,s,t,o){G(x,y,s,o.lean||0,()=>{let n=says('scoop',t),v=talk('scoop',t),out=o.kit||'suit',sl={suit:'#1d3f8f',safari:'#c9b27a',cricket:'#fffdf5',rain:'#ffd21f'}[out];
 if(o.tail!==0){let q=P(`M60 -60 Q190 -30 ${200+sin(t*4)*16} -190`);ln(q,34);ln(q,19,FUR);let q2=P(`M${196+sin(t*4)*14} -150 L${200+sin(t*4)*16} -190`);ln(q2,20,MASK)}
 for(const q of[-1,1]){cel(P(`M${q*40-30} -20 L${q*40+30} -20 L${q*44+30} -170 L${q*12-26} -170Z`),out=='suit'?'#16306e':out=='cricket'?'#fffdf5':out=='rain'?FUR:'#a8925c',{d:9});if(out=='cricket')cel(rr(q*42-34,-160,68,140,18),'#fff',{lw:7,d:9,in(){for(let i=0;i<4;i++)ln(`M${q*42-20+i*14} -150 V-30`,4,'rgba(80,80,110,.45)')}});cel(ell(q*46,-10,44,20),out=='rain'?'#e0454a':FUR,{lw:7,d:7})}
 cel(P('M-34 -430 Q-92 -420 -98 -340 Q-120 -220 -92 -130 Q0 -104 92 -130 Q120 -220 98 -340 Q92 -420 34 -430Z'),sl,{d:16});
 if(out=='suit'){cel(P('M-40 -432 L0 -300 L40 -432Z'),'#fff',{lw:6,d:0});cel(P('M-13 -414 L13 -414 L9 -390 L22 -320 L0 -292 L-22 -320 L-9 -390Z'),'#c8102e',{lw:6,d:5});for(const q of[-1,1])cel(P(`M${q*36} -434 L${q*74} -390 L${q*50} -366 L${q*4} -272 Z`),'#2c55b8',{lw:6,d:5})}
 else if(out=='rain'){for(const y of[-360,-290,-220])cel(ell(0,y,10,10),'#fff',{lw:5,d:0});ln('M0 -424 V-120',4,'rgba(60,30,10,.5)')}
 else if(out=='cricket'){cel(P('M-36 -432 L0 -370 L36 -432Z'),PALE,{lw:6,d:0});ln('M-92 -330 Q0 -306 92 -330',9,'#1f8a4c')}
 else{cel(P('M-36 -432 L0 -370 L36 -432Z'),PALE,{lw:6,d:0});for(const q of[-1,1])cel(rr(q*50-26,-330,52,48,6),'#d9c48a',{lw:5,d:5})}
 const arm=(q,a)=>{if(!a)return;let r=limb([q*82,-372],a.p,a.b??q*30,34,FUR,out=='rain'||out=='suit'||out=='cricket'?{t:.62,col:sl,trim:out=='suit'?'#fff':sl}:{t:.4,col:sl,trim:sl});if(a.item)a.item();hand(...a.p,a.r??r,a.k||'fist',FUR,a.f||q,.86);if(a.over)a.over()};
 if(o.L&&o.L.back)arm(-1,o.L);
 G(0,-520-(n?v*9:0),1.12,(o.hr||0)+sin(t*3)*.02+(n?sin(t*13)*.03:0),()=>scoopHead(...o.face,o.K));
 if(o.L&&!o.L.back)arm(-1,o.L);arm(1,o.R)})}
const sweat=(x,y,t)=>{for(let i=0;i<2;i++){let k=(t*.9+i/2)%1;c.globalAlpha=1-k*.6;G(x+i*22,y+k*70,.8,0,()=>cel(P('M0 26 Q-20 20 -16 0 Q-10 -20 0 -34 Q10 -20 16 0 Q20 20 0 26Z'),'#7fd9ff',{lw:5,d:4}));c.globalAlpha=1}};
// ---------- studio ----------
let BGS=null,PL={};
function studio(){let g=c.createLinearGradient(0,0,0,1500);g.addColorStop(0,'#0d2a6b');g.addColorStop(1,'#2a6fd0');c.fillStyle=g;c.fillRect(-300,-300,1700,2600);
 for(let i=0;i<9;i++){c.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(120,200,255,.09)';c.fill(P(`M${-300+i*200} -300 h100 l-260 2000 h-100z`))}
 cel(rr(90,560,900,560,36),'#0a1a44',{lw:12,d:18});let sc=rr(118,588,844,504,20);c.save();c.clip(sc);let q=c.createLinearGradient(0,588,0,1092);q.addColorStop(0,'#ff9a4a');q.addColorStop(1,'#ffe39a');c.fillStyle=q;c.fillRect(100,580,880,520);cel(ell(800,800,80,80),'#fff2b0',{lw:0,d:0});
 cel(P('M100 960 L260 820 L620 806 L700 860 L860 850 L1000 960 V1110 H100Z'),'#6a4a9a',{lw:8,d:16});cel(P('M90 1010 Q300 960 540 1010 T1000 990 V1110 H90Z'),'#3f8a4a',{lw:8,d:10});for(const x of[180,300,880]){ln(`M${x} 1040 V950`,18);cel(P(`M${x-80} 950 Q${x} 880 ${x+80} 950 Q${x} 976 ${x-80} 950Z`),'#5fae4a',{lw:7,d:8})}c.restore();ln(sc,8)}
function desk(){cel(P('M20 1500 H1060 L1000 2100 H80Z'),'#1f8a4c',{lw:12,d:20});cel(rr(-20,1452,1120,72,22),'#fff',{lw:11,d:12});cel(rr(190,1572,700,160,26),'#fff',{lw:9,d:10});txt('WILD NEWS',540,1624,96,'#1f8a4c');txt('WITH SCOOP',540,1698,48,'#c8102e')}
const tail=(x,y,t)=>{let q=P(`M${x} ${y} Q${x+60} ${y-190} ${x+sin(t*5)*60} ${y-290}`);ln(q,34);ln(q,19,GOLD);cel(ell(x+sin(t*5)*60,y-304,30,38,sin(t*5)*.4),MANE,{lw:8,d:7})};
function source(s){let y=1800;c.font='38px "Lilita One"';let w=c.measureText(s).width+56;cel(rr(540-w/2,y-34,w,68,18),'rgba(20,14,34,.92)',{lw:0,d:0});txt(s,540,y+2,38,'#fff')}
const shrub=(x,y,s,col='#4f8a35')=>G(x,y,s,0,()=>{let p=new Path2D();for(const q of[[-120,0,90],[-40,-60,100],[60,-50,96],[130,6,84],[0,20,110]])p.addPath(ell(...q,q[2]*.86));c.lineWidth=18;c.strokeStyle=OUT;c.lineJoin='round';c.stroke(p);c.fillStyle=col;c.fill(p);for(let i=0;i<14;i++)ln(`M${-150+h(i)*300} ${-80+h(i+9)*120} q14 -18 30 -4`,6,'#76b04a')});
const paw=(x,y,s,r)=>G(x,y,s,r,()=>{c.fillStyle='#5a3416';c.fill(ell(0,16,36,28));for(const q of[[-40,-18],[-15,-40],[15,-40],[40,-18]])c.fill(ell(q[0],q[1],13,17))});
const rain=(t,a=.6)=>{for(let i=0;i<70;i++){let x=h(i)*1250-60-((t*300+h(i)*99)%120),y=((h(i+80)*2100+t*2300)%2100)-100;ln(`M${x} ${y} l-14 62`,5,`rgba(190,225,255,${a})`)}};
const heart=(x,y,s)=>G(x,y,s,0,()=>cel(P('M0 34 Q-50 -4 -28 -30 Q-8 -44 0 -18 Q8 -44 28 -30 Q50 -4 0 34Z'),'#ff4f6a',{lw:8,d:6}));
// ---------- bubble with a name tag; it shows exactly what is said ----------
function say(t,cx,y,tip){let p=null;for(const q of TL.ph)if(t>=q.a-.06&&t<q.b+.22)p=q;if(!p)return;let next=TL.ph[TL.ph.indexOf(p)+1];if(next&&t>=next.a-.06)return;
 let ws=p.show.split(' '),tot=p.show.length,n=Math.min(3,Math.max(1,Math.ceil(tot/15))),target=tot/n,ls=[[]],k=0,acc=0;
 for(const w of ws){if(k>0&&k+w.length*.6>target&&ls.length<n){ls.push([]);k=0}ls[ls.length-1].push(w);k+=w.length+1}
 let u=(t-p.a)/(p.b-p.a)*tot,mx=Math.max(...ls.map(l=>l.join(' ').length)),fs=Math.min(112,1560/mx),W1=WHO[p.w];
 let out=ls.map(l=>l.map(w=>{let on=u>=acc-1&&u<acc+w.length+.5&&t<p.b;acc+=w.length+1;return on?`*${w}*`:w}).join(' ')),z=pop((t-p.a+.06)*1.6),hh=ls.length*fs*.52+40;
 c.font=`${fs}px Bangers`;c.textAlign='left';let half=Math.max(...out.map(l=>c.measureText(l.replace(/\*/g,'')).width))/2+58;cx=cl(cx,half+30,1050-half);
 bubble(cx,y,out,tip,z,{fs,hi:W1[1]});if(z>0)G(cx,y,z,0,()=>{c.font='54px "Lilita One"';let w=c.measureText(W1[0]).width/2+30;cel(rr(-half+30,-hh-44,w*2,76,20),W1[1],{lw:8,d:7});txt(W1[0],-half+30+w,-hh-4,54,W1[2])})}
const at=(x,y,s)=>()=>[x,y-520*s];
