import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Admin authorization must not depend on proxy.ts alone. Next.js has shipped Proxy/Middleware bypass advisories, so every
 * admin route handler, admin page and server action carries its own signed-in-admin check. This file is the inventory:
 * a new admin surface without a guard fails here. Synthetic requests only, no network, no real database.
 */
const ROOT = process.cwd();
const walk = (dir: string, match: (file: string) => boolean): string[] =>
  fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = path.posix.join(dir, entry.name);
    return entry.isDirectory() ? walk(rel, match) : match(rel) ? [rel] : [];
  });
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");

const ROUTE_GUARD = /getAdminUser\(|requireAdmin\(|withPublicationsAdmin[<(]|adminRoute[<(]/;
const PAGE_GUARD = /requireAdmin\(|getAdminUser\(|adminSchedulingContext\(/;
const ACTION_GUARD = /requireAdmin\(|getAdminUser\(/;

const adminRoutes = walk("app/api/admin", (f) => f.endsWith("/route.ts"));
const adminPages = walk("app/admin", (f) => f.endsWith("/page.tsx"));
const actionFiles = walk("app", (f) => /\.(ts|tsx)$/.test(f) && !/\.test\./.test(f) && /^\s*["']use server["']/m.test(read(f)));

/** The exported async functions of a "use server" file, each with the source up to the next export. */
function actionFunctions(file: string) {
  return read(file).split(/\nexport async function /).slice(1).map((part) => ({ name: part.split("(")[0], source: part }));
}

describe("admin authorization is enforced in the handler, independent of proxy.ts", () => {
  it("has a non-empty inventory of admin surfaces", () => {
    expect(adminRoutes.length).toBeGreaterThanOrEqual(20);
    expect(adminPages.length).toBeGreaterThanOrEqual(40);
    expect(actionFiles.length).toBeGreaterThanOrEqual(5);
  });

  it.each(adminRoutes)("route %s calls the admin check", (file) => {
    expect(read(file), file).toMatch(ROUTE_GUARD);
  });

  it.each(adminPages)("page %s calls the admin check", (file) => {
    expect(read(file), file).toMatch(PAGE_GUARD);
  });

  it.each(actionFiles)("every server action in %s checks the admin before doing anything", (file) => {
    const fns = actionFunctions(file);
    expect(fns.length, file).toBeGreaterThan(0);
    for (const fn of fns) expect(fn.source.slice(0, 900), `${file}: ${fn.name}`).toMatch(ACTION_GUARD);
  });
});

// Runtime sweep: with nobody signed in, every admin route answers 401 (or 404 when the Scheduling switch is off)
// and none of them reaches the privileged database client.
const mocks = vi.hoisted(() => ({ service: vi.fn(), admin: vi.fn() }));
vi.mock("@/app/lib/supabase/admin-session", () => ({
  getAdminUser: mocks.admin,
  requireAdmin: async () => {
    if (!(await mocks.admin())) throw new Error("NEXT_REDIRECT /admin");
  },
  signOutAdmin: vi.fn(),
}));
vi.mock("@/app/lib/supabase/service", () => ({
  getServiceClient: () => {
    mocks.service();
    throw new Error("the privileged client must not be reached without an admin");
  },
}));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
const params = Promise.resolve({ id: "00000000-0000-4000-8000-000000000000", path: ["bookings"], slug: "synthetic" });

describe("with nobody signed in", () => {
  beforeEach(() => {
    mocks.service.mockClear();
    mocks.admin.mockReset();
    mocks.admin.mockResolvedValue(null);
  });

  it.each(adminRoutes)("%s answers 401 or 404 and never reaches the privileged client", async (file) => {
    const mod = (await import(/* @vite-ignore */ path.join(ROOT, file))) as Record<string, unknown>;
    const handlers = METHODS.filter((method) => typeof mod[method] === "function");
    expect(handlers.length, file).toBeGreaterThan(0);
    for (const method of handlers) {
      const hasBody = method !== "GET";
      const request = new Request("https://mba.example/api/admin/synthetic", {
        method,
        headers: { origin: "https://mba.example", host: "mba.example", "content-type": "application/json" },
        body: hasBody ? "{}" : undefined,
      });
      // A handler that guards with requireAdmin() refuses by redirecting to the sign-in page (a thrown redirect); the rest answer 401 or 404.
      const outcome = await (mod[method] as (r: Request, c: unknown) => Promise<Response>)(request, { params }).then(
        (response) => response.status,
        (error: Error) => (/NEXT_REDIRECT/.test(error.message) ? 401 : `unexpected error: ${error.message}`),
      );
      expect([401, 404], `${file} ${method}`).toContain(outcome);
    }
    expect(mocks.service).not.toHaveBeenCalled();
  });

  it.each(actionFiles)("server actions in %s refuse without touching the privileged client", async (file) => {
    const mod = (await import(/* @vite-ignore */ path.join(ROOT, file))) as Record<string, unknown>;
    for (const fn of actionFunctions(file)) {
      const action = mod[fn.name] as (...args: unknown[]) => Promise<unknown>;
      expect(typeof action, `${file}: ${fn.name}`).toBe("function");
      // Whatever the action's own failure style is (a thrown redirect or an error result), it must stop at the guard.
      await Promise.resolve(action(new FormData())).catch(() => undefined);
      await Promise.resolve(action({}, new FormData())).catch(() => undefined);
    }
    expect(mocks.service).not.toHaveBeenCalled();
  });
});
