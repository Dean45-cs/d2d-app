"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TourClient } from "@/app/(app)/tour/TourClient";
import type { TourData } from "@/app/(app)/tour/load";
import { useToast } from "@/components/Toast";
import { buzz } from "@/lib/preferences";
import { firstName } from "@/lib/ranking";
import { msSql } from "@/lib/work-model";
import type { Totals } from "@/lib/queries";
import type { LiveEvent, WorkLive, WorkMessage, WorkShift } from "@/lib/work";
import { ShiftDone } from "./ShiftDone";
import { StandSheet } from "./StandSheet";
import { StartScreen } from "./StartScreen";
import { TeamSheet, type TeamTab } from "./TeamSheet";
import { WorkBar, type News } from "./WorkBar";
import { useWorkLive, workRequest, WorkRequestError } from "./useWorkLive";

export interface Me {
  id: number;
  name: string;
  avatar: string | null;
}

const SEEN_KEY = "d2d_work_seen";

interface Seen {
  /** Hoechste gesehene Nachricht des Funks. */
  message: number;
  /** Hoechster gesehener Abschluss oder Termin im Ticker. */
  event: number;
}

function readSeen(): Seen | null {
  try {
    const value = JSON.parse(window.localStorage.getItem(SEEN_KEY) ?? "null") as Seen | null;
    return value && typeof value.message === "number" && typeof value.event === "number" ? value : null;
  } catch {
    return null;
  }
}

function writeSeen(seen: Seen): void {
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
  } catch {
    // Ohne Speicher zaehlt die Plakette eben ab dem naechsten Start.
  }
}

const maxId = (list: Array<{ id: number }>) => list.reduce((max, item) => Math.max(max, item.id), 0);
const maxEvent = (list: LiveEvent[]) => list.reduce((max, item) => Math.max(max, item.visit_id), 0);

function eventNews(event: LiveEvent): string {
  const what = event.outcome === "SALE" ? "Abschluss" : "Termin";
  return `${firstName(event.name)}: ${what}${event.territory ? ` · ${event.territory}` : ""}`;
}

function messageNews(message: WorkMessage, meId: number): string {
  if (message.kind === "CHEER") {
    const to = message.to_user_id === meId ? "dich" : firstName(message.to_name ?? "");
    return `${firstName(message.name)} feuert ${to} an: ${message.body}`;
  }
  return `${firstName(message.name)}: ${message.body}`;
}

/**
 * Der Arbeitsmodus: vor der Schicht der Start, waehrend der Schicht die Tuer
 * mit der Schichtleiste darueber, danach die Bilanz. Neues aus dem Team
 * (Abschluesse, Funk, ein Platz gutgemacht) meldet sich kurz unter der
 * Leiste - nie als Toast, damit das "Rueckgaengig" der Tuer nicht verdraengt wird.
 */
export function WorkMode({
  me,
  live: initial,
  tour,
  openTeam,
}: {
  me: Me;
  live: WorkLive;
  tour: TourData;
  openTeam: TeamTab | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const { live, accept, refresh } = useWorkLive(initial);
  const [now, setNow] = useState(() => Date.now());
  const [sheet, setSheet] = useState<"stand" | "team" | null>(openTeam ? "team" : null);
  const [teamTab, setTeamTab] = useState<TeamTab>(openTeam ?? "live");
  const [busy, setBusy] = useState(false);
  /** Ohne Netz gestartet: die Schicht laeuft schon, der Server erfaehrt es bei Empfang. */
  const [pendingStart, setPendingStart] = useState<number | null>(null);
  const [done, setDone] = useState<{ shift: WorkShift; totals: Totals | null; live: WorkLive } | null>(null);
  const [news, setNews] = useState<News | null>(null);
  const [seen, setSeen] = useState<Seen | null>(null);

  // Uhr der Schicht: Minuten genuegen, alle 15 Sekunden.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  // Beim ersten Mal gilt alles bis jetzt als gesehen - keine Flut alter Nachrichten.
  useEffect(() => {
    const stored = readSeen();
    const initialSeen = stored ?? { message: maxId(initial.messages), event: maxEvent(initial.events) };
    if (!stored) writeSeen(initialSeen);
    setSeen(initialSeen);
    // Nur beim Laden der Seite.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markSeen = useCallback(() => {
    const next = { message: maxId(live.messages), event: maxEvent(live.events) };
    setSeen(next);
    writeSeen(next);
  }, [live.messages, live.events]);

  // Team offen: was dort steht, ist gesehen.
  useEffect(() => {
    if (sheet === "team") markSeen();
  }, [sheet, markSeen]);

  const unread = useMemo(() => {
    if (!seen) return 0;
    const messages = live.messages.filter((m) => m.id > seen.message && m.user_id !== me.id).length;
    const events = live.events.filter((e) => e.visit_id > seen.event && e.user_id !== me.id && e.outcome === "SALE").length;
    return messages + events;
  }, [live.messages, live.events, seen, me.id]);

  /* -------------------- Neues aus dem Team, kurz unter der Leiste -------------------- */

  const previous = useRef(initial);
  useEffect(() => {
    const before = previous.current;
    previous.current = live;
    if (before === live) return;
    const knownEvents = new Set(before.events.map((e) => e.visit_id));
    const fresh = live.events.find((e) => !knownEvents.has(e.visit_id) && e.user_id !== me.id && e.outcome === "SALE");
    const lastMessage = maxId(before.messages);
    const message = live.messages.find((m) => m.id > lastMessage && m.user_id !== me.id);
    const climbed =
      before.me.place !== null && live.me.place !== null && live.me.place < before.me.place ? live.me.place : null;

    if (message && message.kind === "CHEER" && message.to_user_id === me.id) {
      buzz([12, 60, 12]);
      setNews({ key: `m${message.id}`, avatar: message.avatar, name: message.name, text: messageNews(message, me.id), tab: "funk" });
    } else if (climbed !== null) {
      buzz([12, 60, 12]);
      setNews({ key: `p${climbed}-${live.serverNow}`, avatar: me.avatar, name: me.name, text: `Platz ${climbed} bei den Abschlüssen heute`, tab: "live" });
    } else if (fresh) {
      setNews({
        key: `e${fresh.visit_id}`,
        avatar: fresh.avatar,
        name: fresh.name,
        text: eventNews(fresh),
        tab: "live",
        cheer: fresh.post_id && !fresh.liked ? { postId: fresh.post_id, label: "Glückwunsch" } : undefined,
      });
    } else if (message) {
      setNews({ key: `m${message.id}`, avatar: message.avatar, name: message.name, text: messageNews(message, me.id), tab: "funk" });
    }
  }, [live, me.id, me.avatar, me.name]);

  useEffect(() => {
    if (!news) return;
    const timer = window.setTimeout(() => setNews(null), 7000);
    return () => window.clearTimeout(timer);
  }, [news]);

  /* ------------------------------------ Aktionen ----------------------------------- */

  const fail = useCallback((error: unknown) => toast(error instanceof Error ? error.message : "Das hat nicht geklappt"), [toast]);

  const start = useCallback(async () => {
    setBusy(true);
    try {
      accept(await workRequest<WorkLive>("/api/arbeit", { method: "POST" }));
      setPendingStart(null);
      setDone(null);
      buzz(12);
    } catch (error) {
      if (error instanceof WorkRequestError && error.offline) {
        // An der Tuer zaehlt die Tuer: die Schicht startet trotzdem, gemeldet wird bei Empfang.
        setPendingStart((value) => value ?? Date.now());
        setDone(null);
        toast("Kein Netz – die Schicht wird bei Empfang gemeldet");
      } else fail(error);
    } finally {
      setBusy(false);
    }
  }, [accept, fail, toast]);

  // Offline gestartet: bei Empfang nachmelden.
  useEffect(() => {
    if (pendingStart === null) return;
    const retry = () => {
      if (!navigator.onLine) return;
      void workRequest<WorkLive>("/api/arbeit", { method: "POST" })
        .then((next) => {
          accept(next);
          setPendingStart(null);
        })
        .catch(() => undefined);
    };
    retry();
    const timer = window.setInterval(retry, 30_000);
    window.addEventListener("online", retry);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("online", retry);
    };
  }, [pendingStart, accept]);

  const pause = useCallback(
    async (on: boolean) => {
      setBusy(true);
      try {
        accept(await workRequest<WorkLive>("/api/arbeit/pause", { method: on ? "POST" : "DELETE" }));
        toast(on ? "Pause – die Uhr steht" : "Weiter geht's");
      } catch (error) {
        fail(error);
      } finally {
        setBusy(false);
      }
    },
    [accept, fail, toast],
  );

  const end = useCallback(async () => {
    setBusy(true);
    try {
      const result = await workRequest<{ ended: WorkShift | null; totals: Totals | null; live: WorkLive }>("/api/arbeit", {
        method: "DELETE",
      });
      accept(result.live);
      setSheet(null);
      if (result.ended) setDone({ shift: result.ended, totals: result.totals, live: result.live });
      buzz(12);
    } catch (error) {
      if (error instanceof WorkRequestError && error.offline) toast("Beenden braucht Netz – bitte bei Empfang erneut tippen");
      else fail(error);
    } finally {
      setBusy(false);
    }
  }, [accept, fail, toast]);

  const sendMessage = useCallback(
    async (body: string, to?: { id: number; name: string }) => {
      try {
        await workRequest("/api/arbeit/funk", {
          method: "POST",
          body: JSON.stringify(to ? { kind: "CHEER", toUserId: to.id, body } : { body }),
        });
        if (to) toast(`${firstName(to.name)} angefeuert`);
        await refresh();
        return true;
      } catch (error) {
        fail(error);
        return false;
      }
    },
    [fail, refresh, toast],
  );

  const congratulate = useCallback(
    async (postId: number, liked: boolean) => {
      try {
        await workRequest(`/api/posts/${postId}/like`, { method: liked ? "DELETE" : "POST" });
        await refresh();
      } catch (error) {
        fail(error);
      }
    },
    [fail, refresh],
  );

  /* ------------------------------------- Ansicht ----------------------------------- */

  if (done) {
    return (
      <ShiftDone
        shift={done.shift}
        totals={done.totals}
        live={done.live}
        busy={busy}
        onAgain={() => void start()}
        onFinish={() => {
          router.push("/");
          router.refresh();
        }}
      />
    );
  }

  const shift: WorkShift | null =
    live.shift ??
    (pendingStart !== null
      ? {
          id: 0,
          user_id: me.id,
          started_at: msSql(pendingStart),
          ended_at: null,
          paused_at: null,
          paused_ms: 0,
          last_seen_at: msSql(pendingStart),
        }
      : null);

  if (!shift) {
    return <StartScreen live={live} meId={me.id} busy={busy} onStart={() => void start()} />;
  }

  return (
    <>
      <WorkBar
        shift={shift}
        live={live}
        meId={me.id}
        now={now}
        unread={unread}
        news={news}
        busy={busy}
        onStand={() => setSheet("stand")}
        onTeam={(tab) => {
          setTeamTab(tab);
          setSheet("team");
        }}
        onNewsCheer={(postId) => {
          setNews(null);
          void congratulate(postId, false);
        }}
        onNewsDismiss={() => setNews(null)}
        onPause={(on) => void pause(on)}
        onEnd={() => void end()}
      />
      <main className="work-main">
        <TourClient {...tour} basePath="/arbeit" mode="work" />
      </main>
      {sheet === "stand" && (
        <StandSheet
          shift={shift}
          live={live}
          now={now}
          busy={busy}
          onPause={(on) => void pause(on)}
          onEnd={() => void end()}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "team" && (
        <TeamSheet
          live={live}
          meId={me.id}
          tab={teamTab}
          onTab={setTeamTab}
          now={now}
          onSend={(body) => sendMessage(body)}
          onCheer={(person) => void sendMessage("Weiter so!", person)}
          onCongratulate={(postId, liked) => void congratulate(postId, liked)}
          onClose={() => setSheet(null)}
        />
      )}
    </>
  );
}
