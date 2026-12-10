import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CheckSquare, Menu, Palette, Shuffle, Square, Undo2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ControlPanelProps {
  onGenerateRandom: () => void;
  onClearGrid: () => void;
  onSelectAll: () => void;
  onOpenPatternGallery: () => void;
  onUndo: () => void;
  canUndo: boolean;
}

export function ControlPanel({ onGenerateRandom, onClearGrid, onSelectAll, onOpenPatternGallery, onUndo, canUndo }: ControlPanelProps) {
  const { t } = useTranslation();

  // Solo icono, para que la fila de controles no se parta en dos líneas en tablet.
  const undoButton = (
    <Button
      onClick={onUndo}
      disabled={!canUndo}
      variant="outline"
      size="icon"
      aria-label={t('app.controls.undo')}
      title={t('app.controls.undoHint')}
    >
      <Undo2 className="h-4 w-4" />
    </Button>
  );

  return (
    <>
      {/* Desktop view - show all buttons */}
      <div className="hidden md:flex flex-wrap gap-3">
        {undoButton}

        <Button
          onClick={onGenerateRandom}
          variant="outline"
          className="flex items-center space-x-2"
        >
          <Shuffle className="h-4 w-4" />
          <span>{t('app.controls.random')}</span>
        </Button>

        <Button
          onClick={onClearGrid}
          variant="outline"
          className="flex items-center space-x-2"
        >
          <Square className="h-4 w-4" />
          <span>{t('app.controls.clear')}</span>
        </Button>

        <Button
          onClick={onSelectAll}
          variant="outline"
          className="flex items-center space-x-2"
        >
          <CheckSquare className="h-4 w-4" />
          <span>{t('app.controls.selectAll')}</span>
        </Button>

        <Button
          onClick={onOpenPatternGallery}
          variant="outline"
          className="flex items-center space-x-2"
        >
          <Palette className="h-4 w-4" />
          <span>{t('app.controls.gallery')}</span>
        </Button>
      </div>

      {/* Mobile view - Deshacer a mano y el resto en el menú */}
      <div className="md:hidden flex gap-2">
        {undoButton}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <Menu className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onGenerateRandom}>
              <Shuffle className="mr-2 h-4 w-4" />
              {t('app.controls.random')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onClearGrid}>
              <Square className="mr-2 h-4 w-4" />
              {t('app.controls.clear')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onSelectAll}>
              <CheckSquare className="mr-2 h-4 w-4" />
              {t('app.controls.selectAll')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onOpenPatternGallery}>
              <Palette className="mr-2 h-4 w-4" />
              {t('app.controls.gallery')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}
