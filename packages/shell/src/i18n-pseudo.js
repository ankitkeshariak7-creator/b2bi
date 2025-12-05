const ACCENT_MAP = {
  A: 'Å',
  B: 'Ɓ',
  C: 'Ç',
  D: 'Đ',
  E: 'Ë',
  F: 'Ƒ',
  G: 'Ğ',
  H: 'Ħ',
  I: 'Ï',
  J: 'Ĵ',
  K: 'Ķ',
  L: 'Ŀ',
  M: 'M',
  N: 'Ñ',
  O: 'Ö',
  P: 'Þ',
  Q: 'Q',
  R: 'Ŗ',
  S: 'Š',
  T: 'Ŧ',
  U: 'Ü',
  V: 'V',
  W: 'Ŵ',
  X: 'Ẋ',
  Y: 'Ÿ',
  Z: 'Ž',
  a: 'å',
  b: 'ƀ',
  c: 'ç',
  d: 'đ',
  e: 'ë',
  f: 'ƒ',
  g: 'ğ',
  h: 'ħ',
  i: 'ï',
  j: 'ĵ',
  k: 'ķ',
  l: 'ŀ',
  m: 'm',
  n: 'ñ',
  o: 'ö',
  p: 'þ',
  q: 'ʠ',
  r: 'ŗ',
  s: 'š',
  t: 'ŧ',
  u: 'ü',
  v: 'ʋ',
  w: 'ŵ',
  x: 'ẋ',
  y: 'ÿ',
  z: 'ž'
};

function accentify(segment) {
  return segment
    .split('')
    .map((c) => ACCENT_MAP[c] ?? c)
    .join('');
}

// Expand strings ~30% to simulate longer locales.
function padForExpansion(text, ratio = 0.3) {
  const extra = Math.ceil(text.length * ratio);
  // use a neutral fill char; ◌ works well, but space + ~ is visible
  return '«' + text + ' ~'.repeat(Math.max(0, Math.min(extra, 20))) + '»';
}

function pseudoTransform(text) {
  // Protect i18next placeholders {{var}} and HTML/React-like tags <...>
  const parts = text.split(/(\{\{.*?\}\}|<[^>]+>)/g);
  const transformed = parts
    .map((part) => {
      if (!part) return part;
      const isPlaceholder = part.startsWith('{{') && part.endsWith('}}');
      const isTag = part.startsWith('<') && part.endsWith('>');
      if (isPlaceholder || isTag) return part;
      return accentify(part);
    })
    .join('');

  const bracketed = `${transformed}`;
  return padForExpansion(bracketed, 0.35);
}

export const pseudoPostProcessor = {
  name: 'pseudo',
  type: 'postProcessor',
  process: (value, key, options, translator) => {
    // Allow opt-out per key with { pseudo: false }
    if (options?.pseudo === false) return value;
    // Don’t transform empty or non-strings
    if (typeof value !== 'string' || value.trim() === '') return value;
    const tKey = key[0].split(':')[1];
    if (tKey === value) return value;
    return pseudoTransform(value);
  }
};
