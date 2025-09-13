import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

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
  name: string;
  description: string;
  category: string;
  generator: (year: number) => ContributionData;
}

const PATTERNS: Pattern[] = [
  {
    name: "Smiley Face",
    description: "A cheerful smiley face pattern",
    category: "Emoji",
    generator: (year) => {
      const pattern: ContributionData = {};
      const startDate = new Date(year, 0, 1);
      
      // Define smiley face coordinates (week, day) with levels
      const smileyCoords = [
        // Eyes
        { week: 15, day: 1, level: 4 }, { week: 16, day: 1, level: 4 },
        { week: 25, day: 1, level: 4 }, { week: 26, day: 1, level: 4 },
        // Mouth curve
        { week: 12, day: 4, level: 3 }, { week: 13, day: 5, level: 3 },
        { week: 14, day: 5, level: 3 }, { week: 15, day: 5, level: 3 },
        { week: 16, day: 5, level: 3 }, { week: 17, day: 5, level: 3 },
        { week: 18, day: 5, level: 3 }, { week: 19, day: 5, level: 3 },
        { week: 20, day: 5, level: 3 }, { week: 21, day: 5, level: 3 },
        { week: 22, day: 5, level: 3 }, { week: 23, day: 5, level: 3 },
        { week: 24, day: 5, level: 3 }, { week: 25, day: 5, level: 3 },
        { week: 26, day: 5, level: 3 }, { week: 27, day: 5, level: 3 },
        { week: 28, day: 5, level: 3 }, { week: 29, day: 4, level: 3 },
      ];
      
      smileyCoords.forEach(({ week, day, level }) => {
        const date = new Date(startDate);
        date.setDate(date.getDate() + week * 7 + day - startDate.getDay());
        if (date.getFullYear() === year) {
          pattern[date.toISOString().split('T')[0]] = level;
        }
      });
      
      return pattern;
    }
  },
  {
    name: "Heart",
    description: "Show some love with a heart pattern",
    category: "Emoji",
    generator: (year) => {
      const pattern: ContributionData = {};
      const startDate = new Date(year, 0, 1);
      
      const heartCoords = [
        // Top curves
        { week: 15, day: 1, level: 4 }, { week: 16, day: 0, level: 4 }, { week: 17, day: 1, level: 4 },
        { week: 19, day: 1, level: 4 }, { week: 20, day: 0, level: 4 }, { week: 21, day: 1, level: 4 },
        // Middle
        { week: 14, day: 2, level: 3 }, { week: 15, day: 2, level: 4 }, { week: 16, day: 2, level: 4 },
        { week: 17, day: 2, level: 4 }, { week: 18, day: 2, level: 4 }, { week: 19, day: 2, level: 4 },
        { week: 20, day: 2, level: 4 }, { week: 21, day: 2, level: 4 }, { week: 22, day: 2, level: 3 },
        // Bottom point
        { week: 15, day: 3, level: 3 }, { week: 16, day: 3, level: 4 }, { week: 17, day: 3, level: 4 },
        { week: 18, day: 3, level: 4 }, { week: 19, day: 3, level: 4 }, { week: 20, day: 3, level: 4 },
        { week: 21, day: 3, level: 3 },
        { week: 16, day: 4, level: 3 }, { week: 17, day: 4, level: 4 }, { week: 18, day: 4, level: 4 },
        { week: 19, day: 4, level: 4 }, { week: 20, day: 4, level: 3 },
        { week: 17, day: 5, level: 2 }, { week: 18, day: 5, level: 4 }, { week: 19, day: 5, level: 2 },
        { week: 18, day: 6, level: 3 },
      ];
      
      heartCoords.forEach(({ week, day, level }) => {
        const date = new Date(startDate);
        date.setDate(date.getDate() + week * 7 + day - startDate.getDay());
        if (date.getFullYear() === year) {
          pattern[date.toISOString().split('T')[0]] = level;
        }
      });
      
      return pattern;
    }
  },
  {
    name: "Hello World",
    description: "Classic programmer greeting",
    category: "Text",
    generator: (year) => {
      const pattern: ContributionData = {};
      const startDate = new Date(year, 0, 1);
      
      // Simplified "HELLO" pattern
      const helloCoords = [
        // H
        { week: 5, day: 0, level: 4 }, { week: 5, day: 1, level: 4 }, { week: 5, day: 2, level: 4 },
        { week: 5, day: 3, level: 4 }, { week: 5, day: 4, level: 4 }, { week: 5, day: 5, level: 4 },
        { week: 5, day: 6, level: 4 }, { week: 6, day: 3, level: 4 }, { week: 7, day: 0, level: 4 },
        { week: 7, day: 1, level: 4 }, { week: 7, day: 2, level: 4 }, { week: 7, day: 3, level: 4 },
        { week: 7, day: 4, level: 4 }, { week: 7, day: 5, level: 4 }, { week: 7, day: 6, level: 4 },
        
        // I
        { week: 9, day: 0, level: 4 }, { week: 9, day: 1, level: 4 }, { week: 9, day: 2, level: 4 },
        { week: 9, day: 3, level: 4 }, { week: 9, day: 4, level: 4 }, { week: 9, day: 5, level: 4 },
        { week: 9, day: 6, level: 4 },
        
        // Exclamation
        { week: 11, day: 1, level: 4 }, { week: 11, day: 2, level: 4 }, { week: 11, day: 3, level: 4 },
        { week: 11, day: 4, level: 4 }, { week: 11, day: 6, level: 4 },
      ];
      
      helloCoords.forEach(({ week, day, level }) => {
        const date = new Date(startDate);
        date.setDate(date.getDate() + week * 7 + day - startDate.getDay());
        if (date.getFullYear() === year) {
          pattern[date.toISOString().split('T')[0]] = level;
        }
      });
      
      return pattern;
    }
  },
  {
    name: "Mountain Range",
    description: "Beautiful mountain silhouette",
    category: "Nature",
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
            pattern[date.toISOString().split('T')[0]] = level;
          }
        }
      }
      
      return pattern;
    }
  },
  {
    name: "Diagonal Stripes",
    description: "Clean diagonal pattern across the year",
    category: "Geometric",
    generator: (year) => {
      const pattern: ContributionData = {};
      const startDate = new Date(year, 0, 1);
      
      for (let week = 0; week < 52; week++) {
        for (let day = 0; day < 7; day++) {
          if ((week + day) % 4 === 0) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + week * 7 + day - startDate.getDay());
            if (date.getFullYear() === year) {
              pattern[date.toISOString().split('T')[0]] = ((week + day) % 8 === 0) ? 4 : 2;
            }
          }
        }
      }
      
      return pattern;
    }
  },
  {
    name: "Weekly Rhythm",
    description: "Show consistent weekly work pattern",
    category: "Professional",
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
            pattern[date.toISOString().split('T')[0]] = intensity;
          }
        }
      }
      
      return pattern;
    }
  }
];

export function PatternGallery({ isOpen, onOpenChange, onSelectPattern, year }: PatternGalleryProps) {
  const categories = [...new Set(PATTERNS.map(p => p.category))];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Pattern Gallery</DialogTitle>
          <DialogDescription>
            Choose from pre-made patterns to get started quickly
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {categories.map(category => (
            <div key={category}>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                {category}
                <Badge variant="secondary">{PATTERNS.filter(p => p.category === category).length}</Badge>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PATTERNS.filter(p => p.category === category).map(pattern => (
                  <Card key={pattern.name} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{pattern.name}</CardTitle>
                      <CardDescription>{pattern.description}</CardDescription>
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
                        Apply Pattern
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