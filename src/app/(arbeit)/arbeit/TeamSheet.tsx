"use client";

import { useState } from "react";
import { Sheet } from "@/components/Sheet";
import { SheetInfo } from "@/components/Info";
import { IconChat, IconCheckCircle, IconFlame, IconSend, IconUsers } from "@/components/icons";
import { Avatar, EmptyState, ListLabel, OutcomeGlyph, Segmented } from "@/components/ui";
import { sqlTime } from "@/lib/format";
import { firstName } from "@/lib/ranking";
import { MESSAGE_MAX, QUICK_PHRASES } from "@/lib/work-model";
import type { LiveEvent, LivePerson, WorkLive, WorkMessage } from "@/lib/work";

export type TeamTab = "live" | "funk";

const PRODUCT: Record<string, string> = { STROM: "Strom", GAS: "Gas", BEIDES: "Strom + Gas" };

/**
 * Das Team waehrend der Schicht. "Live": wer draussen ist, wie es bei
 * jedem steht, und was heute passiert ist (Abschluesse und Termine).
 * "Funk": kurze Nachrichten an alle - mit Saetzen zum
 * Antippen, damit man an der Tuer nicht tippen muss.
 */
export function TeamSheet({
  live,
  meId,
  tab,
  onTab,
  onSend,
  onClose,
}: {
  live: WorkLive;
  meId: number;
  tab: TeamTab;
  onTab: (tab: TeamTab) => void;
  onSend: (body: string) => Promise<boolean>;
  onClose: () => void;
}) {
  const out = live.people.filter((p) => p.state !== "off");
  return (
    <Sheet
      title="Team"
      subtitle={out.length === 0 ? "Gerade niemand im Einsatz" : `${out.length} im Einsatz`}
      onClose={onClose}
      width="lg"
      action={<SheetInfo id={tab === "funk" ? "arbeit.funk" : "arbeit.team"} />}
    >
      <Segmented
        ariaLabel="Team"
        value={tab}
        onChange={onTab}
        options={[
          { value: "live", label: "Live" },
          { value: "funk", label: live.messages.length > 0 ? `Funk · ${live.messages.length}` : "Funk" },
        ]}
        className="mb-5"
      />
      {tab === "live" ? (
        <LiveTab live={live} meId={meId} />
      ) : (
        <FunkTab messages={live.messages} meId={meId} onSend={onSend} />
      )}
    </Sheet>
  );
}

/* ------------------------------------ Live ------------------------------------ */

function LiveTab({ live, meId }: { live: WorkLive; meId: number }) {
  const out = live.people.filter((p) => p.state !== "off");
  const earlier = live.people.filter((p) => p.state === "off");

  return (
    <div className="space-y-6">
      <section>
        <ListLabel>Im Einsatz</ListLabel>
        {out.length === 0 ? (
          <EmptyState boxed icon={<IconUsers className="h-6 w-6" />} title="Gerade ist niemand draußen" />
        ) : (
          <ul className="list">
            {out.map((person) => (
              <PersonRow key={person.id} person={person} meId={meId} />
            ))}
          </ul>
        )}
      </section>

      {earlier.length > 0 && (
        <section>
          <ListLabel>Heute schon draußen</ListLabel>
          <ul className="list">
            {earlier.map((person) => (
              <PersonRow key={person.id} person={person} meId={meId} />
            ))}
          </ul>
        </section>
      )}

      <section>
        <ListLabel>Heute im Team</ListLabel>
        {live.events.length === 0 ? (
          <EmptyState boxed icon={<IconCheckCircle className="h-6 w-6" />} title="Noch kein Abschluss heute" />
        ) : (
          <ul className="list">
            {live.events.map((event) => (
              <EventRow key={event.visit_id} event={event} meId={meId} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function PersonRow({ person, meId }: { person: LivePerson; meId: number }) {
  const self = person.id === meId;
  const state =
    person.state === "live"
      ? `seit ${sqlTime(person.since!)}`
      : person.state === "pause"
        ? "Pause"
        : person.last_visit_at
          ? `zuletzt ${sqlTime(person.last_visit_at)}`
          : "noch nicht draußen";
  const numbers = `${person.doors} ${person.doors === 1 ? "Tür" : "Türen"} · ${person.sales} ${person.sales === 1 ? "Abschluss" : "Abschlüsse"}`;
  return (
    <li className="cell">
      <span className="relative shrink-0">
        <Avatar name={person.name} src={person.avatar || null} size={40} />
        {person.state === "live" && <span className="work-presence" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-body">
          {self ? "Du" : person.name}
          {person.rank !== null && <span className="text-ink-2"> · Platz {person.rank}</span>}
        </span>
        <span className="block truncate text-footnote text-muted">
          {state} · {numbers}
        </span>
      </span>
    </li>
  );
}

function EventRow({ event, meId }: { event: LiveEvent; meId: number }) {
  const sale = event.outcome === "SALE";
  const where = [sale ? PRODUCT[event.energy_type] : null, event.territory, sqlTime(event.at)].filter(Boolean).join(" · ");
  return (
    <li className="cell">
      <Avatar name={event.name} src={event.avatar || null} size={36} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 truncate text-body">
          <OutcomeGlyph outcome={event.outcome} size="sm" />
          <span className="truncate">
            {event.user_id === meId ? "Du" : firstName(event.name)} · {sale ? "Abschluss" : "Termin"}
          </span>
        </span>
        <span className="block truncate text-footnote text-muted">{where}</span>
      </span>
    </li>
  );
}

/* ------------------------------------ Funk ------------------------------------ */

function FunkTab({
  messages,
  meId,
  onSend,
}: {
  messages: WorkMessage[];
  meId: number;
  onSend: (body: string) => Promise<boolean>;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(body: string) {
    const clean = body.trim();
    if (!clean || busy) return;
    setBusy(true);
    const ok = await onSend(clean);
    setBusy(false);
    if (ok) setText("");
  }

  return (
    <div className="space-y-4">
      <div className="chips" role="group" aria-label="Schnell senden">
        {QUICK_PHRASES.map((line) => (
          <button key={line} type="button" className="chip" disabled={busy} onClick={() => void send(line)}>
            {line}
          </button>
        ))}
      </div>
      <form
        className="flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void send(text);
        }}
      >
        <label htmlFor="work-funk" className="sr-only">
          Nachricht an das Team
        </label>
        <input
          id="work-funk"
          className="field min-h-11 min-w-0 flex-1 rounded-full py-2"
          placeholder="Nachricht an alle"
          maxLength={MESSAGE_MAX}
          value={text}
          onChange={(event) => setText(event.target.value)}
          autoComplete="off"
          enterKeyHint="send"
        />
        <button className="icon-btn icon-btn-accent shrink-0" disabled={busy || !text.trim()} aria-label="Senden">
          <IconSend className="h-5 w-5" />
        </button>
      </form>

      {messages.length === 0 ? (
        <EmptyState boxed icon={<IconChat className="h-6 w-6" />} title="Heute noch still im Funk" />
      ) : (
        <ul className="space-y-3" aria-label="Nachrichten von heute">
          {messages.map((message) => (
            <MessageRow key={message.id} message={message} meId={meId} />
          ))}
        </ul>
      )}
    </div>
  );
}

function MessageRow({ message, meId }: { message: WorkMessage; meId: number }) {
  const mine = message.user_id === meId;
  const cheer = message.kind === "CHEER";
  const to = cheer ? (message.to_user_id === meId ? "dich" : firstName(message.to_name ?? "")) : null;
  return (
    <li className={`flex items-start gap-2 ${mine ? "flex-row-reverse" : ""}`}>
      {!mine && <Avatar name={message.name} src={message.avatar || null} size={32} />}
      <div className={`max-w-[80%] ${mine ? "text-right" : ""}`}>
        <div className={`inline-block rounded-lg px-3 py-2 text-left ${mine ? "bg-accent-tint" : "bg-fill"}`}>
          <p className="text-footnote font-semibold">
            {mine ? "Du" : firstName(message.name)}
            {cheer && (
              <span className="font-normal text-ink-2">
                {" "}
                <IconFlame className="inline h-3.5 w-3.5 align-[-2px]" /> {mine ? `an ${firstName(message.to_name ?? "")}` : `an ${to}`}
              </span>
            )}
          </p>
          <p className="whitespace-pre-wrap break-words text-subhead">{message.body}</p>
        </div>
        <p className="mt-1 px-3 text-caption text-muted">
          <time dateTime={message.at}>{sqlTime(message.at)}</time>
        </p>
      </div>
    </li>
  );
}
