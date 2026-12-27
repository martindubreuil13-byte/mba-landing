import { describe, expect, it } from "vitest";
import { APPLICATION_STEPS, employmentOptions, experienceOptions, firstError, normalizeAnswers, stageOptions, timingOptions, validateApplication, type TransitionAnswers } from "./corporate-transition";

const valid: TransitionAnswers = { employment: employmentOptions[0], experience: experienceOptions[0], stage: stageOptions[0], timing: timingOptions[0], motivation: "m", help: "h", country: "Exampleland", firstName: "Test", lastName: "Person", email: "test@example.com", linkedin: "" };

describe("three-step Transition questionnaire", () => {
  it("shows every answer the server validates on exactly one step", () => {
    const fields = APPLICATION_STEPS.flat();
    expect(new Set(fields).size).toBe(fields.length);
    expect([...fields].sort()).toEqual(Object.keys(validateApplication(valid).data!).sort());
  });

  it("opens the earliest step with an error and names its first field", () => {
    expect(firstError(validateApplication({ ...valid, linkedin: "nope" }).errors!)).toEqual({ step: 2, field: "linkedin" });
    expect(firstError(validateApplication({ ...valid, help: " ", email: "x" }).errors!)).toEqual({ step: 1, field: "help" });
    expect(firstError(validateApplication({ ...valid, employment: "Other" }).errors!)).toEqual({ step: 0, field: "employmentOther" });
    expect(firstError({})).toBeNull();
  });

  it("adds https:// only to a bare linkedin.com address, which then passes the unchanged rule", () => {
    for (const typed of ["linkedin.com/in/a", " www.linkedin.com/in/a ", "ca.linkedin.com/in/a"]) {
      const a = normalizeAnswers({ ...valid, linkedin: typed });
      expect(a.linkedin).toBe(`https://${typed.trim()}`);
      expect(validateApplication(a).errors).toBeUndefined();
    }
    for (const typed of ["evil.com/linkedin.com/in/a", "linkedin.com.evil.com/in/a", "javascript:alert(1)", "@a"]) {
      const a = normalizeAnswers({ ...valid, linkedin: typed });
      expect(a.linkedin).toBe(typed);
      expect(validateApplication(a).errors?.linkedin).toBe("Enter a LinkedIn profile URL, or leave this blank.");
    }
    expect(normalizeAnswers(valid).linkedin).toBe("");
  });
});
