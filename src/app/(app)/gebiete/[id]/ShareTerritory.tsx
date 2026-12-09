"use client";

import { useCallback, useEffect, useState } from "react";
import { Sheet } from "@/components/Sheet";
import { SheetInfo } from "@/components/Info";
import { useToast } from "@/components/Toast";
import { useConfirm } from "@/components/useConfirm";
import { InlineError, ListLabel, Segmented, SkeletonList } from "@/components/ui";
import { IconChat, IconEye, IconLink, IconRefresh, IconShare } from "@/components/icons";
import { whatsappShareHref } from "@/lib/confirmation";
import { shareText, type ShareScope, type ShareSummary } from "@/lib/territory-share";

/**
 * Knopf im Kopf des Gebiets: das geplante Gebiet per WhatsApp ans Team
 * schicken - kurze Info und ein Link zur Uebersicht. Bei aufgeteilten
 * Gebieten geht eine Nachricht fuer alle Teile raus.
 */
export function ShareTerritoryButton({ territoryId, groupParts }: { territoryId: number; groupParts: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={() => setOpen(true)}
        aria-label={groupParts > 1 ? "Gebiet mit allen Teilen teilen" : "Gebiet teilen"}
      >
        <IconShare className="h-4 w-4" />
        Teilen
      </button>
      {open && <ShareSheet territoryId={territoryId} groupParts={groupParts} onClose={() => setOpen(false)} />}
    </>
  );
}

interface Loaded {
  url: string;
  summary: ShareSummary;
}

function ShareSheet({
  territoryId,
  groupParts,
  onClose,
}: {
  territoryId: number;
  groupParts: number;
  onClose: () => void;
}) {
  const toast = useToast();
  const { confirm, dialog } = useConfirm();
  // Aufgeteilt: von vornherein alle Teile - eine Nachricht, ein Link fuer alle.
  const [scope, setScope] = useState<ShareScope>(groupParts > 1 ? "group" : "territory");
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (renew: boolean) => {
      setError(null);
      const response = await fetch(`/api/territories/${territoryId}/share`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scope, renew }),
      }).catch(() => null);
      const data = await response?.json().catch(() => ({}));
      if (!response?.ok) throw new Error(data?.error ?? "Keine Verbindung – der Link kommt, sobald wieder Netz da ist.");
      // Die Adresse kennt nur der Browser - hinter dem Hoster heisst der Server anders.
      const url = `${window.location.origin}${data.path as string}`;
      const summary = data.summary as ShareSummary;
      setLoaded({ url, summary });
      setText(shareText(summary, url));
    },
    [territoryId, scope],
  );

  useEffect(() => {
    let cancelled = false;
    setLoaded(null);
    setText("");
    load(false).catch((caught: unknown) => {
      if (!cancelled) setError(caught instanceof Error ? caught.message : "Link nicht erstellt.");
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast("Text kopiert");
    } catch {
      toast("Kopieren nicht möglich");
    }
  }

  async function renew() {
    const ok = await confirm({
      title: "Neuen Link erzeugen?",
      text: "Der bisherige Link zeigt danach nichts mehr – auch in Chats, in die er schon geschickt wurde.",
      confirmLabel: "Neuer Link",
    });
    if (!ok) return;
    setBusy(true);
    try {
      await load(true);
      toast("Neuer Link – der alte ist ungültig");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Link nicht erneuert.");
    } finally {
      setBusy(false);
    }
  }

  const ready = Boolean(loaded && text.trim()) && !busy;
  const parts = loaded?.summary.parts.length ?? 0;

  return (
    <>
    <Sheet
      title={scope === "group" ? "Gebiet für alle teilen" : "Gebiet teilen"}
      subtitle={loaded ? loaded.summary.name : undefined}
      onClose={onClose}
      action={<SheetInfo id="gebiete.teilen" />}
      footer={
        <div className="space-y-3">
          {error && <InlineError>{error}</InlineError>}
          {ready ? (
            <a
              href={whatsappShareHref(text)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-lg btn-block"
              onClick={() => window.setTimeout(onClose, 300)}
            >
              <IconChat className="h-5 w-5" />
              Per WhatsApp teilen
            </a>
          ) : (
            <button type="button" className="btn btn-primary btn-lg btn-block" disabled>
              <IconChat className="h-5 w-5" />
              Per WhatsApp teilen
            </button>
          )}
          <div className="flex gap-2">
            <button type="button" className="btn btn-secondary btn-lg flex-1" onClick={() => void copy()} disabled={!ready}>
              <IconLink className="h-5 w-5" />
              Kopieren
            </button>
            {loaded ? (
              <a href={loaded.url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-lg flex-1">
                <IconEye className="h-5 w-5" />
                Vorschau
              </a>
            ) : (
              <button type="button" className="btn btn-secondary btn-lg flex-1" disabled>
                <IconEye className="h-5 w-5" />
                Vorschau
              </button>
            )}
          </div>
        </div>
      }
    >
      {groupParts > 1 && (
        <Segmented<ShareScope>
          ariaLabel="Was geteilt wird"
          value={scope}
          onChange={setScope}
          className="mb-4"
          options={[
            { value: "group", label: `Alle ${groupParts} Teile` },
            { value: "territory", label: "Nur dieser Teil" },
          ]}
        />
      )}

      <ListLabel>Nachricht</ListLabel>
      {loaded ? (
        <>
          <label className="sr-only" htmlFor="share-text">
            Nachricht
          </label>
          <textarea
            id="share-text"
            className="field min-h-48 text-subhead"
            rows={parts > 1 ? 11 : 8}
            maxLength={4000}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <p className="list-footer">
            Lässt sich hier und in WhatsApp noch ändern – etwa um Treffpunkt und Uhrzeit. Der Link öffnet ohne
            Anmeldung Karte, Straßen und Stand{scope === "group" ? " aller Teile" : ""}; Besuche, Kunden, Termine und
            Notizen zeigt er nicht.
          </p>
          <button
            type="button"
            className="btn btn-plain btn-sm mt-1"
            onClick={() => void renew()}
            disabled={busy}
          >
            <IconRefresh className="h-4 w-4" />
            Neuen Link erzeugen
          </button>
        </>
      ) : error ? null : (
        <div aria-busy="true" aria-label="Link wird erstellt">
          <SkeletonList rows={3} />
        </div>
      )}
    </Sheet>
    {dialog}
    </>
  );
}
