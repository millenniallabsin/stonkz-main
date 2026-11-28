/* Need or Want: every word the learner sees in this game lives here.
   Edit text, add or remove cards, or change the timings without touching game.js.
   answer: "left" or "right" (the pile the card belongs in). art: a file name in assets/cards/ without .webp.
   To add Tamil later, copy this object under a "ta" key and point the app's lang setting at it. */
window.STONKZZ_CONTENT = {
  game: {
    settings: {
      secondsPerCard: { lesson: 8, play: 6 },   // how long each card stays before it times out
      coinsPerCard: 500,                         // coins for a right answer before the streak bonus
      streakDouble: 3,                           // right answers in a row for x2 coins
      streakTriple: 6,                           // right answers in a row for x3 coins
      passMark: 0.6,                             // share of first-try right answers needed to pass in lesson mode
      secondLook: true                           // cards missed in a round come back once at the end, unscored
    },
    copy: {
      lessonEyebrow: 'Module 1 · Basics of Money',
      stepSort: 'Sort {n} cards',
      stepCheck: 'Answer {n} quick questions',
      stepCheckText: 'From the module. Get {need} of {total} right to pass.',
      checkEyebrow: 'Part 2 of 2',
      checkTitle: 'Now, {n} quick questions',
      checkText: 'These are the module quiz. Get {need} of {total} right to pass. Each answer shows you why.',
      checkGo: 'Start the questions',
      cardsSorted: 'cards sorted right first time',
      passTitle: 'Module 1 cleared',
      failTitle: 'Almost there',
      statCheck: 'Questions right',
      startTitle: 'Sort every card into the right pile',
      startLede: 'Swipe a card left or right, tap the buttons, or use the arrow keys. A right answer scores a point.',
      lessonPlan: 'Two rounds, one after the other',
      playPick: 'Pick a deck',
      deckLabel: 'Deck',
      start: 'Start',
      nextRound: 'Next round',
      finishRounds: 'See my result',
      roundOf: 'Round {n} of {total}',
      firstCardHint: 'Swipe the card',
      swipe: 'Swipe the top card left or right.',
      outOfTime: 'Out of time',
      notQuite: 'Not quite',
      itIs: 'It is a {pile}.',
      missedMsg: 'Not quite. Nothing lost. Read why, then it goes to the right pile.',
      timeoutMsg: 'Time ran out. Read why, then it goes to the right pile.',
      streakReset: 'Streak reset. ',
      gotIt: 'Got it',
      secondLookTitle: 'Second look',
      secondLookLede: 'The cards you missed, once more. No timer, no score. Just get them right.',
      secondLookGo: 'Look again',
      secondLookOne: '1 card to look at again',
      secondLookMany: '{n} cards to look at again',
      skipSecondLook: 'Skip',
      roundDone: '{right} of {total} right first time',
      cardsLeft: 'Cards',
      streak: 'Streak',
      coins: 'Points',
      perfectTitle: 'Every card in the right pile',
      resultTitle: '{right} of {total} sorted right',
      perfectText: 'Telling a need from a want, and active income from passive, at a glance is the first real skill in deciding where your money goes.',
      resultText: 'The cards you missed are listed below with the reason. Play again for a clean sweep.',
      reviewTitle: 'Cards to remember',
      statRight: 'Right first time',
      statStreak: 'Best streak',
      statFastest: 'Fastest card'
    },
    rounds: [
      {
        key: 'nw', name: 'Need or Want', left: 'Need', right: 'Want',
        leftHint: 'Life is affected without it.', rightHint: 'Nice to have. Life goes on without it.',
        cards: [
          { id: 'nw-01', text: 'Rent for your home', answer: 'left', why: 'Remove it and your basic life is affected.', art: 'house' },
          { id: 'nw-02', text: 'The latest phone when your current one works fine', answer: 'right', why: 'A classic want. Tempting, optional.', art: 'phone' },
          { id: 'nw-03', text: 'Basic groceries for the month', answer: 'left', why: 'Food is a need.', art: 'groceries' },
          { id: 'nw-04', text: 'Streaming subscription', answer: 'right', why: 'Nice to have. You can live without it.', art: 'tv' },
          { id: 'nw-05', text: 'Medicine when you are sick', answer: 'left', why: 'Basic health is essential.', art: 'medicine' },
          { id: 'nw-06', text: 'Weekend dinner out', answer: 'right', why: 'Planned fun, not survival.', art: 'dinner' },
          { id: 'nw-07', text: 'Bus pass to get to work', answer: 'left', why: 'Transport to earn your income is a need.', art: 'bus' },
          { id: 'nw-08', text: 'Third pair of sneakers this year', answer: 'right', why: 'The first pair may be a need. The third is not.', art: 'sneakers' },
          { id: 'nw-09', text: 'Electricity bill', answer: 'left', why: 'A bill that keeps the home running.', art: 'bulb' },
          { id: 'nw-10', text: 'Concert tickets', answer: 'right', why: 'A want, however good the band.', art: 'tickets' },
          { id: 'nw-11', text: 'Minimum EMI payment', answer: 'left', why: 'Missing it costs you far more later.', art: 'calendar' },
          { id: 'nw-12', text: 'Term insurance premium', answer: 'left', why: 'Protection for your family counts as essential.', art: 'umbrella' }
        ]
      },
      {
        key: 'ap', name: 'Active or Passive', left: 'Active', right: 'Passive',
        leftHint: 'You earn it with your own time and effort.', rightHint: 'Your money or an asset earns it for you.',
        cards: [
          { id: 'ap-01', text: 'Monthly salary', answer: 'left', why: 'You trade your time for it.', art: 'envelope' },
          { id: 'ap-02', text: 'Interest from a fixed deposit', answer: 'right', why: 'Earns while you sleep.', art: 'bank' },
          { id: 'ap-03', text: 'Payment for a freelance project', answer: 'left', why: 'No work, no payment.', art: 'laptop' },
          { id: 'ap-04', text: 'Rent from a flat you own', answer: 'right', why: 'The asset works, not you.', art: 'key' },
          { id: 'ap-05', text: 'Dividends from shares', answer: 'right', why: 'A slice of business profit, no labour needed.', art: 'coin-tree' },
          { id: 'ap-06', text: 'Overtime pay', answer: 'left', why: 'More hours, more pay. Active.', art: 'clock' },
          { id: 'ap-07', text: 'Weekend tuition classes you teach', answer: 'left', why: 'Your ongoing effort earns it.', art: 'blackboard' },
          { id: 'ap-08', text: 'Interest on your savings account', answer: 'right', why: 'Small, but passive.', art: 'piggy' },
          { id: 'ap-09', text: 'Royalty from a book you wrote', answer: 'right', why: 'Written once, earns repeatedly.', art: 'book' },
          { id: 'ap-10', text: 'Consulting fee for a day of work', answer: 'left', why: 'Directly tied to your time.', art: 'briefcase' }
        ]
      }
    ]
  }
};


/* GUIDE:START  the on-screen guide before Start. target is a CSS selector on the first screen; gesture is tap, swipe, drag, point or none. */
window.STONKZZ_CONTENT.game.guide = [
 {
  "target": ".sz-sort .stack",
  "text": "Here is your first card. Is it a need or a want?",
  "gesture": "point"
 },
 {
  "target": ".sz-sort .stack",
  "text": "Swipe it left for a need, right for a want.",
  "gesture": "swipe"
 },
 {
  "target": ".sz-sort .btns",
  "text": "Or tap a button. Arrow keys work too.",
  "gesture": "tap"
 },
 {
  "target": ".sz-sort .stack .timer",
  "text": "Each card has a timer. Answer before it runs out.",
  "gesture": "none",
  "pad": 6
 },
 {
  "target": "#sz-earned",
  "text": "Each right answer scores a point.",
  "gesture": "point"
 }
];
/* GUIDE:END */

/* QUIZ:START  the module quiz from the course documents. Every question, answer, explanation and the pass mark. */
window.STONKZZ_CONTENT.quiz = {
 "module": 1,
 "title": "Basics of Money",
 "format": "MCQ (conceptual module) · 5 questions · Pass mark 60% (3/5)",
 "passNeeded": 3,
 "total": 5,
 "questions": [
  {
   "id": "pf1q1",
   "prompt": "A friend tells you \"money has value because the paper it's printed on is valuable.\" Is that right?",
   "stem": "A friend tells you \"money has value because the paper it's printed on is valuable.\" Is that right?",
   "context": null,
   "options": [
    "Yes - currency notes are made of valuable material",
    "No - money has value mainly because people trust it and agree to accept it",
    "Yes - the government stores gold equal to every note printed",
    "No - money only has value if you convert it to gold"
   ],
   "answer": 1,
   "explanation": "Modern money isn't valuable because of the paper - it's valuable because everyone agrees to accept it in exchange for goods and services. That shared trust is what makes a ₹500 note work. This is the whole foundation of how money functions, and it's why trust matters so much in finance.",
   "wrongWhy": {
    "0": "A confuses the note with its value - the paper itself is nearly worthless.",
    "2": "C describes an old system (the gold standard) that most countries no longer use.",
    "3": "D isn't how everyday money works - you don't need gold to spend a rupee."
   },
   "whyNot": "A confuses the note with its value - the paper itself is nearly worthless. C describes an old system (the gold standard) that most countries no longer use. D isn't how everyday money works - you don't need gold to spend a rupee.",
   "data": null
  },
  {
   "id": "pf1q2",
   "prompt": "Which of these is the clearest example of a WANT rather than a NEED?",
   "stem": "Which of these is the clearest example of a WANT rather than a NEED?",
   "context": null,
   "options": [
    "Basic groceries for the month",
    "Rent for your home",
    "The latest phone model when your current phone works fine",
    "Medicine when you're sick"
   ],
   "answer": 2,
   "explanation": "A need is something essential for living and functioning - food, shelter, basic health. A want is something you'd like but can live without. Upgrading a phone that already works is a classic want. Learning to tell the two apart is the first real skill in controlling where your money goes.",
   "wrongWhy": {
    "0": "Groceries, rent, and medicine are all needs - remove them and your basic life is genuinely affected. The phone upgrade is optional, however tempting.",
    "1": "Groceries, rent, and medicine are all needs - remove them and your basic life is genuinely affected. The phone upgrade is optional, however tempting.",
    "3": "Groceries, rent, and medicine are all needs - remove them and your basic life is genuinely affected. The phone upgrade is optional, however tempting."
   },
   "whyNot": "Groceries, rent, and medicine are all needs - remove them and your basic life is genuinely affected. The phone upgrade is optional, however tempting.",
   "data": null
  },
  {
   "id": "pf1q3",
   "prompt": "You earn ₹2,000 a month from a FD’s interest without doing any active work for it. What type of income is this?",
   "stem": "You earn ₹2,000 a month from a FD’s interest without doing any active work for it. What type of income is this?",
   "context": null,
   "options": [
    "Active income",
    "Passive income",
    "Emergency income",
    "It isn't really income"
   ],
   "answer": 1,
   "explanation": "Passive income is money that comes in without you actively trading your time or labour for it - like interest, rent, or dividends. It's powerful because it keeps earning while you sleep. Active income, by contrast, is money you earn by working - your salary or a freelance payment.",
   "wrongWhy": {
    "0": "A is the opposite - active income requires your ongoing effort.",
    "2": "C isn't a real income category.",
    "3": "D is wrong - interest earned is genuinely income, and a valuable kind."
   },
   "whyNot": "A is the opposite - active income requires your ongoing effort. C isn't a real income category. D is wrong - interest earned is genuinely income, and a valuable kind.",
   "data": null
  },
  {
   "id": "pf1q4",
   "prompt": "Why does simply keeping all your money as idle cash at home carry a hidden cost over time?",
   "stem": "Why does simply keeping all your money as idle cash at home carry a hidden cost over time?",
   "context": null,
   "options": [
    "There's no hidden cost - cash always keeps the same value",
    "Because inflation slowly reduces what that cash can buy",
    "Because the bank charges you for cash you don't deposit",
    "Because cash expires after a few years"
   ],
   "answer": 1,
   "explanation": "₹1,000 today buys more than ₹1,000 will buy in ten years, because prices generally rise over time - that's inflation. Idle cash doesn't grow, so its buying power quietly shrinks. This is exactly why money needs to be put to work, not just stored, and it's a theme the course returns to.",
   "wrongWhy": {
    "0": "A is the comforting myth this question is designed to break.",
    "2": "C isn't how holding cash works.",
    "3": "D is false - notes don't expire (though old designs get replaced)."
   },
   "whyNot": "A is the comforting myth this question is designed to break. C isn't how holding cash works. D is false - notes don't expire (though old designs get replaced).",
   "data": null
  },
  {
   "id": "pf1q5",
   "prompt": "What makes a financial goal genuinely useful, rather than just a vague wish?",
   "stem": "What makes a financial goal genuinely useful, rather than just a vague wish?",
   "context": null,
   "options": [
    "It's a large, ambitious amount",
    "It's specific, with a clear amount and a timeframe",
    "It's kept secret from everyone",
    "It's something only wealthy people set"
   ],
   "answer": 1,
   "explanation": "\"I want to be rich\" is a wish. \"I want ₹5 lakh saved for a house down-payment in 4 years\" is a goal - it has a number and a deadline, which means you can actually plan and measure it. Specificity is what turns a hope into something you can work toward, and it's the foundation of the goal-planning you'll do later in this course.",
   "wrongWhy": {
    "0": "A confuses size with usefulness - a vague big number is still vague.",
    "2": "C and D are myths; goals work best when shared with people who support you, and they're for everyone, at every income level.",
    "3": "C and D are myths; goals work best when shared with people who support you, and they're for everyone, at every income level."
   },
   "whyNot": "A confuses size with usefulness - a vague big number is still vague. C and D are myths; goals work best when shared with people who support you, and they're for everyone, at every income level.",
   "data": null
  }
 ],
 "passMessage": "Nicely done - you've got the foundations of how money actually works. This is the groundwork everything else in the course builds on. On to Module 2.",
 "failMessage": "Close - a couple of these are worth a second look. Money's foundations matter more than they seem, so it's worth getting solid here. Revisit the lessons on [flag weak areas], then try again - no limit on attempts."
};
/* QUIZ:END */
