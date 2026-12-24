'use client';

import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Copy, RotateCcw, Send } from 'lucide-react';
import { toast } from 'sonner';

import { Bauble, FINISHES } from '@/components/bauble';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Elf, Elves, Visitor } from '@/components/elf';
import { elves, ending, helpers, intro, list, santa, type Option, outcome, route, sendLinks, type StepId, visits } from '@/content';
import { type Fit, GROUND, TOP, type Hung, type Point, Stage } from '@/lib/stage';

// Positions are in units of --u (see globals.css): x from the trunk, y down from the tip of the tree.
type Choice = Hung & { option: number; answer: Option };

/** How far down the tree each question sits, whichever route he takes. */
const DEPTH: Record<StepId, number> = { meal: 1.25, where: 1.85, dish: 2.45, elves: 2.45, quest: 3.15, drink: 3.9, bar: 4.55 };
const FIRST: Point = { x: 0, y: DEPTH.meal };

/** Side-by-side layout. Keep in step with the `wide` variant in globals.css. */
const WIDE = '(min-width: 900px), (min-width: 600px) and (orientation: landscape)';

const FLAKES = Array.from({ length: 30 }, (_, i) => {
  const near = i % 8 === 0;
  return {
    left: `${(i * 37.7) % 100}%`,
    '--size': `${near ? 22 + (i % 4) * 5 : 4 + ((i * 7) % 5)}px`,
    '--core': near ? '0%' : '45%',
    '--alpha': near ? 0.45 : 0.5 + (i % 5) / 10,
    '--time': `${near ? 9 : 14 + ((i * 5) % 11)}s`,
    '--wait': `${-((i * 3.1) % 25)}s`,
    '--drift': `${((i * 29) % 90) - 30}px`,
  };
});

/** The foil icon as an image, so the canvas can draw it on the hung bauble. */
function foil(svg: SVGElement) {
  const copy = svg.cloneNode(true) as SVGElement;
  copy.setAttribute('width', '160');
  copy.setAttribute('height', '160');
  copy.setAttribute('stroke', getComputedStyle(svg).color);
  copy.removeAttribute('class');
  copy.removeAttribute('style');
  return `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
}

export default function Quest() {
  const [started, setStarted] = useState(false);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [more, setMore] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage>(null);
  const fitted = useRef<Fit>({ x: 0, ground: 0, scale: 0.1 });
  const sections = useRef<(HTMLElement | null)[]>([]);
  const unit = useRef<HTMLDivElement>(null);
  const introText = useRef<HTMLElement>(null);
  const planCard = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const step = choices.length;
  const answers = choices.map((c) => c.answer);
  const steps = route(answers);
  const phase = !started ? 'intro' : step === steps.length ? 'done' : 'quest';
  const node = (i: number) => (i === 0 ? FIRST : choices[i - 1].next);

  // Move focus with the camera so keyboard and screen reader users follow along.
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [started, step]);

  // Before and after the quest the whole tree is in shot. Fit it into the space the text leaves.
  function fit(): Fit {
    if (phase === 'quest') return fitted.current;
    const u = unit.current!.offsetWidth;
    const { clientWidth: vw, clientHeight: vh } = scene.current!;
    const wide = window.matchMedia(WIDE).matches;
    let x = vw / 2;
    let top = 0;
    let ground = vh * 0.93;
    if (wide) {
      x = vw * 0.71;
      top = vh * 0.03;
      ground = vh * 0.91;
      if (phase === 'done') {
        // Leave room beside the card for the tree, then Santa and his helper
        const scale = Math.min((ground - top) / ((GROUND - TOP) * u), (vw * 0.42) / (4 * u));
        return (fitted.current = { x: vw * 0.485 + 1.95 * scale * u, ground, scale });
      }
    } else if (phase === 'intro') {
      top = introText.current!.offsetTop + introText.current!.offsetHeight - 24;
    } else {
      top = 6;
      ground = planCard.current!.querySelector<HTMLElement>('.ending')!.offsetTop - 14;
    }
    const scale = Math.max(0.01, Math.min((ground - top) / ((GROUND - TOP) * u), (vw * (wide ? 0.54 : 0.96)) / (4 * u)));
    return (fitted.current = { x, ground, scale });
  }

  function shoot(cut = false) {
    const { clientWidth, clientHeight } = scene.current!;
    stage.current!.resize(clientWidth, clientHeight, unit.current!.offsetWidth);
    // Room under (or beside) the question for a helper to pop up without covering an answer
    const section = sections.current[step];
    if (section && phase === 'quest') {
      const under = (clientHeight - section.offsetHeight) / 2 - 8;
      const answers = section.querySelector<HTMLElement>('.options');
      const used = answers ? Math.min(answers.childElementCount, 4) * (answers.firstElementChild as HTMLElement).offsetWidth : 0;
      const beside = (clientWidth - used * 1.15) / 2 > 250;
      const room = Math.min(beside ? clientHeight : under, clientHeight * 0.36, 340);
      scene.current!.style.setProperty('--peek', `${room < 70 ? 0 : room}px`);
    }
    const clear = (sections.current[step]?.offsetHeight ?? 0) / 2 + 18;
    stage.current!.go({ phase, clear, focus: node(Math.min(step, steps.length - 1)), fit: fit(), hung: choices }, cut);
  }
  const latest = useRef(shoot);
  latest.current = shoot;

  useLayoutEffect(() => {
    const s = new Stage(canvas.current!, (toScreen, zoom) => {
      for (const el of sections.current) {
        if (!el) continue;
        const at = toScreen({ x: Number(el.dataset.x), y: Number(el.dataset.y) });
        el.style.transform = `translate3d(${at.x}px, ${at.y}px, 0) translate(-50%, -50%) scale(${zoom})`;
      }
    });
    stage.current = s;
    let live = true;
    const cut = () => live && latest.current(true);
    // Hold a dark frame until the artwork is ready, then fade up.
    Promise.all([Stage.preload(), document.fonts.ready]).then(() => {
      cut();
      if (live) setReady(true);
    });
    window.addEventListener('resize', cut);
    return () => {
      live = false;
      window.removeEventListener('resize', cut);
      s.destroy();
    };
  }, []);

  const first = useRef(true);
  useLayoutEffect(() => {
    latest.current(first.current);
    first.current = false;
  }, [phase, step]);

  // Is there more of the plan to scroll to?
  function checkMore() {
    const el = planCard.current;
    if (el) setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 6);
  }
  useEffect(() => {
    if (phase !== 'done') return;
    checkMore();
    window.addEventListener('resize', checkMore);
    return () => window.removeEventListener('resize', checkMore);
  }, [phase]);

  function begin() {
    moved.current = true;
    setStarted(true);
  }

  function choose(option: number, button: HTMLElement) {
    if (picked !== null) return;
    const u = unit.current!.offsetWidth;
    const from = node(step);
    const ball = button.querySelector('[data-ball]')!.getBoundingClientRect();
    const { clientWidth, clientHeight } = scene.current!;
    const at = {
      x: from.x + (ball.left + ball.width / 2 - clientWidth / 2) / u,
      y: from.y + (ball.top + ball.height / 2 - clientHeight / 2) / u,
    };
    const hung = {
      at,
      size: ball.width / u,
      src: FINISHES[(option + step * 3) % FINISHES.length].src,
      glyph: foil(button.querySelector('[data-ball] svg')!),
    };
    // Branch towards the side the bauble hangs on, staying inside the tree.
    const { options } = steps[step];
    const middle = (options.length - 1) / 2;
    const spread = middle ? Math.abs(option - middle) / middle : 0;
    const following = route([...answers, options[option]])[step + 1];
    const y = following ? DEPTH[following.id] : from.y;
    const limit = y * 0.2;
    const side = Math.abs(at.x - from.x) > 0.02 ? Math.sign(at.x - from.x) : from.x > 0 ? -1 : 1;
    const next = { x: Math.max(-limit, Math.min(limit, from.x + side * (0.25 + 0.2 * spread))), y };

    setPicked(option);
    timer.current = setTimeout(() => {
      setChoices((c) => [...c, { ...hung, option, answer: options[option], next }]);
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

  const result = phase === 'done' ? outcome(steps, answers) : null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(result!.message);
      toast.success(ending.copied);
    } catch {
      toast.error(ending.copyFailed);
    }
  }

  return (
    <main ref={scene} className="scene" data-phase={phase} data-ready={ready}>
      <div ref={unit} className="invisible absolute w-(--u)" aria-hidden="true" />
      <div className="stars" />
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden="true" />

        {steps.map((q, i) => {
          // Only the current question and the one being left are ever on the page.
          if (i > step || i < step - 1) return null;
          const chosen = choices[i]?.option ?? (i === step ? picked : null);
          return (
            <section
              key={`${i}-${q.id}`}
              className="question"
              data-active={phase === 'quest' && i === step}
              ref={(el) => {
                sections.current[i] = el;
              }}
              data-x={node(i).x}
              data-y={node(i).y}
              inert={phase !== 'quest' || i !== step}
            >
              <h2
                ref={phase === 'quest' && i === step ? heading : undefined}
                tabIndex={-1}
                className="mx-auto max-w-[24em] font-display text-[clamp(1.25rem,min(6.5vw,3.9svh),3.25rem)] wide:text-[clamp(1.7rem,min(4vw,5.4svh),3.25rem)] leading-[1.12] text-balance outline-none"
              >
                {q.question}
              </h2>
              {q.shortlist ? (
                <div className="mt-[clamp(1rem,4svh,2.5rem)]">
                  <div className="flex items-center justify-center gap-[calc(var(--elf)*0.03)]">
                    <figure className="elf-left">
                      <Elf who="curly" className="w-full" />
                      <figcaption aria-hidden="true">{helpers.curly.name}</figcaption>
                    </figure>
                    <span data-ball className="ball" style={{ '--ball': 'calc(var(--elf) * 0.42)' } as CSSProperties}>
                      <Bauble icon="soho" finish={i * 3} />
                    </span>
                    <figure className="elf-right">
                      <Elf who="straight" className="w-full" />
                      <figcaption aria-hidden="true">{helpers.straight.name}</figcaption>
                    </figure>
                  </div>
                  <p className="mx-auto mt-6 max-w-[26em] px-4 text-pretty text-foreground/90">
                    {elves.before} {list(q.shortlist, 'and')}. {elves.after}
                  </p>
                  <Button size="lg" className="mt-6" onClick={(e) => choose(0, e.currentTarget.closest('section')!)}>
                    {elves.next}
                  </Button>
                </div>
              ) : (
              <div
                className="options mt-[clamp(1.5rem,7svh,4.5rem)] grid grid-cols-2 justify-center gap-y-[clamp(1.2rem,4svh,2.5rem)] wide:grid-cols-[repeat(var(--cols),min(13.5rem,23vw))]"
                style={{ '--cols': q.options.length > 4 ? 3 : q.options.length } as CSSProperties}
              >
                {q.options.map((o, j) => (
                  <Button
                    key={o.label}
                    variant="bauble"
                    size="auto"
                    className="option mx-auto max-[899px]:portrait:odd:last:col-span-2 w-[min(42vw,12rem)] wide:w-full wide:max-w-48 text-[clamp(1.05rem,2.6svh,1.3rem)] leading-tight"
                    data-state={chosen === null ? 'idle' : chosen === j ? 'chosen' : 'passed'}
                    onClick={(e) => choose(j, e.currentTarget)}
                  >
                    <span data-ball className="ball">
                      <img className="sprig" src="/art/sprig.webp" alt="" />
                      <span className="swing">
                        <Bauble icon={o.icon} finish={i * 3 + j} />
                      </span>
                    </span>
                    <span className="caption">
                      {o.label}
                      {o.note && <span className="mt-0.5 block text-[0.82em] font-normal text-foreground/70">{o.note}</span>}
                    </span>
                  </Button>
                ))}
              </div>
              )}
            </section>
          );
        })}

      <div className="snow" aria-hidden="true">
        {FLAKES.map((f, i) => (
          <i key={i} style={f as CSSProperties} />
        ))}
      </div>

      {phase === 'quest' && steps[step] && (
        <div key={`${step}-${steps[step].id}`} className="visitors" data-leaving={picked !== null}>
          {visits[steps[step].id]?.map((v) => <Visitor key={v.who} {...v} />)}
        </div>
      )}

      <section ref={introText} className="intro" inert={phase !== 'intro'}>
        <h1
          ref={phase === 'intro' ? heading : undefined}
          tabIndex={-1}
          className="font-display text-[clamp(2.9rem,min(15.5vw,11svh),4.5rem)] wide:text-[clamp(3.2rem,min(7.4vw,14svh),8rem)] leading-[0.92] tracking-[-0.02em] text-balance outline-none"
        >
          {intro.title}
        </h1>
        <p className="mt-[0.9em] max-w-[34em] text-pretty text-foreground/85">{intro.blurb}</p>
        <div className="mt-[0.7em] flex max-w-[34em] items-center gap-3 text-left text-gold wide:gap-4">
          <Elves className="intro-elves w-[8.5rem] wide:w-[10rem] [@media(max-height:640px)]:w-[6.5rem]" />
          <p className="text-pretty">{intro.helpers}</p>
        </div>
        <Button size="lg" className="mt-5 wide:mt-8" onClick={begin}>
          {intro.button}
        </Button>
      </section>

      {phase === 'quest' && (
        <Button variant="ghost" className="absolute top-3 left-3 text-foreground/85" onClick={back}>
          <ArrowLeft /> Back
        </Button>
      )}

      {result && (
        <section ref={planCard} className="plan" onScroll={checkMore}>
          <Card className="ending relative gap-3 bg-card py-4 shadow-2xl roomy:gap-4 roomy:py-6">
            <img className="leaning" src="/art/elf-straight-figure.webp" alt={`${helpers.straight.name}, dressed as an elf, leaning on the card`} />
            <CardHeader className="grid-cols-[1fr_auto] items-center gap-x-3 px-5 roomy:px-10">
              <CardTitle ref={heading} tabIndex={-1} className="font-normal outline-none">
                <span className="block text-base leading-snug text-gold roomy:text-lg">{ending.found} </span>
                <span className="mt-1 block font-display text-[clamp(1.9rem,min(9vw,5svh),2.6rem)] leading-[1.02] text-balance roomy:text-[3.4rem]">
                  {result.character.name}
                </span>
              </CardTitle>
              <img src="/art/santa.webp" alt={`${santa} as Santa, wearing the hat`} className="portrait -my-1 w-22 roomy:w-32" />
            </CardHeader>
            <CardContent className="reading space-y-3.5 px-5 text-[1.05rem] leading-snug roomy:space-y-3 roomy:px-10 roomy:text-base">
              <p className="text-pretty">
                {result.character.reading}
              </p>
              <dl className="space-y-1.5 roomy:space-y-2">
                {result.plan.map((p) => (
                  <div key={p.label} className="flex items-center gap-3 roomy:gap-4">
                    <Bauble icon={answers[p.step].icon} finish={choices[p.step].option + p.step * 3} className="w-9 shrink-0 roomy:w-11" />
                    <div className="min-w-0 leading-tight">
                      <dt className="sr-only">{p.label}</dt>
                      <dd className="font-medium text-pretty">{p.short ?? p.value}</dd>
                      <dd className="mt-0.5 text-[0.92em] leading-snug text-pretty text-muted-foreground">{p.quip}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <div className="flex items-center gap-3 rounded-xl border border-gold/45 bg-gold/10 px-3 py-2.5 roomy:gap-4 roomy:px-4">
                <img src="/art/hat.webp" alt="" className="w-11 shrink-0 roomy:w-14" />
                <div className="leading-snug">
                  <h3 className="font-semibold text-gold">{ending.prize.title}</h3>
                  <p className="mt-0.5 text-[0.95em] text-pretty">{ending.prize.text}</p>
                </div>
              </div>
              <p className="text-pretty text-gold">{ending.wish}</p>
            </CardContent>
            <CardFooter className="flex-wrap gap-x-1 gap-y-1 px-5 roomy:px-10">
              <div className="flex w-full gap-2 roomy:mb-2">
                {sendLinks(result.message).map((link, _, all) => (
                  <Button key={link.label} asChild className="h-11 min-w-0 flex-1 px-2 roomy:h-13 roomy:text-lg">
                    <a href={link.href} target="_blank" rel="noreferrer">
                      <Send className={all.length > 1 ? 'hidden roomy:block' : ''} /> {link.label}
                    </a>
                  </Button>
                ))}
              </div>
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
      {phase === 'done' && more && (
        <Button
          variant="secondary"
          className="read-on rounded-full border shadow-xl"
          onClick={() => planCard.current?.scrollBy({ top: planCard.current.clientHeight * 0.7, behavior: 'smooth' })}
        >
          {ending.more} <ChevronDown />
        </Button>
      )}
    </main>
  );
}
