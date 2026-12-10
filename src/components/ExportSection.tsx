import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  type ContributionData,
  generateBashScript as buildBashScript,
  generatePowerShellScript as buildPowerShellScript,
} from "@/lib/script";
import { AlertTriangle, Code, Copy, Download } from "lucide-react";
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";

interface ExportSectionProps {
  contributions: ContributionData;
  year: number;
}

export function ExportSection({ contributions, year }: ExportSectionProps) {
  const [commitMessage, setCommitMessage] = useState("fun commit");
  const { toast } = useToast();
  const { t } = useTranslation();

  const generateBashScript = () =>
    buildBashScript(contributions, year, commitMessage);

  const generatePowerShellScript = () =>
    buildPowerShellScript(contributions, year, commitMessage);

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: t('app.export.copied'),
        description: `${type} script copied successfully!`,
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please copy the script manually.",
        variant: "destructive",
      });
    }
  };

  const downloadScript = (script: string, filename: string) => {
    const blob = new Blob([script], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Download started",
      description: `${filename} has been downloaded.`,
    });
  };

  const contributionCount = Object.values(contributions).reduce(
    (sum, level) => sum + level,
    0
  );
  const activeDays = Object.values(contributions).filter(
    (level) => level > 0
  ).length;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="font-display flex items-center space-x-2">
          <Code className="h-5 w-5" />
          <span>{t('app.export.title')}</span>
        </CardTitle>
        <div className="mt-3 space-y-2">
          {(['step1', 'step2', 'step3', 'step4'] as const).map((step, index) => (
            <div key={step} className="flex gap-3 text-sm">
              <span className="font-mono text-[11px] text-contrib-level-3 mt-[3px] shrink-0 tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-muted-foreground leading-relaxed">
                <Trans
                  i18nKey={`app.export.steps.${step}`}
                  components={{ strong: <strong className="text-foreground font-medium" /> }}
                />
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2.5 mt-4 p-3 rounded-md border-l-2 border-warning bg-warning/10">
          <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <p className="text-sm text-foreground/90 leading-relaxed">
            <Trans
              i18nKey="app.export.deleteWarning"
              components={{ strong: <strong className="font-semibold" /> }}
            />
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Commit Message Input */}
        <div className="space-y-2">
          <Label htmlFor="commit-message">{t('app.export.commitMessage')}</Label>
          <Input
            id="commit-message"
            placeholder="fun commit"
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
          />
        </div>

        {/* Contribution Summary */}
        <div className="p-4 bg-muted rounded-lg">
          <h4 className="font-medium mb-2">{t('app.export.summary', { year })}</h4>
          <div className="text-sm text-muted-foreground space-y-1">
            <p>{t('app.export.activeDays', { count: activeDays })}</p>
            <p>{t('app.export.totalContributions', { count: contributionCount })}</p>
          </div>
        </div>

        {/* Script Tabs */}
        <Tabs defaultValue="bash" className="w-full">
          <TabsList className="grid h-auto w-full grid-cols-2">
            <TabsTrigger value="bash">{t('app.export.tabs.bash')}</TabsTrigger>
            <TabsTrigger value="powershell">{t('app.export.tabs.powershell')}</TabsTrigger>
          </TabsList>

          <TabsContent value="bash" className="space-y-4">
            <Textarea
              readOnly
              value={generateBashScript()}
              className="font-mono text-sm min-h-[300px]"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => copyToClipboard(generateBashScript(), "Bash")}
                variant="outline"
                className="flex items-center space-x-2"
              >
                <Copy className="h-4 w-4" />
                <span>{t('app.export.copy')}</span>
              </Button>
              <Button
                onClick={() =>
                  downloadScript(
                    generateBashScript(),
                    `contributions-${year}.sh`
                  )
                }
                variant="outline"
                className="flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>{t('app.export.download')}</span>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="powershell" className="space-y-4">
            <Textarea
              readOnly
              value={generatePowerShellScript()}
              className="font-mono text-sm min-h-[300px]"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() =>
                  copyToClipboard(generatePowerShellScript(), "PowerShell")
                }
                variant="outline"
                className="flex items-center space-x-2"
              >
                <Copy className="h-4 w-4" />
                <span>{t('app.export.copy')}</span>
              </Button>
              <Button
                onClick={() =>
                  downloadScript(
                    generatePowerShellScript(),
                    `contributions-${year}.ps1`
                  )
                }
                variant="outline"
                className="flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>{t('app.export.download')}</span>
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
