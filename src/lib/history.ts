import type { ContributionData } from "@/lib/script";

/** Un estado al que se puede volver con Deshacer: el año y lo dibujado en él. */
export interface Snapshot {
  year: number;
  contributions: ContributionData;
}

/** Cuántos pasos de Deshacer se guardan. */
export const HISTORY_LIMIT = 50;

function activeDays(contributions: ContributionData): string[] {
  return Object.keys(contributions).filter((date) => contributions[date] > 0);
}

/** Dos estados son iguales si son del mismo año y tienen los mismos niveles; un 0 cuenta como vacío. */
export function sameSnapshot(a: Snapshot, b: Snapshot): boolean {
  if (a.year !== b.year) return false;
  const daysA = activeDays(a.contributions);
  if (daysA.length !== activeDays(b.contributions).length) return false;
  return daysA.every((date) => a.contributions[date] === b.contributions[date]);
}

/** Añade un estado al historial, sin repetir el último y sin pasar del límite. */
export function pushSnapshot(
  history: Snapshot[],
  snapshot: Snapshot,
  limit = HISTORY_LIMIT,
): Snapshot[] {
  const last = history[history.length - 1];
  if (last && sameSnapshot(last, snapshot)) return history;
  return [...history, snapshot].slice(-limit);
}
