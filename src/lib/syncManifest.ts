export interface DatasetVersionEntry {
  version: string;
  count: number;
  updatedAt: string | null;
}

export type SyncDatasetMap = Record<string, DatasetVersionEntry>;

export function buildDatasetVersionEntry(
  count: number,
  ...dates: (Date | string | null | undefined)[]
): DatasetVersionEntry {
  let latestMs = 0;
  for (const d of dates) {
    if (!d) continue;
    const ms = new Date(d).getTime();
    if (Number.isFinite(ms) && ms > latestMs) {
      latestMs = ms;
    }
  }
  return {
    version: `${count}:${latestMs}`,
    count,
    updatedAt: latestMs > 0 ? new Date(latestMs).toISOString() : null,
  };
}

export function getChangedDatasets(
  previous: SyncDatasetMap | null | undefined,
  next: SyncDatasetMap
): string[] {
  if (!previous) return Object.keys(next);
  const changed: string[] = [];
  for (const [key, entry] of Object.entries(next)) {
    if (!previous[key] || previous[key].version !== entry.version) {
      changed.push(key);
    }
  }
  return changed;
}
