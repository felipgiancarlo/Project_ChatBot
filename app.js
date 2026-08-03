const messagesEl = document.querySelector('#messages');
const form = document.querySelector('#chatForm');
const input = document.querySelector('#input');
const dialog = document.querySelector('#profileDialog');
const profile = JSON.parse(localStorage.getItem('nara-profile') || '{}');
const history = JSON.parse(localStorage.getItem('nara-history') || '[]');

function time() { return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date()); }
function addMessage(role, content, persist = true) {
  const wrap = document.createElement('div'); wrap.className = `message ${role}`;
  wrap.innerHTML = `<div class="msg-avatar">${role === 'assistant' ? '✦' : 'AK'}</div><div><div class="bubble"></div><span class="time">${time()}</span></div>`;
  wrap.querySelector('.bubble').textContent = content; messagesEl.appendChild(wrap); messagesEl.scrollTop = messagesEl.scrollHeight;
  if (persist) { history.push({ role, content }); localStorage.setItem('nara-history', JSON.stringify(history.slice(-30))); }
}
function updateProfile() { document.querySelector('#profileName').textContent = profile.name || 'Pengguna'; document.querySelector('#profileMood').textContent = profile.mood ? `${profile.mood} hari ini` : 'Belum check-in hari ini'; }
function setPrompt(prompt) { input.value = prompt; input.focus(); }

updateProfile();
if (history.length) history.forEach(item => addMessage(item.role, item.content, false));
else addMessage('assistant', `Hai${profile.name ? `, ${profile.name}` : ''}! Aku Nara, teman berpikirmu untuk refleksi dan fokus. Apa yang sedang memenuhi pikiranmu hari ini?`, false);

document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => setPrompt(button.dataset.prompt)));
document.querySelector('#editProfile').onclick = () => { document.querySelector('#nameInput').value = profile.name || ''; document.querySelector('#moodInput').value = profile.mood || ''; dialog.showModal(); };
document.querySelector('#profileForm').addEventListener('submit', () => { profile.name = document.querySelector('#nameInput').value.trim(); profile.mood = document.querySelector('#moodInput').value; localStorage.setItem('nara-profile', JSON.stringify(profile)); updateProfile(); });
document.querySelector('#clearChat').onclick = () => { localStorage.removeItem('nara-history'); location.reload(); };
input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
form.addEventListener('submit', async e => { e.preventDefault(); const content = input.value.trim(); if (!content) return; addMessage('user', content); input.value = ''; const typing = document.createElement('div'); typing.className = 'message'; typing.innerHTML = '<div class="msg-avatar">✦</div><div class="typing">Nara sedang merapikan pikiranmu…</div>'; messagesEl.appendChild(typing); messagesEl.scrollTop = messagesEl.scrollHeight; try { const response = await fetch('/api/chat', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ messages: history.slice(-10), profile }) }); const data = await response.json(); typing.remove(); addMessage('assistant', data.reply || 'Aku belum menemukan kata yang tepat. Coba ulangi dengan cara lain.'); } catch { typing.remove(); addMessage('assistant', 'Koneksi sedang beristirahat. Namun aku tetap di sini — coba kirim lagi sebentar.'); } });
