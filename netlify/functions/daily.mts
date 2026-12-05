import type { Config } from "@netlify/functions";
import { dbGet, allSubs, sendMany, trDay, trParts } from "../../lib/core.mjs";

/* Pzt–Cmt 12:30 TR (09:30 UTC): bugün Günün 5 Sorusu'nu çözmemiş olanlara hatırlatma */
export default async (req: Request) => {
  if (trParts().dow === 0) return;
  const remote = (await dbGet("/scores")) || {};
  const today = trDay();
  const n = await sendMany(allSubs(remote.__push), (t) => {
    const r = remote[t.key]; if (r && r.dy === today) return null;
    const s = (r && r.ds) || 0, y = trDay(Date.now() - 86400e3);
    const alive = r && r.dy === y && s >= 2;
    return { title: "📅 Günün 5 Sorusu hazır", body: alive ? "🔥 " + s + " günlük serin var — bugün de çöz, bozulmasın!" : "2 dakikanı ayır, bugünkü 5 soruyu çöz ve puanını al.", tag: "gunluk" };
  });
  console.log("daily gönderilen", n);
};
export const config: Config = { schedule: "30 9 * * 1-6" };
