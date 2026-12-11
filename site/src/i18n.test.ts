import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { missingKorean } from "./i18n";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map((match) => match[1] ?? "");

describe("page copy", () => {
  it("has a Korean version of every translated element", () => {
    expect(keys.length).toBeGreaterThan(40);
    expect(missingKorean(keys)).toEqual([]);
  });

  it("avoids the punctuation this project keeps out of its prose", () => {
    const visible = html.replace(/<[^>]+>/g, " ");
    expect(visible).not.toMatch(new RegExp("[\\u2014\\u2013\\u00b7]"));
  });
});
