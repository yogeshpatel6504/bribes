import type { Report } from "./types";

type Seed = Omit<Report, "same" | "verified" | "goal" | "raised" | "atts">;

const SEED: Seed[] = [
  { id: "1", ref: "BR-2026-000101", state: "Gujarat", city: "Ahmedabad", area: "Naranpura, Sub-Registrar office", dept: "Sub-Registrar / property registration", service: "Flat registration", amount: 12000, month: "2026-05", delay: "4 visits in 3 weeks", outcome: "paid", story: "The file was returned three times for tiny corrections. An agent sitting outside quoted a fixed rate and the same file cleared the next morning.", ts: 1748000000000, demo: true },
  { id: "2", ref: "BR-2026-000102", state: "Gujarat", city: "Surat", area: "Katargam RTO", dept: "Regional Transport Office (RTO)", service: "Learner's licence slot", amount: 1500, month: "2026-04", delay: "2 visits", outcome: "refused-got", story: "A tout at the gate offered a same-day slot. I refused, applied online again and got a date eleven days later.", ts: 1746000000000, demo: true },
  { id: "3", ref: "BR-2026-000103", state: "Maharashtra", city: "Pune", area: "Kothrud ward office", dept: "Municipal corporation or nagar palika", service: "Shop licence renewal", amount: 3000, month: "2026-06", delay: "5 weeks", outcome: "paid", story: "Renewal is supposed to be a counter job. The clerk kept the file pending until a fee was settled.", ts: 1750000000000, demo: true },
  { id: "4", ref: "BR-2026-000104", state: "Uttar Pradesh", city: "Lucknow", area: "Gomti Nagar police station", dept: "Police", service: "Police verification for passport", amount: 2000, month: "2026-03", delay: "3 weeks", outcome: "asked", story: "Verification was pending until a payment was suggested at the door. I complained to the passport office instead and it cleared.", ts: 1743000000000, demo: true },
  { id: "5", ref: "BR-2026-000105", state: "Karnataka", city: "Bengaluru", area: "Jayanagar, BESCOM office", dept: "Electricity board", service: "New meter connection", amount: 4500, month: "2026-05", delay: "6 weeks", outcome: "paid", story: "The inspection was scheduled twice and skipped twice. It happened the day after money changed hands at the site.", ts: 1747000000000, demo: true },
  { id: "6", ref: "BR-2026-000106", state: "Gujarat", city: "Ahmedabad", area: "Vastrapur, Mamlatdar office", dept: "Revenue and land records", service: "Income certificate", amount: 800, month: "2026-06", delay: "2 weeks", outcome: "refused-denied", story: "I refused and was told to come back after a month. The certificate is still not issued.", ts: 1751000000000, demo: true },
  { id: "7", ref: "BR-2026-000107", state: "Delhi", city: "Delhi", area: "Rohini district court complex", dept: "Courts and judiciary", service: "Certified copy of an order", amount: 600, month: "2026-02", delay: "9 days", outcome: "paid", story: "The copy was ready but not handed over until an extra amount was paid at the counter.", ts: 1740000000000, demo: true },
  { id: "8", ref: "BR-2026-000108", state: "Tamil Nadu", city: "Chennai", area: "Ambattur, government hospital", dept: "Government hospital or health", service: "Birth certificate copy", amount: 500, month: "2026-04", delay: "3 visits", outcome: "paid", story: "The record was said to be untraceable each time until a payment was made to the record room staff.", ts: 1745000000000, demo: true },
];

const SEED_SAME: Record<string, number> = { "1": 14, "2": 3, "3": 9, "4": 22, "5": 6, "6": 11, "7": 4, "8": 7 };

/* Only a report a moderator has checked can raise money. The rest show a locked fund. */
const SEED_FUND: Record<string, { verified: boolean; goal: number; raised: number }> = {
  "1": { verified: true, goal: 6000, raised: 2350 },
  "3": { verified: true, goal: 6000, raised: 0 },
  "4": { verified: true, goal: 6000, raised: 4900 },
  "6": { verified: true, goal: 3000, raised: 410 },
};

export function freshSeed(): Report[] {
  return SEED.map((r) => {
    const fund = SEED_FUND[r.id];
    return {
      ...r,
      same: SEED_SAME[r.id] ?? 0,
      verified: !!fund?.verified,
      goal: fund?.goal ?? 0,
      raised: fund?.raised ?? 0,
      atts: 0,
    };
  });
}
