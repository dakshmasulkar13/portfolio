import { useLayoutEffect, useRef } from 'react';
import { PROJECTS, type Project } from '../data/content';
import { gsap } from '../lib/motion';
import { useReducedMotion } from '../hooks/useMedia';

function Link({ href, label }: { href: string; label: string }) {
  if (href) return <a className="btn" href={href} target="_blank" rel="noopener noreferrer">{label} <span className="arr">↗</span></a>;
  return <button type="button" className="btn is-placeholder" disabled title="Placeholder — nothing public yet">{label} · SOON</button>;
}

function Preview({ kind }: { kind: Project['preview'] }) {
  if (kind === 'study')
    return (
      <div className="pv pv-study">
        <div className="side">{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</div>
        <div className="main">
          <div />
          <div className="grid">{Array.from({ length: 6 }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</div>
        </div>
      </div>
    );
  if (kind === 'voice') {
    const hs = [30, 55, 80, 45, 95, 60, 35, 85, 50, 70, 40, 90, 55, 30, 65, 45];
    return <div className="pv pv-voice">{hs.map((h, i) => <i key={i} style={{ ['--h' as string]: h, ['--i' as string]: i }} />)}</div>;
  }
  return (
    <div className="pv pv-college">
      {Array.from({ length: 24 }, (_, i) => <i key={i} className={[3, 8, 14, 20].includes(i) ? 'k' : ''} style={{ ['--i' as string]: i }} />)}
    </div>
  );
}

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      // Desktop: pinned horizontal showcase
      mm.add('(min-width: 900px)', () => {
        if (reduced) return;
        const track = root.current!.querySelector<HTMLElement>('.proj-track')!;
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
        gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: {
            trigger: '.proj-pin', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6,
            invalidateOnRefresh: true, anticipatePin: 1,
          },
        });
        gsap.to('.proj-bar i', {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: '.proj-pin', start: 'top top', end: () => `+=${dist()}`, scrub: true, invalidateOnRefresh: true },
        });
      });
      // Mobile / reduced motion: stacked cards that reveal on scroll
      mm.add('(max-width: 899px)', () => {
        if (reduced) return;
        gsap.utils.toArray<HTMLElement>('.card').forEach((c) =>
          gsap.from(c, { opacity: 0, y: 50, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } }),
        );
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} id="projects" className="projects" aria-label="Projects">
      <div className="proj-pin">
        <div className="proj-track">
          <header className="proj-intro">
            <p className="label">05 — WORK</p>
            <h2 className="display">THINGS I'M BUILDING</h2>
            <p>Early-stage work, shown honestly. Nothing here is claimed as shipped or deployed.</p>
          </header>
          {PROJECTS.map((p) => (
            <article className="card" key={p.no} data-cursor={`label:${p.no}`}>
              <div className="card-main">
                <div className="card-top">
                  <span className="card-no">{p.no}</span>
                  <span className="status mono">{p.status}</span>
                </div>
                <div>
                  <h3 className="display card-title">{p.title}</h3>
                  <p className="card-desc" style={{ marginTop: '1rem' }}>{p.desc}</p>
                </div>
                <ul className="tags mono" aria-label="Technologies">
                  {p.tech.map((t) => <li key={t}>{t}</li>)}
                </ul>
                <div className="card-links">
                  <Link href={p.github} label="GITHUB" />
                  <Link href={p.demo} label="LIVE DEMO" />
                </div>
              </div>
              <div className="preview" aria-hidden="true">
                <Preview kind={p.preview} />
                <span className="preview-cap mono">CONCEPT PREVIEW — ILLUSTRATIVE, NOT A SCREENSHOT</span>
              </div>
            </article>
          ))}
        </div>
        <div className="proj-bar" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
