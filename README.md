# Bot WhatsApp Baileys v3

Bot WhatsApp dengan fitur AI, leaderboard, sticker, dan sistem poin otomatis. Siap deploy ke Render.

## Struktur yang akan di-push ke GitHub

- index.js (file utama)
- package.json & package-lock.json
- folder commands/ (semua command custom)
- folder database/ (hanya db.js, tanpa bot.db)
- folder events/ (event handler)
- folder image/ (gambar statis)
- .gitignore (agar file sensitif tidak ikut ke repo)
- README.md (file ini)

## Cara Deploy ke Render

1. Fork/clone repo ini ke akun GitHub Anda.
2. Buat Environment Variable di dashboard Render (misal: GEMINI_API_KEY).
3. Deploy repo ke Render, Render akan otomatis install dependencies dari package.json.
4. Bot siap dijalankan!

## Catatan Penting
- Jangan upload file .env, auth/, atau database/bot.db ke repo publik.
- Untuk data permanen, gunakan database eksternal jika perlu.
