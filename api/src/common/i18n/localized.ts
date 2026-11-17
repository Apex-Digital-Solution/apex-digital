export const LOCALES = ['en', 'my'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

/** Shape stored in every localised JSON column. `my` = Burmese (ISO 639-1). */
export interface LocalizedText {
  en: string;
  my: string;
}

export function isLocalizedText(value: unknown): value is LocalizedText {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  return (
    keys.length > 0 &&
    keys.every((k) => (LOCALES as readonly string[]).includes(k)) &&
    keys.every((k) => typeof (value as Record<string, unknown>)[k] === 'string')
  );
}

export function parseLocale(input: unknown): Locale {
  return (LOCALES as readonly string[]).includes(String(input))
    ? (input as Locale)
    : DEFAULT_LOCALE;
}

/**
 * Deeply replaces every `{ en, my }` object with the string for `locale`,
 * falling back to English when the translation is empty.
 */
export function localize<T>(value: T, locale: Locale): unknown {
  if (Array.isArray(value)) return value.map((v) => localize(v, locale));
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Date) return value;
  if (typeof (value as { toJSON?: unknown }).toJSON === 'function')
    return value; // Decimal etc.
  if (isLocalizedText(value)) {
    const text = value[locale]?.trim();
    return text ? value[locale] : (value.en ?? '');
  }
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
    out[key] = localize(v, locale);
  }
  return out;
}

/** Builds a `{ en, my }` value; handy for seeds and defaults. */
export const L = (en: string, my = ''): LocalizedText => ({ en, my });
