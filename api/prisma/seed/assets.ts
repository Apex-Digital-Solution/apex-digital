/**
 * Seed artwork generated in code: the APEX wordmark (recreated without "POS"),
 * a square brand mark, an Open Graph card and neutral placeholder imagery.
 * Everything is replaceable from the admin Media library.
 */

export const BRAND = {
  primary: '#0066CC',
  mid: '#3385D6',
  pale: '#CCE0F5',
  ink: '#0F172A',
  muted: '#475569',
  surface: '#F5F7FA',
};

/** "APEX" wordmark; the E is the three stacked bars from the brand mark. */
export function logoSvg(variant: 'color' | 'white' = 'color') {
  const solid = variant === 'color' ? BRAND.primary : '#FFFFFF';
  const mid = variant === 'color' ? BRAND.mid : '#99C2EB';
  const pale = variant === 'color' ? BRAND.pale : 'rgba(204,224,245,0.7)';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 352" role="img" aria-label="Apex">
  <path fill="${solid}" fill-rule="evenodd" d="M12 350 L165 1 H223 L350 350 H259 L238 287 H123 L103 350 Z M143 221 H219 L181 99 Z"/>
  <path fill="${solid}" fill-rule="evenodd" d="M390 1 H546 C623 1 667 47 667 116 C667 185 623 231 546 231 H474 V350 H390 Z M474 66 V166 H534 C567 166 584 147 584 116 C584 85 567 66 534 66 Z"/>
  <path fill="${solid}" d="M792 1 H1090 V96 H745 V48 C745 22 766 1 792 1 Z"/>
  <path fill="${mid}" d="M747 116 H978 V171 C978 197 957 218 931 218 H700 V163 C700 137 721 116 747 116 Z"/>
  <path fill="${pale}" d="M697 238 H928 V303 C928 329 907 350 881 350 H650 V285 C650 259 671 238 697 238 Z"/>
  <path fill="${solid}" d="M1045 1 H1136 L1271 350 H1180 Z"/>
  <path fill="${solid}" d="M1180 1 H1271 L1086 350 H995 Z"/>
</svg>`;
}

/** Square mark (the three bars) used as favicon / app icon. */
export function markSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Apex">
  <rect width="64" height="64" rx="14" fill="${BRAND.primary}"/>
  <path fill="#FFFFFF" d="M24 12 H52 V22 H19 V17 C19 14.2 21.2 12 24 12 Z"/>
  <path fill="#99C2EB" d="M20 27 H47 V32 C47 34.8 44.8 37 42 37 H15 V32 C15 29.2 17.2 27 20 27 Z"/>
  <path fill="#CCE0F5" d="M16 42 H43 V47 C43 49.8 40.8 52 38 52 H11 V47 C11 44.2 13.2 42 16 42 Z"/>
</svg>`;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Splits a headline into two lines at a word boundary near `max` characters. */
function twoLines(text: string, max = 31): [string, string] {
  if (text.length <= max) return [text, ''];
  const cut = text.lastIndexOf(' ', max);
  const at = cut > 0 ? cut : max;
  return [
    text.slice(0, at).trim(),
    text
      .slice(at)
      .trim()
      .slice(0, max + 6),
  ];
}

/** 1200×630 social share card. */
export function ogSvg(title: string, subtitle: string) {
  const [line1, line2] = twoLines(title);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${BRAND.surface}"/>
  <g opacity="0.9">
    <rect x="900" y="56" width="260" height="48" rx="24" fill="${BRAND.primary}"/>
    <rect x="860" y="120" width="260" height="48" rx="24" fill="${BRAND.mid}"/>
    <rect x="820" y="184" width="260" height="48" rx="24" fill="${BRAND.pale}"/>
  </g>
  <g transform="translate(80 80) scale(0.25)">${logoSvg('color').replace(/<\/?svg[^>]*>/g, '')}</g>
  <text x="80" y="340" font-family="Segoe UI, Manrope, Arial, sans-serif" font-size="58" font-weight="800" fill="${BRAND.ink}">${esc(line1)}</text>
  <text x="80" y="410" font-family="Segoe UI, Manrope, Arial, sans-serif" font-size="58" font-weight="800" fill="${BRAND.primary}">${esc(line2)}</text>
  <text x="80" y="500" font-family="Segoe UI, Manrope, Arial, sans-serif" font-size="28" fill="${BRAND.muted}">${esc(subtitle)}</text>
  <rect x="80" y="550" width="120" height="8" rx="4" fill="${BRAND.primary}"/>
</svg>`;
}

/** Placeholder project cover: a clean product mock-up (browser or phone) in an accent tone. */
export function projectCoverSvg(
  accent: string,
  tint: string,
  kind: 'web' | 'mobile' | 'dashboard',
) {
  const frame =
    kind === 'mobile'
      ? `<g transform="translate(560 90)">
          <rect width="480" height="820" rx="64" fill="#0F172A"/>
          <rect x="18" y="18" width="444" height="784" rx="50" fill="#FFFFFF"/>
          <rect x="190" y="34" width="100" height="14" rx="7" fill="#0F172A"/>
          <rect x="54" y="96" width="200" height="22" rx="11" fill="${accent}"/>
          <rect x="54" y="136" width="300" height="14" rx="7" fill="#CBD5E1"/>
          <rect x="54" y="186" width="372" height="220" rx="28" fill="${tint}"/>
          <circle cx="140" cy="296" r="46" fill="${accent}" opacity="0.85"/>
          <rect x="54" y="436" width="176" height="150" rx="24" fill="#F1F5F9"/>
          <rect x="250" y="436" width="176" height="150" rx="24" fill="#F1F5F9"/>
          <rect x="76" y="460" width="60" height="60" rx="16" fill="${accent}" opacity="0.25"/>
          <rect x="272" y="460" width="60" height="60" rx="16" fill="${accent}" opacity="0.25"/>
          <rect x="54" y="616" width="372" height="76" rx="38" fill="${accent}"/>
          <rect x="54" y="716" width="372" height="18" rx="9" fill="#E2E8F0"/>
        </g>`
      : `<g transform="translate(150 110)">
          <rect x="10" y="18" width="1300" height="780" rx="28" fill="#0F172A" opacity="0.08"/>
          <rect width="1300" height="780" rx="28" fill="#FFFFFF"/>
          <rect width="1300" height="64" rx="28" fill="#F1F5F9"/>
          <rect y="36" width="1300" height="28" fill="#F1F5F9"/>
          <circle cx="40" cy="32" r="9" fill="#F87171"/><circle cx="68" cy="32" r="9" fill="#FBBF24"/><circle cx="96" cy="32" r="9" fill="#34D399"/>
          <rect x="420" y="20" width="460" height="24" rx="12" fill="#FFFFFF"/>
          ${
            kind === 'dashboard'
              ? `<rect x="0" y="64" width="240" height="716" fill="#F8FAFC"/>
                 <rect x="32" y="104" width="150" height="20" rx="10" fill="${accent}"/>
                 ${[0, 1, 2, 3, 4].map((i) => `<rect x="32" y="${160 + i * 48}" width="${120 + (i % 2) * 40}" height="14" rx="7" fill="#CBD5E1"/>`).join('')}
                 ${[0, 1, 2].map((i) => `<rect x="${280 + i * 330}" y="104" width="300" height="140" rx="20" fill="${i === 0 ? accent : '#F1F5F9'}"/><rect x="${304 + i * 330}" y="134" width="120" height="16" rx="8" fill="${i === 0 ? '#FFFFFF' : '#94A3B8'}" opacity="0.8"/><rect x="${304 + i * 330}" y="172" width="180" height="34" rx="10" fill="${i === 0 ? '#FFFFFF' : '#0F172A'}" opacity="${i === 0 ? 0.9 : 0.75}"/>`).join('')}
                 <rect x="280" y="276" width="630" height="460" rx="20" fill="#F8FAFC"/>
                 <polyline points="320,660 410,600 500,630 590,520 680,560 770,440 860,480" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
                 <rect x="940" y="276" width="320" height="460" rx="20" fill="${tint}"/>
                 ${[0, 1, 2, 3, 4].map((i) => `<rect x="970" y="${310 + i * 80}" width="260" height="52" rx="14" fill="#FFFFFF"/>`).join('')}`
              : `<rect x="70" y="110" width="140" height="22" rx="11" fill="${accent}"/>
                 ${[0, 1, 2, 3].map((i) => `<rect x="${760 + i * 110}" y="114" width="80" height="14" rx="7" fill="#CBD5E1"/>`).join('')}
                 <rect x="70" y="210" width="520" height="44" rx="12" fill="#0F172A"/>
                 <rect x="70" y="272" width="440" height="44" rx="12" fill="#0F172A"/>
                 <rect x="70" y="350" width="480" height="16" rx="8" fill="#94A3B8"/>
                 <rect x="70" y="380" width="400" height="16" rx="8" fill="#94A3B8"/>
                 <rect x="70" y="440" width="190" height="58" rx="29" fill="${accent}"/>
                 <rect x="280" y="440" width="170" height="58" rx="29" fill="none" stroke="#CBD5E1" stroke-width="3"/>
                 <rect x="690" y="190" width="540" height="340" rx="28" fill="${tint}"/>
                 <circle cx="830" cy="330" r="80" fill="${accent}" opacity="0.85"/>
                 <rect x="950" y="270" width="220" height="120" rx="20" fill="#FFFFFF" opacity="0.9"/>
                 ${[0, 1, 2].map((i) => `<rect x="${70 + i * 400}" y="580" width="360" height="150" rx="22" fill="#F8FAFC"/><rect x="${100 + i * 400}" y="610" width="56" height="56" rx="16" fill="${accent}" opacity="0.2"/><rect x="${176 + i * 400}" y="620" width="150" height="16" rx="8" fill="#0F172A" opacity="0.7"/><rect x="${176 + i * 400}" y="650" width="110" height="12" rx="6" fill="#94A3B8"/>`).join('')}`
          }
        </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
  <rect width="1600" height="1000" fill="${tint}"/>
  <rect width="1600" height="1000" fill="#FFFFFF" opacity="0.35"/>
  ${frame}
</svg>`;
}

/** Placeholder portrait: initials on a soft brand tint. */
export function avatarSvg(initials: string, bg: string, fg: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" role="img" aria-label="${esc(initials)}">
  <rect width="600" height="600" fill="${bg}"/>
  <circle cx="300" cy="250" r="110" fill="${fg}" opacity="0.12"/>
  <path d="M110 600 C130 450 210 390 300 390 C390 390 470 450 490 600 Z" fill="${fg}" opacity="0.12"/>
  <text x="300" y="285" text-anchor="middle" font-family="Manrope, Segoe UI, Arial, sans-serif" font-size="120" font-weight="800" fill="${fg}">${esc(initials)}</text>
</svg>`;
}

/** Placeholder client wordmark: simple geometric symbol + name. */
export function clientLogoSvg(
  name: string,
  color: string,
  shape: 'circle' | 'diamond' | 'arch' | 'leaf' | 'grid' | 'wave',
) {
  const symbols: Record<typeof shape, string> = {
    circle: `<circle cx="40" cy="60" r="26" fill="${color}"/><circle cx="40" cy="60" r="12" fill="#FFFFFF"/>`,
    diamond: `<rect x="20" y="40" width="40" height="40" rx="6" transform="rotate(45 40 60)" fill="${color}"/>`,
    arch: `<path d="M14 84 V60 A26 26 0 0 1 66 60 V84 H52 V62 A12 12 0 0 0 28 62 V84 Z" fill="${color}"/>`,
    leaf: `<path d="M14 86 C14 50 40 32 68 32 C68 66 48 86 14 86 Z" fill="${color}"/>`,
    grid: `<rect x="14" y="34" width="22" height="22" rx="5" fill="${color}"/><rect x="42" y="34" width="22" height="22" rx="5" fill="${color}" opacity="0.6"/><rect x="14" y="62" width="22" height="22" rx="5" fill="${color}" opacity="0.6"/><rect x="42" y="62" width="22" height="22" rx="5" fill="${color}"/>`,
    wave: `<path d="M12 70 C24 50 36 50 48 70 C56 82 64 82 72 70" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round"/><path d="M12 50 C24 30 36 30 48 50 C56 62 64 62 72 50" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" opacity="0.5"/>`,
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 120" role="img" aria-label="${esc(name)}">
  ${symbols[shape]}
  <text x="86" y="72" font-family="Manrope, Segoe UI, Arial, sans-serif" font-size="30" font-weight="700" fill="#334155">${esc(name)}</text>
</svg>`;
}
