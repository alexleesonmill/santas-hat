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
export type StepId = 'meal' | 'where' | 'dish' | 'elves' | 'quest' | 'drink' | 'bar';
export type Step = { id: StepId; question: string; options: Option[]; shortlist?: string[] };

/** The helpers, by hair, so the names can't get lost. To swap who is who, swap the two lines.
 *
 * Add a mobile to `phone` (07… or +44…) and the ending shows a "Send to" button for each helper.
 * Leave them blank and there is one button that lets him choose the chat. Anything typed here can
 * be found by anyone who can open the site or the repo.
 */
export const helpers = {
  curly: { name: 'Amelia', phone: '' },
  straight: { name: 'Verity', phone: '' },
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
  drink: [{ who: 'curly', side: 'right' }],
  bar: [{ who: 'straight', side: 'right' }],
};

export const intro = {
  title: 'Santa’s lost his hat',
  blurb:
    'Santa needs a hat to help him bring joy and cheer this Christmas but, alas, he’s lost it in Soho! Solve the puzzle to track it down, and find out which Christmas character you are.',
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

/** Breakfast and brunch share a menu. */
const morning: Option[] = [
  { id: 'bagels', label: 'Smoked salmon bagels', plan: 'smoked salmon and cream cheese bagels', quip: 'The 007 of breakfast options.', icon: 'bagel' },
  { id: 'granola', label: 'Fruit, yoghurt and granola', plan: 'fruit, yoghurt, granola and honey', quip: 'Suspiciously virtuous. We’ll be checking your pockets for crisps.', icon: 'fruit' },
  { id: 'benedict', label: 'Eggs Benedict', plan: 'eggs Benedict', quip: 'Realistically, the elves are buying in the hollandaise.', icon: 'breakfast' },
  { id: 'pastries', label: 'Pastries', plan: 'pastries', quip: 'Plural.', icon: 'brunch' },
];

/** `in` is what the helpers will cook. `out` is the shortlist the elves think about. */
const menus: Record<string, { in: Option[]; out: string[]; outQuip: string }> = {
  breakfast: {
    in: morning,
    out: ['Lantana', 'the Ivy Cafe', 'Brother Marcus'],
    outQuip: 'Dressed before ten! The elves are writing this down.',
  },
  brunch: {
    in: morning,
    out: ['Scarlett Green', 'the Ivy Cafe', 'Brother Marcus'],
    outQuip: 'You’ll queue, happily, for eggs you could make at home.',
  },
  lunch: {
    in: [
      { id: 'salad', label: 'Chicken and avocado salad', plan: 'chicken and avocado salad', quip: 'A salad. In January. The usual, sir?', icon: 'salad' },
      { id: 'soup', label: 'Amelia’s tomato soup', plan: 'Amelia’s tomato soup', quip: 'Wise. She’d have found out if you’d picked anything else.', icon: 'soup' },
      { id: 'shakshuka', label: 'Shakshuka', plan: 'shakshuka', quip: 'You’ll say it perfectly. Twice.', icon: 'pan' },
    ],
    out: ['the Ivy Cafe', 'The Soho Social', 'B Bagel'],
    outQuip: '“Just a light bite,” you’ll say, opening the pudding menu.',
  },
  dinner: {
    in: [
      { id: 'moussaka', label: 'Moussaka', plan: 'moussaka', quip: 'Warm, hearty and multi-layered. And that’s just the elves.', icon: 'chef' },
      { id: 'stew', label: 'Beef stew', plan: 'beef stew', quip: 'Days and days (and days) of fun.', icon: 'pan' },
      { id: 'burgers', label: 'Mini burgers', plan: 'mini burgers', quip: 'Polly, put the footie on!', icon: 'burger' },
    ],
    out: ['Tonkotsu', 'Hoppers', 'Brasserie Zédel', 'The French House'],
    outQuip: 'Loud? Yes. Pizza or noodles? Almost certainly. Fun? 100%.',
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
    { id: 'cinema', label: 'Cinema trip', plan: 'A cinema trip', quip: 'Long screenings, limited legroom and the twinkle of other people’s phones. Ah, culture.', icon: 'cinema' },
    { id: 'gallery', label: 'Constantinople to Istanbul', note: 'at the V&A', plan: 'Constantinople to Istanbul at the V&A', quip: 'One hour on the empires, two in the gift shop.', icon: 'museum' },
    { id: 'telly', label: 'Film at home', plan: 'A film at home', quip: 'Crisps and napping. Dream combo.', icon: 'film' },
    { id: 'park', label: 'A walk', note: 'you choose where', plan: 'A walk, you choose where', quip: 'Strategic coffee and cinnamon bun stops galore: a gourmet’s tour of London. Strong choice.', icon: 'walk' },
  ],
};

const drink: Step = {
  id: 'drink',
  question: 'With all this questing you must be parched! How will you hydrate?',
  options: [
    { id: 'tea', label: 'A cup of tea', plan: 'A cup of tea', quip: 'You don’t get that on holiday!', icon: 'tea' },
    { id: 'martini', label: 'A martini', plan: 'A martini', icon: 'martini' },
    { id: 'juice', label: 'A fresh juice', plan: 'A fresh juice', quip: 'That’s one of your five a day. The chateaubriand doesn’t count.', icon: 'juice' },
    { id: 'coffee', label: 'Coffee at home', plan: 'A coffee at home', quip: 'Nobody makes it like you do. The elves would like a chocolate alongside, please.', icon: 'coffee' },
  ],
};

const bar: Step = {
  id: 'bar',
  question: 'Someone at the bar has seen a hat! Which bar, though?',
  options: [
    { id: 'connaught', label: 'The Connaught', note: 'the fancy one', plan: 'at the Connaught', quip: 'Looks like water. Two litres a day would be ideal.', icon: 'gem' },
    { id: 'brutes', label: 'Brutes of Mayfair', note: 'the Monster Munch one', plan: 'at Brutes of Mayfair, with Monster Munch', quip: 'A garnish of pickled onion Monster Munch? Oh go on then.', icon: 'ghost' },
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
      reading: 'Always ready to get blitzed on martinis. You’ll declare the film a triumph, having snored through forty minutes of it.',
    },
    juice: {
      name: 'Comet',
      reading: 'You arrive in a blaze and vanish halfway through, because you had a large juice and you’re not twenty-five any more.',
    },
    coffee: {
      name: 'The Ghost of Christmas Present',
      reading: 'You’ve got thoughts on the volume, the crowd, and the state of the loos, and we’ve gone and given you caffeine. This one’s on us.',
    },
  },
  gallery: {
    tea: {
      name: 'Good King Wenceslas',
      reading: 'You look out, you spot a mosaic, you say “hmm”. You haven’t a clue. Everyone follows in your footsteps anyway, mostly because you’re heading straight for the café.',
    },
    martini: {
      name: 'Donner',
      reading: 'One martini and you’re an expert on mosaics. Two, and you’re telling a security guard you could’ve tiled that.',
    },
    juice: {
      name: 'The Nutcracker',
      reading: 'Blimey, this exhibition is long! Where’s the gift shop and the loo?',
    },
    coffee: {
      name: 'The Ghost of Christmas Past',
      reading: 'The first three rooms (out of twenty-four) were the best by far. Halfway through you remember why you don’t do this too often.',
    },
  },
  telly: {
    tea: {
      name: 'A Snowman',
      reading: 'Cold feet, hot tea, impossible to shift. You’ll melt into that sofa, one hand on the crisp bowl and the other fending off elves.',
    },
    martini: {
      name: 'The Fourth Wise Man',
      reading: 'The other three brought gifts. You brought gin, lost the star, and ended up on the sofa with your top button undone, explaining the plot to nobody.',
    },
    juice: {
      name: 'Prancer',
      reading: 'Your body is a temple, and tonight the temple is on the sofa. You’ll mention the juice twice, polish off the olives, and blame the elves.',
    },
    coffee: {
      name: 'Ebenezer Scrooge',
      reading: 'Have a perfectly might-not-be-good film ruined by grotty so-and-sos on their phones? That’s what you had daughters for!',
    },
  },
  park: {
    tea: {
      name: 'Rudolph',
      reading: 'Red nose, dogged enthusiasm, no idea where we’re going. The elves said it was a short cut. It’s never a short cut. That must be a café up ahead…',
    },
    martini: {
      name: 'Jack Frost',
      reading: 'You call it a bracing walk. We call it going to the pub the long way round. Cool, crisp, and three olives away from telling us which one’s your favourite.',
    },
    juice: {
      name: 'Dasher',
      reading: 'It’s not a race, Michael. You’ve done ten thousand steps before the elves have tied their shoelaces. They’re forty metres back and using words Santa shouldn’t hear.',
    },
    coffee: {
      name: 'A Lord a-Leaping',
      reading: 'Leaping was the plan. In practice it’s one lap of several nice cafés and half an hour on a bench inventing names for the ducks.',
    },
  },
};

export const ending = {
  /** Sits above the character's name */
  found: `Hat found, ${santa}! You’re clearly`,
  /** Everyone who finishes wins */
  prize: {
    title: 'Your prize: a real hat',
    text: 'Your elves are taking you hat shopping, with a drink on the way (boozy or not, your call) and dinner to finish. We’ll agree the details together.',
  },
  wish: 'We wish you speed and good fortune on your quest, Young Elf.',
  /** Shown while there is more of the plan below the fold */
  more: 'Read on',
  send: 'Send to your helpers',
  /** Goes before the helper's name when their number is filled in */
  sendTo: 'Send to',
  copy: 'Copy result',
  copied: 'Result copied',
  copyFailed: 'Your browser blocked copying. Use the send button instead.',
  restart: 'Start again',
  /** First and last lines of the WhatsApp message */
  messageStart: 'I found Santa’s hat! 🎅',
  messageEnd: 'Little helpers, are you ready?',
};

/** One WhatsApp link per helper with a number, or a single one that asks which chat to use. */
export function sendLinks(message: string) {
  const text = `?text=${encodeURIComponent(message)}`;
  const direct = [helpers.straight, helpers.curly]
    .map(({ name, phone }) => ({
      label: `${ending.sendTo} ${name}`,
      number: phone.replace(/\(0\)/, '').replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '44'),
    }))
    .filter((h) => h.number)
    .map((h) => ({ label: h.label, href: `https://wa.me/${h.number}${text}` }));
  return direct.length ? direct : [{ label: ending.send, href: `https://wa.me/${text}` }];
}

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
    { label: 'Quest', value: q.plan, quip: q.quip, step: at('quest') },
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
