import { getDb } from "./db";
import { achievementsFor, dailyGoalsFor, type Achievement, type AchievementStats, type DailyGoal, type LevelTotals } from "./levels";
import { berlinDayBounds } from "./format";
import { totals as dayTotals } from "./queries";

/*
 * Erfolge aus der Datenbank: Abzeichen und Tagesziele. XP und Level gibt es
 * nicht mehr - den Aufstieg zeigt die Karriereleiter.
 */

export interface LevelDashboard {
  totals: LevelTotals;
  goals: DailyGoal[];
  achievements: Achievement[];
}

// Berliner Tagesgrenzen stehen in format.ts - die Rangliste rechnet mit denselben.
export { berlinDayBounds };

function userTotals(teamId: number, userId: number): LevelTotals {
  // Aus den Tagessummen. Der JOIN prueft die Mitgliedschaft auch dann, wenn die Person noch keine Besuche hat.
  const row = getDb().prepare(`
    SELECT COALESCE(SUM(d.doors), 0) AS doors, COALESCE(SUM(d.met), 0) AS met,
           COALESCE(SUM(d.appointments), 0) AS appointments, COALESCE(SUM(d.sales), 0) AS sales
      FROM users u
      LEFT JOIN visit_days d ON d.team_id = u.team_id AND d.user_id = u.id
     WHERE u.team_id = ? AND u.id = ?
     GROUP BY u.id
  `).get(teamId, userId) as LevelTotals | undefined;
  if (!row) throw new Error("Die Person gehört nicht zu diesem Team.");
  return row;
}

/** Produktfortschritt und Beständigkeit aus denselben gültigen Besuchen wie die Zahlen. */
function achievementStats(teamId: number, userId: number, totals: LevelTotals): AchievementStats {
  const db = getDb();
  // Eine Zeile je Berliner Tag mit Tueren: aktive Tage, Tage mit Abschluss, bester Tag.
  const days = db.prepare(`SELECT
    COALESCE(SUM(strom_sales), 0) AS stromSales,
    COALESCE(SUM(gas_sales), 0) AS gasSales,
    COALESCE(SUM(dual_sales), 0) AS dualSales,
    COUNT(*) AS activeDays,
    COALESCE(SUM(sales > 0), 0) AS saleDays,
    COALESCE(MAX(sales), 0) AS bestDaySales
    FROM visit_days WHERE team_id = ? AND user_id = ?`).get(teamId, userId) as Pick<
    AchievementStats,
    "stromSales" | "gasSales" | "dualSales" | "activeDays" | "saleDays" | "bestDaySales"
  >;
  // Erledigte Termine zaehlen fuer den, dem der Termin gehoert (auch nach einer
  // Gebietsuebergabe) - der hakt ihn ab, nicht wer ihn einst vereinbart hat.
  const { completedAppointments } = db.prepare(`SELECT COUNT(*) AS completedAppointments FROM visits
    WHERE +team_id = ? AND outcome = 'APPOINTMENT' AND follow_up_done_at IS NOT NULL
      AND COALESCE(follow_up_user_id, user_id) = ?`).get(teamId, userId) as Pick<AchievementStats, "completedAppointments">;
  return { ...totals, ...days, completedAppointments };
}

export function getLevelDashboard(teamId: number, userId: number, now = new Date()): LevelDashboard {
  const db = getDb();
  return db.transaction(() => {
    const totals = userTotals(teamId, userId);
    const { start, end } = berlinDayBounds(now);
    // Heute ist ein ganzer Berliner Tag - eine Zeile der Tagessummen.
    const { doors, met, appointments, sales } = dayTotals(teamId, { userId, since: start, until: end });
    return {
      totals,
      goals: dailyGoalsFor({ doors, met, appointments, sales }),
      achievements: achievementsFor(achievementStats(teamId, userId, totals)),
    };
  })();
}
