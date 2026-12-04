/*
 * Nachsenden im Hintergrund - nur in der iPad-/iPhone-App
 * (ios/App/App/Native/Outbox.swift).
 *
 * Safari haelt eine Seite im Hintergrund an: was im Keller gemerkt wurde,
 * geht erst raus, wenn man die App wieder oeffnet. Die App bekommt den
 * Stand der Warteschlange gespiegelt und sendet nach denselben Regeln wie
 * flush() in offline-queue.ts weiter - beim Wechsel in den Hintergrund und
 * spaeter, sobald iOS wieder Netz meldet. Was sie erledigt hat, holt die
 * Seite beim naechsten Oeffnen ab (settle).
 */

import { nativePlugin } from "./native-bridge";

export interface OutboxEntry {
  localId: string;
  /** Volle Adresse - die App kennt die Seite nicht. */
  url: string;
  /** Fertiger JSON-Text, genau wie flush() ihn schickt */
  body: string;
  /** Auftrag: Entscheidungen warten auf die Eroeffnung (OPEN) */
  draftKey?: string;
  open?: boolean;
}

export interface OutboxOutcome {
  sent: string[];
  dropped: string[];
  /** localId -> Grund (403) */
  held: Record<string, string>;
}

interface AppOutboxPlugin {
  mirror(options: { entries: OutboxEntry[] }): Promise<void>;
  take(): Promise<OutboxOutcome>;
}

export interface NativeOutbox {
  mirror(entries: OutboxEntry[]): void;
  take(): Promise<OutboxOutcome | null>;
}

export function nativeOutbox(): NativeOutbox | null {
  const plugin = nativePlugin<AppOutboxPlugin>("AppOutbox");
  if (!plugin) return null;
  return {
    mirror(entries) {
      void plugin.mirror({ entries }).catch(() => undefined);
    },
    take: () => plugin.take().catch(() => null),
  };
}
