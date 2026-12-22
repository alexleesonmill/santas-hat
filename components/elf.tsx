import { type Helper, helpers } from '@/content';
import { cn } from '@/lib/utils';

/** One of the two helpers, framed as a bauble. Same proportions as the other baubles. */
export function Elf({ who, className }: { who: Helper; className?: string }) {
  return (
    <img
      src={`/art/elf-${who}.webp`}
      alt={`${helpers[who].name}, dressed as an elf`}
      className={cn('elf max-w-none', className)}
      draggable={false}
    />
  );
}

/** Both of them, side by side. */
export function Elves({ className }: { className?: string }) {
  return (
    <span className={cn('flex shrink-0', className)}>
      <Elf who="straight" className="w-[53%] shrink-0 -rotate-6" />
      <Elf who="curly" className="-ml-[6%] w-[53%] shrink-0 rotate-6" />
    </span>
  );
}

/** A helper popping up from the bottom of the screen. Decorative, so hidden from screen readers. */
export function Visitor({ who, side }: { who: Helper | 'santa'; side: 'left' | 'right' }) {
  return (
    <div className="visitor" data-who={who} data-side={side} aria-hidden="true">
      <img src={`/art/elf-${who}-figure.webp`} alt="" draggable={false} />
    </div>
  );
}
