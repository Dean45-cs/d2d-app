"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TourClient, type Colleague } from "@/app/(app)/tour/TourClient";
import type { TourData } from "@/app/(app)/tour/load";
import { useToast } from "@/components/Toast";
import { buzz } from "@/lib/preferences";
import { firstName } from "@/lib/ranking";
import type { Totals } from "@/lib/queries";
import type { LiveEvent, WorkLive, WorkMessage, WorkShift } from "@/lib/work";
import { ShiftDone } from "./ShiftDone";
import { StandSheet } from "./StandSheet";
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
 * Der Arbeitsmodus - der eine Ort fuer die Tuer: die Schichtleiste, darunter
 * die Strasse als Liste (Karte auf Wunsch). Die Schicht beginnt von selbst
 * mit der ersten Tuer und endet nach langer Ruhe oder ueber das Menue - dann
 * die Bilanz. Neues aus dem Team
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

    if (climbed !== null) {
      buzz([12, 60, 12]);
      setNews({ key: `p${climbed}-${live.serverNow}`, avatar: me.avatar, name: me.name, text: `Platz ${climbed} bei den Abschlüssen heute`, tab: "live" });
    } else if (fresh) {
      setNews({
        key: `e${fresh.visit_id}`,
        avatar: fresh.avatar,
        name: fresh.name,
        text: eventNews(fresh),
        tab: "live",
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
    async (body: string) => {
      try {
        await workRequest("/api/arbeit/funk", { method: "POST", body: JSON.stringify({ body }) });
        await refresh();
        return true;
      } catch (error) {
        fail(error);
        return false;
      }
    },
    [fail, refresh],
  );

  /* Kollegen in der Schicht, an ihrer letzten Tuer heute - fuer die Karte. */
  const colleagues = useMemo<Colleague[]>(
    () =>
      live.people.flatMap((person): Colleague[] =>
        person.state !== "off" && person.last_door
          ? [
              {
                id: person.id,
                name: person.name,
                avatar: person.avatar,
                paused: person.state === "pause",
                street_id: person.last_door.street_id,
                house_number: person.last_door.house_number,
              },
            ]
          : [],
      ),
    [live.people],
  );

  /* ------------------------------------- Ansicht ----------------------------------- */

  if (done) {
    return (
      <ShiftDone
        shift={done.shift}
        totals={done.totals}
        live={done.live}
        busy={busy}
        onAgain={() => setDone(null)}
        onFinish={() => {
          router.push("/");
          router.refresh();
        }}
      />
    );
  }

  // Die Schicht startet von selbst mit der ersten Tuer (api/visits) - bis dahin gibt es keine.
  const shift: WorkShift | null = live.shift;

  return (
    <>
      <WorkBar
        shift={shift}
        live={live}
        meId={me.id}
        unread={unread}
        news={news}
        busy={busy}
        onStand={() => setSheet("stand")}
        onTeam={(tab) => {
          setTeamTab(tab);
          setSheet("team");
        }}
        onNewsDismiss={() => setNews(null)}
        onPause={(on) => void pause(on)}
        onEnd={() => void end()}
      />
      <main className="work-main">
        <TourClient {...tour} basePath="/arbeit" mode="work" colleagues={colleagues} />
      </main>
      {sheet === "stand" && shift && (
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
          onSend={(body) => sendMessage(body)}
          onClose={() => setSheet(null)}
        />
      )}
    </>
  );
}
