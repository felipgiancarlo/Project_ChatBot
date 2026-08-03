# Nara — Ruang untuk berpikir jernih

Nara adalah chatbot AI berbahasa Indonesia dengan use case **refleksi ringan dan personal productivity**. Ia memakai gaya hangat, singkat, dan praktis untuk membantu pengguna melakukan check-in, mengurai rasa kewalahan, dan mengubah tugas besar menjadi langkah kecil.

## Fitur kreatif
- **Memory lokal:** nama, suasana hati, dan riwayat chat tersimpan di browser.
- **Mode demo:** langsung merespons dengan intent matching lokal tanpa API key.
- **Mode LLM:** bila `OPENAI_API_KEY` tersedia, server meneruskan percakapan ke model OpenAI.
- **Parameter:** `temperature 0.7`, maksimal `350` token, konteks 10 pesan terakhir.
- **Safety boundary:** tidak mendiagnosis; memberi arahan untuk mencari bantuan profesional saat diperlukan.
- **Ruang aktivitas:** check-in harian, fokus 25 menit, dan reset singkat.

## Menjalankan
```powershell
node server.js
```
Buka `http://localhost:3000`.

Untuk mode LLM:
```powershell
$env:OPENAI_API_KEY="sk-..."
$env:OPENAI_MODEL="gpt-4o-mini"
node server.js
```
Tanpa API key pun aplikasi tetap bisa dipresentasikan dan diuji melalui mode demo.
