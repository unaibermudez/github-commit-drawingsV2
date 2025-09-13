import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface RandomPatternDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate: (intensity: 'few' | 'some' | 'many') => void;
}

const INTENSITY_OPTIONS = [
  {
    value: 'few' as const,
    label: 'Few Commits',
    description: 'Sparse pattern with occasional contributions',
    probability: '20% active days'
  },
  {
    value: 'some' as const,
    label: 'Some Commits',
    description: 'Moderate activity throughout the year',
    probability: '40% active days'
  },
  {
    value: 'many' as const,
    label: 'Many Commits',
    description: 'High activity with frequent contributions',
    probability: '65% active days'
  }
];

export function RandomPatternDialog({ isOpen, onOpenChange, onGenerate }: RandomPatternDialogProps) {
  const [selectedIntensity, setSelectedIntensity] = useState<'few' | 'some' | 'many'>('some');

  const handleGenerate = () => {
    onGenerate(selectedIntensity);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Generate Random Pattern</DialogTitle>
          <DialogDescription>
            Choose the intensity level for your random contribution pattern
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
                      <div className="text-sm text-muted-foreground mt-1">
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
              Cancel
            </Button>
            <Button onClick={handleGenerate} className="flex-1">
              Generate Pattern
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}