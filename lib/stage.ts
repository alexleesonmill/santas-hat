/**
 * Draws the whole set (street, tree, lights, ribbon, hat) on one screen-sized canvas.
 *
 * The tree is several thousand points across in the close-ups. Moving it as DOM layers made
 * iOS Safari run out of memory and reload the page, so nothing here is ever bigger than the screen.
 */
export type Point = { x: number; y: number };
export type Phase = 'intro' | 'quest' | 'done';
export type Hung = { at: Point; size: number; src: string; glyph: string; next: Point };
/** Where the whole tree sits when it is in shot, in CSS pixels. */
export type Fit = { x: number; ground: number; scale: number };

type Cam = { a: number; bx: number; by: number }; // screen = world * a + b
type Shot = {
  phase: Phase;
  focus: Point;
  fit: Fit;
  hung: Hung[];
  /** Pixels from the middle of the current question to just above its heading */
  clear: number;
};

export const GROUND = 5.3;
export const TOP = -0.22;
const POPPED = 0.4; // size of a chosen bauble on the finished tree, in world units

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const span = (v: number, from: number, to: number) => clamp((v - from) / (to - from));
const smooth = (v: number) => v * v * (3 - 2 * v);
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const art = (name: string) => `/art/${name}.webp`;

const cache = new Map<string, HTMLImageElement>();
function image(src: string) {
  let img = cache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    cache.set(src, img);
  }
  return img;
}
const loaded = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

export class Stage {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private u = 1;
  private shot: Shot | null = null;
  private cam: Cam = { a: 1, bx: 0, by: 0 };
  private from: Cam = this.cam;
  private movedAt = -1e9;
  private duration = 1;
  private doneAt = Infinity;
  private leftAt = -Infinity;
  private fresh = false; // a bauble has just been hung, so carry it off as the camera moves
  private raf = 0;
  private calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  constructor(
    private canvas: HTMLCanvasElement,
    /** Called with the camera on every frame, so the questions can move with the tree. */
    private onFrame: (toScreen: (p: Point) => Point, zoom: number) => void,
  ) {
    this.ctx = canvas.getContext('2d')!;
  }

  static preload() {
    return Promise.all(
      ['tree', 'tree-soft', 'lit', 'soho', 'hat', 'elf-santa-figure', 'elf-curly-figure', 'elf-straight-figure'].map((n) => image(art(n)).decode().catch(() => undefined)),
    );
  }

  destroy() {
    cancelAnimationFrame(this.raf);
  }

  resize(w: number, h: number, u: number) {
    // Sharp on retina screens, but never more than about four megapixels.
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4e6 / (w * h)));
    const [cw, ch] = [Math.round(w * dpr), Math.round(h * dpr)];
    // Assigning a size clears the canvas, even when it hasn't changed.
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    Object.assign(this, { w, h, u, dpr });
  }

  /** Move to a new shot. With `cut` it jumps there, for the first paint and for resizes. */
  go(shot: Shot, cut = false) {
    const now = performance.now();
    const was = this.shot?.phase;
    if (shot.phase === 'done' && was !== 'done') this.doneAt = now;
    if (shot.phase !== 'done' && was === 'done') this.leftAt = now;
    if (!cut) this.fresh = shot.hung.length > (this.shot?.hung.length ?? 0);
    this.shot = shot;
    shot.hung.forEach((b) => (image(b.src), image(b.glyph)));
    if (!cut) {
      this.from = this.cam;
      this.movedAt = now;
      const zoom = Math.abs(Math.log(this.target().a / this.cam.a));
      this.duration = zoom > 0.5 ? 2300 : 1300;
      if (this.calm.matches) this.duration = 1;
    }
    cancelAnimationFrame(this.raf);
    this.frame(now);
  }

  private target(): Cam {
    const { phase, focus, fit } = this.shot!;
    if (phase === 'quest') return { a: this.u, bx: this.w / 2 - focus.x * this.u, by: this.h / 2 - focus.y * this.u };
    const a = fit.scale * this.u;
    return { a, bx: fit.x, by: fit.ground - GROUND * a };
  }

  private frame = (now: number) => {
    const t = span(now, this.movedAt, this.movedAt + this.duration);
    const to = this.target();
    if (t >= 1) this.cam = to;
    else {
      // Scale by a steady ratio, not a steady amount, and hold one point still on screen while
      // doing it. Otherwise a 14x zoom does nearly all its moving in the first or last few frames.
      const { from } = this;
      const e = ease(t);
      const a = from.a * (to.a / from.a) ** e;
      const k = Math.abs(to.a - from.a) > 1e-3 * from.a ? (a - from.a) / (to.a - from.a) : e;
      this.cam = { a, bx: from.bx + (to.bx - from.bx) * k, by: from.by + (to.by - from.by) * k };
    }
    this.draw(now, t);
    this.onFrame(this.toScreen, this.cam.a / this.u);

    const settled = this.shot!.phase === 'done' ? now - this.doneAt > 5000 : now - this.leftAt > 600;
    if (t < 1 || !(settled || this.calm.matches)) this.raf = requestAnimationFrame(this.frame);
  };

  private toScreen = (p: Point): Point => ({ x: p.x * this.cam.a + this.cam.bx, y: p.y * this.cam.a + this.cam.by });

  private draw(now: number, t: number) {
    const { ctx, w, h, cam } = this;
    const { phase, fit, hung } = this.shot!;
    const wide = Math.log(fit.scale);
    const near = clamp(1 - Math.log(cam.a / this.u) / wide); // 0 = whole tree, 1 = close-up
    const close = smooth(span(near, 0.35, 0.85));
    const since = this.calm.matches ? 1e6 : now - this.doneAt;
    const party = phase === 'done' ? 1 : 1 - span(now, this.leftAt, this.leftAt + 400);

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);

    if (near < 0.8) this.street(near);

    if (close < 1) {
      this.shadow(1 - close);
      this.tree('tree', 1);
    }
    if (close > 0) this.tree('tree-soft', close);

    // The lights flicker on once the tree is nearly in shot
    if (phase === 'done' || party > 0) {
      const f = phase === 'done' ? since - 1750 : 1e6;
      const flicker = f < 0 ? 0 : f < 160 ? (f / 160) * 0.7 : f < 260 ? 0.25 : f < 520 ? 0.25 + ((f - 260) / 260) * 0.75 : f < 620 ? 0.7 : 0.7 + 0.3 * span(f, 620, 900);
      if (flicker * party > 0) this.tree('lit', flicker * party);
    }

    if (close > 0) {
      ctx.globalAlpha = close;
      const r = Math.hypot(w, h) * 0.62;
      const veil = ctx.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, r);
      veil.addColorStop(0, 'rgba(4,26,20,0.3)');
      veil.addColorStop(1, 'rgba(3,14,18,0.74)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, w, h);

      const last = hung.at(-1);
      if (last && phase === 'quest') {
        const end = { x: last.next.x, y: last.next.y - this.shot!.clear / this.u };
        const bend = clamp((end.y - last.at.y) * 0.7, 0.06, 0.3);
        this.line(last.at, end, bend, 0, this.fresh ? ease(t) : 1, 1.6, close);
      }
    }

    if (phase === 'done') {
      const top = { x: 0, y: 0.2 };
      hung.forEach((b, i) => {
        const drawn = ease(span(since, 2050 + i * 130, 2450 + i * 130));
        if (drawn > 0) this.line(i ? hung[i - 1].at : top, b.at, 0.18, (i % 2 ? -0.1 : 0.1) * Math.min(3, i + 1.4), drawn, 0.02 * cam.a, 1);
      });
    }

    const pop = phase === 'done' ? smooth(1 - near) : 0;
    // In the close-ups earlier baubles would sit behind the next question, so they wait for the zoom out.
    hung.forEach((b, i) => {
      const newest = i === hung.length - 1 && this.fresh;
      const alpha = phase === 'done' ? (newest ? 1 : smooth(span(1 - near, 0.05, 0.3))) : newest ? 1 - ease(t) : 0;
      if (alpha > 0) this.bauble(b, b.size + (POPPED - b.size) * pop, alpha);
    });
    if (phase === 'done') {
      this.star(since - 1900);
      this.bystander(since - 3700);
    }
    // Santa waits by the tree from the start, bare-headed until the end
    if (close < 1) this.santa(phase === 'done' ? since - 2500 : -1);
  }

  /** Only the part of the picture that is on screen is drawn, which keeps close-ups cheap. */
  private tree(name: string, alpha: number) {
    const img = image(art(name));
    if (!loaded(img)) return;
    const { ctx, cam } = this;
    const [x, y, dw, dh] = [cam.bx - 2.2 * cam.a, cam.by - 0.1 * cam.a, 4.4 * cam.a, 5.6 * cam.a];
    const [x0, y0] = [Math.max(0, -x / dw), Math.max(0, -y / dh)];
    const [x1, y1] = [Math.min(1, (this.w - x) / dw), Math.min(1, (this.h - y) / dh)];
    if (x1 <= x0 || y1 <= y0) return;
    const { naturalWidth: iw, naturalHeight: ih } = img;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, x0 * iw, y0 * ih, (x1 - x0) * iw, (y1 - y0) * ih, x + x0 * dw, y + y0 * dh, (x1 - x0) * dw, (y1 - y0) * dh);
  }

  private street(near: number) {
    const { ctx, w, h } = this;
    const { fit } = this.shot!;
    const alpha = 1 - smooth(span(near, 0.15, 0.7));
    if (alpha <= 0) return;
    const ground = fit.ground + near * h * 0.3;
    const soho = image(art('soho'));
    ctx.globalAlpha = alpha;
    if (loaded(soho)) {
      const tall = h < 480 ? 84 : clamp(h * 0.33, 190, 400);
      const sh = tall * (1 + near * 1.4);
      const sw = (sh * soho.naturalWidth) / soho.naturalHeight;
      let x = fit.x - sw * 0.56;
      while (x > 0) x -= sw;
      for (; x < w; x += sw - 1) ctx.drawImage(soho, x, ground - sh, sw, sh);
    }
    const snow = ctx.createLinearGradient(0, ground, 0, ground + 420);
    snow.addColorStop(0, '#f3c79a');
    snow.addColorStop(0.033, '#b9b3bd');
    snow.addColorStop(0.14, '#7f8fa6');
    snow.addColorStop(0.43, '#35495f');
    snow.addColorStop(1, '#14283a');
    ctx.fillStyle = snow;
    ctx.fillRect(0, ground - 1, w, h - ground + 1);
  }

  private shadow(alpha: number) {
    const { ctx, cam } = this;
    const c = this.toScreen({ x: 0, y: GROUND + 0.03 });
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(2.1 * cam.a, 0.35 * cam.a);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(8,18,30,0.75)');
    g.addColorStop(1, 'rgba(8,18,30,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  /** A gold curve between two points, drawn as far as `drawn` (0 to 1). */
  private line(p: Point, q: Point, bend: number, bow: number, drawn: number, width: number, alpha: number) {
    const { ctx } = this;
    const [a, b, c, d] = [p, { x: p.x + bow, y: p.y + bend }, { x: q.x + bow, y: q.y - bend }, q].map(this.toScreen);
    const steps = 32;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * drawn;
      const s = 1 - t;
      const mix = (k: 'x' | 'y') => s ** 3 * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t ** 3 * d[k];
      ctx.lineTo(mix('x'), mix('y'));
    }
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ffb54d';
    ctx.globalAlpha = 0.22 * alpha;
    ctx.lineWidth = width * 3.5;
    ctx.stroke();
    ctx.strokeStyle = '#f8d48b';
    ctx.globalAlpha = 0.95 * alpha;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  private bauble(b: Hung, size: number, alpha: number) {
    const { ctx, cam } = this;
    const [glass, glyph] = [image(b.src), image(b.glyph)];
    if (!loaded(glass)) return;
    const c = this.toScreen(b.at);
    const s = size * cam.a;
    if (c.x < -s || c.x > this.w + s || c.y < -s || c.y > this.h + s) return;
    ctx.globalAlpha = alpha;
    ctx.drawImage(glass, c.x - s / 2, c.y - s / 2, s, s);
    const g = s * 0.37;
    if (loaded(glyph)) ctx.drawImage(glyph, c.x - g / 2, c.y + s * 0.055 - g / 2, g, g);
  }

  /** Someone standing in the snow beside the tree. `k` is 0 when hidden below the snow, 1 when up. */
  private standing(name: string, h: number, x: number, k: number) {
    const img = image(art(name));
    if (!loaded(img)) return 0;
    const { ctx } = this;
    const w = (h * img.naturalWidth) / img.naturalHeight;
    const y = this.toScreen({ x: 0, y: GROUND + 0.12 }).y;
    const patch = (dy: number, rx: number, ry: number, rgb: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y + dy);
      ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(${rgb},${alpha})`);
      g.addColorStop(0.55, `rgba(${rgb},${alpha * 0.85})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    };
    ctx.globalAlpha = clamp(k * 2);
    patch(-h * 0.02, w * 0.85, h * 0.05, '8,18,30', 0.55);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - w, y - h * 2, w * 2, h * 2);
    ctx.clip();
    ctx.globalAlpha = 1;
    ctx.drawImage(img, x - w / 2, y - h * k, w, h);
    ctx.restore();
    ctx.globalAlpha = clamp(k * 2);
    patch(h * 0.005, w * 0.62, h * 0.03, '186,184,198', 1); // snow over the shoes
    ctx.globalAlpha = 1;
    return y - h * k;
  }

  /** Beside the card the group stands right of the tree; above the card, left of it. */
  private spot(outward: number) {
    const { w } = this;
    const { fit } = this.shot!;
    const x = this.toScreen({ x: 0, y: 0 }).x;
    return fit.x > w * 0.6 ? { x: x + outward, right: true } : { x: x - outward, right: false };
  }

  private santaHeight() {
    return Math.max(2.75 * this.cam.a, Math.min(this.h * 0.19, 160));
  }

  private santa(t: number) {
    const h = this.santaHeight();
    const a = this.cam.a;
    const { x } = this.spot(1.62 * a + h * 0.17);
    const hop = t > 480 && t < 900 ? Math.sin(((t - 480) / 420) * Math.PI) * 0.035 : 0;
    const top = this.standing('elf-santa-figure', h, x, 1 + hop);
    const hat = image(art('hat'));
    if (t < 0 || !top || !loaded(hat)) return;
    // The hat drops out of the sky and lands on his head
    const k = t < 520 ? 1 - (t / 520) ** 2 : 0;
    const w = 0.197 * h;
    const { ctx } = this;
    ctx.save();
    ctx.translate(x - 0.0235 * h, top + 0.0457 * h - k * (top + h * 0.3));
    ctx.rotate(-0.061 - k * 0.9);
    ctx.drawImage(hat, -w * (278 / 560), -w * (412 / 560), w, (w * 480) / 560);
    ctx.restore();
  }

  /** The other helper pops up out of the snow next to him. */
  private bystander(t: number) {
    if (t < 0) return;
    const k = clamp(t / 650) - 1;
    const h = this.santaHeight() * 0.86;
    const { x, right } = this.spot(1.62 * this.cam.a + this.santaHeight() * 0.17 + h * 0.3);
    const edge = h * 0.17;
    this.standing('elf-curly-figure', h, right ? Math.min(x, this.w - edge) : Math.max(x, edge), 1 + 2.4 * k ** 3 + 1.4 * k ** 2);
  }

  private star(t: number) {
    if (t < 0) return;
    const { ctx, cam } = this;
    const c = this.toScreen({ x: 0, y: -0.02 });
    const r = 0.17 * cam.a * (1 + 0.25 * Math.sin(clamp(t / 500) * Math.PI));
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.globalAlpha = clamp(t / 250);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.6);
    glow.addColorStop(0, 'rgba(255,205,110,0.75)');
    glow.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-r * 4, -r * 4, r * 8, r * 8);
    for (let i = 0; i < 10; i++) {
      // Ten facets, light and dark by turns, so it reads as folded metal
      const tip = i % 2 === 0;
      const p = (n: number) => {
        const angle = (n * Math.PI) / 5 - Math.PI / 2;
        const d = n % 2 === 0 ? r : r * 0.44;
        return [Math.cos(angle) * d, Math.sin(angle) * d] as const;
      };
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(...p(i));
      ctx.lineTo(...p(i + 1));
      ctx.closePath();
      ctx.fillStyle = tip ? '#ffe9ae' : '#e0a33a';
      ctx.fill();
    }
    ctx.restore();
  }
}
