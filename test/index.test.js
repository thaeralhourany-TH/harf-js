import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as h from '../src/index.js';

test('digits', () => {
  assert.equal(h.toArabicDigits('2026'), '٢٠٢٦');
  assert.equal(h.toWesternDigits('٢٠٢٦ و ۱۴'), '2026 و 14');
});

test('tashkeel & tatweel', () => {
  assert.equal(h.stripTashkeel('مُحَمَّدٌ'), 'محمد');
  assert.equal(h.stripTatweel('مـــرحبا'), 'مرحبا');
});

test('normalize & loose matching', () => {
  assert.equal(h.normalize('إِسْلامٌ  أَحْمَد'), 'اسلام احمد');
  assert.equal(h.normalize('مدرسة'), 'مدرسه');
  assert.equal(h.normalize('مدرسة', { taMarbuta: false }), 'مدرسة');
  assert.ok(h.looseEquals('مستشفى', 'مستشفي'));
  assert.ok(h.looseIncludes('أهلاً بكم في عمّان', 'عمان'));
});

test('direction', () => {
  assert.equal(h.getDirection('مرحبا hello'), 'rtl');
  assert.equal(h.getDirection('hello مرحبا'), 'ltr');
  assert.equal(h.getDirection('123 !'), 'neutral');
  assert.ok(h.isRTL('  "شكرا"'));
  assert.ok(h.hasArabic('abc ب'));
  assert.equal(h.arabicRatio('ab'), 0);
  assert.equal(h.arabicRatio('بب'), 1);
});

test('flip', () => {
  assert.equal(h.flip('left'), 'right');
  assert.equal(h.flip('ml-4'), 'mr-4');
  assert.equal(h.flip('-pl-2'), '-pr-2');
  assert.equal(h.flip('text-left'), 'text-right');
  assert.equal(h.flip('margin-left'), 'margin-right');
  assert.equal(h.flip('center'), 'center');
});

test('numbers & currency', () => {
  assert.equal(h.formatNumber(1500, { digits: 'western', locale: 'en' }), '1,500');
  assert.match(h.formatNumber(1234), /[١٢٣٤]/);
  assert.match(h.formatCurrency(12.5), /١٢/);
});

test('hijri', () => {
  const d = h.toHijri(new Date('2026-03-20T12:00:00Z'));
  assert.equal(d.year, 1447);
  assert.ok(h.formatHijri(new Date('2026-03-20T12:00:00Z')).includes('١٤٤٧'));
});

test('slugify & isolate', () => {
  assert.equal(h.slugify('مرحباً بالعالم ٢٠٢٦!'), 'مرحبا-بالعالم-2026');
  assert.equal(h.isolate('Ali', 'ltr'), '⁦Ali⁩');
});

test('toWords', () => {
  assert.equal(h.toWords(0), 'صفر');
  assert.equal(h.toWords(15), 'خمسة عشر');
  assert.equal(h.toWords(21), 'واحد وعشرون');
  assert.equal(h.toWords(250), 'مئتان وخمسون');
  assert.equal(h.toWords(1250), 'ألف ومئتان وخمسون');
  assert.equal(h.toWords(2000), 'ألفان');
  assert.equal(h.toWords(5000), 'خمسة آلاف');
  assert.equal(h.toWords(11000), 'أحد عشر ألف');
  assert.equal(h.toWords(3000000), 'ثلاثة ملايين');
  assert.throws(() => h.toWords(1e13));
});
