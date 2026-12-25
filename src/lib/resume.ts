import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

/** Resume button only appears once you drop a file at public/resume.pdf. */
export function getResumeHref(): string | null {
  return existsSync(path.join(process.cwd(), "public", "resume.pdf"))
    ? "/resume.pdf"
    : null;
}
