import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

// Source-level guarantees from the contract's §6 "General" list.
const root = path.resolve(__dirname, "../../../..");
const dirs = ["src/components/assessment", "src/lib/assessment"];

function files(dir: string): string[] {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : files(rel);
    return /\.(ts|tsx)$/.test(e.name) ? [rel] : [];
  });
}

const sources = dirs.flatMap(files).map((f) => ({ f, src: fs.readFileSync(path.join(root, f), "utf8") }));

describe("assessment source", () => {
  it("has no raw HTML or Markdown rendering", () => {
    for (const { f, src } of sources) {
      expect(src, f).not.toMatch(/dangerouslySetInnerHTML|react-markdown|innerHTML/);
    }
  });

  it("has no console output (tokens must never be logged)", () => {
    for (const { f, src } of sources) expect(src, f).not.toMatch(/\bconsole\./);
  });

  it("never uses localStorage or cookies", () => {
    for (const { f, src } of sources) expect(src, f).not.toMatch(/\blocalStorage\s*[.[]|document\.cookie/);
  });

  it("the API client is client-only", () => {
    const api = sources.find((s) => s.f.endsWith(path.join("lib", "assessment", "api.ts")))!;
    expect(api.src.startsWith('import "client-only";')).toBe(true);
  });
});
