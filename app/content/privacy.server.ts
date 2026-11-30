// The privacy policy is written in Markdown (content/privacy-policy.md) and turned into HTML while the site is built.
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

/** The policy as it is written, in Markdown. */
export function readPrivacyPolicy(): string {
  return fs.readFileSync(path.resolve("content/privacy-policy.md"), "utf8");
}

export function loadPrivacyPolicy(): string {
  return marked.parse(readPrivacyPolicy(), { async: false });
}
