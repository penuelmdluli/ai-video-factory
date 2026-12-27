// Draws a page's pictures. Run: node brand.js phone   ->  shows/phone/branding/profile.png and cover.png
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');(async()=>{const show=process.argv[2],dir=path.join(__dirname,'shows',show),here=f=>path.join(__dirname,'engine',f),b=await chromium.launch(),p=await b.newPage();let bad=null;p.on('pageerror',e=>{bad=e});
const font=n=>fs.readFileSync(require.resolve(`@fontsource/${n}/files/${n}-latin-400-normal.woff2`)).toString('base64'),js=f=>fs.readFileSync(f,'utf8'),line=JSON.parse(js(path.join(dir,'show.json'))).about.split('. ')[0]+'.';
await p.setContent(`<style>@font-face{font-family:Bangers;src:url(data:font/woff2;base64,${font('bangers')})}@font-face{font-family:"Lilita One";src:url(data:font/woff2;base64,${font('lilita-one')})}</style><canvas id=k></canvas><script id=sp type=json>{"ph":[],"sh":[],"D":9}</script><script>${[here('lib.js'),here('core.js'),path.join(dir,'cast.js'),here('scene.js')].map(js).join('\n')}
async function pic(w,h2,f){await document.fonts.load('20px Bangers');await document.fonts.load('20px "Lilita One"');const k=document.getElementById('k');k.width=w;k.height=h2;c=k.getContext('2d');f();return k.toDataURL('image/png').slice(22)}
const profile=()=>{burst(0,...SHOW.burst,540,560);const w=SHOW.end[0],C=CAST[w],s=Math.min(2.1,900/(C.h+140),330/C.w);actor(w,540,560+(62+C.h/2)*s,s,1,{mood:'happy',act:'jump',k:1})};
const cover=()=>{c.save();c.scale(1.4,1.4);c.translate(240,-760);SETS[Object.keys(SETS)[0]]();c.restore();const who=Object.keys(CAST).filter(w=>w!='boss');c.fillStyle='rgba(20,10,30,.18)';c.fillRect(0,0,1920,1080);
 who.forEach((w,i)=>actor(w,190+i*1540/(who.length-1),985,Math.min(.95,390/(CAST[w].h+62)),1,{mood:['happy','smug','happy','shock','happy','smug'][i],act:i%2?'':'jump',k:1}));
 title(SHOW.title.join(' '),960,230,230,'#ffd21f',1,-.03);title(${JSON.stringify(line)},960,415,58,'#fff',1,0,'"Lilita One"')};
</script>`);
fs.mkdirSync(path.join(dir,'branding'),{recursive:true});for(const [n,w,h] of [['profile',1080,1080],['cover',1920,1080]])fs.writeFileSync(path.join(dir,`branding/${n}.png`),Buffer.from(await p.evaluate(`pic(${w},${h},${n})`),'base64'));
await b.close();if(bad)throw bad})().catch(e=>{console.error(e);process.exit(1)})
