// Shirt crests. If crests/<id>.png exists (sun, pir, chf) it is used; delete or replace that file to swap a crest.
// Without the file, the original hand-drawn emblem below is used instead.
const CRI={};async function loadCrests(o){for(const k in o){const i=new Image();i.src='data:image/png;base64,'+o[k];await i.decode();CRI[k]=i}}
// size and place of each picture on the shirt: [x, y, width]
const CRP={sun:[40,-108,140],pir:[32,-108,104],chf:[46,-84,114]};
const SH='M0 -100 Q44 -92 84 -104 Q100 10 66 62 Q40 98 0 118 Q-40 98 -66 62 Q-100 10 -84 -104 Q-44 -92 0 -100Z',SHI='M0 -82 Q38 -75 70 -84 Q82 6 54 50 Q32 82 0 98 Q-32 82 -54 50 Q-82 6 -70 -84 Q-38 -75 0 -82Z';
function star(x,y,r,f){let p=new Path2D();for(let i=0;i<10;i++){let a=-PI/2+i*PI/5,q=i%2?r*.45:r;p.lineTo(x+cos(a)*q,y+sin(a)*q)}p.closePath();cel(p,f,{lw:4,d:0})}
function crest(id,x,y,s,r=0){const im=CRI[id];if(im){const w=s*200,h=w*im.height/im.width;G(x,y,1,r,()=>{c.imageSmoothingQuality='high';c.drawImage(im,-w/2,-h/2,w,h)});return}G(x,y,s,r,()=>{let tx=(t,yy,f,col)=>{c.font=`${f}px "Lilita One"`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,0,yy)};
 if(id=='sun'){ // Bra Cash: rising sun in shades over a pile of coins
  cel(P(SH),'#1446b8',{lw:9,d:8});let p=P(SHI);cel(p,'#179447',{lw:4,d:0,in(){}});c.save();c.clip(p);for(let i=0;i<9;i++){let a=PI+i*PI/8;c.fillStyle='#ffd91a';c.beginPath();c.moveTo(0,10);c.lineTo(cos(a-.11)*150,10+sin(a-.11)*150);c.lineTo(cos(a+.11)*150,10+sin(a+.11)*150);c.fill()}
  cel(ell(0,8,46,46),'#ffd91a',{lw:6,d:7});for(const q of[-1,1])cel(P(`M${q*4} -12 L${q*42} -14 Q${q*42} 14 ${q*22} 14 Q${q*5} 14 ${q*4} -12Z`),'#15203c',{lw:3,d:0});ln('M-20 26 Q0 42 20 26',6);
  for(const [a,b] of [[-40,66],[0,60],[40,66],[-20,82],[20,82]])cel(ell(a,b,21,13),'#ffb400',{lw:5,d:4});c.restore()}
 else if(id=='pir'){ // Zinzi: the cannonball splash with a hair bow
  cel(P(SH),'#fff',{lw:9,d:8});let p=P(SHI);cel(p,'#19191f',{lw:4,d:0});c.save();c.clip(p);
  cel(P('M-90 40 Q-64 30 -60 -22 Q-40 6 -34 14 Q-24 -30 0 -20 Q24 -30 34 14 Q40 6 60 -22 Q64 30 90 40 L90 120 L-90 120Z'),'#4cc4f5',{lw:5,d:6});c.restore();
  cel(ell(0,4,38,38),'#3a3a46',{lw:6,d:9});c.fillStyle='#fff';c.fill(ell(-13,-9,9,6,-.6));
  for(const q of[-1,1])cel(P(`M0 -40 L${q*34} -60 L${q*34} -24Z`),'#e02b2b',{lw:5,d:4});cel(ell(0,-41,9,9),'#e02b2b',{lw:5,d:0});star(0,66,17,'#fff')}
 else if(id=='chf'){ // Malume: horned makarapa over crossed vuvuzelas
  cel(P(SH),'#17171c',{lw:9,d:8,out:'#fff3d0'});let p=P(SHI);cel(p,'#ffb400',{lw:4,d:0});
  for(const q of[-1,1])G(0,34,1,q*.85,()=>cel(P('M-5 -50 L5 -50 L9 34 L21 56 L-21 56 L-9 34Z'),q>0?'#e02b2b':'#fff',{lw:5,d:4}));
  for(const q of[-1,1])cel(P(`M${q*36} 2 Q${q*66} -8 ${q*56} -52 Q${q*34} -34 ${q*26} -16Z`),'#fff3d0',{lw:5,d:4});
  cel(P('M-42 8 Q-42 -48 0 -50 Q42 -48 42 8Z'),'#17171c',{lw:5,d:6,hl:'rgba(255,255,255,.4)'});c.fillStyle='#ffb400';c.fillRect(-7,-48,14,54);cel(P('M-50 4 Q0 -10 50 4 L50 18 Q0 4 -50 18Z'),'#e02b2b',{lw:5,d:0});star(0,-64,13,'#fff')}
 else{ // VAR the donkey: screen with ears and a horseshoe
  cel(P(SH),'#ffd91a',{lw:9,d:8});cel(P(SHI),'#5b2bd6',{lw:4,d:0});for(const q of[-1,1])cel(P(`M${q*10} -34 Q${q*16} -76 ${q*36} -72 Q${q*42} -48 ${q*30} -32Z`),'#9a9aa6',{lw:5,d:4});
  cel(P('M-52 -36 h104 v62 h-104z'),'#17171c',{lw:5,d:0});tx('VAR',-3,46,'#fff');ln('M-22 46 Q-26 82 0 84 Q26 82 22 46',19);ln('M-22 46 Q-26 82 0 84 Q26 82 22 46',9,'#ffc928')}
})}
