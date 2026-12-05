import type { Context } from "@netlify/functions";
import { dbGet, dbPut, subsOf, send, safeKey } from "../../lib/core.mjs";

/* İstemci düello olayında ya da bildirim açınca çağırır. Metin istemciden alınmaz; kayıt Firebase'den okunur. */
export default async (req: Request, context: Context) => {
  if (req.method !== "POST") return new Response("ok");
  let b: any = {};
  try { b = JSON.parse(await req.text()); } catch (e) { return new Response("bad", { status: 400 }); }
  const push = (await dbGet("/scores/__push")) || {};
  if (b.t === "test" && typeof b.u === "string" && typeof b.h === "string") {
    const tg = subsOf(push, b.u).find((x) => x.h === b.h);
    if (tg) await send(tg, { title: "🔔 Bildirimler açık!", body: "Düello, günün soruları ve sıralama haberleri artık telefonuna gelecek.", tag: "test" });
    return new Response("ok");
  }
  if (b.t === "duel" && typeof b.id === "string" && /^[a-z0-9]{6,24}$/.test(b.id)) {
    const d = await dbGet("/scores/__duels/" + b.id);
    if (!d || !d.a || !d.b) return new Response("ok");
    const stage = d.sb == null ? "new" : "done";
    const flag = "/scores/__push/_sent/" + b.id + "_" + stage;
    if (await dbGet(flag)) return new Response("ok");
    await dbPut(flag, Date.now());
    if (stage === "new") {
      for (const tg of subsOf(push, d.b)) await send(tg, { title: "⚔️ " + d.a + " sana meydan okudu!", body: "Aynı 5 soru. 3 gün içinde oynamazsan hükmen kaybedersin.", tag: "duel-" + b.id });
    } else {
      const res = d.sa > d.sb ? "🏆 Kazandın!" : d.sa < d.sb ? "Bu sefer kaybettin." : "🤝 Berabere!";
      for (const tg of subsOf(push, d.a)) await send(tg, { title: "⚔️ " + d.b + " düelloyu oynadı", body: res + " Sen " + d.sa + " – " + d.sb + " " + d.b + ". Puanını almak için uygulamayı aç.", tag: "duel-" + b.id });
    }
  }
  return new Response("ok");
};
