import { buildYearWeeks } from "@/lib/calendar";
import { useMemo } from "react";

interface ContributionData {
  [key: string]: number;
}

interface PatternPreviewProps {
  year: number;
  contributions: ContributionData;
}

// Clases enteras para que Tailwind las encuentre al compilar
const LEVEL_FILLS = [
  "fill-contrib-empty",
  "fill-contrib-level-1",
  "fill-contrib-level-2",
  "fill-contrib-level-3",
  "fill-contrib-level-4",
];

const CELL = 10;
const GAP = 2;
const STRIDE = CELL + GAP;
const WIDTH = 53 * CELL + 52 * GAP;
const HEIGHT = 7 * CELL + 6 * GAP;

/**
 * Miniatura del grid con un patrón pintado. Es un SVG que se escala al ancho de
 * su contenedor, así que no mide nada y cabe igual en escritorio que en móvil.
 */
export function PatternPreview({ year, contributions }: Readonly<PatternPreviewProps>) {
  const weeks = useMemo(() => buildYearWeeks(year), [year]);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="block h-auto w-full"
      aria-hidden="true"
    >
      {weeks.map((week, weekIndex) =>
        week.map((cell, dayIndex) => (
          <rect
            key={`${weekIndex}-${dayIndex}`}
            x={weekIndex * STRIDE}
            y={dayIndex * STRIDE}
            width={CELL}
            height={CELL}
            rx={2}
            className={
              cell.date
                ? LEVEL_FILLS[contributions[cell.dateString] || 0]
                : "fill-contrib-empty opacity-30"
            }
          />
        )),
      )}
    </svg>
  );
}
