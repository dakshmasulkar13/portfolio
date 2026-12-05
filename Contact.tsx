import { useLayoutEffect, useRef } from 'react';
import { CONTACT, FOOTER, LINKS } from '../data/content';
import { gsap } from '../lib/motion';
import { useReducedMotion } from '../hooks/useMedia';
import LoopVideo from './LoopVideo';

function Action({ href, label, solid, download, external = true }: {
  href: string; label: string; solid?: boolean; download?: boolean; external?: boolean;
}) {
  if (!href)
    return (
      <button type="button" className="btn is-placeholder" disabled title="Placeholder — add your link in src/data/content.ts">
        {label} · ADD LINK
      </button>
    );
  return (
    <a
      className={`btn${solid ? ' is-solid' : ''}`}
      href={href}
      {...(download ? { download: true } : {})}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {label} <span className="arr">{download ? '↓' : '→'}</span>
    </a>
  );
}

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.contact-title .in', {
        yPercent: 112, duration: 1.3, ease: 'power4.out', stagger: 0.12,
        scrollTrigger: { trigger: '.contact-title', start: 'top 80%', once: true },
      });
      gsap.from('.contact-text, .contact-actions, .footer', {
        opacity: 0, y: 28, duration: 1, ease: 'power3.out', stagger: 0.12,
        scrollTrigger: { trigger: '.contact-text', start: 'top 92%', once: true },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  const mail = LINKS.email ? `mailto:${LINKS.email}` : '';
  return (
    <section ref={root} id="contact" className="section contact" aria-label="Contact">
      <LoopVideo name="atmosphere" veil={0.5} />
      <div className="contact-inner">
        <div className="sec-head">
          <span className="label">07 — CONTACT</span>
          <span className="sec-rule" />
        </div>
        <h2 className="display contact-title" aria-label={CONTACT.headline.join(' ')} data-cursor="text">
          {CONTACT.headline.map((l, i) => (
            <span className={`line${i === 2 ? ' red' : ''}`} key={l} aria-hidden="true"><span className="in">{l}</span></span>
          ))}
        </h2>
        <p className="contact-text">{CONTACT.text}</p>
        <div className="contact-actions">
          <Action href={mail} label="EMAIL" external={false} />
          <Action href={LINKS.linkedin} label="LINKEDIN" />
          <Action href={LINKS.github} label="GITHUB" />
          <Action href={LINKS.resume} label="DOWNLOAD RESUME" download external={false} solid />
          <Action href={mail} label="CONTACT ME" external={false} solid />
        </div>
        <footer className="footer mono">
          <span>{FOOTER.left}</span>
          <span>{FOOTER.right}</span>
        </footer>
      </div>
    </section>
  );
}
