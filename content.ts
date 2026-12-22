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
  /** The cheeky line under it in the final plan */
  quip?: string;
  icon: IconName;
};
export type StepId = 'meal' | 'where' | 'dish' | 'elves' | 'quest' | 'film' | 'drink' | 'bar';
export type Step = { id: StepId; question: string; options: Option[]; shortlist?: string[] };

/** The helpers, by hair, so the names can't get lost. To swap who is who, swap the two names. */
export const helpers = {
  curly: { name: 'Amelia' },
  straight: { name: 'Verity' },
};
export type Helper = keyof typeof helpers;

/** Santa himself. He spends the whole quest without his hat. */
export const santa = 'Michael';

/** Who pops up from the bottom of the screen on each question, and from which side. */
export const visits: Partial<Record<StepId, { who: Helper | 'santa'; side: 'left' | 'right' }[]>> = {
  meal: [{ who: 'santa', side: 'right' }],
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
const menus: Record<string, { in: Option[]; out: string[]; outQuip: string }> = {
  breakfast: {
    in: [
      { id: 'bagels', label: 'Smoked salmon bagels', plan: 'smoked salmon and cream cheese bagels', quip: 'Salmon before noon. Somebody thinks he’s at the Savoy.', icon: 'bagel' },
      { id: 'granola', label: 'Fruit, yoghurt and granola', plan: 'fruit, yoghurt, granola and honey', quip: 'Suspiciously virtuous. We’ll be checking your pockets for biscuits.', icon: 'fruit' },
      { id: 'poached', label: 'Poached eggs on toast', plan: 'poached eggs on toast', quip: 'Firm on the outside, soft in the middle. The eggs are nice too.', icon: 'egg' },
      { id: 'pastries', label: 'Pastries', plan: 'pastries', quip: 'Plural. Nobody’s judging. Everybody’s counting.', icon: 'brunch' },
    ],
    out: ['Lantana', 'the Ivy Cafe', 'Brother Marcus'],
    outQuip: 'Trousers on before ten! The elves are writing this down.',
  },
  brunch: {
    in: [
      { id: 'shakshuka', label: 'Shakshuka', plan: 'shakshuka', quip: 'Eggs that went on a gap year and won’t stop talking about it.', icon: 'pan' },
      { id: 'benedict', label: 'Eggs Benedict', plan: 'eggs Benedict', quip: 'Breakfast, but in a dinner jacket.', icon: 'breakfast' },
      { id: 'avocado', label: 'Avocado toast with bacon', plan: 'avocado toast with bacon and tomatoes', quip: 'You’re basically a millennial now. Best of luck buying a house.', icon: 'bacon' },
      { id: 'bec', label: 'BEC', note: 'bacon, egg and cheese', plan: 'a BEC', quip: 'You’ll order it in a New York accent. In our kitchen. Please don’t.', icon: 'lunch' },
    ],
    out: ['Scarlett Green', 'the Ivy Cafe', 'Brother Marcus'],
    outQuip: 'You’ll queue, happily, for eggs you own at home.',
  },
  lunch: {
    in: [
      { id: 'salad', label: 'Chicken and avocado salad', plan: 'chicken and avocado salad', quip: 'A salad. In December. Who are you trying to impress?', icon: 'salad' },
      { id: 'soup', label: 'Amelia’s tomato soup', plan: 'Amelia’s tomato soup', quip: 'Wise. She’d have found out if you’d picked anything else.', icon: 'soup' },
      { id: 'shakshuka', label: 'Shakshuka', plan: 'shakshuka', quip: 'You’ll say it perfectly, then spill it down your shirt.', icon: 'pan' },
    ],
    out: ['the Ivy Cafe', 'The Soho Social', 'B Bagel'],
    outQuip: '“Just a light bite,” you’ll say, opening the pudding menu.',
  },
  dinner: {
    in: [
      { id: 'moussaka', label: 'Moussaka', plan: 'moussaka', quip: 'Three hours of layering, and you’ll ask if there’s any ketchup.', icon: 'chef' },
      { id: 'stew', label: 'Beef stew', plan: 'beef stew', quip: 'Warm, comforting and best left alone for a few hours. We see the appeal.', icon: 'pan' },
      { id: 'orzo', label: 'Ottolenghi prawn orzo', plan: 'Ottolenghi orzo with prawns, tomato and marinated feta', quip: 'That’s three shops and eleven spices. You’re welcome.', icon: 'prawn' },
    ],
    out: ['Tonkotsu', 'Hoppers', 'Brasserie Zédel', 'The French House'],
    outQuip: 'You’ve already read all the menus online. Twice.',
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
    { id: 'gallery', label: 'Renoir and Love', note: 'at the National Gallery', plan: 'Renoir and Love at the National Gallery', quip: 'One hour on love, two in the gift shop.', icon: 'gallery' },
    { id: 'telly', label: 'Film at home', plan: 'A film at home', quip: 'You’ll fight for the remote, choose the film, then sleep through it.', icon: 'film' },
    { id: 'park', label: 'Walk in Regent’s Park', plan: 'A walk in Regent’s Park', quip: 'There will be ducks. You will name at least one.', icon: 'park' },
  ],
};

// UK release dates checked 22 December 2026
const film: Step = {
  id: 'film',
  question: 'It could be under any of those seats. Which film shall we search?',
  options: [
    { id: 'tiger', label: 'Paper Tiger', note: 'from 1 January', plan: 'Paper Tiger (out 1 January)', quip: 'Two brothers and the Russian mafia. Still calmer than Christmas dinner.', icon: 'paw' },
    { id: 'winter', label: 'A Long Winter', note: 'from 15 January', plan: 'A Long Winter (out 15 January)', quip: 'You’ll check your watch twice and call it “atmospheric”.', icon: 'snow' },
    { id: 'elsinore', label: 'Elsinore', note: 'from 29 January', plan: 'Elsinore (out 29 January)', quip: 'Andrew Scott being marvellous. You’ll say it’s dust in your eye.', icon: 'castle' },
  ],
};

const drink: Step = {
  id: 'drink',
  question: 'With all this questing you must be parched! How will you hydrate?',
  options: [
    { id: 'tea', label: 'A cup of tea', plan: 'A cup of tea', quip: 'Milk in last, opinions in first.', icon: 'tea' },
    { id: 'martini', label: 'A martini', plan: 'A martini', icon: 'martini' },
    { id: 'juice', label: 'A fresh juice', plan: 'A fresh juice', quip: 'That’s one of your five a day. We’ll believe the other four when we see them.', icon: 'juice' },
    { id: 'coffee', label: 'Coffee at home', plan: 'A coffee at home', quip: 'Nobody makes it like you do. Nobody’s allowed to try.', icon: 'coffee' },
  ],
};

const bar: Step = {
  id: 'bar',
  question: 'Someone at the bar has seen a hat! Which bar, though?',
  options: [
    { id: 'connaught', label: 'The Connaught', note: 'the fancy one', plan: 'at the Connaught', quip: 'There’s a martini trolley. We’ll be hearing about the trolley until Easter.', icon: 'gem' },
    { id: 'brutes', label: 'Brutes of Mayfair', note: 'the Monster Munch one', plan: 'at Brutes of Mayfair, with Monster Munch', quip: 'A very posh drink with a bag of crisps. Peak Michael.', icon: 'ghost' },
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
          options: [{ id: 'elves', label: elves.next, plan: `the elves are choosing between ${list(menu.out, 'and')}`, quip: menu.outQuip, icon: 'soho' }],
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

/** One for every mix of quest and drink. All chaps, all cheeky, nothing that would start a row at dinner. */
const characters: Record<string, Record<string, Character>> = {
  cinema: {
    tea: {
      name: 'Bob Cratchit',
      reading: 'Overworked, underappreciated and thrilled to be sitting down. You’ll sneak in your own snacks, rustle them through the quiet bits, then tut at someone else for breathing.',
    },
    martini: {
      name: 'Blitzen',
      reading: 'Always ready to get blitzed on martinis. You’ll declare the film a triumph in the foyer, having snored through forty minutes of it with your mouth open.',
    },
    juice: {
      name: 'Comet',
      reading: 'You arrive in a blaze and vanish halfway through, because you had a large juice and you’re not twenty-five any more. You’ll need the plot explaining. Loudly.',
    },
    coffee: {
      name: 'The Ghost of Christmas Present',
      reading: 'Big heart, bigger gob. You’ve got thoughts on the trailers, the legroom and the price of popcorn, and we’ve gone and given you caffeine. This one’s on us.',
    },
  },
  gallery: {
    tea: {
      name: 'Good King Wenceslas',
      reading: 'You look out, you spot a painting, you say “hmm”. You haven’t a clue. Everyone follows in your footsteps anyway, mostly because you’re heading straight for the café.',
    },
    martini: {
      name: 'Donner',
      reading: 'Like the kebab, which is exactly where this evening is heading. One martini and you’re an expert on brushwork. Two, and you’re telling a security guard you could’ve painted that.',
    },
    juice: {
      name: 'The Nutcracker',
      reading: 'Stiff upper lip, stiffer lower back. You’ll march round reading every single label, sipping your juice and pretending you’re not desperate for a sit-down and a wee.',
    },
    coffee: {
      name: 'The Ghost of Christmas Past',
      reading: 'You remember when this was quieter, cheaper and better lit, and by room three we’ll all wish you didn’t. Strong coffee, stronger opinions, squeaky shoes.',
    },
  },
  telly: {
    tea: {
      name: 'A Snowman',
      reading: 'Cold feet, hot tea, impossible to shift. You’ll melt into that sofa with one hand in the biscuits and the other down your waistband. Do not approach with plans.',
    },
    martini: {
      name: 'The Fourth Wise Man',
      reading: 'The other three brought gifts. You brought gin, lost the star, and ended up on the sofa with your top button undone, explaining the plot to nobody.',
    },
    juice: {
      name: 'Prancer',
      reading: 'Your body is a temple, and tonight the temple is in its pants. You’ll mention the juice twice, polish off the good chocolates, and blame the elves.',
    },
    coffee: {
      name: 'Ebenezer Scrooge',
      reading: 'Pay cinema prices, with a perfectly good telly right there? You tight old so-and-so. The heating’s staying off, and your heart of gold is strictly confidential.',
    },
  },
  park: {
    tea: {
      name: 'Rudolph',
      reading: 'Red nose, loud voice, no idea where you’re going. You said it was a short cut. It’s never a short cut. We’d still follow you anywhere, moaning the entire way.',
    },
    martini: {
      name: 'Jack Frost',
      reading: 'You call it a bracing walk. We call it going to the pub the long way round. Cool, crisp, and three olives away from telling us which one’s your favourite.',
    },
    juice: {
      name: 'Dasher',
      reading: 'It’s not a race, Michael. You’ve done ten thousand steps before anyone’s found their other glove, and forty metres back your helpers are using words Santa shouldn’t hear.',
    },
    coffee: {
      name: 'A Lord a-Leaping',
      reading: 'Leaping was the plan. In practice it’s one lap, a noise every time you sit down, and half an hour on a bench with your coffee, slagging off other people’s dogs.',
    },
  },
};

export const ending = {
  /** Sits above the character's name */
  found: `Hat found, ${santa}! You’re clearly`,
  wish: 'We wish you speed and good fortune on your quest, Young Elf.',
  /** Shown while there is more of the plan below the fold */
  more: 'Read on',
  send: 'Send to your helpers',
  copy: 'Copy the plan',
  copied: 'Plan copied',
  copyFailed: 'Your browser blocked copying. Use the send button instead.',
  restart: 'Start again',
  /** First and last lines of the WhatsApp message */
  messageStart: 'I found Santa’s hat! 🎅',
  messageEnd: 'Little helpers, are you ready?',
};

export type PlanRow = { label: string; value: string; short?: string; quip?: string; step: number };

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
      quip: (get('dish') ?? get('elves')!).quip,
      step: at('meal'),
    },
    { label: 'Quest', value: get('film') ? `${q.plan}: ${get('film')!.plan}` : q.plan, quip: (get('film') ?? q).quip, step: at('quest') },
    { label: 'Drink', value: get('bar') ? `${d.plan} ${get('bar')!.plan}` : d.plan, quip: (get('bar') ?? d).quip, step: at('drink') },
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
  return { character, plan, message };
}
