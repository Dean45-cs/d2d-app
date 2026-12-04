"use client";

import { IconChart, IconHeart, IconMore, IconPause, IconPlay, IconX } from "@/components/icons";
import { Menu, MenuItem } from "@/components/Menu";
import { Avatar, ProgressRing } from "@/components/ui";
import { usePrefs } from "@/components/PrefsSync";
import { clock, workedMs } from "@/lib/work-model";
import type { WorkLive, WorkShift } from "@/lib/work";
import type { TeamTab } from "./TeamSheet";

export interface News {
  key: string;
  avatar: string | null;
  name: string;
  text: string;
  tab: TeamTab;
  /** Abschluss eines Kollegen: gleich gratulieren. */
  cheer?: { postId: number; label: string };
}

/**
 * Die Schichtleiste: oben aus Glas, immer da. Links die Uhr der Schicht
 * (Tipp: der eigene Stand), daneben was heute zaehlt - Abschluesse und der
 * Platz im Team -, rechts das Team im Einsatz und das Menue mit Pause und
 * Beenden. Neues aus dem Team erscheint kurz darunter.
 */
export function WorkBar({
  shift,
  live,
  meId,
  now,
  unread,
  news,
  busy,
  onStand,
  onTeam,
  onNewsCheer,
  onNewsDismiss,
  onPause,
  onEnd,
}: {
  shift: WorkShift;
  live: WorkLive;
  meId: number;
  now: number;
  unread: number;
  news: News | null;
  busy: boolean;
  onStand: () => void;
  onTeam: (tab: TeamTab) => void;
  onNewsCheer: (postId: number) => void;
  onNewsDismiss: () => void;
  onPause: (on: boolean) => void;
  onEnd: () => void;
}) {
  const { goalSales } = usePrefs();
  const paused = Boolean(shift.paused_at);
  const sales = live.me.today.sales ?? 0;
  const out = live.people.filter((p) => p.state !== "off" && p.id !== meId);
  const faces = out.slice(0, 3);
  const place = live.me.place;

  return (
    <header className="work-bar" data-paused={paused || undefined}>
      <div className="work-bar-row">
        <button
          type="button"
          className="work-clock"
          onClick={onStand}
          aria-label={`${paused ? "Pause" : "Schicht"} ${clock(workedMs(shift, now))} Stunden – deinen Stand öffnen`}
        >
          <span className="work-dot" aria-hidden="true" />
          <span className="kpi text-title-3">{clock(workedMs(shift, now))}</span>
          {paused && <span className="text-footnote text-ink-2">Pause</span>}
        </button>

        <button type="button" className="work-score" onClick={onStand} aria-label={`Heute ${sales} Abschlüsse${place ? `, Platz ${place}` : ""} – deinen Stand öffnen`}>
          <ProgressRing value={sales} max={goalSales} size={26} stroke={4} />
          <span className="min-w-0 truncate text-subhead">
            <span className="font-semibold">{sales}</span>
            {place !== null ? (
              <span className="text-ink-2"> · Platz {place}</span>
            ) : (
              <span className="text-ink-2"> {sales === 1 ? "Abschluss" : "Abschlüsse"}</span>
            )}
          </span>
        </button>

        <span className="flex-1" />

        <button
          type="button"
          className="work-team"
          onClick={() => onTeam("live")}
          aria-label={`Team – ${out.length} im Einsatz${unread > 0 ? `, ${unread} neu` : ""}`}
        >
          {faces.length > 0 ? (
            <span className="avatar-stack" aria-hidden="true">
              {faces.map((person) => (
                <Avatar key={person.id} name={person.name} src={person.avatar || null} size={28} />
              ))}
            </span>
          ) : (
            <span className="text-subhead font-semibold">Team</span>
          )}
          {out.length > faces.length && <span className="text-footnote text-ink-2">+{out.length - faces.length}</span>}
          {unread > 0 && (
            <span className="badge badge-ink absolute -right-1 -top-1 min-h-5 min-w-5 justify-center px-1 text-caption-2">
              {unread}
            </span>
          )}
        </button>

        <Menu label="Schicht" className="-mr-2" trigger={<IconMore className="h-6 w-6" />}>
          <MenuItem icon={<IconChart className="h-5 w-5" />} onSelect={onStand}>
            Mein Stand
          </MenuItem>
          {paused ? (
            <MenuItem icon={<IconPlay className="h-5 w-5" />} onSelect={() => !busy && onPause(false)}>
              Pause beenden
            </MenuItem>
          ) : (
            <MenuItem icon={<IconPause className="h-5 w-5" />} onSelect={() => !busy && onPause(true)}>
              Pause
            </MenuItem>
          )}
          <MenuItem icon={<IconX className="h-5 w-5" />} onSelect={() => !busy && onEnd()}>
            Schicht beenden
          </MenuItem>
        </Menu>
      </div>

      <div aria-live="polite" aria-atomic="true">
        {news && (
          <div key={news.key} className="work-news" role="status">
            <button type="button" className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={() => {
              onNewsDismiss();
              onTeam(news.tab);
            }}>
              <Avatar name={news.name} src={news.avatar} size={28} />
              <span className="min-w-0 truncate text-subhead font-semibold">{news.text}</span>
            </button>
            {news.cheer && (
              <button type="button" className="btn btn-secondary btn-sm shrink-0" onClick={() => onNewsCheer(news.cheer!.postId)}>
                <IconHeart className="h-4 w-4" />
                {news.cheer.label}
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
