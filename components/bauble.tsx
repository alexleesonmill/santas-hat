import { icons, type IconName } from '@/components/icons';
import { cn } from '@/lib/utils';

export const FINISHES = [
  { src: '/art/ruby.webp', foil: '#ffe2a8' },
  { src: '/art/gold.webp', foil: '#4a2205' },
  { src: '/art/pearl.webp', foil: '#8c1526' },
  { src: '/art/night.webp', foil: '#ffe2a8' },
];

/** A glass bauble with a foil icon. Size it with a width class; the artwork is square. */
export function Bauble({ icon, finish, className }: { icon: IconName; finish: number; className?: string }) {
  const { src, foil } = FINISHES[finish % FINISHES.length];
  const Glyph = icons[icon];
  return (
    <span className={cn('relative block aspect-square', className)} aria-hidden="true">
      <img src={src} alt="" className="absolute inset-0 size-full" draggable={false} />
      <Glyph className="absolute top-[55.5%] left-1/2 size-[37%]! -translate-1/2" strokeWidth={1.4} style={{ color: foil }} />
    </span>
  );
}
