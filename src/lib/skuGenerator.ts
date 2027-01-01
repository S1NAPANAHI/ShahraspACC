const PERSIAN_TO_LATIN: Record<string, string> = {
  ا: 'a',
  آ: 'a',
  ب: 'b',
  پ: 'p',
  ت: 't',
  ث: 's',
  ج: 'j',
  چ: 'ch',
  ح: 'h',
  خ: 'kh',
  د: 'd',
  ذ: 'z',
  ر: 'r',
  ز: 'z',
  س: 's',
  ش: 'sh',
  ص: 's',
  ض: 'z',
  ط: 't',
  ظ: 'z',
  ع: 'a',
  غ: 'gh',
  ف: 'f',
  ق: 'gh',
  ک: 'k',
  ك: 'k',
  گ: 'g',
  ل: 'l',
  م: 'm',
  ن: 'n',
  و: 'v',
  ه: 'h',
  ی: 'y',
  ي: 'y',
  ة: 'h',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

function transliterate(text: string): string {
  return text
    .replace(/\u200c/g, '')
    .split('')
    .map(ch => PERSIAN_TO_LATIN[ch] ?? (ch === ' ' ? ' ' : ch.match(/[a-zA-Z0-9]/) ? ch : ''))
    .join('')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim();
}

export function generateSKU(name: string, existingSKUs: string[]): string {
  const latin = transliterate(name);
  const words = latin.split(/\s+/).filter(w => w.length > 0);

  // First alphabetic letter of each word, uppercased (up to 3 words)
  const letters =
    words
      .map(w => w.charAt(0))
      .filter(ch => /[a-zA-Z]/.test(ch))
      .map(ch => ch.toUpperCase())
      .slice(0, 3)
      .join('') || 'PRD';

  // All digits present in the name (Persian/Arabic digits already normalized)
  const digits = latin.replace(/[^0-9]/g, '');

  // Suffix: digits from name, else incrementing counter starting at 1
  const suffix = digits || '1';

  let sku = `${letters}-${suffix}`;
  let counter = 1;
  const maxAttempts = 999;
  while (existingSKUs.some(s => s === sku) && counter <= maxAttempts) {
    sku = `${letters}-${counter}`;
    counter++;
  }

  return sku;
}
