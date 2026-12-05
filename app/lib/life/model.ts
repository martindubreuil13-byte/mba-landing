/**
 * The Monday Experiment: the one calculation model behind both the Monday map and every number on /life.
 * Illustrative estimates from whole-year ages and how a visitor feels about Mondays today. Nothing here reads, sends or stores anything.
 */
export const DAYS_PER_YEAR = 365.2425;
export const AGE_MIN = 10;
export const AGE_MAX = 100;
export const MORNINGS = 10;

export type Inputs = {
  startAge: number;
  age: number;
  retireAge: number;
  /** Out of ten Monday mornings, how many the visitor looks forward to. */
  mornings: number;
};

/** An illustration, not a population average. */
export const DEFAULTS: Inputs = { startAge: 18, age: 52, retireAge: 65, mornings: 2 };

export const LIVED = 0;
export const DREADED = 1;
export const ENJOYED = 2;
/** Lived, not looked forward to, looked forward to. The stylesheet repeats these as variables. */
export const COLOURS = ["#9B2335", "#FFB000", "#00633E"] as const;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(value)));

/**
 * Applies one slider movement and keeps the values consistent.
 * Starting later or growing older carries the later ages forward; the other limits simply stop the slider.
 */
export function adjust(previous: Inputs, key: keyof Inputs, value: number): Inputs {
  const next = { ...previous };
  if (key === "startAge") {
    next.startAge = clamp(value, AGE_MIN, AGE_MAX);
    next.age = Math.max(next.age, next.startAge);
    next.retireAge = Math.max(next.retireAge, next.age);
  } else if (key === "age") {
    next.age = clamp(value, next.startAge, AGE_MAX);
    next.retireAge = Math.max(next.retireAge, next.age);
  } else if (key === "retireAge") {
    next.retireAge = clamp(value, next.age, AGE_MAX);
  } else {
    next.mornings = clamp(value, 0, MORNINGS);
  }
  return next;
}

const mondaysIn = (years: number) => Math.round((years * DAYS_PER_YEAR) / 7);

export function calculate({ startAge, age, retireAge, mornings }: Inputs) {
  const total = mondaysIn(retireAge - startAge);
  const past = mondaysIn(age - startAge);
  const remaining = total - past;
  const green = Math.round((remaining * mornings) / MORNINGS);
  const share = total === 0 ? 100 : Math.round((past / total) * 100);

  return {
    totalYears: retireAge - startAge,
    yearsPast: age - startAge,
    yearsLeft: retireAge - age,
    total,
    past,
    remaining,
    green,
    yellow: remaining - green,
    // Never claim the journey is complete while a Monday of it remains.
    percentDone: remaining > 0 ? Math.min(share, 99) : share,
  };
}

export type Result = ReturnType<typeof calculate>;

/**
 * One entry per Monday, grouped into three unbroken territories: lived, then not looked forward to, then looked forward to.
 * The order shows quantities. It does not predict which Mondays will be which.
 */
export function buildMap({ total, past, yellow }: Result): Uint8Array {
  const map = new Uint8Array(total); // zero-filled: LIVED
  map.fill(DREADED, past, past + yellow);
  map.fill(ENJOYED, past + yellow);
  return map;
}

export const format = (n: number) => n.toLocaleString("en-US");
