"use client";

import { useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** The only part of the article page that needs JavaScript, so it is not offered until JavaScript is running. */
export default function CopyLinkButton({ url, className }: { url: string; className: string }) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [copied, setCopied] = useState(false);
  if (!ready) return null;
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(url).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }, () => {});
      }}
      className={className}
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy Link"}</span>
    </button>
  );
}
