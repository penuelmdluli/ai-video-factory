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
function bubble(cx,cy,lines,tip,k,o={}){if(k<=0)return;let fs=o.fs||92;c.save();c.font=`${fs}px Bangers`;c.textBaseline='middle';
  let ws=lines.map(l=>c.measureText(l.replace(/\*/g,'')).width),w=Math.max(...ws)/2+58,hh=lines.length*fs*.52+40;
  c.translate(cx,cy);c.scale(k,k);let tx=(tip[0]-cx),ty=(tip[1]-cy),p=new Path2D(),bx=cl(tx*.5,-w*.55,w*.55);
  if(o.burst){let n=22;for(let i=0;i<=n*2;i++){let a=i/n*PI,r=i%2?1.02:1.3+h(i)*.1;p.lineTo(cos(a)*w*r*1.02,sin(a)*(hh*1.12)*r)}p.closePath()}else p.roundRect(-w,-hh,w*2,hh*2,62);
  let q=new Path2D(),sg=ty>0?1:-1;q.moveTo(bx-34,sg*(hh-14));q.lineTo(tx,ty);q.lineTo(bx+34,sg*(hh-14));q.closePath();
  c.lineJoin='round';c.lineWidth=18;c.strokeStyle=OUT;c.save();c.translate(10,12);c.fillStyle='rgba(40,10,20,.35)';c.fill(p);c.restore();c.stroke(p);c.stroke(q);c.fillStyle=o.bg||'#fffdf5';c.fill(p);c.fill(q);
  lines.forEach((l,i)=>{let x=-ws[i]/2,y=(i-(lines.length-1)/2)*fs*1.04+4,on=false;for(const s of l.split('*')){c.fillStyle=on?(o.hi||'#e02b2b'):(o.fg||'#24120f');c.fillText(s,x,y);x+=c.measureText(s).width;on=!on}});
  c.restore()}
function title(txt,x,y,fs,fill,k=1,r=0,font='Bangers'){if(k<=0)return;G(x,y,k,r,()=>{c.font=`${fs}px ${font}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=OUT;c.lineWidth=fs*.26;c.strokeText(txt,0,fs*.05);c.strokeText(txt,0,0);c.fillStyle=fill;c.fillText(txt,0,0)})}
function mk(w,h2,s,f){let k=document.createElement('canvas');k.width=w*s;k.height=h2*s;let old=c;c=k.getContext('2d');c.scale(s,s);f();c=old;return k}
function burst(t,a,b,x=540,y=900,n=20){c.fillStyle=a;c.fillRect(-200,-200,1500,2400);c.fillStyle=b;for(let i=0;i<n;i++){let q=i/n*2*PI+t*.25;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(q)*2200,y+sin(q)*2200);c.lineTo(x+cos(q+PI/n)*2200,y+sin(q+PI/n)*2200);c.fill()}
  c.save();c.globalAlpha=.22;c.fillStyle=OUT;for(let i=0;i<13;i++)for(let j=0;j<9;j++){let r=j*1.7;c.beginPath();c.arc(i*92+(j%2)*46,1920-(8-j)*-4-(8-j)*52,2+r,0,7);c.fill()}c.restore()}
