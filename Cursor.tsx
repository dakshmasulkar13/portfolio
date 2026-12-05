import { useEffect, useRef } from 'react';
import { gsap } from '../lib/motion';
import { useFinePointer } from '../hooks/useMedia';

/**
 * Red-centred cursor. Elements opt in with data-cursor:
 *   data-cursor="text"        → larger ring (interactive typography)
 *   data-cursor="label:01"    → filled ring carrying a short label
 * Links and buttons get the default "link" ring automatically.
 * Disabled entirely on touch / coarse pointers.
 */
export default function Cursor() {
  const fine = useFinePointer();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!fine || !dot.current || !ring.current) return;
    const root = document.documentElement;
    root.classList.add('has-cursor');
    gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50 });
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' });

    const setMode = (target: EventTarget | null) => {
      const r = ring.current!;
      r.classList.remove('is-link', 'is-label', 'is-text');
      const el = (target as HTMLElement | null)?.closest?.<HTMLElement>('[data-cursor], a, button, [role="button"]');
      if (!el) return;
      const mode = el.dataset.cursor;
      if (mode === 'text') r.classList.add('is-text');
      else if (mode?.startsWith('label:')) {
        r.classList.add('is-label');
        if (label.current) label.current.textContent = mode.slice(6);
      } else r.classList.add('is-link');
    };
    const move = (e: PointerEvent) => {
      root.classList.add('cursor-on');
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    };
    const over = (e: MouseEvent) => setMode(e.target);
    const leave = () => root.classList.remove('cursor-on');
    const down = () => gsap.to(ring.current, { scaleX: 0.8, scaleY: 0.8, duration: 0.2 });
    const up = () => gsap.to(ring.current, { scaleX: 1, scaleY: 1, duration: 0.3 });

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('mouseover', over);
    document.addEventListener('mouseleave', leave);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      root.classList.remove('has-cursor', 'cursor-on');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('mouseover', over);
      document.removeEventListener('mouseleave', leave);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, [fine]);

  if (!fine) return null;
  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true"><span ref={label} /></div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
