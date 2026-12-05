"use client";

import { useEffect, useRef, useState } from "react";
import { COLOURS, DAYS_PER_YEAR, DREADED, ENJOYED, LIVED, format, type Inputs, type Result } from "@/app/lib/life/model";
import styles from "./life.module.css";

const GUTTER = 52;
const GLIDE_MS = 520;
const IVORY = "#F5F1ED";
const INK = "#1A1816";

/** Square pitch in CSS pixels for a given drawing width. Fixed by width, so moving a slider never resizes the squares. */
const pitchFor = (width: number) => (width >= 1000 ? 17 : width >= 760 ? 15 : width >= 600 ? 13 : width >= 480 ? 11.5 : width >= 300 ? 8.5 : 7.5);

function faded(colour: string) {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(channel(colour, i) * 0.16 + channel(IVORY, i) * 0.84).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * The Monday map: one square per Monday on a single canvas, read left to right, top to bottom, in three territories.
 * When only the balance changes, the line between yellow and green glides to its new place.
 */
export default function MondayMap({ inputs, result, focus }: { inputs: Inputs; result: Result; focus: number | null }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /** The yellow-to-green line as currently drawn, so an interrupted glide carries on from where it is. */
  const drawn = useRef<{ key: string; edge: number } | null>(null);
  const [box, setBox] = useState({ width: 0, dpr: 1 });
  const { total, past, yellow } = result;

  useEffect(() => {
    const frame = frameRef.current!;
    const measure = () => setBox({ width: frame.clientWidth, dpr: Math.min(window.devicePixelRatio || 1, 3) });
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const gutter = box.width >= 480 ? GUTTER : 0;
  const width = Math.max(0, box.width - gutter);
  // Whole device pixels keep every square identical and crisp.
  const pitch = Math.max(3, Math.round(pitchFor(width) * box.dpr));
  const gap = Math.max(1, Math.round(pitch * 0.2));
  const columns = Math.max(1, Math.floor((width * box.dpr + gap) / pitch));
  const rows = Math.ceil(total / columns);
  const pixelWidth = columns * pitch - gap;
  const pixelHeight = Math.max(0, rows * pitch - gap);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0) return;
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const context = canvas.getContext("2d");
    if (!context) return;
    const colours = COLOURS.map((colour, i) => (focus === null || focus === i ? colour : faded(colour)));
    const side = pitch - gap;
    /** Draws the whole map, with the yellow-to-green line at `edge`. */
    const paint = (edge: number) => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < total; i++) {
        context.fillStyle = colours[i < past ? LIVED : i < edge ? DREADED : ENJOYED];
        context.fillRect((i % columns) * pitch, Math.floor(i / columns) * pitch, side, side);
      }
      if (past === 0 || past >= total) return;
      // A fine line through the gaps marks where the lived Mondays end, so that boundary does not depend on telling colours apart.
      const column = past % columns;
      const row = Math.floor(past / columns);
      const thick = Math.max(1, Math.min(gap, Math.round(box.dpr)));
      const inGap = (cell: number) => cell * pitch - gap + Math.floor((gap - thick) / 2);
      context.fillStyle = INK;
      if (row > 0) context.fillRect(column ? inGap(column) : 0, inGap(row), canvas.width, thick);
      if (column > 0) {
        context.fillRect(inGap(column), row > 0 ? inGap(row) : 0, thick, pitch + thick);
        if (row < rows - 1) context.fillRect(0, inGap(row + 1), inGap(column) + thick, thick);
      }
    };
    // Anything but the balance (ages, size) redraws at once.
    const key = `${pixelWidth}x${pixelHeight}:${pitch}:${total}:${past}`;
    const target = past + yellow;
    const before = drawn.current;
    const moving = before?.key === key && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const origin = moving ? before.edge : target;
    // The true map goes down first. The glide is drawn over it, so if frames are held back, what stays on screen still matches the numbers.
    paint(target);
    drawn.current = { key, edge: origin };
    if (origin === target) return;
    const began = performance.now();
    let frame = 0;
    const step = () => {
      const t = Math.min(1, (performance.now() - began) / GLIDE_MS);
      const edge = Math.round(origin + (target - origin) * (1 - (1 - t) ** 3));
      paint(edge);
      drawn.current = { key, edge };
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    // A glide that stalls half way is finished by the clock.
    const deadline = window.setTimeout(() => {
      cancelAnimationFrame(frame);
      paint(target);
      drawn.current = { key, edge: target };
    }, GLIDE_MS + 100);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(deadline);
    };
  }, [total, past, yellow, focus, width, box.dpr, columns, rows, pitch, gap, pixelWidth, pixelHeight]);

  /** Top of the row holding a given Monday, in CSS pixels. */
  const rowTop = (index: number) => (Math.floor(index / columns) * pitch) / box.dpr;
  const today = Math.min(past, Math.max(0, total - 1));
  const cell = (pitch - gap) / box.dpr;
  // Ages are marked only where the order is real: the years lived, today, and where the journey ends.
  const marks: { top: number; label: string; now?: boolean }[] = [];
  if (gutter && total) {
    marks.push({ top: rowTop(today), label: String(inputs.age), now: true });
    const clear = (top: number) => marks.every((m) => Math.abs(m.top - top) >= 18);
    if (clear(0)) marks.push({ top: 0, label: String(inputs.startAge) });
    if (clear(rowTop(total - 1))) marks.push({ top: rowTop(total - 1), label: String(inputs.retireAge) });
    for (let age = Math.ceil((inputs.startAge + 1) / 10) * 10; age < inputs.age; age += 10) {
      const top = rowTop(Math.round(((age - inputs.startAge) * DAYS_PER_YEAR) / 7));
      if (clear(top)) marks.push({ top, label: String(age) });
    }
  }

  const summary =
    total === 0
      ? "No Mondays to show: starting age and retirement age are the same."
      : `A map of ${format(total)} squares, one for each Monday from age ${inputs.startAge} to ${inputs.retireAge}, grouped by kind: ${format(past)} Mondays already lived, in red; then ${format(yellow)} Mondays you don't look forward to, in yellow; then ${format(result.green)} Mondays you look forward to, in green.`;

  return (
    <div ref={frameRef} className={styles.gridFrame}>
      <div className={styles.gridBody} style={{ paddingLeft: gutter }}>
        {marks.map((mark) => (
          <span key={`${mark.label}-${mark.now ? "now" : "age"}`} aria-hidden="true" className={mark.now ? styles.markNow : styles.mark} style={{ top: mark.top + cell / 2 }}>
            {mark.label}
          </span>
        ))}
        <div className={styles.canvasWrap}>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={summary}
            data-mondays={total}
            data-columns={columns}
            data-pitch={pitch}
            data-side={pitch - gap}
            style={{ width: pixelWidth / box.dpr, height: pixelHeight / box.dpr, display: "block" }}
          />
          {result.remaining > 0 && past > 0 && width > 0 && (
            <span
              aria-hidden="true"
              className={styles.today}
              style={{ left: ((today % columns) * pitch) / box.dpr - 3, top: rowTop(today) - 3, width: cell + 6, height: cell + 6 }}
            />
          )}
        </div>
      </div>
      <noscript>
        <p className={styles.noScript}>The Monday map and the sliders need JavaScript. The figures shown are for the illustrative example.</p>
      </noscript>
    </div>
  );
}
