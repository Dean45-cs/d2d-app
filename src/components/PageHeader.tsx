import Link from "next/link";
import type { ReactNode } from "react";
import { IconChevronLeft } from "./icons";
import { Info } from "./Info";
import type { HelpId } from "@/lib/help";

/**
 * Kopf einer Seite - auf jeder Seite gleich und kompakt: links Zurueck und
 * der Titel, daneben was gerade gilt (Datum, Anzahl, Zeitraum), rechts die
 * Aktionen. Der Bereich und seine Unterseiten stehen schon in der
 * Bereichsleiste darueber - darum kein grosser Titel mehr.
 */
export function PageHeader({
  title,
  subtitle,
  back,
  actions,
  children,
  info,
  hideLargeTitle = false,
}: {
  /** Text; beim Laden auch ein Platzhalter (SkeletonHeader). */
  title: ReactNode;
  subtitle?: ReactNode;
  /** Ruecksprung, etwa "Gebiete". mobileOnly: frueher nur am Handy - heute wie jeder Ruecksprung ausgeblendet. */
  back?: { href: string; label: string; mobileOnly?: boolean };
  /** Zeichen-Knoepfe rechts (Neu, Menue, Filter). */
  actions?: ReactNode;
  /** Steht unter dem Titel - etwa eine Segmentleiste. */
  children?: ReactNode;
  /** Erklaerung der Seite hinter einem kleinen (i) neben dem Titel (src/lib/help). */
  info?: HelpId;
  /** Nur fuer Bildschirmleser - fuer Seiten, deren Inhalt selbst der Titel ist. */
  hideLargeTitle?: boolean;
}) {
  // "mobileOnly" war "steht ab dem iPad in der Seitenleiste" - das gilt jetzt immer.
  const backLink = back && !back.mobileOnly ? back : null;

  if (hideLargeTitle) {
    return (
      <>
        <h1 className="sr-only">{title}</h1>
        {(backLink || actions || info) && (
          <div className="page-head">
            <div className="flex min-w-0 flex-1 items-center">{backLink && <BackLink {...backLink} />}</div>
            {(actions || info) && (
              <div className="page-head-actions">
                {info && <Info id={info} />}
                {actions}
              </div>
            )}
          </div>
        )}
      </>
    );
  }

  return (
    <header className="page-head-wrap">
      <div className="page-head">
        <div className="min-w-0 flex-1">
          {backLink && <BackLink {...backLink} />}
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h1 className="min-w-0 truncate text-title-2">{title}</h1>
            {info && <Info id={info} className="-ml-2 self-center" />}
            {subtitle && <p className="min-w-0 truncate text-subhead text-muted">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="page-head-actions">{actions}</div>}
      </div>
      {children && <div className="mt-3">{children}</div>}
    </header>
  );
}

function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="page-back">
      <IconChevronLeft className="h-4 w-4 shrink-0" />
      <span className="truncate">{label}</span>
    </Link>
  );
}
