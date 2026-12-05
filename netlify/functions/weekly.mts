import type { Config } from "@netlify/functions";
import { dbGet, allSubs, sendMany, gainRows, monthKey, monthPrev, monthLabel, trParts } from "../../lib/core.mjs";

/* Her gün 09:00 TR (06:00 UTC) çalışır: Pazartesi haftanın sıralaması; ayın ilk iş günü önceki ayın birincisi */
export default async (req: Request) => {
  const p = trParts(); if (p.dow === 0) return;
  const remote = (await dbGet("/scores")) || {};
  const subs = allSubs(remote.__push);
  const firstWorkday = p.d === 1 || (p.d === 2 && p.dow === 1);
  if (firstWorkday) {
    const key = monthPrev(monthKey()); const rows = gainRows(remote, key);
    if (rows[0] && rows[0].gain > 0) {
      await sendMany(subs, () => ({ title: "🏆 " + monthLabel(key) + " birincisi: " + rows[0].n, body: "+" + rows[0].gain + " puanla ayın birincisi oldu, tebrikler! Yeni ay başladı, herkes sıfırdan yarışıyor.", tag: "ay" }));
      return;
    }
  }
  if (p.dow === 1) {
    const rows = gainRows(remote, monthKey()).filter((r) => r.gain > 0).slice(0, 3);
    const body = rows.length ? rows.map((r, i) => ["🥇", "🥈", "🥉"][i] + " " + r.n + " +" + r.gain).join("  ") : "Bu ay henüz kimse puan kazanmadı — ilk sen ol!";
    await sendMany(subs, () => ({ title: "📊 " + monthLabel(monthKey()) + " sıralaması", body, tag: "hafta" }));
  }
};
export const config: Config = { schedule: "0 6 * * *" };
