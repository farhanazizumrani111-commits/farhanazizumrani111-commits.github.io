/* The message form. With a key from web3forms.com in data-key, the message goes straight to my email.
   The key is made to be public. Without a key, the visitor's own email app opens with the message ready. */
(() => {
  const f = document.getElementById('msg'); if (!f) return;
  const $ = s => f.querySelector(s), note = $('.note'), btn = $('[type=submit]'); const TO = f.dataset.to;
  const say = (t, bad) => { note.textContent = t; note.classList.toggle('bad', !!bad); };
  const letter = d => [d.message, '', `Name: ${d.name}`, `Email: ${d.email}`, d.phone ? `Phone: ${d.phone}` : null, d.company ? `Company: ${d.company}` : null].filter(x => x !== null).join('\n');
  const HINT = { name: 'Please write your name.', email: 'Please write an email address that I can answer.', message: 'Please write a short message.' };
  f.noValidate = true;
  if (f.dataset.key.trim()) document.querySelectorAll('.direct').forEach(e => { e.textContent = 'Your message comes straight to my email.'; });
  f.addEventListener('input', e => { if (e.target.closest('.bad')) { e.target.closest('.bad').classList.remove('bad'); say(''); } });
  f.addEventListener('submit', async e => {
    e.preventDefault(); const bad = [...f.elements].find(x => x.name && !x.checkValidity());
    f.querySelectorAll('label.bad').forEach(x => x.classList.remove('bad'));
    if (bad) { const l = bad.closest('label'); l && l.classList.add('bad'); say(HINT[bad.name] || 'Please check this field.', true); bad.focus(); return; }
    const d = Object.fromEntries(new FormData(f)); if (d.botcheck) return; delete d.botcheck;
    const subject = `${d.about}: message from ${d.name}`;
    const KEY = f.dataset.key.trim();
    if (!KEY) {
      location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(letter(d))}`; say('Your email app is opening with the message ready. Please press send there.'); return;
    }
    btn.disabled = true; btn.textContent = 'Sending'; say('');
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: KEY, subject, from_name: 'My E-Portfolio', ...d }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || !j.success) throw new Error('not sent');
      f.classList.add('sent'); $('.done b').textContent = `Thank you, ${d.name.split(' ')[0]}.`; $('.done').focus(); f.reset();
    } catch (x) { say(`The message was not sent. Please try again, or write to ${TO}.`, true); }
    btn.disabled = false; btn.textContent = 'Send message';
  });
  $('.again').onclick = () => { f.classList.remove('sent'); $('[name=message]').focus(); };
})();
