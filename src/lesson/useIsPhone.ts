import { useEffect, useState } from 'react';

const QUERY = '(max-width: 760px) and (pointer: coarse)';

/** True on a phone-sized touch screen: Real tasks need a laptop. */
export function useIsPhone(): boolean {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const on = () => setPhone(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return phone;
}
