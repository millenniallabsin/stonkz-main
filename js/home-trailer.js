/* School trailer: nothing loads until it is close to the screen, then it plays by itself, muted. Only control: sound. */
(function(){
  var v = document.querySelector('[data-vid]'), b = document.querySelector('[data-unmute]');
  if(!v) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, seen = false;
  function go(){ if(reduce && v.muted) return; var p = v.play(); if(p && p.catch) p.catch(function(){}); }
  function snd(on){ v.muted = !on; b.classList.toggle('on', on); b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); b.querySelector('span').textContent = on ? 'Mute' : 'Tap for sound'; }
  if(reduce) v.controls = true;
  b.addEventListener('click', function(){ var on = v.muted; if(on) v.currentTime = 0; snd(on); go(); });
  v.addEventListener('ended', function(){ snd(false); v.currentTime = 0; go(); });
  if(!('IntersectionObserver' in window)){ go(); return; }
  new IntersectionObserver(function(es, o){ es.forEach(function(e){ if(e.isIntersecting){ v.preload = 'auto'; o.disconnect(); } }); }, {rootMargin: '900px 0px'}).observe(v);
  new IntersectionObserver(function(es){ es.forEach(function(e){ seen = e.isIntersecting; if(seen) go(); else v.pause(); }); }, {threshold: .15}).observe(v);
  /* if a phone blocks autoplay, start on the next touch */
  addEventListener('touchstart', function(){ if(seen && v.paused) go(); }, {passive: true});
})();
