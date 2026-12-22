import {
  Castle, Cherry, ChefHat, Citrus, Clapperboard, Coffee, ConciergeBell, CookingPot, Croissant, Donut, Egg, EggFried,
  Gem, Ghost, Ham, House, Image as Picture, Martini, PawPrint, Salad, Sandwich, Shrimp, Snowflake, Soup, Store, Trees,
  Tv, createLucideIcon,
} from 'lucide-react';

const Teacup = createLucideIcon('teacup', [
  ['path', { d: 'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z', key: 'cup' }],
  ['path', { d: 'M17 10.5h1a2.5 2.5 0 0 1 0 5h-1', key: 'handle' }],
  ['path', { d: 'M10.5 9v3', key: 'string' }],
  ['path', { d: 'M9 12h3v3.5H9z', key: 'tag' }],
  ['path', { d: 'M8 3v2.5M13 3v2.5', key: 'steam' }],
]);

/** Icons available to the options in content.ts. Any lucide icon can be added here. */
export const icons = {
  breakfast: EggFried,
  brunch: Croissant,
  lunch: Sandwich,
  dinner: ConciergeBell,
  home: House,
  soho: Store,
  cinema: Clapperboard,
  gallery: Picture,
  film: Tv,
  park: Trees,
  tea: Teacup,
  martini: Martini,
  juice: Citrus,
  coffee: Coffee,
  bagel: Donut,
  fruit: Cherry,
  egg: Egg,
  pan: CookingPot,
  bacon: Ham,
  salad: Salad,
  soup: Soup,
  chef: ChefHat,
  prawn: Shrimp,
  paw: PawPrint,
  snow: Snowflake,
  castle: Castle,
  gem: Gem,
  ghost: Ghost,
};

export type IconName = keyof typeof icons;
