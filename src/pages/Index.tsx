import React, { useState, useCallback } from 'react';
import { Header } from '@/components/Header';
import { ContributionGrid } from '@/components/ContributionGrid';
import { YearSelector } from '@/components/YearSelector';
import { ControlPanel } from '@/components/ControlPanel';
import { ExportSection } from '@/components/ExportSection';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface ContributionData {
  [key: string]: number; // date string -> contribution level (0-4)
}

const Index = () => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [contributions, setContributions] = useState<ContributionData>({});

  const handleContributionChange = useCallback((date: string, level: number) => {
    setContributions(prev => ({
      ...prev,
      [date]: level
    }));
  }, []);

  const generateRandomPattern = useCallback(() => {
    const newContributions: ContributionData = {};
    const startDate = new Date(selectedYear, 0, 1);
    const endDate = new Date(selectedYear, 11, 31);
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateString = d.toISOString().split('T')[0];
      // Random pattern with decreasing probability for higher levels
      const random = Math.random();
      if (random < 0.7) {
        newContributions[dateString] = 0;
      } else if (random < 0.85) {
        newContributions[dateString] = 1;
      } else if (random < 0.95) {
        newContributions[dateString] = 2;
      } else if (random < 0.99) {
        newContributions[dateString] = 3;
      } else {
        newContributions[dateString] = 4;
      }
    }
    
    setContributions(newContributions);
  }, [selectedYear]);

  const clearGrid = useCallback(() => {
    setContributions({});
  }, []);

  const selectAll = useCallback(() => {
    const newContributions: ContributionData = {};
    const startDate = new Date(selectedYear, 0, 1);
    const endDate = new Date(selectedYear, 11, 31);
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateString = d.toISOString().split('T')[0];
      newContributions[dateString] = 4; // Maximum level
    }
    
    setContributions(newContributions);
  }, [selectedYear]);

  return (
    <ThemeProvider defaultTheme="light">
      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 space-y-8">
          {/* Instructions */}
          <Card>
            <CardHeader>
              <CardTitle>GitHub Contribution Graph Designer</CardTitle>
              <CardDescription>
                Design your own contribution patterns and generate scripts to create them on GitHub.
                <br />
                <strong>📚 Educational Purpose:</strong> This tool is for learning about Git commits and GitHub's contribution graph. 
                Please use responsibly and don't fake your actual contributions.
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Year Selector */}
          <div className="flex justify-between items-center">
            <YearSelector selectedYear={selectedYear} onYearChange={setSelectedYear} />
            <ControlPanel
              onGenerateRandom={generateRandomPattern}
              onClearGrid={clearGrid}
              onSelectAll={selectAll}
            />
          </div>

          {/* Contribution Grid */}
          <Card>
            <CardHeader>
              <CardTitle>Contribution Graph for {selectedYear}</CardTitle>
              <CardDescription>
                Click cells to cycle through contribution levels. Drag with mouse pressed to fill multiple cells.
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

          <Separator />

          {/* Export Section */}
          <ExportSection contributions={contributions} year={selectedYear} />
        </main>
      </div>
    </ThemeProvider>
  );
};

export default Index;
