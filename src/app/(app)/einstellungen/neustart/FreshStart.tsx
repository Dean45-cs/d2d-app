"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/Toast";
import { Cell, InlineError, ListLabel, PageHeader } from "@/components/ui";
import { FRESH_START_PHRASE, type FreshStartCounts } from "@/lib/fresh-start-model";

const DELETED: Array<{ key: keyof FreshStartCounts; label: string; detail?: string }> = [
  { key: "territories", label: "Gebiete", detail: "Mit Straßen, Hausnummern, Klingeln und Sperren" },
  { key: "visits", label: "Türbesuche" },
  { key: "sales", label: "davon Abschlüsse" },
  { key: "appointments", label: "davon Termine" },
  { key: "customers", label: "Kundenliste" },
  { key: "drafts", label: "Offene Aufträge" },
  { key: "posts", label: "Feed-Beiträge", detail: "Mit Kommentaren und Likes" },
  { key: "shifts", label: "Schichten im Arbeitsmodus" },
  { key: "messages", label: "Funk-Nachrichten" },
];

const KEPT: Array<{ label: string; detail: string }> = [
  { label: "Konten", detail: "Login, Rang, Team-Struktur, Bild, Ausweisnummer" },
  { label: "Provisionen", detail: "Liste, Sätze, Regeln, Boni, individuelle Sätze" },
  { label: "Team-Einstellungen", detail: "Ablehnungsgründe, Ränge, Karriereziele, Rechte" },
  { label: "Preise", detail: "Grundversorger-Preise und Energie-Einstellungen" },
  { label: "Weiteres", detail: "Visitenkarten, Einladungen, Abos, Akademie" },
];

/**
 * Testdaten loeschen vor dem ersten echten Tag. Zeigt, was geht und was
 * bleibt, und loescht erst nach dem getippten Bestaetigungswort.
 */
export function FreshStart({ counts }: { counts: FreshStartCounts }) {
  const router = useRouter();
  const toast = useToast();
  const [phrase, setPhrase] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backup, setBackup] = useState<string | null>(null);

  const total = counts.territories + counts.visits + counts.drafts + counts.posts + counts.shifts + counts.messages;
  const ready = phrase.trim().toUpperCase() === FRESH_START_PHRASE;

  async function wipe() {
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/fresh-start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirm: phrase }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error ?? "Nicht gelöscht.");
        return;
      }
      setBackup(data.backup ?? null);
      setPhrase("");
      toast("Testdaten gelöscht – die App ist startklar.");
      router.refresh();
    } catch {
      setError("Keine Verbindung.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-narrow">
      <PageHeader title="Startklar machen" back={{ href: "/verwaltung", label: "Verwaltung" }} />

      <ListLabel>Wird gelöscht</ListLabel>
      <ul className="list">
        {DELETED.map((row) => (
          <li key={row.key}>
            <Cell
              title={row.label}
              subtitle={row.detail}
              wrap
              trailing={<span className="tabular-nums text-muted">{counts[row.key]}</span>}
            />
          </li>
        ))}
      </ul>

      <ListLabel>Bleibt</ListLabel>
      <ul className="list">
        {KEPT.map((row) => (
          <li key={row.label}>
            <Cell title={row.label} subtitle={row.detail} wrap />
          </li>
        ))}
      </ul>

      {backup && (
        <p className="mt-6 text-footnote text-muted">
          Erledigt. Eine Sicherung von vorher liegt auf dem Server unter <span className="font-mono">{backup}</span>.
        </p>
      )}

      {total > 0 ? (
        <div className="mt-6 space-y-3">
          <p className="text-subhead text-muted">
            Vor dem Löschen sichert der Server die ganze Datenbank. Danach sind die Daten in der App weg.
          </p>
          <div>
            <label className="label" htmlFor="fresh-start-phrase">
              Zum Bestätigen „{FRESH_START_PHRASE}“ eintippen
            </label>
            <input
              className="field"
              id="fresh-start-phrase"
              value={phrase}
              onChange={(event) => setPhrase(event.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
          </div>
          {error && <InlineError>{error}</InlineError>}
          <button
            type="button"
            className="btn btn-lg btn-block btn-danger"
            onClick={() => void wipe()}
            disabled={!ready || busy}
          >
            {busy ? "Wird gelöscht …" : "Testdaten löschen"}
          </button>
        </div>
      ) : (
        !backup && <p className="mt-6 text-subhead text-muted">Nichts zu löschen – die App ist startklar.</p>
      )}
    </div>
  );
}
