/* The Idli Index: Personal Finance, Module 3 (Inflation and Time Value).
   Price is right: drag a coin on the kit's guess rail, lock it, and the hanging tag runs the years until the true number
   slides in. Four rounds: a price rising, idle cash shrinking, money paid later, and an FD that only keeps pace with
   inflation. Lesson mode then asks the module's quiz questions. Rounds, numbers and words are in content.js. */
(function(){
'use strict';
const CSS = `
.g-idli{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;overflow:auto;margin:0 -4px;padding:0 4px}
.g-idli .top{display:flex;align-items:flex-end;gap:16px}
.g-idli .top .rnd{flex:1;min-width:0}
.g-idli .top .rnd small{display:block;font-size:.7rem;letter-spacing:.07em;color:var(--ink-3);text-transform:uppercase;font-weight:600}
.g-idli .top .rnd b{display:block;font-family:var(--display);font-weight:700;font-size:1.05rem}
.g-idli .top .sz-stat b{font-size:1.25rem}
.g-idli .segs{display:flex;gap:4px}
.g-idli .segs i{flex:1;height:6px;border-radius:3px;background:var(--line);transition:background .3s}
.g-idli .segs i.now{background:var(--ink-3)}.g-idli .segs i.hit{background:var(--up)}.g-idli .segs i.near{background:var(--foil)}.g-idli .segs i.miss{background:var(--down)}
.g-idli .hero{position:relative;flex:1 1 170px;min-height:130px;max-height:260px;border:1px solid var(--line-2);border-radius:14px;background:radial-gradient(120% 90% at 30% 60%,var(--paper-hi),var(--paper-lo));overflow:hidden}
.g-idli .hero::after{content:"";position:absolute;inset:5px;border:1px solid var(--line);border-radius:10px;pointer-events:none}
.g-idli .hero canvas.gl{position:absolute;left:0;top:0;width:60%;height:100%;display:block}
.g-idli .hero canvas.ros{position:absolute;left:-40px;top:-30px;width:300px;height:300px;opacity:.35;pointer-events:none}
.g-idli .hero .pic{position:absolute;left:4%;top:50%;transform:translateY(-50%);width:46%;height:78%;object-fit:contain;display:none}
.g-idli .hero.art canvas.gl,.g-idli .hero.art .loading{display:none}
.g-idli .hero.art .pic{display:block}
.g-idli .hero.flat canvas.gl{display:none}
.g-idli .string{position:absolute;top:0;right:calc(6% + 75px);width:1.5px;height:24px;background:var(--ink-3)}
.g-idli .tag{position:absolute;right:6%;top:22px;width:150px;transform-origin:50% 0;animation:idliSway 4s ease-in-out infinite;filter:drop-shadow(0 10px 14px rgba(0,0,0,.18))}
.g-idli .tag .body{background:var(--paper-ink);border:1px solid var(--line-2);clip-path:polygon(50% 0,100% 22px,100% 100%,0 100%,0 22px);padding:28px 10px 10px;text-align:center;position:relative}
.g-idli .tag .body::before{content:"";position:absolute;left:50%;top:9px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:var(--paper-lo);box-shadow:inset 0 0 0 1.5px var(--ink-3)}
.g-idli .tag small{display:block;font-size:.7rem;line-height:1.2;color:var(--ink-2);min-height:2.4em}
.g-idli .tag b{display:block;font-family:var(--money);font-weight:400;font-size:1.7rem;line-height:1.05;margin-top:4px;color:var(--ink);font-variant-numeric:tabular-nums}
.g-idli .tag b.up{color:var(--down)}
.g-idli .tag b.down{color:var(--down)}
.g-idli .tag b.flat{color:var(--ink)}
.g-idli .tag .sub{font-size:.72rem;color:var(--ink-3);margin-top:2px;min-height:1em}
.g-idli .tag .yr{font-size:.74rem;color:var(--ink-3);margin-top:2px;font-weight:600}
.g-idli .tag.pulse b{animation:idliPulse .18s ease-out}
@keyframes idliSway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes idliPulse{50%{transform:scale(1.08)}}
.g-idli .loading{position:absolute;left:24%;top:50%;transform:translate(-50%,-50%);font-size:.8rem;color:var(--ink-3)}
.g-idli .q{font-size:1.02rem;line-height:1.38;margin:0;font-weight:500;text-wrap:pretty}
.g-idli .readout{display:flex;align-items:baseline;gap:10px}
.g-idli .readout small{font-size:.8rem;color:var(--ink-3)}
.g-idli .readout b{font-family:var(--money);font-weight:400;font-size:2.2rem;line-height:1;color:var(--gold);text-shadow:var(--glow-gold);font-variant-numeric:tabular-nums}
.g-idli .act{display:flex;gap:10px}
.g-idli .act .sz-btn{flex:1}
.g-idli .msg{margin:0;font-size:.94rem;line-height:1.4;color:var(--ink-2);min-height:2.8em}
.g-idli .msg.good b{color:var(--up)}.g-idli .msg.bad b{color:var(--down)}
@media (max-height:700px){.g-idli .q{font-size:.95rem}.g-idli .readout b{font-size:1.8rem}.g-idli .hero{flex-basis:130px}}
@media (min-width:700px){.g-idli .tag{width:170px}.g-idli .string{right:calc(6% + 85px)}}
`;
function injectCSS(){ if(document.getElementById('css-g-idli')) return; const s=document.createElement('style'); s.id='css-g-idli'; s.textContent=CSS; document.head.append(s); }

/* three.js + the plate, loaded once */
let PLATE=null;
function loadPlate(){
  if(!PLATE){
    PLATE=(async()=>{
      if(document.readyState==='loading') await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
      const THREE=await import('three');
      const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
      const {RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js');
      const glbUrl=await SZ.glb('idli'); const gltf=await new Promise((res,rej)=>new GLTFLoader().load(glbUrl,res,undefined,rej));
      gltf.scene.traverse(o=>{ if(o.isMesh&&o.material){ const m=o.material; if('metalness' in m){ m.metalness=Math.min(m.metalness,.35); m.roughness=Math.max(m.roughness??.5,.35); } m.envMapIntensity=1.25; } });
      return {THREE,RoomEnvironment,scene:gltf.scene};
    })();
    PLATE.catch(()=>{ PLATE=null; });
  }
  return PLATE;
}
function webglOK(){ try{ const c=document.createElement('canvas'); return !!(c.getContext('webgl2')||c.getContext('webgl')); }catch(e){ return false; } }
const money=v=>{ const a=Math.abs(v); if(a<1000) return '₹'+Math.round(v); return SZ.fmt.inr(v); };
const shortMoney=v=>{ const a=Math.abs(v); if(a>=1e5) return '₹'+(v/1e5).toFixed(v%1e5?1:0).replace(/\.0$/,'')+'L'; if(a>=1e4) return '₹'+Math.round(v/1e3)+'K'; if(a>=1e3) return '₹'+(v/1e3).toFixed(1).replace(/\.0$/,'')+'K'; return '₹'+Math.round(v); };
function valueAt(r, y){
  const g=1+r.rate/100;
  if(r.kind==='grow') return r.start*Math.pow(g,y);
  if(r.kind==='shrink') return r.start/Math.pow(g,y);
  return r.start*Math.pow(g,y)/Math.pow(1+(r.inflation??r.rate)/100,y);
}

let live=null;
SZ.on('theme',()=>{ if(live&&live.onTheme) live.onTheme(); });

SZ.register({
  id:'idli-index', course:'pf', module:3, title:'The Idli Index', kind:'Price is right', badge:'calibrated', fit:true, version:'1.1.0',
  mount(root, api){
    injectCSS();
    const {h}=api; const lesson=api.mode==='lesson';
    const G=api.data, C=G.copy, SET=G.settings, ROUNDS=G.rounds;
    const fill=(s,o)=>String(s).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);
    const S={ i:0, hits:0, errs:[], spin:.45, phase:'intro', res:[] };
    const el=h('div',{class:'g-idli'}); root.append(el);
    let three=null, T=null;

    function showStart(){
      el.innerHTML=''; S.phase='intro';
      api.intro(el,{ eyebrow:lesson?C.lessonEyebrow:C.playEyebrow, title:C.startTitle, text:C.startLede, start:C.start,
        steps:[{ title:fill(C.stepGuess,{n:ROUNDS.length}), text:C.stepGuessText }], onStart:build });
    }

    function build(){
      el.innerHTML='';
      const rndN=h('small',{}), rnd=h('b',{}), hits=h('b',{class:'up'},'0');
      const segs=h('div',{class:'segs','aria-hidden':'true'}, ROUNDS.map(()=>h('i')));
      const gl=h('canvas',{class:'gl','aria-hidden':'true'}), ros=h('canvas',{class:'ros','aria-hidden':'true'}), pic=h('img',{class:'pic ink-art',alt:''});
      const tagLabel=h('small',{}), tagVal=h('b',{}), tagSub=h('div',{class:'sub'}), tagYr=h('div',{class:'yr'});
      const tag=h('div',{class:'tag','aria-live':'polite'}, h('div',{class:'body'}, tagLabel, tagVal, tagSub, tagYr));
      const loading=h('div',{class:'loading'},C.loading);
      const hero=h('div',{class:'hero'}, ros, gl, pic, loading, h('div',{class:'string'}), tag);
      const q=h('p',{class:'q'}); const readVal=h('b',{});
      const lockBtn=h('button',{class:'sz-btn gold big'},C.lock), nextBtn=h('button',{class:'sz-btn big',hidden:true},C.next);
      const msg=h('p',{class:'msg',role:'status'});
      const rail=api.rail({ lo:0, hi:1, label:C.railLabel, fmt:money, short:shortMoney, onChange:v=>{ readVal.textContent=money(v); }, onEnter:()=>lock() });
      el.append(h('div',{class:'top'}, h('div',{class:'rnd'}, rndN, rnd), h('div',{class:'sz-stat'}, h('small',{},C.within), hits)), segs, hero, q, h('div',{class:'readout'}, h('small',{},C.yourGuess), readVal), rail.el, h('div',{class:'act'}, lockBtn, nextBtn), msg);
      T={ rndN, rnd, hits, segs, gl, ros, pic, hero, loading, tag, tagLabel, tagVal, tagSub, tagYr, q, readVal, lockBtn, nextBtn, msg, rail };
      lockBtn.onclick=lock; nextBtn.onclick=next;
      requestAnimationFrame(()=>{ drawRosette(); startGL(); });
      round();
    }
    function drawRosette(){ if(T) api.rosette(T.ros,{n:30,accent:api.colors().pf}); }

    function showTag(y, pulse){
      const r=ROUNDS[S.i]; const v=valueAt(r,y);
      T.tagLabel.textContent=r.tag; T.tagVal.textContent=money(v);
      T.tagVal.className = y===0 ? '' : (r.kind==='grow'?'up':r.kind==='shrink'?'down':'flat');
      T.tagSub.textContent = r.sub ? fill(r.sub,{v:money(r.start*Math.pow(1+r.rate/100,y))}) : '';
      T.tagYr.textContent = y===0 ? (r.y0||fill(C.year,{n:0})) : (y===r.years && r.yN ? r.yN : fill(C.year,{n:y}));
      if(pulse){ T.tag.classList.remove('pulse'); void T.tag.offsetWidth; T.tag.classList.add('pulse'); }
    }
    function round(){
      const r=ROUNDS[S.i]; S.phase='guess';
      T.rndN.textContent=fill(C.roundOf,{n:S.i+1,total:ROUNDS.length}); T.rnd.textContent=r.title;
      [...T.segs.children].forEach((s,i)=>{ if(i===S.i) s.className='now'; });
      T.q.textContent=r.q;
      T.hero.classList.toggle('art', !r.plate); if(!r.plate && r.art) T.pic.src=api.asset('cards/'+r.art+'.webp');
      T.rail.setRange(r.lo, r.hi, money, shortMoney, (r.startAt-r.lo)/(r.hi-r.lo)); T.rail.unlock();
      T.lockBtn.hidden=false; T.lockBtn.disabled=false; T.nextBtn.hidden=true;
      T.msg.className='msg'; T.msg.textContent=C.hint;
      showTag(0,false);
    }
    function lock(){
      if(S.phase!=='guess') return; S.phase='running'; T.rail.lock(); T.lockBtn.disabled=true;
      const r=ROUNDS[S.i]; const g=T.rail.value(); const ans=valueAt(r,r.years); const err=Math.abs(g-ans)/ans; S.errs.push(err);
      api.sfx('whoosh'); S.spin=3.2; T.msg.className='msg'; T.msg.textContent=C.running;
      const N=r.years; const stepMs=Math.max(110,Math.min(220,1600/N)); let y=0;
      const tick=()=>{ y++; showTag(y,true); api.sfx(r.kind==='shrink'?'tock':'tick'); if(y<N) api.later(tick,stepMs); else api.later(()=>reveal(g,ans,err),260); };
      api.later(tick,240);
    }
    function reveal(g, ans, err){
      const r=ROUNDS[S.i]; S.spin=.45;
      const hit=err<=SET.hit, near=err<=SET.near;
      T.rail.reveal(ans, hit);
      api.record({ item:r.id, part:'guess', correct:hit, choice:Math.round(g), expected:Math.round(ans), errPct:Math.round(err*100) });
      api.progress(S.i+1, ROUNDS.length, { part:'guess', hits:S.hits+(hit?1:0) });
      api.later(()=>{
        let e, lead;
        if(hit){ e=SET.coins.hit; S.hits++; lead=C.leadHit; api.stamp(C.stampHit,'good',{at:T.rail.truthPin}); api.sfx('cash'); api.haptic('success'); }
        else if(near){ e=SET.coins.near; lead=C.leadNear; api.sfx('pop'); }
        else { e=SET.coins.miss; lead=fill(C.leadMiss,{n:Math.round(err*100)}); api.sfx('wrong'); api.shake(T.rail.el); api.haptic('warning'); }
        S.res.push(hit?'hit':near?'near':'miss'); T.segs.children[S.i].className=S.res[S.i];
        api.earn(e, T.rail.truthPin.querySelector('.head'));
        T.hits.textContent=String(S.hits);
        T.msg.className='msg '+(hit?'good':near?'':'bad'); T.msg.innerHTML=''; T.msg.append(h('b',{},lead+' '), r.why);
        T.nextBtn.hidden=false; T.nextBtn.textContent = S.i+1<ROUNDS.length ? C.next : C.last; T.lockBtn.hidden=true; T.nextBtn.focus({preventScroll:true});
        S.phase='shown';
      },1500);
    }
    function next(){ if(S.phase!=='shown') return; api.sfx('click'); S.i++; if(S.i<ROUNDS.length) round(); else done(); }
    function done(){
      S.phase='done'; const all=S.hits===ROUNDS.length;
      const stats=[[C.statHits,`${S.hits} / ${ROUNDS.length}`],[C.statClosest, fill(C.closest,{n:Math.round(Math.min(...S.errs)*100)})]];
      const details={ guesses:ROUNDS.map((r,i)=>({ id:r.id, result:S.res[i], errPct:Math.round(S.errs[i]*100) })) };
      if(lesson && api.hasQuiz()){
        disposeGL(); el.innerHTML=''; T=null;
        api.lessonEnd(el,{ summary:h('div',{class:'sz-tally'}, `${S.hits} / ${ROUNDS.length}`, h('small',{},C.summary)), badge:all, perfect:all,
          titles:{ pass:C.passTitle, fail:C.failTitle, perfect:C.perfectTitle }, stats, details });
        return;
      }
      api.finish({ score:S.hits, max:ROUNDS.length, badge:all, title: all?C.perfectTitle:fill(C.playTitle,{n:S.hits,total:ROUNDS.length}), text: all?C.perfectText:C.playText, stats, details });
    }

    /* 3D plate (round 1). Falls back to a flat hero if WebGL or the model is unavailable. */
    function startGL(){
      if(!T) return; const {gl,hero,loading}=T;
      if(!webglOK()){ hero.classList.add('flat'); loading.remove(); return; }
      loadPlate().then(P=>{
        if(api.session.dead || !T || T.gl!==gl) return;
        const {THREE,RoomEnvironment}=P;
        const renderer=new THREE.WebGLRenderer({canvas:gl,antialias:true,alpha:true});
        renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1)); renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
        const scene=new THREE.Scene(); const pm=new THREE.PMREMGenerator(renderer); const env=pm.fromScene(new RoomEnvironment(),.04).texture; scene.environment=env;
        const key=new THREE.DirectionalLight(0xffffff,1.6); key.position.set(2,3,2); scene.add(key); scene.add(new THREE.HemisphereLight(0xffffff,0x88aa99,.6));
        const cam=new THREE.PerspectiveCamera(28,1,.1,50);
        const obj=P.scene.clone(true); const box=new THREE.Box3().setFromObject(obj); const size=box.getSize(new THREE.Vector3()); const k=1/Math.max(size.x,size.y,size.z); obj.scale.setScalar(k); const c=box.getCenter(new THREE.Vector3()).multiplyScalar(k); obj.position.set(-c.x,-c.y,-c.z);
        const pivot=new THREE.Group(); pivot.add(obj); scene.add(pivot);
        const resize=()=>{ const w=gl.clientWidth, hh=gl.clientHeight; if(!w||!hh) return; renderer.setSize(w,hh,false); cam.aspect=w/hh; const kk=Math.max(1,Math.min(1.5,1.5/cam.aspect)); cam.position.set(0,1.05*kk,2.35*kk); cam.lookAt(0,-.02,0); cam.updateProjectionMatrix(); };
        resize(); window.addEventListener('resize',resize);
        loading.remove();
        let t0=performance.now(), ang=-.6;
        api.raf(t=>{ if(!three) return false; const dt=Math.min(.05,(t-t0)/1000); t0=t; ang+=dt*S.spin; pivot.rotation.y=ang; pivot.position.y=Math.sin(t/900)*.015; if(T && !T.hero.classList.contains('art')) renderer.render(scene,cam); });
        three={renderer,env,pm,resize};
      }).catch(err=>{ console.warn('[idli] 3D plate unavailable:', String(err&&err.message||err)); if(T){ T.hero.classList.add('flat'); T.loading.remove(); } });
    }
    function disposeGL(){ if(!three) return; window.removeEventListener('resize',three.resize); three.env.dispose(); three.pm.dispose(); three.renderer.dispose(); try{ three.renderer.forceContextLoss(); }catch(e){} three=null; }
    const inst={ onTheme:drawRosette, unmount(){ live=null; disposeGL(); } };
    live=inst;
    /* test hooks: __auto guesses close to the truth on rounds 1 and 3, wide on the others */
    window.__auto=()=>{
      if(!T) return false;
      if(S.phase==='guess'){ const r=ROUNDS[S.i]; const ans=valueAt(r,r.years); T.rail.set(S.i%2===0 ? ans*1.04 : ans*1.3); T.lockBtn.click(); return 4200; }
      if(S.phase==='shown'){ T.nextBtn.click(); return 500; }
      return false;
    };
    window.__idli={ state:S };
    showStart();
    return inst;
  }
});
})();
