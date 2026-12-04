"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchWithTimeout } from "@/lib/offline-queue";
import { powerSaving } from "@/lib/power";
import { LIVE_POLL_MS, LIVE_POLL_SAVE_MS } from "@/lib/work-model";
import type { WorkLive } from "@/lib/work";

/** Fehler eines Aufrufs: Text des Servers, sonst ein ehrlicher Satz zur Verbindung. */
export class WorkRequestError extends Error {
  constructor(
    message: string,
    readonly offline = false,
  ) {
    super(message);
  }
}

/** JSON-Aufruf an die API des Arbeitsmodus; wirft WorkRequestError. */
export async function workRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetchWithTimeout(url, {
      ...init,
      headers: init.body ? { "content-type": "application/json", ...init.headers } : init.headers,
    });
  } catch {
    throw new WorkRequestError("Kein Netz – bitte bei Empfang erneut versuchen", true);
  }
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new WorkRequestError(data.error ?? "Das hat nicht geklappt", response.status >= 500);
  return data;
}

/**
 * Stand des Arbeitsmodus: kommt mit der Seite, wird alle 20 Sekunden
 * abgeglichen (im Energiesparmodus jede Minute) - nur, solange die App zu
 * sehen ist. Laedt die Seite neu (nach jeder Tuer), gilt der juengere Stand.
 */
export function useWorkLive(initial: WorkLive) {
  const [live, setLive] = useState(initial);
  const busy = useRef(false);

  // Frischer Stand vom Server (router.refresh nach einer Tuer) - nie einen aelteren uebernehmen.
  useEffect(() => {
    setLive((current) => (initial.serverNow >= current.serverNow ? initial : current));
  }, [initial]);

  const accept = useCallback((next: WorkLive) => {
    setLive((current) => (next.serverNow >= current.serverNow ? next : current));
  }, []);

  const refresh = useCallback(async () => {
    if (busy.current || !navigator.onLine) return;
    busy.current = true;
    try {
      accept(await workRequest<WorkLive>("/api/arbeit"));
    } catch {
      // Naechster Versuch beim naechsten Takt.
    } finally {
      busy.current = false;
    }
  }, [accept]);

  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      window.clearTimeout(timer);
      if (document.visibilityState !== "visible") return;
      timer = window.setTimeout(
        async () => {
          await refresh();
          schedule();
        },
        powerSaving() ? LIVE_POLL_SAVE_MS : LIVE_POLL_MS,
      );
    };
    const onVisible = () => {
      if (document.visibilityState !== "visible") return window.clearTimeout(timer);
      void refresh();
      schedule();
    };
    schedule();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
    };
  }, [refresh]);

  return { live, accept, refresh };
}
