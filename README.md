# Ridens Eğitim Oyunu – bildirim servisi
Netlify sitesi `ridens-egitim-bildirim`. Telefon bildirimlerini (web push) gönderir.
- `notify` (POST): düello olayları ve "bildirimler açık" testi
- `daily` 12:30 TR, `evening` 19:00 TR (Pzt–Cmt), `weekly` 09:00 TR
Anahtarlar Netlify ortam değişkenlerinde (VAPID_PUBLIC, VAPID_PRIVATE); abonelikler Firebase `scores/__push`.
