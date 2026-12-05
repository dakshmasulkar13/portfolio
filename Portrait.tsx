import { lazy, Suspense, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '../lib/motion';
import { useReducedMotion } from '../hooks/useMedia';
import type { SceneInput } from './PortraitScene';

const PortraitScene = lazy(() => import('./PortraitScene'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function Portrait() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const input = useRef<SceneInput>({ p: 0, mx: 0, my: 0, hx: 0.5, hy: 0.5, hover: 0 });
  const reduced = useReducedMotion();
  const [gl] = useState(hasWebGL);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const showScene = gl && !reduced;

  useLayoutEffect(() => {
    if (reduced) return;
    const el = root.current!;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el, start: 'top top', end: '+=240%', pin: true, scrub: 0.5, anticipatePin: 1,
        },
      });
      tl.to(input.current, { p: 1, duration: 1 }, 0)
        .fromTo('.pt-in', { yPercent: 115 }, { yPercent: 0, duration: 0.5, stagger: 0.22, ease: 'power3.out' }, 0.05)
        .fromTo('.portrait-eyebrow', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0)
        .fromTo('.portrait-bar', { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0)
        .fromTo('.portrait-copy', { yPercent: 6 }, { yPercent: -6, duration: 1 }, 0) // independent of the photo
        .fromTo('.portrait-cap', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.8);
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  // Only render frames while the section is near the viewport.
  useLayoutEffect(() => {
    if (!showScene) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '100px' });
    io.observe(root.current!);
    return () => io.disconnect();
  }, [showScene]);

  const onMove = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
    const s = input.current;
    s.mx = nx * 2 - 1; s.my = ny * 2 - 1; s.hx = nx; s.hy = 1 - ny; s.hover = 1;
  };
  const onLeave = () => { const s = input.current; s.mx = 0; s.my = 0; s.hover = 0; };

  return (
    <section ref={root} id="portrait" className="portrait" aria-label="Portrait">
      <div className="portrait-bar" aria-hidden="true" />
      <div ref={stage} className="portrait-stage" onPointerMove={onMove} onPointerLeave={onLeave}>
        {(!showScene || !ready) && (
          <img
            className={`portrait-fallback${reduced ? '' : ' is-dim'}`}
            src="/media/portrait.webp"
            width={1402}
            height={1122}
            alt="Daksh Masulkar reading The Art of War at his desk, lit in red, with a laptop and Machine Learning and Clean Code books beside him."
            loading="lazy"
            decoding="async"
          />
        )}
        {showScene && (
          <Suspense fallback={null}>
            <PortraitScene input={input} active={active} onReady={onReady} />
          </Suspense>
        )}
      </div>

      <div className="portrait-copy">
        <p className="label portrait-eyebrow">02 — THE PORTRAIT</p>
        <h2 className="display pt" aria-label="The Honourable One" data-cursor="text">
          <span className="pt-line outline"><span className="pt-in">THE</span></span>
          <span className="pt-line"><span className="pt-in">HONOURABLE</span></span>
          <span className="pt-line red"><span className="pt-in">ONE</span></span>
        </h2>
      </div>
      <p className="portrait-cap mono" aria-hidden="true">
        ORIGINAL PHOTOGRAPH<br />2.5D DEPTH ESTIMATE — NOT A 3D SCAN
      </p>
    </section>
  );
}
