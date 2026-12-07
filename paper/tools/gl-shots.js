// Makes the pictures the WebGL paper (gl.html) draws its sheets from: every page, at each of the three
// page widths, cut into tiles, plus assets/gl/pages.json. Run it after any change to page content or styling:
//   (from the repo root)  python3 -m http.server 8822   then   NODE_PATH=$(npm root -g) node paper/tools/gl-shots.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');const {execFileSync}=require('child_process');
const OUT=path.join(__dirname,'../assets/gl/'),TMP=path.join(os.tmpdir(),'gl-png/');
const SETS={p:{vw:402,px:1.5},m:{vw:768,px:1.5},d:{vw:1440,px:1.5}},TILE=2048;
(async()=>{
  fs.mkdirSync(OUT,{recursive:true});fs.rmSync(TMP,{recursive:true,force:true});fs.mkdirSync(TMP,{recursive:true});
  const b=await chromium.launch();const man={v:Date.now()};
  for(const[s,c]of Object.entries(SETS)){
    let ctx=await b.newContext({viewport:{width:c.vw,height:900},deviceScaleFactor:c.px});let p=await ctx.newPage();
    const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto('http://localhost:8822/paper/gl.html?shot='+s);
    await p.waitForFunction(()=>window.__gl&&window.__gl.ready);
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;})));});
    const PH=await p.evaluate(()=>__gl.PH),PW=await p.evaluate(()=>__gl.PW),n=await p.evaluate(()=>__gl.faces.length);
    await p.setViewportSize({width:c.vw,height:PH+60});await p.waitForTimeout(600);
    const PH2=await p.evaluate(()=>__gl.PH);if(PH2!==PH)console.log('warning: page height moved',PH,PH2);
    man[s]={PW,PH,px:c.px,tile:TILE,tiles:[],v:man.v};
    for(let i=0;i<n;i++){
      const r=await p.evaluate(i=>{const f=__gl.faces[i];f.scrollIntoView();const r=f.getBoundingClientRect();return{x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height};},i);
      await p.waitForTimeout(100);
      await p.screenshot({path:`${TMP}${s}-${i}.png`,fullPage:true,clip:{x:r.x,y:r.y,width:r.w,height:r.h}});
    }
    if(errs.length)console.log(s,'ERRORS',errs);
    await ctx.close();
  }
  await b.close();
  const res=execFileSync('python3',['-c',`
import glob,os,json
from PIL import Image
T=${TILE};out={}
for f in sorted(glob.glob('${TMP}*.png')):
    n=os.path.basename(f)[:-4];im=Image.open(f).convert('RGB');k=0
    for y in range(0,im.size[1],T):
        im.crop((0,y,im.size[0],min(im.size[1],y+T))).save('${OUT}'+n+'-'+str(k)+'.webp','WEBP',quality=80,method=6);k+=1
    out[n]=k
print(json.dumps(out))
`]).toString();
  const cnt=JSON.parse(res);
  for(const s of Object.keys(SETS)){let i=0;while(cnt[`${s}-${i}`]){man[s].tiles.push(cnt[`${s}-${i}`]);i++;}}
  fs.writeFileSync(OUT+'pages.json',JSON.stringify(man));
  console.log(JSON.stringify(man));
  let t=0;for(const f of fs.readdirSync(OUT))t+=fs.statSync(OUT+f).size;console.log('total',(t/1e6).toFixed(2),'MB');
})();
