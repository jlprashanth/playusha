import { useEffect, useState } from 'react';

/**
 * Tiny hash router. Hash URLs work on GitHub Pages without a 404 fallback
 * and keep working offline from the service worker.
 *   #/              home
 *   #/m/<moduleId>  module
 *   #/l/<lessonId>  lesson
 */
export type Route = { name: 'home' } | { name: 'module'; id: string } | { name: 'lesson'; id: string };

export function parseHash(hash: string): Route {
  const [, kind, id] = hash.replace(/^#/, '').split('/');
  if (kind === 'm' && id) return { name: 'module', id: decodeURIComponent(id) };
  if (kind === 'l' && id) return { name: 'lesson', id: decodeURIComponent(id) };
  return { name: 'home' };
}

export function href(route: Route): string {
  if (route.name === 'module') return `#/m/${encodeURIComponent(route.id)}`;
  if (route.name === 'lesson') return `#/l/${encodeURIComponent(route.id)}`;
  return '#/';
}

export function navigate(route: Route): void {
  window.location.hash = href(route);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
