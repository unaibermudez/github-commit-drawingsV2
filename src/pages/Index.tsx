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
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { YearSelector } from "@/components/YearSelector";
import { useCallback, useState } from "react";
import { Trans, useTranslation } from 'react-i18next';

interface ContributionData {
  [key: string]: number; // date string -> contribution level (0-4)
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

      // Set probability thresholds based on intensity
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
        const dateString = d.toISOString().split("T")[0];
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
      const dateString = d.toISOString().split("T")[0];
      newContributions[dateString] = 4; // Maximum level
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

        <main className="container mx-auto px-4 py-8 space-y-8">
          {/* Instructions */}
          <Card>
            <CardHeader>
              <CardTitle>{t('app.title')}</CardTitle>
              <CardDescription>
                {t('app.description')}
                <br />
                <br />
                <strong>{t('app.instructions.title')}</strong>
                <ul className="list-disc list-inside mt-2 space-y-1 text-left">
                  <li>
                    <Trans i18nKey="app.instructions.step1" components={{ strong: <strong /> }} />
                  </li>
                  <li>
                    <Trans i18nKey="app.instructions.step2" components={{ strong: <strong /> }} />
                  </li>
                  <li>
                    {t('app.instructions.step3')}
                  </li>
                </ul>
                <br />
                <Trans i18nKey="app.educational" components={{ strong: <strong /> }} />
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Year Selector */}
          <div className="flex justify-between items-center">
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
          <Card>
            <CardHeader>
              <CardTitle>{t('app.grid.title', { year: selectedYear })}</CardTitle>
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

          {/* Only show export section if there are contributions */}
          {Object.keys(contributions).length > 0 && (
            <>
              <Separator />
              {/* Export Section */}
              <ExportSection
                contributions={contributions}
                year={selectedYear}
              />
            </>
          )}
        </main>

        {/* Dialogs */}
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
