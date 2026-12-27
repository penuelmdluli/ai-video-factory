// Draws the page's pictures. Run: node brand.js   ->  branding/profile.png, branding/cover.png
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');(async()=>{const here=f=>path.join(__dirname,f),b=await chromium.launch(),p=await b.newPage(),js=f=>fs.readFileSync(here('engine/'+f));
const font=n=>fs.readFileSync(require.resolve(`@fontsource/${n}/files/${n}-latin-400-normal.woff2`)).toString('base64');p.on('pageerror',e=>{throw e});
const tl=JSON.stringify({ph:[],sh:[],D:9,ep:{kind:'elephant',name:'',place:'savanna'}});
await p.setContent(`<style>@font-face{font-family:Bangers;src:url(data:font/woff2;base64,${font('bangers')})}@font-face{font-family:"Lilita One";src:url(data:font/woff2;base64,${font('lilita-one')})}</style><canvas id=k></canvas><script id=sp type=json>${tl}</script><script>${['lib','core','animals','scene'].map(f=>js(f+'.js')).join('\n')}
async function pic(w,h2,f){await document.fonts.load('20px Bangers');await document.fonts.load('20px "Lilita One"');const k=document.getElementById('k');k.width=w;k.height=h2;c=k.getContext('2d');f();return k.toDataURL('image/png').slice(22)}
const T0=1,F=(m,l,o=0)=>{let f=face('scoop',T0,m,l);f[1].o=o;return f};
const host2=(x,y,s,mic,m,l)=>scoop(x,y,s,T0,{kit:'safari',tail:0,K:{hat:'safari'},face:F(m,l,.7),L:{p:[-150,-430],k:'open',r:-1.9,b:-40},R:{p:[128,-372],b:44,r:-.8,item(){PROP.mic(150,-452,.86,.3)}}});
const profile=()=>{burst(0,'#12803a','#1f9a4a',540,560);host2(520,1500,1.78,1,'happy',[0,0])};
const pal=(k,x,y,s,m,l=[-.6,0])=>G(x,y,s,0,()=>{let[e,q]=face('animal',T0,m,l);AN[k].draw(e,q,T0,{})});
const cover=()=>{c.save();c.scale(1.4,1.4);c.translate(240,-700);scenery();c.restore();
 const y=1010;for(const[x,w]of[[1010,150],[1230,110],[1470,190],[1740,170]])shadow(x,y,w);
 pal('giraffe',1010,y-10,.92,'happy',[.5,0]);pal('elephant',1500,y-20,1.02,'smug');pal('penguin',1770,y+16,.8,'happy');host2(1240,y+24,.92,1,'happy',[0,0]);
 title('WILD NEWS',450,320,226,'#ffd21f',1,-.04);title('WITH SCOOP',445,510,150,'#fff',1,-.04);title('True animal facts. Very bad interviews.',450,650,46,'#fff',1,0,'"Lilita One"')};
</script>`);
fs.mkdirSync(here('branding'),{recursive:true});
for(const [n,w,h] of [['profile',1080,1080],['cover',1920,1080]])fs.writeFileSync(here(`branding/${n}.png`),Buffer.from(await p.evaluate(`pic(${w},${h},${n})`),'base64'));
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
