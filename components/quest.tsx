'use client';

import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Copy, RotateCcw, Send } from 'lucide-react';
import { toast } from 'sonner';

import { Bauble } from '@/components/bauble';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ending, intro, questions } from '@/content';

// Positions are in units of --u (see globals.css): x from the trunk, y down from the tip of the tree.
type Point = { x: number; y: number };
type Choice = { option: number; bauble: Point; next: Point };

const FIRST: Point = { x: 0, y: 1.4 };
const GROUND = 5.3;
const HAT_TOP = -0.6;

/** Side-by-side layout. Keep in step with the `wide` variant in globals.css. */
const WIDE = '(min-width: 900px), (min-width: 600px) and (orientation: landscape)';

const FLAKES = Array.from({ length: 46 }, (_, i) => {
  const near = i % 9 === 0;
  return {
    left: `${(i * 37.7) % 100}%`,
    '--size': `${near ? 14 + (i % 4) * 4 : 3 + ((i * 7) % 5)}px`,
    '--blur': `${near ? 4 : 0.4}px`,
    '--alpha': near ? 0.35 : 0.5 + (i % 5) / 10,
    '--time': `${near ? 9 : 14 + ((i * 5) % 11)}s`,
    '--wait': `${-((i * 3.1) % 25)}s`,
    '--drift': `${((i * 29) % 90) - 30}px`,
  };
});

const place = (p: Point) => ({ '--x': p.x, '--y': p.y }) as CSSProperties;
const curve = (a: Point, b: Point, ease: number, bow = 0) =>
  `M${a.x} ${a.y}C${a.x + bow} ${a.y + ease} ${b.x + bow} ${b.y - ease} ${b.x} ${b.y}`;

export default function Quest() {
  const [started, setStarted] = useState(false);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [view, setView] = useState({ x: 0, ground: 0, scale: 0.1, pop: 1 });
  const [ready, setReady] = useState(false);
  const unit = useRef<HTMLDivElement>(null);
  const introText = useRef<HTMLElement>(null);
  const planCard = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const step = choices.length;
  const phase = !started ? 'intro' : step === questions.length ? 'done' : 'quest';
  const node = (i: number) => (i === 0 ? FIRST : choices[i - 1].next);

  // Move focus with the camera so keyboard and screen reader users follow along.
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [started, step]);

  // Before and after the quest the whole tree is in shot. Fit it into the space the text leaves.
  useLayoutEffect(() => {
    if (phase === 'quest') return;
    const fit = () => {
      const u = unit.current!.offsetWidth;
      const { innerWidth: vw, innerHeight: vh } = window;
      const wide = window.matchMedia(WIDE).matches;
      let x = vw / 2;
      let top = 0;
      let ground = vh * 0.93;
      if (wide) {
        x = vw * 0.71;
        top = vh * 0.03;
        ground = vh * 0.91;
      } else if (phase === 'intro') {
        top = introText.current!.offsetTop + introText.current!.offsetHeight - 24;
      } else {
        top = 6;
        ground = planCard.current!.offsetTop - 14;
      }
      const scale = Math.min((ground - top) / ((GROUND - HAT_TOP) * u), (vw * (wide ? 0.54 : 0.96)) / (4 * u));
      const ball = document.querySelector<HTMLElement>('[data-ball]')!.offsetWidth;
      setView({ x, ground, scale, pop: (0.5 * u) / ball });
    };
    fit();
    document.fonts.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [phase]);

  // Transitions stay off until the first fit has painted, so the tree doesn't slide in from nowhere.
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  function begin() {
    moved.current = true;
    setStarted(true);
  }

  function choose(option: number, button: HTMLElement) {
    if (picked !== null) return;
    const u = unit.current!.offsetWidth;
    const from = node(step);
    const ball = button.querySelector('[data-ball]')!.getBoundingClientRect();
    const bauble = {
      x: from.x + (ball.left + ball.width / 2 - window.innerWidth / 2) / u,
      y: from.y + (ball.top + ball.height / 2 - window.innerHeight / 2) / u,
    };
    // Branch towards the side the bauble hangs on, staying inside the tree.
    const middle = (questions[step].options.length - 1) / 2;
    const spread = middle ? Math.abs(option - middle) / middle : 0;
    const limit = 0.15 + 0.25 * (step + 1);
    const x = from.x + Math.sign(bauble.x - from.x) * (0.25 + 0.25 * spread);
    const next = { x: Math.max(-limit, Math.min(limit, x)), y: from.y + 0.98 };

    setPicked(option);
    timer.current = setTimeout(() => {
      setChoices((c) => [...c, { option, bauble, next }]);
      setPicked(null);
    }, 480);
  }

  function back() {
    clearTimeout(timer.current);
    setPicked(null);
    if (step === 0) setStarted(false);
    else setChoices((c) => c.slice(0, -1));
  }

  function restart() {
    setChoices([]);
    setStarted(false);
  }

  const plan = choices.map((c, i) => ({
    label: questions[i].planLabel,
    value: questions[i].options[c.option].plan,
    icon: questions[i].options[c.option].icon,
    finish: c.option + i,
  }));
  const message = [ending.messageStart, '', ...plan.map((p) => `${p.label}: ${p.value}`), '', ending.messageEnd].join('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      toast.success(ending.copied);
    } catch {
      toast.error(ending.copyFailed);
    }
  }

  const camera = phase === 'quest' ? node(step) : { x: 0, y: GROUND };
  const pan = `translate(calc(var(--u) * ${-camera.x}), calc(var(--u) * ${-camera.y}))`;
  const transform =
    phase === 'quest'
      ? `translate(50vw, 50dvh) scale(1) ${pan}`
      : `translate(${view.x}px, ${view.ground}px) scale(${view.scale}) ${pan}`;
  const ribbon = [{ x: 0, y: 0.25 }, ...choices.map((c) => c.bauble)];

  return (
    <main
      className="scene"
      data-phase={phase}
      data-ready={ready}
      style={{ '--ground': `${view.ground}px`, '--pop': view.pop } as CSSProperties}
    >
      <div ref={unit} className="invisible absolute w-(--u)" aria-hidden="true" />

      <div className="stars" />
      <div className="soho" />
      <div className="pavement" />

      <div className="world" style={{ transform }}>
        <div className="tree-shadow" />
        <img className="tree sharp" src="/art/tree.webp" alt="" />
        <img className="tree soft" src="/art/tree-soft.webp" alt="" />
        <img className="tree lit" src="/art/lit.webp" alt="" />
        <svg className="tree ribbon" viewBox="-2.2 -0.1 4.4 5.6" aria-hidden="true">
          {choices.map((c, i) => (
            <path key={i} className="trail" pathLength={1} d={curve(c.bauble, { x: c.next.x, y: c.next.y - 0.37 }, 0.3)} />
          ))}
          {phase === 'done' &&
            ribbon.slice(1).map((p, i) => <path key={i} className="join" pathLength={1} d={curve(ribbon[i], p, 0.25, (i % 2 ? -0.13 : 0.13) * (i + 1.4))} />)}
        </svg>
        <img className="hat" src="/art/hat.webp" alt="" />
      </div>

      <div className="veil" />

      {/* The questions sit in the same moving world, above the veil */}
      <div className="world" style={{ transform }}>
        {questions.slice(0, step + 1).map((q, i) => {
          const chosen = choices[i]?.option ?? (i === step ? picked : null);
          return (
            <section
              key={i}
              className="question"
              data-active={phase === 'quest' && i === step}
              style={place(node(i))}
              inert={phase !== 'quest' || i !== step}
            >
              <h2
                ref={phase === 'quest' && i === step ? heading : undefined}
                tabIndex={-1}
                className="mx-auto max-w-[24em] font-display text-[clamp(1.4rem,min(6.5vw,4.2svh),3.25rem)] wide:text-[clamp(1.7rem,min(4vw,5.4svh),3.25rem)] leading-[1.12] text-balance outline-none"
              >
                {q.question}
              </h2>
              <div
                className="mt-[clamp(1.5rem,7svh,4.5rem)] grid grid-cols-2 justify-center gap-y-[clamp(1.2rem,4svh,2.5rem)] wide:grid-cols-[repeat(var(--cols),min(13.5rem,23vw))]"
                style={{ '--cols': q.options.length > 4 ? 3 : q.options.length } as CSSProperties}
              >
                {q.options.map((o, j) => (
                  <Button
                    key={o.label}
                    variant="bauble"
                    size="auto"
                    className="option mx-auto w-[min(42vw,12rem)] wide:w-full wide:max-w-48 text-[clamp(1.05rem,2.6svh,1.3rem)] leading-tight"
                    data-state={chosen === null ? 'idle' : chosen === j ? 'chosen' : 'passed'}
                    onClick={(e) => choose(j, e.currentTarget)}
                  >
                    <span data-ball className="ball">
                      <img className="sprig" src="/art/sprig.webp" alt="" />
                      <span className="swing">
                        <Bauble icon={o.icon} finish={i + j} />
                      </span>
                    </span>
                    <span className="caption">{o.label}</span>
                  </Button>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div className="snow" aria-hidden="true">
        {FLAKES.map((f, i) => (
          <i key={i} style={f as CSSProperties} />
        ))}
      </div>

      <section ref={introText} className="intro" inert={phase !== 'intro'}>
        <h1
          ref={phase === 'intro' ? heading : undefined}
          tabIndex={-1}
          className="font-display text-[clamp(2.9rem,min(15.5vw,11svh),4.5rem)] wide:text-[clamp(3.2rem,min(7.4vw,14svh),8rem)] leading-[0.92] tracking-[-0.02em] text-balance outline-none"
        >
          {intro.title}
        </h1>
        <p className="mt-[0.9em] max-w-[34em] text-pretty text-foreground/85">{intro.blurb}</p>
        <p className="mt-[0.7em] max-w-[34em] text-pretty text-gold">{intro.helpers}</p>
        <Button size="lg" className="mt-5 wide:mt-8" onClick={begin}>
          {intro.button}
        </Button>
      </section>

      {phase === 'quest' && (
        <Button variant="ghost" className="absolute top-3 left-3 text-foreground/85" onClick={back}>
          <ArrowLeft /> Back
        </Button>
      )}

      {phase === 'done' && (
        <section ref={planCard} className="plan">
          <Card className="gap-3 bg-card/95 py-4 shadow-2xl roomy:gap-7 roomy:py-9">
            <CardHeader className="px-5 roomy:px-10">
              <CardTitle
                ref={heading}
                tabIndex={-1}
                className="font-display text-[clamp(1.45rem,min(6.8vw,4svh),2.1rem)] roomy:text-[2.9rem] leading-[1.1] font-normal text-balance outline-none"
              >
                {ending.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 roomy:px-10">
              <dl className="grid grid-cols-2 gap-x-3 gap-y-2 roomy:gap-x-6 roomy:gap-y-5">
                {plan.map((p) => (
                  <div key={p.label} className="flex items-center gap-2 roomy:gap-4">
                    <Bauble icon={p.icon} finish={p.finish} className="w-11 shrink-0 roomy:w-18" />
                    <div className="min-w-0 leading-tight">
                      <dt className="text-sm text-muted-foreground">{p.label}</dt>
                      <dd className="text-base font-medium text-balance roomy:text-lg">{p.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </CardContent>
            <CardFooter className="flex-wrap gap-x-1 gap-y-1 px-5 roomy:px-10">
              <Button asChild className="h-11 w-full roomy:h-13 roomy:text-lg roomy:mb-2">
                <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
                  <Send /> {ending.send}
                </a>
              </Button>
              <Button variant="ghost" className="min-w-0 flex-1 px-1 text-[0.95rem] roomy:text-base" onClick={copy}>
                <Copy /> {ending.copy}
              </Button>
              <Button variant="ghost" className="min-w-0 flex-1 px-1 text-[0.95rem] roomy:text-base" onClick={restart}>
                <RotateCcw /> {ending.restart}
              </Button>
            </CardFooter>
          </Card>
        </section>
      )}
    </main>
  );
}
