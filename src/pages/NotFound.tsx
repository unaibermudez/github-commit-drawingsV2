import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";

const NotFound = () => {
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center px-4">
        <h1 className="font-display text-6xl font-bold text-contrib-level-4 mb-4">
          {t('app.notFound.title')}
        </h1>
        <p className="mb-6 text-lg text-muted-foreground">
          {t('app.notFound.description')}
        </p>
        <Button asChild>
          <Link to="/">{t('app.notFound.backHome')}</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
