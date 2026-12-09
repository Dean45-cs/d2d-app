"use client";

import { useState, useSyncExternalStore, type ReactNode, type SyntheticEvent } from "react";
import { IconInfo } from "./icons";
import { MenuItem } from "./Menu";
import { Sheet } from "./Sheet";
import { HelpBody } from "./HelpBody";
import { usePrefs } from "./PrefsSync";
import { helpTopic, type HelpId } from "@/lib/help";

/*
 * Das kleine (i) neben einem Begriff. Ein Tipp erklaert, wofuer etwas da ist
 * und wie es funktioniert - in einem Blatt, das man wegwischt. Es steht leise
 * da und tut nichts von selbst; wer die Symbole nicht braucht, schaltet sie
 * unter Einstellungen > Darstellung aus (data-hide="hints", globals.css).
 *
 * Die Texte stehen alle in src/lib/help; hier steht nur der Schluessel. Ein
 * Schluessel, den es nicht gibt, ist ein Fehler beim Bauen.
 */

/*
 * Ein Blatt haengt per Portal am Ende der Seite, meldet aber React-Ereignisse
 * an seine Eltern weiter - stuende das (i) in einer antippbaren Zeile oder in
 * einem anderen Blatt, wuerde jeder Tipp im Erklaerblatt auch dort ankommen
 * (Zeile oeffnet sich, das untere Blatt laesst sich mit herunterziehen). Darum
 * endet alles hier.
 */
const contain = (event: SyntheticEvent) => event.stopPropagation();

export function Info({
  id,
  className = "",
  label,
}: {
  id: HelpId;
  /** Lage im Umfeld - etwa "info-corner" fuer die obere rechte Ecke einer Flaeche. */
  className?: string;
  /** Fuer Bildschirmleser; sonst "Erklärung: <Titel>". */
  label?: string;
}) {
  const [shown, setShown] = useState<HelpId | null>(null);
  const topic = helpTopic(id);

  return (
    <span
      className={`info ${className}`}
      onClick={contain}
      onPointerDown={contain}
      onPointerMove={contain}
      onPointerUp={contain}
      onPointerCancel={contain}
    >
      <button
        type="button"
        className="info-btn"
        aria-label={label ?? `Erklärung: ${topic.title}`}
        aria-haspopup="dialog"
        onClick={(event) => {
          // Nie die Zeile oder den Verweis darum ausloesen.
          event.preventDefault();
          setShown(id);
        }}
      >
        <IconInfo />
      </button>
      {shown && <InfoSheet id={shown} onOpen={setShown} onClose={() => setShown(null)} />}
    </span>
  );
}

/**
 * Das (i) in der Kopfzeile eines Blatts (Sheet action): auf einer Hoehe mit dem
 * Schliessen-Knopf, damit es nicht am Titel klebt.
 */
export function SheetInfo({ id }: { id: HelpId }) {
  return (
    <span className="grid h-11 w-6 shrink-0 place-items-center">
      <Info id={id} className="-ml-0.5" />
    </span>
  );
}

/*
 * Erklaerungen, die nicht neben einem Begriff stehen koennen - etwa ein Punkt
 * in einem Menue. Ein Menue klappt nach der Wahl zu und nimmt alles mit, was in
 * ihm haengt; darum haelt ein einziger HelpHost (im Wurzel-Layout) das Blatt.
 */
let hosted: HelpId | null = null;
const hostListeners = new Set<() => void>();

function setHosted(id: HelpId | null): void {
  hosted = id;
  for (const listener of hostListeners) listener();
}

/** Das Erklaerblatt zu einem Schluessel oeffnen - von ueberall, auch aus einem Menue. */
export function showHelp(id: HelpId): void {
  setHosted(id);
}

export function HelpHost() {
  const id = useSyncExternalStore(
    (notify) => {
      hostListeners.add(notify);
      return () => {
        hostListeners.delete(notify);
      };
    },
    () => hosted,
    () => null,
  );
  return id ? <InfoSheet id={id} onOpen={setHosted} onClose={() => setHosted(null)} /> : null;
}

/** Ein Punkt in einem Menue, der eine Erklaerung oeffnet. Mit ausgeschalteten Erklaerungen gibt es ihn nicht. */
export function HelpMenuItem({ id, children }: { id: HelpId; children?: ReactNode }) {
  const { hints } = usePrefs();
  if (!hints) return null;
  return (
    <MenuItem icon={<IconInfo className="h-5 w-5" />} onSelect={() => showHelp(id)}>
      {children ?? "Erklärung"}
    </MenuItem>
  );
}

function InfoSheet({ id, onOpen, onClose }: { id: HelpId; onOpen: (id: HelpId) => void; onClose: () => void }) {
  const topic = helpTopic(id);
  return (
    <Sheet title={topic.title} onClose={onClose}>
      <HelpBody topic={topic} onOpen={onOpen} />
    </Sheet>
  );
}
