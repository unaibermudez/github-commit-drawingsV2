import { Button } from '@/components/ui/button';
import { Shuffle, Square, CheckSquare, Palette } from 'lucide-react';

interface ControlPanelProps {
  onGenerateRandom: () => void;
  onClearGrid: () => void;
  onSelectAll: () => void;
  onOpenPatternGallery: () => void;
}

export function ControlPanel({ onGenerateRandom, onClearGrid, onSelectAll, onOpenPatternGallery }: ControlPanelProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        onClick={onGenerateRandom}
        variant="outline"
        className="flex items-center space-x-2"
      >
        <Shuffle className="h-4 w-4" />
        <span>Generate Random Pattern</span>
      </Button>
      
      <Button
        onClick={onClearGrid}
        variant="outline"
        className="flex items-center space-x-2"
      >
        <Square className="h-4 w-4" />
        <span>Clear Grid</span>
      </Button>
      
      <Button
        onClick={onSelectAll}
        variant="outline"
        className="flex items-center space-x-2"
      >
        <CheckSquare className="h-4 w-4" />
        <span>Select All</span>
      </Button>
      
      <Button
        onClick={onOpenPatternGallery}
        variant="outline"
        className="flex items-center space-x-2"
      >
        <Palette className="h-4 w-4" />
        <span>Pattern Gallery</span>
      </Button>
    </div>
  );
}