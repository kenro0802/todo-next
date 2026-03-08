export function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function daysLeft(d: string): number | null {
  if (!d) return null;
  const diff = (new Date(d).getTime() - new Date(today()).getTime()) / 86400000;
  return Math.round(diff);
}

export function fmtDate(d: string): string {
  if (!d) return '';
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' });
}
