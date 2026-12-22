/** Who the app greets. `te` is the name in Telugu script, when we have one. */
export interface Name {
  en: string;
  te?: string;
}

export const DEFAULT_NAME: Name = { en: 'Tester' };

/** Whether this person can use the app in Tenglish. Everyone else gets English only, with no switch. */
export const hasTenglish = (name: Name): boolean => name.te !== undefined;

const MAX_LENGTH = 20;

/** Names with a Telugu form. index.html matches the same keys to pick the web app manifest. */
const KNOWN: Record<string, Name> = {
  yusha: { en: 'Prathyusha', te: 'ప్రత్యూష' },
  prathyusha: { en: 'Prathyusha', te: 'ప్రత్యూష' },
};

/**
 * The name in a share link's `?for=` value, or undefined if there is no usable one.
 * Combining marks count as part of a letter, so names in Indian scripts survive.
 */
export function resolveName(raw: string | null): Name | undefined {
  if (raw === null) return undefined;
  const key = raw.trim().toLowerCase();
  if (Object.hasOwn(KNOWN, key)) return KNOWN[key];

  const en = raw
    .replace(/\s/g, ' ')
    .replace(/[^\p{L}\p{M} ]/gu, '')
    .replace(/ +/g, ' ')
    .trim()
    .replace(/(^| )(\p{L})/gu, (_, gap: string, first: string) => gap + first.toUpperCase());
  if (!/\p{L}/u.test(en) || [...en].length > MAX_LENGTH) return undefined;
  return { en };
}
