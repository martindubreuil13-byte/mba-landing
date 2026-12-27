"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { collectAttribution } from "@/app/lib/attribution";
import { trackEvent } from "@/app/lib/analytics";
import { APPLICATION_STEPS, employmentOptions, experienceOptions, firstError, normalizeAnswers, stageOptions, timingOptions, validateApplication, type TransitionAnswers } from "@/app/lib/programs/corporate-transition";
import { intelligenceHeaders } from "@/app/lib/intelligence/client";
import TransitionConfirmation, { type ReceiptView } from "./TransitionConfirmation";

// Survives a refresh of this tab only (sessionStorage), never a URL. It is an opaque token, not personal data.
const RECEIPT_KEY = "mba_transition_receipt";
const readReceiptToken = () => { try { return window.sessionStorage.getItem(RECEIPT_KEY); } catch { return null; } };
const writeReceiptToken = (t: string) => { try { window.sessionStorage.setItem(RECEIPT_KEY, t); } catch { /* the confirmation still shows; only restore-after-refresh is lost */ } };

const initial: TransitionAnswers = { employment: "", experience: "", stage: "", timing: "", motivation: "", help: "", country: "", firstName: "", lastName: "", email: "", linkedin: "" };
const STEP_TITLES = ["Where you are", "What you want", "About you"];
const LAST = APPLICATION_STEPS.length - 1;

export default function TransitionExperience() {
  const [started, setStarted] = useState(false), [step, setStep] = useState(0), [answers, setAnswers] = useState(initial), [errors, setErrors] = useState<Record<string, string>>({}), [error, setError] = useState(""), [busy, setBusy] = useState(false), [receipt, setReceipt] = useState<ReceiptView|null>(null), [restoring, setRestoring] = useState(false);
  const attribution = useMemo(() => collectAttribution(), []);
  const [key] = useState(() => typeof crypto !== "undefined" ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
  useEffect(() => { trackEvent("transition_landing_viewed"); }, []);
  // A refresh after submitting brings the confirmation (and its booking button) back instead of an empty form.
  useEffect(() => {
    // Read in an effect, never during render, so the first client render matches the server HTML exactly.
    const token = readReceiptToken();
    if (!token) return;
    setRestoring(true);
    fetch("/api/programs/corporate-transition/receipt", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) })
      .then((r) => r.ok ? r.json() : null).then((j) => { if (j?.bookingUrl) { setReceipt(j); setStarted(true); } }).catch(() => undefined).finally(() => setRestoring(false));
  }, []);
  const heading = useRef<HTMLHeadingElement>(null);
  // What to focus once the next screen has rendered: a field with an error, or the screen's heading.
  const pendingFocus = useRef<string | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);
  useEffect(() => {
    const id = pendingFocus.current;
    if (!id) return;
    pendingFocus.current = null;
    if (id === "heading") { window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }); return; }
    const el = document.getElementById(id);
    el?.scrollIntoView({ block: "center" });
    el?.focus({ preventScroll: true });
  }, [focusRequest]);
  const focusOn = (id: string) => { pendingFocus.current = id; setFocusRequest((n) => n + 1); };
  const go = (n: number) => { setStep(n); setError(""); focusOn("heading"); };
  const set = (k: keyof TransitionAnswers, v: string) => { setAnswers((a) => ({ ...a, [k]: v })); setErrors((e) => { if (!e[k]) return e; const rest = { ...e }; delete rest[k]; return rest; }); };
  // Shows the server's (or the same client-side) message beside each field, opening the screen that holds the first one.
  const showErrors = (found: Record<string, string>) => { const first = firstError(found); if (!first) return false; setErrors(found); setStep(first.step); focusOn(`f-${first.field}`); return true; };
  // The same rules and wording as the server, limited to the fields on screens up to `upTo`.
  const problems = (a: TransitionAnswers, upTo: number) => { const all = validateApplication(a).errors ?? {}; return Object.fromEntries(APPLICATION_STEPS.slice(0, upTo + 1).flat().filter((f) => all[f]).map((f) => [f, all[f]])); };
  const submit = async (ready: TransitionAnswers) => { if (busy) return; setBusy(true); setError(""); trackEvent("transition_application_submitted"); try { const utm = "source" in attribution.utm ? attribution.utm : { source: null, medium: null, campaign: null, content: null }; const r = await fetch("/api/programs/corporate-transition/apply", { method: "POST", headers: { "content-type": "application/json", ...intelligenceHeaders() }, body: JSON.stringify({ answers: ready, attribution: { source: attribution.source, medium: attribution.medium, campaign: attribution.campaign, referrer: attribution.referrer, utm_source: utm.source, utm_medium: utm.medium, utm_campaign: utm.campaign, utm_content: utm.content }, idempotencyKey: key, website: "" }) }); const j = await r.json(); if (!r.ok) { if (j.fieldErrors && showErrors(j.fieldErrors)) return; throw new Error(j.error || "Something went wrong."); } if (!j.bookingUrl) throw new Error("Something went wrong."); writeReceiptToken(j.receiptToken); setReceipt(j); trackEvent("transition_questionnaire_completed"); } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); } finally { setBusy(false); } };
  const advance = () => { const ready = normalizeAnswers(answers); setAnswers(ready); if (showErrors(problems(ready, step))) return; const later: readonly string[] = APPLICATION_STEPS.slice(step + 1).flat(); setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => later.includes(k)))); if (step < LAST) go(step + 1); else void submit(ready); };
  if (receipt) return <TransitionConfirmation receipt={receipt} />;
  if (restoring) return <main className="min-h-screen bg-[#f5f1ed]" aria-busy="true" />;
  if (!started) return <Landing onStart={() => { setStarted(true); trackEvent("transition_questionnaire_started"); focusOn("heading"); }} />;
  const field = (k: keyof TransitionAnswers) => ({ name: k, value: answers[k] || "", error: errors[k], onChange: (v: string) => set(k, v) });
  return <main className="min-h-screen bg-[#f5f1ed] text-[#1a1816] px-5 py-8 md:py-16"><div className="mx-auto max-w-2xl">
    <p className="text-xs uppercase tracking-[.25em] text-[#6b1f1f]">Corporate Transition</p>
    <div aria-hidden className="mt-6 flex gap-2">{STEP_TITLES.map((t, i) => <span key={t} className={`h-[3px] flex-1 ${i <= step ? "bg-[#6b1f1f]" : "bg-[#1a1816]/10"}`} />)}</div>
    <p className="mt-3 text-xs text-[#1a1816]/55">Step {step + 1} of {STEP_TITLES.length}</p>
    <h1 ref={heading} tabIndex={-1} className="mt-4 text-4xl font-light tracking-tight outline-none md:text-5xl">{STEP_TITLES[step]}</h1>
    <form noValidate onSubmit={(e) => { e.preventDefault(); advance(); }}>
      <div className="space-y-9 py-9 md:py-12">
        {step === 0 && <>
          <Select label="What is your current professional situation?" options={employmentOptions} {...field("employment")} />
          {answers.employment === "Other" && <Input label="Tell me briefly" {...field("employmentOther")} />}
          <Select label="How many years of professional experience do you have?" options={experienceOptions} {...field("experience")} />
          <Choice label="Where are you right now?" options={stageOptions} {...field("stage")} />
          <Select label="When would you ideally like entrepreneurship to become a meaningful part of your professional life?" options={timingOptions} {...field("timing")} />
        </>}
        {step === 1 && <>
          <Long label="What is making you consider building something of your own now?" helper="For example: frustration, restructuring, wanting more control, financial freedom, using your experience, or simply being ready for something different." {...field("motivation")} />
          <Long label="If you and I had a conversation, what would you most want help figuring out?" helper="For example: what you could build, which idea to choose, whether an idea is viable, how to start while employed, or when—if ever—to leave." {...field("help")} />
        </>}
        {step === 2 && <>
          <Input label="Country" autoComplete="country-name" {...field("country")} />
          <div className="grid gap-9 sm:grid-cols-2 sm:gap-5">
            <Input label="First name" autoComplete="given-name" {...field("firstName")} />
            <Input label="Last name" autoComplete="family-name" {...field("lastName")} />
          </div>
          <Input label="Email address" type="email" autoComplete="email" {...field("email")} />
          <Input label="LinkedIn profile URL (optional)" type="url" autoComplete="url" placeholder="linkedin.com/in/your-name" {...field("linkedin")} />
          <p className="text-xs leading-relaxed text-[#1a1816]/55">Your answers are confidential. See the <Link href="/privacy" className="underline">privacy policy</Link>.</p>
        </>}
        {error && <p role="alert" className="text-sm text-[#8b2525]">{error}</p>}
      </div>
      <div className="flex justify-between gap-4 border-t border-[#1a1816]/10 pt-6">
        <button type="button" onClick={() => { if (step) go(step - 1); else setStarted(false); }} className="min-h-12 px-2 text-sm underline underline-offset-4">Back</button>
        <button type="submit" disabled={busy} className="min-h-12 bg-[#1a1816] px-7 text-xs uppercase tracking-[.18em] text-white disabled:opacity-50">{busy ? "Sending…" : step === LAST ? "Submit confidentially" : "Continue"}</button>
      </div>
    </form>
  </div></main>;
}

function Landing({ onStart }: { onStart: () => void }) { return <main className="bg-[#f5f1ed] text-[#1a1816]"><section className="px-6 py-14 md:py-28"><div className="mx-auto max-w-4xl"><p className="text-xs uppercase tracking-[.28em] text-[#6b1f1f]">Thinking about leaving corporate?</p><h1 className="mt-7 text-6xl md:text-8xl font-light tracking-[-.05em] leading-[.9]">Don’t quit yet.</h1><p className="mt-8 max-w-xl text-xl md:text-2xl leading-relaxed text-[#1a1816]/65">There may be a smarter way to build what comes next.</p><button type="button" onClick={onStart} className="mt-10 w-full bg-[#6b1f1f] px-8 py-4 text-xs uppercase tracking-[.2em] text-white sm:w-auto">Let’s talk</button><p className="mt-4 max-w-md text-sm leading-relaxed text-[#1a1816]/55">Three short steps, a few minutes. Your answers are confidential. When you finish, you can book a conversation straight away.</p></div></section><div className="border-y border-[#1a1816]/10 px-6 py-16 md:py-24"><article className="mx-auto max-w-3xl space-y-7 text-lg leading-[1.85] text-[#1a1816]/75"><p>You’ve spent years building a career. Experience. Skills. Relationships. Credibility. A good income, perhaps. A life that, from the outside, might look perfectly fine.</p><p>But something has changed. Maybe you’re tired of corporate politics. Maybe your industry is changing. Maybe AI has made you think differently about the next ten years. Maybe you simply don’t want the rest of your professional life to look like the last twenty.</p><p>And somewhere in the back of your mind is the thought:</p><p className="text-3xl font-light italic text-[#1a1816]">What if I built something of my own?</p><p>You might already have a business idea. You might have five. You might have absolutely no idea what the business would be yet. That’s okay.</p><h2 className="pt-10 text-4xl font-light text-[#1a1816]">You don’t need to have the answer yet.</h2><p>And you certainly don’t need to resign on Monday.</p><p>The first step is understanding what a credible path from where you are today to entrepreneurship could actually look like. That means looking at your experience, expertise, network, financial reality, ambitions and constraints—and exploring what you could realistically build from it.</p><p>Then we test. We challenge assumptions. We look for evidence. We work out whether there is actually a business worth pursuing before you start throwing serious time, money or your career at it.</p><p><strong className="text-[#1a1816]">The objective isn’t to remove risk. It’s to avoid taking stupid risks unnecessarily.</strong></p><h2 className="pt-10 text-4xl font-light text-[#1a1816]">This may be for you if…</h2><p>You’re an experienced professional seriously thinking about building something of your own. You may still have a good job. You may not be ready to leave it. You may have an idea, several ideas, or no idea at all. But you know you want more control over what comes next—and you’re ready to start figuring it out properly.</p><h2 className="pt-10 text-4xl font-light text-[#1a1816]">Thinking about working for yourself? Let’s talk.</h2><p>This conversation was originally designed for professionals considering leaving corporate life to start their own business.</p><p>But sometimes corporate life makes that decision for you.</p><p>Whether you’re still employed, recently laid off, or have been searching for your next role for months, the question is the same:</p><p className="text-2xl font-light italic text-[#1a1816]">Could your experience, knowledge, and skills become the foundation of a viable business?</p><p>That’s what we’ll explore.</p><p>No promises. No bullshit. Just an honest conversation about what’s realistically possible.</p><p><strong className="text-[#1a1816]">For unemployed professionals responding to my LinkedIn initiative, this initial conversation is free.</strong> No obligation, no sales pitch.</p><h2 className="pt-10 text-4xl font-light text-[#1a1816]">Who you’ll be talking to</h2><p>I’m Martin Dubreuil, The Modern Business Architect™. I spent more than 20 years in corporate and international business before becoming an entrepreneur myself. I’m an experienced entrepreneur, certified business coach and hold a master’s degree in business.</p><p>I don’t sell business ideas. I won’t tell you to quit your job and “follow your passion.” And I won’t pretend entrepreneurship is risk-free.</p><p>Sometimes the smartest decision is <strong className="text-[#1a1816]">not to build it at all.</strong> That counts too.</p></article></div><section className="px-6 py-24 md:py-32 text-center"><div className="mx-auto max-w-2xl"><h2 className="text-5xl md:text-6xl font-light tracking-tight">Should we talk?</h2><p className="mt-7 text-lg leading-relaxed text-[#1a1816]/65">The first step is a short, confidential questionnaire. No pitch deck, perfectly formed idea or resignation letter required. When you finish, you can book a conversation straight away.</p><button onClick={onStart} className="mt-10 bg-[#6b1f1f] px-8 py-4 text-xs uppercase tracking-[.2em] text-white">Let’s talk</button><p className="mt-4 text-sm italic text-[#1a1816]/50">Takes a few minutes. Your answers are confidential.</p></div></section></main>; }

type FieldProps = { name: keyof TransitionAnswers; label: string; value: string; error?: string; onChange: (v: string) => void };
const boxed = (error?: string) => `mt-2 w-full border bg-white px-4 py-3 text-base outline-none focus:border-[#6b1f1f] focus-visible:ring-2 focus-visible:ring-[#6b1f1f]/30 ${error ? "border-[#8b2525]" : "border-[#1a1816]/20"}`;
const describe = (name: string, error?: string) => ({ id: `f-${name}`, name, "aria-invalid": !!error, "aria-describedby": error ? `f-${name}-error` : undefined });
function FieldError({ name, error }: { name: string; error?: string }) { return error ? <p id={`f-${name}-error`} role="alert" className="mt-2 text-sm text-[#8b2525]">{error}</p> : null; }

function Select({ name, label, options, value, error, onChange }: FieldProps & { options: readonly string[] }) { return <div><label htmlFor={`f-${name}`} className="block">{label}</label><select {...describe(name, error)} value={value} onChange={(e) => onChange(e.target.value)} className={boxed(error)}><option value="">Choose one</option>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select><FieldError name={name} error={error} /></div>; }
// Radios rather than a menu where the options are whole sentences, so each can be read in full on a phone.
function Choice({ name, label, options, value, error, onChange }: FieldProps & { options: readonly string[] }) { return <fieldset aria-describedby={error ? `f-${name}-error` : undefined}><legend>{label}</legend><div className="mt-3 space-y-2">{options.map((o, i) => <label key={o} className={`flex cursor-pointer gap-3 border bg-white p-4 text-sm leading-relaxed ${value === o ? "border-[#6b1f1f]" : error ? "border-[#8b2525]" : "border-[#1a1816]/15"}`}><input type="radio" id={i === 0 ? `f-${name}` : undefined} name={name} className="mt-1 accent-[#6b1f1f]" checked={value === o} onChange={() => onChange(o)} />{o}</label>)}</div><FieldError name={name} error={error} /></fieldset>; }
function Input({ name, label, value, error, onChange, type = "text", autoComplete, placeholder }: FieldProps & { type?: string; autoComplete?: string; placeholder?: string }) { return <div><label htmlFor={`f-${name}`} className="block">{label}</label><input {...describe(name, error)} type={type} autoComplete={autoComplete} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className={boxed(error)} /><FieldError name={name} error={error} /></div>; }
function Long({ name, label, helper, value, error, onChange }: FieldProps & { helper: string }) { return <div><label htmlFor={`f-${name}`} className="block">{label}</label><p className="mt-2 text-sm leading-relaxed text-[#1a1816]/55">{helper}</p><textarea {...describe(name, error)} maxLength={1500} rows={6} value={value} onChange={(e) => onChange(e.target.value)} className={`${boxed(error)} resize-y leading-relaxed`} /><p className="mt-1 text-right text-xs text-[#1a1816]/40">{value.length}/1500</p><FieldError name={name} error={error} /></div>; }
