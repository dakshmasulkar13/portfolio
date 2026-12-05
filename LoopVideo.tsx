import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useMedia';

interface Props {
  name: 'atmosphere' | 'industrial';
  veil?: number;
}

/**
 * Muted, inline, looping background. Sources are only attached when the section
 * nears the viewport, and playback pauses when it leaves, so it never competes with
 * scrolling. Poster + dark backdrop are the fallback (and the reduced-motion state).
 */
export default function LoopVideo({ name, veil = 0.55 }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const v = video.current;
    const w = wrap.current;
    if (!v || !w || reduced) return;
    let loaded = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!loaded) {
            loaded = true;
            v.innerHTML = `<source src="/media/${name}.webm" type="video/webm"><source src="/media/${name}.mp4" type="video/mp4">`;
            v.load();
          }
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(w);
    return () => io.disconnect();
  }, [name, reduced]);

  return (
    <div ref={wrap} className="loopvideo" aria-hidden="true" style={{ ['--veil' as string]: veil }}>
      <video
        ref={video}
        muted
        loop
        playsInline
        autoPlay
        preload="none"
        poster={`/media/${name}-poster.jpg`}
        tabIndex={-1}
      />
      <div className="loopvideo-veil" />
    </div>
  );
}
