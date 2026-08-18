export const MON = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
];
export const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
export const DOW_JA = ['日', '月', '火', '水', '木', '金', '土'];

export const pad = (n: number) => String(n).padStart(2, '0');

export function parseISO(iso: string): Date {
  return new Date(`${iso}T00:00:00+09:00`);
}

export function ymd(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** '2026-08-14' -> { md: '08.14', dow: 'FRI', year: 2026 } */
export function dateParts(iso: string) {
  const d = parseISO(iso);
  return {
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate(),
    md: `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`,
    dow: DOW[d.getDay()],
    dowJa: DOW_JA[d.getDay()],
    dowIndex: d.getDay(),
  };
}

/** OPEN / START をまとめた表示文字列 */
export function timeLine(open?: string | null, start?: string | null): string {
  const parts: string[] = [];
  if (open) parts.push(`OPEN ${open}`);
  if (start) parts.push(`START ${start}`);
  return parts.join(' / ');
}
