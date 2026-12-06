// harf-js — Arabic text & RTL utilities. Zero dependencies.

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

// Harakat, tanween, shadda, sukun, dagger alef, Quranic marks
const TASHKEEL_RE = /[ؐ-ًؚ-ٰٟۖ-ۜ۟-۪ۨ-ۭ]/g;
const TATWEEL_RE = /ـ/g;
const RTL_CHAR_RE = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const LTR_CHAR_RE = /[A-Za-zÀ-ɏͰ-ϿЀ-ӿ]/;
const ARABIC_CHAR_RE = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

/** Convert Western digits (0-9) to Arabic-Indic digits (٠-٩). */
export function toArabicDigits(input) {
  return String(input).replace(/[0-9]/g, (d) => ARABIC_DIGITS[d]);
}

/** Convert Arabic-Indic (٠-٩) and Persian (۰-۹) digits to Western digits (0-9). */
export function toWesternDigits(input) {
  return String(input)
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)));
}

/** Remove harakat / diacritics (tashkeel). "مُحَمَّد" → "محمد" */
export function stripTashkeel(text) {
  return String(text).replace(TASHKEEL_RE, '');
}

/** Remove tatweel / kashida. "مـــرحبا" → "مرحبا" */
export function stripTatweel(text) {
  return String(text).replace(TATWEEL_RE, '');
}

/**
 * Normalize Arabic text for search and comparison.
 * - removes tashkeel and tatweel
 * - أ إ آ ٱ → ا
 * - ى → ي
 * - ؤ → و , ئ → ي
 * - ة → ه (optional, on by default)
 * - Arabic/Persian digits → Western digits
 */
export function normalize(text, options = {}) {
  const { taMarbuta = true, hamza = true, digits = true } = options;
  let out = stripTatweel(stripTashkeel(text));
  out = out.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي');
  if (hamza) out = out.replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  if (taMarbuta) out = out.replace(/ة/g, 'ه');
  if (digits) out = toWesternDigits(out);
  return out.replace(/\s+/g, ' ').trim();
}

/** True if the two strings match after Arabic normalization. "إسلام" ≈ "اسلام" */
export function looseEquals(a, b, options) {
  return normalize(a, options) === normalize(b, options);
}

/** True if `text` contains `query`, ignoring tashkeel, hamza forms, etc. */
export function looseIncludes(text, query, options) {
  return normalize(text, options).includes(normalize(query, options));
}

/** True if the text contains any Arabic letter. */
export function hasArabic(text) {
  return ARABIC_CHAR_RE.test(String(text));
}

/**
 * Detect text direction from the first strong character (like dir="auto").
 * Returns 'rtl', 'ltr', or 'neutral' (numbers / symbols only).
 */
export function getDirection(text) {
  for (const ch of String(text)) {
    if (RTL_CHAR_RE.test(ch)) return 'rtl';
    if (LTR_CHAR_RE.test(ch)) return 'ltr';
  }
  return 'neutral';
}

/** Shortcut: getDirection(text) === 'rtl' */
export function isRTL(text) {
  return getDirection(text) === 'rtl';
}

/** Ratio (0-1) of Arabic letters among all letters. Useful for mixed text. */
export function arabicRatio(text) {
  let letters = 0;
  let arabic = 0;
  for (const ch of String(text)) {
    if (ARABIC_CHAR_RE.test(ch) && !/[٠-٩۰-۹ً-ٟـ]/.test(ch)) {
      letters++;
      arabic++;
    } else if (/\p{L}/u.test(ch)) {
      letters++;
    }
  }
  return letters === 0 ? 0 : arabic / letters;
}

const FLIP_MAP = {
  left: 'right', right: 'left',
  ltr: 'rtl', rtl: 'ltr',
  'margin-left': 'margin-right', 'margin-right': 'margin-left',
  'padding-left': 'padding-right', 'padding-right': 'padding-left',
  'border-left': 'border-right', 'border-right': 'border-left',
  'text-left': 'text-right', 'text-right': 'text-left',
  ml: 'mr', mr: 'ml', pl: 'pr', pr: 'pl',
};

/**
 * Flip a direction keyword, CSS property or utility class for RTL.
 * flip('left') → 'right', flip('ml-4') → 'mr-4', flip('text-left') → 'text-right'
 */
export function flip(value) {
  const v = String(value);
  if (FLIP_MAP[v]) return FLIP_MAP[v];
  const m = v.match(/^(-?)(ml|mr|pl|pr|left|right)-(.+)$/);
  if (m && FLIP_MAP[m[2]]) return `${m[1]}${FLIP_MAP[m[2]]}-${m[3]}`;
  for (const [from, to] of Object.entries(FLIP_MAP)) {
    if (from.includes('-') && v.startsWith(from)) return to + v.slice(from.length);
  }
  return v;
}

/**
 * Format a number the Arabic way.
 * formatNumber(1234567.5) → "١٬٢٣٤٬٥٦٧٫٥"
 * formatNumber(1500, { digits: 'western' }) → "1,500"
 */
export function formatNumber(value, options = {}) {
  const { digits = 'arabic', locale = 'ar-JO', ...intl } = options;
  const numberingSystem = digits === 'arabic' ? 'arab' : 'latn';
  return new Intl.NumberFormat(`${locale}-u-nu-${numberingSystem}`, intl).format(value);
}

/**
 * Format a currency amount in Arabic. Default: Jordanian Dinar.
 * formatCurrency(12.5) → "١٢٫٥٠٠ د.أ.‏"
 */
export function formatCurrency(value, currency = 'JOD', options = {}) {
  return formatNumber(value, { ...options, style: 'currency', currency });
}

/**
 * Format a date in the Hijri (Umm al-Qura) calendar.
 * formatHijri(new Date('2026-03-20')) → "١ شوال ١٤٤٧ هـ"
 */
export function formatHijri(date = new Date(), options = {}) {
  const { digits = 'arabic', ...intl } = options;
  const nu = digits === 'arabic' ? 'arab' : 'latn';
  const fmt = new Intl.DateTimeFormat(`ar-u-ca-islamic-umalqura-nu-${nu}`, {
    day: 'numeric', month: 'long', year: 'numeric', ...intl,
  });
  return fmt.format(date);
}

/** Get Hijri date parts as numbers: { year, month, day }. */
export function toHijri(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
    day: 'numeric', month: 'numeric', year: 'numeric',
  }).formatToParts(date);
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

/**
 * Make a URL slug that keeps Arabic letters.
 * slugify('مرحباً بالعالم 2026!') → "مرحبا-بالعالم-2026"
 */
export function slugify(text) {
  return toWesternDigits(stripTatweel(stripTashkeel(text)))
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Wrap text with Unicode direction isolates so mixed Arabic/English
 * (e.g. names, phone numbers inside Arabic sentences) renders in order.
 */
export function isolate(text, dir = 'auto') {
  const open = dir === 'rtl' ? '⁧' : dir === 'ltr' ? '⁦' : '⁨';
  return `${open}${text}⁩`;
}

const ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
const TEENS = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
const TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const HUNDREDS = ['', 'مائة', 'مئتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
const SCALES = [
  null,
  ['ألف', 'ألفان', 'آلاف'],
  ['مليون', 'مليونان', 'ملايين'],
  ['مليار', 'ملياران', 'مليارات'],
];

function under1000(n) {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  const words = [];
  if (h) words.push(HUNDREDS[h]);
  if (rest) {
    if (rest < 10) words.push(ONES[rest]);
    else if (rest < 20) words.push(TEENS[rest - 10]);
    else {
      const o = rest % 10;
      const t = Math.floor(rest / 10);
      words.push(o ? `${ONES[o]} و${TENS[t]}` : TENS[t]);
    }
  }
  return words.join(' و');
}

/**
 * Spell out a whole number in Arabic words (masculine, nominative).
 * Handy for invoices and cheques. Supports 0 to 999,999,999,999.
 * toWords(1250) → "ألف ومئتان وخمسون"
 */
export function toWords(num) {
  const n = Math.floor(Math.abs(Number(num)));
  if (!Number.isFinite(n) || n > 999_999_999_999) throw new RangeError('toWords supports 0 to 999,999,999,999');
  if (n === 0) return 'صفر';
  const groups = [];
  let rest = n;
  while (rest > 0) {
    groups.push(rest % 1000);
    rest = Math.floor(rest / 1000);
  }
  const parts = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (!g) continue;
    if (i === 0) {
      parts.push(under1000(g));
    } else {
      const [one, two, plural] = SCALES[i];
      if (g === 1) parts.push(one);
      else if (g === 2) parts.push(two);
      else if (g >= 3 && g <= 10) parts.push(`${under1000(g)} ${plural}`);
      else parts.push(`${under1000(g)} ${one}`);
    }
  }
  const words = parts.join(' و');
  return Number(num) < 0 ? `سالب ${words}` : words;
}

export default {
  toArabicDigits, toWesternDigits, stripTashkeel, stripTatweel, normalize,
  looseEquals, looseIncludes, hasArabic, getDirection, isRTL, arabicRatio,
  flip, formatNumber, formatCurrency, formatHijri, toHijri, slugify, isolate, toWords,
};
