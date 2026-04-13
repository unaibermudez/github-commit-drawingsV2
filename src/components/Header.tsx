import { Button } from '@/components/ui/button';
import { Languages, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from './ThemeProvider';

const LOGO_LEVELS = [4, 2, 1, 3, 4, 2, 1, 3, 4];

export function Header() {
  const { theme, setTheme } = useTheme();
  const { i18n } = useTranslation();

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'es' : 'en');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-header-border bg-header-bg/95 text-header-foreground backdrop-blur-sm">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          {/* Pixel-grid logo made from contribution level colors */}
          <div className="grid grid-cols-3 gap-[2.5px] shrink-0">
            {LOGO_LEVELS.map((level, i) => (
              <div
                key={i}
                className={`w-[5px] h-[5px] rounded-[1.5px] transition-opacity ${
                  level === 4 ? 'bg-contrib-level-4' :
                  level === 3 ? 'bg-contrib-level-3' :
                  level === 2 ? 'bg-contrib-level-2' :
                  'bg-contrib-level-1'
                }`}
              />
            ))}
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[15px] font-bold tracking-tight">
              Commit<span className="text-contrib-level-4">Art</span>
            </span>
            <span className="font-code text-[9px] text-header-foreground/40 tracking-widest uppercase hidden sm:block">
              contribution designer
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLanguage}
            className="h-8 w-8 p-0 text-header-foreground/70 hover:text-header-foreground hover:bg-white/10 rounded-md"
            title={i18n.language === 'en' ? 'Switch to Spanish' : 'Cambiar a Inglés'}
          >
            <Languages className="h-[15px] w-[15px]" />
            <span className="sr-only">Toggle language</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="h-8 w-8 p-0 text-header-foreground/70 hover:text-header-foreground hover:bg-white/10 rounded-md"
          >
            {theme === 'dark' ? (
              <Sun className="h-[15px] w-[15px]" />
            ) : (
              <Moon className="h-[15px] w-[15px]" />
            )}
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
