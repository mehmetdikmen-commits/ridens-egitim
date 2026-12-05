import type { Config } from "@netlify/functions";
import { dbGet, allSubs, sendMany, trDay, trParts } from "../../lib/core.mjs";

/* Pzt–Cmt 19:00 TR (16:00 UTC): serisi bu gece bozulacaklara ve düellosu yarın bitenlere uyarı */
export default async (req: Request) => {
  if (trParts().dow === 0) return;
  const remote = (await dbGet("/scores")) || {};
  const today = trDay(), y = trDay(Date.now() - 86400e3), now = Date.now();
  const duels = Object.values(remote.__duels || {}).filter((d: any) => d && d.sb == null && !d.ff && now - (d.ta || 0) < 3 * 86400e3 && now - (d.ta || 0) > 2 * 86400e3) as any[];
  const n = await sendMany(allSubs(remote.__push), (t) => {
    const r = remote[t.key];
    const du = duels.find((d) => d.b === t.name);
    if (du) return { title: "⚔️ Düellon bitmek üzere", body: du.a + " cevap bekliyor. Oynamazsan hükmen kaybedersin.", tag: "duel-" + du.id };
    if (r && r.dy === y && (r.ds || 0) >= 3) return { title: "🔥 " + r.ds + " günlük serin bu gece bozulacak", body: "Günün 5 Sorusu'nu çöz, serin devam etsin.", tag: "gunluk" };
    return null;
  });
  console.log("evening gönderilen", n);
};
export const config: Config = { schedule: "0 16 * * 1-6" };
