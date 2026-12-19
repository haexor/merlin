/**
 * Text with formulas between dollar signs, split into text and maths segments. The content writes
 * formulas in the students' simple notation (`$y = (x + 3)^2 - 2$`); the component for maths text
 * shows the text segments as they are and the maths segments as typeset formulas. A dollar sign
 * without a partner, or an empty pair, stays text.
 */
export type Segment = { readonly kind: "text" | "math"; readonly value: string };

export function splitMath(text: string): Segment[] {
  const segments: Segment[] = [];
  let plain = "";
  let index = 0;
  const flush = (): void => {
    if (plain !== "") segments.push({ kind: "text", value: plain });
    plain = "";
  };
  while (index < text.length) {
    if (text[index] === "$") {
      const close = text.indexOf("$", index + 1);
      if (close > index + 1) {
        flush();
        segments.push({ kind: "math", value: text.slice(index + 1, close) });
        index = close + 1;
        continue;
      }
    }
    plain += text[index];
    index += 1;
  }
  flush();
  return segments;
}

/** The formulas of a text, without the dollar signs. */
export const mathOf = (text: string): string[] => splitMath(text).filter((segment) => segment.kind === "math").map((segment) => segment.value);
