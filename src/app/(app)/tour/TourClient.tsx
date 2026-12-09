"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { PendingSales } from "@/components/PendingSales";
import { CardQrSheet, ConfirmSheet, useCardUrl, type Sender } from "@/components/BusinessCard";
import { useToast } from "@/components/Toast";
import { Sheet } from "@/components/Sheet";
import { usePrefs } from "@/components/PrefsSync";
import { EmptyState, OutcomeGlyph } from "@/components/ui";
import { IconBan, IconBell, IconBuilding, IconHome, IconMap, IconPlus } from "@/components/icons";
import { beginSaleDraft } from "@/lib/sale-drafts-client";
import { TariffComparison } from "@/components/tariff/TariffComparison";
import { PriceStory } from "@/components/PriceStory";
import { comparePlace, type CompareTariffOption } from "@/lib/tariff-compare";
import type {
  AppointmentRow,
  DoorbellWithStats,
  HouseNumberWithStats,
  StreetWithStats,
  Totals,
  VisitRow,
} from "@/lib/queries";
import type { RejectionReason, TeamFace, VisitOutcome } from "@/lib/types";
import { BUILDING_TYPE_LABEL, OUTCOME_LABEL } from "@/lib/types";
import { bellKey, isNumberedLabel, numberedBells, type DoorbellInput } from "@/lib/doorbells";
import { doorStatus, whenLabel, type DoorFacts } from "@/lib/doors";
import type { DoorState } from "@/components/map-colors";
import { slotLabel, slotOverdue, slotToday } from "@/lib/appointments";
import { confirmationText } from "@/lib/confirmation";
import {
  createVisitRequestId,
  discard as discardQueued,
  enqueue,
  fetchWithTimeout,
  flush,
  forgetQueuedBell,
} from "@/lib/offline-queue";
import { routeUrl } from "@/lib/map";
import type { LatLng } from "@/lib/geo/area";
import { distanceLabel, meters } from "@/lib/geo/route";
import {
  AT_DOOR,
  FAR_FROM_DOOR,
  ROUGH_ACCURACY,
  SUGGEST_ACCURACY,
  USABLE_ACCURACY,
  byDistance,
  distanceText,
  nearest,
  placeHouses,
  streetDistances,
  territoryDistances,
  worthSuggesting,
  type Distance,
} from "@/lib/geo/nearby";
import { buzz, pref } from "@/lib/preferences";
import { BuildingHeader } from "./BuildingHeader";
import { DoorFilter, DoorTable, DoorTableAction, type DoorRow } from "./DoorTable";
import { OutcomeTray, TRAY_ICON, type TrayAction, type TrayTarget } from "./OutcomeTray";
import { TourAppointments } from "./TourAppointments";
import { TourHeader, TourTools } from "./TourHeader";
import { HouseFacts, HouseHeader, MapOverlay } from "./MapScreens";
import { TourMap, type MapDoor, type MapPerson, type MapStreet } from "./TourMap";
import { doorInfo } from "./door-info";
import { TourNearby } from "./TourNearby";
import {
  AppointmentSheet,
  BlockSheet,
  DaySheet,
  HouseSheet,
  ReasonSheet,
  SaleSheet,
  StreetSheet,
  type StreetOrder,
} from "./sheets";
import {
  bellSlot,
  doneKey,
  doorLast,
  doorText,
  saleText,
  sameNumber,
  type Bell,
  type EnergyType,
  type SavedDoor,
  type SaveResult,
  type SheetName,
  type TerritoryLite,
} from "./model";
import { useDoorBook, type DoorBook } from "./useDoorBook";
import { LOCATION_NOTE, useLocation, type Fix } from "./useLocation";
import { useQueue } from "./useQueue";

export interface TourProps {
  /**
   * Wo die Tuer liegt: "/tour" (Klinken) oder "/arbeit" (Arbeitsmodus) -
   * dorthin laedt die Seite ein fremdes Gebiet nach.
   */
  basePath?: string;
  /** "work": im Arbeitsmodus - nichts fuehrt aus ihm hinaus. */
  mode?: "tour" | "work";
  userId: number;
  territories: TerritoryLite[];
  streets: StreetWithStats[];
  /** Gebiete, deren Hausnummern und Klingeln mitgekommen sind - die anderen kommen bei Bedarf. */
  loadedTerritories: number[];
  houseNumbers: HouseNumberWithStats[];
  doorbells: DoorbellWithStats[];
  reasons: RejectionReason[];
  /** Darf Sperren wieder aufheben ("doors.unblock"). */
  canUnblock: boolean;
  /** Name und Profilbild der Kollegen - fuer "zuletzt hier war ...". */
  team: TeamFace[];
  todayTotals: Totals;
  recent: VisitRow[];
  /** Offene eigene Termine - was davon heute ist, entscheidet das Geraet. */
  appointments: AppointmentRow[];
  tarifrechnerUrl: string;
  /** Tarife der Provisionsliste fuer den Tarifvergleich - nur Namen, keine Betraege. */
  compareTariffs: CompareTariffOption[];
  /** Wer Terminbestaetigungen unterschreibt, samt Visitenkarte (falls eingeschaltet). */
  sender: Sender;
  /** Arbeitsmodus: Kollegen in der Schicht, mit ihrer zuletzt erfassten Tuer - fuer die Karte. */
  colleagues?: Colleague[];
}

export interface Colleague {
  id: number;
  name: string;
  avatar: string;
  paused: boolean;
  street_id: number;
  house_number: string;
}

/** Was sich in der Legende der Karte ein- und ausblenden laesst. */
export type LegendState = "open" | "retry" | "appointment" | "sale";

/** Merker im Geraet lesen - im privaten Modus oder bei gesperrtem Speicher eben keiner. */
function recall(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Merker im Geraet setzen (null entfernt ihn). Nur ein Komfort: ist der
 * Speicher voll oder gesperrt, darf das weder Abschluss noch Strassenwahl aufhalten.
 */
function remember(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Dann startet die Tuer beim naechsten Mal eben ohne Merker.
  }
}

/**
 * Wann ein Eintrag gemerkt statt verworfen wird: Serverproblem (5xx) oder
 * abgelaufene Anmeldung (401). Die Warteschlange sendet ihn nach - nach der
 * neuen Anmeldung unter demselben Konto.
 */
function mustQueue(status: number): boolean {
  return status === 401 || status >= 500;
}

const LOGGED_OUT = "Abgemeldet – gemerkt. Bitte neu anmelden, dann wird nachgesendet";

/** Eine Tuer, ueber die der Server nichts weiss - von Hand eingegeben. */
const NO_VISIT = {
  last_outcome: null,
  last_reason_label: null,
  last_reason_icon: null,
  last_visit_at: null,
  last_visit_user: null,
  last_visit_user_id: null,
};

/** Schluessel der Zeile einer Hausnummer - "12 A" und "12a" sind dieselbe. */
function houseRowKey(number: string): string {
  return `h:${number.replace(/\s+/g, "").toLowerCase()}`;
}

/** Ab hier (iPad) ist im Arbeitsmodus die Karte die Hauptflaeche. */
const WIDE = "(min-width: 744px)";

function onWideChange(notify: () => void): () => void {
  const media = window.matchMedia(WIDE);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

/**
 * Stand einer Hausnummer fuer die Karte - mit den eigenen Eintraegen dieser
 * Sitzung, auch ohne Netz. Abschluss und Termin zuerst, wie im Gebiet.
 */
function mapState(
  house: HouseNumberWithStats,
  book: Pick<DoorBook, "factsOf" | "lastOf" | "typeOf" | "bellsOf" | "isBellOpen">,
): DoorState {
  const key = doneKey(house.street_id, house.number);
  const facts = book.factsOf(key, house);
  if (facts.blocked_at) return "blocked";
  const last = book.lastOf(key)?.outcome ?? house.last_outcome;
  if (last === "SALE" || house.sale_count > 0) return "sale";
  if (last === "APPOINTMENT") return "appointment";
  if (book.typeOf(house) === "MFH") {
    const bells = book.bellsOf(key, house.id);
    if (bells.length > 0 && !bells.some((bell) => book.isBellOpen(key, bell))) return "done";
    return facts.not_home_count + facts.met_count > 0 || house.visit_count > 0 ? "retry" : "open";
  }
  const status = doorStatus(facts);
  return status === "OPEN" ? "open" : status === "RETRY" ? "retry" : "done";
}

/**
 * Klinken - die Tuer. Ein Bildschirm fuer eine Hand: oben, wo man ist;
 * darunter die Haeuser der Strasse als Liste; unten im Daumenbereich die
 * vier Ergebnisse fuer die gewaehlte Tuer. Ein Mehrfamilienhaus oeffnet
 * sich wie ein Ordner - drinnen stehen nur seine Klingeln. Nach dem
 * Speichern bleibt die Tuer gewaehlt (nichts springt), ein Fehltipp
 * laesst sich im Toast zuruecknehmen.
 */
export function TourClient({
  basePath = "/tour",
  mode = "tour",
  userId,
  territories,
  streets,
  loadedTerritories,
  houseNumbers,
  doorbells,
  reasons,
  canUnblock,
  team,
  todayTotals,
  recent,
  appointments,
  tarifrechnerUrl,
  compareTariffs,
  sender,
  colleagues = [],
}: TourProps) {
  const router = useRouter();
  const toast = useToast();
  /** Was sich jeder unter Einstellungen -> Klinken selbst einrichtet. */
  const prefs = usePrefs();

  /* ------------------------------ Auswahl -------------------------------- */

  const [territoryId, setTerritoryId] = useState<number | null>(territories[0]?.id ?? null);
  const [streetId, setStreetId] = useState<number | null>(null);
  const [houseNumber, setHouseNumber] = useState("");
  const [bellLabel, setBellLabel] = useState("");
  const [product, setProduct] = useState<EnergyType>("BEIDES");
  const [sheet, setSheet] = useState<SheetName | null>(null);
  /** Bestaetigung zum eben vereinbarten Termin - solange der Kunde noch an der Tuer steht. */
  const [confirm, setConfirm] = useState<{ place: string; phone: string; text: string } | null>(null);
  const cardUrl = useCardUrl(sender.cardToken);
  const [lastSaved, setLastSaved] = useState<{
    id: number;
    door: SavedDoor;
    text: string;
  } | null>(null);
  /** Was gesperrt werden soll - eine Klingel oder das ganze Haus. */
  const [blockTarget, setBlockTarget] = useState<Bell | "house" | null>(null);
  const [onlyOpen, setOnlyOpen] = useState(false);
  /** Im Mehrfamilienhaus: die Liste zeigt nur dessen Klingeln. */
  const [inside, setInside] = useState(false);
  const [houseFilter, setHouseFilter] = useState("");
  const [bellFilter, setBellFilter] = useState("");
  const [busy, setBusy] = useState(false);
  /** Strassenwahl nach Naehe oder in der Reihenfolge des Gebiets. */
  const [streetOrder, setStreetOrder] = useState<StreetOrder>("near");
  /** Gerade wird fuer "In meiner Nähe" geortet. */
  const [locating, setLocating] = useState(false);
  /** Weggetippter Hinweis: wo und an welcher Tuer - er kommt erst ein Stueck weiter wieder. */
  const [dismissedNearby, setDismissedNearby] = useState<{ at: LatLng; door: string } | null>(null);
  /** Strasse in einem nahen Gebiet, das gerade laedt - danach geht "In meiner Nähe" dort weiter. */
  const [nearbyAfterLoad, setNearbyAfterLoad] = useState<number | null>(null);
  /* Die Uhr des Geraets - erst nach dem Einblenden; "heute" entscheidet die Tuer. */
  const [now, setNow] = useState<Date | null>(null);

  const { pending, online, sendNow } = useQueue(userId, toast);
  const book = useDoorBook(houseNumbers, doorbells, pending);

  /* --------------------------- Geraet & Umgebung ------------------------- */

  useEffect(() => {
    const storedProduct = recall("d2d_product");
    if (storedProduct === "STROM" || storedProduct === "GAS" || storedProduct === "BEIDES") setProduct(storedProduct);
    if (recall("d2d_street_order") === "list") setStreetOrder("list");
    // Aus den Einstellungen: gleich nur die offenen Tueren.
    if (pref("tourOnlyOpen")) setOnlyOpen(true);
  }, []);

  /*
   * Welche Strasse offen ist. Nach jedem Speichern kommen frische Serverdaten
   * - dann bleibt die gewaehlte Strasse, solange es sie gibt. Neu gewaehlt
   * wird nur beim ersten Oeffnen oder wenn sie weggefallen ist (Gebiet
   * uebergeben); sonst stuende die Hausnummer ploetzlich in einer anderen Strasse.
   */
  const streetRef = useRef<number | null>(null);
  streetRef.current = streetId;
  const streetPicked = useRef(false);
  useEffect(() => {
    // "Hier klingeln" von der Karte: /tour?street=12&house=7a oeffnet genau dieses Haus.
    const params = new URLSearchParams(window.location.search);
    const linked = streets.find((s) => s.id === Number(params.get("street")));
    if (linked) {
      streetPicked.current = true;
      setTerritoryId(linked.territory_id);
      setStreetId(linked.id);
      remember("d2d_street", String(linked.id));
      setHouseNumber(params.get("house") ?? "");
      setBellLabel("");
      // Ist es ein Mehrfamilienhaus, steht man gleich darin (sonst gilt das nicht).
      setInside(Boolean(params.get("house")));
      // Das Gebiet der verlinkten Strasse bleibt beim Nachladen nach dem Speichern dabei.
      window.history.replaceState(null, "", `${window.location.pathname}?gebiet=${linked.territory_id}`);
      return;
    }
    if (params.get("street")) {
      // Nicht still in eine andere Strasse springen - dort landete sonst die naechste Tuer.
      toast("Diese Straße ist nicht in deiner Tour – das Gebiet ist fertig oder übergeben.");
      window.history.replaceState(null, "", window.location.pathname);
    }
    const current = streetRef.current;
    if (current !== null ? streets.some((s) => s.id === current) : streetPicked.current) return;
    streetPicked.current = true;
    const storedStreet = Number(recall("d2d_street"));
    const next =
      streets.find((s) => s.id === storedStreet) ??
      streets.find((s) => s.territory_id === (territories[0]?.id ?? null)) ??
      streets[0];
    if (current !== null) {
      setHouseNumber("");
      setBellLabel("");
      setInside(false);
    }
    setStreetId(next?.id ?? null);
    if (next) setTerritoryId(next.territory_id);
  }, [streets, territories, toast]);

  // Die Uhr fuer "heute faellig" - im Hintergrund steht sie still (Akku) und
  // stellt sich beim Zurueckkommen sofort.
  useEffect(() => {
    let timer: number | undefined;
    const tick = () => {
      window.clearInterval(timer);
      if (document.visibilityState === "hidden") return;
      setNow(new Date());
      timer = window.setInterval(() => setNow(new Date()), 60_000);
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      document.removeEventListener("visibilitychange", tick);
      window.clearInterval(timer);
    };
  }, []);

  /*
   * Der Standort laeuft mit, solange die Tour offen ist: fuer "In meiner
   * Nähe" und die Entfernungen - das bleibt auf dem Geraet.
   */
  const location = useLocation();
  const fix = location.fix;
  /*
   * Gespeichert wird er mit jedem Eintrag (die Route zum Termin fuehrt
   * dorthin). Das ist eine Mitarbeiterortung, siehe README. Wer sie nicht
   * will, setzt hier null - "In meiner Nähe" bleibt davon unberuehrt.
   */
  const position = fix ? { lat: fix.point[0], lng: fix.point[1] } : null;

  // Der Toast steht ueber der Ergebnisleiste, solange diese Seite offen ist.
  useEffect(() => {
    document.documentElement.dataset.tray = "on";
    return () => {
      delete document.documentElement.dataset.tray;
    };
  }, []);

  /* ---------------------------- Abgeleitetes ----------------------------- */

  const faces = useMemo(() => new Map(team.map((person) => [person.id, person])), [team]);

  const territory = territories.find((t) => t.id === territoryId) ?? null;
  const street = useMemo(() => streets.find((s) => s.id === streetId) ?? null, [streets, streetId]);

  /*
   * Liegt die gewaehlte Strasse in einem Gebiet, dessen Haeuser noch nicht
   * geladen sind (Geschaeftsfuehrung in einem fremden Gebiet), holt die Seite es
   * nach - ohne die Tuer-Ansicht zu verlassen.
   */
  const loaded = useMemo(() => new Set(loadedTerritories), [loadedTerritories]);
  /*
   * Bis dahin ist ueber die Tueren dieser Strasse nichts bekannt - eine
   * besuchte, gesperrte oder als Mehrfamilienhaus angelegte Tuer saehe aus
   * wie eine neue. Darum ruht in der Zeit alles, was an der Tuer etwas
   * festlegt (Haustyp, Klingeln, Sperre, Ergebnis).
   */
  const housesPending = street !== null && !loaded.has(street.territory_id);
  // Ohne Netz wartet das Nachladen auf Empfang (experimental.useOffline).
  const pendingText = online ? "Hausnummern werden geladen …" : "Kein Netz – Hausnummern kommen bei Empfang";
  useEffect(() => {
    if (!housesPending || !street) return;
    router.replace(`${basePath}?gebiet=${street.territory_id}`, { scroll: false });
  }, [housesPending, street, router, basePath]);
  const streetsOfTerritory = useMemo(
    () => streets.filter((s) => s.territory_id === territoryId),
    [streets, territoryId],
  );
  const houses = useMemo(
    () => (streetId ? houseNumbers.filter((h) => h.street_id === streetId) : []),
    [houseNumbers, streetId],
  );

  /** Offen/gesamt je Strasse - fuer die Strassenwahl. */
  const progress = useMemo(() => {
    const map = new Map<number, { open: number; total: number }>();
    for (const house of houseNumbers) {
      const entry = map.get(house.street_id) ?? { open: 0, total: 0 };
      entry.total += 1;
      if (book.isOpen(house)) entry.open += 1;
      map.set(house.street_id, entry);
    }
    return map;
  }, [houseNumbers, book]);

  const openHouses = houses.filter((h) => book.isOpen(h));

  const currentHouse = useMemo(
    () => houses.find((h) => sameNumber(h.number, houseNumber)) ?? null,
    [houses, houseNumber],
  );
  /** Schreibweise aus der Liste gewinnt, damit "12 A" und "12a" eins bleiben. */
  const currentNumber = currentHouse?.number ?? houseNumber.trim();
  const currentKey = streetId && currentNumber ? doneKey(streetId, currentNumber) : "";
  const currentType = currentKey ? (book.localTypes.get(currentKey) ?? currentHouse?.building_type ?? "") : "";
  const currentBells = useMemo(
    () => (currentKey ? book.bellsOf(currentKey, currentHouse?.id ?? null) : []),
    [currentKey, currentHouse, book],
  );
  const activeBell = currentBells.find((bell) => bellKey(bell.label) === bellKey(bellLabel)) ?? null;
  const suggestMfh = (currentHouse?.units ?? 0) > 1;
  /** Man steht im Mehrfamilienhaus - die Hausnummern der Strasse sind weg. */
  const inBuilding = inside && currentType === "MFH" && Boolean(currentNumber) && !housesPending;

  const houseFacts: DoorFacts = currentKey
    ? book.factsOf(currentKey, currentHouse ?? { blocked_at: null, not_home_count: 0, met_count: 0 })
    : { blocked_at: null, not_home_count: 0, met_count: 0 };
  const doorFacts: DoorFacts = activeBell && currentKey ? book.bellFacts(currentKey, activeBell) : houseFacts;
  const doorLocked = doorStatus(doorFacts) === "BLOCKED" || Boolean(houseFacts.blocked_at);

  const dueAppointments = useMemo(
    () =>
      now
        ? appointments.filter((item) => slotToday(item.follow_up_at, now) || slotOverdue(item.follow_up_at, now))
        : [],
    [appointments, now],
  );

  /* ---------------------------- In der Naehe ----------------------------- */

  /** Ein Standort, der fuer Entfernungen taugt - am Rechner kaeme sonst die Ortung ueber die IP. */
  const near = fix && fix.accuracy <= USABLE_ACCURACY ? fix : null;
  const accuracy = near?.accuracy ?? 0;
  const doorOpen = book.isOpen;

  /** Wo jede Tuer liegt - ohne eigenen Punkt beim Nachbarhaus. */
  const spots = useMemo(() => placeHouses(houseNumbers, streets), [houseNumbers, streets]);

  /** Wo vorgeschlagen werden darf: nicht in Gebieten, die nur wegen eines Termins dabei sind. */
  const workHouses = useMemo(() => {
    const appointmentsOnly = new Set(territories.filter((t) => t.appointmentsOnly).map((t) => t.id));
    const territoryOf = new Map(streets.map((s) => [s.id, s.territory_id]));
    return houseNumbers.filter((house) => {
      const id = territoryOf.get(house.street_id);
      return id !== undefined && !appointmentsOnly.has(id);
    });
  }, [houseNumbers, streets, territories]);

  /** Die naechste offene Tuer ab hier - der Vorschlag wechselt erst, wenn eine andere deutlich naeher ist. */
  const suggested = useRef<number | null>(null);
  const nearestDoor = useMemo(
    () =>
      near
        ? nearest(
            near.point,
            workHouses.filter((house) => doorOpen(house)),
            (house) => spots.get(house.id),
            (house) => house.id === suggested.current,
          )
        : null,
    [near, workHouses, doorOpen, spots],
  );
  useEffect(() => {
    suggested.current = nearestDoor?.item.id ?? null;
  }, [nearestDoor]);

  /** Entfernung je Strasse (bis zur naechsten offenen Tuer) und je Gebiet. */
  const streetDistance = useMemo(
    () => (near ? streetDistances(near.point, streets, houseNumbers, spots, (house) => doorOpen(house)) : null),
    [near, streets, houseNumbers, spots, doorOpen],
  );
  const territoryDistance = useMemo(
    () => (streetDistance ? territoryDistances(streets, streetDistance) : null),
    [streets, streetDistance],
  );

  const currentSpot = currentHouse ? spots.get(currentHouse.id) : undefined;
  const currentDistance: Distance | null =
    near && currentSpot ? { meters: meters(near.point, currentSpot.point), approx: currentSpot.approx } : null;

  /** "Lindenstraße 14" */
  function addressOf(house: HouseNumberWithStats): string {
    return `${streets.find((s) => s.id === house.street_id)?.name ?? ""} ${house.number}`.trim();
  }

  /*
   * Gebiete, deren Hausnummern noch nicht geladen sind (Geschaeftsfuehrung in
   * fremden Gebieten), kennen nur den Punkt ihrer Strassen. Liegt so eine
   * Strasse deutlich naeher als jede geladene offene Tuer, ist dort die
   * naechste Tuer zu suchen - nach dem Laden.
   */
  function closerUnloaded(from: LatLng, than: number): { street: StreetWithStats; distance: Distance } | null {
    const candidates = streets.filter(
      (s) => !loaded.has(s.territory_id) && !territories.find((t) => t.id === s.territory_id)?.appointmentsOnly,
    );
    if (candidates.length === 0) return null;
    const distances = streetDistances(from, candidates, [], spots, () => true);
    const [best] = byDistance(candidates, (s) => distances.get(s.id)?.meters);
    const distance = best ? distances.get(best.id) : undefined;
    return best && distance && distance.meters + FAR_FROM_DOOR < than ? { street: best, distance } : null;
  }
  const unloadedNearby = near ? closerUnloaded(near.point, nearestDoor?.distance.meters ?? Infinity) : null;

  function territoryName(id: number): string {
    return territories.find((t) => t.id === id)?.name ?? "Das Gebiet";
  }

  /* ------------------------------ Auswahl -------------------------------- */

  const chooseStreet = useCallback((id: number | null) => {
    setStreetId(id);
    setHouseNumber("");
    setBellLabel("");
    setInside(false);
    setHouseFilter("");
    remember("d2d_street", id ? String(id) : null);
  }, []);

  /*
   * Die gewaehlte Zeile soll im Bild sein - die Leiste waechst, sobald eine
   * Tuer gewaehlt ist, und laege sonst darueber; ebenso nach dem Verlassen
   * eines Hauses oder nach "In meiner Nähe". Gerollt wird nur so weit wie noetig.
   */
  const [reveal, setReveal] = useState<string | null>(null);
  useEffect(() => {
    if (!reveal) return;
    setReveal(null);
    // Ein Bild spaeter: erst dann hat die Leiste ihre neue Hoehe und der Platz darunter
    // (--tour-tray-height) ist nachgezogen - sonst reicht es fuer die letzte Zeile nicht.
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => {
        const row = document.querySelector<HTMLElement>(`[data-door="${CSS.escape(reveal)}"]`);
        if (!row) return;
        const box = row.getBoundingClientRect();
        const trayTop = document.querySelector(".tray")?.getBoundingClientRect().top ?? window.innerHeight;
        if (box.bottom > trayTop - 8) window.scrollBy({ top: box.bottom - trayTop + 16, behavior: "smooth" });
        else if (box.top < 8) window.scrollBy({ top: box.top - 16, behavior: "smooth" });
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [reveal]);

  /** Eine Hausnummer der Strasse waehlen - ein Mehrfamilienhaus oeffnet sich. */
  function pickHouse(number: string, mfh = false) {
    // Aus der Liste ueber der Karte: das Haus oeffnet sich, die Liste geht zu.
    setSheet((open) => (open === "houses" ? null : open));
    setHouseNumber(number);
    setBellLabel("");
    setInside(mfh);
    if (mfh) {
      setBellFilter("");
      window.scrollTo({ top: 0 });
    } else {
      setReveal(houseRowKey(number));
    }
  }

  function pickBell(label: string) {
    setBellLabel(label);
    setReveal(`b:${bellKey(label)}`);
  }

  /** Raus aus dem Haus: zurueck zur Strasse, die Zeile des Hauses im Blick. */
  function leaveBuilding() {
    const number = currentNumber;
    setInside(false);
    setBellLabel("");
    setHouseNumber("");
    if (number) setReveal(houseRowKey(number));
  }

  /** Eine Tuer einstellen - auch in einer anderen Strasse oder einem anderen Gebiet. */
  function goToHouse(house: HouseNumberWithStats) {
    const target = streets.find((s) => s.id === house.street_id);
    if (!target) return;
    setTerritoryId(target.territory_id);
    if (target.id !== streetId) {
      setStreetId(target.id);
      remember("d2d_street", String(target.id));
      setHouseFilter("");
    }
    pickHouse(house.number, book.typeOf(house) === "MFH");
  }

  /**
   * "In meiner Nähe": zur naechsten offenen Tuer in allen eigenen Gebieten.
   * Ein alter oder grober Standort wird vorher aufgefrischt - die Tuer soll stimmen.
   */
  async function goNearby() {
    if (locating) return;
    let here: Fix | null = fix;
    let status = location.status;
    if (!here || Date.now() - here.at > 30_000 || here.accuracy > ROUGH_ACCURACY) {
      setLocating(true);
      const fresh = await location.locate();
      setLocating(false);
      here = fresh.fix ?? here;
      status = fresh.status;
    }
    if (!here) {
      toast(LOCATION_NOTE[status === "ok" ? "unavailable" : status]);
      return;
    }
    if (here.accuracy > USABLE_ACCURACY) {
      toast(`Standort zu ungenau (± ${distanceLabel(here.accuracy)}) – kurz warten oder ins Freie gehen`);
      return;
    }
    const open = workHouses.filter((house) => doorOpen(house));
    const found = nearest(here.point, open, (house) => spots.get(house.id));
    const elsewhere = closerUnloaded(here.point, found?.distance.meters ?? Infinity);
    if (elsewhere) {
      openArea(elsewhere.street);
      return;
    }
    if (!found) {
      toast(open.length > 0 ? "Zu den offenen Türen ist keine Lage bekannt" : "Keine offene Tür in deinen Gebieten");
      return;
    }
    setSheet(null);
    const line = `${addressOf(found.item)} · ${distanceText(found.distance, here.accuracy)}`;
    if (found.item.id === currentHouse?.id) {
      toast(`Nächste offene Tür: ${line}`);
      return;
    }
    goToHouse(found.item);
    const spot = spots.get(found.item.id)!;
    toast(
      line,
      // Weiter weg als ein paar Haeuser: der Weg dorthin gleich dazu.
      found.distance.meters > FAR_FROM_DOOR
        ? {
            action: {
              label: "Route",
              onClick: () => {
                window.open(routeUrl(spot.point[0], spot.point[1], "walk"), "_blank", "noopener");
              },
            },
          }
        : {},
    );
  }

  /** Ein nahes, noch nicht geladenes Gebiet oeffnen - sind seine Tueren da, geht "In meiner Nähe" dort weiter. */
  function openArea(target: StreetWithStats) {
    setSheet(null);
    setTerritoryId(target.territory_id);
    chooseStreet(target.id);
    setNearbyAfterLoad(target.id);
    toast(`${territoryName(target.territory_id)} liegt näher – Türen werden geladen`);
  }

  useEffect(() => {
    if (nearbyAfterLoad === null) return;
    // Inzwischen selbst woanders hingewechselt: nicht mehr ungefragt springen.
    if (nearbyAfterLoad !== streetId) {
      setNearbyAfterLoad(null);
      return;
    }
    if (housesPending) return;
    setNearbyAfterLoad(null);
    void goNearby();
    // Nur wenn das Laden fertig ist - goNearby sieht dann die frischen Tueren.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nearbyAfterLoad, streetId, housesPending]);

  /**
   * Beim Wechsel ins Gebiet: die naechste Strasse mit offenen Tueren, ohne
   * Standort die erste offene. Ohne geladene Hausnummern ist "offen"
   * unbekannt - dann kommt die Strasse in Frage.
   */
  function entryStreet(territory: number): number | null {
    const list = streets.filter((s) => s.territory_id === territory);
    const open = list.filter((s) => (progress.get(s.id)?.open ?? 1) > 0);
    const pool = open.length > 0 ? open : list;
    const ranked = streetDistance ? byDistance(pool, (s) => streetDistance.get(s.id)?.meters) : pool;
    return ranked[0]?.id ?? null;
  }

  function goToAppointment(item: AppointmentRow) {
    const target = item.street_id ? streets.find((s) => s.id === item.street_id) : null;
    if (!target) {
      // Die Strasse liegt nicht in den offenen Gebieten (fertig oder uebergeben):
      // nicht die Hausnummer in die aktuelle Strasse setzen, sondern den Termin zeigen.
      router.push(`/termine?termin=${item.id}`);
      return;
    }
    setTerritoryId(target.territory_id);
    setStreetId(target.id);
    remember("d2d_street", String(target.id));
    setHouseNumber(item.house_number);
    setBellLabel(item.doorbell_label ?? "");
    // Termin an einer Klingel: man steht gleich im Haus, die Klingel gewaehlt.
    setInside(Boolean(item.doorbell_label));
    setHouseFilter("");
    setBellFilter("");
    if (item.doorbell_label) window.scrollTo({ top: 0 });
    else setReveal(houseRowKey(item.house_number));
  }

  /* -------------------------- Haus beschreiben --------------------------- */

  /**
   * Haustyp, Schilder, Sperre. Der Aufruf kennt nur Strasse, Hausnummer und
   * Namen - deshalb darf er gefahrlos in die Warteschlange.
   */
  async function describeHouse(
    patch: {
      buildingType?: "EFH" | "MFH";
      doorbells?: DoorbellInput[];
      blocked?: boolean;
      blockedNote?: string;
      /** Sperre nur fuer diese Klingel - auch eine, die noch keine ID vom Server hat. */
      bellLabel?: string;
      bellFloor?: string;
    },
    label: string,
    rollback?: () => void,
  ): Promise<"ok" | "queued" | "error"> {
    if (!streetId || !currentNumber) return "error";
    const payload = { streetId, houseNumber: currentNumber, ...patch };
    let loggedOut = false;
    try {
      const response = await fetchWithTimeout("/api/houses", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      loggedOut = response.status === 401;
      if (mustQueue(response.status)) throw new Error("merken");
      const data = await response.json();
      if (!response.ok) {
        rollback?.();
        toast(data.error ?? "Speichern fehlgeschlagen");
        return "error";
      }
      router.refresh();
      return "ok";
    } catch {
      try {
        enqueue(label, payload, { url: "/api/houses", kind: "house", ownerUserId: userId });
        toast(loggedOut ? LOGGED_OUT : "Offline gemerkt – wird nachgesendet");
        return "queued";
      } catch (error) {
        rollback?.();
        toast(error instanceof Error ? error.message : "Nicht gespeichert");
        return "error";
      }
    }
  }

  async function chooseType(type: "EFH" | "MFH") {
    if (!currentKey || housesPending) return;
    const rollback = book.setType(currentKey, type);
    setBellLabel("");
    // Mehrfamilienhaus: hinein - und gleich die Schilder anlegen, wenn noch keine da sind.
    setInside(type === "MFH");
    if (type === "MFH" && currentBells.length === 0) setSheet("house");
    await describeHouse(
      { buildingType: type },
      `${street?.name ?? ""} ${currentNumber} · ${BUILDING_TYPE_LABEL[type]}`,
      rollback,
    );
  }

  async function addBells(entries: DoorbellInput[]) {
    if (!currentKey || entries.length === 0 || housesPending) return;
    const known = new Set(currentBells.map((bell) => bellKey(bell.label)));
    const fresh = entries.filter((entry) => {
      const key = bellKey(entry.label);
      if (known.has(key)) return false;
      known.add(key);
      return true;
    });
    if (fresh.length === 0) {
      toast("Diese Namen stehen schon am Brett");
      return;
    }
    const rollback = book.addBells(currentKey, fresh);
    // Der Haustyp faehrt mit - falls der Aufruf von vorhin das Netz verpasst hat.
    await describeHouse(
      { buildingType: "MFH", doorbells: fresh },
      `${street?.name ?? ""} ${currentNumber} · ${fresh.length} Klingelschilder`,
      rollback,
    );
  }

  /** Haengen an der Klingel schon Eintraege - beim Server oder gerade erst hier erfasst? */
  function bellUsed(bell: Bell): boolean {
    const facts = book.bellFacts(currentKey, bell);
    return bell.visit_count > 0 || facts.not_home_count + facts.met_count > 0;
  }

  async function removeBell(bell: Bell) {
    if (bellUsed(bell)) {
      toast("An dieser Klingel hängen schon Einträge");
      return;
    }
    book.dropBell(currentKey, bell.label);
    if (bellKey(bell.label) === bellKey(bellLabel)) setBellLabel("");
    if (bell.id === null) {
      // Nur auf dem Geraet: auch aus der Warteschlange nehmen, sonst kaeme es beim Nachsenden zurueck.
      if (streetId && currentNumber) forgetQueuedBell(userId, streetId, currentNumber, bell.label);
      return;
    }
    try {
      const response = await fetchWithTimeout(`/api/doorbells/${bell.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) toast(data.error ?? "Nicht möglich");
      else router.refresh();
    } catch {
      toast("Ohne Verbindung nicht möglich");
    }
  }

  async function renameBell(bell: Bell, label: string, floor: string) {
    if (bell.id === null || !label.trim()) return;
    try {
      const response = await fetchWithTimeout(`/api/doorbells/${bell.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ label: label.trim(), floor: floor.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast(data.error ?? "Nicht möglich");
        return;
      }
      if (bellKey(bellLabel) === bellKey(bell.label)) setBellLabel(label.trim());
      router.refresh();
    } catch {
      toast("Ohne Verbindung nicht möglich");
    }
  }

  /**
   * Tuer sperren oder freigeben - die Klingel oder das ganze Haus. Lokal
   * gilt die Sperre sofort, damit auch ohne Netz niemand weiterklingelt.
   */
  async function setBlocked(target: Bell | "house", blocked: boolean, note = "") {
    if (!streetId || !currentNumber || housesPending) return;
    const bell = target === "house" ? null : target;
    const key = bell ? bellSlot(currentKey, bell.label) : currentKey;
    book.setBlocked(key, blocked);
    setSheet(null);
    setBlockTarget(null);
    const undo = () => book.setBlocked(key, !blocked);

    // Klingeln werden ueber ihren Namen gesperrt - auch eine, die gerade erst
    // (womoeglich ohne Netz) angelegt wurde. So geht die Sperre auch im
    // Funkloch in die Warteschlange, und nie wird versehentlich das ganze Haus gesperrt.
    const outcome = await describeHouse(
      bell ? { blocked, blockedNote: note, bellLabel: bell.label, bellFloor: bell.floor } : { blocked, blockedNote: note },
      `${street?.name ?? ""} ${currentNumber}${bell ? ` · ${bell.label}` : ""} · ${blocked ? "gesperrt" : "Sperre aufgehoben"}`,
      undo,
    );
    // Offline und Fehler melden sich schon selbst.
    if (outcome === "ok") toast(blocked ? (bell ? "Klingel gesperrt" : "Adresse gesperrt") : "Sperre aufgehoben");
  }

  /* ------------------------------ Speichern ------------------------------ */

  async function save(
    outcome: VisitOutcome,
    extra: { reason?: RejectionReason; reasonNote?: string; followUpAt?: string; contactName?: string; contactPhone?: string } = {},
  ): Promise<SaveResult> {
    const bell = activeBell;
    const number = currentNumber;
    const payload = {
      clientRequestId: createVisitRequestId(),
      ownerUserId: userId,
      territoryId,
      streetId,
      houseNumber: number,
      doorbellLabel: bell?.label ?? "",
      doorbellFloor: bell?.floor ?? "",
      outcome,
      reasonId: extra.reason?.id ?? null,
      reasonNote: extra.reasonNote ?? "",
      energyType: outcome === "SALE" ? product : "",
      followUpAt: extra.followUpAt ?? "",
      followUpTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      contactName: extra.contactName ?? "",
      contactPhone: extra.contactPhone ?? "",
      lat: position?.lat ?? null,
      lng: position?.lng ?? null,
    };

    /*
     * Zaehlt sofort und steht sofort in der Zeile - bis der Server den
     * Eintrag selbst kennt, auch ohne Netz. Die Tuer bleibt gewaehlt: wohin
     * es weitergeht, entscheidet man selbst.
     */
    const markDone = () => {
      if (!currentKey) return;
      const base = bell ?? currentHouse ?? { blocked_at: null, not_home_count: 0, met_count: 0 };
      book.countVisit(bell ? bellSlot(currentKey, bell.label) : currentKey, base, {
        outcome,
        reasonLabel: extra.reason?.label ?? null,
        reasonIcon: extra.reason?.icon ?? null,
        at: new Date().toISOString().slice(0, 19).replace("T", " "),
        userId,
      });
    };

    setBusy(true);
    let loggedOut = false;
    try {
      const response = await fetchWithTimeout("/api/visits", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      loggedOut = response.status === 401;
      if (mustQueue(response.status)) throw new Error("merken");
      const data = await response.json();
      if (!response.ok) {
        toast(data.error ?? "Speichern fehlgeschlagen");
        // Meist hat sich an der Tuer etwas geaendert (inzwischen gesperrt,
        // Gebiet uebergeben) - den aktuellen Stand zeigen statt des alten.
        router.refresh();
        return { status: "error" };
      }
      if (data.deleted || data.id === null) {
        toast("Dieser Eintrag wurde bereits zurückgenommen");
        router.refresh();
        return { status: "error" };
      }
      markDone();
      router.refresh();
      return {
        status: "saved",
        id: data.id as number,
        door: { streetId: streetId!, number, label: bell?.label ?? "", notHome: outcome === "NOT_HOME" },
      };
    } catch {
      // Kein Netz: lokal puffern, damit nichts verloren geht.
      const label = [street?.name ?? "", number, bell ? `· ${bell.label}` : "", "·", OUTCOME_LABEL[outcome]]
        .filter(Boolean)
        .join(" ");
      try {
        enqueue(label, payload, { ownerUserId: userId });
      } catch (error) {
        toast(error instanceof Error ? error.message : "Nicht gespeichert");
        return { status: "error" };
      }
      markDone();
      return { status: "queued", loggedOut };
    } finally {
      setBusy(false);
    }
  }

  /** Rueckmeldung nach dem Speichern - mit "Rückgängig", wenn der Server bestaetigt hat. */
  function report(result: SaveResult, text: string) {
    if (result.status === "error") return;
    const base =
      result.status === "saved"
        ? text
        : result.loggedOut
          ? `${text} · ${LOGGED_OUT}`
          : `${text} · offline gemerkt`;
    // Kurzes Summen als Bestaetigung - nur wenn eingeschaltet (Einstellungen -> Mitteilungen).
    buzz();
    // Im Mehrfamilienhaus ist danach keine Klingel gewaehlt: die naechste waehlt man
    // selbst in der Liste. Im Einfamilienhaus bleibt die Tuer gewaehlt.
    if (activeBell) setBellLabel("");
    // Rueckgaengig bleibt auch nach dem Toast erreichbar (Tagesblatt).
    setLastSaved(result.status === "saved" ? { id: result.id, door: result.door, text } : null);
    toast(
      base,
      result.status === "saved"
        ? { action: { label: "Rückgängig", onClick: () => void undo(result.id, result.door) } }
        : {},
    );
  }

  async function undo(id: number, door: SavedDoor) {
    try {
      const response = await fetchWithTimeout(`/api/visits/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        toast(data.error ?? "Nicht möglich");
        return;
      }
      setLastSaved(null);
      toast("Zurückgenommen");
      // Der Eintrag ist weg - die sofortige Zaehlung an der Tuer auch.
      const house = doneKey(door.streetId, door.number);
      book.uncountVisit(door.label ? bellSlot(house, door.label) : house, door.notHome);
      // Zurueck an die Tuer, an der der Fehltipp passiert ist - auch aus einer anderen Strasse.
      if (door.streetId !== streetId && streets.some((s) => s.id === door.streetId)) {
        setStreetId(door.streetId);
        remember("d2d_street", String(door.streetId));
      }
      setHouseNumber(door.number);
      setBellLabel(door.label);
      setInside(Boolean(door.label));
      router.refresh();
    } catch {
      toast("Ohne Verbindung nicht möglich");
    }
  }

  const place = `${street?.name ?? ""} ${currentNumber}${activeBell ? ` · ${activeBell.label}` : ""}`.trim();

  async function notHome() {
    const result = await save("NOT_HOME");
    report(result, `${activeBell ? activeBell.label : `Nr. ${currentNumber}`} nicht da`);
  }

  async function chooseReason(reason: RejectionReason, note: string) {
    const result = await save("MET_NO_SALE", { reason, reasonNote: note });
    if (result.status === "error") return;
    setSheet(null);
    report(result, reason.label);
  }

  async function submitAppointment(values: { slot: string; name: string; phone: string; note: string }) {
    const result = await save("APPOINTMENT", {
      followUpAt: values.slot,
      contactName: values.name,
      contactPhone: values.phone,
      reasonNote: values.note,
    });
    if (result.status === "error") return;
    setSheet(null);
    report(result, `Termin ${slotLabel(values.slot)}`);
    // Mit Rufnummer gleich die Bestaetigung anbieten - auch offline, WhatsApp und SMS senden nach.
    if (values.phone && pref("tourConfirm")) {
      setConfirm({
        place,
        phone: values.phone,
        text: confirmationText({
          contactName: values.name,
          slot: values.slot,
          senderName: sender.name,
          teamName: sender.teamName,
          cardUrl,
        }),
      });
    }
  }

  /**
   * Abschluss: den Vorgang dauerhaft vormerken, dann den Tarifrechner im
   * selben Tipp oeffnen. Erst die Bestaetigung erzeugt den Verkauf.
   */
  function startSale(choice: EnergyType) {
    setProduct(choice);
    remember("d2d_product", choice);
    try {
      beginSaleDraft(
        userId,
        {
          territoryId,
          streetId,
          houseNumber: currentNumber,
          doorbellLabel: activeBell?.label ?? "",
          doorbellFloor: activeBell?.floor ?? "",
          energyType: choice,
          lat: position?.lat ?? null,
          lng: position?.lng ?? null,
        },
        place,
      );
    } catch (error) {
      toast(error instanceof Error ? error.message : "Auftrag konnte nicht vorgemerkt werden");
      return;
    }
    // Ohne "noopener", damit window.open das Fenster liefert - die Verbindung
    // wird gleich danach gekappt.
    const win = window.open(tarifrechnerUrl, "_blank");
    if (win) win.opener = null;
    setSheet(null);
    toast("Auftrag vorgemerkt – danach bestätigen");
    void flush(userId).then((result) => {
      if (result.sent > 0 && navigator.onLine) router.refresh();
    });
    if (!win) window.location.href = tarifrechnerUrl;
  }

  /* ------------------------------- Karte -------------------------------- */

  /*
   * Im Arbeitsmodus auf dem iPad ist die Karte die Hauptflaeche: das Gebiet
   * mit jeder Tuer in ihrem Stand. Gezeichnet werden nur Haeuser mit eigener
   * Lage - geschaetzte Punkte laegen aufeinander. Strassen ganz ohne
   * Hauslage stehen als ein Punkt da, der die Strasse waehlt.
   */
  const wide = useSyncExternalStore(
    onWideChange,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
  /* Liste oder Karte zuerst - je nach Einstellung; "Karte" und "Liste" wechseln jederzeit. */
  const [mapChoice, setMapOpen] = useState<boolean | null>(null);
  const mapOpen = mapChoice ?? prefs.tourView === "map";
  const showMap = mode === "work" && wide && mapOpen;
  const { factsOf, lastOf, typeOf, bellsOf, isBellOpen } = book;
  /** Offene Termine je Tuer - die Karte zeigt ihre Uhrzeit am Haus. */
  const appointmentAt = useMemo(() => {
    const out = new Map<string, string>();
    for (const item of appointments) {
      if (item.follow_up_done_at || item.street_id === null) continue;
      const key = doneKey(item.street_id, item.house_number);
      const before = out.get(key);
      if (!before || item.follow_up_at < before) out.set(key, item.follow_up_at);
    }
    return out;
  }, [appointments]);
  const mapDoors = useMemo<MapDoor[]>(() => {
    if (!showMap) return [];
    const inTerritory = new Set(streetsOfTerritory.map((s) => s.id));
    const states = { factsOf, lastOf, typeOf, bellsOf, isBellOpen };
    const out: MapDoor[] = [];
    for (const house of houseNumbers) {
      if (!inTerritory.has(house.street_id)) continue;
      const spot = spots.get(house.id);
      if (!spot || spot.approx) continue;
      const inStreet = house.street_id === streetId;
      const state = mapState(house, states);
      let info: string | undefined;
      // Nur die Strasse, in der man arbeitet, traegt Nummern - und darunter, was man wissen muss.
      if (inStreet) {
        const key = doneKey(house.street_id, house.number);
        const local = lastOf(key);
        const bells = typeOf(house) === "MFH" ? bellsOf(key, house.id) : [];
        info = doorInfo(
          {
            state,
            type: typeOf(house),
            units: house.units,
            bells: { total: bells.length, open: bells.filter((bell) => isBellOpen(key, bell)).length },
            notHome: factsOf(key, house).not_home_count,
            lastAt: local?.at ?? house.last_visit_at,
            reason: local ? local.reasonLabel : house.last_reason_label,
            appointmentAt: appointmentAt.get(key) ?? null,
            saleAt: local?.outcome === "SALE" ? local.at : house.last_sale_at,
            blockedNote: house.blocked_note,
          },
          now ?? undefined,
        );
      }
      out.push({ id: house.id, point: spot.point, state, label: house.number, inStreet, info: info || undefined });
    }
    return out;
  }, [
    showMap,
    streetsOfTerritory,
    houseNumbers,
    spots,
    streetId,
    factsOf,
    lastOf,
    typeOf,
    bellsOf,
    isBellOpen,
    appointmentAt,
    now,
  ]);
  /** Wie viele Tueren der Strasse in welchem Stand - die Legende zaehlt mit. */
  const legendCounts = useMemo(() => {
    const out: Partial<Record<LegendState, number>> = {};
    for (const door of mapDoors) {
      if (!door.inStreet) continue;
      const state = door.state as LegendState;
      out[state] = (out[state] ?? 0) + 1;
    }
    return out;
  }, [mapDoors]);
  const mapStreets = useMemo<MapStreet[]>(() => {
    if (!showMap) return [];
    const placed = new Set(
      houseNumbers.filter((h) => spots.get(h.id)?.approx === false).map((h) => h.street_id),
    );
    return streetsOfTerritory.flatMap((s): MapStreet[] => {
      if (placed.has(s.id) || s.lat == null || s.lng == null) return [];
      return [{ id: s.id, point: [s.lat, s.lng], state: s.visit_count > 0 ? "active" : "open" }];
    });
  }, [showMap, streetsOfTerritory, houseNumbers, spots]);
  /* Legende als Filter: was ausgeblendet ist, verschwindet von der Karte (die Liste bleibt, wie sie ist). */
  const [hiddenStates, setHiddenStates] = useState<ReadonlySet<LegendState>>(() => new Set());
  const visibleDoors = useMemo(
    () =>
      hiddenStates.size === 0 ? mapDoors : mapDoors.filter((door) => !hiddenStates.has(door.state as LegendState)),
    [mapDoors, hiddenStates],
  );
  const toggleLegend = (state: LegendState) =>
    setHiddenStates((before) => {
      const next = new Set(before);
      if (next.has(state)) next.delete(state);
      else next.add(state);
      return next;
    });
  /* Kollegen an ihrer letzten Tuer - nur wo die Tuer eine eigene Lage hat, nie man selbst. */
  const mapPeople = useMemo<MapPerson[]>(() => {
    if (!showMap || colleagues.length === 0) return [];
    return colleagues.flatMap((person): MapPerson[] => {
      if (person.id === userId) return [];
      const house = houseNumbers.find(
        (h) => h.street_id === person.street_id && h.number === person.house_number,
      );
      const spot = house ? spots.get(house.id) : undefined;
      if (!spot || spot.approx) return [];
      return [{ id: person.id, name: person.name, avatar: person.avatar, paused: person.paused, point: spot.point }];
    });
  }, [showMap, colleagues, userId, houseNumbers, spots]);
  /** Das zuletzt geoeffnete Haus - beim Zurueckkommen mit Ring auf der Karte. */
  const [lastEntered, setLastEntered] = useState<number | null>(null);
  if (currentHouse && currentHouse.id !== lastEntered) setLastEntered(currentHouse.id);

  const mapFocus = useMemo(() => {
    const own = mapDoors.filter((door) => door.inStreet).map((door) => door.point);
    const streetPoint: LatLng[] = street?.lat != null && street.lng != null ? [[street.lat, street.lng]] : [];
    const whole = [...(territory?.area ?? []), ...mapDoors.map((door) => door.point), ...mapStreets.map((s) => s.point)];
    return {
      key: street ? `s${street.id}` : `t${territoryId ?? 0}`,
      points: own.length > 0 ? own : streetPoint.length > 0 ? streetPoint : whole,
    };
  }, [mapDoors, mapStreets, street, territory, territoryId]);

  /* ------------------------------- Ansicht ------------------------------- */

  if (territories.length === 0) {
    return (
      <div className="page-narrow pt-12">
        <PendingSales userId={userId} />
        <EmptyState
          boxed
          icon={<IconMap className="h-6 w-6" />}
          title="Noch kein Gebiet"
          text="Sobald dir ein Gebiet zugeteilt ist, geht es hier los."
        />
      </div>
    );
  }

  const nameOf = (id: number) => faces.get(id)?.name ?? (id === userId ? sender.name : null);

  /** Eine Hausnummer als Zeile: Stand in Worten, ein Mehrfamilienhaus mit seinen Klingeln. */
  function houseRow(house: HouseNumberWithStats): DoorRow {
    const key = doneKey(house.street_id, house.number);
    const facts = book.factsOf(key, house);
    const blocked = Boolean(facts.blocked_at);
    const type = book.typeOf(house);
    const base = {
      key: houseRowKey(house.number),
      lead: house.number,
      sale: house.last_sale_at !== null,
      blocked,
      selected: sameNumber(house.number, currentNumber),
    };
    if (type === "MFH" && !blocked) {
      const bells = book.bellsOf(key, house.id);
      const open = bells.filter((bell) => book.isBellOpen(key, bell)).length;
      const meta = (
        bells.length > 0
          ? [
              `${bells.length} Klingeln`,
              open > 0 ? `${open} offen` : "alle angetroffen",
              house.last_sale_at ? saleText(house.last_sale_at) : null,
            ]
          : ["Noch keine Klingelschilder"]
      )
        .filter(Boolean)
        .join(" · ");
      return {
        ...base,
        title: "Mehrfamilienhaus",
        meta,
        glyph: (
          <span className="glyph glyph-round" aria-hidden="true">
            <IconBuilding className="h-4 w-4" />
          </span>
        ),
        drill: true,
        ariaLabel: `Nr. ${house.number}, Mehrfamilienhaus, ${meta} – Haus öffnen`,
        onClick: () => pickHouse(house.number, true),
      };
    }
    const last = doorLast(house, book.lastOf(key), nameOf);
    const text = doorText(facts, last, house.last_sale_at, house.blocked_by_name);
    const meta = text.meta || (type === "" && house.units > 1 ? `${house.units} Wohneinheiten` : "");
    return {
      ...base,
      title: text.title,
      meta,
      glyph: blocked ? (
        <span className="glyph glyph-round text-danger" aria-hidden="true">
          <IconBan className="h-4 w-4" />
        </span>
      ) : last.outcome ? (
        <OutcomeGlyph outcome={last.outcome} reason={last.reasonIcon} />
      ) : null,
      ariaLabel: [`Nr. ${house.number}`, text.title, meta].filter(Boolean).join(", "),
      onClick: () => pickHouse(house.number),
    };
  }

  /* Die Strasse: filtern statt blaettern - wie "Hausnummer filtern" in den Apps der Netzbetreiber. */
  const needle = houseFilter.replace(/\s+/g, "").toLowerCase();
  const typed = houseFilter.trim();
  const typedKnown = !typed || houses.some((house) => sameNumber(house.number, typed));
  const shownHouses = houses.filter(
    (house) =>
      (!onlyOpen || book.isOpen(house) || sameNumber(house.number, currentNumber)) &&
      (!needle || house.number.replace(/\s+/g, "").toLowerCase().startsWith(needle)),
  );
  /** Von Hand eingegebene Nummer, die (noch) nicht in der Liste steht - sie steht oben, solange sie gewaehlt ist. */
  const typedRow: DoorRow | null =
    currentNumber && !currentHouse && !inBuilding && !housesPending
      ? (() => {
          const text = doorText(houseFacts, doorLast(NO_VISIT, book.lastOf(currentKey), nameOf), null, null);
          return {
            key: houseRowKey(currentNumber),
            lead: currentNumber,
            title: text.title,
            meta: text.meta || "Von Hand eingegeben",
            selected: true,
            ariaLabel: `Nr. ${currentNumber}, ${text.title}`,
            onClick: () => undefined,
          };
        })()
      : null;
  const houseRows = [...(typedRow ? [typedRow] : []), ...shownHouses.map(houseRow)];

  function openTyped() {
    if (!typed) return;
    pickHouse(typed);
    setHouseFilter("");
  }
  function submitHouseFilter() {
    if (shownHouses.length === 1) {
      const [only] = shownHouses;
      pickHouse(only.number, book.typeOf(only) === "MFH");
      setHouseFilter("");
    } else if (!typedKnown) {
      openTyped();
    }
  }

  /* Im Haus: nur seine Klingeln, in der Reihenfolge am Brett. */
  const bellNeedle = bellFilter.trim().toLocaleLowerCase("de-DE");
  /** Filtern lohnt erst bei grossen Brettern - bei kleinen steht kein Schalter da, also gilt er auch nicht. */
  const bigBoard = currentBells.length > 8;
  const onlyOpenBells = onlyOpen && bigBoard;
  const openBells = currentBells.filter((bell) => book.isBellOpen(currentKey, bell)).length;
  const bellRows: DoorRow[] = currentBells
    .map((bell, index) => ({ bell, index }))
    .filter(
      ({ bell }) =>
        (!onlyOpenBells || book.isBellOpen(currentKey, bell) || bellKey(bell.label) === bellKey(bellLabel)) &&
        (!bellNeedle ||
          bell.label.toLocaleLowerCase("de-DE").includes(bellNeedle) ||
          bell.floor.toLocaleLowerCase("de-DE").includes(bellNeedle)),
    )
    .map(({ bell, index }) => {
      const facts = book.bellFacts(currentKey, bell);
      const last = doorLast(bell, book.lastOf(bellSlot(currentKey, bell.label)), nameOf);
      const text = doorText(facts, last, bell.last_sale_at, bell.blocked_by_name);
      const name = bell.floor ? `${bell.label} · ${bell.floor}` : bell.label;
      const status = [text.title, text.meta].filter(Boolean).join(" · ");
      return {
        key: `b:${bellKey(bell.label)}`,
        lead: String(index + 1),
        title: name,
        meta: status,
        sale: bell.last_sale_at !== null || last.outcome === "SALE",
        blocked: Boolean(facts.blocked_at),
        glyph: facts.blocked_at ? (
          <span className="glyph glyph-round text-danger" aria-hidden="true">
            <IconBan className="h-4 w-4" />
          </span>
        ) : last.outcome ? (
          <OutcomeGlyph outcome={last.outcome} reason={last.reasonIcon} />
        ) : null,
        selected: bellKey(bell.label) === bellKey(bellLabel),
        ariaLabel: `Klingel ${index + 1}, ${name}, ${status}`,
        onClick: () => pickBell(bell.label),
      };
    });
  function submitBellFilter() {
    if (bellRows.length === 1) bellRows[0].onClick();
  }

  /** Die gewaehlte Tuer in Worten - fuer die Leiste. */
  const currentSaleAt = (activeBell ? activeBell.last_sale_at : (currentHouse?.last_sale_at ?? null)) ?? null;
  const currentLast = doorLast(
    activeBell ?? currentHouse ?? NO_VISIT,
    book.lastOf(activeBell ? bellSlot(currentKey, activeBell.label) : currentKey),
    nameOf,
  );
  const currentText = doorText(
    { ...doorFacts, blocked_at: doorFacts.blocked_at ?? houseFacts.blocked_at },
    currentLast,
    currentSaleAt,
    activeBell?.blocked_by_name ?? currentHouse?.blocked_by_name ?? null,
  );
  /** Ein frueherer Abschluss steht auch in der Leiste - vielleicht wohnt dort inzwischen jemand anders. */
  const earlierSale = currentSaleAt && currentLast.outcome !== "SALE" ? saleText(currentSaleAt) : null;

  /** Keine offene Tuer mehr: hier wurde ueberall schon jemand angetroffen (oder gesperrt). */
  const streetDone = houses.length > 0 && openHouses.length === 0;
  // Offline gemerkte Tueren von heute zaehlen schon mit - der Server kennt sie erst nach dem Senden.
  const today = new Date().toDateString();
  const queuedToday = pending.filter(
    (entry) => (entry.url ?? "/api/visits") === "/api/visits" && new Date(entry.createdAt).toDateString() === today,
  ).length;
  const next = streetDone && !currentNumber ? pickNextStreet() : null;
  const nextStreet = next?.street ?? null;

  /*
   * Nach einer fertigen Strasse: die naechste mit offenen Tueren - die
   * naechstgelegene ab dem eigenen Standort, sonst ab dieser Strasse, sonst
   * in der Reihenfolge des Gebiets.
   */
  function pickNextStreet(): { street: StreetWithStats; distance: Distance | null } | null {
    const open = streetsOfTerritory.filter((s) => s.id !== streetId && (progress.get(s.id)?.open ?? 0) > 0);
    if (open.length === 0) return null;
    const from: LatLng | null = near?.point ?? (street?.lat != null && street.lng != null ? [street.lat, street.lng] : null);
    if (!from) return { street: open[0], distance: null };
    const distances =
      near && streetDistance ? streetDistance : streetDistances(from, open, houseNumbers, spots, (house) => doorOpen(house));
    const [best] = byDistance(open, (s) => distances.get(s.id)?.meters);
    // Eine Entfernung nennen nur, wenn sie ab dem eigenen Standort gemessen ist.
    return { street: best, distance: near ? (distances.get(best.id) ?? null) : null };
  }

  /*
   * Hinweis auf eine naehere offene Tuer - nur, wenn die gewaehlte weit weg
   * ist (nach der Fahrt ins Gebiet, die Strasse von gestern ist noch
   * eingestellt). Ohne eigene Lage zaehlt die Strasse der Tuer.
   */
  const nearbyHint = (() => {
    if (!near || housesPending) return null;
    const suggestion = unloadedNearby?.distance ?? nearestDoor?.distance;
    if (!suggestion) return null;
    if (!unloadedNearby && nearestDoor?.item.id === currentHouse?.id) return null;
    if (
      dismissedNearby &&
      dismissedNearby.door === currentKey &&
      meters(dismissedNearby.at, near.point) < FAR_FROM_DOOR
    ) {
      return null;
    }
    const reference = currentDistance ?? (streetId ? (streetDistance?.get(streetId) ?? null) : null);
    if (street && (!reference || !worthSuggesting(reference, suggestion, near.accuracy))) return null;
    if (!street && near.accuracy > SUGGEST_ACCURACY) return null;
    const distance = distanceText(suggestion, near.accuracy);

    if (unloadedNearby) {
      const target = unloadedNearby.street;
      return {
        place: target.name,
        distance,
        context: territoryName(target.territory_id),
        route: target.lat != null && target.lng != null ? routeUrl(target.lat, target.lng, "walk") : null,
        go: () => openArea(target),
      };
    }
    const house = nearestDoor!.item;
    const target = streets.find((s) => s.id === house.street_id);
    const spot = spots.get(house.id)!;
    return {
      place: addressOf(house),
      distance,
      context: target && target.territory_id !== territoryId ? territoryName(target.territory_id) : null,
      route: routeUrl(spot.point[0], spot.point[1], "walk"),
      go: () => goToHouse(house),
    };
  })();

  /* Wie weit die gewaehlte Tuer weg ist - steht man davor (oder ist der Standort zu grob dafuer), nichts. */
  const doorDistance =
    prefs.tourDistance && currentDistance && currentDistance.meters >= Math.max(2 * AT_DOOR, accuracy)
      ? `${distanceText(currentDistance, accuracy)} entfernt`
      : null;

  /** Fuer "Nächste offene Tür in meiner Nähe" in der Strassenwahl: wohin, oder warum nicht. */
  const nearbyLine = locating
    ? LOCATION_NOTE.searching
    : near
      ? unloadedNearby
        ? `${territoryName(unloadedNearby.street.territory_id)} · ${distanceText(unloadedNearby.distance, near.accuracy)} – Türen laden`
        : nearestDoor
        ? `${addressOf(nearestDoor.item)} · ${distanceText(nearestDoor.distance, near.accuracy)}`
        : workHouses.some((house) => doorOpen(house))
          ? "Zu den offenen Türen ist keine Lage bekannt"
          : "Keine offene Tür in deinen Gebieten"
      : location.status === "ok"
        ? "Standort zu ungenau"
        : LOCATION_NOTE[location.status];

  /*
   * Nach dem Haustyp fragt die Leiste nur noch, wo die Karte mehrere
   * Wohnungen kennt. Sonst stehen die vier Ergebnisse sofort da - ein Tipp
   * weniger an jeder neuen Tuer; ein Mehrfamilienhaus legt der Knopf
   * neben der Adresse an.
   */
  const askType = currentType === "" && suggestMfh;
  const offerBuilding = currentType === "" && !suggestMfh && !doorLocked;

  /** Was die Ergebnisknoepfe gerade blockiert - in einem Satz. */
  const trayHint: string | null = !street
    ? "Straße wählen"
    : housesPending
      ? "Hausnummern werden geladen"
      : !currentNumber
        ? houses.length === 0
          ? "Hausnummer oben eingeben"
          : streetDone
            ? "Keine offene Tür mehr in dieser Straße"
            : "Haus in der Liste wählen"
        : doorLocked
          ? "Gesperrt – hier nicht klingeln"
          : askType
            ? "Was für ein Haus ist das?"
            : currentType === "MFH" && !inBuilding
              ? "Mehrfamilienhaus"
              : currentType === "MFH" && currentBells.length === 0
                ? "Erst Klingelschilder anlegen"
                : currentType === "MFH" && !activeBell
                  ? "Klingel in der Liste wählen"
                  : null;

  const setupActions: TrayAction[] = !street
    ? [{ label: "Straße wählen", icon: <IconMap className={TRAY_ICON} />, onClick: () => setSheet("street"), primary: true }]
    : housesPending
      ? []
      : !currentNumber
        ? nextStreet
          ? [{ label: `Weiter: ${nextStreet.name}`, icon: <IconMap className={TRAY_ICON} />, onClick: () => chooseStreet(nextStreet.id), primary: true }]
          : []
        : doorLocked
          ? [{ label: "Haus ansehen", icon: <IconHome className={TRAY_ICON} />, onClick: () => setSheet("house") }]
          : askType
            ? [
                { label: "Einfamilienhaus", icon: <IconHome className={TRAY_ICON} />, onClick: () => void chooseType("EFH"), primary: !suggestMfh },
                { label: "Mehrfamilienhaus", icon: <IconBuilding className={TRAY_ICON} />, onClick: () => void chooseType("MFH"), primary: suggestMfh },
              ]
            : currentType === "MFH" && !inBuilding
              ? [{ label: "Haus öffnen", icon: <IconBuilding className={TRAY_ICON} />, onClick: () => pickHouse(currentNumber, true), primary: true }]
              : currentType === "MFH" && currentBells.length === 0
                ? [{ label: "Klingelschilder anlegen", icon: <IconBell className={TRAY_ICON} />, onClick: () => setSheet("house"), primary: true }]
                : [];

  /** Die gewaehlte Tuer ueber den Knoepfen - im Haus erst, wenn eine Klingel gewaehlt ist. */
  const target: TrayTarget | null =
    !currentNumber || housesPending || (inBuilding && !activeBell)
      ? null
      : activeBell
        ? {
            lead: String(currentBells.indexOf(activeBell) + 1),
            title: activeBell.floor ? `${activeBell.label} · ${activeBell.floor}` : activeBell.label,
            meta: [`Nr. ${currentNumber}`, currentText.title, earlierSale, doorDistance].filter(Boolean).join(" · "),
            onInfo: () => setSheet("house"),
          }
        : {
            lead: currentNumber,
            title: `${street?.name ?? ""} ${currentNumber}`.trim(),
            meta: [currentType === "MFH" ? "Mehrfamilienhaus" : currentText.title, earlierSale, doorDistance]
              .filter(Boolean)
              .join(" · "),
            onInfo: () => setSheet("house"),
            onBuilding: offerBuilding ? () => void chooseType("MFH") : undefined,
          };

  const lastLine = (() => {
    const at = currentHouse?.last_visit_at;
    if (!at) return null;
    return `${currentHouse?.last_visit_user ?? "Jemand"}, ${whenLabel(at)}`;
  })();

  const buildingDetail = [
    "Mehrfamilienhaus",
    currentBells.length > 0 ? `${currentBells.length} Klingeln` : null,
    currentHouse?.last_sale_at ? saleText(currentHouse.last_sale_at) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  /** Die Haeuser der Strasse - in der Spalte, auf dem iPad im Arbeitsmodus als Liste ueber der Karte. */
  const streetList = (
    <>
      <DoorFilter
        value={houseFilter}
        onChange={setHouseFilter}
        onSubmit={submitHouseFilter}
        placeholder={houses.length > 0 ? "Nr. filtern" : "Nr. eingeben"}
        label={houses.length > 0 ? "Hausnummer filtern" : "Hausnummer eingeben"}
        onlyOpen={onlyOpen}
        onToggleOpen={() => setOnlyOpen((value) => !value)}
        nearby={{ busy: locating, onClick: () => void goNearby() }}
      />
      <DoorTable
        label="Häuser der Straße"
        info="arbeit.liste"
        columns={["Nr.", "Stand"]}
        count={
          houses.length === 0
            ? undefined
            : streetDone
              ? `Alle ${houses.length} angetroffen`
              : `${openHouses.length} von ${houses.length} offen`
        }
        rows={houseRows}
        empty={houses.length === 0 ? "Keine Hausnummern hinterlegt" : "Keine Hausnummer passt"}
        footer={
          typedKnown ? undefined : (
            <DoorTableAction
              icon={<IconPlus className="h-5 w-5" />}
              label={`Nr. ${typed} öffnen`}
              onClick={openTyped}
            />
          )
        }
      />
    </>
  );

  /** Was an der Tuer nur ab und zu gebraucht wird - hinter einem Knopf. */
  const tools = (
    <TourTools
      dueCount={dueAppointments.length}
      onCard={sender.cardToken ? () => setSheet("card") : undefined}
      onCompare={() => setSheet("compare")}
      onPrices={() => setSheet("prices")}
      inWork={mode === "work"}
    />
  );

  /** iPad im Arbeitsmodus: ein Haus ist offen - die Karte ruht dahinter. */
  const houseScreen = showMap && Boolean(currentNumber);

  /** Aus dem Haus zurueck auf die Karte. */
  function leaveHouse() {
    setInside(false);
    setBellLabel("");
    setHouseNumber("");
    window.scrollTo({ top: 0 });
  }

  // Aufbau je Geraet (Handy, iPad hochkant/quer): globals.css, "Klinken".
  return (
    <div className="tour" data-map={showMap ? (houseScreen ? "house" : "map") : undefined}>
      {showMap && (
        <TourMap
          area={territory?.area ?? null}
          doors={visibleDoors}
          streets={mapStreets}
          people={mapPeople}
          focus={mapFocus}
          hidden={houseScreen}
          lastId={lastEntered}
          onEnter={(id) => {
            const house = houseNumbers.find((h) => h.id === id);
            if (house) goToHouse(house);
          }}
          onPickStreet={(id) => {
            const target = streets.find((s) => s.id === id);
            if (target) setTerritoryId(target.territory_id);
            chooseStreet(id);
          }}
        >
          <MapOverlay
            territory={territory?.name ?? ""}
            street={street?.name ?? null}
            open={openHouses.length}
            total={houses.length}
            onStreet={() => setSheet("street")}
            hiddenStates={hiddenStates}
            counts={legendCounts}
            onToggleState={toggleLegend}
            appointment={
              dueAppointments[0]
                ? {
                    label: `${slotLabel(dueAppointments[0].follow_up_at, now ?? undefined)} · ${[dueAppointments[0].street_name, dueAppointments[0].house_number].filter(Boolean).join(" ")}`,
                    onClick: () => goToAppointment(dueAppointments[0]),
                  }
                : null
            }
            online={online}
            pendingCount={pending.length}
            onDay={() => setSheet("day")}
            tools={tools}
            next={
              housesPending
                ? null
                : nextStreet
                  ? {
                      label: `Weiter: ${nextStreet.name}`,
                      icon: "street",
                      onClick: () => chooseStreet(nextStreet.id),
                    }
                  : {
                      label: "Nächste offene Tür",
                      icon: "nearby",
                      busy: locating,
                      onClick: () => void goNearby(),
                    }
            }
            onList={() => {
              setMapOpen(false);
              window.scrollTo({ top: 0 });
            }}
          />
        </TourMap>
      )}
      {(!showMap || houseScreen) && (
        <div className="tour-grid">
          <div className="tour-head">
            {houseScreen ? (
              <HouseHeader
                street={street?.name ?? ""}
                number={currentNumber}
                detail={currentType === "MFH" ? buildingDetail : currentType === "EFH" ? "Einfamilienhaus" : ""}
                onBack={leaveHouse}
                onEdit={() => setSheet("house")}
                online={online}
                pendingCount={pending.length}
                onDay={() => setSheet("day")}
                tools={tools}
              />
            ) : inBuilding ? (
              <BuildingHeader
                street={street?.name ?? ""}
                number={currentNumber}
                detail={buildingDetail}
                pendingCount={pending.length}
                online={online}
                onBack={leaveBuilding}
                onEdit={() => setSheet("house")}
                onDay={() => setSheet("day")}
                dueCount={dueAppointments.length}
                onCard={sender.cardToken ? () => setSheet("card") : undefined}
                onCompare={() => setSheet("compare")}
                onPrices={() => setSheet("prices")}
                inWork={mode === "work"}
              />
            ) : (
              <TourHeader
                street={street}
                territory={territory}
                todayDoors={(todayTotals.doors ?? 0) + queuedToday}
                dueCount={dueAppointments.length}
                pendingCount={pending.length}
                online={online}
                onStreet={() => setSheet("street")}
                onDay={() => setSheet("day")}
                onCard={sender.cardToken ? () => setSheet("card") : undefined}
                onCompare={() => setSheet("compare")}
                onPrices={() => setSheet("prices")}
                onMap={mode === "work" && wide ? () => setMapOpen(true) : undefined}
                progress={street && !housesPending && houses.length > 0 ? `${openHouses.length} von ${houses.length} offen` : null}
                inWork={mode === "work"}
              />
            )}
          </div>

          {/* Im Daumenbereich - wo genau, regelt globals.css je Geraet. */}
          <OutcomeTray
            disabled={busy}
            target={target}
            hint={trayHint}
            setupActions={setupActions}
            onNotHome={() => void notHome()}
            onMet={() => setSheet("reason")}
            onAppointment={() => setSheet("appointment")}
            onSale={() => setSheet("sale")}
          />

          <div className="tour-lists space-y-4">
            {!inBuilding && !houseScreen && prefs.tourAppointments && (
              <TourAppointments appointments={dueAppointments} now={now} onPick={goToAppointment} />
            )}

            {!inBuilding && !houseScreen && nearbyHint && prefs.tourNearbyHint && (
              <TourNearby
                place={nearbyHint.place}
                distance={nearbyHint.distance}
                context={nearbyHint.context}
                route={nearbyHint.route}
                onGo={nearbyHint.go}
                onDismiss={() => near && setDismissedNearby({ at: near.point, door: currentKey })}
              />
            )}

            <PendingSales userId={userId} />

            {inBuilding ? (
              <>
                {bigBoard && (
                  <DoorFilter
                    value={bellFilter}
                    onChange={setBellFilter}
                    onSubmit={submitBellFilter}
                    placeholder="Name filtern"
                    label="Klingel nach Name oder Etage filtern"
                    onlyOpen={onlyOpen}
                    onToggleOpen={() => setOnlyOpen((value) => !value)}
                  />
                )}
                <DoorTable
                  label="Klingeln"
                  info="arbeit.klingeln"
                  columns={["Nr.", "Klingel"]}
                  count={currentBells.length > 0 ? `${openBells} von ${currentBells.length} offen` : undefined}
                  rows={bellRows}
                  empty={currentBells.length === 0 ? "Noch keine Klingelschilder" : "Keine Klingel passt"}
                  footer={
                    <DoorTableAction
                      icon={<IconPlus className="h-5 w-5" />}
                      label="Klingelschilder anlegen"
                      onClick={() => setSheet("house")}
                    />
                  }
                />
              </>
            ) : housesPending ? (
              <p className="py-8 text-center text-subhead text-muted" role="status">
                {pendingText}
              </p>
            ) : houseScreen ? (
              <HouseFacts
                status={currentText.title}
                who={currentText.meta}
                attempts={houseFacts.not_home_count}
                route={
                  currentHouse?.lat != null && currentHouse?.lng != null
                    ? routeUrl(currentHouse.lat, currentHouse.lng, "walk")
                    : null
                }
              />
            ) : street ? (
              streetList
            ) : null}
            <div className="tray-space" aria-hidden="true" />
          </div>
        </div>
      )}

      {sheet === "houses" && street && (
        <Sheet title={street.name} subtitle={territory?.name} onClose={() => setSheet(null)} width="lg">
          <div className="space-y-4">{streetList}</div>
        </Sheet>
      )}
      {sheet === "street" && (
        <StreetSheet
          territories={territories}
          territoryId={territoryId}
          streets={streetsOfTerritory}
          streetId={streetId}
          progress={progress}
          distances={streetDistance}
          territoryDistances={territoryDistance}
          accuracy={accuracy}
          order={streetOrder}
          onOrder={(order) => {
            setStreetOrder(order);
            remember("d2d_street_order", order);
          }}
          nearby={{ line: nearbyLine, busy: locating }}
          onNearby={() => void goNearby()}
          onTerritory={(id) => {
            setTerritoryId(id);
            // Sonst stuende die Strasse eines anderen Gebiets unter dem neuen Namen.
            chooseStreet(entryStreet(id));
          }}
          onPick={(id) => {
            chooseStreet(id);
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "reason" && (
        <ReasonSheet
          place={place}
          reasons={reasons}
          busy={busy}
          onPick={(reason, note) => void chooseReason(reason, note)}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "appointment" && (
        <AppointmentSheet
          place={place}
          contact={activeBell && !isNumberedLabel(activeBell.label) ? activeBell.label : ""}
          now={now}
          busy={busy}
          onSubmit={(values) => void submitAppointment(values)}
          onClose={() => setSheet(null)}
        />
      )}
      {confirm && (
        <ConfirmSheet place={confirm.place} phone={confirm.phone} text={confirm.text} onClose={() => setConfirm(null)} />
      )}
      {sheet === "card" && sender.cardToken && (
        <CardQrSheet
          token={sender.cardToken}
          name={sender.name}
          avatar={team.find((member) => member.id === userId)?.avatar || null}
          teamName={sender.teamName}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "sale" && (
        <SaleSheet
          place={place}
          product={product}
          busy={busy}
          onPick={startSale}
          onCompare={() => setSheet("compare")}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "prices" && (
        <PriceStory initialSparte={product === "GAS" ? "GAS" : "STROM"} onClose={() => setSheet(null)} />
      )}
      {sheet === "compare" && (
        <TariffComparison
          layout="sheet"
          tariffs={compareTariffs}
          places={[]}
          context={{
            plz: territory?.postal_code ?? "",
            label: currentNumber ? place : territory?.name ?? "",
            place: territory ? comparePlace(territory.provider, territory.name) : null,
            contracts: territory?.contracts,
          }}
          initialSparte={product === "GAS" ? "GAS" : "STROM"}
          onClose={() => setSheet(null)}
          // Erst mit gewaehlter Tuer: der Auftrag gehoert zu einer Adresse.
          onStartSale={
            trayHint === null && !busy
              ? (sparte) => {
                  setProduct(sparte);
                  setSheet("sale");
                }
              : undefined
          }
        />
      )}
      {sheet === "house" && currentNumber && !housesPending && (
        <HouseSheet
          title={`${street?.name ?? ""} ${currentNumber}`}
          type={currentType}
          units={currentHouse?.units ?? 0}
          bells={currentBells.map((bell) => ({
            bell,
            used: bellUsed(bell),
            blocked: Boolean(book.bellFacts(currentKey, bell).blocked_at),
          }))}
          lastLine={lastLine}
          lastSaleAt={currentHouse?.last_sale_at ?? null}
          attempts={houseFacts.not_home_count}
          blocked={Boolean(houseFacts.blocked_at)}
          blockedBy={currentHouse?.blocked_by_name ?? null}
          canUnblock={canUnblock}
          route={currentHouse?.lat != null && currentHouse?.lng != null ? routeUrl(currentHouse.lat, currentHouse.lng, "walk") : null}
          busy={busy}
          onType={(type) => void chooseType(type)}
          onAddBells={(entries) => void addBells(entries)}
          onAddCount={(count) => void addBells(numberedBells(count, currentBells.map((bell) => bell.label)))}
          onRename={(bell, label, floor) => void renameBell(bell, label, floor)}
          onRemoveBell={(bell) => void removeBell(bell)}
          onBlockBell={(bell) => {
            setBlockTarget(bell);
            setSheet("block");
          }}
          onUnblockBell={(bell) => void setBlocked(bell, false)}
          onBlock={() => {
            setBlockTarget("house");
            setSheet("block");
          }}
          onUnblock={() => void setBlocked("house", false)}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "block" && blockTarget && (
        <BlockSheet
          target={blockTarget === "house" ? `${street?.name ?? ""} ${currentNumber}` : `„${blockTarget.label}“`}
          busy={busy}
          onConfirm={(note) => void setBlocked(blockTarget, true, note)}
          onClose={() => {
            setSheet(null);
            setBlockTarget(null);
          }}
        />
      )}
      {sheet === "day" && (
        <DaySheet
          totals={todayTotals}
          pending={pending}
          online={online}
          recent={recent}
          last={
            lastSaved
              ? {
                  text: lastSaved.text,
                  onUndo: () => {
                    setSheet(null);
                    void undo(lastSaved.id, lastSaved.door);
                  },
                }
              : null
          }
          onSend={() => void sendNow()}
          onDiscard={(localId) => {
            if (!discardQueued(localId)) toast("Eintrag konnte nicht entfernt werden");
          }}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  );
}
