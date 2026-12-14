/* Stonkzz shared footer: STONKZZ drawn in candlesticks that react to the pointer or a finger.
   Fills every .sf-candles box. Moved from footer-lab option 3. Draws only while on screen. */
(function(){
  const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const G=[37,224,101],R=[255,71,71];
  function start(cw){
    const cv=document.createElement("canvas");cv.setAttribute("role","img");cv.setAttribute("aria-label","Stonkzz, drawn in candlesticks");
    cw.appendChild(cv);const ctx=cv.getContext("2d");
    let W=0,H=0,dpr=1,candles=[],raf=0,vis=false,t0=performance.now();
    const ptr={x:-1e4,y:-1e4,on:false};
    function build(){
      const w=cw.clientWidth;if(!w)return;
      dpr=Math.min(2,window.devicePixelRatio||1);
      W=w;const pad=W<560?22:40;
      const o=document.createElement("canvas");let c=o.getContext("2d");
      const lines=W<560?["STON","KZZ"]:["STONKZZ"],F=n=>`800 ${n}px "Bricolage Grotesque",sans-serif`;
      let fs=200;c.font=F(fs);
      const widest=Math.max(...lines.map(l=>c.measureText(l).width));fs*=W*.995/widest;c.font=F(fs);
      const m=c.measureText("STONKZZ"),asc=m.actualBoundingBoxAscent,gap=asc*.3;
      H=Math.round(asc*lines.length+gap*(lines.length-1)+pad*2);
      cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+"px";
      o.width=W;o.height=H;c=o.getContext("2d");c.font=F(fs);c.fillStyle="#fff";c.textBaseline="alphabetic";
      lines.forEach((l,i)=>c.fillText(l,lines.length>1?0:(W-c.measureText(l).width)/2,pad+asc*(i+1)+gap*i));
      const img=c.getImageData(0,0,W,H).data;
      const step=W<560?5:W<900?6:8,bw=Math.max(2.4,Math.round(step*.62*10)/10);
      candles=[];let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
      for(let x=Math.floor(step/2);x<W;x+=step){
        let run=null;
        for(let y=0;y<=H;y++){
          const a=y<H?img[(y*W+x)*4+3]:0;
          if(a>120&&!run)run={y0:y};
          else if(a<=120&&run){
            const y1=y;if(y1-run.y0>2){
              candles.push({x,y0:run.y0,y1,bw,wt:2+rnd()*Math.min(step*2.2,(y1-run.y0)*.5),wb:2+rnd()*Math.min(step*2.2,(y1-run.y0)*.5),
                off:0,v:0,heat:0,ph:rnd()*6.28,up:rnd()>.3});
            }run=null;
          }
        }
      }
    }
    function draw(t){
      raf=0;if(!vis)return;
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
      const time=(t-t0)/1000,rad=Math.max(60,W*.09);
      for(const k of candles){
        const cy=(k.y0+k.y1)/2;
        const idle=RM?0:Math.sin(time*1.3+k.x*.012+k.ph*.15)*2.2;
        let f=0;
        if(ptr.on){const dx=k.x-ptr.x,dy=cy-ptr.y,d=Math.hypot(dx,dy*.7);if(d<rad){const s=1-d/rad;f=(dy>=0?1:-1)*s*s*H*.03;}}
        k.v+=(-k.off*.09)+f;k.v*=.78;k.off=Math.max(-H*.16,Math.min(H*.16,k.off+k.v));
        k.heat=lerp(k.heat,Math.max(-1,Math.min(1,k.v*.25)),.25);
        const y=k.off+idle;
        const mix=Math.max(-1,Math.min(1,(k.up?1:-1)*.6-k.heat*1.6)),a=(mix+1)/2;
        ctx.fillStyle=`rgb(${Math.round(lerp(R[0],G[0],a))},${Math.round(lerp(R[1],G[1],a))},${Math.round(lerp(R[2],G[2],a))})`;
        const stretch=Math.min(26,Math.abs(k.v)*3);
        ctx.fillRect(k.x-.5,k.y0+y-k.wt-stretch*.5,1,k.y1-k.y0+k.wt+k.wb+stretch);
        ctx.globalAlpha=.92;ctx.fillRect(k.x-k.bw/2,k.y0+y,k.bw,k.y1-k.y0);ctx.globalAlpha=1;
      }
      raf=requestAnimationFrame(draw);
    }
    const wake=()=>{if(!raf&&W&&vis)raf=requestAnimationFrame(draw)};
    new IntersectionObserver(es=>{vis=es[es.length-1].isIntersecting;wake();}).observe(cw);
    const move=e=>{const r=cv.getBoundingClientRect();ptr.x=e.clientX-r.left;ptr.y=e.clientY-r.top;ptr.on=true;wake();};
    const leave=()=>{ptr.on=false;ptr.x=ptr.y=-1e4;};
    cw.addEventListener("pointermove",move);cw.addEventListener("pointerdown",move);
    cw.addEventListener("pointerleave",leave);cw.addEventListener("pointerup",e=>{if(e.pointerType!=="mouse")leave()});cw.addEventListener("pointercancel",leave);
    let lw=0;const rs=()=>{if(cw.clientWidth===lw)return;lw=cw.clientWidth;build();wake();};
    (document.fonts?document.fonts.load('800 100px "Bricolage Grotesque"'):Promise.resolve()).then(()=>{rs();new ResizeObserver(rs).observe(cw);});
  }
  const go=()=>document.querySelectorAll(".sf-candles").forEach(start);
  document.readyState==="loading"?document.addEventListener("DOMContentLoaded",go):go();
})();
