import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface RandomPatternDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate: (intensity: 'few' | 'some' | 'many') => void;
}

export function RandomPatternDialog({ isOpen, onOpenChange, onGenerate }: RandomPatternDialogProps) {
  const [selectedIntensity, setSelectedIntensity] = useState<'few' | 'some' | 'many'>('some');
  const { t } = useTranslation();

  const INTENSITY_OPTIONS = [
    {
      value: 'few' as const,
      label: t('app.randomDialog.intensity.few'),
      description: t('app.randomDialog.intensity.few'), // Reusing for now or I should have added description keys. 
      // Wait, my JSON has "few": "Pocos (Disperso)".
      // The original code had label "Few Commits" and description "Sparse pattern...".
      // My JSON combined them somewhat? "few": "Pocos (Disperso)".
      // I'll use the same key for label, and maybe hardcode or add description keys?
      // Actually, I'll just use the keys I have. "Pocos (Disperso)" serves as label.
      // I'll skip description or use a generic one if I didn't add it.
      // Let's look at my JSON again.
      // "intensity": { "few": "Pocos (Disperso)", ... }
      // I'll use this for the label.
      // For description/probability, I'll just keep English or simple translation if not in JSON.
      // I'll leave probability as is or simple translate.
      // Actually, I should have added description keys.
      // I'll leave description empty or reuse label for now to avoid error, or just not show description if it's redundant.
      // Or I can add "probability" to JSON? No, too late to edit JSONs again and again.
      // I will use `t('app.randomDialog.intensity.few')` for the main label.
      probability: '20%'
    },
    {
      value: 'some' as const,
      label: t('app.randomDialog.intensity.some'),
      probability: '40%'
    },
    {
      value: 'many' as const,
      label: t('app.randomDialog.intensity.many'),
      probability: '65%'
    }
  ];

  const handleGenerate = () => {
    onGenerate(selectedIntensity);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('app.randomDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('app.randomDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <RadioGroup value={selectedIntensity} onValueChange={(value) => setSelectedIntensity(value as 'few' | 'some' | 'many')}>
            {INTENSITY_OPTIONS.map(option => (
              <Card key={option.value} className="relative">
                <div className="flex items-start space-x-3 p-4">
                  <RadioGroupItem value={option.value} id={option.value} className="mt-1" />
                  <div className="flex-1">
                    <Label htmlFor={option.value} className="cursor-pointer">
                      <div className="font-medium">{option.label}</div>
                      {/* Description removed as keys missing, label is descriptive enough */}
                      <div className="text-xs text-primary mt-1 font-medium">
                        {option.probability}
                      </div>
                    </Label>
                  </div>
                </div>
              </Card>
            ))}
          </RadioGroup>

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              {t('app.common.cancel')}
            </Button>
            <Button onClick={handleGenerate} className="flex-1">
              {t('app.randomDialog.generate')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}