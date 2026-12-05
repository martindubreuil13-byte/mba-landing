"use client";

import { useMemo, useState } from "react";
import { AGE_MAX, AGE_MIN, COLOURS, DEFAULTS, DREADED, ENJOYED, LIVED, MORNINGS, adjust, calculate, format, type Inputs } from "@/app/lib/life/model";
import MondayMap from "./MondayMap";
import Revelation from "./Revelation";
import styles from "./life.module.css";

const CATEGORY = ["lived", "dreaded", "enjoyed"] as const;
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

function Slider({
  id,
  label,
  value,
  min,
  max,
  unit,
  tone,
  onChange,
}: {
  id: keyof Inputs;
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  tone?: "mondays";
  onChange: (key: keyof Inputs, value: number) => void;
}) {
  const at = (v: number) => `${((v - min) / (max - min)) * 100}%`;
  return (
    <div className={styles.slider}>
      <div className={styles.sliderHead}>
        <label htmlFor={`life-${id}`}>{label}</label>
        <output htmlFor={`life-${id}`} aria-hidden="true">
          {value}
        </output>
      </div>
      <input
        id={`life-${id}`}
        className={styles.range}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        aria-valuetext={`${value} ${unit}`}
        data-tone={tone}
        style={{ "--fill": at(value), "--limit": "100%" } as React.CSSProperties}
        onChange={(event) => onChange(id, Number(event.target.value))}
      />
    </div>
  );
}

const FIELDS: { key: keyof Inputs; short: string; label: string }[] = [
  { key: "startAge", short: "Started", label: "Age you started working" },
  { key: "age", short: "Today", label: "Your age today" },
  { key: "retireAge", short: "Retire", label: "Age you expect to retire" },
  { key: "mornings", short: "Mondays", label: "Monday mornings in ten you look forward to" },
];

/** Small screens: the sliders and the map cannot share the window, so all four values travel with the map, one at a time. */
function Dock({ inputs, onChange }: { inputs: Inputs; onChange: (key: keyof Inputs, value: number) => void }) {
  const [key, setKey] = useState<keyof Inputs>("mornings");
  const { label } = FIELDS.find((field) => field.key === key)!;
  const min = key === "mornings" ? 0 : AGE_MIN;
  const max = key === "mornings" ? MORNINGS : AGE_MAX;
  const lowest = key === "age" ? inputs.startAge : key === "retireAge" ? inputs.age : min;
  const value = inputs[key];
  const at = (v: number) => `${((v - min) / (max - min)) * 100}%`;
  const shown = (field: keyof Inputs) => (field === "mornings" ? `${inputs.mornings}/${MORNINGS}` : String(inputs[field]));

  return (
    <div className={styles.dock} role="group" aria-label="Adjust while you watch">
      <div className={styles.dockTabs}>
        {FIELDS.map((field) => (
          <button key={field.key} type="button" aria-pressed={field.key === key} aria-label={`${field.label}: ${inputs[field.key]}`} onClick={() => setKey(field.key)}>
            <span>{field.short}</span>
            <b>{shown(field.key)}</b>
          </button>
        ))}
      </div>
      <div className={styles.dockSlider}>
        <button type="button" aria-label={`Decrease: ${label}`} disabled={value <= lowest} onClick={() => onChange(key, value - 1)}>
          −
        </button>
        <input
          id="dock-range"
          className={styles.range}
          type="range"
          aria-label={label}
          aria-valuetext={key === "mornings" ? `${value} of ${MORNINGS} Monday mornings` : `${value} years old`}
          min={min}
          max={max}
          value={value}
          data-tone={key === "mornings" ? "mondays" : undefined}
          style={{ "--fill": at(value), "--limit": "100%" } as React.CSSProperties}
          onChange={(event) => onChange(key, Number(event.target.value))}
        />
        <button type="button" aria-label={`Increase: ${label}`} disabled={value >= max} onClick={() => onChange(key, value + 1)}>
          +
        </button>
      </div>
    </div>
  );
}

function Figure({ name, value, label }: { name: string; value: string; label: string }) {
  return (
    <div className={styles.figure} data-figure={name}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function Experiment({ invitation }: { invitation?: React.ReactNode }) {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const result = useMemo(() => calculate(inputs), [inputs]);
  const change = (key: keyof Inputs, value: number) => setInputs((previous) => adjust(previous, key, value));
  // A colour can be held (select it again to let go) or merely previewed under the mouse. Only the drawing changes.
  const [held, setHeld] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const reset = () => {
    setInputs(DEFAULTS);
    setHeld(null);
    setHovered(null);
  };
  const legend = [
    { category: LIVED, label: "Mondays already lived", count: result.past },
    { category: DREADED, label: "Mondays you don’t look forward to", count: result.yellow },
    { category: ENJOYED, label: "Mondays you look forward to", count: result.green },
  ];
  const wanted = hovered ?? held;
  // Nothing to single out when a category has no Mondays.
  const focus = wanted !== null && legend[wanted].count > 0 ? wanted : null;
  const tiles = Array.from({ length: MORNINGS }, (_, i) => (i < MORNINGS - inputs.mornings ? DREADED : ENJOYED));
  const nothingLeft = result.remaining === 0;

  return (
    <>
      <div className={styles.instrument}>
        <form className={styles.controls} onSubmit={(event) => event.preventDefault()} aria-label="Your experiment">
          <fieldset>
            <legend>Your working life</legend>
            <Slider id="startAge" label="At what age did you start working?" value={inputs.startAge} min={AGE_MIN} max={AGE_MAX} unit="years old" onChange={change} />
            <Slider id="age" label="How old are you today?" value={inputs.age} min={AGE_MIN} max={AGE_MAX} unit="years old" onChange={change} />
            <Slider id="retireAge" label="When do you expect to retire?" value={inputs.retireAge} min={AGE_MIN} max={AGE_MAX} unit="years old" onChange={change} />
          </fieldset>
          <fieldset>
            <legend>Your relationship with Mondays</legend>
            <Slider id="mornings" label="Out of ten Monday mornings, how many do you genuinely look forward to?" value={inputs.mornings} min={0} max={MORNINGS} unit={`of ${MORNINGS} Monday mornings`} tone="mondays" onChange={change} />
            <p className={styles.ends}>
              <span>Never.</span>
              <span>Every single one.</span>
            </p>
            <div aria-hidden="true" className={styles.tiles}>
              {tiles.map((category, i) => (
                <span key={i} data-tile={CATEGORY[category]} data-faded={focus !== null && focus !== category ? true : undefined} style={{ backgroundColor: COLOURS[category], transitionDelay: `${i * 25}ms` }} />
              ))}
            </div>
            <p className={styles.srOnly}>
              {MORNINGS - inputs.mornings} in ten you don&rsquo;t look forward to, {inputs.mornings} in ten you do.
            </p>
          </fieldset>
          <button type="button" className={styles.reset} onClick={reset}>
            Reset the experiment
          </button>
        </form>

        <section className={styles.visual} aria-labelledby="map-heading">
          <header className={styles.visualHead}>
            <h2 id="map-heading">Every square is one Monday.</h2>
            <p>
              Your working life from {inputs.startAge} to {inputs.retireAge}: <strong>{format(result.total)}</strong> {plural(result.total, "Monday", "Mondays")}.
            </p>
          </header>
          <Dock inputs={inputs} onChange={change} />
          <MondayMap inputs={inputs} result={result} focus={focus} />
          {/* Above the grid on wide screens, beneath it on small ones, beside the days still ahead. */}
          <div className={styles.key}>
            <ul className={styles.legend} aria-label="Show one kind of Monday" onKeyDown={(event) => { if (event.key === "Escape") { setHeld(null); setHovered(null); } }}>
              {legend.map((item) => (
                <li key={item.label} data-count={CATEGORY[item.category]}>
                  <button
                    type="button"
                    aria-pressed={held === item.category}
                    data-faded={focus !== null && focus !== item.category ? true : undefined}
                    disabled={item.count === 0 && held !== item.category}
                    onClick={() => { setHeld(held === item.category ? null : item.category); setHovered(null); }}
                    onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(item.category); }}
                    onPointerLeave={() => setHovered(null)}
                  >
                    <i style={{ background: COLOURS[item.category] }} />
                    <span>{item.label}</span>
                    <b>{format(item.count)}</b>
                  </button>
                </li>
              ))}
            </ul>
            <p className={styles.hint}>Select a color to see those Mondays on their own. Squares are grouped by category, not by predicted dates.</p>
          </div>
        </section>
      </div>

      <section className={styles.numbers} aria-labelledby="journey-heading">
        <div className={styles.column}>
          <h2 id="journey-heading" className={styles.kicker}>Your working life, in Mondays</h2>
          <dl className={styles.figures}>
            <Figure name="total" value={format(result.total)} label={`Mondays in your working-life journey of ${result.totalYears} ${plural(result.totalYears, "year", "years")}`} />
            <Figure name="done" value={`${result.percentDone}%`} label={`Of the journey completed: ${result.yearsPast} ${plural(result.yearsPast, "year", "years")}`} />
            <Figure name="past" value={format(result.past)} label="Mondays already lived" />
            <Figure name="remaining" value={format(result.remaining)} label={`Mondays still ahead, over ${result.yearsLeft} ${plural(result.yearsLeft, "year", "years")}`} />
          </dl>

          <dl className={styles.territories}>
            {[
              { ...legend[LIVED], line: "You cannot change these." },
              { ...legend[DREADED], line: "You don’t have to accept these." },
              { ...legend[ENJOYED], line: "You can create more of these." },
            ].map((item) => (
              <div key={item.label} data-territory={CATEGORY[item.category]} style={{ borderColor: COLOURS[item.category] }}>
                <dt>{item.label}</dt>
                <dd className={styles.count}>{format(item.count)}</dd>
                {!(nothingLeft && item.category !== LIVED) && <dd className={styles.line}>{item.line}</dd>}
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Revelation result={result} />

      <section className={styles.closing} aria-labelledby="closing-heading">
        <h2 id="closing-heading">
          {nothingLeft ? (
            <>What will you make of your <em>Mondays?</em></>
          ) : (
            <>Don&rsquo;t count the Mondays until retirement. <em>Make the remaining Mondays count.</em></>
          )}
        </h2>
        {!nothingLeft && <p>Don&rsquo;t wait for retirement to start living.</p>}
        <p className={styles.maxim}>Architect a life you don&rsquo;t need to escape from.</p>
        <span aria-hidden="true" className={styles.sevenSquares}>
          {Array.from({ length: 7 }, (_, i) => <i key={i} />)}
        </span>
        <p className={styles.signature}>The Modern Business Architect</p>
      </section>

      {invitation}

      <div className={styles.after}>
        <button type="button" className={styles.reset} onClick={() => { reset(); window.scrollTo({ top: 0 }); }}>
          Reset the experiment
        </button>
        <p className={styles.assumptions}>
          Illustrative estimates based on whole-year ages and your current relationship with Monday mornings continuing until retirement. Squares are grouped by category,
          not by predicted dates. What you set here is calculated in your browser and is not sent or saved.
        </p>
      </div>
    </>
  );
}
