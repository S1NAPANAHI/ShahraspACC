const ONES = [
  '',
  'یک',
  'دو',
  'سه',
  'چهار',
  'پنج',
  'شش',
  'هفت',
  'هشت',
  'نه',
  'دوازده',
  'سیزده',
  'چوارداه',
  'پانزده',
  'شانزده',
  'هفده',
  'هجده',
  'نوزده',
];
const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const HUNDREDS = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
const GROUPS = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون'];

function convertThreeDigits(n: number): string {
  if (n === 0) return '';
  const h = Math.floor(n / 100);
  const rest = n % 100;
  let out = '';
  if (h > 0) {
    out += HUNDREDS[h];
  }
  if (rest > 0) {
    if (out) out += ' و ';
    if (rest < 20) {
      out += ONES[rest];
    } else {
      const t = Math.floor(rest / 10);
      const o = rest % 10;
      out += TENS[t];
      if (o > 0) out += ' و ' + ONES[o];
    }
  }
  return out;
}

export function toPersianWords(n: number): string {
  if (!Number.isFinite(n)) return '';
  const value = Math.round(n);
  if (value === 0) return 'صفر';
  if (value < 0) return 'منفی ' + toPersianWords(-value);

  const groups: number[] = [];
  let v = value;
  while (v > 0) {
    groups.push(v % 1000);
    v = Math.floor(v / 1000);
  }

  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    let part = convertThreeDigits(groups[i]);
    if (!part) continue;
    if (i > 0) part += ' ' + GROUPS[i];
    parts.push(part);
  }
  return parts.join(' و ');
}

export function formatAmountInWords(minor: number, unit = 'ریال'): string {
  return toPersianWords(minor) + ' ' + unit;
}
