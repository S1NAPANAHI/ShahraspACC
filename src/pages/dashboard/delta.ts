export type DeltaDirection = 'up' | 'down' | 'flat';

/**
 * Month-over-month delta for KpiCard pills (S-035). `invert` flips the
 * good/bad coloring (expense growth is bad). Undefined when the previous
 * month is zero — no honest percentage exists.
 */
export function deltaOf(
  current: number,
  previous: number,
  invert = false
): { text: string; direction: DeltaDirection } | undefined {
  if (previous === 0) return undefined;
  const pct = Math.round(((current - previous) / Math.abs(previous)) * 100);
  const fa = new Intl.NumberFormat('fa-IR').format(Math.abs(pct));
  if (pct === 0) return { text: `${fa}٪`, direction: 'flat' };
  const growth: DeltaDirection = pct > 0 ? 'up' : 'down';
  const direction: DeltaDirection = invert ? (growth === 'up' ? 'down' : 'up') : growth;
  return { text: `${fa}٪`, direction };
}
