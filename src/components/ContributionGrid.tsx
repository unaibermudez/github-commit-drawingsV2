import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Pencil } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

interface ContributionData {
  [key: string]: number;
}

interface ContributionGridProps {
  year: number;
  contributions: ContributionData;
  onContributionChange: (date: string, level: number) => void;
  /** Se llama una vez al empezar cada trazo o toque, antes de pintar: es el punto al que vuelve Deshacer. */
  onStrokeStart?: () => void;
}

const CONTRIBUTION_LEVELS = [
  "contrib-empty",
  "contrib-level-1",
  "contrib-level-2",
  "contrib-level-3",
  "contrib-level-4",
];

const MAX_CELL = 20;        // px — don't grow beyond original size
const MIN_CELL = 8;         // px — minimum usable tap/click target
const COMPACT_WIDTH = 640;  // px — below this the grid scrolls instead of shrinking
const COMPACT_CELL = 14;    // px — comfortable cell on a phone

/**
 * Cell size, gap and day-label column for a given container width. Wide
 * containers fit the 53 weeks by shrinking the cells. Narrow ones (phones) keep
 * comfortable cells and let the grid scroll horizontally: fitting a year into
 * 300 px left cells of about 4 px, too small to see or hit.
 */
function gridMetrics(available: number) {
  if (available < COMPACT_WIDTH) {
    return { compact: true, gap: 2, label: 28, cell: COMPACT_CELL };
  }
  // 53 cells + 52 gaps + day-label column
  const computed = (available - 36 - 52 * 3) / 53;
  return { compact: false, gap: 3, label: 36, cell: Math.max(MIN_CELL, Math.min(MAX_CELL, computed)) };
}

export function ContributionGrid({
  year,
  contributions,
  onContributionChange,
  onStrokeStart,
}: Readonly<ContributionGridProps>) {
  const { t } = useTranslation();
  const DAYS = t('app.grid.days', { returnObjects: true }) as string[];
  const MONTHS = t('app.grid.months', { returnObjects: true }) as string[];
  const [metrics, setMetrics] = useState(() => gridMetrics(COMPACT_WIDTH * 2));
  const { compact, cell: cellSize, gap: GAP, label: DAY_LABEL_WIDTH } = metrics;
  // On a phone one finger scrolls the grid by default; draw mode turns the drag into painting
  const [drawMode, setDrawMode] = useState(false);
  const pointerType = useRef("mouse");
  const isDragging = useRef(false);
  const dragLevel = useRef(0);
  const lastPainted = useRef("");
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Dynamically resize cells to fit the container without horizontal scroll
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setMetrics(gridMetrics(entry.contentRect.width));
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Release the drag wherever the pointer ends up, even outside the grid
  useEffect(() => {
    const stop = () => {
      isDragging.current = false;
      lastPainted.current = "";
      lastPoint.current = null;
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const generateGridData = useCallback(() => {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);
    const startDay = startDate.getDay();

    const weeks: Array<Array<{ date: Date | null; dateString: string }>> = [];

    for (let week = 0; week < 53; week++) {
      const weekData: Array<{ date: Date | null; dateString: string }> = [];

      for (let day = 0; day < 7; day++) {
        const dayOffset = week * 7 + day - startDay;
        const currentDate = new Date(year, 0, 1 + dayOffset);

        if (currentDate >= startDate && currentDate <= endDate) {
          const y = currentDate.getFullYear();
          const m = String(currentDate.getMonth() + 1).padStart(2, "0");
          const d = String(currentDate.getDate()).padStart(2, "0");
          weekData.push({ date: currentDate, dateString: `${y}-${m}-${d}` });
        } else {
          weekData.push({ date: null, dateString: "" });
        }
      }

      weeks.push(weekData);
    }

    return weeks;
  }, [year]);

  const gridData = generateGridData();

  // Pointer events cover mouse and touch with the same code. Each cell carries
  // its date in `data-date`, and while dragging the cell under the pointer is
  // looked up from the coordinates: touch events keep targeting the cell where
  // the finger went down, so `onPointerEnter` would never fire on a phone.
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerType.current = event.pointerType;
    // A touch that may become a scroll must not paint: a tap is handled in onClick
    if (event.pointerType === "touch" && compact && !drawMode) return;
    const dateString = (event.target as HTMLElement).dataset.date;
    if (!dateString) return;
    const nextLevel = ((contributions[dateString] || 0) + 1) % 5;
    isDragging.current = true;
    dragLevel.current = nextLevel;
    lastPainted.current = dateString;
    lastPoint.current = { x: event.clientX, y: event.clientY };
    onStrokeStart?.();
    onContributionChange(dateString, nextLevel);
  };

  // Browsers drop the click when a touch turns into a scroll, so only real taps get here
  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (pointerType.current !== "touch" || !compact || drawMode) return;
    const dateString = (event.target as HTMLElement).dataset.date;
    if (!dateString) return;
    onStrokeStart?.();
    onContributionChange(dateString, ((contributions[dateString] || 0) + 1) % 5);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    const from = lastPoint.current ?? { x: event.clientX, y: event.clientY };
    const to = { x: event.clientX, y: event.clientY };
    lastPoint.current = to;

    // A fast swipe jumps several cells between two events: sample the line
    // between them so no cell is skipped.
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (cellSize / 2)));
    for (let i = 1; i <= steps; i++) {
      const x = from.x + ((to.x - from.x) * i) / steps;
      const y = from.y + ((to.y - from.y) * i) / steps;
      const dateString = (document.elementFromPoint(x, y) as HTMLElement | null)?.dataset?.date;
      if (!dateString || dateString === lastPainted.current) continue;
      lastPainted.current = dateString;
      onContributionChange(dateString, dragLevel.current);
    }
  };

  // Month label positions based on dynamic cell size
  const monthLabels = [];
  for (let month = 0; month < 12; month++) {
    const monthStart = new Date(year, month, 1);
    const monthStartDay = monthStart.getDay();
    const weekIndex =
      Math.floor(
        (monthStart.getTime() - new Date(year, 0, 1).getTime()) /
          (7 * 24 * 60 * 60 * 1000)
      ) + Math.ceil(monthStartDay / 7);

    if (weekIndex < 53) {
      monthLabels.push({ month: MONTHS[month], weekIndex: Math.max(0, weekIndex) });
    }
  }

  const stride = cellSize + GAP; // px per week column / per day row

  const gridWidth = DAY_LABEL_WIDTH + 53 * cellSize + 52 * GAP;

  return (
    <div ref={containerRef} className="w-full">
      <div className={compact ? "overflow-x-auto pb-2" : undefined}>
      <div style={compact ? { width: gridWidth } : undefined}>
      {/* Month labels */}
      <div className="flex mb-2">
        <div style={{ width: DAY_LABEL_WIDTH, flexShrink: 0 }} />
        <div className="flex-1 relative" style={{ height: 16 }}>
          {monthLabels.map((item, index) => (
            <div
              key={`${item.month}-${index}`}
              className="absolute text-[9px] sm:text-[10px] text-muted-foreground leading-none"
              style={{ left: item.weekIndex * stride }}
            >
              {item.month}
            </div>
          ))}
        </div>
      </div>

      <div className="flex">
        {/* Day labels — only show Mon/Wed/Fri (odd indices) */}
        <div
          className="sticky left-0 z-10 flex flex-col bg-card text-[9px] sm:text-[10px] text-muted-foreground pr-1.5"
          style={{ width: DAY_LABEL_WIDTH, flexShrink: 0 }}
        >
          {DAYS.map((day, index) => (
            <div
              key={day}
              className="flex items-center justify-end"
              style={{ height: cellSize, marginBottom: index < 6 ? GAP : 0 }}
            >
              {index % 2 === 1 ? day : ""}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div
          className="flex"
          // A drag that paints cells must not also scroll under the finger
          style={{ gap: GAP, touchAction: compact && !drawMode ? "auto" : "none" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onClick={handleClick}
        >
          {gridData.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col" style={{ gap: GAP }}>
              {week.map((cell, dayIndex) => {
                const level = cell.dateString
                  ? contributions[cell.dateString] || 0
                  : 0;

                const bgColorClass = cell.date
                  ? level === 0 ? "bg-contrib-empty"
                  : level === 1 ? "bg-contrib-level-1"
                  : level === 2 ? "bg-contrib-level-2"
                  : level === 3 ? "bg-contrib-level-3"
                  : "bg-contrib-level-4"
                  : "bg-contrib-empty opacity-30";

                return (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    className={cn(
                      "cursor-pointer transition-colors duration-100 hover:ring-1 hover:ring-ring",
                      bgColorClass
                    )}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      flexShrink: 0,
                      borderRadius: cellSize < 8 ? 1 : 2,
                    }}
                    data-date={cell.dateString || undefined}
                    title={cell.date ? t('app.grid.cellTooltip', { date: cell.dateString, count: level }) : ""}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-end mt-3 text-[11px] text-muted-foreground gap-x-1.5 gap-y-2">
        {compact && (
          <div className="mr-auto flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={drawMode ? "default" : "outline"}
              aria-pressed={drawMode}
              onClick={() => setDrawMode((on) => !on)}
            >
              <Pencil className="h-3.5 w-3.5" />
              {t('app.grid.drawMode')}
            </Button>
            <span>{drawMode ? t('app.grid.drawHintOn') : t('app.grid.drawHintOff')}</span>
          </div>
        )}
        <span>{t('app.grid.legendLess')}</span>
        <div className="flex items-center gap-1">
          {CONTRIBUTION_LEVELS.map((level, index) => {
            const bgClass =
              index === 0 ? "bg-contrib-empty"
              : index === 1 ? "bg-contrib-level-1"
              : index === 2 ? "bg-contrib-level-2"
              : index === 3 ? "bg-contrib-level-3"
              : "bg-contrib-level-4";
            return (
              <div
                key={level}
                className={cn("rounded-[2px]", bgClass)}
                style={{ width: 12, height: 12 }}
                title={t('app.grid.legendLevel', { level: index })}
              />
            );
          })}
        </div>
        <span>{t('app.grid.legendMore')}</span>
      </div>
    </div>
  );
}
