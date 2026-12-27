const W=1080,H=1920,OUT='#24120f';let c;
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
const pop=(t)=>{if(t<=0)return 0;if(t>.45)return 1;let k=t/.45;return 1+Math.pow(2,-9*k)*sin((k*8-.75)*(2*PI)/3)*-1*-1};
const h=(n)=>{let x=sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const P=(s)=>new Path2D(s);
const ell=(x,y,a,b,r=0)=>{let p=new Path2D();p.ellipse(x,y,a,b,r,0,7);return p};
function G(x,y,s,r,f){c.save();c.translate(x,y);if(r)c.rotate(r);if(Array.isArray(s))c.scale(s[0],s[1]);else c.scale(s,s);f();c.restore()}
function cel(p,fill,o={}){ // bold outline, cel shadow, rim light
  let lw=o.lw??8,d=o.d??13;c.save();c.lineJoin='round';c.lineCap='round';
  if(lw){c.strokeStyle=o.out||OUT;c.lineWidth=lw*2;c.stroke(p)}
  c.fillStyle=fill;c.fill(p);
  if(d){c.save();c.clip(p);
    let q=new Path2D();q.rect(-3000,-3000,6000,6000);q.addPath(p,new DOMMatrix().translate(-d,-d*.8));
    c.fillStyle=o.sh||'rgba(70,10,50,.30)';c.fill(q,'evenodd');
    let r=new Path2D();r.rect(-3000,-3000,6000,6000);r.addPath(p,new DOMMatrix().translate(d*.45,d*.45));
    c.fillStyle=o.hl||'rgba(255,240,190,.38)';c.fill(r,'evenodd');
    if(o.in)o.in();c.restore()}
  c.restore()}
function ln(p,w=6,col=OUT){c.save();c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col;c.stroke(typeof p=='string'?P(p):p);c.restore()}
// rubber limb a->b with bend; optional sleeve
function limb(a,b,bend,w,col,sl){
  let mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
  let k=[mx-dy/L*bend*2,my+dx/L*bend*2];
  let q=(t1)=>{let p=new Path2D();p.moveTo(...a);let k1=[lerp(a[0],k[0],t1),lerp(a[1],k[1],t1)],k2=[lerp(k[0],b[0],t1),lerp(k[1],b[1],t1)];
    p.quadraticCurveTo(...k1,lerp(k1[0],k2[0],t1),lerp(k1[1],k2[1],t1));return p};
  let f=q(1);ln(f,w+16);ln(f,w,col);c.save();c.translate(w*.2,w*.17);ln(f,w*.5,'rgba(70,10,50,.26)');c.restore();
  c.save();c.translate(-w*.24,-w*.2);ln(f,w*.12,'rgba(255,240,190,.4)');c.restore();
  if(sl){let s=q(sl.t);c.save();c.lineCap='butt';for(const [ww,cc] of [[w+38,OUT],[w+22,sl.trim||sl.col]]){c.lineWidth=ww;c.strokeStyle=cc;c.stroke(s)}c.restore();
    ln(ell(a[0],a[1],1,1),w+38);let s2=q(sl.t*.8);ln(ell(a[0],a[1],1,1),w+22,sl.col);c.lineCap='butt';c.lineWidth=w+22;c.strokeStyle=sl.col;c.stroke(s2);
    }
  return Math.atan2(b[1]-k[1],b[0]-k[0])}
function hand(x,y,r,kind,col,fl=1,s=1){G(x,y,[s,s*fl],r,()=>{ // +x is finger direction
  let F=(x1,y1,x2,y2,w)=>{let p=new Path2D();p.moveTo(x1,y1);p.lineTo(x2,y2);ln(p,w+14);ln(p,w,col)};
  if(kind=='open'){F(20,-22,56,-40,18);F(26,-8,70,-14,18);F(26,8,70,12,18);F(20,22,56,36,17);F(0,-22,14,-56,19);cel(ell(12,0,33,34),col,{lw:0,d:8})}
  else if(kind=='point'){F(20,-14,88,-16,21);cel(ell(14,2,34,33),col,{lw:7,d:8});ln('M26 -2 L46 0 M26 12 L44 14',5);F(4,-18,30,-30,17)}
  else {cel(P('M-16 -26 Q14 -42 40 -26 Q54 0 40 26 Q12 40 -16 26Z'),col,{lw:7,d:8});ln('M24 -12 L46 -12 M26 1 L49 1 M24 14 L45 14',5);F(6,-22,30,-18,15)}
})}
function mouth(m,skin){ // m:{o,s,w}
  let w=m.w??52,o=m.o*64,s=m.s*26;
  if(m.o<.06){ln(`M${-w} ${-s*.6} Q0 ${s*1.5} ${w} ${-s*.6}`,8);ln(`M${-w-7} ${-s*.6-7} L${-w+5} ${-s*.6+6} M${w+7} ${-s*.6-7} L${w-5} ${-s*.6+6}`,6);return}
  let p=P(`M${-w} ${-s*.6} Q0 ${s*.55-4} ${w} ${-s*.6} Q${w*.96} ${o*1.25+s*.4} 0 ${o*1.4+s*.6} Q${-w*.96} ${o*1.25+s*.4} ${-w} ${-s*.6}Z`);
  cel(p,'#5a0f1c',{lw:7,d:0});c.save();c.clip(p);
  c.fillStyle='#ef6a6f';c.beginPath();c.ellipse(4,o*1.35+s*.6+10,w*.62,o*.62+8,0,0,7);c.fill();
  c.fillStyle='#fffaf0';let th=Math.min(20,8+o*.28);c.fill(P(`M${-w-9} ${-s*.6-20} L${w+9} ${-s*.6-20} L${w} ${-s*.6+th*.8} Q0 ${s*.55+th} ${-w} ${-s*.6+th*.8}Z`));
  if(m.gap){c.fillStyle='#5a0f1c';c.fillRect(-4,-30,8,30+s*.55+th-2)}
  c.restore()}
function eyes(e,skin,y=-14,dx=42){ // e:{look:[x,y],lid,brow,raise,happy,wide}
  for(const s of [-1,1]){G(s*dx,y,1,0,()=>{
    let r=1+(e.wide||0)*.28;
    if(e.happy){ln('M-30 10 Q0 -34 30 10',10);if(e.tear){cel(P('M30 6 q22 22 6 36 q-20 2 -14 -14z'),'#7fd4ff',{lw:4,d:0})}}
    else{let p=ell(0,0,31*r,37*r);cel(p,'#fffdf6',{lw:7,d:0});c.save();c.clip(p);
      let lx=e.look[0]*15,ly=e.look[1]*17;c.fillStyle='#4a2413';c.beginPath();c.arc(lx,ly,18-(e.wide||0)*5,0,7);c.fill();c.fillStyle='#120605';c.beginPath();c.arc(lx,ly,11-(e.wide||0)*3,0,7);c.fill();
      c.fillStyle='#fff';c.beginPath();c.arc(lx-6,ly-7,5.5,0,7);c.fill();
      let L=e.lid||0;if(L>0){c.fillStyle=skin;c.fillRect(-50,-60,100,24+74*L*1.0);c.fillStyle=OUT;c.fillRect(-50,-36+74*L-4,100,8)}c.restore();}
    G(0,-56-(e.raise||0)*20*(e.one&&s<0?-.3:1)-(e.wide||0)*12,1,s*(e.brow||0)*-.4,()=>ln('M-30 5 Q0 -13 30 5',e.bw||14,e.bc||'#1b0d0a'));
  })}}
const SK={sun:'#94592f',pir:'#b87443',chf:'#83502e'};
// ---------- heads (origin: face centre) ----------
function headSun(e,m,t,g={}){let S=SK.sun,tx=(e.turn||0)*16;
  cel(ell(-112,6,22,30),S);cel(ell(112,6,22,30),S);
  cel(P('M-108 -30 Q-110 -112 0 -116 Q110 -112 108 -30 Q124 60 70 112 Q0 146 -70 112 Q-124 60 -108 -30Z'),S,{in(){c.fillStyle='rgba(20,8,8,.42)';c.fill(P('M-112 40 Q-84 66 -58 44 Q0 26 58 44 Q84 66 118 36 L110 160 L-110 160Z'))}});
  G(tx,0,1,0,()=>{eyes(e,S,-14,44);
    G(0,66,1,0,()=>mouth(m,S));
    cel(P('M-26 34 Q-30 12 -10 12 Q0 4 10 12 Q30 12 26 34 Q0 46 -26 34Z'),S,{lw:5,d:7});
    if(g.y!=null)G(0,-10+g.y,1,g.r||0,()=>{ln('M-112 -14 L-80 -12 M80 -12 L112 -14',10);
      for(const s of [-1,1])G(s*45,0,[s,1],0,()=>cel(P('M-38 -26 L42 -30 Q48 30 6 34 Q-36 32 -38 -26Z'),'#15203c',{lw:7,d:0,}) );
      for(const s of [-1,1]){c.save();c.globalAlpha=.75;ln(`M${s*45-20} 4 L${s*45+2} -18 M${s*45-8} 12 L${s*45+16} -14`,7,'#7fc4ff');c.restore()}
      ln('M-8 -20 L8 -20',10,'#e9b52c')});});
  // bucket hat
  if(!g.nohat){cel(P('M-100 -72 Q-92 -176 -58 -184 Q0 -200 58 -184 Q92 -176 100 -72Z'),'#ffd91a',{in(){c.fillStyle='#1446b8';c.fillRect(-140,-112,280,30);c.fillStyle='#179447';c.fillRect(-140,-84,280,9)}});
  cel(P('M-100 -80 Q0 -56 100 -80 Q146 -52 158 -34 Q0 -62 -158 -34 Q-146 -52 -100 -80Z'),'#ffe14a')}}
function headPir(e,m,t,g={}){let S=SK.pir,tx=(e.turn||0)*16,w=g.sway||0;
  // big puff
  let p=new Path2D();for(let i=0;i<13;i++){let a=PI+i/12*PI;p.addPath(ell(cos(a)*92+w*8,-92+sin(a)*92-6,46,46))}
  for(const l of [OUT]){c.lineWidth=18;c.strokeStyle=l;c.stroke(p)}c.fillStyle='#2a1714';c.fill(p);c.fill(P('M-100 -140 L100 -140 L100 -40 L-100 -40Z'));c.fill(ell(w*6,-110,96,86));
  for(let i=0;i<15;i++){let x=-100+h(i)*190+w*7,y=-220+h(i+40)*110;ln(`M${x} ${y} q10 -16 24 -6 q10 12 -4 18`,5,'#5a342a')}
  cel(ell(-100,8,17,26),S);cel(ell(100,8,17,26),S);for(const s of [-1,1]){c.lineWidth=16;c.strokeStyle=OUT;c.beginPath();c.arc(s*106,58+Math.abs(w)*3,20,0,7);c.stroke();c.lineWidth=7;c.strokeStyle='#ffd24a';c.stroke()}
  cel(P('M-98 -40 Q-94 -104 0 -106 Q94 -104 98 -40 Q104 44 56 92 Q0 132 -56 92 Q-104 44 -98 -40Z'),S);
  G(tx,0,1,0,()=>{c.fillStyle='rgba(230,60,60,.25)';c.fill(ell(-68,36,22,14));c.fill(ell(68,36,22,14));
    eyes({...e,bw:10},S,-10,42);
    if(!e.happy)for(const s of [-1,1])ln(`M${s*66} -34 l${s*17} -13 M${s*71} -22 l${s*17} -7`,6);
    G(0,62,1,0,()=>mouth({...m,gap:1},S));cel(P('M-18 32 Q-22 14 -7 14 Q0 8 7 14 Q22 14 18 32 Q0 40 -18 32Z'),S,{lw:5,d:5})});
  // headband black/white/red
  cel(P('M-101 -52 Q-98 -84 -88 -96 Q0 -124 88 -96 Q98 -84 101 -52 Q0 -86 -101 -52Z'),'#17171c',{d:8,in(){ln('M-104 -66 Q0 -100 104 -66',9,'#fff')}});
  G(98,-80,1,.3+w*.3,()=>{cel(P('M0 0 Q46 -34 58 -2 Q40 22 0 0Z'),'#e02b2b',{d:6});cel(P('M0 0 Q34 26 26 56 Q-2 44 0 0Z'),'#e02b2b',{d:6})})}
function headChf(e,m,t,g={}){let S=SK.chf,tx=(e.turn||0)*16;
  cel(ell(-106,8,22,32),S);cel(ell(106,8,22,32),S);
  cel(P('M-102 -40 Q-104 -110 0 -112 Q104 -110 102 -40 Q112 50 66 104 Q0 138 -66 104 Q-112 50 -102 -40Z'),S);
  G(tx,0,1,0,()=>{ // grey beard
    cel(P('M-112 6 Q-86 52 -62 40 Q-30 18 0 34 Q30 18 62 40 Q86 52 112 6 Q128 100 66 142 Q30 178 0 168 Q-30 178 -66 142 Q-128 100 -112 6Z'),'#8d8885',{d:15,in(){ln('M-80 80 q8 22 26 34 M80 80 q-8 22 -26 34 M-20 140 q10 12 20 0 M24 138 q8 8 18 -4',6,'#6b6664')}});
    eyes({...e,bw:20,bc:'#5d5856'},S,-14,42);for(const s of [-1,1])ln(`M${s*78} -2 l${s*16} 8 M${s*76} 12 l${s*13} 10`,5);
    G(0,72,1,0,()=>mouth(m,S));
    for(const s of [-1,1])G(0,0,[s,1],0,()=>cel(P('M2 40 Q34 28 62 50 Q72 60 84 52 Q74 80 44 70 Q18 64 2 54Z'),'#a8a29e',{lw:5,d:5}));
    cel(P('M-30 34 Q-36 8 -11 10 Q0 2 11 10 Q36 8 30 34 Q0 48 -30 34Z'),S,{lw:5,d:8})});
  // makarapa hard hat with cut-outs
  for(const s of [-1,1])G(s*82,-140,[s,1],0,()=>cel(P('M-10 24 Q50 4 44 -78 Q92 -8 34 52Z'),'#ffb400',{d:8}));
  G(0,-190,1,(g.wob||0),()=>{cel(P('M-46 24 L-60 -52 L-26 -22 L0 -76 L26 -22 L60 -52 L46 24Z'),'#ffb400',{d:8});cel(ell(0,-8,15,15),'#17171c',{lw:4,d:0})});
  cel(P('M-114 -72 Q-112 -186 0 -190 Q112 -186 114 -72Z'),'#1b1a1f',{in(){c.fillStyle='#ffb400';c.fill(P('M-20 -200 L20 -200 L28 -60 L-28 -60Z'))},hl:'rgba(255,255,255,.35)'});
  cel(P('M-124 -82 Q0 -112 124 -82 Q136 -62 124 -54 Q0 -86 -124 -54 Q-136 -62 -124 -82Z'),'#ffb400',{d:8})}
const HEAD={sun:headSun,pir:headPir,chf:headChf};
const KIT={sun:{a:'#ffd91a',b:'#1446b8',t:'#179447',w:1.22},pir:{a:'#19191f',b:'#fff',t:'#e02b2b',w:.86},chf:{a:'#ffb400',b:'#17171c',t:'#17171c',w:1.05}};
// body origin = hips. o:{e,m,hr,L:[x,y,kind,rot?],R:..,lb,rb,behind}
function person(id,o,t){let k=KIT[id],S=SK[id],w=k.w,sh=94*w;
  let arm=(s,a)=>{if(!a)return;let A=[s*sh,-176],r=limb(A,[a.x,a.y],(a.b??40)*s,id=='sun'?48:id=='pir'?34:42,S,{t:.36,col:k.a,trim:k.t});if(a.item)a.item(r);hand(a.x,a.y,a.r??r,a.k||'fist',S,a.f||1,id=='pir'?.88:1)};
  if(o.L&&o.L.back)arm(-1,o.L);if(o.R&&o.R.back)arm(1,o.R);
  cel(P(`M${-26} -226 L26 -226 L30 -180 L-30 -180Z`),S,{d:8});
  cel(P(`M${-34} -204 Q${-sh-12} -204 ${-sh-14} -160 Q${-88*w} -60 ${-(id=='sun'?122:84*w)} 10 L${id=='sun'?122:84*w} 10 Q${88*w} -60 ${sh+14} -160 Q${sh+12} -204 34 -204 Q0 -172 -34 -204Z`),k.a,{in(){
    if(id=='sun'){c.fillStyle=k.b;c.fill(P('M-200 -90 L200 -128 L200 -98 L-200 -60Z'));c.fillStyle=k.t;c.fill(P('M-200 -52 L200 -90 L200 -78 L-200 -40Z'))}
    if(id=='pir'){c.fillStyle='#fff';c.fillRect(-200,-122,400,34);c.fillStyle='#e02b2b';c.fillRect(-200,-82,400,9)}
    if(id=='chf'){c.fillStyle=k.b;for(let i=-3;i<4;i++)c.fillRect(i*44-10,-220,20,240)}}});
  ln('M-36 -205 Q0 -168 36 -205',12,k.t);
  if(id=='sun'){ln('M-46 -200 Q0 -112 46 -200',15);ln('M-46 -200 Q0 -112 46 -200',8,'#ffc93c');cel(ell(0,-142,17,17),'#ffc93c',{lw:5,d:5})}
  if(CRI[id])crest(id,CRP[id][0],CRP[id][1],CRP[id][2]/200,.04);else crest(id,...{sun:[72,-122,.46],pir:[44,-122,.42],chf:[58,-104,.46]}[id],.04);
  if(o.L&&!o.L.back&&o.L.under)arm(-1,o.L);
  G(0,-206,1,o.hr||0,()=>G(0,-104,o.hs||1,0,()=>HEAD[id](o.e,o.m,t,o.g||{})));
  if(o.L&&!o.L.back&&!o.L.under)arm(-1,o.L);if(o.R&&!o.R.back)arm(1,o.R)}
function trophy(x,y,s,r,o={}){G(x,y,s,r,()=>{let g=o.dust?'#a8936a':'#ffc928',st={sh:'rgba(120,50,0,.35)',d:12};
  for(const q of [-1,1]){let p=P(`M${q*58} -150 Q${q*122} -160 ${q*104} -102 Q${q*90} -66 ${q*40} -66`);ln(p,30);ln(p,15,g)}
  cel(P('M-14 -50 L14 -50 L20 -8 L-20 -8Z'),g,st);
  cel(P('M-72 -178 L72 -178 Q74 -60 0 -44 Q-74 -60 -72 -178Z'),g,{...st,in(){if(!o.dust){c.fillStyle='rgba(255,255,255,.65)';c.fill(P('M-50 -170 L-32 -170 Q-34 -100 -18 -72 Q-52 -96 -50 -170Z'))}}});
  cel(ell(0,-178,76,15),o.dust?'#7c6a48':'#e09a10',{d:0});
  cel(P('M-48 -10 L48 -10 L56 34 L-56 34Z'),o.dust?'#4d4038':'#33222b',{d:9});
  c.fillStyle=g;c.fillRect(-30,2,60,18);
  if(o.dust){c.save();c.globalAlpha=.95;ln('M-70 -176 L-104 -120 M-88 -148 L-60 -110 M-70 -176 L-46 -120 L-86 -92 L-104 -120 M-58 -146 L-96 -132',3.5,'#fff');ln('M50 -60 L30 -10 M50 -60 L84 -84 M36 -28 L70 -56',3.5,'#fff');c.restore();
    G(-20,-40+sin(o.t*5)*14,1,0,()=>{ln('M0 -90 L0 0',3,'#fff');ln('M-16 -6 L16 8 M-16 8 L16 -6 M-18 2 L18 2',4);cel(ell(0,2,10,10),'#2a1a1a',{lw:0,d:0});c.fillStyle='#fff';c.fill(ell(-4,2,3.4,4));c.fill(ell(4,2,3.4,4))})}
  if(o.shine){c.fillStyle='#fff';let k=o.shine;G(-42,-168,k,k*2,()=>c.fill(P('M0 -52 Q5 -5 52 0 Q5 5 0 52 Q-5 5 -52 0 Q-5 -5 0 -52Z')))}})}
function bubble(cx,cy,lines,tip,k,o={}){if(k<=0)return;let fs=o.fs||92;c.save();c.font=`${fs}px Bangers`;c.textBaseline='middle';
  let ws=lines.map(l=>c.measureText(l.replace(/\*/g,'')).width),w=Math.max(...ws)/2+58,hh=lines.length*fs*.52+40;
  c.translate(cx,cy);c.scale(k,k);let tx=(tip[0]-cx),ty=(tip[1]-cy),p=new Path2D(),bx=cl(tx*.5,-w*.55,w*.55);
  if(o.burst){let n=22;for(let i=0;i<=n*2;i++){let a=i/n*PI,r=i%2?1.02:1.3+h(i)*.1;p.lineTo(cos(a)*w*r*1.02,sin(a)*(hh*1.12)*r)}p.closePath()}else p.roundRect(-w,-hh,w*2,hh*2,62);
  let q=new Path2D(),sg=ty>0?1:-1;q.moveTo(bx-34,sg*(hh-14));q.lineTo(tx,ty);q.lineTo(bx+34,sg*(hh-14));q.closePath();
  c.lineJoin='round';c.lineWidth=18;c.strokeStyle=OUT;c.save();c.translate(10,12);c.fillStyle='rgba(40,10,20,.35)';c.fill(p);c.restore();c.stroke(p);c.stroke(q);c.fillStyle=o.bg||'#fffdf5';c.fill(p);c.fill(q);
  lines.forEach((l,i)=>{let x=-ws[i]/2,y=(i-(lines.length-1)/2)*fs*1.04+4,on=false;for(const s of l.split('*')){c.fillStyle=on?(o.hi||'#e02b2b'):(o.fg||'#24120f');c.fillText(s,x,y);x+=c.measureText(s).width;on=!on}});
  c.restore()}
function title(txt,x,y,fs,fill,k=1,r=0,font='Bangers'){if(k<=0)return;G(x,y,k,r,()=>{c.font=`${fs}px ${font}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=OUT;c.lineWidth=fs*.26;c.strokeText(txt,0,fs*.05);c.strokeText(txt,0,0);c.fillStyle=fill;c.fillText(txt,0,0)})}
// ---------- world ----------
const poolP=P('M-60 1130 Q540 1040 1140 1130 L1140 1590 Q540 1720 -60 1590Z');
let BG,BL;
function mk(w,h2,s,f){let k=document.createElement('canvas');k.width=w*s;k.height=h2*s;let old=c;c=k.getContext('2d');c.scale(s,s);f();c=old;return k}
function villa(){let g=c.createLinearGradient(0,0,0,1000);g.addColorStop(0,'#3fb4e8');g.addColorStop(.45,'#ffe0a0');g.addColorStop(.75,'#ffb65a');c.fillStyle=g;c.fillRect(-200,-200,1480,2320);
  let s=c.createRadialGradient(860,420,20,860,420,620);s.addColorStop(0,'rgba(255,255,220,1)');s.addColorStop(.16,'rgba(255,240,160,.9)');s.addColorStop(1,'rgba(255,190,80,0)');c.fillStyle=s;c.fillRect(-200,-200,1480,1400);
  const cloud=(x,y,k)=>G(x,y,k,0,()=>{let p=new Path2D();[[0,0,60],[60,-24,70],[130,-6,56],[180,10,40],[-50,14,40]].forEach(a=>p.addPath(ell(a[0],a[1],a[2],a[2]*.7)));c.fillStyle='rgba(255,250,235,.9)';c.fill(p)});cloud(150,200,1.1);cloud(640,120,.8);cloud(980,250,.7);
  // hill trees
  for(let i=0;i<9;i++){cel(ell(700+i*62,800-h(i)*50,70,76),i%2?'#5d9a3a':'#76ac3f',{lw:6})}
  // villa
  cel(P('M-60 560 L690 560 L690 990 L-60 990Z'),'#f6dfb4',{d:0});c.fillStyle='rgba(190,110,50,.25)';c.fillRect(-60,560,750,64);
  cel(P('M-90 500 L650 440 L740 548 L740 578 L-90 578Z'),'#d9703a',{in(){for(let i=0;i<20;i++)ln(`M${-90+i*44} 440 L${-100+i*46} 590`,5,'#a94a22')}});
  for(const x of [40,250,460]){cel(P(`M${x} 940 L${x} 740 Q${x+70} 620 ${x+140} 740 L${x+140} 940Z`),'#7db7c9',{lw:9,d:10,in(){c.fillStyle='rgba(255,240,180,.6)';c.fill(P(`M${x} 860 L${x+90} 680 L${x+130} 700 L${x+30} 930Z`))}});ln(`M${x+70} 684 L${x+70} 940 M${x} 760 L${x+140} 760 M${x} 850 L${x+140} 850`,7,'#fff3d8')}
  for(const x of [205,418,630]){cel(P(`M${x} 600 L${x+30} 600 L${x+30} 960 L${x} 960Z`),'#fff0d0',{lw:6,d:8});cel(P(`M${x-10} 584 h50 v22 h-50z`),'#fff0d0',{lw:6,d:0})}
  // bunting in the three fans' colours
  ln('M-20 640 Q300 760 700 610 Q900 690 1100 600',6);
  let cs=['#ffd91a','#1446b8','#19191f','#fff','#ffb400','#17171c','#e02b2b'];for(let i=0;i<17;i++){let u=i/16,x=-10+u*1100,y=x<700?640+(1-Math.pow((x-330)/360,2))*62:610+(1-Math.pow((x-900)/210,2))*38;cel(P(`M${x-22} ${y} h44 l-22 50z`),cs[i%7],{lw:5,d:6})}
  // deck
  cel(P('M-100 960 L1200 960 L1200 2100 L-100 2100Z'),'#f3d9ab',{d:0});for(let i=0;i<14;i++)ln(`M${-300+i*130} 960 L${-900+i*220} 2100`,4,'rgba(170,100,50,.45)');for(const y of [1000,1060,1660,1740,1850])ln(`M-50 ${y} L1130 ${y}`,4,'rgba(170,100,50,.4)');
  // palm
  const palm=(x,y,k)=>G(x,y,k,0,()=>{cel(P('M-22 0 Q10 -200 -20 -420 L20 -424 Q54 -200 30 0Z'),'#a8672f',{in(){for(let i=0;i<9;i++)ln(`M-40 ${-i*46-20} Q0 ${-i*46} 60 ${-i*46-20}`,5,'#6e3d18')}});
    for(const a of [-2.9,-.25,-2.3,-.85,-1.9,-1.25,.25,2.9])G(0,-424,1,a,()=>cel(P('M0 0 Q110 -90 250 20 Q200 0 180 26 Q160 0 130 20 Q110 -10 80 14 Q50 -8 0 0Z'),'#3f9a3c',{lw:6}))});palm(1010,1010,1.1);
  // pool
  cel(poolP,'#f9ecd0',{lw:30,out:'#24120f',d:0});c.lineWidth=44;c.strokeStyle='#fff1d6';c.stroke(poolP);ln(poolP,7);
  let w=c.createLinearGradient(0,1070,0,1660);w.addColorStop(0,'#1fb0e6');w.addColorStop(.5,'#1189d6');w.addColorStop(1,'#0d62b8');c.fillStyle=w;c.fill(poolP);
  // ladder
  for(const x of [70,140]){let p=P(`M${x} 1230 L${x} 1060 Q${x} 1010 ${x-34} 1020`);ln(p,30);ln(p,14,'#ffd36b')}}
function water(t){c.save();c.clip(poolP);for(let r=0;r<11;r++){let y=1110+r*52+r*r*.4,p=new Path2D();for(let i=0;i<9;i++){let x=((i*150+r*67+t*(18+r*3)+h(r*9+i)*80)%1300)-110,l=50+h(i+r*3)*60;p.moveTo(x,y+sin(t*2+i+r)*6);p.quadraticCurveTo(x+l/2,y-14+sin(t*2.4+i)*6,x+l,y+sin(t*2+i)*5)}ln(p,3+r*.55,r%3?'rgba(150,228,255,.65)':'rgba(255,255,255,.75)')}c.restore()}
function ripple(x,y,w,t){for(let i=0;i<3;i++){let k=((t*.6+i/3)%1);c.save();c.globalAlpha=(1-k)*.9;c.lineWidth=9*(1-k)+2;c.strokeStyle='#fff';c.beginPath();c.ellipse(x,y,w*(1+k*.5),w*.2*(1+k*.6),0,0,7);c.stroke();c.restore()}}
function inWater(x,y,s,f,w=170){c.save();c.beginPath();c.rect(x-900,y-2400,1800,2400);c.ellipse(x,y,w*s,30*s,0,0,PI);c.clip();f();c.restore();
  let p=new Path2D();for(let i=0;i<=24;i++){let a=i/24*2*PI,r=1+.05*sin(i*2.5+T*7);p.lineTo(x+cos(a)*w*s*r,y+sin(a)*30*s*r)}p.closePath();ln(p,12*s,'#fff');ripple(x,y,w*s,T)}
let T=0;
function cash(t,n,a=1){for(let i=0;i<n;i++){let sp=260+h(i)*200,y=((h(i+9)*2200+t*sp)%2200)-150,x=h(i+31)*1080+sin(t*2+i)*50;G(x,y,.8+h(i+5)*.5,sin(t*3+i)*.8,()=>{c.scale(1,Math.max(.18,Math.abs(cos(t*4+i*2))));if(i%4==3)cel(ell(0,0,24,24),'#ffc928',{lw:5,d:6});else cel(P('M-46 -23 h92 v46 h-92z'),'#8fce7a',{lw:5,d:5,in(){ln('M-36 -14 h72 v28 h-72z',3,'#3d7f3b');c.fillStyle='#3d7f3b';c.fill(ell(0,0,10,10))}})})}}
function float(x,y,s,t,rider){G(x,y+sin(t*2.2)*9,s,sin(t*1.7)*.03,()=>{ripple(0,60,250,t);cel(ell(0,0,250,96),'#ffd91a',{d:0});c.fillStyle='#c79208';c.fill(ell(0,-14,150,44));if(rider)rider();
  let p=new Path2D();p.ellipse(0,0,250,100,0,0,PI);p.ellipse(0,-14,150,44,0,PI,0,true);p.closePath();cel(p,'#ffd91a',{d:18,in(){c.fillStyle='#1446b8';for(const a of [-200,-70,60,190])c.fill(P(`M${a-24} -40 L${a+20} -40 L${a*1.1+26} 130 L${a*1.1-30} 130Z`));ln('M-190 26 Q-120 66 -20 72',11,'rgba(255,255,255,.8)')}})})}
function legsOver(S,col,t){for(const s of [-1,1]){let k=sin(t*4+s)*8;let f=[s*112,150+k];limb([s*56,-30],f,s*-26,50,S,{t:.45,col,trim:'#ffd91a'});G(f[0],f[1]+6,1,s*-.2,()=>{cel(P('M-34 -24 Q0 -44 34 -24 Q44 30 0 36 Q-44 30 -34 -24Z'),S,{lw:7,d:8});ln('M-18 24 v-10 M-4 28 v-11 M12 26 v-11',4);})}}
function drops(x,y,t,n,pw,s0=0){for(let i=0;i<n;i++){let a=-PI*(.12+.76*h(i+s0)),v=pw*(.45+h(i+s0+50)),X=x+cos(a)*v*t,Y=y+sin(a)*v*t+1500*t*t,sz=(10+h(i+7)*26)*(1-t*.45);if(sz<2)continue;G(X,Y,sz/20,Math.atan2(sin(a)*v+3000*t,cos(a)*v)-PI/2,()=>cel(P('M0 26 Q-20 20 -16 0 Q-10 -20 0 -34 Q10 -20 16 0 Q20 20 0 26Z'),i%4?'#7fd9ff':'#e8faff',{lw:4,d:5}))}}
function burst(t,a,b,x=540,y=900,n=20){c.fillStyle=a;c.fillRect(-200,-200,1500,2400);c.fillStyle=b;for(let i=0;i<n;i++){let q=i/n*2*PI+t*.25;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(q)*2200,y+sin(q)*2200);c.lineTo(x+cos(q+PI/n)*2200,y+sin(q+PI/n)*2200);c.fill()}
  c.save();c.globalAlpha=.22;c.fillStyle=OUT;for(let i=0;i<13;i++)for(let j=0;j<9;j++){let r=j*1.7;c.beginPath();c.arc(i*92+(j%2)*46,1920-(8-j)*-4-(8-j)*52,2+r,0,7);c.fill()}c.restore()}
// donkey, side view facing right, origin at feet centre
function donkeySide(x,y,s,t,o={}){G(x,y+(-Math.abs(sin(t*9))*14)*s,s,0,()=>{let g='#9a9aa6',d='#6d6b78';
  let leg=(lx,ph,col)=>{let a=sin(t*9+ph)*.55;let fx=lx+sin(a)*150,fy=-12-Math.max(0,cos(t*9+ph))*34;limb([lx,-190],[fx,fy],10,38,col);cel(P(`M${fx-26} ${fy-6} h50 l8 26 h-64z`),'#3a2f36',{lw:7,d:6})};
  leg(-110,PI,d);leg(130,0,d);
  let q=P(`M-200 -300 Q-270 -260 ${-255+sin(t*8)*20} -180`);ln(q,30);ln(q,14,g);cel(ell(-255+sin(t*8)*20,-168,18,30),'#3a2f36',{lw:6,d:5});
  cel(P('M-204 -290 Q-190 -350 -90 -344 Q40 -326 120 -352 Q160 -420 214 -500 L300 -440 Q250 -330 222 -240 Q200 -160 100 -164 Q-20 -140 -120 -164 Q-220 -180 -204 -290Z'),g,{d:20,in(){c.fillStyle='#d9d7dd';c.fill(ell(0,-160,170,36))}});
  cel(P('M-96 -352 Q0 -330 84 -352 L96 -262 Q0 -240 -104 -262Z'),'#e02b2b',{in(){c.fillStyle='#5b2bd6';c.fillRect(-120,-380,240,140);c.font='74px "Lilita One"';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('VAR',-4,-296)}});
  leg(-150,0,g);leg(170,PI,g);
  if(o.item)G(-6,-352,1,sin(t*9)*.08,o.item);
  G(262,-476,1,sin(t*9+1)*.07,()=>{for(const e of [[-34,-.5,d],[4,-.15,g]])G(e[0],-54,1,e[1]+sin(t*9)*.12,()=>cel(P('M-22 6 Q-40 -90 0 -150 Q40 -90 22 6Z'),e[2],{in(){c.fillStyle='#e9a6a6';c.fill(P('M-8 0 Q-18 -80 2 -120 Q20 -80 10 0Z'))}}));
    cel(P('M-70 -40 Q-40 -86 30 -70 Q90 -50 160 6 Q196 50 160 78 Q110 98 60 66 Q-10 70 -56 40 Q-84 0 -70 -40Z'),g,{in(){c.fillStyle='#e6e3e6';c.fill(ell(150,44,62,58))}});
    ln('M96 60 Q140 74 172 44',7);ln('M156 18 q8 -8 14 2',7);cel(P('M112 66 h34 v15 q-17 6 -34 0z'),'#fff',{lw:5,d:0});ln('M129 66 v17',4);
    cel(ell(30,-18,22,26),'#fff',{lw:6,d:0});c.fillStyle='#120605';c.fill(ell(36,-14,11,14));ln('M4 -52 Q28 -70 54 -46',11);
    G(-26,-70,1,-.2,()=>{cel(P('M-34 10 Q-30 -34 0 -36 Q30 -34 34 10Z'),'#2a1a1a',{lw:4,d:6})})})})}
function donkeyFront(t,o){let g='#9a9aa6'; // torso + head, origin hips
  cel(P('M-60 -210 Q-128 -190 -122 -70 L-116 20 L116 20 L122 -70 Q128 -190 60 -210Z'),g,{in(){c.fillStyle='#dcdae0';c.fill(ell(0,-40,74,130))}});
  for(const [s,col] of [[-1,'#ffc928']]){ln('M-66 -196 Q0 -96 66 -196',18);ln('M-66 -196 Q0 -96 66 -196',10,col);G(0,-128,1,0,()=>{cel(P('M-52 -26 h104 v54 h-104z'),'#5b2bd6',{lw:7,d:5});c.font='44px "Lilita One"';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('VAR',0,3)})}
  let hoof=(x,y,b,s)=>{limb([s*96,-160],[x,y],b*s,50,g);cel(ell(x,y,34,32),'#3a2f36',{lw:7,d:8})};
  trophy(208,-150+sin(t*6)*8,1,.12,{shine:.5+.5*Math.abs(sin(t*3))});hoof(200,-150+sin(t*6)*8,40,1);
  hoof(-190,-250+sin(t*6+1)*10,40,-1);
  G(-196,-290+sin(t*6+1)*10,1,-.12,()=>{cel(P('M-34 -76 L34 -76 L24 8 L-24 8Z'),'rgba(255,255,255,.75)',{lw:6,d:0});c.fillStyle='#ff8b2b';c.fill(P('M-29 -48 L29 -48 L22 3 L-22 3Z'));ln('M8 -30 L30 -122',7,'#e02b2b');cel(P('M-56 -96 Q-20 -140 20 -100Z'),'#ff4f8b',{lw:5,d:5})});
  G(0,-300,1,sin(t*3)*.05,()=>{for(const s of [-1,1])G(s*62,-96,[s,1],.32+sin(t*6)*.06,()=>cel(P('M-26 10 Q-48 -100 0 -178 Q48 -100 26 10Z'),g,{in(){c.fillStyle='#efaeb0';c.fill(P('M-10 0 Q-24 -90 0 -140 Q24 -90 10 0Z'))}}));
    let jw=(o.o||0)*50;cel(P(`M-96 -70 Q-90 -128 0 -130 Q90 -128 96 -70 Q96 0 104 70 Q104 ${150+jw} 0 ${156+jw} Q-104 ${150+jw} -104 70 Q-96 0 -96 -70Z`),g,{in(){c.fillStyle='#e9e6ea';c.fill(ell(0,92+jw*.5,112,74+jw*.5))}});
    cel(P('M-40 -118 Q-60 -170 -8 -176 Q50 -178 38 -116 Q20 -84 0 -112 Q-20 -84 -40 -118Z'),'#2a1a1a',{d:8});
    c.fillStyle=OUT;c.fill(ell(-34,54,11,15,.3));c.fill(ell(34,54,11,15,-.3));
    let oo=(o.o||0)*52,p=P(`M-66 86 Q0 102 66 86 Q60 ${140+oo} 0 ${142+oo} Q-60 ${140+oo} -66 86Z`);cel(p,'#5a0f1c',{lw:7,d:0});c.save();c.clip(p);c.fillStyle='#ef6a6f';c.fill(ell(0,146+oo,40,18+oo*.3));c.fillStyle='#fffaf0';c.fill(P(`M-80 70 H80 V112 Q0 126 -80 112Z M-80 ${122+oo} Q0 ${130+oo} 80 ${122+oo} V220 H-80Z`));ln(`M-36 80 V118 M-12 80 V120 M12 80 V120 M36 80 V118 M-36 ${126+oo} V220 M-12 ${128+oo} V220 M12 ${128+oo} V220 M36 ${126+oo} V220`,5);c.restore();
    let gy=o.g; G(0,0,1,0,()=>{for(const s of [-1,1])G(s*48,-34,1,0,()=>{if(s>0&&o.wink)ln('M-28 4 Q0 -20 28 4 M20 -4 l14 -8',10);else{cel(ell(0,0,28,32),'#fff',{lw:7,d:0});c.fillStyle='#120605';c.fill(ell(4,2,13,16));c.fillStyle='#fff';c.fill(ell(0,-5,5,5))}})});
    G(0,-32+gy,1,0,()=>{for(const s of [-1,1])G(s*50,0,[s,1],0,()=>cel(P('M-44 -30 L50 -34 Q58 36 6 40 Q-42 36 -44 -30Z'),'#15203c',{lw:8,d:0}));for(const s of [-1,1])ln(`M${s*50-22} 4 L${s*50+4} -20 M${s*50-8} 14 L${s*50+20} -16`,8,'#7fc4ff');ln('M-8 -22 L8 -22',12,'#ffc928')})})}
