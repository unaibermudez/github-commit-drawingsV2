import React, { useState, useCallback } from "react";
import { cn } from "@/lib/utils";

interface ContributionData {
  [key: string]: number; // date string -> contribution level (0-4)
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

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function ContributionGrid({
  year,
  contributions,
  onContributionChange,
}: ContributionGridProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragLevel, setDragLevel] = useState<number>(0);

  // Generate grid data for the year
  const generateGridData = useCallback(() => {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);
    const startDay = startDate.getDay(); // 0 = Sunday

    const weeks: Array<Array<{ date: Date | null; dateString: string }>> = [];

    // Create 53 weeks to ensure we cover the entire year
    for (let week = 0; week < 53; week++) {
      const weekData: Array<{ date: Date | null; dateString: string }> = [];

      for (let day = 0; day < 7; day++) {
        const dayOffset = week * 7 + day - startDay;
        const currentDate = new Date(year, 0, 1 + dayOffset);

        if (currentDate >= startDate && currentDate <= endDate) {
          const dateString = currentDate.toISOString().split("T")[0];
          weekData.push({ date: currentDate, dateString });
        } else {
          weekData.push({ date: null, dateString: "" });
        }
      }

      weeks.push(weekData);
    }

    return weeks;
  }, [year]);

  const gridData = generateGridData();

  const handleCellClick = (dateString: string) => {
    if (!dateString) return;

    const currentLevel = contributions[dateString] || 0;
    const nextLevel = (currentLevel + 1) % 5;
    onContributionChange(dateString, nextLevel);
  };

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

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Generate month labels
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
      monthLabels.push({
        month: MONTHS[month],
        weekIndex: Math.max(0, weekIndex),
      });
    }
  }

  return (
    <div className="contribution-graph d-flex overflow-x-auto" onMouseUp={handleMouseUp}>
      {/* Month labels */}
      <div className="flex mb-2 justify-center">
        <div className="w-[38px]"></div>{" "}
        {/* Space for day labels - exact width (increased for larger cells) */}
        <div className="flex-1 relative h-5">
          {monthLabels.map((month, index) => (
            <div
              key={month.month}
              className="absolute text-xs text-muted-foreground"
              style={{
                left: `${month.weekIndex * 20}px`, // 16px cell + 4px gap = 20px per week
                transform: "translateX(-50%)",
                minWidth: "24px",
                textAlign: "center",
              }}
            >
              {month.month}
            </div>
          ))}
        </div>
      </div>

      <div className="flex">
        {/* Day labels */}
        <div className="flex flex-col text-xs text-muted-foreground w-[38px] pr-2">
          {DAYS.map((day, index) => (
            <div
              key={day}
              className="h-5 flex items-center justify-end"
              style={{ marginBottom: "4.5px" }}
            >
              {index % 2 === 1 ? day : ""}
            </div>
          ))}
        </div>

        {/* Contribution grid */}
        <div className="flex gap-1">
          {gridData.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {week.map((cell, dayIndex) => {
                const level = cell.dateString
                  ? contributions[cell.dateString] || 0
                  : 0;
                const colorClass = CONTRIBUTION_LEVELS[level];

                const bgColorClass = cell.date
                  ? level === 0
                    ? "bg-contrib-empty"
                    : level === 1
                    ? "bg-contrib-level-1"
                    : level === 2
                    ? "bg-contrib-level-2"
                    : level === 3
                    ? "bg-contrib-level-3"
                    : "bg-contrib-level-4"
                  : "bg-contrib-empty opacity-30";

                return (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    className={cn(
                      "w-5 h-5 rounded-sm cursor-pointer transition-all duration-150 hover:ring-1 hover:ring-ring",
                      bgColorClass
                    )}
                    title={
                      cell.date
                        ? `${cell.dateString}: ${level} contributions`
                        : ""
                    }
                    onClick={() => handleCellClick(cell.dateString)}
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
      <div className="flex items-center justify-start md:justify-end mt-4 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex items-center gap-1 mx-2">
          {CONTRIBUTION_LEVELS.map((level, index) => {
            const bgClass =
              index === 0
                ? "bg-contrib-empty"
                : index === 1
                ? "bg-contrib-level-1"
                : index === 2
                ? "bg-contrib-level-2"
                : index === 3
                ? "bg-contrib-level-3"
                : "bg-contrib-level-4";

            return (
              <div
                key={level}
                className={cn("w-4 h-4 rounded-sm", bgClass)}
                title={`Level ${index}`}
              />
            );
          })}
        </div>
        <span>More</span>
      </div>
    </div>
  );
}
