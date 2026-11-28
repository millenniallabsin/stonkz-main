/* Need or Want: Personal Finance, Module 1.
   Swipe each card into the pile it belongs in (the kit's api.sort). Lesson mode plays both rounds, then the module's
   quiz questions decide the pass. Play mode lets the learner pick a deck. Words, cards and timings are in content.js. */
(function(){
'use strict';
const STYLE = `
.g-nw{flex:1;min-height:0;display:flex;flex-direction:column}
.g-nw .picker{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;justify-content:center;gap:16px;padding:4px 2px}
.g-nw .picker .eyebrow{font-size:.74rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-3)}
.g-nw .picker h2{margin:0;font-family:var(--display);font-weight:700;letter-spacing:-.02em;font-size:clamp(1.6rem,7vw,2.3rem);line-height:1.04;text-wrap:balance}
.g-nw .picker p{margin:0;color:var(--ink-2);max-width:52ch}
.g-nw .picker .go .sz-btn{min-width:160px}
`;
let styled=false;
function injectStyle(){ if(styled) return; styled=true; const s=document.createElement('style'); s.textContent=STYLE; document.head.append(s); }
let lastDeck=0;

SZ.register({
  id:'need-or-want', course:'pf', module:1, title:'Need or Want', kind:'Sort it', badge:'sorted', fit:true, version:'1.2.0',
  mount(root, api){
    injectStyle();
    const {h, sfx}=api;
    const G=api.data, C=G.copy, SET=G.settings; const lesson=api.mode==='lesson';
    const fill=(s,o)=>String(s).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);
    const el=h('div',{class:'g-nw'}); root.append(el);
    const sortSettings={ secondsPerCard:SET.secondsPerCard[lesson?'lesson':'play'], coinsPerCard:SET.coinsPerCard, streakDouble:SET.streakDouble, streakTriple:SET.streakTriple, secondLook:SET.secondLook };

    function showStart(){
      el.innerHTML='';
      const total=G.rounds.reduce((s,r)=>s+r.cards.length,0);
      api.intro(el,{ eyebrow:C.lessonEyebrow, title:C.startTitle, text:C.startLede, copy:C,
        steps:[ { title:fill(C.stepSort,{n:total}), text:G.rounds.map(r=>r.name).join(', then ') } ],
        start:C.start, onStart:()=>play(G.rounds) });
    }

    function play(rounds){
      el.innerHTML='';
      api.sort(el,{ rounds, settings:sortSettings, copy:C }).then(R=>{
        const perfect=R.right===R.total;
        if(lesson && api.hasQuiz()){
          api.lessonEnd(el,{ copy:C, perfect, badge:perfect,
            summary:h('div',{class:'sz-tally'}, `${R.right} / ${R.total}`, h('small',{}, C.cardsSorted)),
            titles:{ pass:C.passTitle, fail:C.failTitle, perfect:C.perfectTitle },
            stats:[[C.statRight, `${R.right}/${R.total}`],[C.statStreak, String(R.best)]],
            extra:SZ.sortReview(R.missed, C.reviewTitle),
            details:{ cards:{ right:R.right, total:R.total }, rounds:R.rounds.map((rd,i)=>({ key:rd.key, right:R.roundRight[i]??0, total:rd.cards.length })) } });
          return;
        }
        api.finish({ score:R.right, max:R.total, passMark:SET.passMark, badge:perfect, delay:400, extra:SZ.sortReview(R.missed, C.reviewTitle),
          title: perfect?C.perfectTitle:fill(C.resultTitle,{right:R.right,total:R.total}),
          text: perfect?C.perfectText:C.resultText,
          stats:[[C.statRight, `${R.right}/${R.total}`],[C.statStreak, String(R.best)],[C.statFastest, R.fastest<Infinity?(R.fastest/1000).toFixed(1)+'s':'-']],
          details:{ rounds:R.rounds.map((r,i)=>({ key:r.key, right:R.roundRight[i]??0, total:r.cards.length })) } });
      });
    }
    /* test hooks (the sorter adds window.__sort while a round is on screen) */
    window.__nw={ start:()=>el.querySelector('.sz-btn.gold')?.click() };
    window.__auto=()=>false;
    showStart();
  }
});
})();
