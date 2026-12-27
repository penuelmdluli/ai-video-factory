// Shared by every show: who is talking, the camera, faces and the speech bubble. CAST and SETS come from the show's own file.
const TL=JSON.parse(document.getElementById('sp').textContent),EP=TL.ep||{};
function talk(w,t){for(const p of TL.ph)if(p.w==w&&t>=p.a&&t<p.b){let x=(t-p.a)*30,i=Math.floor(x),e=p.env;return lerp(e[i]||0,e[i+1]||0,x-i)}return 0}
const says=(w,t)=>TL.ph.some(p=>p.w==w&&t>=p.a-.05&&t<p.b+.08);
const blink=(t,s)=>((t+s)%2.9)<.1?1:0;
function cam(x,y,z,f){c.save();c.translate(540,960);c.scale(z,z);c.translate(-x,-y);f();c.restore()}
const S2=(x,y,cx,cy,z)=>[540+(x-cx)*z,960+(y-cy)*z];
const rr=(x,y,w,h2,r)=>{let p=new Path2D();p.roundRect(x,y,w,h2,r);return p};
const txt=(s,x,y,fs,col,max,font='Lilita One')=>{c.font=`${fs}px "${font}"`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;max?c.fillText(s,x,y,max):c.fillText(s,x,y)};
const shadow=(x,y,w)=>{c.fillStyle='rgba(30,10,20,.28)';c.fill(ell(x,y,w,w*.17))};
const sweat=(x,y,t)=>{for(let i=0;i<2;i++){let k=(t*.9+i/2)%1;c.globalAlpha=1-k*.6;G(x+i*22,y+k*70,.8,0,()=>cel(P('M0 26 Q-20 20 -16 0 Q-10 -20 0 -34 Q10 -20 16 0 Q20 20 0 26Z'),'#7fd9ff',{lw:5,d:4}));c.globalAlpha=1}};
const heart=(x,y,s)=>G(x,y,s,0,()=>cel(P('M0 34 Q-50 -4 -28 -30 Q-8 -44 0 -18 Q8 -44 28 -30 Q50 -4 0 34Z'),'#ff4f6a',{lw:8,d:6}));
function face(w,t,mood,look=[0,0]){let o=talk(w,t),b=blink(t,w.length*1.3),e={look,turn:look[0]*.5,lid:b,brow:0,raise:.35},m={o,s:.6};
 if(mood=='shock'){e.wide=1;e.raise=.9;m={o:Math.max(.5,o),s:-.2,w:30}}if(mood=='angry'){e.brow=.95;e.raise=0;m.s=-.6}if(mood=='sad'){e.brow=-.8;e.raise=.3;m.s=-.6}if(mood=='guilty'){e.brow=-.6;e.raise=.5;m.s=-.3}
 if(mood=='calm')m.s=.05;if(mood=='happy'){e.raise=.8;m.s=1}if(mood=='smug'){e.lid=b||.4;e.raise=.5;e.one=1;m.s=1}if(mood=='sus'){e.lid=b||.35;e.brow=.3;e.one=1;m.s=-.3}return[e,m]}
function say(t,cx,y,tip){let p=null;for(const q of TL.ph)if(t>=q.a-.06&&t<q.b+.22)p=q;if(!p)return;let next=TL.ph[TL.ph.indexOf(p)+1];if(next&&t>=next.a-.06)return;
 let ws=p.show.split(' '),tot=p.show.length,n=Math.min(3,Math.max(1,Math.ceil(tot/15))),target=tot/n,ls=[[]],k=0,acc=0;
 for(const w of ws){if(k>0&&k+w.length*.6>target&&ls.length<n){ls.push([]);k=0}ls[ls.length-1].push(w);k+=w.length+1}
 let u=(t-p.a)/(p.b-p.a)*tot,mx=Math.max(...ls.map(l=>l.join(' ').length)),fs=Math.min(112,1560/mx),W1=[CAST[p.w].name,CAST[p.w].tag||CAST[p.w].col,"#fff"];
 let out=ls.map(l=>l.map(w=>{let on=u>=acc-1&&u<acc+w.length+.5&&t<p.b;acc+=w.length+1;return on?`*${w}*`:w}).join(' ')),z=pop((t-p.a+.06)*1.6),hh=ls.length*fs*.52+40;
 c.font=`${fs}px Bangers`;c.textAlign='left';let half=Math.max(...out.map(l=>c.measureText(l.replace(/\*/g,'')).width))/2+58;cx=cl(cx,half+30,1050-half);
 bubble(cx,y,out,tip,z,{fs,hi:W1[1]});if(z>0)G(cx,y,z,0,()=>{c.font='54px "Lilita One"';let w=c.measureText(W1[0]).width/2+30;cel(rr(-half+30,-hh-44,w*2,76,20),W1[1],{lw:8,d:7});txt(W1[0],-half+30+w,-hh-4,54,W1[2])})}
