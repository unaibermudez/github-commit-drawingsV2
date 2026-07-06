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
      description: t('app.randomDialog.intensity.fewDesc'),
      probability: '20%',
    },
    {
      value: 'some' as const,
      label: t('app.randomDialog.intensity.some'),
      description: t('app.randomDialog.intensity.someDesc'),
      probability: '40%',
    },
    {
      value: 'many' as const,
      label: t('app.randomDialog.intensity.many'),
      description: t('app.randomDialog.intensity.manyDesc'),
      probability: '65%',
    },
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
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {option.description}
                      </div>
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