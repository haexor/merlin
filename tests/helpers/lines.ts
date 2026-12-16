/** Lines for tests: text read by the parser; text that cannot be read is a mistake in the test. */
import type { Line } from "~/lib/checker/errors";
import { parse } from "~/lib/checker/parse";

export function lineOf(text: string, variables: readonly string[] = ["x"]): Line {
  const parsed = parse(text, { variables });
  if (parsed.kind === "unreadable") throw new Error(`not a line: ${text}`);
  return parsed;
}
