import { describe, expect, it } from "vitest";
import { buildYearWeeks } from "./calendar";

/** Las fechas de la rejilla en orden: semana a semana y, dentro de cada una, de domingo a sábado. */
function datedCells(year: number) {
  return buildYearWeeks(year).flat().filter((cell) => cell.date !== null);
}

describe("buildYearWeeks", () => {
  it("tiene 53 semanas de 7 días", () => {
    const weeks = buildYearWeeks(2025);
    expect(weeks).toHaveLength(53);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });

  it("empieza el 1 de enero en la fila de su día de la semana", () => {
    // El 1 de enero de 2025 fue miércoles: domingo, lunes y martes quedan vacíos
    const firstWeek = buildYearWeeks(2025)[0];
    expect(firstWeek.slice(0, 3).every((cell) => cell.date === null)).toBe(true);
    expect(firstWeek[3].dateString).toBe("2025-01-01");
  });

  it("recorre todos los días del año, en orden y sin saltos", () => {
    for (const [year, days] of [[2025, 365], [2024, 366]]) {
      const cells = datedCells(year);
      expect(cells).toHaveLength(days);
      expect(cells[0].dateString).toBe(`${year}-01-01`);
      expect(cells[cells.length - 1].dateString).toBe(`${year}-12-31`);
      cells.forEach((cell, i) => {
        expect(cell.date?.getTime()).toBe(new Date(year, 0, 1 + i).getTime());
      });
    }
  });

  it("deja las celdas fuera del año sin fecha ni texto", () => {
    const empty = buildYearWeeks(2025).flat().filter((cell) => cell.date === null);
    expect(empty.length).toBe(53 * 7 - 365);
    expect(empty.every((cell) => cell.dateString === "")).toBe(true);
  });
});
