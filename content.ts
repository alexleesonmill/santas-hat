import type { IconName } from './components/icons';

export type Option = {
  /** Label under the bauble */
  label: string;
  /** How it reads in the final plan */
  plan: string;
  icon: IconName;
};
export type Question = {
  question: string;
  /** Row heading in the final plan */
  planLabel: string;
  options: Option[];
};

export const intro = {
  title: 'Santa’s lost his hat',
  blurb:
    'Santa needs a hat to help him bring joy and cheer this Christmas but, alas, he’s somehow lost it in Soho! Complete a series of quests to reunite him with his hat.',
  helpers: 'Two little helpers, Verity and Amelia, will be joining you.',
  button: 'Begin the quest',
};

export const questions: Question[] = [
  {
    question:
      'First, we need our energy! Choose wisely to make sure you can traverse the streets of Soho',
    planLabel: 'Energy',
    options: [
      { label: 'Breakfast', plan: 'Breakfast', icon: 'breakfast' },
      { label: 'Brunch', plan: 'Brunch', icon: 'brunch' },
      { label: 'Lunch', plan: 'Lunch', icon: 'lunch' },
      { label: 'Dinner', plan: 'Dinner', icon: 'dinner' },
    ],
  },
  {
    question:
      'The next challenge: save energy by eating at home, or by letting someone else do the washing up?',
    planLabel: 'Where',
    options: [
      { label: 'Eat at home', plan: 'At home', icon: 'home' },
      { label: 'Eat out in Soho', plan: 'Out in Soho', icon: 'soho' },
    ],
  },
  {
    question: 'Now you’ve planned your sustenance, you must choose your first quest',
    planLabel: 'Quest',
    options: [
      { label: 'Cinema trip', plan: 'A cinema trip', icon: 'cinema' },
      { label: 'Gallery viewing', plan: 'A gallery viewing', icon: 'gallery' },
      { label: 'Film at home', plan: 'A film at home', icon: 'film' },
      { label: 'Walk in Regent’s Park', plan: 'A walk in Regent’s Park', icon: 'park' },
    ],
  },
  {
    question: 'With all this questing you must be parched! How will you hydrate?',
    planLabel: 'Drink',
    options: [
      { label: 'A cup of tea', plan: 'A cup of tea', icon: 'tea' },
      { label: 'A martini', plan: 'A martini', icon: 'martini' },
      { label: 'A fresh juice', plan: 'A fresh juice', icon: 'juice' },
      { label: 'Coffee at home', plan: 'A coffee at home', icon: 'coffee' },
    ],
  },
];

export const ending = {
  title: 'We wish you speed and good fortune on your quest, Young Elf',
  send: 'Send to your helpers',
  copy: 'Copy the plan',
  copied: 'Plan copied',
  copyFailed: 'Your browser blocked copying. Use the send button instead.',
  restart: 'Start again',
  /** First and last lines of the WhatsApp message */
  messageStart: 'My quest to find Santa’s hat 🎅',
  messageEnd: 'Little helpers, are you ready?',
};
