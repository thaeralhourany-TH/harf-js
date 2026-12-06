# harf-js · حرف

Arabic text & RTL utilities for JavaScript. Zero dependencies, tiny, works in Node and the browser.

أدوات جاهزة للتعامل مع النص العربي في جافاسكربت: الأرقام، التشكيل، البحث الذكي، اتجاه النص، التاريخ الهجري، وكتابة الأرقام بالحروف.

```bash
npm install harf-js
```

```js
import { normalize, looseIncludes, toWords, formatHijri } from 'harf-js';

looseIncludes('أهلاً بكم في عمّان', 'عمان'); // true
toWords(1250);                              // "ألف ومئتان وخمسون"
formatHijri(new Date('2026-12-06'));        // "٢٦ جمادى الآخرة ١٤٤٨ هـ"
```

---

## العربية

### ليش حرف؟

أي مطور بيبني موقع أو تطبيق عربي بيواجه نفس المشاكل: البحث عن "اسلام" ما بيلاقي "إسلام"، والأرقام بتطلع مخلوطة، والنص بيتقلب لما تخلط عربي وإنجليزي، والفواتير بدها المبلغ مكتوب بالحروف. حرف بيحل كل هاد بسطر واحد.

### الدوال

| الدالة | شو بتعمل | مثال |
|---|---|---|
| `toArabicDigits` | أرقام إنجليزية ← عربية | `'2026'` ← `'٢٠٢٦'` |
| `toWesternDigits` | أرقام عربية وفارسية ← إنجليزية | `'٢٠٢٦'` ← `'2026'` |
| `stripTashkeel` | حذف التشكيل | `'مُحَمَّد'` ← `'محمد'` |
| `stripTatweel` | حذف التطويل (الكشيدة) | `'مـــرحبا'` ← `'مرحبا'` |
| `normalize` | توحيد النص للبحث (الهمزات، ى/ي، ة/ه، التشكيل) | `'إِسْلام'` ← `'اسلام'` |
| `looseEquals` | مقارنة كلمتين بعد التوحيد | `('مستشفى','مستشفي')` ← `true` |
| `looseIncludes` | بحث ذكي يتجاهل الهمزات والتشكيل | `('في عمّان','عمان')` ← `true` |
| `hasArabic` | هل في حروف عربية؟ | `'abc ب'` ← `true` |
| `getDirection` | اتجاه النص حسب أول حرف | `'مرحبا hi'` ← `'rtl'` |
| `isRTL` | هل النص من اليمين لليسار؟ | `'شكرا'` ← `true` |
| `arabicRatio` | نسبة الحروف العربية بالنص | `'بب'` ← `1` |
| `flip` | قلب الاتجاه لخصائص CSS وكلاسات Tailwind | `'ml-4'` ← `'mr-4'` |
| `formatNumber` | تنسيق الأرقام بالعربي | `1234.5` ← `'١٬٢٣٤٫٥'` |
| `formatCurrency` | تنسيق العملة (الدينار افتراضياً) | `12.5` ← `'١٢٫٥٠٠ د.أ.‏'` |
| `formatHijri` | التاريخ الهجري (أم القرى) | `'١ شوال ١٤٤٧ هـ'` |
| `toHijri` | أجزاء التاريخ الهجري كأرقام | `{ year: 1447, month: 10, day: 1 }` |
| `slugify` | رابط URL بيحافظ على الحروف العربية | `'مرحباً بالعالم'` ← `'مرحبا-بالعالم'` |
| `isolate` | عزل نص إنجليزي داخل جملة عربية عشان ما يتقلب | `isolate('Ali', 'ltr')` |
| `toWords` | كتابة الرقم بالحروف (للفواتير والشيكات) | `1250` ← `'ألف ومئتان وخمسون'` |

### بحث ذكي في قائمة

```js
import { looseIncludes } from 'harf-js';

const cities = ['عمّان', 'إربد', 'الزرقاء', 'العقبة'];
cities.filter((c) => looseIncludes(c, 'اربد')); // ['إربد']
```

### خيارات التوحيد

```js
normalize('مدرسة');                       // 'مدرسه'
normalize('مدرسة', { taMarbuta: false }); // 'مدرسة'
```

---

## English

### Why harf?

Every developer building an Arabic product hits the same problems: searching "اسلام" doesn't find "إسلام", digits come out mixed, Arabic/English text renders out of order, and invoices need amounts written in words. harf solves each in one call.

### API

- `toArabicDigits(input)` / `toWesternDigits(input)`: convert between `0-9` and `٠-٩` (Persian `۰-۹` too).
- `stripTashkeel(text)` / `stripTatweel(text)`: remove diacritics / kashida.
- `normalize(text, { taMarbuta, hamza, digits })`: canonical form for search and comparison.
- `looseEquals(a, b)` / `looseIncludes(text, query)`: Arabic-aware matching.
- `hasArabic(text)`, `getDirection(text)` → `'rtl' | 'ltr' | 'neutral'`, `isRTL(text)`, `arabicRatio(text)`.
- `flip(value)`: mirror `left/right`, CSS properties and Tailwind-style classes (`ml-4` → `mr-4`).
- `formatNumber(value, { digits, locale, ...Intl })`, `formatCurrency(value, 'JOD')`.
- `formatHijri(date)`, `toHijri(date)`: Umm al-Qura calendar via `Intl`, no data tables.
- `slugify(text)`: URL slugs that keep Arabic letters.
- `isolate(text, dir)`: wrap with Unicode bidi isolates for mixed-direction strings.
- `toWords(n)`: whole numbers to Arabic words (0 to 999,999,999,999).

TypeScript types are included.

## Contributing · المساهمة

Contributions are very welcome, especially from native speakers of different Arabic dialects. Good first issues:

- feminine forms and decimals for `toWords`
- ordinal numbers (الأول، الثاني…)
- Arabic → Latin transliteration
- React / Vue helpers for `dir="auto"`

المساهمات مرحب فيها! افتح Issue أو Pull Request.

```bash
git clone https://github.com/thaeralhourany-TH/harf-js
cd harf-js
npm test
```

## License

MIT © Thaer Alhourany
