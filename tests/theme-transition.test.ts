import assert from "node:assert/strict";
import test from "node:test";
import {
  THEME_TRANSITION_DURATION_MS,
  THEME_TRANSITION_EASING,
  computeThemeRevealGeometry,
} from "../src/lib/theme-transition";

function mockButton(left: number, top: number, width: number, height: number): HTMLElement {
  return {
    getBoundingClientRect: () => ({
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
      toJSON: () => ({}),
    }),
  } as unknown as HTMLElement;
}

test("computeThemeRevealGeometry centers on trigger and reaches all four corners", () => {
  const cases = [
    { name: "desktop top-right", rect: [1380, 20, 36, 36] as const, vw: 1440, vh: 900 },
    { name: "mobile portrait", rect: [330, 16, 36, 36] as const, vw: 390, vh: 844 },
    { name: "mobile landscape", rect: [780, 12, 36, 36] as const, vw: 844, vh: 390 },
    { name: "bottom-left toolbar", rect: [16, 700, 40, 40] as const, vw: 1280, vh: 768 },
  ];

  for (const c of cases) {
    const [left, top, width, height] = c.rect;
    const geom = computeThemeRevealGeometry(mockButton(left, top, width, height), c.vw, c.vh);
    assert.equal(geom.x, left + width / 2, `${c.name}: x center`);
    assert.equal(geom.y, top + height / 2, `${c.name}: y center`);

    const corners = [
      [0, 0],
      [c.vw, 0],
      [0, c.vh],
      [c.vw, c.vh],
    ];
    for (const [cx, cy] of corners) {
      const dist = Math.hypot(cx - geom.x, cy - geom.y);
      assert.ok(geom.maxRadius >= dist, `${c.name}: radius ${geom.maxRadius} < corner (${cx},${cy}) dist ${dist}`);
    }
  }
});

test("computeThemeRevealGeometry falls back to viewport center when trigger is null", () => {
  const geom = computeThemeRevealGeometry(null, 1000, 800);
  assert.equal(geom.x, 500);
  assert.equal(geom.y, 400);
  assert.ok(geom.maxRadius >= Math.hypot(500, 400));
});

test("theme transition defaults match cinematic spec", () => {
  assert.ok(THEME_TRANSITION_DURATION_MS >= 650 && THEME_TRANSITION_DURATION_MS <= 900);
  assert.equal(THEME_TRANSITION_EASING, "cubic-bezier(0.22, 1, 0.36, 1)");
});
