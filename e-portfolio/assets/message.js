/* The message form. With a key from web3forms.com in data-key, the message goes straight to my email.
   The key is made to be public. Without a key, the visitor's own email app opens with the message ready. */
/* My email opens for every visitor. A phone opens its email app at once. A laptop often has no email app,
   so the visitor chooses Gmail, Outlook or the app, and a new message to me opens there. */
window.writeTo = (() => {
  let box = null; const phone = () => matchMedia('(hover:none)').matches, enc = encodeURIComponent;
  const ICON = { g: '<path d="M3 6.500v11h4V11l5 3.800L17 11v6.500h4v-11l-2-1.300-7 5.300-7-5.300z"/>', o: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3.500 7l8.500 6.500L20.500 7"/>', a: '<rect x="6" y="2.500" width="12" height="19" rx="2.500"/><path d="M10.500 18.500h3"/>', c: '<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V6.500A2.500 2.500 0 0 0 13.500 4h-7A2.500 2.500 0 0 0 4 6.500v7A2.500 2.500 0 0 0 6.500 16H8"/>' };
  return (to, subject, body, title) => {
    const mail = `mailto:${to}?subject=${enc(subject)}${body ? '&body=' + enc(body) : ''}`; if (phone() || !window.HTMLDialogElement) { location.href = mail; return; }
    if (!box) { box = document.createElement('dialog'); box.className = 'mailbox'; box.setAttribute('aria-labelledby', 'mbt'); document.body.append(box); box.addEventListener('click', e => { if (e.target === box) box.close(); }); }
    const row = (k, name, small, href) => `<${href ? 'a target="_blank" rel="noopener" href="' + href.replace(/&/g, '&amp;') + '"' : 'button type="button"'} data-k="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k[0]]}</svg><span><b>${name}</b><small>${small}</small></span></${href ? 'a' : 'button'}>`;
    box.innerHTML = `<h3 id="mbt">${title}</h3><p>Where do you want to write it? A new message to me opens there.</p><div>${row('g', 'Gmail', 'Opens in a new tab', `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(to)}&su=${enc(subject)}${body ? '&body=' + enc(body) : ''}`)}${row('o', 'Outlook', 'For work or university email', `https://outlook.office.com/mail/deeplink/compose?to=${enc(to)}&subject=${enc(subject)}${body ? '&body=' + enc(body) : ''}`)}${row('a', 'Email app', 'The app on this computer', mail).replace(' target="_blank"', '')}${row('c', 'Copy my address', to)}</div><button type="button" class="x" aria-label="Close">Close</button>`;
    box.querySelector('.x').onclick = () => box.close(); box.querySelectorAll('a').forEach(a => { a.onclick = () => setTimeout(() => box.close(), 250); });
    box.querySelector('[data-k=c]').onclick = async e => { const b = e.currentTarget.querySelector('b'); let ok = true; try { await navigator.clipboard.writeText(to); } catch (x) { ok = false; } b.textContent = ok ? 'Copied' : 'Please copy it here'; };
    box.showModal();
  };
})();
document.querySelectorAll('a[href^="mailto:"]').forEach(a => a.addEventListener('click', e => { if (matchMedia('(hover:none)').matches) return; e.preventDefault(); const u = new URL(a.href); window.writeTo(decodeURIComponent(u.pathname), u.searchParams.get('subject') || 'Message from your portfolio', '', 'Write to me'); }));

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
window.writeTo(TO, subject, letter(d), 'Your message is ready'); say('Your message is ready. Please press send in your email.'); return;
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
