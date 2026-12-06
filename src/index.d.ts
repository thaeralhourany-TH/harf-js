export interface NormalizeOptions {
  /** ة → ه (default true) */
  taMarbuta?: boolean;
  /** ؤ → و , ئ → ي (default true) */
  hamza?: boolean;
  /** Arabic/Persian digits → Western (default true) */
  digits?: boolean;
}

export interface FormatNumberOptions extends Intl.NumberFormatOptions {
  digits?: 'arabic' | 'western';
  locale?: string;
}

export interface FormatHijriOptions extends Intl.DateTimeFormatOptions {
  digits?: 'arabic' | 'western';
}

export type Direction = 'rtl' | 'ltr' | 'neutral';

export function toArabicDigits(input: string | number): string;
export function toWesternDigits(input: string | number): string;
export function stripTashkeel(text: string): string;
export function stripTatweel(text: string): string;
export function normalize(text: string, options?: NormalizeOptions): string;
export function looseEquals(a: string, b: string, options?: NormalizeOptions): boolean;
export function looseIncludes(text: string, query: string, options?: NormalizeOptions): boolean;
export function hasArabic(text: string): boolean;
export function getDirection(text: string): Direction;
export function isRTL(text: string): boolean;
export function arabicRatio(text: string): number;
export function flip(value: string): string;
export function formatNumber(value: number, options?: FormatNumberOptions): string;
export function formatCurrency(value: number, currency?: string, options?: FormatNumberOptions): string;
export function formatHijri(date?: Date, options?: FormatHijriOptions): string;
export function toHijri(date?: Date): { year: number; month: number; day: number };
export function slugify(text: string): string;
export function isolate(text: string, dir?: 'rtl' | 'ltr' | 'auto'): string;
export function toWords(num: number): string;

declare const harf: {
  toArabicDigits: typeof toArabicDigits;
  toWesternDigits: typeof toWesternDigits;
  stripTashkeel: typeof stripTashkeel;
  stripTatweel: typeof stripTatweel;
  normalize: typeof normalize;
  looseEquals: typeof looseEquals;
  looseIncludes: typeof looseIncludes;
  hasArabic: typeof hasArabic;
  getDirection: typeof getDirection;
  isRTL: typeof isRTL;
  arabicRatio: typeof arabicRatio;
  flip: typeof flip;
  formatNumber: typeof formatNumber;
  formatCurrency: typeof formatCurrency;
  formatHijri: typeof formatHijri;
  toHijri: typeof toHijri;
  slugify: typeof slugify;
  isolate: typeof isolate;
  toWords: typeof toWords;
};
export default harf;
