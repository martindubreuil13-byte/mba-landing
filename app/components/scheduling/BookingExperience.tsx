"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import styles from "./booking2027.module.css";
import SlotPicker, { type PickerSlot } from "./SlotPicker";
import TimeZoneSelect from "./TimeZoneSelect";
import { field, focusRing, label, textLink } from "./ui";
import type { PublicMeetingType } from "@/app/lib/scheduling/service";
import { formatDateLong, formatTime, isValidTimeZone, zoneOffsetLabel, zonedParts } from "@/app/lib/scheduling/timezone";

const newKey = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `k-${Date.now()}-${Math.random().toString(36).slice(2)}`);

/** The form's starting values. A visitor who arrives from a known inquiry gets their own name and email filled in (still editable); everything else starts empty. */
export const initialBookingForm = (prefill?: { name: string; email: string } | null) => ({ name: prefill?.name ?? "", email: prefill?.email ?? "", message: "", contactUrl: "" });

/** The reference the page's inline script left in memory (window.__mbaRef). Read once and removed from the window; held here only until it has been exchanged. */
let heldRef: string | null = null;
function takeHeldRef(): string | null {
  const w = window as unknown as { __mbaRef?: string };
  if (typeof w.__mbaRef === "string") { heldRef = w.__mbaRef; delete w.__mbaRef; }
  return heldRef;
}

export default function BookingExperience({ type, invite, source, preview = false, prefill = null, context: initialContext = null }: { type: PublicMeetingType; invite?: string; source?: string; /** Administrator preview while public intake is closed: everything works except the final booking. */ preview?: boolean; /** The visitor's own name and email, when they arrive from a known inquiry. The fields are only filled in; they stay editable. */ prefill?: { name: string; email: string } | null; /** A signed note of which inquiry or application the visitor came from (older links only; newer ones get it from the exchange below). Sent with the booking. */ context?: string | null }) {
  const router = useRouter();
  const [tz, setTz] = useState<string | null>(null);
  const [hour12, setHour12] = useState(true);
  const [step, setStep] = useState<"pick" | "details">("pick");
  const [selected, setSelected] = useState<string | null>(null);
  const [form, setForm] = useState(() => initialBookingForm(prefill));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [pickerKey, setPickerKey] = useState(0);
  const [context, setContext] = useState<string | null>(initialContext);
  const key = useRef<string | null>(null);
  const heading = useCallback((el: HTMLHeadingElement | null) => { el?.focus(); }, []);

  // Detect the visitor's zone on the client only (never during render, so server and browser markup match).
  useEffect(() => {
    let detected = "UTC";
    try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (isValidTimeZone(z)) detected = z; } catch { /* keep UTC */ }
    setTz(detected);
  }, []);
  // A link from an older e-mail carries the reference as ?ref=... (the server has already used it to fill the form). Take it out of the address bar whether or not
  // it matched anything, so it is not copied, shared or reported along with the page (the inline script on the page normally does this even earlier).
  useEffect(() => {
    try { const u = new URL(window.location.href); if (u.searchParams.has("ref")) { u.searchParams.delete("ref"); window.history.replaceState(window.history.state, "", `${u.pathname}${u.search}${u.hash}`); } } catch { /* the address bar is cosmetic */ }
  }, []);
  // A newer link carries the reference in the URL fragment; the page's inline script moved it into memory. Exchange it ONCE, in a request body, for this visitor's own
  // name and e-mail, and never keep it afterwards. Only empty fields are filled, so nothing the visitor has already typed is overwritten. Failure is silent: an empty form.
  useEffect(() => {
    const ref = takeHeldRef();
    if (!ref) return;
    const controller = new AbortController();
    fetch("/api/scheduling/booking-context", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref }), cache: "no-store", signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { prefill?: { name?: unknown; email?: unknown } | null; context?: unknown } | null) => {
        heldRef = null;
        if (typeof j?.context === "string") setContext(j.context);
        const p = j?.prefill;
        if (p && typeof p.name === "string" && typeof p.email === "string") setForm((f) => ({ ...f, name: f.name || (p.name as string), email: f.email || (p.email as string) }));
      })
      .catch((e: unknown) => { if ((e as { name?: string } | null)?.name !== "AbortError") heldRef = null; });
    return () => controller.abort();
  }, []);

  const load = useCallback(async (from: string, to: string): Promise<PickerSlot[]> => {
    const q = new URLSearchParams({ type: type.slug, from, to });
    if (invite) q.set("invite", invite);
    const r = await fetch(`/api/scheduling/slots?${q}`, { cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Availability could not be loaded.");
    return j.slots as PickerSlot[];
  }, [type.slug, invite]);

  const submit = async () => {
    if (preview) { setNotice("This is a preview: bookings are switched off, so nothing was booked, saved or sent."); return; }
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Please enter a valid email address.";
    setErrors(next);
    if (Object.keys(next).length || !selected || !tz || busy) return;
    setBusy(true); setNotice("");
    key.current ??= newKey();
    try {
      const r = await fetch("/api/scheduling/book", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: type.slug, invite, startUtc: selected, name: form.name, email: form.email, message: form.message, contactUrl: form.contactUrl, timeZone: tz, idempotencyKey: key.current, source, context: context ?? undefined }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { router.push(`/book/confirmed/${j.booking.reference}`); return; }
      if (r.status === 409) { setNotice(j.error || "That time is no longer available. Please choose another."); setSelected(null); setStep("pick"); setPickerKey((k) => k + 1); key.current = null; }
      else if (r.status === 400 && j.field && ["guestName", "guestEmail"].includes(j.field)) setErrors({ [j.field === "guestName" ? "name" : "email"]: j.error });
      else setNotice(j.error || "We couldn’t complete the booking. Please try again.");
    } catch { setNotice("We couldn’t reach the server. Please check your connection and try again."); }
    finally { setBusy(false); }
  };

  const start = selected ? Date.parse(selected) : null;
  const end = start ? start + type.durationMinutes * 60_000 : null;
  const freeIntro = type.slug === "complementary-session" && type.durationMinutes === 45 && (!type.priceLabel || /^(complimentary|complementary|free)$/i.test(type.priceLabel.trim()));
  const displayName = freeIntro ? "Free 45-minute Zoom call" : type.name;
  const clock = start && tz ? zonedParts(start, tz) : null;
  const selection = start && end && tz ? `${formatTime(start, tz, hour12)} – ${formatTime(end, tz, hour12)}` : null;
  const spec = (name: string, value: React.ReactNode) => (
    <div className="flex items-baseline justify-between gap-6 border-t border-[#1a1816]/[.12] py-4 text-[15px]"><dt className={label}>{name}</dt><dd className="text-right text-[#1a1816]/85">{value}</dd></div>
  );
  const stepLabel = (n: string, text: string, on: boolean) => (
    <li aria-current={on ? "step" : undefined} className={`flex items-baseline gap-3 border-b pb-3 transition ${on ? "border-[#6b1f1f] text-[#1a1816]" : "border-transparent text-[#1a1816]/35"}`}><span className="text-[10px] tabular-nums tracking-[.2em]">{n}</span><span className="text-[11px] uppercase tracking-[.26em]">{text}</span></li>
  );

  return (
    <MotionConfig reducedMotion="user">
      {preview && (
        <p role="note" className="mx-auto mt-6 max-w-7xl border border-[#6b1f1f]/30 bg-[#6b1f1f]/[.05] px-6 py-3 text-sm leading-relaxed text-[#6b1f1f] md:mx-10 lg:mx-auto">
          <strong className="font-medium">Administrator preview.</strong> Public booking is switched off, and only you can see this page. You can choose a time and fill in the form to see how it looks and check your availability, but nothing will be booked, saved or sent.
        </p>
      )}
      <div className={styles.booking}>
        <aside className={styles.panel}>
          <div className={styles.person}>
            <Image src="/images/contact/martin-smiling.webp" alt="Martin Dubreuil" width={1086} height={1448} sizes="(max-width: 800px) 58px, 84px" priority/>
            <div><p>Martin Dubreuil</p><span>Business Architect</span></div>
          </div>
          <div className={styles.intro}>
            <p className={styles.kicker}>A conversation</p>
            <h1>{freeIntro ? "Let’s talk." : type.name}</h1>
            <p className={styles.offer}>{freeIntro ? displayName : `${type.durationMinutes} minutes · Zoom`}</p>
            <p>Zoom link sent after booking.</p>
            {!freeIntro && type.priceLabel && <p>Fee: {type.priceLabel}</p>}
          </div>
          <p className={styles.description}>{type.description}</p>
          <svg viewBox="0 0 220 220" className={styles.dial} aria-hidden="true">
            {Array.from({length:14},(_,i)=><ellipse key={i} cx="110" cy="110" rx={88+i*.6} ry={96-i*.55} transform={`rotate(${i*13} 110 110)`} stroke="currentColor" strokeWidth=".42" fill="none"/>)}
            {Array.from({length:12},(_,i)=><circle key={i} cx={110+70*Math.sin(i*Math.PI/6)} cy={110-70*Math.cos(i*Math.PI/6)} r={i%3===0?1.9:.8} fill="currentColor"/>)}
            <circle cx="110" cy="110" r="2.7" fill="currentColor"/>
            {clock&&<g stroke="currentColor" strokeLinecap="round"><path d="M110 110V60" strokeWidth="2" transform={`rotate(${(clock.hour%12)*30+clock.minute*.5} 110 110)`}/><path d="M110 110V39" strokeWidth="1.5" transform={`rotate(${clock.minute*6} 110 110)`}/></g>}
          </svg>
        </aside>

        <section aria-label="Choose a time" className={styles.task}>
          <ol className={styles.steps}>
            {stepLabel("01", "Select a time", step === "pick")}
            {stepLabel("02", "Your details", step === "details")}
          </ol>
          {notice && <p role="alert" className="mb-8 border-l-2 border-[#8b2525] pl-4 text-sm text-[#1a1816]/80">{notice}</p>}

          {!tz ? (
            <div aria-busy className="space-y-6 animate-pulse"><div className="h-9 w-56 bg-[#1a1816]/[.07]" /><div className="h-72 bg-[#1a1816]/[.04]" /></div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              {step === "pick" ? (
                <motion.div key="pick" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease: "easeOut" }}>
                  <div className={styles.toolbar}>
                    <TimeZoneSelect value={tz} instant={start} onChange={(z) => { setTz(z); setSelected(null); }} />
                    <div className={styles.toggles} aria-label="Time format">
                      <button type="button" aria-pressed={hour12} onClick={() => setHour12(true)}>12h</button>
                      <button type="button" aria-pressed={!hour12} onClick={() => setHour12(false)}>24h</button>
                    </div>
                  </div>
                  <SlotPicker key={`${pickerKey}-${tz}`} load={load} timeZone={tz} value={selected} onChange={setSelected} hour12={hour12} />
                  <div className={styles.actions}>
                    {start && selection && <p className={styles.selection}>{formatDateLong(start, tz)}<span>{selection} · {zoneOffsetLabel(start, tz)}</span></p>}
                    <button type="button" disabled={!selected} onClick={() => { setNotice(""); setStep("details"); }} className={styles.primary}>Continue <ArrowRight aria-hidden className="h-5 w-5" strokeWidth={1.25} /></button>
                  </div>
                  {type.slug === "complementary-session" && !invite && (
                    <p className={styles.fallback}>No time that works for you? <a href="/lets-talk#write" className={textLink}>Send a message instead</a>.</p>
                  )}
                </motion.div>
              ) : (
                <motion.form key="details" noValidate onSubmit={(e) => { e.preventDefault(); void submit(); }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease: "easeOut" }}>
                  <button type="button" onClick={() => setStep("pick")} className={`mb-8 inline-flex items-center gap-2 text-sm text-[#1a1816]/55 transition hover:text-[#6b1f1f] ${focusRing}`}><ArrowLeft aria-hidden className="h-4 w-4" strokeWidth={1.25} />Change time</button>
                  <h2 ref={heading} tabIndex={-1} className="text-3xl font-light tracking-tight outline-none md:text-4xl">Your details</h2>
                  {start && end && (
                    <dl className="mb-10 mt-8 border-b border-[#1a1816]/[.12]" aria-label="Your selection">
                      {spec("Meeting", type.name)}
                      {spec("Date", formatDateLong(start, tz))}
                      {spec("Time", `${formatTime(start, tz, hour12)} – ${formatTime(end, tz, hour12)}`)}
                      {spec("Time zone", `${tz} · ${zoneOffsetLabel(start, tz)}`)}
                    </dl>
                  )}
                  <div className="space-y-8">
                    {/* Honeypot: hidden from visitors and from assistive technology; only an automated form-filler completes it. */}
                    <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
                      <label htmlFor="bk-contact-url">Leave this empty</label>
                      <input id="bk-contact-url" name="contactUrl" type="text" tabIndex={-1} autoComplete="off" value={form.contactUrl} onChange={(e) => setForm({ ...form, contactUrl: e.target.value })} />
                    </div>
                    <div><label htmlFor="bk-name" className={label}>Name</label>
                      <input id="bk-name" autoComplete="name" className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!errors.name} aria-describedby={errors.name ? "bk-name-e" : undefined} />
                      {errors.name && <p id="bk-name-e" role="alert" className="mt-2 text-sm text-[#8b2525]">{errors.name}</p>}</div>
                    <div><label htmlFor="bk-email" className={label}>Email</label>
                      <input id="bk-email" type="email" autoComplete="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={!!errors.email} aria-describedby={errors.email ? "bk-email-e" : undefined} />
                      {errors.email && <p id="bk-email-e" role="alert" className="mt-2 text-sm text-[#8b2525]">{errors.email}</p>}</div>
                    <div><label htmlFor="bk-msg" className={label}>Anything you’d like me to know <span className="normal-case tracking-normal text-[#735764]">(optional)</span></label>
                      <textarea id="bk-msg" rows={3} maxLength={1500} className={`${field} resize-y`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
                  </div>
                  <div className="mt-12 flex flex-wrap items-center justify-between gap-6">
                    <p className="max-w-xs text-xs leading-relaxed text-[#735764]">Your details are used only to arrange this conversation.</p>
                    <button type="submit" disabled={busy || preview} className={styles.primary}>{preview ? "Preview only: bookings are off" : busy ? "Confirming…" : "Confirm booking"}</button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          )}
        </section>
      </div>

    </MotionConfig>
  );
}
