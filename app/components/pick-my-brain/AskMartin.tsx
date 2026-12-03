/* eslint-disable react/no-unescaped-entities */
"use client";

import React from "react";
import Link from "next/link";
import { motion, type HTMLMotionProps } from "framer-motion";

/** Asks the page's dialog to take a question, carrying what the visitor already typed and the search it came from. */
export const ASK_EVENT = "ask-martin:open";
export type AskRequest = { question: string; searchId: string | null };
export const requestAsk = (detail: AskRequest) => window.dispatchEvent(new CustomEvent<AskRequest>(ASK_EVENT, { detail }));

/** What a visitor is told wherever a question can be sent (owner-approved wording). It promises no reply, and no publication without permission. */
export const PRIVATE_NOTE = "Your question is sent privately. I may contact you about answering it publicly, but nothing will be published without your permission.";

/**
 * "Ask Martin": a question sent privately through /api/pick-my-brain/ask, which stores it for the admin and emails it to Martin.
 * One implementation, used after a Pick My Brain search and by the Ask a Question dialog of the knowledge pages.
 */
export type AskState = "closed" | "open" | "sending" | "sent";

const INPUT_CLASS =
  "w-full mt-2 border-b-2 border-[#1a1816]/20 bg-transparent text-lg leading-relaxed text-[#1a1816] placeholder-[#1a1816]/30 focus:outline-none focus:border-[#6b1f1f] py-2 transition";
const LABEL_CLASS = "text-sm tracking-widest uppercase text-[#1a1816]/50 font-medium";
export const ACTION_CLASS =
  "text-sm font-semibold tracking-widest uppercase text-[#6b1f1f] border-b-2 border-[#6b1f1f] pb-1 transition-all hover:border-[#6b1f1f]/60 disabled:opacity-60";

export function useAskMartin(initial: AskState = "closed") {
  const [status, setStatus] = React.useState<AskState>(initial);
  const [question, setQuestion] = React.useState("");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [error, setError] = React.useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>, context: { searchId: string | null; pagePath: string }) => {
    e.preventDefault();
    const honeypot = (e.currentTarget.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    setStatus("sending");
    setErrors({});
    setError("");
    try {
      const res = await fetch("/api/pick-my-brain/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, name, email, searchId: context.searchId, pagePath: context.pagePath, website: honeypot }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.fieldErrors ?? {});
        setError(data.fieldErrors ? "" : data.error || "Something went wrong. Please try again.");
        setStatus("open");
        return;
      }
      setStatus("sent");
    } catch {
      setError("Something went wrong. Please try again.");
      setStatus("open");
    }
  };

  return {
    status,
    question,
    setQuestion,
    name,
    setName,
    email,
    setEmail,
    errors,
    error,
    submit,
    open: (initialQuestion: string) => {
      setQuestion(initialQuestion);
      setStatus("open");
    },
    close: () => setStatus("closed"),
    reset: () => {
      setStatus("closed");
      setErrors({});
      setError("");
    },
  };
}

type FormProps = Omit<HTMLMotionProps<"form">, "onSubmit"> & {
  ask: ReturnType<typeof useAskMartin>;
  searchId: string | null;
  pagePath: string;
  /** Keeps field ids unique when two forms share a page. */
  idPrefix?: string;
  intro?: string;
  questionLabel?: string;
  /** False while the page cannot submit yet (before React has taken over). */
  ready?: boolean;
};

export function AskMartinForm({ ask, searchId, pagePath, idPrefix = "pmb", intro, questionLabel = "Question", ready = true, ...formProps }: FormProps) {
  const sending = ask.status === "sending";
  const id = (field: string) => `${idPrefix}-${field}`;
  const field = (name: "question" | "name" | "email") => ({
    id: id(name),
    "aria-invalid": ask.errors[name] ? true : undefined,
    "aria-describedby": ask.errors[name] ? id(`${name}-error`) : undefined,
    disabled: sending,
  });
  const fieldError = (name: string) =>
    ask.errors[name] ? (
      <p id={id(`${name}-error`)} className="text-sm text-[#6b1f1f] mt-1">
        {ask.errors[name]}
      </p>
    ) : null;

  return (
    <motion.form {...formProps} onSubmit={(e) => ask.submit(e, { searchId, pagePath })} noValidate>
      {intro && <p className="text-base text-[#1a1816]/65 leading-relaxed">{intro}</p>}

      {/* Honeypot — hidden from real visitors */}
      <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
        <label htmlFor={id("website")}>Website</label>
        <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label htmlFor={id("question")} className={LABEL_CLASS}>
          {questionLabel}
        </label>
        <textarea {...field("question")} rows={3} maxLength={1000} value={ask.question} onChange={(e) => ask.setQuestion(e.target.value)} className={`${INPUT_CLASS} resize-none`} />
        {fieldError("question")}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label htmlFor={id("name")} className={LABEL_CLASS}>
            Name
          </label>
          <input {...field("name")} type="text" autoComplete="name" maxLength={100} value={ask.name} onChange={(e) => ask.setName(e.target.value)} className={INPUT_CLASS} />
          {fieldError("name")}
        </div>
        <div>
          <label htmlFor={id("email")} className={LABEL_CLASS}>
            Email
          </label>
          <input {...field("email")} type="email" inputMode="email" autoComplete="email" maxLength={200} value={ask.email} onChange={(e) => ask.setEmail(e.target.value)} className={INPUT_CLASS} />
          {fieldError("email")}
        </div>
      </div>

      {ask.error && (
        <p role="alert" className="text-sm text-[#6b1f1f]">
          {ask.error}
        </p>
      )}

      <div className="flex flex-wrap items-baseline gap-x-8 gap-y-4 pt-2">
        <button type="submit" disabled={sending || !ready} className={ACTION_CLASS}>
          {sending ? "Sending…" : "Send it →"}
        </button>
        <p className="text-xs text-[#1a1816]/45">
          Used only for this question. See{" "}
          <Link href="/privacy" className="underline hover:text-[#1a1816]/70">
            privacy
          </Link>
          .
        </p>
      </div>
    </motion.form>
  );
}

export function AskMartinSent(props: HTMLMotionProps<"div">) {
  return (
    <motion.div role="status" {...props}>
      <p className="text-2xl md:text-3xl font-light tracking-tight">GOT IT.</p>
      <p className="mt-4 text-base text-[#1a1816]/65 leading-relaxed">It's on the list of questions worth answering.</p>
    </motion.div>
  );
}
