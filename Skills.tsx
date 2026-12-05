import { useLayoutEffect, useRef, useState } from 'react';
import { SKILLS } from '../data/content';
import { gsap } from '../lib/motion';
import { useReducedMotion } from '../hooks/useMedia';
import LoopVideo from './LoopVideo';

export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null); // touch: tap to expand

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.skill', {
        opacity: 0, duration: 0.9, ease: 'power2.out', stagger: { each: 0.06, from: 'start' },
        scrollTrigger: { trigger: '.skill-grid', start: 'top 85%', once: true },
      });
      gsap.from('.skills-title', {
        yPercent: 30, opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.skills-title', start: 'top 90%', once: true },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  // Red marker follows the cursor inside the hovered cell
  const track = (e: React.PointerEvent<HTMLElement>) => {
    const t = e.currentTarget, r = t.getBoundingClientRect();
    t.style.setProperty('--mx', `${e.clientX - r.left}px`);
    t.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <section ref={root} id="skills" className="section skills" aria-label="Technical arsenal">
      <LoopVideo name="industrial" veil={0.72} />
      <div className="sec-head">
        <span className="label">04 — TECHNICAL ARSENAL</span>
        <span className="sec-rule" />
        <span className="mono">{String(SKILLS.length).padStart(2, '0')} TOOLS</span>
      </div>
      <h2 className="display skills-title">WHAT I'M LEARNING</h2>
      <p className="skills-note">
        A learning portfolio, not a résumé of expertise. Each of these is something I'm actively practising and building with.
      </p>
      <ul className="skill-grid">
        {SKILLS.map((s, i) => (
          <li
            key={s.name}
            className={`skill${open === i ? ' is-open' : ''}`}
            tabIndex={0}
            role="button"
            aria-expanded={open === i}
            data-cursor="text"
            onPointerMove={track}
            onClick={() => setOpen(open === i ? null : i)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(open === i ? null : i))}
          >
            <span className="skill-dot" aria-hidden="true" />
            <span className="skill-no mono">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <h3 className="skill-name">{s.name}</h3>
              <p className="skill-desc">{s.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
