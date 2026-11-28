/* The Idli Index: every word and number the learner sees in this game lives here.
   Each round is a "price is right" guess on a rail. kind decides how the hanging tag moves year by year:
     grow    value = start x (1 + rate)^year             (a price rising with inflation)
     shrink  value = start / (1 + rate)^year             (what money buys, in today's prices)
     real    value = start x (1 + rate)^year / (1 + inflation)^year, and the tag also shows the balance
   lo and hi set the rail. startAt is where the coin begins. art is an image in assets/cards/ (round 1 uses the 3D plate).
   Rates are in percent a year. */
window.STONKZZ_CONTENT = {
  game: {
    settings: {
      hit: 0.10,                // within 10 percent counts as on the money
      near: 0.25,               // within 25 percent earns a smaller reward
      coins: { hit: 1500, near: 750, miss: 250 }
    },
    rounds: [
      { id: 'idli', title: 'A plate of idli', kind: 'grow', start: 20, rate: 9.5, years: 10, lo: 20, hi: 80, startAt: 20, money: 'inr', plate: true,
        q: 'Ten years ago a plate of idli cost ₹20. Restaurant prices have risen about 9.5 percent a year since. What does the same plate cost today?',
        tag: 'One plate of idli', y0: '10 years ago', yN: 'Today',
        why: 'About ₹50. Same plate, same idli, a higher price. That is inflation: prices across the economy rise a little every year, and each year’s rise builds on the last.' },
      { id: 'locker', title: 'Cash in a locker', kind: 'shrink', start: 100000, rate: 6, years: 10, lo: 20000, hi: 100000, startAt: 100000, money: 'inr', art: 'key',
        q: 'You keep ₹1,00,000 in cash in a locker for 10 years. Inflation runs at 6 percent a year. In today’s prices, what will that cash buy when you take it out?',
        tag: 'What the locker cash buys', y0: 'Today',
        why: 'About ₹56,000. The number on the notes never changed. What they buy fell by almost half. Idle cash quietly loses buying power.' },
      { id: 'later', title: '₹1,000 now or later', kind: 'shrink', start: 1000, rate: 6, years: 5, lo: 400, hi: 1200, startAt: 1000, money: 'inr', art: 'clock',
        q: 'Someone offers you ₹1,000 now, or the same ₹1,000 in five years. Prices rise 6 percent a year. In today’s money, what is the later ₹1,000 worth?',
        tag: '₹1,000 paid in five years, in today’s money', y0: 'Today',
        why: 'About ₹750. A rupee today beats a rupee later: it buys more now, and you could put it to work in the meantime. That is the time value of money.' },
      { id: 'fd', title: 'A 6 percent FD', kind: 'real', start: 100000, rate: 6, inflation: 6, years: 5, lo: 60000, hi: 160000, startAt: 70000, money: 'inr', art: 'bank',
        q: 'You put ₹1,00,000 in an FD paying 6 percent a year for five years. Inflation is also 6 percent a year. In today’s prices, what does the money that comes out buy?',
        tag: 'What the FD buys, in today’s prices', y0: 'Today', sub: 'Balance {v}',
        why: '₹1,00,000. The balance grew to about ₹1,33,800, but prices grew just as fast. Your real return was zero: the growth was cancelled out by rising prices.' }
    ],
    copy: {
      lessonEyebrow: 'Module 3 · Inflation and Time Value',
      startTitle: 'Guess the price, then watch the years run',
      startLede: 'Drag the coin to your guess. Lock it, and the tag runs the years one by one. Land within 10 percent to earn the most.',
      stepGuess: 'Make {n} guesses',
      stepGuessText: 'A plate of idli, cash in a locker, money paid later, and an FD.',
      playEyebrow: 'Free play',
      start: 'Start',
      roundOf: 'Round {n} of {total}',
      within: 'Within 10%',
      yourGuess: 'Your guess',
      lock: 'Lock my guess',
      next: 'Next round',
      last: 'See my result',
      hint: 'Drag the coin to your guess, or use the arrow keys. The tag shows the starting number.',
      running: 'Running the years…',
      year: 'Year {n}',
      leadHit: 'Within 10 percent.',
      leadNear: 'Within 25 percent.',
      leadMiss: 'Off by {n} percent.',
      stampHit: 'On the money',
      loading: 'Plating up…',
      railLabel: 'Your guess',
      summary: 'guesses within 10 percent',
      passTitle: 'Module 3 cleared',
      failTitle: 'Almost there',
      statHits: 'Within 10%',
      statClosest: 'Closest guess',
      closest: '{n}% off',
      perfectTitle: 'Calibrated',
      perfectText: 'Every guess landed close. You can feel what inflation does to prices, to idle cash and to a “safe” return. That instinct is what this module is for.',
      playTitle: '{n} of {total} within 10 percent',
      playText: 'The gap between your guess and the truth is the lesson. Inflation compounds, and it is bigger than it feels. Play again to tighten every guess.'
    }
  }
};

/* GUIDE:START  the on-screen guide before Start. target is a CSS selector on the first screen; gesture is tap, swipe, drag, point or none. */
window.STONKZZ_CONTENT.game.guide = [
 {
  "target": "canvas.gl",
  "text": "An idli costs a few rupees today. What will it cost years from now?",
  "gesture": "none"
 },
 {
  "target": ".sz-rail",
  "text": "Drag the coin along the line to set your guess.",
  "gesture": "drag"
 },
 {
  "target": ".sz-btn.big",
  "text": "Lock your guess. The years run and the real price slides in.",
  "gesture": "tap"
 },
 {
  "target": ".sz-stat",
  "text": "Land within 10 percent to score.",
  "gesture": "point"
 }
];
/* GUIDE:END */

/* QUIZ:START  the module quiz from the course documents. Every question, answer, explanation and the pass mark. */
window.STONKZZ_CONTENT.quiz = {
 "module": 3,
 "title": "Inflation & Time Value",
 "format": "MCQ (conceptual module) · 4 questions · Pass mark 60% (3/4 rounds up - needs 3/4)",
 "passNeeded": 3,
 "total": 4,
 "questions": [
  {
   "id": "pf3q1",
   "prompt": "Ten years ago, a plate of idli cost ₹20. Today the same plate costs ₹50. What has mainly caused this?",
   "stem": "Ten years ago, a plate of idli cost ₹20. Today the same plate costs ₹50. What has mainly caused this?",
   "context": null,
   "options": [
    "The idli got bigger and better",
    "Inflation - the general rise in prices over time",
    "A shortage of idli specifically",
    "The rupee was replaced with a new currency"
   ],
   "answer": 1,
   "explanation": "When the general price of goods and services rises over time, that's inflation - and it affects almost everything, not just idli. The same money buys less than it used to. This is one of the most important forces in personal finance because it quietly works against your money every single year.",
   "wrongWhy": {
    "0": "A and C describe changes to that one item, but inflation affects prices broadly across the economy.",
    "2": "A and C describe changes to that one item, but inflation affects prices broadly across the economy.",
    "3": "D isn't what happened - the rupee is the same currency, it simply buys less."
   },
   "whyNot": "A and C describe changes to that one item, but inflation affects prices broadly across the economy. D isn't what happened - the rupee is the same currency, it simply buys less.",
   "data": null
  },
  {
   "id": "pf3q2",
   "prompt": "You keep ₹1,00,000 as cash in a locker for 10 years. Assuming normal inflation, what happens to it?",
   "stem": "You keep ₹1,00,000 as cash in a locker for 10 years. Assuming normal inflation, what happens to it?",
   "context": null,
   "options": [
    "It stays worth exactly the same",
    "The number stays ₹1,00,000, but it buys noticeably less than before",
    "The number grows automatically over time",
    "It becomes worthless"
   ],
   "answer": 1,
   "explanation": "The number on the notes doesn't change - you still have ₹1,00,000. But because prices rose over those 10 years, that same amount now buys far less than it did. This is the hidden cost of idle cash: it doesn't shrink on paper, but its buying power quietly erodes. It's a key reason money needs to be invested, not just stored.",
   "wrongWhy": {
    "0": "A is the comforting myth this breaks - the number is unchanged, but its real value isn't.",
    "2": "C would only happen if the money were invested or earning interest, which cash in a locker isn't.",
    "3": "D is too extreme - it loses value gradually, it doesn't vanish."
   },
   "whyNot": "A is the comforting myth this breaks - the number is unchanged, but its real value isn't. C would only happen if the money were invested or earning interest, which cash in a locker isn't. D is too extreme - it loses value gradually, it doesn't vanish.",
   "data": null
  },
  {
   "id": "pf3q3",
   "prompt": "\"Time value of money\" means that ₹1,000 in your hand today is worth _____ the same ₹1,000 received five years from now.",
   "stem": "\"Time value of money\" means that ₹1,000 in your hand today is worth _____ the same ₹1,000 received five years from now.",
   "context": null,
   "options": [
    "less than",
    "more than",
    "exactly the same as",
    "impossible to compare with"
   ],
   "answer": 1,
   "explanation": "A rupee today is worth more than a rupee in the future - because today's rupee can be invested to grow, and because inflation means future rupees buy less. This single idea, the time value of money, is why starting to invest early is so powerful: money you put in today has the most time to grow.",
   "wrongWhy": {
    "0": "A reverses the logic.",
    "2": "C ignores both growth potential and inflation.",
    "3": "D is wrong - this is exactly what finance gives us tools to compare."
   },
   "whyNot": "A reverses the logic. C ignores both growth potential and inflation. D is wrong - this is exactly what finance gives us tools to compare.",
   "data": null
  },
  {
   "id": "pf3q4",
   "prompt": "Your bank FD pays 6% interest in a year, but inflation that year was 6%. In terms of real buying power, what actually happened to your money?",
   "stem": "Your bank FD pays 6% interest in a year, but inflation that year was 6%. In terms of real buying power, what actually happened to your money?",
   "context": null,
   "options": [
    "It grew strongly by 6%",
    "It roughly stayed flat - the growth was cancelled out by rising prices",
    "It doubled",
    "It lost half its value"
   ],
   "answer": 1,
   "explanation": "Your money grew 6% on paper (the nominal return), but prices also rose 6% (inflation), so your actual buying power - the real return - barely moved. This is why looking only at the interest rate can fool you: what matters is the return after inflation. It's a big reason people invest for growth rather than settling for returns that only just keep pace with prices.",
   "wrongWhy": {
    "0": "A sees only the headline 6% and ignores inflation eating it.",
    "2": "C and D are far too extreme for these numbers.",
    "3": "C and D are far too extreme for these numbers."
   },
   "whyNot": "A sees only the headline 6% and ignores inflation eating it. C and D are far too extreme for these numbers.",
   "data": null
  }
 ],
 "passMessage": "Well done - you now understand two forces most people never think about: how inflation quietly drains idle money, and why a rupee today beats a rupee tomorrow. These ideas are the reason the next module matters so much. On to Module 4.",
 "failMessage": "A couple of these are worth another look - especially the difference between the number on your money and what it can actually buy. Revisit the inflation and real-return lessons, then try again. No limit on attempts."
};
/* QUIZ:END */
