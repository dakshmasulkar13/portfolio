import { useLayoutEffect, useRef } from 'react';
import { HERO } from '../data/content';
import { gsap } from '../lib/motion';
import { useFinePointer, useReducedMotion } from '../hooks/useMedia';
import LoopVideo from './LoopVideo';

const Letters = ({ text }: { text: string }) => (
  <>
    {text.split('').map((c, i) => (
      <span className="ch-mask" key={i} aria-hidden="true">
        <span className="ch-rise"><span className="ch">{c}</span></span>
      </span>
    ))}
  </>
);

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const fine = useFinePointer();

  useLayoutEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      if (reduced) {
        el.classList.add('is-ready');
        return;
      }
      // Cinematic entrance
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, onComplete: () => el.classList.add('is-ready') });
      tl.from('.hero-frame', { opacity: 0, scaleX: 1.08, scaleY: 1.08, duration: 1.8, stagger: 0.15 }, 0)
        .from('.ch-rise', { yPercent: 118, duration: 1.4, stagger: 0.05 }, 0.25)
        .from('.hero-meta span, .hero-tick', { opacity: 0, y: 14, duration: 1, stagger: 0.08 }, 0.9)
        .from('.hero-sub, .hero-intro', { opacity: 0, y: 24, duration: 1.1, stagger: 0.12 }, 1.1)
        .from('.hero-scroll', { opacity: 0, duration: 1 }, 1.6);

      // Leaving the hero: body drifts up and dims
      gsap.to('.hero-body', {
        yPercent: -10, opacity: 0.15, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  // Magnetic letters + mouse-driven background layers (fine pointers only)
  useLayoutEffect(() => {
    if (reduced || !fine) return;
    const el = root.current!;
    const chars = gsap.utils.toArray<HTMLElement>('.ch', el);
    const layers = gsap.utils.toArray<HTMLElement>('[data-depth]', el);
    gsap.set(chars, { scaleX: 1, scaleY: 1, x: 0, y: 0 });
    const q = chars.map((c) => ({
      sx: gsap.quickTo(c, 'scaleX', { duration: 0.55, ease: 'power3' }),
      sy: gsap.quickTo(c, 'scaleY', { duration: 0.55, ease: 'power3' }),
      x: gsap.quickTo(c, 'x', { duration: 0.55, ease: 'power3' }),
      y: gsap.quickTo(c, 'y', { duration: 0.55, ease: 'power3' }),
    }));
    const lq = layers.map((l) => ({
      x: gsap.quickTo(l, 'x', { duration: 1.4, ease: 'power3' }),
      y: gsap.quickTo(l, 'y', { duration: 1.4, ease: 'power3' }),
      d: Number(l.dataset.depth),
    }));
    const RADIUS = 280;
    const move = (e: PointerEvent) => {
      if (!el.classList.contains('is-ready')) return;
      chars.forEach((c, i) => {
        const r = (c.parentElement!.parentElement as HTMLElement).getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = e.clientX - cx, dy = e.clientY - cy;
        const k = Math.max(0, 1 - Math.hypot(dx, dy) / RADIUS) ** 1.6;
        q[i].sx(1 + k * 0.18);
        q[i].sy(1 + k * 0.18);
        q[i].x(dx * k * 0.1);
        q[i].y(dy * k * 0.06);
      });
      const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      lq.forEach((l) => { l.x(-nx * l.d); l.y(-ny * l.d); });
    };
    const leave = () => q.forEach((o) => { o.sx(1); o.sy(1); o.x(0); o.y(0); });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [reduced, fine]);

  return (
    <section ref={root} id="top" className="hero" aria-label="Introduction">
      <LoopVideo name="atmosphere" veil={0.35} />
      <div className="hero-layers" aria-hidden="true">
        <div className="hero-frame a" data-depth="34" />
        <div className="hero-frame b" data-depth="-20" />
        <div className="hero-frame c" data-depth="60" />
        <span className="hero-tick t1">AI &amp; DATA SCIENCE&nbsp;&nbsp;—&nbsp;&nbsp;B.TECH</span>
      </div>

      <div className="hero-body">
        <p className="hero-meta mono">
          {HERO.meta.map((m) => <span key={m}>{m}</span>)}
        </p>
        <h1 className="hero-title" data-cursor="text" aria-label="Daksh Masulkar">
          <span className="line"><Letters text={HERO.lines[0]} /></span>
          <span className="line"><Letters text={HERO.lines[1]} /></span>
        </h1>
        <div className="hero-row">
          <p className="hero-sub">{HERO.subtitle}</p>
          <p className="hero-intro">{HERO.intro}</p>
        </div>
      </div>

      <div className="hero-scroll" aria-hidden="true">
        <div className="rail"><i /></div>
        <span className="mono">SCROLL</span>
      </div>
    </section>
  );
}
