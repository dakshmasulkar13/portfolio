import { useLayoutEffect, type RefObject } from 'react';
import { gsap } from '../lib/motion';
import { useReducedMotion } from './useMedia';

/** Fade-up reveal for any descendant carrying `data-reveal`. */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    if (reduced || !scope.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 44,
          opacity: 0,
          duration: 1.1,
          ease: 'power3.out',
          delay: Number(el.dataset.delay ?? 0),
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });
    }, scope);
    return () => ctx.revert();
  }, [reduced, scope]);
}
