import { useLayoutEffect, useRef } from 'react';
import { EDUCATION, RECORDS } from '../data/content';
import { gsap } from '../lib/motion';
import { useReducedMotion } from '../hooks/useMedia';

export default function Education() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.to('.timeline-line i', {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.timeline', start: 'top 75%', end: 'bottom 60%', scrub: true },
      });
      gsap.from('.timeline > *:not(.timeline-line)', {
        opacity: 0, y: 36, duration: 1, ease: 'power3.out', stagger: 0.1,
        scrollTrigger: { trigger: '.timeline', start: 'top 80%', once: true },
      });
      gsap.from('.record', {
        opacity: 0, y: 30, duration: 0.8, ease: 'power3.out', stagger: 0.07,
        scrollTrigger: { trigger: '.records', start: 'top 88%', once: true },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} id="education" className="section edu" aria-label="Education and experience">
      <div className="sec-head">
        <span className="label">06 — EXPERIENCE &amp; EDUCATION</span>
        <span className="sec-rule" />
        <span className="mono">THE PATH SO FAR</span>
      </div>
      <div className="edu-grid">
        <div className="timeline">
          <div className="timeline-line" aria-hidden="true"><i /></div>
          <span className="t-node" aria-hidden="true" />
          <p className="t-when mono">EDUCATION</p>
          <h2 className="display t-school">{EDUCATION.institution}</h2>
          <p className="t-degree">{EDUCATION.degree}</p>
          <p className="t-status mono">CURRENT STATUS: {EDUCATION.status}</p>
        </div>
      </div>
      <div className="records">
        {RECORDS.map((r) => (
          <div className="record" key={r.title}>
            <h3>{r.title}</h3>
            {r.items.length ? (
              <ul>{r.items.map((i) => <li key={i}>{i}</li>)}</ul>
            ) : (
              <p className="empty mono">NOTHING VERIFIED YET — TO BE ADDED</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
