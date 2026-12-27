// node shoot.js <workdir> all | node shoot.js <workdir> still 1.2 5.0
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os');
(async()=>{const [W,mode,...ts]=process.argv.slice(2),here=f=>path.join(__dirname,f),b=await chromium.launch();
const f64=p=>fs.readFileSync(p).toString('base64'),CR={};for(const f of fs.existsSync(here('logos'))?fs.readdirSync(here('logos')):[])CR[f.slice(0,-4)]=f64(here('logos/'+f));
const font=n=>f64(require.resolve(`@fontsource/${n}/files/${n}-latin-400-normal.woff2`)),js=f=>fs.readFileSync(here(f)),tl=fs.readFileSync(path.join(W,'timeline.json'),'utf8');
const html=`<style>@font-face{font-family:Bangers;src:url(data:font/woff2;base64,${font('bangers')})}@font-face{font-family:"Lilita One";src:url(data:font/woff2;base64,${font('lilita-one')})}</style><canvas id=k width=1080 height=1920></canvas><script id=sp type=json>${tl.replace(/</g,'\\u003c')}</script><script>${js('lib.js')}\n${js('cast.js')}\n${js('stage.js')}\n${js('scenes.js')}
async function init(){await loadLogos(${JSON.stringify(CR)});await document.fonts.load('20px Bangers');await document.fonts.load('20px "Lilita One"');c=document.getElementById('k').getContext('2d')}
function shot(t,q){render(t);return document.getElementById('k').toDataURL('image/jpeg',q).slice(23)}</script>`;
let bad=null;const open=async()=>{const p=await b.newPage();p.on('pageerror',e=>{bad=e});await p.setContent(html);await p.evaluate('init()');return p};
const save=async(p,t,q,f)=>fs.writeFileSync(path.join(W,f),Buffer.from(await p.evaluate(`shot(${t},${q})`),'base64'));
if(mode=='still'){const p=await open();for(const t of ts)await save(p,+t,.8,`still_${t}.jpg`)}
else{const N=Math.floor(JSON.parse(tl).D*30);fs.rmSync(path.join(W,'fr'),{recursive:true,force:true});fs.mkdirSync(path.join(W,'fr'));let i=0;const ps=await Promise.all(Array.from({length:Math.min(4,os.cpus().length)},open));
await Promise.all(ps.map(async p=>{while(i<N){const k=i++;await save(p,k/30+.001,.93,`fr/${String(k).padStart(5,'0')}.jpg`)}}))}
await b.close();if(bad)throw bad})().catch(e=>{console.error(e);process.exit(1)})
