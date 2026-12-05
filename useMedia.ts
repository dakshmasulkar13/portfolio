import { useSyncExternalStore } from 'react';

function useQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const useReducedMotion = () => useQuery('(prefers-reduced-motion: reduce)');
export const useFinePointer = () => useQuery('(hover: hover) and (pointer: fine)');
export const useDesktop = () => useQuery('(min-width: 900px)');
