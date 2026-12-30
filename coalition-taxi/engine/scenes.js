// Scenes of The Coalition Taxi. An episode file picks a scene, a place, moods, props and lines.
let SH=null;
const SEAT={anc:[285,890],act:[540,890],eff:[795,890],da:[285,335],ffp:[800,325],mk:[20,850],pa:[1060,850],ifp:[540,500]};
FACE.auto=(t,md,lk)=>{let cur=linesAt(SH.i).filter(p=>t>=p.a-.05).pop();for(const w of['anc','act','eff']){let m=moodOf(w,SH,t)[0];md[w]=m=='calm'&&!SH.quiet&&SH.scene=='cab'?'angry':m;
 let to=cur&&SEAT[cur.w]&&cur.w!=w?SEAT[cur.w][0]-SEAT[w][0]:0;lk[w]=cur&&cur.w=='gogo'?[-.5,.8]:cur&&cur.w=='all'?[0,0]:[cl(to/300,-.8,.8),cur&&['da','ffp','ifp'].includes(cur.w)?-.8:.1]}};
const up=(w,t,q=[0,.1])=>moodOf(w,SH,t)[0]=='calm'?q:[q[0],0];
function wholeTaxi(s,t,arm){let L=linesAt(s.i),crew=s.crew||[],mm=w=>moodOf(w,s,t)[0];BOARD=s.board||'JOBURG';HIDE=s.out||'';HEN=!!s.hen;
 let pops=s.pop||[],k=w=>{if(!crew.includes(w))return 0;if(!pops.includes(w))return 1;let f=L.find(p=>p.w==w);return f?ss(f.a-.22,f.a+.05,t):1};
 CREW=crew.length?{mk:k('mk'),pa:k('pa'),ifp:k('ifp'),mo:{m:mm('mk'),l:[.6,.1],up:['brag','shock','laugh'].includes(mm('mk'))},po:{m:mm('pa'),l:[-.7,.1],up:['brag','shock','laugh'].includes(mm('pa'))},im:mm('ifp'),il:[.1,0]}:null;
 taxi(t,'auto');let ar=arm||(['shock'].includes(mm('da'))?'':'' );if((s.roof||['da','ffp']).includes('da'))rider('da',285,t,mm('da')=='calm'?'sad':mm('da'),[.2,.1],ar);if((s.roof||['da','ffp']).includes('ffp'))rider('ffp',800,t,mm('ffp'),[-.3,.1],ar);
 HIDE='';BOARD='JOBURG';HEN=false}
const lastW=(s,t)=>(linesAt(s.i).filter(p=>t>=p.a-.06).pop()||{}).w;
function night(s,t){if(s.light!='off')return;let L=linesAt(s.i),a=s.a+.0,on=t>a+(s.offAt||0);if(!on)return;c.save();c.globalAlpha=.62;c.fillStyle='#070b22';c.fillRect(0,0,W,H);c.restore()}
function glow(x,y){let q=1+.04*sin(T*17),g=c.createRadialGradient(x,y,20,x,y,560*q);g.addColorStop(0,'rgba(255,190,90,.6)');g.addColorStop(1,'rgba(255,160,60,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
const standeeX=(s,i)=>s.who.length==3?[190,545,895][i]:i?(s.props||{})[s.who[1]]?775:820:(s.props||{})[s.who[0]]?285:250;
function standee(w,s,t,i){let n=says(w,t),[m]=moodOf(w,s,t),x=standeeX(s,i),d=x<540?1:-1,prop=(s.props||{})[w],three=s.who.length==3;if(three&&i==1){let q=s.who.indexOf(lastW(s,t));d=q==2?1:-1}
 let look=[d*.7,m=='sad'?.6:.05];
 if(w=='gogo'){let A=arms(m,d,-430,t,prop,n);gogo(x,three?1880:1900,three?1.06:1.28,t,{face:face('gogo',t,m,look),hr:m=='laugh'?sin(t*14)*.04:0,L:A.L,R:A.R})}
 else stand(w,x,three?1700:1690,three?1.08:1.32,t,m,look,arms(m,d,-172,t,prop,n),m=='laugh'?sin(t*14)*.04:0)}
const SCENE={
cab(s,t,k,d){let crew=s.crew||[],side=crew.includes('mk')||crew.includes('pa'),z=side||s.wide?.86:1.2+.05*k/d,cy=side||s.wide?800:752,cur=lastW(s,t),hit=0;for(const w of s.pop||[]){let f=linesAt(s.i).find(p=>p.w==w),u=f?t-f.a+.2:-1;if(u>0&&u<.35)hit=sin(u*60)*14*(1-u/.35)}
 cam(540+hit,cy,z,()=>{place('street');wholeTaxi(z>1?{...s,roof:[]}:s,t);if(z<1&&!s.hen)chicken(490,1688,t)});
 let far=z<1,y=far?(cur=='all'?300:350):560,tip=w=>w=='all'?[540,far?600:1030]:S2(SEAT[w][0],SEAT[w][1]+(far?0:10),540,cy,z);say(t,cur=='mk'?250:cur=='pa'?830:540,y,tip)},
roof(s,t,k,d){let cur=lastW(s,t)||linesAt(s.i)[0].w,L=linesAt(s.i),prev=L.filter(p=>t>=p.a-.45).pop()||L[0],X=w=>w=='da'?505:w=='ffp'?585:545,i=L.indexOf(prev),u=ss(prev.a-.4,prev.a,t),cx=lerp(X((L[i-1]||prev).w),X(prev.w),u),z=1.26,cy=640;
 cam(cx,cy,z,()=>{place('street');wholeTaxi(s,t)});say(t,540,352,w=>w=='all'?[540,560]:S2(SEAT[w][0],SEAT[w][1],cx,cy,z))},
window(s,t,k,d){let z=1.03,cy=655,x=s.walk?lerp(-260,215,ss(0,.55,k)):215,[m]=moodOf('gogo',s,t),n=says('gogo',t),A=arms(m=='calm'&&n?'point':m,1,-430,t,null,n);cam(540,cy,z,()=>{place('street');wholeTaxi(s,t);
  gogo(x,1955-(s.walk&&k<.55?Math.abs(sin(k*11))*22:0),1.3,t,{face:face('gogo',t,m,[.8,-.35]),hr:.03,L:{p:[-150,-230],item(){bucket(-150,-216,.85,sin(t*3)*.06)}},R:A.R})});
 let g=lastW(s,t)=='gogo';say(t,g?760:540,g?1540:330,w=>w=='gogo'?S2(330,1235,540,cy,z):w=='all'?[540,560]:S2(SEAT[w][0]+(w=='anc'?60:0),SEAT[w][1],540,cy,z))},
meet(s,t,k,d){let z=lerp(1,1.05,k/d),L=linesAt(s.i),fall=null,fw=s.fall;if(fw){let q=L.filter(p=>p.w==fw).pop();fall=t-(q.b+.18)}
 cam(540,960,z,()=>{place(s.place||'street');if((s.place||'street')=='street'&&s.taxi!==false){G(290,330,.5,0,()=>wholeTaxi({...s,scene:'bg',crew:s.crew||['mk','pa','ifp'],pop:[],out:s.who.find(w=>['anc','act','eff','mk','pa'].includes(w)),roof:['da','ffp'].filter(w=>!s.who.includes(w)),lines:[]},t))}
  let[X,Y,A,B]=PIT;if(fw){cel(ell(X,Y,A,B),'#3a363f',{lw:9,d:0});c.fillStyle='#5fa8c9';c.fill(ell(X,Y+12,A*.8,B*.66))}
  if(s.tap){let on=s.tap=='wet',a=t-(L.find(p=>p.w==s.who[1])||L[0]).b;G(575,1700,1.25,0,()=>{let p=P('M0 150 V-150 Q0 -196 -46 -196 H-66 Q-96 -196 -96 -160 V-140');ln(p,48);ln(p,30,'#b9bfca');cel(P('M-122 -146 h52 v24 h-52z'),'#8b8f9c',{lw:7,d:4});cel(P('M-12 -232 h24 v36 h-24z'),'#8b8f9c',{lw:6,d:0});G(0,-238,1,a>0&&a<1?sin(t*26)*.5:0,()=>cel(P('M-58 -11 h116 v22 h-116z'),'#e02b2b',{lw:7,d:5}))});
   if(a>0){if(on){let p=P('M455 1535 V1790');ln(p,46);ln(p,32,'#7fd9ff')}else{for(let i=0;i<5;i++){let u=a*1.2-i*.1;if(u>0&&u<1){c.globalAlpha=.7*(1-u);c.fillStyle='#b99a6a';c.fill(ell(455+(h(i)-.5)*50,1560+u*150,14+u*30,12+u*24));c.globalAlpha=1}}let y=1550+Math.max(0,a-.55)**2*1500;if(a>.55&&y<1760)drop(455,y,.9)}}}
  s.who.forEach((w,i)=>{if(w==fw){let f=fall>0?fall:0,y=1590+f*f*3200;if(fall>.62){ripple(X,Y,170,t);for(let j=0;j<4;j++){let u=(t*.9+j/4)%1;c.lineWidth=5;c.strokeStyle='#fff';c.beginPath();c.arc(X-90+j*50,Y-20-u*130,10+u*9,0,7);c.stroke()}return}
    c.save();c.beginPath();c.rect(-300,-500,1800,Y+500);c.ellipse(X,Y,A,B,0,0,PI);c.clip();let[m]=moodOf(w,s,t);stand(w,X,y,1.32,t,fall>0?'shock':m,fall>0?[0,.9]:[-.7,0],arms(fall>0?'shock':m,-1,-172,t,(s.props||{})[w],says(w,t)));c.restore()}else standee(w,s,t,i)});
  if(fw&&fall>.42&&fall<1.3)drops(X,Y-10,fall-.42,26,1150,3);
  if(s.tap&&s.who[0]=='gogo')bucket(455,1770,.95,0);
  if(s.moth){let q=L.find(p=>p.w==s.moth),o=q?t-q.b:-1,i=s.who.indexOf(s.moth),x=standeeX(s,i);if(o>0)moth(x+80+sin(o*3)*90,1420-Math.min(o,2.4)*150,t)}});
 night(s,t);if(s.light=='off')s.who.forEach((w,i)=>{let x=standeeX(s,i),y=1690-1.32*480;if((s.props||{})[w]=='candle')glow(x+(i?100:-100),1230)});
 let two=s.who.length==2;say(t,540,two?440:400,w=>w=='all'?[540,900]:[standeeX(s,s.who.indexOf(w))+(two?40*(s.who.indexOf(w)?-1:1):0),w=='gogo'?(two?1000:1090):(two?1000:1110)])},
gogo(s,t,k,d){let L=linesAt(s.i),lst=L[L.length-1],flip=s.flip&&t>lst.a-.15,u=ss(lst.a-.2,lst.a+.1,t),z=lerp(1,1.12,ss(0,d,k)),[m]=moodOf('gogo',s,t),n=says('gogo',t),pr=s.prop||'bucket',A=arms(m,1,-430,t,flip?null:pr,n);if(flip)A.L={p:[-196,-430],b:-40,item(){bucket(-226,-404,.95,PI*.86*u)}};if(flip)A.R={p:[120,-360]};
 cam(540,lerp(960,1000,k/d),z,()=>{place(s.place||'street');if((s.place||'street')=='street')G(250,330,.54,0,()=>wholeTaxi({...s,scene:'bg',crew:s.crew||['mk','pa','ifp'],pop:[]},t,'blame'));if(s.jet)jet(880,1470,640,t);if(s.hen&&s.place)G(880,1690-Math.abs(sin(t*6))*18,3,0,()=>chicken(0,0,t));gogo(500,1905,1.42,t,{face:face('gogo',t,m,[0,0]),L:A.L,R:A.R})});
 night(s,t);if(s.light=='off'&&pr=='candle')glow(290,1180);say(t,540,370,()=>[500,770])},
next(s,t,k,d){let[m]=moodOf('gogo',s,t),A=arms(m=='calm'?'brag':m,1,-430,t,s.prop||null,says('gogo',t));cam(540,960,lerp(1,1.05,k/d),()=>{place(s.place||'street');if(!s.place||s.place=='street')G(300,330,.54,0,()=>wholeTaxi({...s,scene:'bg',crew:s.crew||['mk','pa','ifp'],pop:[]},t));if(s.hen&&s.place)G(900,1500-Math.abs(sin(t*6))*18,3,0,()=>chicken(0,0,t));gogo(500,1905,1.35,t,{face:face('gogo',t,m,[0,0]),L:A.L,R:A.R})});
 G(540,1640,pop((k-.35)*1.6),-.03,()=>{cel(P('M-470 -84 h940 v168 h-940z'),'#17171c',{lw:12,d:0});txt('NEXT: '+s.sign,0,4,72,'#ffd21f',880)});say(t,540,370,()=>[500,800])},
fact(s,t,k,d){let[A1,B]=linesAt(s.i),g=grad(...(s.colors||['#0d3f7a','#0b8fc9']));c.fillStyle=g;c.fillRect(0,0,W,H);c.save();c.globalAlpha=.1;c.fillStyle='#fff';for(let i=0;i<9;i++){c.save();c.translate(540,720);c.rotate(i/9*2*PI+t*.12);c.fill(P('M0 0 L1700 -190 L1700 190Z'));c.restore()}c.restore();
 title('TRUE STORY',540,270,150,'#ffd21f',pop((t-A1.a+.05)*1.6),-.04);let on=t-B.a;G(540,690,pop((on+.3)*1.4),sin(t*2)*.03,()=>ICON[s.icon](t,on));
 // the statement, word for word, appears as it is spoken; *stars* mark the big gold line
 let parts=B.show.split('*').map((x,i)=>[x.trim(),i%2]).filter(x=>x[0]),rows=[];for(const[x,big]of parts){if(big){rows.push([x,1]);continue}let r='';for(const w of x.split(' ')){if((r+' '+w).trim().length>24){rows.push([r,0]);r=w}else r=(r+' '+w).trim()}rows.push([r,0])}
 let tot=rows.reduce((q,r)=>q+r[0].length,0),acc=0,hh=rows.reduce((q,r)=>q+(r[1]?128:98),0),y=1245-hh/2+50,u=on/(B.b-B.a);for(const[r,big]of rows){let at=acc/tot;acc+=r.length;c.font=`${big?124:80}px ${big?'Bangers':'"Lilita One"'}`;let fs=(big?124:80)*Math.min(1,960/c.measureText(r).width);if(on>-.05)title(r,540,y,fs,big?'#ffd21f':'#fff',pop((u-at+.02)*7),0,big?'Bangers':'"Lilita One"');y+=big?128:98}
 s.source.split('|').forEach((x,i)=>txt((i?'':'Source: ')+x.trim(),540,1590+i*46,35,'#e8f6ff',980));txt('SATIRE: every character here is made up.',540,1708,40,'#ffd21f',980)}};
const ICON={
 seat(t){G(0,40,1.9,0,()=>{ln('M-60 60 V130 M60 60 V130',20);cel(P('M-70 -110 h140 v150 h-140z'),'#ffd21f',{lw:9,d:12});cel(P('M-84 30 h168 v38 h-168z'),'#f0a020',{lw:9,d:6});G(6,-6+Math.abs(sin(t*4))*-8,.62,.1,()=>cel(P('M-104 0 Q-140 -86 -40 -102 Q96 -122 142 -52 Q150 -16 100 -2 Q0 14 -104 0Z'),'#d81f26',{d:16}))})},
 water(t){for(let i=0;i<4;i++)drop(-240+i*160,40+sin(t*4+i)*18,i==3?1.6:3.4,i==3?'#c9ced6':'#7fd9ff')},
 pipe(t){G(0,190,.55,0,()=>jet(0,0,640,t))},
 pothole(t){cel(ell(0,90,330,96),'#3a363f',{lw:12,d:0});c.fillStyle='#5fa8c9';c.fill(ell(0,110,260,62));G(-40,60,1.5,-.25+sin(t*3)*.04,()=>PROP.cone())},
 money(t){G(0,60,2.6,0,()=>wallet(0,0,t));moth(90+sin(t*2)*70,-140+cos(t*3)*30,t)},
 cash(t){G(0,170,2.6,sin(t*3)*.05,()=>PROP.cash())},
 bulb(t){let on=sin(t*7)>.2;cel(P('M-54 90 h108 v70 h-108z'),'#8b8f9c',{lw:9,d:9});cel(P('M-54 96 Q-60 40 -110 -10 Q-160 -170 0 -190 Q160 -170 110 -10 Q60 40 54 96Z'),on?'#ffe45a':'#5a6078',{lw:11,d:18});ln('M-30 90 L-34 -20 L0 20 L34 -20 L30 90',7)},
 vote(){cel(P('M-190 -20 h380 v230 h-380z'),'#1565c8',{lw:12,d:20});cel(P('M-210 -60 h420 v50 h-420z'),'#2f7fe0',{lw:12,d:8});G(0,-60,1,.08,()=>{cel(P('M-90 -170 h180 v170 h-180z'),'#fff',{lw:10,d:8});ln('M-46 -120 L46 -40 M46 -120 L-46 -40',18,'#e02b2b')});ln('M-110 -36 H110',14)},
 taxi(t){G(-324,-300,.6,0,()=>{CREW=null;HIDE='';taxi(t,'stare')})},
 chairs(t){for(let i=0;i<10;i++)G(-300+(i%5)*150,-60+(i>4?170:0),1,0,()=>{ln('M-34 40 V84 M34 40 V84',13);cel(P('M-42 -58 h84 v92 h-84z'),'#ffd21f',{lw:8,d:8});cel(P('M-50 26 h100 v24 h-100z'),'#f0a020',{lw:8,d:4})})},
 truck(t){let b=Math.abs(sin(t*9))*5;G(0,-b,1,0,()=>{cel(P('M-330 -170 h400 v260 h-400z'),'#2f9e57',{lw:12,d:20});ln('M-250 -150 V70 M-170 -150 V70 M-90 -150 V70 M-10 -150 V70',9);cel(P('M80 -110 h130 Q250 -110 270 -40 L300 20 V90 H80Z'),'#ffd21f',{lw:12,d:16});cel(P('M120 -76 h84 q22 0 34 52 h-118z'),'#bfe9ff',{lw:8,d:0})});for(const x of[-230,180]){cel(ell(x,110,66,66),'#2b2b33',{lw:11,d:0});cel(ell(x,110,26,26),'#c9ced6',{lw:7,d:0})}for(let i=0;i<4;i++){let u=(t*.5+i/4)%1;c.globalAlpha=.6*(1-u);c.fillStyle='#d8dbe3';c.fill(ell(330+u*90+i*8,-60-u*190,22+u*40,20+u*34));c.globalAlpha=1}},
 list(t,on){G(0,0,1,-.05+sin(t*2)*.02,()=>{cel(P('M-170 -200 h340 v420 h-340z'),'#fff',{lw:12,d:16});cel(P('M-70 -230 h140 v56 h-140z'),'#8b8f9c',{lw:9,d:6});for(let i=0;i<5;i++){ln(`M-40 ${-120+i*68} H130`,12,'#9aa0ad');i?ln(`M-126 ${-138+i*68} L-90 ${-102+i*68} M-90 ${-138+i*68} L-126 ${-102+i*68}`,13,'#e02b2b'):ln('M-128 -122 L-112 -104 L-84 -140',13,'#1d8a3c')}})},
 clock(t){cel(ell(0,0,200,200),'#fff',{lw:16,d:18});for(let i=0;i<12;i++){let a=i/6*PI;ln(`M${cos(a)*160} ${sin(a)*160} L${cos(a)*178} ${sin(a)*178}`,10)}ln(`M0 0 L${cos(t*3)*140} ${sin(t*3)*140}`,14);ln(`M0 0 L${cos(t*.4)*90} ${sin(t*.4)*90}`,18,'#e02b2b')}};
function render(t){T=t;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.textAlign='left';let s=TL.sh.find(q=>t<q.b)||TL.sh[TL.sh.length-1],k=t-s.a;SH=s;c.save();SCENE[s.scene](s,t,k,s.b-s.a);if(s.rain){c.save();c.strokeStyle='rgba(190,235,255,.75)';c.lineWidth=5;c.beginPath();for(let i=0;i<70;i++){let l=50+h(i)*60,x=((h(i+5)*1400-t*260)%1400+1400)%1400-100,y=(h(i+9)*2100+t*(1700+h(i)*500))%2100-90;c.moveTo(x,y);c.lineTo(x-l*.16,y+l)}c.stroke();c.restore()}c.restore();c.textAlign='left';
 if(s.scene!='fact')G(470,104,.62,0,()=>{cel(P('M-330 -46 h660 v92 h-660z'),'#ffd21f',{lw:9,d:9});txt('THE COALITION TAXI',0,3,62,'#17171c')});G(900,104,.62,.06,()=>{cel(P('M-150 -46 h300 v92 h-300z'),'#e02b2b',{lw:9,d:9});txt('SATIRE',0,3,68,'#fff')});
 if(k<.09&&s.a>0){c.fillStyle=`rgba(255,255,255,${.6*(1-k/.09)})`;c.fillRect(0,0,W,H)}}
