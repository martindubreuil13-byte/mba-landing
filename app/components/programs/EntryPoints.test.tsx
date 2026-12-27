import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/components/Navigation", () => ({ default: () => null }));
import LetsTalkPage from "@/app/lets-talk/page";
import TransitionExperience from "./TransitionExperience";
import { INTRO_BOOKING_PATH } from "@/app/lib/booking";

describe("conversation entry points", () => {
  it("/lets-talk offers booking and writing first, with no form until asked", () => {
    const out = renderToStaticMarkup(<LetsTalkPage />);
    expect(out).toContain(`href="${INTRO_BOOKING_PATH}"`);
    expect(out).toContain('href="#write"');
    expect(out).not.toContain("<form");
  });

  // The scheduling screens may not import the booking helper, so their "Send a message instead" link names this slug itself.
  it("keeps the introductory slug the booking page matches on", () => {
    expect(INTRO_BOOKING_PATH).toBe("/book/complementary-session");
  });

  it("/transition has the call to action at the top and bottom, and keeps the LinkedIn-initiative offer as worded", () => {
    const out = renderToStaticMarkup(<TransitionExperience />);
    expect(out.match(/>Let’s talk<\/button>/g)).toHaveLength(2);
    expect(out).toContain("For unemployed professionals responding to my LinkedIn initiative, this initial conversation is free.");
  });
});
