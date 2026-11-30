"use client";

import { AppShell } from "@/components/layout/AppShell";
import { RouteGuard } from "@/components/shared/RouteGuard";
import { Card } from "@/components/ui/Card";
import { QanoonGuideWorkspace } from "@/components/qanoon-guide/QanoonGuideWorkspace";
import { QANOON_GUIDE_ENABLED } from "@/lib/featureFlags";
import { useTranslation } from "react-i18next";

export default function QanoonGuidePage() {
  const { t } = useTranslation();

  return (
    <AppShell pageTitle={t("qanoonGuide.title")} pageSubtitle={t("qanoonGuide.subtitle")}>
      {QANOON_GUIDE_ENABLED ? (
        <RouteGuard>
          <QanoonGuideWorkspace />
        </RouteGuard>
      ) : (
        <Card className="mx-auto max-w-xl text-center">
          <h1 className="text-xl font-semibold">{t("qanoonGuide.notAvailableTitle")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("qanoonGuide.notAvailableDescription")}
          </p>
        </Card>
      )}
    </AppShell>
  );
}
