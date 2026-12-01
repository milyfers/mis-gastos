const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** "mariani1819@gmail.com" -> "Mariani" */
export function getDisplayName(email: string | undefined): string {
  const local = (email ?? '').split('@')[0];
  const letters = local.replace(/[^a-zA-ZáéíóúñÁÉÍÓÚÑ]+/g, ' ').trim().split(' ')[0];
  if (!letters) return '';
  return letters.charAt(0).toUpperCase() + letters.slice(1).toLowerCase();
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

/** 1234.5 -> { whole: "$1,234", cents: "50" } */
export function splitMoney(amount: number): { whole: string; cents: string } {
  const [integer, cents] = Math.abs(amount).toFixed(2).split('.');
  return { whole: `$${integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`, cents };
}

export function formatMoney(amount: number): string {
  const { whole, cents } = splitMoney(amount);
  return `${whole}.${cents}`;
}

/** Local date as "YYYY-MM-DD" (the format of the `spent_on` column). */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function daysAgo(days: number, from: Date = new Date()): string {
  return toDateKey(new Date(from.getFullYear(), from.getMonth(), from.getDate() - days));
}

export function monthName(month: number): string {
  return MONTHS[month];
}

/** First day of the month and first day of the next month, as date keys. */
export function monthRange(year: number, month: number): { start: string; end: string } {
  return { start: toDateKey(new Date(year, month, 1)), end: toDateKey(new Date(year, month + 1, 1)) };
}

/** "hoy", "ayer" or "viernes 13" */
export function dayLabel(dateKey: string, now: Date = new Date()): string {
  if (dateKey === daysAgo(0, now)) return 'hoy';
  if (dateKey === daysAgo(1, now)) return 'ayer';
  const [year, month, day] = dateKey.split('-').map(Number);
  return `${WEEKDAYS[new Date(year, month - 1, day).getDay()]} ${day}`;
}

/** ¿Es una fecha real con formato "YYYY-MM-DD"? */
export function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}
