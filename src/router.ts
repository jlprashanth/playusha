import { useEffect, useState } from 'react';

/**
 * Tiny hash router. Hash URLs work on GitHub Pages without a 404 fallback
 * and keep working offline from the service worker.
 *   #/              home
 *   #/m/<moduleId>  module
 *   #/l/<lessonId>  lesson
 *   #/practice      locator gym challenges
 *   #/practice/<id> one challenge
 *   #/welcome       first-run welcome, reopened from the home card
 */
export type Route =
  | { name: 'home' }
  | { name: 'module'; id: string }
  | { name: 'lesson'; id: string }
  | { name: 'practice'; id?: string }
  | { name: 'welcome' };

export function parseHash(hash: string): Route {
  const [, kind, id] = hash.replace(/^#/, '').split('/');
  if (kind === 'm' && id) return { name: 'module', id: decodeURIComponent(id) };
  if (kind === 'l' && id) return { name: 'lesson', id: decodeURIComponent(id) };
  if (kind === 'welcome') return { name: 'welcome' };
  if (kind === 'practice') return id ? { name: 'practice', id: decodeURIComponent(id) } : { name: 'practice' };
  return { name: 'home' };
}

export function href(route: Route): string {
  if (route.name === 'module') return `#/m/${encodeURIComponent(route.id)}`;
  if (route.name === 'lesson') return `#/l/${encodeURIComponent(route.id)}`;
  if (route.name === 'practice') return route.id ? `#/practice/${encodeURIComponent(route.id)}` : '#/practice';
  if (route.name === 'welcome') return '#/welcome';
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
