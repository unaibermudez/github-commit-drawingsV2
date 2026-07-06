import { ContributionGrid } from "@/components/ContributionGrid";
import { ControlPanel } from "@/components/ControlPanel";
import { ExportSection } from "@/components/ExportSection";
import { Header } from "@/components/Header";
import { PatternGallery } from "@/components/PatternGallery";
import { RandomPatternDialog } from "@/components/RandomPatternDialog";
import { ThemeProvider } from "@/components/ThemeProvider";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { YearSelector } from "@/components/YearSelector";
import { toLocalDateString } from "@/lib/utils";
import { useCallback, useState } from "react";
import { Trans, useTranslation } from 'react-i18next';

interface ContributionData {
  [key: string]: number;
}

const Index = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [contributions, setContributions] = useState<ContributionData>({});
  const [isPatternGalleryOpen, setIsPatternGalleryOpen] = useState(false);
  const [isRandomDialogOpen, setIsRandomDialogOpen] = useState(false);

  const handleContributionChange = useCallback(
    (date: string, level: number) => {
      setContributions((prev) => ({
        ...prev,
        [date]: level,
      }));
    },
    []
  );

  const generateRandomPattern = useCallback(
    (intensity: "few" | "some" | "many" = "some") => {
      const newContributions: ContributionData = {};
      const startDate = new Date(selectedYear, 0, 1);
      const endDate = new Date(selectedYear, 11, 31);

      const intensityConfig = {
        few: { active: 0.2, levels: [0.8, 0.92, 0.97, 0.99, 1] },
        some: { active: 0.4, levels: [0.7, 0.85, 0.95, 0.99, 1] },
        many: { active: 0.65, levels: [0.6, 0.78, 0.88, 0.95, 1] },
      };

      const config = intensityConfig[intensity];

      for (
        let d = new Date(startDate);
        d <= endDate;
        d.setDate(d.getDate() + 1)
      ) {
        const dateString = toLocalDateString(d);
        const random = Math.random();

        if (random < config.active) {
          const levelRandom = Math.random();
          if (levelRandom < config.levels[0]) {
            newContributions[dateString] = 1;
          } else if (levelRandom < config.levels[1]) {
            newContributions[dateString] = 2;
          } else if (levelRandom < config.levels[2]) {
            newContributions[dateString] = 3;
          } else {
            newContributions[dateString] = 4;
          }
        }
      }

      setContributions(newContributions);
    },
    [selectedYear]
  );

  const openRandomDialog = useCallback(() => {
    setIsRandomDialogOpen(true);
  }, []);

  const clearGrid = useCallback(() => {
    setContributions({});
  }, []);

  const selectAll = useCallback(() => {
    const newContributions: ContributionData = {};
    const startDate = new Date(selectedYear, 0, 1);
    const endDate = new Date(selectedYear, 11, 31);

    for (
      let d = new Date(startDate);
      d <= endDate;
      d.setDate(d.getDate() + 1)
    ) {
      const dateString = toLocalDateString(d);
      newContributions[dateString] = 4;
    }

    setContributions(newContributions);
  }, [selectedYear]);

  const applyPattern = useCallback((pattern: ContributionData) => {
    setContributions(pattern);
  }, []);

  return (
    <ThemeProvider defaultTheme="dark">
      <div className="min-h-screen bg-background">
        <Header />

        <main className="container mx-auto px-4 py-8 space-y-6 max-w-5xl">

          {/* Instructions — terminal window style */}
          <div className="rounded-lg border border-border bg-card overflow-hidden animate-fade-up">
            {/* Terminal title bar */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-muted/40">
              <div className="flex gap-1.5">
                <div className="w-[10px] h-[10px] rounded-full bg-[hsl(0_72%_65%)]" />
                <div className="w-[10px] h-[10px] rounded-full bg-[hsl(38_90%_58%)]" />
                <div className="w-[10px] h-[10px] rounded-full bg-contrib-level-3" />
              </div>
              <span className="font-code text-[11px] text-muted-foreground ml-2 tracking-wide">
                README.md
              </span>
            </div>

            {/* Terminal body */}
            <div className="px-6 py-5">
              <h1 className="font-display text-xl font-semibold mb-2 tracking-tight">
                {t('app.title')}
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                {t('app.description')}
              </p>

              <p className="font-code text-[11px] font-medium text-muted-foreground uppercase tracking-[0.12em] mb-3">
                {t('app.instructions.title')}
              </p>
              <ol className="space-y-2.5">
                <li className="flex gap-3 text-sm">
                  <span className="font-code text-[11px] text-contrib-level-3 mt-[3px] shrink-0 tabular-nums">01</span>
                  <span className="text-muted-foreground leading-relaxed">
                    <Trans i18nKey="app.instructions.step1" components={{ strong: <strong className="text-foreground font-medium" /> }} />
                  </span>
                </li>
                <li className="flex gap-3 text-sm">
                  <span className="font-code text-[11px] text-contrib-level-3 mt-[3px] shrink-0 tabular-nums">02</span>
                  <span className="text-muted-foreground leading-relaxed">
                    <Trans i18nKey="app.instructions.step2" components={{ strong: <strong className="text-foreground font-medium" /> }} />
                  </span>
                </li>
                <li className="flex gap-3 text-sm">
                  <span className="font-code text-[11px] text-contrib-level-3 mt-[3px] shrink-0 tabular-nums">03</span>
                  <span className="text-muted-foreground leading-relaxed">
                    <Trans i18nKey="app.instructions.step3" components={{ strong: <strong className="text-foreground font-medium" /> }} />
                  </span>
                </li>
              </ol>

              <p className="mt-5 pt-4 border-t border-border text-[11px] text-muted-foreground/60 leading-relaxed">
                <Trans i18nKey="app.educational" components={{ strong: <strong className="text-muted-foreground/90" /> }} />
              </p>
            </div>
          </div>

          {/* Year Selector + Controls */}
          <div className="flex justify-between items-center animate-fade-up-delay-1">
            <YearSelector
              selectedYear={selectedYear}
              onYearChange={(year) => {
                setSelectedYear(year);
                setContributions({});
              }}
            />
            <ControlPanel
              onGenerateRandom={openRandomDialog}
              onClearGrid={clearGrid}
              onSelectAll={selectAll}
              onOpenPatternGallery={() => setIsPatternGalleryOpen(true)}
            />
          </div>

          {/* Contribution Grid */}
          <Card className="animate-fade-up-delay-2">
            <CardHeader>
              <CardTitle className="font-display">
                {t('app.grid.title', { year: selectedYear })}
              </CardTitle>
              <CardDescription>
                {t('app.grid.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ContributionGrid
                year={selectedYear}
                contributions={contributions}
                onContributionChange={handleContributionChange}
              />
            </CardContent>
          </Card>

          {/* Export Section — only when there are contributions */}
          {Object.keys(contributions).length > 0 && (
            <div className="animate-fade-up">
              <Separator className="my-2" />
              <ExportSection
                contributions={contributions}
                year={selectedYear}
              />
            </div>
          )}
        </main>

        <PatternGallery
          isOpen={isPatternGalleryOpen}
          onOpenChange={setIsPatternGalleryOpen}
          onSelectPattern={applyPattern}
          year={selectedYear}
        />

        <RandomPatternDialog
          isOpen={isRandomDialogOpen}
          onOpenChange={setIsRandomDialogOpen}
          onGenerate={generateRandomPattern}
        />
      </div>
    </ThemeProvider>
  );
};

export default Index;
