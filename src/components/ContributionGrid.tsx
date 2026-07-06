import { cn } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

interface ContributionData {
  [key: string]: number;
}

interface ContributionGridProps {
  year: number;
  contributions: ContributionData;
  onContributionChange: (date: string, level: number) => void;
}

const CONTRIBUTION_LEVELS = [
  "contrib-empty",
  "contrib-level-1",
  "contrib-level-2",
  "contrib-level-3",
  "contrib-level-4",
];

const DAY_LABEL_WIDTH = 36; // px — space reserved for Mon/Wed/Fri labels
const GAP = 3;              // px between cells
const MAX_CELL = 20;        // px — don't grow beyond original size
const MIN_CELL = 8;         // px — minimum usable tap/click target

export function ContributionGrid({
  year,
  contributions,
  onContributionChange,
}: Readonly<ContributionGridProps>) {
  const { t } = useTranslation();
  const DAYS = t('app.grid.days', { returnObjects: true }) as string[];
  const MONTHS = t('app.grid.months', { returnObjects: true }) as string[];
  const [isDragging, setIsDragging] = useState(false);
  const [dragLevel, setDragLevel] = useState<number>(0);
  const [cellSize, setCellSize] = useState(MAX_CELL);
  const containerRef = useRef<HTMLDivElement>(null);

  // Dynamically resize cells to fit the container without horizontal scroll
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      const available = entry.contentRect.width;
      // 53 cells + 52 gaps + day-label column
      const computed = (available - DAY_LABEL_WIDTH - 52 * GAP) / 53;
      setCellSize(Math.max(MIN_CELL, Math.min(MAX_CELL, computed)));
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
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

  const handleMouseDown = (dateString: string) => {
    if (!dateString) return;
    const currentLevel = contributions[dateString] || 0;
    const nextLevel = (currentLevel + 1) % 5;
    setIsDragging(true);
    setDragLevel(nextLevel);
    onContributionChange(dateString, nextLevel);
  };

  const handleMouseEnter = (dateString: string) => {
    if (isDragging && dateString) {
      onContributionChange(dateString, dragLevel);
    }
  };

  const handleMouseUp = () => setIsDragging(false);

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

  return (
    <div ref={containerRef} className="w-full" onMouseUp={handleMouseUp}>
      {/* Month labels */}
      <div className="flex mb-2">
        <div style={{ width: DAY_LABEL_WIDTH, flexShrink: 0 }} />
        <div className="flex-1 relative" style={{ height: 16 }}>
          {monthLabels.map((item, index) => (
            <div
              key={`${item.month}-${index}`}
              className="absolute text-[10px] text-muted-foreground leading-none"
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
          className="flex flex-col text-[10px] text-muted-foreground pr-1.5"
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
        <div className="flex" style={{ gap: GAP }}>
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
                      "rounded-[2px] cursor-pointer transition-colors duration-100 hover:ring-1 hover:ring-ring",
                      bgColorClass
                    )}
                    style={{ width: cellSize, height: cellSize, flexShrink: 0 }}
                    title={cell.date ? t('app.grid.cellTooltip', { date: cell.dateString, count: level }) : ""}
                    onMouseDown={() => handleMouseDown(cell.dateString)}
                    onMouseEnter={() => handleMouseEnter(cell.dateString)}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end mt-3 text-[11px] text-muted-foreground gap-1.5">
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
