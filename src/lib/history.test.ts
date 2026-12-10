import { describe, expect, it } from "vitest";
import { pushSnapshot, sameSnapshot, type Snapshot } from "./history";

const empty2025: Snapshot = { year: 2025, contributions: {} };

describe("sameSnapshot", () => {
  it("trata un nivel 0 como un día vacío", () => {
    expect(
      sameSnapshot(empty2025, { year: 2025, contributions: { "2025-01-01": 0 } }),
    ).toBe(true);
  });

  it("distingue el año aunque el dibujo esté vacío", () => {
    expect(sameSnapshot(empty2025, { year: 2024, contributions: {} })).toBe(false);
  });

  it("distingue un nivel distinto en el mismo día", () => {
    expect(
      sameSnapshot(
        { year: 2025, contributions: { "2025-01-01": 1 } },
        { year: 2025, contributions: { "2025-01-01": 2 } },
      ),
    ).toBe(false);
  });
});

describe("pushSnapshot", () => {
  it("no repite el último estado", () => {
    const history = pushSnapshot([], empty2025);

    expect(pushSnapshot(history, { year: 2025, contributions: {} })).toBe(history);
  });

  it("se queda con los estados más recientes al llegar al límite", () => {
    let history: Snapshot[] = [];
    for (let level = 1; level <= 4; level++) {
      history = pushSnapshot(
        history,
        { year: 2025, contributions: { "2025-01-01": level } },
        3,
      );
    }

    expect(history.map((s) => s.contributions["2025-01-01"])).toEqual([2, 3, 4]);
  });
});
