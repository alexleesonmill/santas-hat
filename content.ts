import type { IconName } from '@/components/icons';

/* Everything the reader sees is in this file. Change the words freely; the site follows. */

export type Option = {
  /** Used by the routing below, so leave ids alone when editing the words */
  id: string;
  /** Under the bauble */
  label: string;
  /** Smaller line under the label */
  note?: string;
  /** How it reads in the final plan */
  plan: string;
  icon: IconName;
};
export type StepId = 'meal' | 'where' | 'dish' | 'elves' | 'quest' | 'film' | 'drink' | 'bar';
export type Step = { id: StepId; question: string; options: Option[]; shortlist?: string[] };

/** The helpers, by hair, so the names can't get lost. To swap who is who, swap the two names. */
export const helpers = {
  curly: { name: 'Verity' },
  straight: { name: 'Amelia' },
};
export type Helper = keyof typeof helpers;

/** Who pops up from the bottom of the screen on each question, and from which side. */
export const visits: Partial<Record<StepId, { who: Helper; side: 'left' | 'right' }[]>> = {
  where: [{ who: 'straight', side: 'right' }],
  dish: [
    { who: 'curly', side: 'left' },
    { who: 'straight', side: 'right' },
  ],
  quest: [{ who: 'curly', side: 'left' }],
  film: [{ who: 'straight', side: 'left' }],
  drink: [{ who: 'curly', side: 'right' }],
  bar: [{ who: 'straight', side: 'right' }],
};

export const intro = {
  title: 'Santa’s lost his hat',
  blurb:
    'Santa needs a hat to help him bring joy and cheer this Christmas but, alas, he’s somehow lost it in Soho! Complete a series of quests to track it down, and find out who you really are along the way.',
  helpers: 'Two little helpers, Verity and Amelia, will be joining you.',
  button: 'Find that hat',
};

// ---------- The questions ----------

const meal: Step = {
  id: 'meal',
  question: 'First, we need our energy! Choose wisely, for hat hunting in the streets of Soho is hungry work',
  options: [
    { id: 'breakfast', label: 'Breakfast', plan: 'Breakfast', icon: 'breakfast' },
    { id: 'brunch', label: 'Brunch', plan: 'Brunch', icon: 'brunch' },
    { id: 'lunch', label: 'Lunch', plan: 'Lunch', icon: 'lunch' },
    { id: 'dinner', label: 'Dinner', plan: 'Dinner', icon: 'dinner' },
  ],
};

const where: Step = {
  id: 'where',
  question: 'The next challenge: save energy by eating at home, or by letting someone else do the washing up?',
  options: [
    { id: 'in', label: 'Eat at home', plan: 'at home', icon: 'home' },
    { id: 'out', label: 'Eat out in Soho', plan: 'out in Soho', icon: 'soho' },
  ],
};

const dishQuestion = 'Your little helpers are putting their aprons on. What shall they make you?';

/** `in` is what the helpers will cook. `out` is the shortlist the elves think about. */
const menus: Record<string, { in: Option[]; out: string[] }> = {
  breakfast: {
    in: [
      { id: 'bagels', label: 'Smoked salmon bagels', plan: 'smoked salmon and cream cheese bagels', icon: 'bagel' },
      { id: 'granola', label: 'Fruit, yoghurt and granola', plan: 'fruit, yoghurt, granola and honey', icon: 'fruit' },
      { id: 'poached', label: 'Poached eggs on toast', plan: 'poached eggs on toast', icon: 'egg' },
      { id: 'pastries', label: 'Pastries', plan: 'pastries', icon: 'brunch' },
    ],
    out: ['Lantana', 'the Ivy Cafe', 'Brother Marcus'],
  },
  brunch: {
    in: [
      { id: 'shakshuka', label: 'Shakshuka', plan: 'shakshuka', icon: 'pan' },
      { id: 'benedict', label: 'Eggs Benedict', plan: 'eggs Benedict', icon: 'breakfast' },
      { id: 'avocado', label: 'Avocado toast with bacon', plan: 'avocado toast with bacon and tomatoes', icon: 'bacon' },
      { id: 'bec', label: 'BEC', note: 'bacon, egg and cheese', plan: 'a BEC', icon: 'lunch' },
    ],
    out: ['Scarlett Green', 'the Ivy Cafe', 'Brother Marcus'],
  },
  lunch: {
    in: [
      { id: 'salad', label: 'Chicken and avocado salad', plan: 'chicken and avocado salad', icon: 'salad' },
      { id: 'soup', label: 'Amelia’s tomato soup', plan: 'Amelia’s tomato soup', icon: 'soup' },
      { id: 'shakshuka', label: 'Shakshuka', plan: 'shakshuka', icon: 'pan' },
    ],
    out: ['the Ivy Cafe', 'The Soho Social', 'B Bagel'],
  },
  dinner: {
    in: [
      { id: 'moussaka', label: 'Moussaka', plan: 'moussaka', icon: 'chef' },
      { id: 'stew', label: 'Beef stew', plan: 'beef stew', icon: 'pan' },
      { id: 'orzo', label: 'Ottolenghi prawn orzo', plan: 'Ottolenghi orzo with prawns, tomato and marinated feta', icon: 'prawn' },
    ],
    out: ['Tonkotsu', 'Hoppers', 'Brasserie Zédel', 'The French House'],
  },
};

export const elves = {
  question: 'The elves are having a think…',
  /** The shortlist goes between these two */
  before: 'They’re torn between',
  after: 'Leave it with them. There’s a hat to find.',
  next: 'Next',
};

const quest: Step = {
  id: 'quest',
  question: 'Now you’ve planned your sustenance, choose your first quest. Where could that hat be?',
  options: [
    { id: 'cinema', label: 'Cinema trip', plan: 'A cinema trip', icon: 'cinema' },
    { id: 'gallery', label: 'Renoir and Love', note: 'at the National Gallery', plan: 'Renoir and Love at the National Gallery', icon: 'gallery' },
    { id: 'telly', label: 'Film at home', plan: 'A film at home', icon: 'film' },
    { id: 'park', label: 'Walk in Regent’s Park', plan: 'A walk in Regent’s Park', icon: 'park' },
  ],
};

// UK release dates checked 22 December 2026
const film: Step = {
  id: 'film',
  question: 'It could be under any of those seats. Which film shall we search?',
  options: [
    { id: 'tiger', label: 'Paper Tiger', note: 'from 1 January', plan: 'Paper Tiger (out 1 January)', icon: 'paw' },
    { id: 'winter', label: 'A Long Winter', note: 'from 15 January', plan: 'A Long Winter (out 15 January)', icon: 'snow' },
    { id: 'elsinore', label: 'Elsinore', note: 'from 29 January', plan: 'Elsinore (out 29 January)', icon: 'castle' },
  ],
};

const drink: Step = {
  id: 'drink',
  question: 'With all this questing you must be parched! How will you hydrate?',
  options: [
    { id: 'tea', label: 'A cup of tea', plan: 'A cup of tea', icon: 'tea' },
    { id: 'martini', label: 'A martini', plan: 'A martini', icon: 'martini' },
    { id: 'juice', label: 'A fresh juice', plan: 'A fresh juice', icon: 'juice' },
    { id: 'coffee', label: 'Coffee at home', plan: 'A coffee at home', icon: 'coffee' },
  ],
};

const bar: Step = {
  id: 'bar',
  question: 'Someone at the bar has seen a hat! Which bar, though?',
  options: [
    { id: 'connaught', label: 'The Connaught', note: 'the fancy one', plan: 'at the Connaught', icon: 'gem' },
    { id: 'brutes', label: 'Brutes of Mayfair', note: 'the Monster Munch one', plan: 'at Brutes of Mayfair, with Monster Munch', icon: 'ghost' },
  ],
};

/** The steps for the answers so far, plus the next one to ask. When none is left, the hat is found. */
export function route(answers: Option[]): Step[] {
  const steps: Step[] = [];
  const ask = (step: Step) => {
    steps.push(step);
    return answers[steps.length - 1];
  };

  const m = ask(meal);
  if (!m) return steps;
  const w = ask(where);
  if (!w) return steps;
  const menu = menus[m.id];
  const fed =
    w.id === 'in'
      ? ask({ id: 'dish', question: dishQuestion, options: menu.in })
      : ask({
          id: 'elves',
          question: elves.question,
          shortlist: menu.out,
          options: [{ id: 'elves', label: elves.next, plan: `the elves are choosing between ${list(menu.out, 'and')}`, icon: 'soho' }],
        });
  if (!fed) return steps;
  const q = ask(quest);
  if (!q) return steps;
  if (q.id === 'cinema' && !ask(film)) return steps;
  const d = ask(drink);
  if (!d) return steps;
  if (d.id === 'martini') ask(bar);
  return steps;
}

export function list(items: string[], word: string) {
  return `${items.slice(0, -1).join(', ')} ${word} ${items.at(-1)}`;
}

// ---------- Who he turns out to be ----------

type Character = { name: string; reading: string };

/** One for every mix of quest and drink. */
const characters: Record<string, Record<string, Character>> = {
  cinema: {
    tea: {
      name: 'Mrs Claus',
      reading: 'You run the whole operation and let someone else have the parade. You smuggled in your own snacks, guessed the ending in ten minutes, and told no one. You just sighed, loudly.',
    },
    martini: {
      name: 'Blitzen',
      reading: 'Always ready to get blitzed on martinis. You’ll declare the film a triumph in the foyer, having slept through forty minutes of it.',
    },
    juice: {
      name: 'Comet',
      reading: 'You arrive in a blaze and vanish before the credits. The juice was so you could tell people about the juice. The large popcorn stays between you and your conscience.',
    },
    coffee: {
      name: 'The Ghost of Christmas Present',
      reading: 'Large of heart, loud of whisper. You have thoughts on the trailers, the legroom and the price of the popcorn, and we gave you caffeine. This one’s on us.',
    },
  },
  gallery: {
    tea: {
      name: 'Good King Wenceslas',
      reading: 'You look out, you spot a painting, you say “hmm”. Everyone follows in your footsteps, mostly because you’re walking directly to the café.',
    },
    martini: {
      name: 'Vixen',
      reading: 'You’re not here to see the art, you’re here to be seen near it. One martini and you’re an expert on brushwork. Two, and you’re asking if they’d take an offer.',
    },
    juice: {
      name: 'The Sugar Plum Fairy',
      reading: 'Graceful, glowing and a tiny bit smug. You glide about, read every single label and stay perfectly hydrated, while your helpers fight over the only bench.',
    },
    coffee: {
      name: 'The Ghost of Christmas Past',
      reading: 'You remember when this was quieter, cheaper and better lit, and you’ll be mentioning it in every room. Strong coffee. Stronger opinions.',
    },
  },
  telly: {
    tea: {
      name: 'A Snowman',
      reading: 'Magnificent, provided nobody moves you. Blanket on, tea in hand, slowly melting into the sofa. Approach with biscuits. Do not approach with plans.',
    },
    martini: {
      name: 'The Christmas Pudding',
      reading: 'Rich, dark and mostly alcohol. You sat down for one quiet drink, and by the opening credits you were a fire hazard. Best left to rest somewhere warm.',
    },
    juice: {
      name: 'Prancer',
      reading: 'Your body is a temple, and tonight the temple is in its pyjamas. You’ll mention the juice twice before the film starts, then find the good chocolates.',
    },
    coffee: {
      name: 'Ebenezer Scrooge',
      reading: 'Pay cinema prices, with a perfectly good telly right there? The coffee’s home-made, the heating’s staying where it is, and your heart of gold is strictly confidential.',
    },
  },
  park: {
    tea: {
      name: 'Rudolph',
      reading: 'Nose glowing, flask at the ready, leading everyone confidently the wrong way. You said it was a short cut. It’s never a short cut. We’d still follow you anywhere.',
    },
    martini: {
      name: 'Jack Frost',
      reading: 'You call it a bracing walk. Everyone else calls it going to the bar the long way round. Cool, crisp and dangerously good with an olive.',
    },
    juice: {
      name: 'Dasher',
      reading: 'Ten thousand steps before anyone’s found their other glove. You call it a gentle stroll. Your helpers, forty metres behind, are calling it something else.',
    },
    coffee: {
      name: 'The Partridge in the Pear Tree',
      reading: 'First on everyone’s list, and you never let them forget it. You’ll do exactly one lap, then perch on a bench with your coffee and judge other people’s dogs.',
    },
  },
};

/** A closing line for every mix of meal and where. */
const stars: Record<string, { in: string; out: string }> = {
  breakfast: {
    in: 'Breakfast at home? The stars see an early start, or at least a claim to one.',
    out: 'Breakfast out? The stars see trousers before ten, and they salute you.',
  },
  brunch: {
    in: 'Brunch at home? The stars see a man who missed breakfast and has excellent PR.',
    out: 'Brunch out? The stars see you queueing, happily, for eggs you own at home.',
  },
  lunch: {
    in: 'Lunch at home? The stars see a nap. A long one.',
    out: 'Lunch out? The stars see “just a light bite”, followed by three courses.',
  },
  dinner: {
    in: 'Dinner at home? The stars see you hovering by the oven, offering advice.',
    out: 'Dinner out? The stars see you’ve already read the menu online. Twice.',
  },
};

export const ending = {
  /** Sits above the character's name */
  found: 'Hat found! And it turns out you’re',
  wish: 'We wish you speed and good fortune on your quest, Young Elf.',
  send: 'Send to your helpers',
  copy: 'Copy the plan',
  copied: 'Plan copied',
  copyFailed: 'Your browser blocked copying. Use the send button instead.',
  restart: 'Start again',
  /** First and last lines of the WhatsApp message */
  messageStart: 'I found Santa’s hat! 🎅',
  messageEnd: 'Little helpers, are you ready?',
};

export type PlanRow = { label: string; value: string; short?: string; step: number };

/** Turns a finished set of answers into the reading, the plan and the message. */
export function outcome(steps: Step[], answers: Option[]) {
  const at = (id: StepId) => steps.findIndex((s) => s.id === id);
  const get = (id: StepId): Option | undefined => answers[at(id)];
  const [m, w, q, d] = [get('meal')!, get('where')!, get('quest')!, get('drink')!];

  const character = characters[q.id][d.id];
  const plan: PlanRow[] = [
    {
      label: 'Energy',
      value: `${m.plan} ${w.plan}: ${(get('dish') ?? get('elves')!).plan}`,
      short: get('elves') && `${m.plan} ${w.plan}, elves’ choice`,
      step: at('meal'),
    },
    { label: 'Quest', value: get('film') ? `${q.plan}: ${get('film')!.plan}` : q.plan, step: at('quest') },
    { label: 'Drink', value: get('bar') ? `${d.plan} ${get('bar')!.plan}` : d.plan, step: at('drink') },
  ];
  const message = [
    ending.messageStart,
    '',
    `It turns out I’m ${character.name.replace(/^(The|A) /, (a) => a.toLowerCase())}. ${character.reading}`,
    '',
    ...plan.map((p) => `• ${p.value}`),
    '',
    ending.messageEnd,
  ].join('\n');
  return { character, stars: stars[m.id][w.id as 'in' | 'out'], plan, message };
}
