import { describe, expect, it } from "vitest";
import { AGE_MAX, AGE_MIN, DEFAULTS, DREADED, ENJOYED, LIVED, MORNINGS, adjust, buildMap, calculate, type Inputs } from "./model";

const count = (map: Uint8Array, category: number) => map.reduce((n, d) => n + (d === category ? 1 : 0), 0);

/** Every number adds up, and the map shows exactly those numbers in three unbroken territories. */
function reconciles(inputs: Inputs) {
  const r = calculate(inputs);
  const map = buildMap(r);
  expect(Math.min(r.total, r.past, r.remaining, r.yellow, r.green)).toBeGreaterThanOrEqual(0);
  expect(r.past + r.remaining).toBe(r.total);
  expect(r.yellow + r.green).toBe(r.remaining);
  expect([map.length, count(map, LIVED), count(map, DREADED), count(map, ENJOYED)]).toEqual([r.total, r.past, r.yellow, r.green]);
  // Red, then yellow, then green: the category never steps back.
  expect(map.every((category, i) => i === 0 || category >= map[i - 1])).toBe(true);
}

describe("the Monday Experiment model", () => {
  it("computes the illustrative scenario exactly", () => {
    expect(DEFAULTS).toEqual({ startAge: 18, age: 52, retireAge: 65, mornings: 2 });
    expect(calculate(DEFAULTS)).toEqual({
      totalYears: 47, yearsPast: 34, yearsLeft: 13, total: 2452, past: 1774, remaining: 678, green: 136, yellow: 542, percentDone: 72,
    });
    reconciles(DEFAULTS);
  });

  it("turns every remaining Monday yellow at zero, and green at ten", () => {
    expect(calculate({ ...DEFAULTS, mornings: 0 })).toMatchObject({ past: 1774, yellow: 678, green: 0 });
    expect(calculate({ ...DEFAULTS, mornings: MORNINGS })).toMatchObject({ past: 1774, yellow: 0, green: 678 });
  });

  it("moves only the yellow-to-green line when the mornings change", () => {
    for (let mornings = 0; mornings <= MORNINGS; mornings++) {
      const r = calculate({ ...DEFAULTS, mornings });
      expect([r.total, r.past, r.remaining]).toEqual([2452, 1774, 678]);
    }
  });

  it("handles retiring at the current age, and a journey of no length", () => {
    expect(calculate({ ...DEFAULTS, retireAge: 52 })).toMatchObject({ total: 1774, past: 1774, remaining: 0, yellow: 0, green: 0, percentDone: 100 });
    expect(calculate({ ...DEFAULTS, startAge: 52, retireAge: 52 })).toMatchObject({ total: 0, past: 0, remaining: 0, percentDone: 100 });
    expect(buildMap(calculate({ ...DEFAULTS, startAge: 52, retireAge: 52 }))).toHaveLength(0);
    expect(calculate({ ...DEFAULTS, startAge: 52 })).toMatchObject({ past: 0, total: 678, percentDone: 0 });
    expect(calculate({ ...DEFAULTS, startAge: AGE_MIN, age: 99, retireAge: AGE_MAX }).percentDone).toBeLessThan(100);
  });

  it("reconciles every count across the slider ranges", () => {
    const ages = [[AGE_MIN, AGE_MIN, AGE_MIN], [AGE_MIN, AGE_MIN, AGE_MAX], [AGE_MIN, AGE_MAX, AGE_MAX], [13, 52, 67], [18, 18, 19], [18, 52, 65], [16, 66, 67], [22, 30, 100], [30, 30, 30], [AGE_MAX, AGE_MAX, AGE_MAX]];
    for (const [startAge, age, retireAge] of ages) {
      for (let mornings = 0; mornings <= MORNINGS; mornings++) reconciles({ startAge, age, retireAge, mornings });
    }
    for (let startAge = AGE_MIN; startAge <= AGE_MAX; startAge += 3) {
      for (let age = startAge; age <= AGE_MAX; age += 7) {
        for (let retireAge = age; retireAge <= AGE_MAX; retireAge += 11) reconciles({ startAge, age, retireAge, mornings: 3 });
      }
    }
  });

  it("keeps the sliders in a valid relationship at their boundaries", () => {
    expect(adjust(DEFAULTS, "startAge", 60)).toMatchObject({ startAge: 60, age: 60, retireAge: 65 });
    expect(adjust(DEFAULTS, "startAge", 80)).toMatchObject({ startAge: 80, age: 80, retireAge: 80 });
    // Starting work before 18 stays possible.
    expect(adjust(DEFAULTS, "startAge", 12)).toMatchObject({ startAge: 12, age: 52 });
    expect(adjust(DEFAULTS, "startAge", 1)).toMatchObject({ startAge: AGE_MIN });
    expect(adjust(DEFAULTS, "age", 90)).toMatchObject({ age: 90, retireAge: 90 });
    expect(adjust(DEFAULTS, "age", 10)).toMatchObject({ age: 18 });
    expect(adjust(DEFAULTS, "age", 130)).toMatchObject({ age: AGE_MAX, retireAge: AGE_MAX });
    expect(adjust(DEFAULTS, "retireAge", 20)).toMatchObject({ retireAge: 52 });
    expect(adjust(DEFAULTS, "retireAge", 130)).toMatchObject({ retireAge: AGE_MAX });
    expect(adjust(DEFAULTS, "mornings", -1)).toMatchObject({ mornings: 0 });
    expect(adjust(DEFAULTS, "mornings", 11)).toMatchObject({ mornings: MORNINGS });
  });
});
