import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PatternPreview } from '@/components/PatternPreview';
import { toLocalDateString } from '@/lib/utils';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

interface ContributionData {
  [key: string]: number;
}

interface PatternGalleryProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectPattern: (pattern: ContributionData) => void;
  year: number;
}

interface Pattern {
  id: string;
  categoryId: string;
  generator: (year: number) => ContributionData;
}

interface Coord {
  week: number;
  day: number;
  level: number;
}

/** Converts (week, day) grid coordinates for a given year into a ContributionData map. */
function coordsToPattern(coords: Coord[], year: number): ContributionData {
  const pattern: ContributionData = {};
  const startDate = new Date(year, 0, 1);
  coords.forEach(({ week, day, level }) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + week * 7 + day - startDate.getDay());
    if (date.getFullYear() === year) {
      pattern[toLocalDateString(date)] = level;
    }
  });
  return pattern;
}

/**
 * Turns a bitmap into coords. Each row is a day (0 to 6) and each character a
 * week: "." is left empty and a digit from 1 to 4 is that contribution level.
 */
function bitmapCoords(rows: string[], baseWeek: number): Coord[] {
  const coords: Coord[] = [];
  rows.forEach((row, day) => {
    for (let x = 0; x < row.length; x++) {
      const level = Number(row[x]);
      if (level > 0) coords.push({ week: baseWeek + x, day, level });
    }
  });
  return coords;
}

/**
 * A round face in the brightest level, with the eyes and the smile left empty.
 * Features drawn brighter than the face blurred into it at this size; holes
 * read as dark features, like a flat emoji.
 */
const SMILEY_ROWS = [
  "..444..",
  ".44444.",
  "44.4.44",
  "4444444",
  "4.444.4",
  ".4...4.",
  "..444..",
];

/** A 7x7 heart: bright top, a bit dimmer towards the tip so it reads as volume. */
const HEART_ROWS = [
  ".44.44.",
  "4444444",
  "4444444",
  "3333333",
  ".33333.",
  "..222..",
  "...2...",
];

/** Repeats a bitmap `count` times, `gap` empty weeks apart, centered on the 53-week grid. */
function repeatedBitmapCoords(rows: string[], count = 3, gap = 3): Coord[] {
  const width = rows[0].length;
  const start = Math.floor((53 - (count * width + (count - 1) * gap)) / 2);
  return Array.from({ length: count }, (_, i) =>
    bitmapCoords(rows, start + i * (width + gap)),
  ).flat();
}

/** A 5x7 pine: "X" takes the tree's level so neighbouring trees can differ. */
const PINE_ROWS = [
  "..X..",
  ".XXX.",
  ".XXX.",
  "XXXXX",
  "XXXXX",
  "..2..",
  "..2..",
];

/** A row of pines, six weeks apart, alternating between two greens. */
function pineForestCoords(): Coord[] {
  return Array.from({ length: 8 }, (_, i) =>
    bitmapCoords(
      PINE_ROWS.map((row) => row.replace(/X/g, i % 2 === 0 ? "4" : "3")),
      2 + i * 6,
    ),
  ).flat();
}

/** A line that climbs and falls across the 7 days, with a dimmer cell beside it. */
function zigzagCoords(): Coord[] {
  const coords: Coord[] = [];
  for (let week = 0; week < 52; week++) {
    const phase = week % 12;
    const day = phase <= 6 ? phase : 12 - phase;
    coords.push({ week, day, level: 4 });
    coords.push({ week, day: day === 0 ? 1 : day - 1, level: 2 });
  }
  return coords;
}

/** Work days that ramp up through a two-week sprint, peaking before the release. */
function sprintRampCoords(): Coord[] {
  const ramp = [
    [1, 2, 2, 2, 3],
    [2, 3, 3, 4, 4],
  ];
  const coords: Coord[] = [];
  for (let week = 0; week < 52; week++) {
    ramp[week % 2].forEach((level, i) => coords.push({ week, day: i + 1, level }));
  }
  return coords;
}

/** Un comecocos mirando a la derecha, con la boca abierta hasta el centro. */
const CHOMPER_ROWS = [
  "..444..",
  ".44444.",
  "4444...",
  "444....",
  "4444...",
  ".44444.",
  "..444..",
];

/** Un fantasma un nivel más apagado que el comecocos, con los ojos como huecos y el bajo ondulado. */
const GHOST_ROWS = [
  "..333..",
  ".33333.",
  "33.3.33",
  "3333333",
  "3333333",
  "3333333",
  "3.3.3.3",
];

/** El fantasma persigue al comecocos, que va comiéndose una fila de puntos. */
function chaseCoords(): Coord[] {
  const dots = Array.from({ length: 9 }, (_, i) => ({ week: 25 + i * 3, day: 3, level: 2 }));
  return [...bitmapCoords(GHOST_ROWS, 4), ...bitmapCoords(CHOMPER_ROWS, 15), ...dots];
}

/** Un marciano de recreativa de 11x7: antenas, ojos como huecos y patas. */
const INVADER_ROWS = [
  "..4.....4..",
  "..4444444..",
  ".44.444.44.",
  "44444444444",
  "4.4444444.4",
  "4.4.....4.4",
  "...44.44...",
];

/**
 * Una pulsación de electrocardiograma de 13 semanas: línea base, onda P, el pico
 * QRS de arriba abajo y la onda T. Cuatro seguidas llenan el año.
 */
const HEARTBEAT_ROWS = [
  ".....4.......",
  ".....4.......",
  "..2..4..33...",
  "22.2.442..222",
  "....3.4......",
  "......4......",
  "......4......",
];

/** Tiny 7-row-tall pixel font, just wide enough to spell "HELLO WORLD!" across the grid. */
const PIXEL_FONT: Record<string, string[]> = {
  H: ["101", "101", "101", "111", "101", "101", "101"],
  E: ["111", "100", "100", "110", "100", "100", "111"],
  L: ["100", "100", "100", "100", "100", "100", "111"],
  O: ["010", "101", "101", "101", "101", "101", "010"],
  W: ["10001", "10001", "10001", "10001", "10101", "11011", "10001"],
  R: ["110", "101", "101", "110", "101", "101", "101"],
  D: ["110", "101", "101", "101", "101", "101", "110"],
  C: ["011", "100", "100", "100", "100", "100", "011"],
  M: ["10001", "11011", "10101", "10001", "10001", "10001", "10001"],
  I: ["111", "010", "010", "010", "010", "010", "111"],
  T: ["111", "010", "010", "010", "010", "010", "010"],
  "!": ["1", "1", "1", "1", "1", "0", "1"],
  " ": ["0"],
};

function textCoords(text: string, baseWeek: number, level = 4): Coord[] {
  const coords: Coord[] = [];
  let week = baseWeek;
  for (const char of text.toUpperCase()) {
    const glyph = PIXEL_FONT[char];
    if (!glyph) continue;
    const width = glyph[0].length;
    glyph.forEach((row, day) => {
      for (let x = 0; x < width; x++) {
        if (row[x] === "1") coords.push({ week: week + x, day, level });
      }
    });
    week += width + 1;
  }
  return coords;
}

const PATTERNS: Pattern[] = [
  {
    id: "smiley",
    categoryId: "emoji",
    generator: (year) => coordsToPattern(repeatedBitmapCoords(SMILEY_ROWS), year),
  },
  {
    id: "heart",
    categoryId: "emoji",
    generator: (year) => coordsToPattern(repeatedBitmapCoords(HEART_ROWS), year),
  },
  {
    id: "helloWorld",
    categoryId: "text",
    generator: (year) => coordsToPattern(textCoords("HELLO WORLD!", 4), year),
  },
  {
    id: "commit",
    categoryId: "text",
    generator: (year) => coordsToPattern(textCoords("COMMIT", 12), year),
  },
  {
    id: "chase",
    categoryId: "retro",
    generator: (year) => coordsToPattern(chaseCoords(), year),
  },
  {
    id: "invaders",
    categoryId: "retro",
    generator: (year) => coordsToPattern(repeatedBitmapCoords(INVADER_ROWS, 3, 5), year),
  },
  {
    id: "pineForest",
    categoryId: "nature",
    generator: (year) => coordsToPattern(pineForestCoords(), year),
  },
  {
    id: "zigzag",
    categoryId: "geometric",
    generator: (year) => coordsToPattern(zigzagCoords(), year),
  },
  {
    id: "heartbeat",
    categoryId: "geometric",
    generator: (year) => coordsToPattern(repeatedBitmapCoords(HEARTBEAT_ROWS, 4, 0), year),
  },
  {
    id: "sprintRamp",
    categoryId: "professional",
    generator: (year) => coordsToPattern(sprintRampCoords(), year),
  },
  {
    id: "mountainRange",
    categoryId: "nature",
    generator: (year) => {
      const pattern: ContributionData = {};
      const startDate = new Date(year, 0, 1);

      // Generate mountain peaks across the year
      for (let week = 0; week < 52; week++) {
        const peakHeight = Math.sin(week * 0.3) * 3 + 3; // Varying heights
        for (let day = 6; day >= Math.max(0, 6 - Math.floor(peakHeight)); day--) {
          const date = new Date(startDate);
          date.setDate(date.getDate() + week * 7 + day - startDate.getDay());
          if (date.getFullYear() === year) {
            const level = Math.max(1, Math.min(4, Math.floor((6 - day + 1) * 0.8)));
            pattern[toLocalDateString(date)] = level;
          }
        }
      }

      return pattern;
    }
  },
  {
    id: "diagonalStripes",
    categoryId: "geometric",
    generator: (year) => {
      const pattern: ContributionData = {};
      const startDate = new Date(year, 0, 1);

      for (let week = 0; week < 52; week++) {
        for (let day = 0; day < 7; day++) {
          if ((week + day) % 4 === 0) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + week * 7 + day - startDate.getDay());
            if (date.getFullYear() === year) {
              pattern[toLocalDateString(date)] = ((week + day) % 8 === 0) ? 4 : 2;
            }
          }
        }
      }

      return pattern;
    }
  },
  {
    id: "weeklyRhythm",
    categoryId: "professional",
    generator: (year) => {
      const pattern: ContributionData = {};
      const startDate = new Date(year, 0, 1);

      for (let week = 0; week < 52; week++) {
        // Monday to Friday pattern
        for (let day = 1; day <= 5; day++) {
          const date = new Date(startDate);
          date.setDate(date.getDate() + week * 7 + day - startDate.getDay());
          if (date.getFullYear() === year) {
            const intensity = day === 3 ? 4 : (day === 1 || day === 5) ? 2 : 3; // Peak mid-week
            pattern[toLocalDateString(date)] = intensity;
          }
        }
      }

      return pattern;
    }
  }
];

export function PatternGallery({ isOpen, onOpenChange, onSelectPattern, year }: PatternGalleryProps) {
  const { t } = useTranslation();
  const categoryIds = [...new Set(PATTERNS.map(p => p.categoryId))];
  // Se genera una vez por año: la miniatura y "Aplicar patrón" usan los mismos datos
  const generated = useMemo(
    () => PATTERNS.map(pattern => ({ ...pattern, data: pattern.generator(year) })),
    [year],
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('app.gallery.title')}</DialogTitle>
          <DialogDescription>
            {t('app.gallery.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {categoryIds.map(categoryId => (
            <div key={categoryId}>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                {t(`app.gallery.categories.${categoryId}`)}
                <Badge variant="secondary">{PATTERNS.filter(p => p.categoryId === categoryId).length}</Badge>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {generated.filter(p => p.categoryId === categoryId).map(pattern => (
                  <Card key={pattern.id} className="flex flex-col hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{t(`app.gallery.patterns.${pattern.id}.name`)}</CardTitle>
                      <CardDescription>{t(`app.gallery.patterns.${pattern.id}.description`)}</CardDescription>
                    </CardHeader>
                    {/* Al fondo de la tarjeta: las miniaturas de una fila quedan a la misma altura aunque una descripción ocupe dos líneas */}
                    <CardContent className="mt-auto">
                      <div className="mb-3">
                        <PatternPreview year={year} contributions={pattern.data} />
                      </div>
                      <Button
                        onClick={() => {
                          onSelectPattern(pattern.data);
                          onOpenChange(false);
                        }}
                        className="w-full"
                        variant="outline"
                      >
                        {t('app.gallery.apply')}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}