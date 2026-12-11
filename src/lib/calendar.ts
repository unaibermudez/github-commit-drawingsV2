import { toLocalDateString } from "@/lib/utils";

/** Una celda de la rejilla: `date` es null en los huecos de antes del 1 de enero y de después del 31 de diciembre. */
export interface YearCell {
  date: Date | null;
  dateString: string;
}

/**
 * La rejilla de contribuciones de un año: 53 semanas de 7 días, de domingo a
 * sábado, como la de GitHub. La primera semana empieza el domingo anterior al
 * 1 de enero, así que el año arranca en la fila de su día de la semana.
 */
export function buildYearWeeks(year: number): YearCell[][] {
  const startDay = new Date(year, 0, 1).getDay();
  return Array.from({ length: 53 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const date = new Date(year, 0, 1 + week * 7 + day - startDay);
      return date.getFullYear() === year
        ? { date, dateString: toLocalDateString(date) }
        : { date: null, dateString: "" };
    }),
  );
}
