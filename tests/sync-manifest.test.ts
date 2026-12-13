import assert from "node:assert/strict";
import test from "node:test";
import { buildDatasetVersionEntry, getChangedDatasets } from "../src/lib/syncManifest";

test("buildDatasetVersionEntry builds stable count+timestamp tokens", () => {
  const e1 = buildDatasetVersionEntry(5, "2026-12-10T10:00:00.000Z", "2026-12-12T10:00:00.000Z");
  assert.equal(e1.count, 5);
  assert.equal(e1.updatedAt, "2026-12-12T10:00:00.000Z");
  assert.equal(e1.version, `5:${new Date("2026-12-12T10:00:00.000Z").getTime()}`);

  const empty = buildDatasetVersionEntry(0, null);
  assert.equal(empty.version, "0:0");
  assert.equal(empty.updatedAt, null);
});

test("getChangedDatasets detects added or changed dataset versions only", () => {
  const prev = {
    notices: buildDatasetVersionEntry(4, "2026-12-10T00:00:00.000Z"),
    faculty: buildDatasetVersionEntry(37, "2026-12-01T00:00:00.000Z"),
    mess: buildDatasetVersionEntry(14, "2026-12-05T00:00:00.000Z"),
  };
  const next = {
    notices: buildDatasetVersionEntry(5, "2026-12-13T00:00:00.000Z"),
    faculty: buildDatasetVersionEntry(37, "2026-12-01T00:00:00.000Z"),
    mess: buildDatasetVersionEntry(14, "2026-12-05T00:00:00.000Z"),
    sports: buildDatasetVersionEntry(1, "2026-12-02T00:00:00.000Z"),
  };

  assert.deepEqual(getChangedDatasets(prev, next), ["notices", "sports"]);
  assert.deepEqual(getChangedDatasets(null, next), ["notices", "faculty", "mess", "sports"]);
});
