// Renders the pictures the WebGL sheet uses: the top and the foot of every page, at each of the three page widths.
// Run after any change to the page content or styling, with the site served on :8822 from the repo root:
//   python3 -m http.server 8822   then   NODE_PATH=$(npm root -g) node paper/tools/gl-shots.js
const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
const OUT=require('path').join(__dirname,'../assets/gl/'),TMP=require('os').tmpdir()+'/gl-png/';
const SETS={p:{W:390,S:1100,px:2},m:{W:720,S:1400,px:1.5},d:{W:980,S:1500,px:1.5}};
(async()=>{
  fs.mkdirSync(OUT,{recursive:true});fs.mkdirSync(TMP,{recursive:true});
  const b=await chromium.launch();const info={};
  for(const[s,c]of Object.entries(SETS)){
    const ctx=await b.newContext({viewport:{width:c.W,height:c.S+200},deviceScaleFactor:c.px});
    const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
    await p.goto('http://localhost:8822/paper/gl.html?shot='+s);
    await p.waitForFunction(()=>window.__gl&&window.__gl.ready);
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;})));});
    await p.waitForTimeout(500);
    const n=await p.evaluate(()=>window.__gl.faces.length);info[s]=[];
    for(let i=0;i<n;i++){
      const H=await p.evaluate(i=>window.__gl.faces[i].offsetHeight,i);const sh=Math.min(c.S,H);info[s].push(H);
      for(const part of ['t','b']){
        if((part==='b'&&i===n-1))continue;
        const r=await p.evaluate(([i,part,sh])=>{const f=window.__gl.faces[i];let r=f.getBoundingClientRect();
          scrollTo(0,scrollY+(part==='t'?r.top:r.bottom-sh)-40);r=f.getBoundingClientRect();return{x:r.left,y:part==='t'?r.top:r.bottom-sh,w:r.width};},[i,part,sh]);
        await p.waitForTimeout(120);
        const f=`${s}-${i}${part}`;
        await p.screenshot({path:TMP+f+'.png',clip:{x:r.x,y:r.y,width:r.w,height:sh}});
      }
    }
    if(errs.length)console.log(s,'ERRORS',errs);
    await ctx.close();
  }
  await b.close();
  execFileSync('python3',['-c',`
import glob,os
from PIL import Image
t=0
for f in sorted(glob.glob('${TMP}*.png')):
    o='${OUT}'+os.path.basename(f)[:-4]+'.webp'
    Image.open(f).convert('RGB').save(o,'WEBP',quality=74,method=6)
    t+=os.path.getsize(o)
print('webp total',round(t/1e6,2),'MB')
`],{stdio:'inherit'});
  console.log(JSON.stringify(info));
})();
