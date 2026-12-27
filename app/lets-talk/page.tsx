/* eslint-disable react/no-unescaped-entities */
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { collectAttribution } from "@/app/lib/attribution";
import { readFirstTouch } from "@/app/lib/first-touch";
import { PROGRAMS, bespokeFollowUp, ctaExplainer, formatPrice, type ServiceProgram } from "@/app/lib/service-programs/catalog";
import Navigation from "@/app/components/Navigation";
import { intelligenceHeaders } from "@/app/lib/intelligence/client";
import { INTRO_BOOKING_MINUTES, introBookingPath } from "@/app/lib/booking";
import InquiryBookingCta from "@/app/components/programs/InquiryBookingCta";

const SITUATIONS = [
  {
    id: 1,
    title: "I want to start a business.",
    subtitle: "But I don't know what yet.",
  },
  {
    id: 2,
    title: "I have an idea.",
    subtitle: "But I don't know if there's really a business inside it.",
  },
  {
    id: 3,
    title: "I've started building something.",
    subtitle: "But I'm not sure how to turn it into a business or take it to market.",
  },
  {
    id: 4,
    title: "I already have a business.",
    subtitle: "But something isn't working.",
  },
  {
    id: 5,
    title: "None of those quite fit.",
    subtitle: "That's probably worth a conversation too.",
  },
];

const CHOICE = "flex min-h-12 items-center justify-center border border-[#6b1f1f] px-6 py-3 text-center text-xs font-semibold uppercase tracking-[.2em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]";

const noopSubscribe = () => () => {};
// "/lets-talk#write" opens the message form directly (used where no booking time suits a visitor).
const subscribeHash = (changed: () => void) => { window.addEventListener("hashchange", changed); return () => window.removeEventListener("hashchange", changed); };
const readWriteHash = () => window.location.hash === "#write";
const readProgramParam = () => new URLSearchParams(window.location.search).get("program") ?? "";

export default function LetsTalkPage() {
  // /lets-talk?program=<slug> arrives from the /work selector. Read from the URL without useSearchParams (no Suspense needed).
  const programSlug = useSyncExternalStore(noopSubscribe, readProgramParam, () => "");
  const program: ServiceProgram | undefined = PROGRAMS.find((p) => p.slug === programSlug);
  const [selectedSituation, setSelectedSituation] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  // Whether the visitor's confirmation email (which also carries the booking link) was accepted, so the page never claims an email that was not sent.
  const [autoReplySent, setAutoReplySent] = useState(false);
  // Set only when the server stores inquiries and hands out new-style links: the opaque reference for THIS visitor's booking link.
  const [bookingRef, setBookingRef] = useState<string | null>(null);
  // Proof the form was open for a moment (fetched on load) and one retry-safe key per form, so a repeated send is one inquiry, not two. Nothing personal in either.
  const formToken = useRef<string | null>(null);
  const submissionKey = useRef<string | null>(null);
  const [trap, setTrap] = useState("");
  const conversationRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const openedByLink = useSyncExternalStore(subscribeHash, readWriteHash, () => false);
  const [chosenToWrite, setChosenToWrite] = useState(false);
  const writing = chosenToWrite || openedByLink;
  const showForm = Boolean(program) || writing;
  // Without a program, take the visitor to the field that needs attention. The program variant keeps its own behaviour.
  const invalid = (message: string, fieldId: string) => { setErrorMessage(message); if (!program) document.getElementById(fieldId)?.focus(); };

  const hasContext = Boolean(selectedSituation || program);

  const fetchFormToken = async () => {
    try {
      const r = await fetch("/api/qualify/challenge", { cache: "no-store" });
      formToken.current = r.ok ? ((await r.json()) as { token?: string }).token ?? null : null;
    } catch { formToken.current = null; }
  };
  useEffect(() => { void fetchFormToken(); }, []);

  // Scroll to the message form when it opens
  useEffect(() => {
    if (writing && conversationRef.current) {
      setTimeout(() => {
        conversationRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [writing]);

  // Scroll to success message when submission completes
  useEffect(() => {
    if (submitStatus === "success" && successRef.current) {
      setTimeout(() => {
        successRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);
    }
  }, [submitStatus]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    // Checked in the order the fields appear. The situation field exists only without a program.
    if (!program && !selectedSituation) return invalid("Please select where you are right now.", "situation");
    if (!formData.name.trim()) return invalid("Please enter your name.", "name");
    if (!formData.email.trim()) return invalid("Please enter your email.", "email");
    if (!validateEmail(formData.email)) return invalid("Please enter a valid email address.", "email");
    if (!formData.message.trim()) return invalid("Please tell us what you're trying to figure out.", "message");

    setSubmitStatus("loading");
    setIsSubmitting(true);

    try {
      const selectedSituationText = program
        ? `Program ${program.number}: ${program.name}`
        : SITUATIONS.find((s) => s.id === selectedSituation)?.title || "Unknown";

      submissionKey.current ??= typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `k-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const send = () => fetch("/api/qualify", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...intelligenceHeaders() },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          situation: selectedSituationText,
          message: formData.message,
          program: program ? { slug: program.slug } : undefined,
          // First-touch (the session's landing page and its UTM/referrer) wins; the current URL only has ?program=.
          attribution: { ...(readFirstTouch() ?? collectAttribution()), entryPage: window.location.pathname },
          formToken: formToken.current ?? undefined,
          idempotencyKey: submissionKey.current,
          contactUrl: trap,
        }),
      });
      let response = await send();
      let result = (await response.clone().json().catch(() => ({}))) as { autoReply?: boolean; bookingRef?: string; message?: string; code?: string };
      // Sent faster than a person could type: wait the two seconds the server asks for and send once more.
      if (!response.ok && result.code === "too_fast") { await new Promise((resolve) => setTimeout(resolve, 2500)); response = await send(); result = (await response.clone().json().catch(() => ({}))) as typeof result; }

      if (response.ok) {
        setAutoReplySent(result.autoReply === true);
        setBookingRef(typeof result.bookingRef === "string" ? result.bookingRef : null);
        setSubmitStatus("success");
        submissionKey.current = null;
        // Keep the selection so the success state below (gated on it) actually renders.
        setFormData({ name: "", email: "", message: "" });
      } else {
        // The API answers success only when the inquiry was saved and the email provider accepted the message, so anything else is shown as a failure.
        if (result.code === "stale_form" || result.code === "too_fast") void fetchFormToken();
        setSubmitStatus("error");
        setErrorMessage(`${result.message ?? "Something went wrong."} Please try again or email martin@mindrasolutions.com`);
      }
    } catch (error) {
      setSubmitStatus("error");
      setErrorMessage("Something went wrong. Please try again or email martin@mindrasolutions.com");
      console.error("Form submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navigation />

      {/* PAGE PADDING */}
      <div className="h-16" />

      <main data-progressive-reveal className="w-full bg-white text-[#1a1816]">

        {!program && (
          <>
        {/* ============================================================
            OPENING — book, or write
        */}
        <section className="w-full px-6 md:px-12 lg:px-16 py-10 md:py-20">
          <div className="max-w-5xl">
            <p className="text-xs tracking-widest uppercase text-[#6b1f1f] font-semibold mb-4">Conversation</p>
            <h1 className="text-5xl md:text-6xl font-light leading-tight tracking-tight">Let's talk.</h1>
            <p className="mt-4 text-xl md:text-2xl font-light leading-snug">
              You don't need to have it figured out. <span className="text-[#6b1f1f]">That's rather the point.</span>
            </p>
            <div className="mt-8 grid gap-4 md:mt-12 md:grid-cols-2 md:gap-6">
              <div className="flex flex-col border border-[#1a1816]/15 bg-[#f5f1ed]/60 p-6 md:p-8">
                <h2 className="text-2xl md:text-3xl font-light">Book a conversation</h2>
                <p className="mt-3 flex-grow text-base leading-relaxed text-[#1a1816]/70">
                  A complimentary {INTRO_BOOKING_MINUTES}-minute general introduction on Zoom. Choose from the times currently open.
                </p>
                <a href={introBookingPath()} className={`mt-6 bg-[#6b1f1f] text-white hover:bg-[#561919] ${CHOICE}`}>See available times</a>
              </div>
              <div className="flex flex-col border border-[#1a1816]/15 p-6 md:p-8">
                <h2 className="text-2xl md:text-3xl font-light">Send a message</h2>
                <p className="mt-3 flex-grow text-base leading-relaxed text-[#1a1816]/70">
                  Prefer to write first, or no time that suits you? I'll read it and get back to you personally within 48 hours.
                </p>
                <a href="#write" onClick={() => setChosenToWrite(true)} className={`mt-6 text-[#6b1f1f] hover:bg-[#6b1f1f] hover:text-white ${CHOICE}`}>Write a message</a>
              </div>
            </div>
          </div>
        </section>
          </>
        )}

        {/* ============================================================
            FORM
        */}

        {showForm && submitStatus !== "success" && (
          <motion.section
            id="write"
            ref={conversationRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className={`w-full px-6 md:px-12 lg:px-16 border-t border-[#1a1816]/8 py-12 md:py-20 scroll-mt-16`}
          >
            <div className="max-w-3xl">

              {program && (
                <>
                  <p className="text-xs tracking-widest uppercase text-[#6b1f1f] font-semibold mb-4">Conversation</p>
                  <h1 className="text-4xl md:text-5xl font-light leading-tight tracking-tight mb-10">Let&rsquo;s talk.</h1>
                </>
              )}
              {program && (
                <div className="mb-12 border-l-2 border-[#6b1f1f] pl-5">
                  <p className="text-xs tracking-widest uppercase text-[#6b1f1f] font-semibold mb-2">Your inquiry is about</p>
                  <p className="text-xl md:text-2xl font-light leading-snug">
                    {program.name}
                  </p>
                  <p className="mt-1 text-base text-[#1a1816]/70">
                    {formatPrice(program)} · {program.duration}
                  </p>
                  <p className="mt-3 text-base text-[#1a1816]/70">
                    <span className="font-medium text-[#1a1816]">{ctaExplainer()}</span>
                    {bespokeFollowUp(program) ? ` ${bespokeFollowUp(program)}` : " Send a few lines and I\u2019ll reply to confirm this is the right starting point and what happens next."}
                  </p>
                  <Link href={`/work#program-${program.number}`} className="mt-3 inline-flex min-h-11 items-center text-sm text-[#1a1816]/70 underline underline-offset-4 hover:text-[#6b1f1f]">
                    Not the right one? Back to the eight programs
                  </Link>
                </div>
              )}

              {!program && (
                <div className="mb-10 space-y-3 text-lg leading-relaxed text-[#1a1816]/70">
                  <p>You don't need to prepare a pitch or have all the answers. Tell me where you are, what you're trying to do, and what's getting in the way.</p>
                  <p>Then we'll have a conversation. Entrepreneur to entrepreneur. It may lead to working together. It may not. Either way, it'll be a good conversation.</p>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate={!program} className="space-y-8">

                {/* Spam trap: invisible and unreachable for people; a script that fills it is ignored. */}
                <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
                  <label htmlFor="contactUrl">Leave this field empty</label>
                  <input type="text" id="contactUrl" name="contactUrl" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" />
                </div>

                {!program && (
                  <div>
                    <label htmlFor="situation" className="text-sm tracking-widest uppercase text-[#1a1816]/50 font-medium">
                      Where are you right now?
                    </label>
                    <select
                      id="situation"
                      name="situation"
                      required
                      value={selectedSituation ?? ""}
                      onChange={(e) => setSelectedSituation(Number(e.target.value) || null)}
                      className="w-full mt-2 border-b-2 border-[#1a1816]/20 bg-transparent text-lg text-[#1a1816] focus:outline-none focus:border-[#6b1f1f] py-2 transition"
                      disabled={isSubmitting}
                    >
                      <option value="">Choose one</option>
                      {SITUATIONS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                    </select>
                    {selectedSituation && <p className="mt-2 text-sm text-[#1a1816]/60">{SITUATIONS.find((s) => s.id === selectedSituation)?.subtitle}</p>}
                  </div>
                )}

                {/* NAME FIELD */}
                <div>
                  <label htmlFor="name" className="text-sm tracking-widest uppercase text-[#1a1816]/50 font-medium">
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder=""
                    className="w-full mt-2 border-b-2 border-[#1a1816]/20 bg-transparent text-lg leading-relaxed text-[#1a1816] placeholder-[#1a1816]/30 focus:outline-none focus:border-[#6b1f1f] py-2 transition"
                    disabled={isSubmitting}
                  />
                </div>

                {/* EMAIL FIELD */}
                <div>
                  <label htmlFor="email" className="text-sm tracking-widest uppercase text-[#1a1816]/50 font-medium">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder=""
                    className="w-full mt-2 border-b-2 border-[#1a1816]/20 bg-transparent text-lg leading-relaxed text-[#1a1816] placeholder-[#1a1816]/30 focus:outline-none focus:border-[#6b1f1f] py-2 transition"
                    disabled={isSubmitting}
                  />
                </div>

                {/* MESSAGE FIELD */}
                <div>
                  <label htmlFor="message" className="text-sm tracking-widest uppercase text-[#1a1816]/50 font-medium">
                    What are you trying to figure out?
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder=""
                    rows={6}
                    className="w-full mt-2 border-b-2 border-[#1a1816]/20 bg-transparent text-lg leading-relaxed text-[#1a1816] placeholder-[#1a1816]/30 focus:outline-none focus:border-[#6b1f1f] py-2 transition resize-none"
                    disabled={isSubmitting}
                  />
                </div>

                {/* ERROR MESSAGE */}
                {errorMessage && (
                  <motion.div
                    role="alert"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-4 border-l-2 border-[#6b1f1f]/30 bg-[#6b1f1f]/5 text-[#6b1f1f] text-sm"
                  >
                    {errorMessage}
                  </motion.div>
                )}

                {/* SUBMIT BUTTON */}
                <div className="pt-8">
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={!isSubmitting ? { x: 2 } : {}}
                    className="text-sm font-semibold tracking-widest uppercase text-[#6b1f1f] border-b-2 border-[#6b1f1f] pb-1 transition-all hover:border-[#6b1f1f]/60 disabled:opacity-60"
                  >
                    {isSubmitting ? "Sending..." : "START THE CONVERSATION →"}
                  </motion.button>
                </div>

              </form>

              {/* DIRECT EMAIL OPTION */}
              <div className="mt-16 pt-12 border-t border-[#1a1816]/8">
                <p className="text-sm text-[#1a1816]/50 mb-3">
                  Prefer email?
                </p>
                <a
                  href="mailto:martin@mindrasolutions.com"
                  className="text-sm font-semibold tracking-widest uppercase text-[#6b1f1f] border-b-2 border-[#6b1f1f] pb-1 hover:border-[#6b1f1f]/60 transition inline-block"
                >
                  martin@mindrasolutions.com
                </a>
              </div>

            </div>
          </motion.section>
        )}

        {/* ============================================================
            SUCCESS STATE
        */}

        {hasContext && submitStatus === "success" && (
          <motion.section
            ref={successRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="w-full px-6 md:px-12 lg:px-16 py-32 md:py-44 border-t border-[#1a1816]/8 scroll-mt-32"
          >
            <div className="max-w-3xl">

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="space-y-6"
              >
                <p className="text-5xl md:text-6xl lg:text-7xl font-light leading-tight text-[#1a1816] mb-8">
                  Got it.
                </p>

                <p className="text-lg md:text-xl leading-relaxed text-[#1a1816]/70">
                  Thanks for reaching out.
                </p>

                <p className="text-lg md:text-xl leading-relaxed text-[#1a1816]/70">
                  I'll read what you sent and get back to you personally within 48 hours.
                </p>

                <InquiryBookingCta programSlug={program?.slug ?? null} autoReplySent={autoReplySent} bookingRef={bookingRef} />

                <div className="border-t border-[#1a1816]/8 pt-8 mt-8">
                  <p className="text-lg md:text-xl font-light leading-relaxed text-[#1a1816]">
                    Martin
                  </p>
                </div>
              </motion.div>

            </div>
          </motion.section>
        )}

        {/* ============================================================
            CLOSING
        */}

        {hasContext && submitStatus === "success" && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="w-full px-6 md:px-12 lg:px-16 py-24 md:py-36 border-t border-[#1a1816]/8"
          >
            <div className="max-w-3xl">

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="space-y-4"
              >
                <p className="text-lg md:text-xl leading-relaxed text-[#1a1816]/60">
                  You don't need a perfect idea.
                </p>

                <p className="text-lg md:text-xl leading-relaxed text-[#1a1816]/60">
                  You need an honest place to start.
                </p>
              </motion.div>

            </div>
          </motion.section>
        )}

        {/* CLOSING STATEMENT — Show if no selection yet or after success */}
        {(!hasContext || submitStatus === "success") && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true, margin: "-50px" }}
            className="w-full px-6 md:px-12 lg:px-16 py-40 md:py-56 border-t border-[#1a1816]/8"
          >
            <div className="max-w-3xl">

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="space-y-4"
              >
                <p className="text-lg md:text-xl leading-relaxed text-[#1a1816]/60">
                  You don't need a perfect idea.
                </p>

                <p className="text-lg md:text-xl leading-relaxed text-[#1a1816]/60">
                  You need an honest place to start.
                </p>
              </motion.div>

            </div>
          </motion.section>
        )}

        {/* Breathing room */}
        <div className="h-24 md:h-32" />

      </main>
    </>
  );
}
