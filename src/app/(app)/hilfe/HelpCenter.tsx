"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { IconChevronDown, IconChevronRight, IconInfo, IconSearch } from "@/components/icons";
import { showHelp } from "@/components/Info";
import { usePrefs } from "@/components/PrefsSync";
import { EmptyState, ListLabel, PageHeader, plural } from "@/components/ui";
import { HELP_AREAS, helpTopic, type HelpId } from "@/lib/help";
import { areaLabel, plain, searchHelp } from "@/lib/help/search";

/*
 * Die Hilfe: alle Erklaerungen der App an einem Ort. Oben die Suche; ohne
 * Suchwort die Bereiche der App, zum Aufklappen - mit Suchwort die Treffer,
 * beste zuerst. Ein Tipp auf eine Zeile oeffnet dasselbe Blatt wie das (i)
 * in der App, samt "Dazu passt".
 */

/** Bereiche der Hilfe fuer die Leitung - wer die Verwaltung nicht sieht, bekommt sie nicht erklaert. */
const ADMIN_AREAS = new Set(["verwaltung", "rechte"]);

export function HelpCenter({ admin }: { admin: boolean }) {
  const { hints } = usePrefs();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());

  const areas = useMemo(() => HELP_AREAS.filter((area) => admin || !ADMIN_AREAS.has(area.key)), [admin]);
  const ids = useMemo(() => areas.flatMap((area) => area.ids), [areas]);
  const found = useMemo(() => searchHelp(query, ids), [query, ids]);
  const searching = query.trim() !== "";

  const toggle = (key: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  return (
    <div className="page-narrow">
      <PageHeader title="Hilfe" subtitle={plural(ids.length, "Erklärung", "Erklärungen")} />

      <p className="mb-4 text-subhead text-muted">
        {hints ? (
          <>
            Hinter jedem kleinen <IconInfo className="inline h-4 w-4 align-text-bottom" /> in der App steckt eine
            Erklärung. Hier steht alles gesammelt – zum Stöbern und Suchen.
          </>
        ) : (
          <>
            Die Info-Symbole sind ausgeschaltet – hier steht alles zum Nachlesen. Wieder einschalten kannst du sie unter{" "}
            <Link href="/einstellungen/darstellung" className="link">
              Darstellung
            </Link>
            .
          </>
        )}
      </p>

      <label className="relative mb-4 block">
        <IconSearch className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          className="field field-search pl-12"
          placeholder="Suchen – etwa Provision, Rang oder Karte"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Erklärungen durchsuchen"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
        />
      </label>

      {searching ? (
        <div aria-live="polite">
          {found.length === 0 ? (
            <EmptyState
              title="Nichts gefunden"
              text="Versuch es mit einem anderen Wort – etwa „Provision“, „Rang“ oder „Gebiet“."
            />
          ) : (
            <>
              <ListLabel>{plural(found.length, "Treffer", "Treffer")}</ListLabel>
              <ul className="list">
                {found.map((id) => (
                  <li key={id}>
                    <HelpRow id={id} showArea />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {areas.map((area) => (
            <AreaGroup key={area.key} area={area} open={open.has(area.key)} onToggle={() => toggle(area.key)} />
          ))}
        </div>
      )}
    </div>
  );
}

/** Ein Bereich der Hilfe: eine Zeile zum Aufklappen, darunter seine Erklaerungen. */
function AreaGroup({
  area,
  open,
  onToggle,
}: {
  area: { key: string; label: string; ids: HelpId[] };
  open: boolean;
  onToggle: () => void;
}) {
  const panel = `hilfe-${area.key}`;
  return (
    <section>
      <ul className="list">
        <li>
          <button type="button" className="cell cell-tap" aria-expanded={open} aria-controls={panel} onClick={onToggle}>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body font-semibold">{area.label}</span>
              <span className="block text-footnote text-muted">{plural(area.ids.length, "Erklärung", "Erklärungen")}</span>
            </span>
            <IconChevronDown className={`h-4 w-4 shrink-0 text-muted ${open ? "rotate-180" : ""}`} />
          </button>
        </li>
      </ul>
      <ul id={panel} className="list mt-2" hidden={!open}>
        {area.ids.map((id) => (
          <li key={id}>
            <HelpRow id={id} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Eine Erklaerung als Zeile: Titel und der Kern in zwei Zeilen - ein Tipp oeffnet das Blatt. */
function HelpRow({ id, showArea = false }: { id: HelpId; showArea?: boolean }) {
  const topic = helpTopic(id);
  const area = showArea ? areaLabel(id) : undefined;
  return (
    <button type="button" className="cell cell-tap" onClick={() => showHelp(id)}>
      <span className="min-w-0 flex-1">
        {area && <span className="block truncate text-footnote text-muted">{area}</span>}
        <span className="block truncate text-body">{topic.title}</span>
        <span className="line-clamp-2 block text-footnote text-muted">{plain(topic.lead)}</span>
      </span>
      <IconChevronRight className="cell-chevron" />
    </button>
  );
}
