// The family, their props and the kitchen. scene.js puts them in the shots an episode file describes.
const TL=JSON.parse(document.getElementById('sp').textContent),D=TL.D;
const WHO={gogo:['GOGO','#0e8f8a','#fff'],vusi:['UNCLE VUSI','#c9541c','#fff'],thandi:['THANDI','#e0489a','#fff'],jun:['JUNIOR','#2f6fe0','#fff'],dolly:['DOLLY','#8f1f3f','#ffd24a'],all:['ALL','#24120f','#fff']};
const SKN={gogo:'#8a5531',dolly:'#8a5531',vusi:'#74452a',thandi:'#a5673a',jun:'#8f5a34'};
const linesOf=i=>TL.ph.filter(p=>p.i==i);
const isIn=(p,w)=>p.w==w||p.w=='all'&&w!='gogo'&&w!='dolly';
function talk(w,t){for(const p of TL.ph)if(isIn(p,w)&&t>=p.a&&t<p.b){let x=(t-p.a)*30,i=Math.floor(x),e=p.env;return lerp(e[i]||0,e[i+1]||0,x-i)}return 0}
const says=(w,t)=>TL.ph.some(p=>isIn(p,w)&&t>=p.a-.05&&t<p.b+.08);
const blink=(t,s)=>((t+s)%2.9)<.1?1:0;
function cam(x,y,z,f){c.save();c.translate(540,960);c.scale(z,z);c.translate(-x,-y);f();c.restore()}
const S2=(x,y,cx,cy,z)=>[540+(x-cx)*z,960+(y-cy)*z];
const wr=(p,f)=>{c.save();c.clip(p);f();c.restore()};
const rr=(x,y,w,h2,r)=>{let p=new Path2D();p.roundRect(x,y,w,h2,r);return p};
const txt=(s,x,y,fs,col,max,font='Lilita One')=>{c.font=`${fs}px "${font}"`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;max?c.fillText(s,x,y,max):c.fillText(s,x,y)};
// ---------- props ----------
const drum=(x,y,s,r,bite)=>G(x,y,s,r,()=>{ln('M0 20 L0 92',26);ln('M0 20 L0 92',13,'#fff3d8');for(const q of[-9,9])cel(ell(q,96,13,13),'#fff3d8',{lw:6,d:3});ln('M0 20 L0 90',13,'#fff3d8');
 cel(P('M-14 36 Q-60 10 -52 -44 Q-40 -92 4 -92 Q50 -88 54 -42 Q58 12 14 36Z'),'#c9702a',{d:14,in(){for(let i=0;i<7;i++){c.fillStyle='rgba(110,50,10,.45)';c.fill(ell(-34+h(i)*70,-70+h(i+9)*80,5,4))}}});
 if(bite)cel(P('M58 -84 Q20 -80 26 -56 Q4 -46 22 -30 Q18 -8 62 -8 L80 -40Z'),'#f6d9a8',{lw:7,d:0})});
const pot=(x,y,s,r)=>G(x,y,s,r,()=>{for(const q of[-1,1]){let p=P(`M${q*96} 26 q${q*46} -4 ${q*40} 30 q-6 16 ${q*-40} 12`);ln(p,26);ln(p,12,'#8a1c24')}
 cel(P('M-104 0 L104 0 L96 112 Q90 136 60 136 L-60 136 Q-90 136 -96 112Z'),'#d8333c',{d:18,in(){c.fillStyle='rgba(255,255,255,.35)';c.fill(rr(-80,24,16,80,8))}});cel(ell(0,0,106,24),'#5a1218',{lw:8,d:0});c.save();c.clip(ell(0,0,102,20));c.fillStyle='#8a2a30';c.fill(ell(0,14,92,16));c.restore()});
const spoon=(x,y,s,r)=>G(x,y,s,r,()=>{ln('M0 70 V-90',26);ln('M0 70 V-90',13,'#c98f4e');cel(ell(0,-124,30,42),'#d9a05c',{d:9});c.fillStyle='rgba(110,60,20,.35)';c.fill(ell(-2,-122,17,28))});
const phone=(x,y,s,r,back=1)=>G(x,y,s,r,()=>{cel(rr(-40,-76,80,152,16),back?'#2b2b36':'#17171c',{d:8});if(back){cel(rr(-30,-66,30,42,10),'#4a4a5a',{lw:4,d:0});for(const q of[-54,-36]){c.fillStyle='#9fd8ff';c.fill(ell(-15,q,6,6))}}else{c.fillStyle='#8fdcff';c.fill(rr(-32,-64,64,128,6))}});
const suitcase=(x,y,s,r=0)=>G(x,y,s,r,()=>{ln('M-34 -150 V-196 H34 V-150',24);ln('M-34 -150 V-196 H34 V-150',10,'#d9a05c');cel(rr(-110,-156,220,156,18),'#8a4a2a',{d:16,in(){c.fillStyle='#d9a05c';c.fillRect(-74,-170,20,190);c.fillRect(54,-170,20,190)}});for(const q of[[-20,-100,'#ffd24a',-.2],[24,-54,'#2fa7e0',.15]])G(q[0],q[1],1,q[3],()=>cel(rr(-26,-17,52,34,6),q[2],{lw:4,d:0}))});
// ---------- heads, origin at the face centre ----------
const nose=(S,w=26)=>cel(P(`M${-w} 34 Q${-w-4} 12 -10 12 Q0 4 10 12 Q${w+4} 12 ${w} 34 Q0 46 ${-w} 34Z`),S,{lw:5,d:7});
function granny(e,m,K){let S=SKN.gogo;cel(ell(-104,12,18,28),S);cel(ell(104,12,18,28),S);for(const s of[-1,1])K.twin?(cel(ell(s*106,62,15,26),'#ffd24a',{lw:5,d:5})):cel(ell(s*104,50,9,9),'#fff6e0',{lw:5,d:3});
 cel(P('M-98 -40 Q-94 -104 0 -106 Q94 -104 98 -40 Q112 50 62 100 Q0 134 -62 100 Q-112 50 -98 -40Z'),S);
 G((e.turn||0)*16,0,1,0,()=>{ln('M-90 44 q14 12 12 28 M90 44 q-14 12 -12 28',5,'rgba(40,10,10,.5)');if(!K.twin)ln('M-26 -84 q26 -10 52 0',4,'rgba(40,10,10,.4)');
  eyes({...e,bw:K.twin?9:13,bc:K.twin?'#1b0d0a':'#e4e0dc'},S,4,48);
  if(K.twin){c.fillStyle='rgba(230,60,90,.32)';c.fill(ell(-66,40,22,14));c.fill(ell(66,40,22,14));cel(ell(56,66,5,5),'#1b0d0a',{lw:0,d:0})}
  else if(K.specs!==0)for(const s of[-1,1])ln(ell(s*49,6,46,48),6,'#ffd24a');
  G(0,76,1,0,()=>{if(K.twin&&m.o<.06){cel(P('M-32 0 Q-14 -9 0 -4 Q14 -9 32 0 Q0 18 -32 0Z'),'#a8324a',{lw:5,d:3});ln('M-34 0 Q0 7 34 -3',5)}else{mouth(m,S)}});G(0,8,1,0,()=>nose(S,22));
  if(K.shades!=null)G(0,6-K.shades*106,1,-K.shades*.1,()=>{for(const s of[-1,1])G(s*49,0,[s,1],0,()=>{cel(P('M-46 -34 Q0 -50 62 -52 Q56 40 6 42 Q-44 38 -46 -34Z'),'#2a1020',{lw:9,d:0});ln('M-18 8 L8 -24 M0 18 L30 -20',7,'#ff9ac0')});ln('M-8 -26 H8',12,'#ffd24a')})});
 if(!K.twin)for(let i=-3;i<4;i++)cel(ell(i*27,-86+Math.abs(i)*7,18,15),'#e4e0dc',{lw:5,d:4});
 let[A1,B1,C1]=K.doek;cel(P('M-108 -58 Q-128 -176 0 -186 Q128 -176 108 -58 Q60 -104 0 -104 Q-60 -104 -108 -58Z'),A1,{d:16,in(){for(let i=0;i<11;i++){c.fillStyle=i%2?B1:C1;let x=-100+i*20,y=-132+((i*37)%56)-18;if(K.twin){ln(ell(x,y,9,7),5,B1)}else{G(x,y,1,i,()=>c.fill(P('M0 -11 L4 -4 L11 0 L4 4 L0 11 L-4 4 L-11 0 L-4 -4Z')))}}}});
 cel(P('M50 -168 Q90 -238 124 -196 Q150 -160 88 -146Z'),A1,{d:8});cel(P('M50 -164 Q34 -236 78 -230 Q104 -214 70 -156Z'),A1,{d:8});
 if(K.shades!=null&&K.shades>.5)G(0,-100,1,-.08,()=>{})}
const HD={
 gogo:(e,m,K={})=>granny(e,m,{doek:['#0e9f98','#ffd24a','#ff7f50'],...K}),
 dolly:(e,m,K={})=>granny(e,m,{twin:1,doek:['#d81f46','#7a0f28','#ffd24a'],...K}),
 vusi(e,m,K={}){let S=SKN.vusi;cel(ell(-118,8,20,28),S);cel(ell(118,8,20,28),S);
  cel(P('M-108 -30 Q-108 -110 0 -112 Q108 -110 108 -30 Q140 74 80 118 Q0 152 -80 118 Q-140 74 -108 -30Z'),S,{in(){c.fillStyle='rgba(20,8,8,.34)';c.fill(P('M-136 34 Q-96 74 -62 52 Q0 30 62 52 Q96 74 136 34 L120 170 L-120 170Z'))}});ln('M-66 112 Q0 146 66 112',5,'rgba(40,10,10,.5)');
  G((e.turn||0)*16,0,1,0,()=>{eyes({...e,bw:17},S,-2,44);G(0,74,1,0,()=>mouth({...m,gap:1},S));cel(P('M0 42 Q-34 34 -58 58 Q-30 62 0 54 Q30 62 58 58 Q34 34 0 42Z'),'#1b0d0a',{lw:4,d:0});G(0,6,1,0,()=>nose(S,28));
   if(K.sauce){c.fillStyle='#b5471a';c.fill(ell(66,82,13,8,.4));c.fill(ell(52,100,7,6));c.fill(ell(-70,76,9,6,-.4))}});
  c.translate(0,-10);cel(P('M-112 -66 Q-116 -178 0 -184 Q116 -178 112 -66Z'),'#f07d1a',{d:16,in(){for(let i=-5;i<6;i++)ln(`M${i*24} -190 Q${i*26} -120 ${i*25} -90`,5,'#b9551a');c.fillStyle='#2f7f3f';c.fillRect(-130,-142,260,18)}});
  cel(rr(-122,-100,244,44,20),'#ff9638',{d:8,in(){for(let i=-6;i<7;i++)ln(`M${i*19} -98 V-58`,4,'#b9551a')}});cel(ell(0,-190,26,24),'#2f7f3f',{d:8})},
 thandi(e,m,K={}){let S=SKN.thandi,sw=sin(T*3)*4;for(const s of[-1,1])for(let i=0;i<4;i++){let p=P(`M${s*(62+i*14)} -80 Q${s*(124+i*12)} 20 ${s*(100+i*15)+sw} ${190-i*26}`);ln(p,32);ln(p,19,'#241310');let q=P(`M${s*(106+i*13)+sw*.6} ${118-i*18} L${s*(100+i*15)+sw} ${190-i*26}`);ln(q,19,'#ff5fb0')}
  cel(P('M-96 -40 Q-92 -104 0 -106 Q92 -104 96 -40 Q102 44 54 94 Q0 128 -54 94 Q-102 44 -96 -40Z'),S);
  G((e.turn||0)*16,0,1,0,()=>{c.fillStyle='rgba(240,80,90,.26)';c.fill(ell(-66,34,20,13));c.fill(ell(66,34,20,13));eyes({...e,bw:10},S,-10,42);if(!e.happy)for(const s of[-1,1])ln(`M${s*66} -34 l${s*19} -15 M${s*71} -22 l${s*18} -8`,6);G(0,62,1,0,()=>mouth(m,S));nose(S,17)});
  cel(P('M-104 -28 Q-114 -138 0 -144 Q114 -138 104 -28 Q80 -84 0 -88 Q-80 -84 -104 -28Z'),'#241310',{in(){for(let i=-4;i<5;i++)ln(`M${i*22} -150 Q${i*27} -110 ${i*29} -70`,4,'#5a342a')}});
  for(const[s,a]of[[-1,-.35],[1,.35]])G(s*56,-158,1,a,()=>{cel(ell(0,-10,44,42),'#241310',{d:9});ln('M-22 -22 Q0 -40 24 -20 M-26 0 Q0 -16 28 2',5,'#5a342a');cel(rr(-30,22,60,16,8),'#ff5fb0',{lw:5,d:3})});
  for(const s of[-1,1]){ln(ell(s*100,66,24,24),13);ln(ell(s*100,66,24,24),6,'#ffd24a')}},
 jun(e,m,K={}){let S=SKN.jun;cel(ell(-114,14,26,34),S);cel(ell(114,14,26,34),S);
  cel(P('M-104 -30 Q-104 -112 0 -114 Q104 -112 104 -30 Q118 66 62 106 Q0 134 -62 106 Q-118 66 -104 -30Z'),S);
  G((e.turn||0)*16,0,1,0,()=>{eyes({...e,bw:11},S,-4,44);G(0,70,1,0,()=>mouth({...m,gap:1},S));nose(S,17);for(const s of[-1,1])for(const q of[[62,38],[78,44],[68,52]]){c.fillStyle='rgba(70,25,10,.5)';c.fill(ell(s*q[0],q[1],3.5,3.5))}});
  cel(P('M-106 -34 Q-116 -132 0 -138 Q116 -132 106 -34 Q92 -78 66 -84 Q0 -96 -66 -84 Q-92 -78 -106 -34Z'),'#241310',{in(){for(let i=0;i<30;i++){c.fillStyle='#4a2c20';c.fill(ell(-100+h(i)*200,-136+h(i+40)*50,4,3))}ln('M40 -140 L64 -84',7,S)}})}};
// ---------- moods ----------
function face(w,t,mood,look=[0,.1]){let o=talk(w,t),b=blink(t,w.length*1.3+w.charCodeAt(1)*.7),e={look,turn:look[0]*.5,lid:b,brow:0,raise:.3},m={o,s:.5};
 if(mood=='angry'){e.brow=-.95;e.raise=0;m.s=-.6;m.w=50}if(mood=='smug'){e.lid=b||.4;e.raise=.5;e.one=1;m.s=1}
 if(mood=='shock'){e.wide=1;e.raise=.9;m={o:Math.max(.5,o),s:-.2,w:38}}if(mood=='sad'){e.brow=.8;e.raise=.3;m.s=-.8}
 if(mood=='guilty'){e.brow=.7;e.raise=.5;m.s=o>.05?.3:-.3;m.w=46}if(mood=='calm'){m.s=.05;m.w=38}if(mood=='sus'){e.lid=b||.42;e.brow=-.3;e.raise=.3;e.one=1;m.s=-.4;m.w=40}
 if(mood=='happy'){e.raise=.7;m.s=1}return[e,m]}
// ---------- bodies, origin at the feet ----------
function rig(w,x,y,s,t,o,body){G(x,y,s,o.lean||0,()=>{let S=SKN[w],n=says(w,t),v=talk(w,t);body();
 const col=o.sl,A=o.sh||[104,-430];
 const arm=(q,a)=>{if(!a)return;let r=limb([q*A[0],A[1]],a.p,a.b??q*30,o.aw||42,S,col?{t:o.st??.4,col,trim:o.trim||col}:null);if(a.item)a.item();hand(...a.p,a.r??r,a.k||'fist',S,a.f||q,1);if(a.over)a.over()};
 if(o.L&&o.L.back)arm(-1,o.L);if(o.R&&o.R.back)arm(1,o.R);
 G(0,(o.hy||-590)-(n?v*8:0),o.hs||1,(o.hr||0)+sin(t*3+x)*.02+(n?sin(t*13)*.025:0),()=>HD[w](...o.face,o.K));
 if(o.L&&!o.L.back)arm(-1,o.L);if(o.R&&!o.R.back)arm(1,o.R)})}
const shoe=(q,col,w=50)=>cel(P(`M${q*54-w} 4 q0 -44 ${w} -44 q${w} 0 ${w} 44z`),col,{lw:7,d:7});
function gogo(x,y,s,t,o){rig('gogo',x,y,s,t,{sl:o.night?'#cfe0ff':'#f0702f',trim:o.night?'#fff':'#ffd24a',...o},()=>{let S=SKN.gogo;for(const q of[-1,1]){shoe(q,'#ff7fae');cel(ell(q*54,-36,22,14),'#fff',{lw:5,d:4})}
 if(o.night){cel(P('M-84 -480 Q-140 -250 -156 -30 Q0 4 156 -30 Q140 -250 84 -480Z'),'#cfe0ff',{d:20,in(){for(let i=0;i<30;i++){c.fillStyle=i%2?'#ff9ac0':'#7fb0ff';c.fill(ell(-150+h(i)*300,-460+h(i+30)*420,7,7))}}});ln('M-150 -52 Q0 -20 150 -52',9,'#fff');return}
 cel(P('M-84 -470 Q-150 -250 -164 -36 Q0 0 164 -36 Q150 -250 84 -470Z'),'#7a3fb0',{d:20,in(){for(let i=0;i<26;i++){c.fillStyle=i%2?'#ffd24a':'#ff9ac0';c.fill(ell(-150+h(i)*300,-440+h(i+30)*400,9,9))}}});
 cel(P('M-30 -510 L30 -510 L34 -464 L-34 -464Z'),S,{d:6});cel(P('M-36 -490 Q-116 -486 -118 -400 L-104 -290 Q0 -262 104 -290 L118 -400 Q116 -486 36 -490 Q0 -452 -36 -490Z'),'#f0702f',{d:14});
 cel(P('M-62 -430 L62 -430 L70 -316 Q112 -200 108 -84 Q0 -54 -108 -84 Q-112 -200 -70 -316Z'),'#fff3d8',{d:13,in(){c.fillStyle='#e0454a';for(let i=0;i<9;i++)c.fillRect(-120+i*30,-440,9,400);c.globalAlpha=.4;for(let i=0;i<12;i++)c.fillRect(-120,-430+i*32,240,8);c.globalAlpha=1}});ln('M-60 -430 L-40 -492 M60 -430 L40 -492',10,'#fff3d8');cel(rr(-46,-232,92,72,14),'#fff',{lw:6,d:7});G(0,-198,.62,0,()=>cel(P('M0 34 Q-50 -4 -28 -30 Q-8 -44 0 -18 Q8 -44 28 -30 Q50 -4 0 34Z'),'#e0454a',{lw:6,d:0}))})}
function dolly(x,y,s,t,o){rig('dolly',x,y,s,t,{sl:'#e8a83c',trim:'#3a1a10',...o},()=>{let S=SKN.gogo;for(const q of[-1,1])cel(P(`M${q*50-40} 4 q-4 -34 26 -44 h30 q24 6 28 44z`),'#d81f46',{lw:7,d:7});
 cel(P('M-84 -470 Q-120 -250 -126 -36 Q0 -8 126 -36 Q120 -250 84 -470Z'),'#8f1f3f',{d:16});cel(P('M-30 -510 L30 -510 L34 -464 L-34 -464Z'),S,{d:6});
 for(const q of[-1,1])G(0,0,[q,1],0,()=>cel(P('M20 -486 Q116 -486 134 -400 Q152 -240 170 -92 Q110 -66 60 -74 Q50 -260 20 -486Z'),'#e8a83c',{d:14,in(){for(let i=0;i<16;i++){let X=40+h(i)*110,Y=-460+i*25;ln(ell(X,Y,11,8,h(i)*3),6,'#5a2a14')}}}));
 for(let i=-3;i<4;i++)cel(ell(i*17,-448+(9-i*i)*3.4,10,10),'#fffdf5',{lw:4,d:4})})}
function vusi(x,y,s,t,o){rig('vusi',x,y,s,t,{sh:[118,-430],aw:46,hy:-586,...o,face:o.face,K:{sauce:1,...o.K}},()=>{let S=SKN.vusi;for(const q of[-1,1]){cel(P(`M${q*54-40} -34 L${q*54+40} -34 L${q*62+42} -270 L${q*20-30} -270Z`),'#2f7f3f',{d:12,in(){c.fillStyle='#fff';c.fillRect(q*54+(q>0?24:-34),-290,10,280)}});shoe(q,'#5a3a2a',54);cel(P(`M${q*54-46} -14 h92 v-18 h-92z`),'#fff',{lw:5,d:0})}
 cel(P('M-32 -516 L32 -516 L38 -464 L-38 -464Z'),S,{d:6});cel(P('M-40 -488 Q-128 -490 -134 -420 L-116 -380 L116 -380 L134 -420 Q128 -490 40 -488Z'),S,{d:10});
 cel(P('M-76 -486 L-50 -486 Q0 -400 50 -486 L76 -486 Q84 -430 112 -404 Q176 -290 122 -232 Q0 -200 -122 -232 Q-176 -290 -112 -404 Q-84 -430 -76 -486Z'),'#fffaf0',{d:18,in(){for(let i=-6;i<7;i++)ln(`M${i*24} -500 V-200`,3,'rgba(120,110,130,.3)')}});
 c.fillStyle='#b5471a';c.fill(ell(34,-352,30,22,.3));c.fill(ell(70,-326,12,16));c.fill(ell(8,-318,9,8));ln('M34 -334 v28',9,'#b5471a');ln('M-14 -258 q14 8 28 0',6,'rgba(60,20,20,.5)')})}
function thandi(x,y,s,t,o){rig('thandi',x,y,s,t,{sh:[90,-430],aw:32,sl:'#ff8fc6',trim:'#fff',st:.62,...o},()=>{let S=SKN.thandi;for(const q of[-1,1]){cel(P(`M${q*42-30} -34 L${q*42+30} -34 L${q*46+34} -290 L${q*16-24} -290Z`),'#3f6fc0',{d:10,in(){ln(`M${q*42-20} -150 h36 M${q*42-16} -138 h30`,5,'#cfe0ff')}});cel(P(`M${q*44-44} 4 q0 -44 44 -44 q48 0 48 44z`),'#fff',{lw:7,d:7});ln(`M${q*44-40} -4 h84`,7,'#ff5fb0')}
 cel(P('M-26 -512 L26 -512 L30 -464 L-30 -464Z'),S,{d:6});cel(P('M-34 -488 Q-104 -486 -110 -410 L-94 -276 Q0 -252 94 -276 L110 -410 Q104 -486 34 -488 Q0 -446 -34 -488Z'),'#ff8fc6',{d:14,in(){c.fillStyle='#fff';c.fillRect(-140,-296,280,14)}});txt('SLAY',0,-372,50,'#fff');ln('M-16 -462 v44 M16 -462 v44',6,'#fff');
 ln('M-62 -476 Q0 -420 62 -476',24);ln('M-62 -476 Q0 -420 62 -476',12,'#8f5fe0');for(const q of[-1,1])cel(ell(q*62,-468,22,30),'#8f5fe0',{lw:6,d:7})})}
function jun(x,y,s,t,o){rig('jun',x,y,s,t,{sh:[78,-300],aw:32,sl:'#ffd21f',trim:'#2f6fe0',hy:-462,hs:1.12,...o},()=>{let S=SKN.jun;for(const q of[-1,1]){limb([q*36,-150],[q*42,-26],0,30,S);cel(P(`M${q*44-40} 4 q0 -40 40 -40 q44 0 44 40z`),'#e02b2b',{lw:7,d:7})}
 cel(P('M-78 -190 L78 -190 L84 -96 L10 -96 L0 -124 L-10 -96 L-84 -96Z'),'#2f6fe0',{d:10});cel(P('M-30 -344 Q-92 -342 -98 -280 L-82 -164 Q0 -148 82 -164 L98 -280 Q92 -342 30 -344 Q0 -316 -30 -344Z'),'#ffd21f',{d:14});cel(P('M10 -300 L-34 -238 L-6 -238 L-14 -188 L32 -254 L4 -254Z'),'#2f6fe0',{lw:5,d:0})})}
// ---------- Gogo's kitchen ----------
function kitchen(){c.fillStyle='#ffe7ae';c.fillRect(-400,-500,1900,1500);for(let r=0;r<14;r++)for(let i=0;i<17;i++)G(-370+i*112+(r%2)*56,-460+r*92,1,0,()=>{c.fillStyle='rgba(240,150,70,.24)';for(let q=0;q<4;q++)c.fill(ell(cos(q*PI/2)*11,sin(q*PI/2)*11,9,9));c.fillStyle='rgba(255,255,255,.6)';c.fill(ell(0,0,5,5))});
 cel(P('M-400 900 H1500 V1400 H-400Z'),'#2fa8a0',{lw:0,d:0});c.fillStyle='rgba(255,255,255,.16)';c.fillRect(-400,1000,1900,10);cel(P('M-420 884 H1520 V914 H-420Z'),'#fff3d8',{lw:7,d:7});
 // window with the township
 cel(rr(268,410,330,370,14),'#fff3d8',{lw:9,d:12});let w=rr(292,434,282,322,6);wr(w,()=>{let g=c.createLinearGradient(0,430,0,760);g.addColorStop(0,'#49b4ee');g.addColorStop(1,'#ffe9b8');c.fillStyle=g;c.fillRect(280,420,320,350);cel(ell(500,500,34,34),'#fff2a0',{lw:0,d:0});cel(P('M330 700 q10 -120 -4 -160 h70 q-14 60 6 160z'),'#e8d9c0',{lw:5,d:8});cel(P('M410 700 q10 -100 -2 -140 h60 q-12 50 6 140z'),'#d9c6a8',{lw:5,d:8});c.fillStyle='#e0454a';c.fillRect(330,600,64,18);c.fillStyle='#2f6fe0';c.fillRect(412,620,58,16);
  for(let i=0;i<5;i++){cel(P(`M${282+i*66} 770 v-74 h60 v74z`),['#f0a35c','#e87f6a','#f6d06a','#8fc8a0','#d99ac0'][i],{lw:5,d:6});cel(P(`M${276+i*66} 700 l36 -30 l36 30z`),'#a8482f',{lw:5,d:4});c.fillStyle='#5a3a4a';c.fillRect(300+i*66,716,20,22)}});ln(w,8);ln('M433 434 V756 M292 590 H574',9,'#fff3d8');
 for(const q of[-1,1])G(433,0,[q,1],0,()=>cel(P('M60 394 Q190 400 186 420 Q190 620 160 640 Q96 560 60 394Z'),'#e0454a',{d:14,in(){for(let i=0;i<20;i++){c.fillStyle='#fff';c.fill(ell(70+h(i)*110,400+h(i+20)*230,7,7))}}}));cel(rr(226,378,414,24,12),'#c98f4e',{lw:7,d:6});
 // calendar and picture
 G(690,560,1,.03,()=>{cel(rr(-50,-80,100,160,6),'#fff',{lw:7,d:7});c.fillStyle='#e0454a';c.fillRect(-46,-76,92,42);txt('FOOD',0,-54,32,'#fff');txt('R0',0,14,58,'#24120f');c.fillStyle='#e0454a';txt('left',0,60,20,'#e0454a')});
 // fridge
 cel(rr(-110,430,310,950,30),'#dfe9f0',{lw:11,d:26});ln('M-108 730 H198',9);ln('M168 600 V700 M168 760 V900',22);ln('M168 600 V700 M168 760 V900',10,'#9fb0bd');for(const[x,y,k,r]of[[20,560,'#ffd21f',.1],[96,510,'#e0454a',-.1],[40,840,'#5fc06a',-.08]])G(x,y,1,r,()=>cel(rr(-32,-28,64,56,6),k,{lw:5,d:5}));G(80,960,1,.05,()=>{cel(rr(-70,-56,140,112,6),'#fff',{lw:5,d:5});txt("DON'T",0,-22,38,'#e0454a');txt('TOUCH!',0,20,38,'#e0454a')});
 // stove
 cel(rr(318,930,330,450,18),'#f7f4ea',{lw:10,d:20});cel(rr(350,1070,266,220,14),'#2b2b33',{lw:8,d:10,in(){c.fillStyle='rgba(255,170,60,.35)';c.fillRect(350,1200,270,100);ln('M360 1190 H610 M360 1230 H610',5,'#6d6b78')}});ln('M360 1050 H606',20);ln('M360 1050 H606',9,'#c9ced6');for(let i=0;i<5;i++)cel(ell(372+i*56,996,16,16),'#e0454a',{lw:6,d:4});cel(rr(306,908,354,30,10),'#3a3a46',{lw:8,d:4});
 cel(P('M348 906 L352 826 Q356 812 372 812 H452 Q468 812 472 826 L476 906Z'),'#5f86c9',{lw:8,d:12});cel(rr(336,800,152,20,10),'#7fa4e0',{lw:7,d:4});cel(ell(412,790,12,11),'#24120f',{lw:0,d:0});cel(P('M520 906 v-46 h96 v46z'),'#c9ced6',{lw:8,d:8});ln('M616 872 h50',20);ln('M616 872 h50',9,'#3a3a46');
 // floor
 for(let r=0;r<9;r++)for(let i=-2;i<22;i++){let y0=1380+r*r*9+r*30,y1=1380+(r+1)*(r+1)*9+(r+1)*30,f=(X,y)=>540+(X-540)*(1+(y-1380)/900);let a=-500+i*100;c.fillStyle=(i+r)%2?'#f3dcb4':'#d98b5a';c.fill(P(`M${f(a,y0)} ${y0} L${f(a+101,y0)} ${y0} L${f(a+101,y1)} ${y1+1} L${f(a,y1)} ${y1+1}Z`))}
 cel(P('M-420 1368 H1520 V1392 H-420Z'),'#fff3d8',{lw:7,d:4})}
let BG2=null;
function doorway(t,open){let q=rr(780,540,300,846,8);cel(rr(752,512,356,880,14),'#fff3d8',{lw:9,d:12});
 if(open>0)wr(q,()=>{let g=c.createLinearGradient(0,540,0,1380);g.addColorStop(0,'#ff9a5a');g.addColorStop(1,'#ffe9a0');c.fillStyle=g;c.fillRect(780,540,300,850);c.fillStyle='rgba(255,255,255,.45)';for(let i=0;i<12;i++){let a=i/12*2*PI+t*.4;c.beginPath();c.moveTo(930,900);c.lineTo(930+cos(a)*900,900+sin(a)*900);c.lineTo(930+cos(a+.26)*900,900+sin(a+.26)*900);c.fill()}});ln(q,8);
 let w=lerp(300,58,open),k=open*70;cel(P(`M1080 540 L${1080-w} ${540-k} V${1386+k} L1080 1386Z`),'#e87f3a',{lw:9,d:14});let X=a=>1080-w*a;for(const[a,b]of[[.08,.36],[.44,.72]]){ln(`M${X(.18)} ${600+(b-a)*0+a*760} H${X(.82)} V${600+b*760} H${X(.18)}Z`,8,'#b9551a')}cel(ell(X(.9),970,14,14),'#ffd24a',{lw:6,d:4})}
function world(t,open=0){if(!BG2)BG2=mk(1700,2700,1.3,()=>{c.translate(310,400);kitchen()});c.drawImage(BG2,-310,-400,1700,2700);doorway(t,open)}
const shadow=(x,y,w)=>{c.fillStyle='rgba(60,20,20,.28)';c.fill(ell(x,y,w,w*.17))};
const sweat=(x,y,t,n=2)=>{for(let i=0;i<n;i++){let k=(t*.9+i/n)%1;c.globalAlpha=1-k*.6;G(x+i*22,y+k*70,.8,0,()=>cel(P('M0 26 Q-20 20 -16 0 Q-10 -20 0 -34 Q10 -20 16 0 Q20 20 0 26Z'),'#7fd9ff',{lw:5,d:4}));c.globalAlpha=1}};
// ---------- bubble with a name tag; it shows exactly what is said ----------
function say(t,cx,y,tip){let p=null;for(const q of TL.ph)if(t>=q.a-.06&&t<q.b+.22)p=q;if(!p)return;let next=TL.ph[TL.ph.indexOf(p)+1];if(next&&t>=next.a-.06)return;
 let ws=p.show.split(' '),tot=p.show.length,n=Math.min(3,Math.max(1,Math.ceil(tot/15))),target=tot/n,ls=[[]],k=0,acc=0;
 for(const w of ws){if(k>0&&k+w.length*.6>target&&ls.length<n){ls.push([]);k=0}ls[ls.length-1].push(w);k+=w.length+1}
 let u=(t-p.a)/(p.b-p.a)*tot,mx=Math.max(...ls.map(l=>l.join(' ').length)),fs=Math.min(p.w=='all'?170:122,1640/mx),W1=WHO[p.w];
 let out=ls.map(l=>l.map(w=>{let on=u>=acc-1&&u<acc+w.length+.5&&t<p.b;acc+=w.length+1;return on?`*${w}*`:w}).join(' ')),z=pop((t-p.a+.06)*1.6),hh=ls.length*fs*.52+40;
 c.font=`${fs}px Bangers`;let half=Math.max(...out.map(l=>c.measureText(l.replace(/\*/g,'')).width))/2+58;if(p.w!='all')cx=cl(cx,half+30,1050-half);
 bubble(cx,y,out,tip(p.w),z,{fs,hi:p.w=='all'?'#e02b2b':W1[1],burst:p.w=='all'});
 if(p.w!='all'&&z>0)G(cx,y,z,0,()=>{c.font='54px "Lilita One"';let w=c.measureText(W1[0]).width/2+30,q=rr(-half+30,-hh-44,w*2,76,20);cel(q,W1[1],{lw:8,d:7});txt(W1[0],-half+30+w,-hh-4,54,W1[2])})}
