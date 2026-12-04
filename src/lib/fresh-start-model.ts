/** Was "Startklar machen" loeschen wuerde - geteilt von Server und Seite. */
export interface FreshStartCounts {
  territories: number;
  visits: number;
  sales: number;
  appointments: number;
  customers: number;
  drafts: number;
  posts: number;
  shifts: number;
  messages: number;
}

/** Muss zum Bestaetigen eingetippt werden. */
export const FRESH_START_PHRASE = "LÖSCHEN";
