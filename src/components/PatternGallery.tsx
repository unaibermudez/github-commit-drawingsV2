import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toLocalDateString } from '@/lib/utils';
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

/** A filled, round smiley face: disc + eyes + smile, built from many small cells so the circle reads as round rather than blocky. */
function smileyCoords(baseWeek: number): Coord[] {
  const coords: Coord[] = [];
  const cx = 3, cy = 3, faceRadius = 3.4;

  for (let x = 0; x <= 6; x++) {
    for (let y = 0; y <= 6; y++) {
      if (Math.hypot(x - cx, y - cy) <= faceRadius) {
        coords.push({ week: baseWeek + x, day: y, level: 2 });
      }
    }
  }

  // Eyes (override the face fill at these two cells)
  coords.push({ week: baseWeek + 2, day: 2, level: 4 });
  coords.push({ week: baseWeek + 4, day: 2, level: 4 });

  // Smile — a shallow upward curve below center
  [[1, 4], [5, 4], [2, 5], [3, 5], [4, 5]].forEach(([x, y]) => {
    coords.push({ week: baseWeek + x, day: y, level: 4 });
  });

  return coords;
}

/** A filled, rounded heart (9 cells wide x 7 tall) instead of the old sparse 3-point outline. */
function heartCoords(baseWeek: number): Coord[] {
  const rows = [
    "011000110",
    "111101111",
    "111111111",
    "111111111",
    "011111110",
    "001111100",
    "000111000",
  ];
  const coords: Coord[] = [];
  rows.forEach((row, day) => {
    const level = day === 0 || day === rows.length - 1 ? 3 : 4;
    for (let x = 0; x < row.length; x++) {
      if (row[x] === "1") coords.push({ week: baseWeek + x, day, level });
    }
  });
  return coords;
}

/** Tiny 7-row-tall pixel font, just wide enough to spell "HELLO WORLD!" across the grid. */
const PIXEL_FONT: Record<string, string[]> = {
  H: ["101", "101", "101", "111", "101", "101", "101"],
  E: ["111", "100", "100", "110", "100", "100", "111"],
  L: ["100", "100", "100", "100", "100", "100", "111"],
  O: ["010", "101", "101", "101", "101", "101", "010"],
  W: ["10001", "10001", "10001", "10001", "10101", "11011", "10001"],
  R: ["110", "101", "101", "110", "101", "101", "101"],
  D: ["110", "101", "101", "101", "101", "101", "110"],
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
    generator: (year) => coordsToPattern(smileyCoords(20), year),
  },
  {
    id: "heart",
    categoryId: "emoji",
    generator: (year) => coordsToPattern(heartCoords(20), year),
  },
  {
    id: "helloWorld",
    categoryId: "text",
    generator: (year) => coordsToPattern(textCoords("HELLO WORLD!", 4), year),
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
                {PATTERNS.filter(p => p.categoryId === categoryId).map(pattern => (
                  <Card key={pattern.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{t(`app.gallery.patterns.${pattern.id}.name`)}</CardTitle>
                      <CardDescription>{t(`app.gallery.patterns.${pattern.id}.description`)}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button
                        onClick={() => {
                          onSelectPattern(pattern.generator(year));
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