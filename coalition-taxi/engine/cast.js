// The cast, the taxi and the street of The Coalition Taxi. Drawn in code; nothing here belongs to one episode.
const TL=JSON.parse(document.getElementById('sp').textContent),D=TL.D;
const WHO={anc:['ANC','#1d8a3c','#ffd21f'],act:['ActionSA','#0f9f6e','#fff'],eff:['EFF','#d81f26','#fff'],da:['DA','#1565c8','#fff'],ffp:['FF+','#f07d1a','#fff'],mk:['MK','#3f5d1f','#ffd21f'],pa:['PA','#12803f','#fff'],ifp:['IFP','#c8102e','#fff'],gogo:['GOGO','#7a3fb0','#fff'],all:['EVERYONE','#24120f','#fff']};
const SKN={anc:'#7d4a2b',act:'#a5673a',eff:'#6b3e24',da:'#c98f5e',ffp:'#f0b48c',gogo:'#8a5531',mk:'#6a4022',pa:'#c08552',ifp:'#75462a'};
const shotOf=id=>TL.sh.find(s=>s.id==id),linesOf=id=>TL.ph.filter(p=>p.s==id);
const linesAt=i=>TL.ph.filter(p=>p.i==i);
function talk(w,t){for(const p of TL.ph)if((p.w==w||(p.w=='all'&&w!='gogo'))&&t>=p.a&&t<p.b){let x=(t-p.a)*30,i=Math.floor(x),e=p.env;return lerp(e[i]||0,e[i+1]||0,x-i)}return 0}
const says=(w,t)=>TL.ph.some(p=>(p.w==w||p.w=='all'&&w!='gogo')&&t>=p.a-.05&&t<p.b+.08);
const blink=(t,s)=>((t+s)%2.9)<.1?1:0;
function cam(x,y,z,f){c.save();c.translate(540,960);c.scale(z,z);c.translate(-x,-y);f();c.restore()}
const wr=(p,f)=>{c.save();c.clip(p);f();c.restore()};
const txt=(s,x,y,fs,col,max,font='Lilita One')=>{c.font=`${fs}px "${font}"`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;max?c.fillText(s,x,y,max):c.fillText(s,x,y)};
const drop=(x,y,s,col='#7fd9ff')=>G(x,y,s,0,()=>cel(P('M0 26 Q-20 20 -16 0 Q-10 -20 0 -34 Q10 -20 16 0 Q20 20 0 26Z'),col,{lw:4,d:5}));
// ---------- heads, origin at the face centre ----------
const nose=(S,w=26)=>cel(P(`M${-w} 34 Q${-w-4} 12 -10 12 Q0 4 10 12 Q${w+4} 12 ${w} 34 Q0 46 ${-w} 34Z`),S,{lw:5,d:7});
const HD={
 anc(e,m){let S=SKN.anc;cel(ell(-116,8,20,28),S);cel(ell(116,8,20,28),S);
  cel(P('M-110 -30 Q-110 -110 0 -112 Q110 -110 110 -30 Q136 70 78 116 Q0 150 -78 116 Q-136 70 -110 -30Z'),S);
  ln('M-70 108 Q0 146 70 108',6,'rgba(40,10,10,.5)');G((e.turn||0)*16,0,1,0,()=>{eyes({...e,bw:17,bc:'#8b8784'},S,-14,44);G(0,70,1,0,()=>mouth(m,S));nose(S,30)});
  cel(P('M-104 -78 Q-96 -168 -60 -166 Q0 -142 60 -166 Q96 -168 104 -78Z'),'#1c1c20',{in(){c.fillStyle='#ffd21f';c.fillRect(-140,-108,280,16);c.fillStyle='#1d8a3c';c.fillRect(-140,-92,280,14)}});
  cel(P('M-150 -72 Q0 -106 150 -72 Q156 -54 140 -52 Q0 -80 -140 -52 Q-156 -54 -150 -72Z'),'#1c1c20',{d:8})},
 act(e,m){let S=SKN.act;for(const s of[-1,1])for(let i=0;i<3;i++){let p=P(`M${s*(70+i*16)} -70 Q${s*(122+i*12)} 20 ${s*(98+i*14)} ${120-i*18}`);ln(p,34);ln(p,20,'#2a1714');for(let j=0;j<6;j++)ln(`M${s*(96+i*14)-9} ${-30+j*24} l18 6`,4,'#5a342a')}
  cel(P('M-98 -40 Q-94 -104 0 -106 Q94 -104 98 -40 Q104 44 56 94 Q0 130 -56 94 Q-104 44 -98 -40Z'),S);
  G((e.turn||0)*16,0,1,0,()=>{eyes({...e,bw:10},S,-10,42);if(!e.happy)for(const s of[-1,1])ln(`M${s*66} -34 l${s*17} -13`,6);G(0,62,1,0,()=>mouth(m,S));nose(S,18)});
  cel(P('M-104 -34 Q-112 -138 0 -142 Q112 -138 104 -34 Q70 -88 0 -90 Q-70 -88 -104 -34Z'),'#2a1714',{in(){for(let i=-3;i<4;i++)ln(`M${i*26} -146 Q${i*30} -110 ${i*32} -80`,4,'#5a342a')}});
  cel(ell(0,-160,50,38),'#2a1714',{d:8});for(const s of[-1,1])cel(ell(s*100,52,13,13),'#ffd24a',{lw:5,d:4})},
 eff(e,m){let S=SKN.eff;for(const s of[-1,1])for(let i=0;i<4;i++){let p=P(`M${s*(60+i*15)} -60 Q${s*(108+i*9)} -10 ${s*(100+i*9)} ${46-i*8}`);ln(p,28);ln(p,15,'#241310')}
  cel(P('M-92 -40 Q-90 -104 0 -106 Q90 -104 92 -40 Q98 54 48 108 Q0 134 -48 108 Q-98 54 -92 -40Z'),S);
  G((e.turn||0)*16,0,1,0,()=>{cel(P('M-26 108 Q0 98 26 108 Q18 146 0 150 Q-18 146 -26 108Z'),'#241310',{lw:5,d:4});eyes({...e,bw:14},S,-12,40);G(0,64,1,0,()=>mouth(m,S));nose(S,22)});
  cel(P('M-104 -64 Q-140 -150 -40 -166 Q96 -186 142 -116 Q150 -80 100 -66 Q0 -92 -104 -64Z'),'#d81f26',{d:16});cel(P('M-104 -72 Q0 -100 102 -74 L100 -52 Q0 -78 -102 -50Z'),'#8f1218',{d:0,lw:6});ln('M10 -172 q4 -14 14 -16',9)},
 da(e,m){let S=SKN.da;cel(ell(-98,8,17,27),S);cel(ell(98,8,17,27),S);
  cel(P('M-92 -40 Q-90 -110 0 -112 Q90 -110 92 -40 Q98 60 46 114 Q0 136 -46 114 Q-98 60 -92 -40Z'),S);
  G((e.turn||0)*16,0,1,0,()=>{eyes({...e,bw:11},S,-10,42);for(const s of[-1,1])ln(ell(s*42,-10,44,44),8,'#17233f');ln('M-6 -14 Q0 -20 6 -14',8,'#17233f');G(0,70,1,0,()=>mouth(m,S));nose(S,20)});
  cel(P('M-100 -40 Q-124 -150 -20 -162 Q90 -176 106 -92 Q108 -60 98 -40 Q86 -84 40 -88 Q-30 -84 -60 -104 Q-88 -84 -100 -40Z'),'#2b1a14',{d:14})},
 ffp(e,m){let S=SKN.ffp;cel(ell(-108,8,20,30),S);cel(ell(108,8,20,30),S);
  cel(P('M-104 -40 Q-104 -108 0 -110 Q104 -108 104 -40 Q110 60 64 104 Q0 134 -64 104 Q-110 60 -104 -40Z'),S,{in(){c.fillStyle='rgba(230,70,60,.28)';c.fill(ell(-70,34,24,16));c.fill(ell(70,34,24,16))}});
  G((e.turn||0)*16,0,1,0,()=>{cel(P('M-110 14 Q-84 54 -60 44 Q-30 22 0 38 Q30 22 60 44 Q84 54 110 14 Q124 100 70 150 Q30 186 0 176 Q-30 186 -70 150 Q-124 100 -110 14Z'),'#d8792c',{d:14,in(){ln('M-74 90 q10 24 28 36 M74 90 q-10 24 -28 36 M-16 150 q8 10 18 0',6,'#a8541a')}});
   eyes({...e,bw:18,bc:'#b9601f'},S,-14,42);G(0,76,1,0,()=>mouth(m,S));nose(S,24)});
  cel(P('M-104 -70 Q-104 -170 0 -174 Q104 -170 104 -70Z'),'#f07d1a',{in(){c.fillStyle='#fff';c.fillRect(-140,-98,280,12)}});cel(P('M-168 -62 Q0 -108 168 -62 Q170 -42 150 -44 Q0 -80 -150 -44 Q-170 -42 -168 -62Z'),'#ff9638',{d:8})},
 mk(e,m){let S=SKN.mk;cel(ell(-98,8,17,27),S);cel(ell(98,8,17,27),S);
  cel(P('M-94 -40 Q-92 -104 0 -106 Q92 -104 94 -40 Q104 50 60 108 Q0 134 -60 108 Q-104 50 -94 -40Z'),S);
  G((e.turn||0)*16,0,1,0,()=>{eyes({...e,bw:15},S,-10,42);G(0,76,1,0,()=>mouth(m,S));cel(P('M-46 52 Q-20 36 0 46 Q20 36 46 52 Q20 62 0 56 Q-20 62 -46 52Z'),'#17171c',{lw:3,d:0});nose(S,22)});
  let H1=P('M-104 -58 Q-118 -150 0 -158 Q118 -150 104 -58 Q0 -88 -104 -58Z');cel(H1,'#4d6b2a',{d:14,in(){for(let i=0;i<9;i++){c.fillStyle=['#2f4518','#1f2a14','#8a9a4a'][i%3];c.fill(ell(-90+h(i+2)*180,-140+h(i+12)*70,22,13,h(i)*3))}}});
  cel(P('M-96 -72 Q0 -106 96 -72 Q118 -44 96 -38 Q0 -76 -96 -38 Q-118 -44 -96 -72Z'),'#2f4518',{d:7})},
 pa(e,m){let S=SKN.pa,p=new Path2D();for(let i=0;i<17;i++){let a=PI*.82+i/16*PI*1.36;p.addPath(ell(cos(a)*108,-20+sin(a)*108,38,38))}c.lineWidth=18;c.strokeStyle=OUT;c.stroke(p);c.fillStyle='#4a2413';c.fill(p);c.fill(ell(0,-50,104,90));for(let i=0;i<16;i++){let a=PI*.86+i/15*PI*1.28;ln(`M${cos(a)*116-10} ${-20+sin(a)*116} q10 -18 22 -4 q8 12 -6 16`,5,'#7a4a2a')}
  cel(P('M-92 -40 Q-90 -100 0 -102 Q90 -100 92 -40 Q100 46 52 96 Q0 128 -52 96 Q-100 46 -92 -40Z'),S);
  for(const s of[-1,1]){c.lineWidth=15;c.strokeStyle=OUT;c.beginPath();c.arc(s*98,66,22,0,7);c.stroke();c.lineWidth=7;c.strokeStyle='#ffd24a';c.stroke()}
  G((e.turn||0)*16,0,1,0,()=>{eyes({...e,bw:11},S,-10,42);if(!e.happy)for(const s of[-1,1])ln(`M${s*66} -34 l${s*17} -13`,6);G(0,64,1,0,()=>mouth(m,S));nose(S,18)});
  cel(P('M-96 -66 Q0 -116 96 -66 L94 -42 Q0 -92 -94 -42Z'),'#17a355',{d:6})},
 ifp(e,m){let S=SKN.ifp;cel(ell(-100,8,18,30),S);cel(ell(100,8,18,30),S);
  cel(P('M-96 -40 Q-98 -112 0 -114 Q98 -112 96 -40 Q104 60 50 116 Q0 138 -50 116 Q-104 60 -96 -40Z'),S);
  G((e.turn||0)*16,0,1,0,()=>{cel(P('M-40 104 Q0 88 40 104 Q32 168 0 174 Q-32 168 -40 104Z'),'#eceae6',{lw:6,d:7});ln('M-80 -76 Q-40 -86 -12 -76 M80 -76 Q40 -86 12 -76',5,'rgba(40,10,10,.5)');eyes({...e,bw:17,bc:'#eceae6'},S,-10,42);G(0,72,1,0,()=>mouth(m,S));cel(P('M-50 50 Q-20 34 0 44 Q20 34 50 50 Q20 62 0 56 Q-20 62 -50 50Z'),'#eceae6',{lw:4,d:0});nose(S,22)});
  for(const s of[-1,1])for(let i=0;i<3;i++)cel(ell(s*(92-i*6),-58-i*24,18,18),'#eceae6',{lw:5,d:4})},
 gogo(e,m){let S=SKN.gogo;cel(ell(-104,12,18,28),S);cel(ell(104,12,18,28),S);for(const s of[-1,1])cel(ell(s*104,50,10,14),'#ffd24a',{lw:5,d:4});
  cel(P('M-98 -40 Q-94 -104 0 -106 Q94 -104 98 -40 Q112 50 62 100 Q0 134 -62 100 Q-112 50 -98 -40Z'),S);
  G((e.turn||0)*16,0,1,0,()=>{ln('M-88 44 q14 12 12 28 M88 44 q-14 12 -12 28',5,'rgba(40,10,10,.5)');eyes({...e,bw:12,bc:'#d9d5d2'},S,-10,48);
   for(const s of[-1,1])ln(ell(s*49,-8,46,48),6,'#ffd24a');G(0,70,1,0,()=>mouth(m,S));nose(S,24)});
  for(let i=-3;i<4;i++)cel(ell(i*27,-86+Math.abs(i)*7,18,15),'#d9d5d2',{lw:5,d:4});
  cel(P('M-108 -58 Q-128 -176 0 -186 Q128 -176 108 -58 Q60 -104 0 -104 Q-60 -104 -108 -58Z'),'#7a3fb0',{d:16,in(){for(let i=0;i<9;i++){c.fillStyle=i%2?'#ffd24a':'#ff7fae';c.fill(ell(-90+i*23,-132+((i*37)%50)-14,8,8))}}});
  cel(P('M50 -168 Q90 -238 124 -196 Q150 -160 88 -146Z'),'#9355cf',{d:8});cel(P('M50 -164 Q34 -236 78 -230 Q104 -214 70 -156Z'),'#9355cf',{d:8})}};
// ---------- moods ----------
function face(w,t,mood,look=[0,.1]){let o=talk(w,t),b=blink(t,w.length*1.3+w.charCodeAt(1)*.7),e={look,turn:look[0]*.5,lid:b,brow:0,raise:.3},m={o,s:.5};
 if(mood=='angry'){e.brow=-.9;e.raise=0;m.s=-.5;m.w=48}if(mood=='smug'){e.lid=b||.4;e.raise=.5;e.one=1;m.s=1}
 if(mood=='shock'){e.wide=1;e.raise=.9;m={o:Math.max(.5,o),s:-.2,w:38}}if(mood=='sad'){e.brow=.8;e.raise=.3;m.s=-.8}
 if(mood=='calm'){m.s=.1;m.w=40}if(mood=='laugh'){e.happy=1;e.tear=1;m={o:Math.max(o,.5+.25*Math.abs(sin(t*14))),s:1,w:52}}if(mood=='brag'){e.raise=.7;e.one=1;m.s=1}if(mood=='point'){e.raise=.5;e.brow=-.3;m.s=.6}if(mood=='think'){e.look=[look[0]*.4,-.8];e.raise=.5;e.one=1;m.s=-.1;m.w=34}return[e,m]}
const kit={mk:'#4d6b2a',pa:'#17a355',ifp:'#fff',anc:'#ffd21f',act:'#0f9f6e',eff:'#d81f26',da:'#1565c8',ffp:'#f07d1a'},trim={mk:'#17171c',pa:'#fff',ifp:'#c8102e',anc:'#1d8a3c',act:'#fff',eff:'#8f1218',da:'#fff',ffp:'#fff'};
// real party emblems (IEC ballot images). Swap or delete a file in logos/ to change or drop one.
const LOGO={};async function loadLogos(o){for(const k in o){const i=new Image();i.src='data:image/png;base64,'+o[k];await i.decode();LOGO[k]=i}}
function badge(w,x,y,D){const i=LOGO[w];if(!i)return;const round=['act','ifp','mk','pa'].includes(w),W1=D,H1=D*i.height/i.width;G(x,y,1,0,()=>{let p=new Path2D();round?p.arc(0,0,D/2+3,0,7):p.roundRect(-W1/2,-H1/2,W1,H1,8);c.lineWidth=9;c.strokeStyle=OUT;c.stroke(p);c.fillStyle='#fff';c.fill(p);c.save();c.clip(p);c.imageSmoothingQuality='high';c.drawImage(i,-W1/2,-H1/2,W1,H1);c.restore()})}
function chest(w){let k=kit[w];cel(P('M-26 -226 L26 -226 L30 -180 L-30 -180Z'),SKN[w],{d:8});
 cel(P('M-34 -204 Q-110 -204 -114 -160 Q-104 -60 -96 14 L96 14 Q104 -60 114 -160 Q110 -204 34 -204 Q0 -172 -34 -204Z'),k,{in(){
  if(w=='anc'){c.fillStyle='#1d8a3c';c.fill(P('M-130 -220 L-44 -220 L-20 20 L-130 20Z'));c.fill(P('M130 -220 L44 -220 L20 20 L130 20Z'))}
  if(w=='act'){c.fillStyle='#fff';c.fill(P('M-34 -210 L34 -210 L0 -90Z'))}if(w=='mk'){for(let i=0;i<13;i++){c.fillStyle=['#2f4518','#1f2a14','#8a9a4a'][i%3];c.fill(ell(-110+h(i+5)*220,-200+h(i+25)*210,26,15,h(i)*3))}}if(w=='ifp'){for(const[q,k]of[[-150,'#c8102e'],[-126,'#17171c'],[-102,'#ffc72c'],[-78,'#12803f']]){c.fillStyle=k;c.fillRect(-140,q,280,22)}}if(w=='pa'){ln('M-120 -120 L120 -60',20,'#fff')}if(w=='eff'){ln('M0 -190 V20',7,'#8f1218')}}});ln('M-36 -205 Q0 -168 36 -205',11,trim[w]);if(w=='da')badge(w,46,-132,62);else badge(w,0,-96,{anc:112,eff:112,ffp:96}[w]||100)}
function inCab(w,x,t,md,look,L,R){G(x,1245,.85,0,()=>chest(w));let n=says(w,t),o=talk(w,t);
 for(const[s,q]of[[-1,L],[1,R]])if(q){let r=limb([x+s*80,1100],[q[0],q[1]],s*22,34,SKN[w],{t:.5,col:w=='anc'?'#1d8a3c':kit[w],trim:trim[w]});hand(q[0],q[1],q[3]??r,q[2]||'fist',SKN[w],s,.72)}
 G(x,1012-(n?6+o*9:0),.84,sin(t*4+x)*.03+(n?sin(t*13)*.03:0),()=>HD[w](...face(w,t,md,look)))}
// ---------- the taxi ----------
const screenP=P('M150 880 Q540 846 930 880 L980 1262 Q540 1298 100 1262Z');
function brickStack(x){for(let r=0;r<4;r++)for(let i=0;i<2;i++)cel(P(`M${x-74+i*74+(r%2?8:-4)} ${1672-r*36} h70 v34 h-70z`),['#c4593b','#b34a30','#d06a48'][(r+i)%3],{lw:6,d:6})}
function chicken(x,y,t){G(x,y,.8,0,()=>{ln('M-10 0 V26 M12 0 V26',7,'#f0a020');cel(P('M-60 -50 Q-50 0 0 4 Q50 0 48 -50 Q44 -96 62 -104 Q40 -134 16 -104 Q6 -60 -20 -58 Q-50 -90 -60 -50Z'),'#fff',{d:9});G(36,-108,1,sin(t*8)*.12,()=>{cel(P('M-14 -16 q0 -22 12 -12 q8 -18 14 0 q14 -6 8 14z'),'#e02b2b',{lw:5,d:0});cel(P('M22 -2 L48 8 L22 16Z'),'#ffb400',{lw:5,d:0});c.fillStyle=OUT;c.fill(ell(8,0,6,7))})})}
let CREW=null,HIDE='',BOARD='JOBURG',HEN=false;const FACE={};
function wheelAt(t){let a=sin(t*5.2)*.5+sin(t*8.3)*.18;return a}
function rim(a,R=104){return[540+cos(a)*R,1200+sin(a)*R*.86]}
function cab(t,mode){let a=mode!='shock'&&mode!='stare'&&mode!='blame'?wheelAt(t):0,md={anc:'angry',act:'angry',eff:'angry'},lk={anc:[.8,.1],act:[0,.1],eff:[-.8,.1]},x=[285,540,795];
 if(mode=='fight'){for(const p of linesOf('cab'))if(t>=p.a-.05){if(p.w=='act'){md.act='smug';lk.act=[-.8,0];md.anc=p.show.startsWith('Exactly')?'shock':'angry'}if(p.w=='anc'){md.act=p.show.startsWith('You')?'shock':'angry';lk.act=[-.7,.1];md.anc='angry'}if(p.w=='eff'){md.eff=p.show.startsWith('So')?'smug':'angry';lk.act=[.8,0];md.act='calm'}}}
 if(FACE[mode])FACE[mode](t,md,lk);
 if(mode=='stare'){for(const w in md){md[w]='calm';lk[w]=[w=='anc'?-.1:-.6,.8]}}
 if(mode=='shock')for(const w in md){md[w]='shock';lk[w]=[0,.9]}
 if(mode=='blame'){lk={anc:[.8,0],act:[.8,0],eff:[-.8,0]}}
 wr(screenP,()=>{c.fillStyle='#3a4666';c.fillRect(0,800,1080,520);c.fillStyle='#55648c';for(const q of[285,795]){let p=new Path2D();p.roundRect(q-120,900,240,420,50);c.fill(p)}
  G(540,868,1,sin(t*4)*.2,()=>{ln('M0 0 V34',5);cel(ell(0,48,15,15),'#fff',{lw:4,d:4})});
  let h1=mode=='blame'?{anc:[null,[430,1070,'point',0]],act:[null,[668,1070,'point',0]],eff:[[652,1130,'point',PI],null]}:{anc:[[...rim(PI+.25+a)],[...rim(PI-.5+a)]],act:[[...rim(-PI/2-.5+a)],[...rim(-PI/2+.5+a)]],eff:[[...rim(.5+a)],[...rim(-.25+a)]]};
  const drawW=()=>{let p=ell(540,1200,104,90);ln(p,40);ln(p,22,'#23232b');for(const q of[0,2.1,4.2]){let e=rim(q+a+PI/2,96);let s=new Path2D();s.moveTo(540,1200);s.lineTo(...e);ln(s,30);ln(s,14,'#3a3a46')}cel(ell(540,1200,32,29),'#ffd24a',{lw:7,d:6})};
  let j=mode=='fight'||mode=='auto'?sin(t*5.2)*10:0;
  HEN?G(535+j,1165,2.4,0,()=>chicken(0,0,t)):inCab('act',540+j,t,md.act,lk.act,null,null);drawW();
  if(HIDE!='anc')inCab('anc',285+j,t,md.anc,lk.anc,...h1.anc);if(HIDE!='eff')inCab('eff',795+j,t,md.eff,lk.eff,...h1.eff);
  for(const[s,q]of[[-1,h1.act[0]],[1,h1.act[1]]])if(q&&!HEN){let r=limb([540+j+s*84,1118],[q[0],q[1]],s*12,32,SKN.act,{t:.5,col:kit.act,trim:'#fff'});hand(q[0],q[1],q[3]??r,q[2]||'fist',SKN.act,s,.68)}
  c.fillStyle='rgba(255,255,255,.13)';c.fill(P('M230 840 L360 840 L230 1310 L90 1310Z'));c.fill(P('M400 840 L440 840 L310 1310 L270 1310Z'))})}
function taxi(t,mode){let j=(mode=='fight'||mode=='auto')?sin(t*23)*2.5:0;c.save();c.translate(0,j);
 c.fillStyle='rgba(30,10,20,.4)';c.fill(ell(540,1708,520,46));
 ln('M150 1590 H930',34);ln('M150 1590 H930',18,'#6d6b78');brickStack(200);brickStack(880);
 for(const s of[-1,1])G(540+s*486,1040,[s,1],0,()=>{ln('M-10 30 L46 6',26);ln('M-10 30 L46 6',12,'#3a3a46');cel(P('M32 -60 h48 q14 0 14 14 v96 q0 14 -14 14 h-48z'),'#3a3a46',{d:7})});
 if(CREW&&CREW.ifp>0)G(540,lerp(1130,800,CREW.ifp),.74,sin(t*3)*.03,()=>{chest('ifp');G(0,-308-(says('ifp',t)?talk('ifp',t)*8:0),1,0,()=>HD.ifp(...face('ifp',t,CREW.im||'calm',CREW.il||[.1,0])))});
 if(CREW)for(const[w,x,d,k,o]of[['mk',150,-1,CREW.mk,CREW.mo],['pa',930,1,CREW.pa,CREW.po]])if(k>0&&HIDE!=w)G(x-d*lerp(150,0,k),1240,.92,d*(.62+sin(t*4+x)*.03),()=>{chest(w);let y=o.up?-330:-250;let r=limb([d*92,-172],[d*200,y+sin(t*9)*14],d*30,36,SKN[w],{t:.4,col:kit[w],trim:trim[w]});hand(d*200,y+sin(t*9)*14,o.up?-PI/2:(d>0?PI-.2:.2),o.up?'open':'point',SKN[w],d,.9);G(0,-306-(says(w,t)?talk(w,t)*8:0),1,-d*.45,()=>HD[w](...face(w,t,o.m,o.l)))});
 cel(P('M150 780 Q540 740 930 780 Q960 800 968 860 L1026 1290 Q1040 1400 1030 1560 L50 1560 Q40 1400 54 1290 L112 860 Q120 800 150 780Z'),'#f7f4ea',{lw:11,d:24,in(){c.fillStyle='#ffd21f';c.fillRect(0,1330,1080,26);c.fillStyle='#1d8a3c';c.fillRect(0,1356,1080,14);c.fillStyle='#a5673a';for(const q of[[90,1510,50,20],[985,1320,34,26],[700,1545,60,16]])c.fill(ell(...q))}});
 ln(screenP,30);cab(t,mode);ln(screenP,11);
 {let a=(mode=='fight'||mode=='auto')?.5+.5*sin(t*3):.2;for(const x of[300,700]){let q=-PI/2-.9+a*1.1;ln(`M${x} 1282 L${x+cos(q)*190} ${1282+sin(q)*190}`,9)}}
 cel(P('M352 786 h376 v70 h-376z'),'#17171c',{d:5,lw:8});txt(BOARD,540,823,58,'#ffd21f',350);
 cel(P('M300 1392 h480 v84 h-480z'),'#2b2b33',{d:8});for(let i=0;i<4;i++)ln(`M318 ${1408+i*18} H762`,6,'#6d6b78');
 cel(ell(180,1432,62,54),'#fff6c8',{d:12});ln('M150 1400 L190 1432 L168 1448 L206 1474',5);cel(ell(900,1432,62,54),'#4a4650',{d:8});ln('M872 1404 L930 1462 M930 1404 L872 1462',16);ln('M872 1404 L930 1462 M930 1404 L872 1462',8,'#c9ced6');
 cel(P('M40 1500 H1040 Q1052 1560 1030 1580 H50 Q28 1560 40 1500Z'),'#8b8f9c',{d:12});cel(P('M400 1506 h280 v62 h-280z'),'#fff',{lw:7,d:0});txt('MY TURN GP',540,1539,44,'#1d4fa0',256);
 c.restore();
 for(let i=0;i<6;i++){let k=(t*.55+i/6)%1;c.globalAlpha=.55*(1-k);c.fillStyle='#fff';c.fill(ell(1010+i*9+sin(t*2+i)*16,1300-k*330,24+k*56,24+k*56));c.globalAlpha=1}}
function toyTaxi(x,y,r){G(x,y,.36,r,()=>{cel(P('M-190 0 V-120 Q-186 -170 -140 -170 H110 Q150 -168 172 -104 L196 -80 V0Z'),'#f07d1a',{lw:18,d:18});for(const q of[-160,-70,20])cel(P(`M${q} -86 h72 v-56 h-72z`),'#bfeaff',{lw:12,d:0});for(const q of[-112,118])cel(ell(q,0,40,40),'#24242c',{lw:12,d:0})})}
function rider(w,x,t,md,look,mode){G(x,790,.92,0,()=>{let S=SKN[w],n=says(w,t),o=talk(w,t),d=x<540?1:-1;
 for(const s of[-1,1]){let f=[s*62,92+sin(t*4+s+x)*9];limb([s*46,-8],f,s*-14,46,w=='da'?'#22304f':'#c9a26a');cel(P(`M${f[0]-34} ${f[1]+22} q0 -40 34 -40 q34 0 36 40z`),w=='da'?'#17171c':'#7a4a2a',{lw:7,d:6})}
 chest(w);
 if(w=='da'){ln('M-44 -200 Q-30 -120 -26 -90',13);ln('M-44 -200 Q-30 -120 -26 -90',7,'#e02b2b');cel(ell(-28,-62,34,34),'#ffc928',{lw:7,d:8});txt('1',-28,-59,48,'#7a4a00')}
 
 G(0,-308-(n?o*8:0),1,sin(t*3+x)*.03+(n?sin(t*13)*.03:0),()=>HD[w](...face(w,t,md,look)));
 const arm=(s,p,k,r)=>{let q=limb([s*92,-172],p,s*34,36,S,{t:.36,col:kit[w],trim:'#fff'});hand(...p,r??q,k,S,s,.9)};
 if(mode=='blame'){arm(d,[d*190,-190],'point',d>0?0:PI);arm(-d,[-d*128,-20],'fist')}
 else if(w=='da'){let b=sin(t*9)*12;arm(-1,[-170,-270+(n?b:0)],'open',-PI/2);arm(1,[170,-270+(n?-b:0)],'open',-PI/2)}
 else{let b=n?sin(t*10)*16:0;toyTaxi(-150,-262+b,-.1);arm(-1,[-150,-222+b],'open',-PI/2);arm(1,[110,-40],'fist')}})}
function street(){let g=c.createLinearGradient(0,-300,0,1100);g.addColorStop(0,'#2f9fe0');g.addColorStop(.6,'#aee6ff');g.addColorStop(1,'#ffe9b8');c.fillStyle=g;c.fillRect(-300,-500,1700,2900);
 const cloud=(x,y,k)=>G(x,y,k,0,()=>{let p=new Path2D();[[0,0,60],[60,-24,70],[130,-6,56],[180,10,40],[-50,14,40]].forEach(a=>p.addPath(ell(a[0],a[1],a[2],a[2]*.7)));c.fillStyle='rgba(255,255,255,.9)';c.fill(p)});cloud(120,40,1.2);cloud(800,150,1);cloud(430,260,.7);
 for(let i=0;i<17;i++){let x=-160+i*88,H1=260+h(i)*330;cel(P(`M${x} 1100 v${-H1} h84 v${H1}z`),['#8fa6c9','#a5b8d6','#7d93ba'][i%3],{lw:6,d:12,in(){for(let r=0;r<14;r++)for(let q=0;q<3;q++){c.fillStyle=h(i*50+r*3+q)>.6?'#ffe9a0':'#5f769f';c.fillRect(x+12+q*24,1120-H1+r*38,14,20)}}})}
 cel(P('M150 1100 V330 h110 V1100Z'),'#8794ad',{lw:7,d:16,in(){for(let r=0;r<18;r++)for(let q=0;q<4;q++){c.fillStyle=h(r*9+q)>.6?'#ffe9a0':'#5a6a8a';c.fillRect(162+q*24,390+r*38,13,20)}}});cel(P('M144 296 h122 v56 h-122z'),'#e02b2b',{lw:7,d:6});
 cel(P('M900 1100 V470 h26 V1100Z'),'#c9ced6',{lw:6,d:6});cel(P('M866 430 h94 l-14 54 h-66z'),'#dfe6f5',{lw:6,d:6});ln('M913 430 V250',12);
 c.fillStyle='#d8a76a';c.fillRect(-300,1090,1700,240);ln('M-300 1090 H1400',8);
 c.fillStyle='#5d5a66';c.fillRect(-300,1300,1700,1200);ln('M-300 1300 H1400',10);ln('M-300 1318 H1400',10,'#c9c4bb');for(let i=0;i<8;i++)cel(P(`M${-240+i*240} 1890 h130 l-16 26 h-130z`),'#ffe9a0',{lw:0,d:0});
 for(const q of[[90,1800,150,34],[830,1960,210,46],[420,2120,170,36]]){cel(ell(...q),'#3a363f',{lw:8,d:0});c.fillStyle='#5fa8c9';c.fill(ell(q[0],q[1]+8,q[2]*.76,q[3]*.6))}}
BG=null;function world(){if(!BG)BG=mk(1700,2700,1.2,()=>{c.translate(310,400);street()});c.drawImage(BG,-310,-400,1700,2700)}
function jet(x,y,H1,t){cel(P(`M${x-34} ${y+10} v-46 h68 v46z`),'#8b8f9c',{lw:8,d:6});for(let i=0;i<54;i++){let k=(t*1.05+h(i))%1,vx=(h(i+60)-.5)*420,X=x+vx*k,Y=y-40-H1*4*k*(1-k)*(.75+h(i+9)*.25);drop(X,Y,.7+h(i+3)*.9,i%3?'#7fd9ff':'#e8faff')}
 let p=P(`M${x-20} ${y-30} Q${x-26} ${y-H1*.6} ${x-50} ${y-H1*.86} Q${x} ${y-H1*1.02} ${x+50} ${y-H1*.86} Q${x+26} ${y-H1*.6} ${x+20} ${y-30}Z`);cel(p,'#a8e6ff',{lw:7,d:12});
 c.fillStyle='rgba(120,215,255,.8)';c.fill(ell(x,y+22,230,34));ripple(x,y+22,190,t)}
function bucket(x,y,s,r){G(x,y,s,r,()=>{ln('M-62 -6 Q0 -120 62 -6',14);ln('M-62 -6 Q0 -120 62 -6',6,'#c9ced6');cel(P('M-70 0 L70 0 L50 128 L-50 128Z'),'#2f7fe0',{d:14});cel(ell(0,0,70,17),'#17335f',{lw:7,d:0});ln('M-60 36 Q0 50 60 36',6,'#1b57a8')})}
// Gogo, origin at the feet
function gogo(x,y,s,t,o){G(x,y,s,o.lean||0,()=>{let S=SKN.gogo;for(const q of[-1,1])cel(P(`M${q*54-46} 4 q0 -44 46 -44 q48 0 48 44z`),'#ff7fae',{lw:7,d:7});
 cel(P('M-84 -470 Q-150 -250 -164 -36 Q0 0 164 -36 Q150 -250 84 -470Z'),'#e7567c',{d:20,in(){for(let i=0;i<26;i++){c.fillStyle=i%2?'#ffd24a':'#fff';c.fill(ell(-150+h(i)*300,-440+h(i+30)*400,9,9))}}});
 cel(P('M-70 -330 L70 -330 L104 -70 Q0 -46 -104 -70Z'),'#fff3d8',{d:12});
 if(o.back)o.back();
 cel(P('M-30 -510 L30 -510 L34 -464 L-34 -464Z'),S,{d:6});
 cel(P('M-36 -488 Q-124 -486 -138 -400 Q-146 -330 -110 -300 Q0 -250 110 -300 Q146 -330 138 -400 Q124 -486 36 -488 Q0 -452 -36 -488Z'),'#2f6fb0',{d:16,in(){ln('M-150 -360 Q0 -290 150 -360',12,'#ffd24a');ln('M-150 -330 Q0 -260 150 -330',6,'#fff')}});
 G(0,-590,1,(o.hr||0)+sin(t*3)*.02,()=>HD.gogo(...o.face));
 const arm=(s,a)=>{let r=limb([s*104,-430],a.p,a.b??s*30,42,S,{t:.4,col:'#2f6fb0',trim:'#ffd24a'});if(a.item)a.item();hand(...a.p,a.r??r,a.k||'fist',S,a.f||s,1)};if(o.L)arm(-1,o.L);if(o.R)arm(1,o.R)})}
// ---------- bubble with a party tag; it shows exactly what is said ----------
function say(t,cx,y,tip){let p=null;for(const q of TL.ph)if(q.i==SH.i&&t>=q.a-.06&&t<q.b+.22)p=q;if(!p)return;let next=TL.ph[TL.ph.indexOf(p)+1];if(next&&t>=next.a-.06)return;if(p.fact)return;
 let ws=p.show.split(' '),tot=p.show.length,n=Math.min(3,Math.max(1,Math.ceil(tot/15))),target=tot/n,ls=[[]],k=0,acc=0;
 for(const w of ws){if(k>0&&k+w.length*.6>target&&ls.length<n){ls.push([]);k=0}ls[ls.length-1].push(w);k+=w.length+1}
 let u=(t-p.a)/(p.b-p.a)*tot,mx=Math.max(...ls.map(l=>l.join(' ').length)),fs=Math.min(116,1640/mx),W1=WHO[p.w];
 let out=ls.map(l=>l.map(w=>{let on=u>=acc-1&&u<acc+w.length+.5&&t<p.b;acc+=w.length+1;return on?`*${w}*`:w}).join(' ')),z=pop((t-p.a+.06)*1.6),hh=ls.length*fs*.52+40;
 y=Math.max(y,hh+198);c.font=`${fs}px Bangers`;let half=Math.max(...out.map(l=>c.measureText(l.replace(/\*/g,'')).width))/2+58;cx=cl(cx,half+30,1050-half);
 bubble(cx,y,out,tip(p.w),z,{fs,hi:p.w=='anc'?'#1d8a3c':W1[1],burst:p.w=='all'});
 if(p.w!='all'&&z>0)G(cx,y,z,0,()=>{c.font='54px "Lilita One"';let lg=LOGO[p.w]?(['anc','eff'].includes(p.w)?70:44):0,w=c.measureText(W1[0]).width/2+30+lg,q=new Path2D();q.roundRect(-half+24,-hh-44,w*2,76,20);cel(q,W1[1],{lw:8,d:7});txt(W1[0],-half+24+w+lg,-hh-4,54,W1[2]);if(lg)badge(p.w,-half+24+lg+8,-hh-6,{anc:128,eff:128,da:96}[p.w]||92)})}
const S2=(x,y,cx,cy,z)=>[540+(x-cx)*z,960+(y-cy)*z];
