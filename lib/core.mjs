import webpush from "web-push";
export const DB = "https://ridensedu-default-rtdb.europe-west1.firebasedatabase.app";
export const APP = "https://mehmetdikmen-commits.github.io/ridens-egitim/index.html";
const TR = 3 * 3600e3;
const env = (k) => (globalThis.Netlify ? Netlify.env.get(k) : process.env[k]);
let ready = false;
function init() {
  if (ready) return;
  webpush.setVapidDetails("https://mehmetdikmen-commits.github.io/ridens-egitim/", env("VAPID_PUBLIC"), env("VAPID_PRIVATE"));
  ready = true;
}
export const safeKey = (n) => encodeURIComponent(n).replace(/[.#$\[\]\/]/g, "_");
export async function dbGet(path) { const r = await fetch(DB + path + ".json"); return r.ok ? r.json() : null; }
export async function dbPut(path, v) { const r = await fetch(DB + path + ".json", { method: "PUT", body: JSON.stringify(v) }); return r.ok; }
export async function dbDel(path) { await fetch(DB + path + ".json", { method: "DELETE" }); }
export function trParts(ts = Date.now()) { const d = new Date(ts + TR); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), dow: d.getUTCDay() }; }
export function trDay(ts = Date.now()) { const p = trParts(ts); return p.y + "-" + String(p.m).padStart(2, "0") + "-" + String(p.d).padStart(2, "0"); }
export function monthKey(ts = Date.now()) { const p = trParts(ts); return p.y + "-" + String(p.m).padStart(2, "0"); }
export function monthPrev(key) { let [y, m] = key.split("-").map(Number); m--; if (m < 1) { m = 12; y--; } return y + "-" + String(m).padStart(2, "0"); }
export function monthEnd(key) { const [y, m] = key.split("-").map(Number); return Date.UTC(y, m, 1) - TR; }
export function monthLabel(key) { const [y, m] = key.split("-").map(Number); return ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"][m - 1] + " " + y; }
/* Uygulamadaki monthGainRows ile aynı mantık */
export function gainRows(remote, key) {
  const end = monthEnd(key), start = monthEnd(monthPrev(key)), snaps = remote.__snaps || {}, resets = remote.__resets || {}, out = [];
  const names = new Set();
  Object.keys(remote).forEach((k) => { if (!k.startsWith("__") && remote[k] && remote[k].n) names.add(k); });
  Object.keys(snaps).forEach((k) => names.add(k));
  names.forEach((k) => {
    const cands = [];
    if (remote[k] && remote[k].n) cands.push(remote[k]);
    Object.values(snaps[k] || {}).forEach((v) => { if (v && v.n) cands.push(v); });
    const rt = (resets[k] && resets[k].t) || 0;
    const at = (lim) => cands.filter((c) => (c.ts || 0) < lim && !(rt && rt < lim && (c.ts || 0) < rt)).sort((a, b) => (b.ts || 0) - (a.ts || 0))[0];
    const e = at(end); if (!e || !(e.total > 0)) return;
    const s = at(start);
    out.push({ n: e.n, total: e.total, gain: Math.max(0, e.total - (s ? s.total || 0 : 0)) });
  });
  return out.sort((a, b) => b.gain - a.gain || b.total - a.total || a.n.localeCompare(b.n));
}
/* subs: remote.__push = { <safeKey(ad)>: { <hash>: {n, sub, ts} } } */
export function subsOf(push, name) { const o = (push || {})[safeKey(name)] || {}; return Object.entries(o).filter(([, v]) => v && v.sub && v.sub.endpoint).map(([h, v]) => ({ h, name, sub: v.sub })); }
export function allSubs(push) { const out = []; Object.entries(push || {}).forEach(([k, o]) => { if (k.startsWith("_")) return; Object.entries(o || {}).forEach(([h, v]) => { if (v && v.sub && v.sub.endpoint) out.push({ h, key: k, name: v.n || decodeURIComponent(k), sub: v.sub }); }); }); return out; }
export async function send(target, msg) {
  init();
  const payload = JSON.stringify({ title: msg.title, body: msg.body, tag: msg.tag || "ridens", url: msg.url || APP });
  try { await webpush.sendNotification(target.sub, payload, { TTL: msg.ttl || 12 * 3600, urgency: "normal" }); return true; }
  catch (e) {
    if (e && (e.statusCode === 404 || e.statusCode === 410)) await dbDel("/scores/__push/" + (target.key || safeKey(target.name)) + "/" + target.h);
    else console.log("push hata", target.name, e && e.statusCode, e && e.body);
    return false;
  }
}
export async function sendMany(targets, msgFn) { const rs = await Promise.all(targets.map((t) => { const m = msgFn(t); return m ? send(t, m) : false; })); return rs.filter(Boolean).length; }
