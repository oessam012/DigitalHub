const pad = (value: number) => value.toString().padStart(2, '0');

export function toDateString(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function today(): string {
  return toDateString(new Date());
}

export function parseDate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: string, days: number): string {
  const result = parseDate(date);
  result.setDate(result.getDate() + days);
  return toDateString(result);
}

const longDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export function formatDay(date: string): string {
  const label = longDate.format(parseDate(date));
  if (date === today()) return `Today, ${label}`;
  if (date === addDays(today(), 1)) return `Tomorrow, ${label}`;
  return label;
}

export function toLocalDateTime(date: string, time: string): string {
  return `${date}T${time}:00`;
}

export function dateOf(dateTime: string): string {
  return dateTime.substring(0, 10);
}

export function timeOf(dateTime: string): string {
  return dateTime.substring(11, 16);
}

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function toTime(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

export function isInPast(dateTime: string): boolean {
  return new Date(dateTime).getTime() < Date.now();
}

export function isValidDateString(value: string | null | undefined): value is string {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime());
}
