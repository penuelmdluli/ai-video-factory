// Places, hand props and poses.
const grad=(a,b,y=1920)=>{let g=c.createLinearGradient(0,0,0,y);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const PLACE={
 street(){street()},
 home(){c.fillStyle='#8fc7b5';c.fillRect(-300,-500,1700,2900);c.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<14;i++)c.fillRect(-280+i*130,-500,60,1900);
  cel(P('M90 520 h330 v330 h-330z'),'#fff3d8',{lw:12,d:0});c.fillStyle='#aee6ff';c.fillRect(116,546,278,278);cel(ell(330,610,34,34),'#ffd21f',{lw:0,d:0});ln('M255 546 V824 M116 685 H394',10,'#fff3d8');cel(P('M60 500 Q150 640 110 860 L60 860Z M450 500 Q360 640 400 860 L450 860Z'),'#e7567c',{lw:7,d:8});
  cel(P('M620 500 h360 v40 h-360z'),'#96603a',{lw:8,d:6});for(const[x,k]of[[660,'#e02b2b'],[740,'#1565c8'],[820,'#ffd21f'],[900,'#17a355']])cel(P(`M${x} 500 v-62 q26 -20 52 0 v62z`),k,{lw:7,d:7});cel(ell(800,700,70,70),'#fff',{lw:10,d:0});ln('M800 700 V650 M800 700 L834 716',9);
  c.fillStyle='#c98a56';c.fillRect(-300,1330,1700,1100);ln('M-300 1330 H1400',10);for(let i=0;i<9;i++)ln(`M${-200+i*190} 1330 L${-420+i*270} 2300`,4,'rgba(60,20,10,.35)');
  cel(P('M560 1060 h470 v300 h-470z'),'#fff3d8',{lw:10,d:18});ln('M795 1060 V1360',8);cel(P('M540 1020 h510 v46 h-510z'),'#8b8f9c',{lw:9,d:6});cel(P('M700 1020 q0 60 95 60 q95 0 95 -60z'),'#c9ced6',{lw:7,d:0});let p=P('M960 1020 V930 Q960 880 910 880 Q866 880 866 924');ln(p,34);ln(p,18,'#c9ced6')},
 hall(){c.fillStyle='#7a4a2a';c.fillRect(-300,-500,1700,2900);for(let i=0;i<13;i++){c.fillStyle=i%2?'#8a5632':'#6e4024';c.fillRect(-300+i*135,-500,135,1850);ln(`M${-300+i*135} -500 V1350`,5)}
  cel(P('M300 360 h480 v330 h-480z'),'#fff3d8',{lw:14,d:0});txt('COUNCIL',540,470,92,'#7a1f2b');txt('MEETING',540,570,92,'#7a1f2b');
  for(const x of[120,960]){ln(`M${x} 1150 V420`,20);ln(`M${x} 1150 V420`,9,'#ffd24a');G(x-84,440,1,0,()=>{let f=P('M0 0 h190 v130 h-190z');wr(f,()=>{c.fillStyle='#e03c31';c.fillRect(0,0,190,65);c.fillStyle='#001489';c.fillRect(0,65,190,65);const Y='M-20 -14 L78 65 L-20 144 M78 65 H200';c.lineCap='butt';for(const[w,k]of[[48,'#fff'],[28,'#007749']]){c.lineWidth=w;c.strokeStyle=k;c.stroke(P(Y))}c.fillStyle='#ffb81c';c.fill(P('M0 18 L58 65 L0 112Z'));c.fillStyle='#000';c.fill(P('M0 34 L38 65 L0 96Z'))});ln(f,8)})}
  cel(P('M-100 1050 H1180 V1340 H-100Z'),'#96603a',{lw:12,d:20});for(let i=0;i<5;i++)cel(P(`M${60+i*210} 1110 h140 v170 h-140z`),'#b0764a',{lw:7,d:8});
  c.fillStyle='#8f1f2f';c.fillRect(-300,1340,1700,1100);ln('M-300 1340 H1400',10)},
 spaza(){street();cel(P('M80 560 H1000 V1420 H80Z'),'#ffb400',{lw:12,d:22});cel(P('M40 480 H1040 L1080 600 H0Z'),'#e02b2b',{lw:12,d:10,in(){c.fillStyle='#fff';for(let i=0;i<6;i++)c.fillRect(40+i*180,470,90,140)}});cel(P('M260 330 h560 v140 h-560z'),'#17171c',{lw:10,d:0});txt("GOGO'S SPAZA",540,404,84,'#ffd21f');
  cel(P('M180 700 H900 V1130 H180Z'),'#3b2a22',{lw:12,d:0});for(let r=0;r<2;r++)for(let i=0;i<8;i++)cel(P(`M${206+i*84} ${880+r*190} v-90 h60 v90z`),['#e02b2b','#1565c8','#fff','#17a355','#ffd21f'][(i+r*3)%5],{lw:6,d:7});ln('M180 884 H900 M180 1074 H900',10,'#96603a');cel(P('M140 1130 H940 V1190 H140Z'),'#96603a',{lw:10,d:9})},
 rank(){street();cel(P('M-60 480 H1140 V590 H-60Z'),'#1565c8',{lw:12,d:12});txt('TAXI RANK',540,538,84,'#fff');for(const x of[60,1020]){ln(`M${x} 1330 V590`,38);ln(`M${x} 1330 V590`,22,'#c9ced6')}
  for(const[x,k]of[[-40,'#fff'],[640,'#f3e9d0']])G(x,1330,1,0,()=>{cel(P('M0 0 V-250 Q6 -320 80 -322 H350 Q400 -320 430 -230 L470 -190 V0Z'),k,{lw:9,d:18,in(){c.fillStyle='#ffd21f';c.fillRect(-20,-120,520,24);c.fillStyle='#17a355';c.fillRect(-20,-96,520,12)}});for(const q of[40,160,280])cel(P(`M${q} -170 v-100 h96 v100z`),'#8fd4f5',{lw:8,d:7});for(const q of[100,370]){cel(ell(q,0,54,54),'#24242c',{lw:8,d:6});cel(ell(q,0,22,22),'#c9ced6',{lw:5,d:4})}})}};
const CACHE={};function place(n){if(!CACHE[n])CACHE[n]=mk(1700,2700,1.2,()=>{c.translate(310,400);PLACE[n]()});c.drawImage(CACHE[n],-310,-400,1700,2700)}
// hand props, origin where the fist holds them
const PROP={
 bucket:t=>bucket(0,8,.85,sin(t*3)*.06),
 phone(){cel(P('M-36 -128 h72 q8 0 8 8 v132 q0 8 -8 8 h-72 q-8 0 -8 -8 v-132 q0 -8 8 -8z'),'#17171c',{lw:7,d:5});c.fillStyle='#7fd9ff';c.fillRect(-34,-112,68,104);c.fillStyle='#fff';c.fillRect(-24,-98,46,12);c.fillRect(-24,-76,32,12)},
 candle(t){cel(P('M-17 -110 h34 v124 h-34z'),'#fff6e0',{lw:7,d:6});let f=1+.12*sin(t*17);G(0,-116,[f,f*(1+.1*sin(t*11))],0,()=>{cel(P('M0 0 Q-28 -22 0 -76 Q28 -22 0 0Z'),'#ff9a2b',{lw:5,d:0});c.fillStyle='#ffe98a';c.fill(P('M0 -4 Q-13 -18 0 -46 Q13 -18 0 -4Z'))})},
 cash(){for(const a of[-.5,-.17,.17,.5])G(0,0,1,a,()=>cel(P('M-28 -130 h56 v116 h-56z'),'#8fce7a',{lw:6,d:6,in(){c.fillStyle='#3d7f3b';c.fill(ell(0,-72,14,14))}}))},
 list(){cel(P('M-58 -190 h116 v200 h-116z'),'#fffdf5',{lw:7,d:7});for(let i=0;i<6;i++)ln(`M-38 ${-162+i*26} h${i%2?50:74}`,6,'#8b8b99')},
 mic(){cel(P('M-13 -56 h26 l-6 80 h-14z'),'#2a2a33',{lw:7,d:4});cel(ell(0,-78,29,31),'#8b8f9c',{lw:7,d:6});ln('M-22 -86 H22 M-24 -72 H24',4)},
 shovel(){ln('M0 60 V-150',26);ln('M0 60 V-150',13,'#b98a4e');cel(P('M-40 -150 h80 v70 q-40 -22 -80 0z M-40 -150 q0 -76 40 -96 q40 20 40 96z'),'#c9ced6',{lw:7,d:8})},
 scissors(t){let a=.25+.2*sin(t*8);for(const s of[-1,1])G(0,-46,1,s*a,()=>{cel(P('M-9 0 L0 -130 L9 0Z'),'#c9ced6',{lw:6,d:4});let p=ell(s*14,30,20,26);ln(p,20);ln(p,9,'#e02b2b')})},
 megaphone(){cel(P('M-26 -52 L-26 -4 L10 4 L96 44 V-100 L10 -60Z'),'#fff',{lw:8,d:10});cel(P('M96 -100 h18 v144 h-18z'),'#e02b2b',{lw:7,d:0});ln('M-6 0 V40',18);ln('M-6 0 V40',7,'#2a2a33')},
 plate(){cel(ell(0,-24,84,26),'#fff',{lw:8,d:6});cel(P('M-46 -34 Q-40 -92 0 -92 Q40 -92 46 -34 Q0 -22 -46 -34Z'),'#fff6e0',{lw:6,d:8});cel(ell(24,-40,30,18),'#a8542f',{lw:5,d:5})},
 umbrella(){G(0,-90,1,-.12,()=>{ln('M0 40 V-210',16);ln('M0 40 V-210',7,'#8b8f9c');cel(P('M-150 -190 Q-120 -320 0 -326 Q120 -320 150 -190 Q110 -222 75 -190 Q38 -222 0 -190 Q-38 -222 -75 -190 Q-110 -222 -150 -190Z'),'#e02b2b',{lw:8,d:12,in(){c.fillStyle='#ffd21f';c.fill(P('M0 -330 L-75 -180 L0 -180Z M0 -330 L150 -180 L75 -180Z'))}})});ln('M0 40 L-10 -120',16);ln('M0 40 L-10 -120',7,'#8b8f9c')},
 key(){let p=ell(0,-70,28,28);ln(p,26);ln(p,13,'#ffc928');ln('M0 -42 V40 M0 14 H22 M0 34 H22',22);ln('M0 -42 V40 M0 14 H22 M0 34 H22',10,'#ffc928')},
 calculator(){cel(P('M-46 -150 h92 v160 h-92z'),'#2a2a33',{lw:7,d:6});c.fillStyle='#b8e0a8';c.fillRect(-34,-136,68,34);for(let i=0;i<9;i++){c.fillStyle=i==8?'#e02b2b':'#c9ced6';c.fillRect(-34+(i%3)*25,-90+(i/3|0)*28,18,20)}},
 wallet:t=>G(0,-50,.9,0,()=>wallet(0,0,t)),
 cone(){cel(P('M-60 10 h120 v22 h-120z'),'#e86a1c',{lw:7,d:4});cel(P('M-42 10 L-12 -130 H12 L42 10Z'),'#ff8b2b',{lw:7,d:9,in(){c.fillStyle='#fff';c.fillRect(-60,-84,120,24);c.fillRect(-60,-34,120,24)}})}};
const wallet=(x,y,t)=>G(x,y,1,-.1,()=>{cel(P('M-84 -8 L0 -62 L84 -8 L84 62 L-84 62Z'),'#7a4a2a',{d:10});cel(P('M-84 0 Q0 26 84 0 L84 76 Q0 98 -84 76Z'),'#96603a',{d:10});ln('M-70 62 Q0 82 70 62',4,'#e8c79a')});
function moth(x,y,t){G(x,y,1.2,sin(t*3)*.3,()=>{for(const s of[-1,1])G(0,0,[s*(.4+.6*Math.abs(sin(t*16))),1],0,()=>cel(P('M0 0 Q34 -44 50 -14 Q48 10 0 6 Q36 24 22 36 Q6 34 0 8Z'),'#d9c7a0',{lw:5,d:4}));cel(ell(0,4,7,17),'#7a5a3a',{lw:4,d:0});ln('M-2 -12 l-8 -14 M2 -12 l8 -14',4)})}
// a mood set by a line holds until the next line that changes it
function moodOf(w,s,t){let m=(s.moods||{})[w]||'calm',a=s.a;for(const p of linesAt(s.i))if(t>=p.a-.05){if((p.w==w||p.w=='all')&&p.mood){m=p.mood;a=p.a}if(p.react&&p.react[w]){m=p.react[w];a=p.a+.25}}return[m,t-a]}
// arms for a mood. sy is the shoulder height, d the side the character faces, sd that side's hand x
function arms(m,d,sy,t,prop,n){const Y=y=>sy+y,b=n?sin(t*10)*12:0,U=PI/2;
 let down=q=>({p:[q*132,Y(196)]}),up=(q,y=-150)=>({p:[q*168,Y(y+b*q)],k:'open',r:-U}),pt=q=>({p:[q*200,Y(-4+sin(t*12)*8)],k:'point',r:q>0?-.05:PI+.05}),hip=q=>({p:[q*110,Y(120)],b:q*62});
 let F=down(d),B=down(-d);
 if(m=='brag')F=up(d);if(m=='point'||m=='angry')F=pt(d);if(m=='angry')B=hip(-d);if(m=='shock'){F=up(d,-180);B=up(-d,-180)}if(m=='smug'){B=hip(-d);F=hip(d)}if(m=='think')F={p:[d*46,Y(6)],b:d*80};if(m=='laugh')B={p:[-d*30,Y(120)],b:-d*74};if(m=='calm'&&n)F={p:[d*170,Y(20+b)],k:'open',r:d>0?-.2:PI+.2};
 if(prop){let low=prop=='bucket',p=low?[-d*146,Y(200)]:[-d*146,Y(34+b*.6)];B={p,b:low?undefined:-d*34,k:'fist',r:low?undefined:-U,item:()=>G(p[0],p[1],1,0,()=>PROP[prop](t))}}
 return d>0?{L:B,R:F}:{L:F,R:B}}
function stand(w,x,y,s,t,md,look,A,hr=0){G(x,y,s,0,()=>{let S=SKN[w],n=says(w,t),o=talk(w,t);
 for(const q of[-1,1]){limb([q*46,-8],[q*56,170],0,54,{anc:'#2b2b33',eff:'#d81f26',mk:'#2f4518',da:'#22304f',ffp:'#c9a26a',act:'#2b2b33',pa:'#2f4a7a',ifp:'#4a4650'}[w]);cel(P(`M${q*56-42} 196 q0 -44 42 -44 q44 0 44 44z`),'#17171c',{lw:7,d:6})}
 chest(w);if(w=='da'&&!LOGO.da)0;
 G(0,-308-(n?o*8:0),1,hr+sin(t*3+x)*.03+(n?sin(t*13)*.03:0),()=>HD[w](...face(w,t,md,look)));
 for(const[q,a]of[[-1,A.L],[1,A.R]])if(a){let r=limb([q*92,-172],a.p,a.b??q*34,38,S,{t:.4,col:w=='anc'?'#1d8a3c':kit[w],trim:trim[w]});if(a.item)a.item();hand(...a.p,a.r??r,a.k||'fist',S,q,.95)}})}
const crewOf=(L=[],o={})=>({mk:+L.includes('mk'),pa:+L.includes('pa'),ifp:+L.includes('ifp'),mo:{m:'smug',l:[.5,0],up:1},po:{m:'calm',l:[-.7,.1]},im:'calm',il:[.1,0],...o});
const PIT=[800,1790,250,58];
