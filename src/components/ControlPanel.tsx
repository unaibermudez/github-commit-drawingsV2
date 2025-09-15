import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Shuffle, Square, CheckSquare, Palette, Menu } from 'lucide-react';

interface ControlPanelProps {
  onGenerateRandom: () => void;
  onClearGrid: () => void;
  onSelectAll: () => void;
  onOpenPatternGallery: () => void;
}

export function ControlPanel({ onGenerateRandom, onClearGrid, onSelectAll, onOpenPatternGallery }: ControlPanelProps) {
  return (
    <>
      {/* Desktop view - show all buttons */}
      <div className="hidden md:flex flex-wrap gap-3">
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

      {/* Mobile view - hamburger menu */}
      <div className="md:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <Menu className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onGenerateRandom}>
              <Shuffle className="mr-2 h-4 w-4" />
              Generate Random Pattern
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onClearGrid}>
              <Square className="mr-2 h-4 w-4" />
              Clear Grid
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onSelectAll}>
              <CheckSquare className="mr-2 h-4 w-4" />
              Select All
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onOpenPatternGallery}>
              <Palette className="mr-2 h-4 w-4" />
              Pattern Gallery
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}