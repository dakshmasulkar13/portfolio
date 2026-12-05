import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/motion';

export default function Progress() {
  const bar = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(bar.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: document.documentElement, start: 0, end: 'max', scrub: 0.2 },
      });
    });
    return () => ctx.revert();
  }, []);
  return (
    <div className="progress" role="presentation">
      <i ref={bar} />
    </div>
  );
}
