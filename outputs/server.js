const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const port = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(body));
}

function fallbackReply(message, profile = {}) {
  const text = String(message || '').toLowerCase();
  const name = profile.name ? `, ${profile.name}` : '';
  if (/halo|hai|hi|pagi|siang|sore|malam/.test(text)) return `Hai${name}! Aku Nara. Mau check-in dulu: energimu hari ini lebih dekat ke tenang, lelah, atau penuh semangat?`;
  if (/stres|cemas|cemas|panik|overthinking|lelah|capek/.test(text)) return `Kedengarannya hari ini cukup berat${name}. Coba teknik 3 langkah: tarik napas 4 hitungan, tahan 4, buang 6 — ulangi tiga kali. Setelah itu, pilih satu hal kecil yang paling bisa kamu kendalikan dalam 10 menit ke depan.`;
  if (/fokus|produktif|kerja|belajar|tugas|deadline/.test(text)) return `Kita kecilkan dulu bebannya${name}. Tulis satu hasil akhir yang ingin selesai, pecah menjadi langkah pertama maksimal 10 menit, lalu mulai tanpa menunggu mood sempurna. Aku bisa bantu membuat sprint fokus 25 menit kalau kamu mau.`;
  if (/rencana|jadwal|agenda|to.do|todo/.test(text)) return `Mari buat rencana ringan: 1) satu prioritas utama, 2) dua tugas pendukung, 3) satu jeda pemulihan. Kirim daftar tugasmu dan aku akan mengurutkannya berdasarkan energi serta dampaknya.`;
  if (/rekomendasi|musik|istirahat|relaks/.test(text)) return `Untuk reset cepat: jauhkan layar 5 menit, minum air, dan pilih musik instrumental yang ritmenya stabil. Kalau kamu ingin, aku bisa merekomendasikan ritual istirahat berdasarkan energimu sekarang.`;
  return `Aku menangkap: “${message}”. Menurutmu, bagian mana yang paling ingin dibereskan dulu — memahami masalahnya, membuat keputusan, atau menyusun langkah kecil?`;
}

async function askModel(messages, profile) {
  if (!apiKey) return fallbackReply(messages[messages.length - 1]?.content, profile);
  const system = `Kamu adalah Nara, AI companion berbahasa Indonesia untuk refleksi dan produktivitas sehat. Gaya: hangat, ringkas, tidak menghakimi, praktis. Jangan mendiagnosis kondisi medis. Jika ada risiko keselamatan, sarankan menghubungi layanan darurat atau orang tepercaya. Profil pengguna: ${JSON.stringify(profile || {})}`;
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, temperature: 0.7, max_tokens: 350, messages: [{ role: 'system', content: system }, ...messages.slice(-10)] })
  });
  if (!response.ok) throw new Error(`Model API ${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content || fallbackReply(messages[messages.length - 1]?.content, profile);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/chat') {
    let raw = ''; req.on('data', chunk => raw += chunk);
    req.on('end', async () => {
      try { const body = JSON.parse(raw || '{}'); const reply = await askModel(body.messages || [], body.profile || {}); json(res, 200, { reply, mode: apiKey ? 'llm' : 'demo' }); }
      catch (error) { json(res, 500, { error: 'Model belum merespons. Coba lagi sebentar.' }); }
    });
    return;
  }
  const requested = req.url === '/' ? '/index.html' : req.url;
  const file = path.join(root, requested.replace(/^\//, ''));
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); return res.end('Not found'); }
  const type = file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'text/javascript' : 'text/html';
  res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` }); fs.createReadStream(file).pipe(res);
});
server.listen(port, () => console.log(`Nara berjalan di http://localhost:${port}`));
