import { cn } from '@/lib/utils';

/** One of the two helpers: a pearl bauble with ears, an initial and a very good hat. */
export function Elf({ initial, className }: { initial: string; className?: string }) {
  return (
    <span className={cn('elf relative block aspect-square', className)} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id={`ear-${initial}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbeee2" />
            <stop offset="1" stopColor="#c9a49b" />
          </linearGradient>
        </defs>
        <path d="M17 48C8 46-3 38-9 28c0 17 9 33 27 36zM83 48c9-2 20-10 26-20 0 17-9 33-27 36z" fill={`url(#ear-${initial})`} />
      </svg>
      <img src="/art/pearl.webp" alt="" className="absolute inset-0 size-full" draggable={false} />
      <span className="absolute inset-x-0 top-[41%] text-center font-display text-[length:calc(var(--elf)*0.34)] leading-none text-[#8c1526]">{initial}</span>
      <img src="/art/elf-hat.webp" alt="" className="absolute top-[-37%] left-[9%] w-[84%] max-w-none" draggable={false} />
    </span>
  );
}
