import { useLayoutEffect, useRef } from 'react';
import { ABOUT } from '../data/content';
import { gsap } from '../lib/motion';
import { useReducedMotion } from '../hooks/useMedia';

export default function About() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    let ctx: gsap.Context | undefined;
    let dead = false;
    // Wait for fonts so line breaks are final, then group words into their rendered lines.
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (dead || !root.current) return;
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.about-text').forEach((p) => {
          const words = Array.from(p.querySelectorAll<HTMLElement>('.wi'));
          const lines: HTMLElement[][] = [];
          let lastTop = -1;
          words.forEach((w) => {
            const top = Math.round(w.parentElement!.offsetTop);
            if (Math.abs(top - lastTop) > 4) { lines.push([]); lastTop = top; }
            lines[lines.length - 1].push(w);
          });
          lines.forEach((ws, i) => {
            gsap.from(ws, {
              yPercent: 120, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.015,
              scrollTrigger: { trigger: ws[0].parentElement, start: 'top 92%', once: true },
              delay: Math.min(i, 2) * 0.05,
            });
          });
        });
        gsap.from('.about-ghost', {
          xPercent: 8, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        });
        gsap.utils.toArray<HTMLElement>('.about-no b').forEach((b) =>
          gsap.from(b, { opacity: 0, x: -24, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 90%', once: true } }),
        );
      }, root);
    });
    return () => { dead = true; ctx?.revert(); };
  }, [reduced]);

  return (
    <section ref={root} id="about" className="section about" aria-label="About">
      <div className="about-ghost" aria-hidden="true">ABOUT</div>
      <div className="sec-head">
        <span className="label">03 — ABOUT</span>
        <span className="sec-rule" />
        <span className="mono">THREE CHAPTERS</span>
      </div>
      {ABOUT.map((a) => (
        <article className="about-item" key={a.no}>
          <div className="about-no">
            <b>{a.no}</b>
            <span className="label">{a.title}</span>
          </div>
          <p className="about-text" aria-label={a.text}>
            {a.text.split(' ').map((w, i) => (
              <span key={i} aria-hidden="true">
                <span className="w"><span className="wi">{w}</span></span>{' '}
              </span>
            ))}
          </p>
        </article>
      ))}
    </section>
  );
}
