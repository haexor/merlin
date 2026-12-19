import { describe, expect, it } from "vitest";
import { speak } from "./speak";

describe("speak: a formula in words for a screen reader", () => {
  it("reads signs, powers and equals in German", () => {
    expect(speak("y = (x + 3)^2 - 2")).toBe("y gleich Klammer auf x plus 3 Klammer zu zum Quadrat minus 2");
  });

  it("reads a point with its two coordinates", () => {
    expect(speak("S(-3 | -2)")).toBe("S Klammer auf minus 3 senkrechter Strich minus 2 Klammer zu");
  });

  it("reads other powers, roots, fractions and the unicode minus", () => {
    expect(speak("x^3")).toBe("x hoch 3");
    expect(speak("√2")).toBe("Wurzel aus 2");
    expect(speak("1/2")).toBe("1 durch 2");
    expect(speak("−4")).toBe("minus 4");
    expect(speak("x²")).toBe("x zum Quadrat");
  });

  it("reads a decimal comma as a comma", () => {
    expect(speak("3,5")).toBe("3 Komma 5");
  });

  it("keeps a letter or a word as it is", () => {
    expect(speak("d")).toBe("d");
  });
});
