// Draws any episode of any character show. A shot has a view (wide, close, end), a set, who is on, their moods and acts, props and big words.
// One body plan for all: an object with a face, two arms and two legs. Origin at the feet; CAST[w].h is the height of the body, .f the height of the face.
function actor(w,x,y,s,t,o={}){const C=CAST[w],n=says(w,t),v=talk(w,t),a=o.act||'',sh=a=='panic'?sin(t*50)*7:a=='shiver'?sin(t*70)*4:0,W2=C.w,H2=C.h,low=62;
 const jump=a=='jump'?-Math.abs(sin(t*7))*70:a=='faint'?0:n?-v*10:sin(t*3+x)*3;
 const lie=a=='faint'?ss(0,.35,o.k-.15)*1.45:0;
 // Someone who falls lands around the spot where they stood, so that nobody drops out of the picture.
 if(lie){x-=sin(lie)*s*(low+H2)*.5*(C.fall||1);y-=sin(lie)*s*W2*.5}
 shadow(x,y+8+sin(lie)*s*W2*.9,W2*s*1.1);
 G(x+sh,y,s,lie*(C.fall||1),()=>{G(0,jump,1,sin(t*2.6+x)*.015+(n?sin(t*12)*.02:0),()=>{
  for(const q of[-1,1]){limb([q*W2*.42,-low-14],[q*W2*.5,-14-jump*.0],q*-6,24,C.skin||C.col);cel(ell(q*W2*.5+q*10,-8,36,19),C.shoe||'#fff',{lw:7,d:7})}
  const sho=-low-H2*(C.sh||.45),arm=(q,p,b,k,r)=>{let g=limb([q*(W2-10),sho],p,b,25,C.skin||C.col);hand(...p,r??g,k,C.skin||C.col,q,.72)};
  const up=()=>{for(const q of[-1,1])arm(q,[q*(W2+74),sho-150+sin(t*17+q)*16],q*36,'open',q<0?-1.9:-1.25)};
  const L=()=>arm(-1,[-(W2+52),sho+96],26,'fist'),R=()=>n?arm(1,[W2+84,sho-26+sin(t*9)*18],-34,'open',-.5):arm(1,[W2+52,sho+96],-26,'fist');
  if(a=='hips'){arm(-1,[-(W2+4),sho+88],62,'fist',.6);arm(1,[W2+4,sho+88],-62,'fist',2.5)}
  C.body(t,{...o,low:-low,...(o.set||{})});
  let[e,m]=face(w,t,o.mood,o.look||[0,0]);if(a=='sleep'||a=='faint'){e.lid=1;m={o:.1+.08*sin(t*3),s:.2,w:28}}
  G(0,-low-C.f,C.fs||1,0,()=>{eyes({...e,bw:11,bc:C.brow||'#24120f'},C.lid||C.col,-14,C.dx||42);G(0,48,1,0,()=>mouth({w:40,...m},C.col));if(!C.noblush){c.fillStyle='rgba(240,70,90,.28)';for(const q of[-1,1])c.fill(ell(q*((C.dx||42)+30),34,17,11))}if(C.over)C.over(t,o)});
  if(a=='panic'||a=='jump')up();else if(a=='point'){L();arm(1,[W2+120,sho-60],-20,'point',-.35)}else if(a=='pointl'){arm(-1,[-(W2+120),sho-60],20,'point',3.45);R()}else if(a!='hips'){L();R()}
  if(C.front)C.front(t,o)})});
 if(a=='sweat'||a=='panic')sweat(x+W2*s*.8,y-(low+H2)*s,t)}
const PROPS={...(typeof PROP=='object'?PROP:{}),heart,zzz:(x,y,s)=>{for(let i=0;i<3;i++){let k=(T*.45+i/3)%1;c.globalAlpha=1-k;title('Z',x+k*110,y-k*230,(80+k*80)*s,'#fff');c.globalAlpha=1}},
 sign:(x,y,s,r,txt1)=>G(x,y,s,r,()=>{c.font='70px "Lilita One"';let w=Math.max(150,c.measureText(txt1).width/2+44);cel(rr(-w,-62,w*2,124,22),'#fffdf5',{lw:9,d:10});txt(txt1,0,4,70,'#c8102e')})};
let T=0,BGS={};
const drawProps=(s,layer,k)=>{for(const p of s.props||[])if((p[4]||'front')==layer&&k>(p[5]||0))PROPS[p[0]](p[1],p[2],p[3]*pop((k-(p[5]||0))*2.2)||.01,p[6]||0,p[7])};
const SPOT={1:[[540,1.55]],2:[[280,1.42],[800,1.42]],3:[[190,1.0],[540,1.0],[890,1.0]]};
function backdrop(set){if(!BGS[set])BGS[set]=mk(1700,2600,1,()=>{c.translate(300,300);SETS[set]()});c.drawImage(BGS[set],-300,-300,1700,2600)}
function render(t){T=t;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.filter='none';c.textAlign='left';
 let s=TL.sh.find(q=>t<q.b)||TL.sh[TL.sh.length-1],k=t-s.a,p=TL.ph.find(q=>t>=q.a-.06&&t<q.b+.22&&q.i==s.i),tip=[540,900],on=s.on||[],spots=SPOT[on.length];c.save();
 if(s.view=='end'){burst(t,...SHOW.burst,540,1100);const E=SHOW.end;E.forEach((w,i)=>actor(w,SPOT[E.length][i][0],1840,SPOT[E.length][i][1]*1.06,t,{mood:'happy',act:i==0?'':'jump',k}));tip=[SPOT[E.length][0][0],1840-(62+CAST[E[0]].h)*SPOT[E.length][0][1]*1.06-20];
  title(SHOW.title[0],540,190,SHOW.size[0],'#ffd21f',pop(k*1.5+.1),-.03);title(SHOW.title[1],540,365,SHOW.size[1],'#fff',pop((k-.15)*1.6),-.03)}
 else{const close=s.view=='close',F=1780,z=(close?1.62:1.02)+.05*k/(s.b-s.a),w0=on[0]?.[0],fs=close?1.3:0,shake=s.shake&&k<.5?sin(k*80)*14*(1-k/.5):0;
  const cy=close?F-(62+CAST[w0].f)*fs-90:1060;cam(540+shake,cy,z,()=>{backdrop(s.set||EP.set);drawProps(s,'back',k);
   on.forEach((q,i)=>{let[x,sc]=close?[540,fs]:spots[i],o={mood:q[1],act:q[2],k,set:q[3]};if(!o.look){let sp=on.findIndex(r=>r[0]==(p||{}).w);o.look=close?[0,0]:sp<0?[i==0?.6:-.6,0]:sp==i?[0,0]:[sp>i?.9:-.9,0]}actor(q[0],x,F,sc,t,o)});drawProps(s,'front',k)});
  let i=on.findIndex(r=>r[0]==(p||{}).w);if(i>=0){let[x,sc]=close?[540,fs]:spots[i];tip=S2(x,F-(62+CAST[on[i][0]].h+(CAST[on[i][0]].top||0))*sc-14,540,cy,z);if(close)tip[1]=Math.max(tip[1],560)}else if(p)tip=[p.w=='boss'?1010:540,p.w=='boss'?150:1500];
  if(s.dark){let g=c.createRadialGradient(540,1300,200,540,1200,1300);g.addColorStop(0,`rgba(8,10,40,${s.dark*.7})`);g.addColorStop(1,`rgba(8,10,40,${s.dark})`);c.fillStyle=g;c.fillRect(-10,-10,1100,1940)}
  if(s.light){c.fillStyle=`rgba(255,250,215,${.75*Math.exp(-k*5)+.12})`;c.fillRect(-10,-10,1100,1940)}}
 c.restore();c.textAlign='left';if(s.big)title(s.big,540,s.bigY||1790,Math.min(170,1500/s.big.length*1.25),'#ffd21f',pop((k-(s.bigAt||.4))*1.8),-.03);
 say(t,tip[0],s.view=='end'?700:s.view=='close'?400:on.length==3?620:480,tip);
 if(s.view!='end')G(540,84,.58,0,()=>{cel(rr(-370,-48,740,96,48),SHOW.bar,{lw:9,d:9});txt(SHOW.title.join(' '),0,4,62,'#fff',690)});
 if(k<.09&&s.a>0){c.fillStyle=`rgba(255,255,255,${.5*(1-k/.09)})`;c.fillRect(0,0,W,H)}}
