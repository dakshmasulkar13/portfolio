import { useEffect, useState } from 'react';
import { NAV } from '../data/content';
import { ScrollTrigger, scrollToId } from '../lib/motion';

export default function Nav() {
  const [active, setActive] = useState<string>('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const triggers = NAV.map(({ id }) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && setActive(id),
      }),
    );
    const top = ScrollTrigger.create({ start: 0, end: 'top+=200', onLeaveBack: () => setActive('') });
    return () => {
      triggers.forEach((t) => t.kill());
      top.kill();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    document.body.style.overflow = '';
    // let the menu close before measuring
    requestAnimationFrame(() => scrollToId(id));
  };
  const current = NAV.find((n) => n.id === active);

  return (
    <>
      <header className="nav">
        <button className="nav-mark" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>DM</button>
        <span className="nav-now mono" aria-hidden="true">
          {current ? `${String(NAV.indexOf(current) + 1).padStart(2, '0')} / ${current.label}` : 'DAKSH MASULKAR'}
        </span>
        <nav aria-label="Primary">
          <ul className="nav-list">
            {NAV.map((n) => (
              <li key={n.id}>
                <button className={active === n.id ? 'is-on' : ''} onClick={() => go(n.id)}>{n.label}</button>
              </li>
            ))}
          </ul>
        </nav>
        <button className="nav-burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'CLOSE' : 'MENU'}
        </button>
      </header>
      <div id="menu" className={`menu${open ? ' is-open' : ''}`} aria-hidden={!open}>
        {NAV.map((n, i) => (
          <button key={n.id} tabIndex={open ? 0 : -1} onClick={() => go(n.id)}>
            <small>{String(i + 1).padStart(2, '0')}</small>
            {n.label}
          </button>
        ))}
      </div>
    </>
  );
}
