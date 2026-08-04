/* Attune MVP: local-only wellness interactions. No network requests or clinical inference. */
(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const KEYS = Object.freeze({ journal: 'attune-journal', checkins: 'attune-checkins', people: 'attune-people', consents: 'attune-consents', insight: 'attune-insight-dismissed' });
  const safeGet = (key, fallback) => { try { const value = localStorage.getItem(key); return value === null ? fallback : value; } catch { return fallback; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { showToast('This browser could not save locally. Your changes may not persist.'); return false; } };
  const safeJSON = (key, fallback) => { try { const parsed = JSON.parse(safeGet(key, '')); return parsed ?? fallback; } catch { return fallback; } };
  let toastTimer;
  function showToast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3200); }

  // Navigation
  function showView(id, returnFocus) {
    const target = document.getElementById(id);
    if (!target) return;
    $$('.view').forEach((view) => { view.classList.toggle('active', view.id === id); view.hidden = view.id !== id; });
    $$('.nav-item[data-view]').forEach((button) => { const active = button.dataset.view === id; button.classList.toggle('active', active); button.setAttribute('aria-current', active ? 'page' : 'false'); });
    $('.sidebar').classList.remove('open');
    $('.mobile-menu').setAttribute('aria-expanded', 'false');
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (returnFocus) target.querySelector('h1, h2, textarea, button')?.focus({ preventScroll: true });
  }
  $$('[data-view]').forEach((button) => button.addEventListener('click', () => showView(button.dataset.view, true)));
  $$('[data-view-link]').forEach((button) => button.addEventListener('click', () => showView(button.dataset.viewLink, true)));
  const mobileMenu = $('.mobile-menu');
  mobileMenu?.addEventListener('click', () => { const sidebar = $('.sidebar'); const open = sidebar.classList.toggle('open'); mobileMenu.setAttribute('aria-expanded', String(open)); });

  // Check-in
  const detail = $('#checkinDetail');
  function saveCheckin(button) {
    $$('.feelings button').forEach((item) => { const selected = item === button; item.classList.toggle('selected', selected); item.setAttribute('aria-pressed', String(selected)); });
    const checkins = safeJSON(KEYS.checkins, []);
    checkins.push({ feeling: button.dataset.feeling, score: Number(button.dataset.score), at: new Date().toISOString() });
    safeSet(KEYS.checkins, JSON.stringify(checkins.slice(-365)));
    detail.innerHTML = '';
    const p = document.createElement('p'); const b = document.createElement('b'); b.textContent = `${button.dataset.feeling} — `; p.append(b, 'thank you for noticing. You do not need to turn this into anything else right now.'); detail.append(p);
    showToast('Check-in saved on this device');
  }
  $$('.feelings button').forEach((button) => button.addEventListener('click', () => saveCheckin(button)));
  $('#skipCheckin')?.addEventListener('click', () => { detail.textContent = 'That’s okay. You can come back whenever it feels useful.'; $('#skipCheckin').disabled = true; });

  // Journal: debounced local autosave + explicit save
  const journal = $('#journalEntry'); let journalTimer;
  function saveJournal(announce = false) { if (!journal) return; const saved = safeSet(KEYS.journal, journal.value); if (saved) { $('#saveState').textContent = announce ? 'Saved locally just now' : 'Saved automatically on this device'; if (announce) showToast('Reflection saved in your personal vault'); } }
  if (journal) {
    journal.value = safeGet(KEYS.journal, '');
    journal.addEventListener('input', () => { $('#saveState').textContent = 'Saving locally…'; clearTimeout(journalTimer); journalTimer = setTimeout(() => saveJournal(false), 650); });
    $('#saveJournal')?.addEventListener('click', () => saveJournal(true));
    $$('.reflection-prompts button').forEach((button) => button.addEventListener('click', () => { journal.value = `${button.textContent}\n\n${journal.value}`; journal.focus(); saveJournal(false); }));
  }

  // Explainable pattern suggestion
  const insight = $('.insight');
  if (safeGet(KEYS.insight, 'false') === 'true' && insight) { insight.hidden = true; }
  $('#tryExperiment')?.addEventListener('click', () => { showToast('Gentle intention saved: try a screen-free wind-down tonight.'); });
  $('#dismissInsight')?.addEventListener('click', () => { safeSet(KEYS.insight, 'true'); if (insight) insight.hidden = true; showToast('Insight dismissed. You are always in charge.'); });
  $('#startReset')?.addEventListener('click', () => { showToast('Take 90 seconds: soften your shoulders and let each exhale be a little longer.'); });

  // Support circle—use DOM APIs so user input is never interpreted as markup.
  function renderPeople() { const list = $('#peopleList'); if (!list) return; const people = safeJSON(KEYS.people, []); list.replaceChildren(); people.forEach((person, index) => { const row = document.createElement('div'); const name = document.createElement('span'); name.textContent = `♡ ${person}`; const remove = document.createElement('button'); remove.className = 'remove-person'; remove.type = 'button'; remove.dataset.index = String(index); remove.setAttribute('aria-label', `Remove ${person} from your support circle`); remove.textContent = 'Remove'; row.append(name, remove); list.append(row); }); }
  $('#addPerson')?.addEventListener('click', () => { const name = window.prompt('Who would you like to add to your support circle?'); const cleaned = name?.trim().replace(/\s+/g, ' '); if (!cleaned) return; if (cleaned.length > 80) { showToast('Please use a name of 80 characters or fewer.'); return; } const people = safeJSON(KEYS.people, []); if (people.includes(cleaned)) { showToast('That person is already in your private circle.'); return; } people.push(cleaned); safeSet(KEYS.people, JSON.stringify(people.slice(-12))); renderPeople(); showToast(`${cleaned} added to your private circle`); });
  $('#peopleList')?.addEventListener('click', (event) => { const button = event.target.closest('.remove-person'); if (!button) return; const people = safeJSON(KEYS.people, []); people.splice(Number(button.dataset.index), 1); safeSet(KEYS.people, JSON.stringify(people)); renderPeople(); showToast('Person removed from your private circle'); }); renderPeople();

  // Consent controls persist locally and accurately describe prototype behavior.
  const savedConsents = safeJSON(KEYS.consents, {});
  $$('.consent input[type="checkbox"]').forEach((input) => { if (Object.hasOwn(savedConsents, input.id)) input.checked = Boolean(savedConsents[input.id]); input.addEventListener('change', () => { const next = safeJSON(KEYS.consents, {}); next[input.id] = input.checked; safeSet(KEYS.consents, JSON.stringify(next)); showToast(input.checked ? 'Preference saved locally' : 'Preference turned off'); }); });
  $('#exportData')?.addEventListener('click', () => { const data = { product: 'Attune MVP', notice: 'Local browser data export; this is not a clinical record.', journal: safeGet(KEYS.journal, ''), checkins: safeJSON(KEYS.checkins, []), people: safeJSON(KEYS.people, []), preferences: safeJSON(KEYS.consents, {}), exportedAt: new Date().toISOString() }; const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'attune-personal-data.json'; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(link.href), 0); showToast('Your local data export is ready'); });
  $('#deleteData')?.addEventListener('click', () => { if (!window.confirm('Delete all Attune prototype data saved in this browser? This cannot be undone.')) return; Object.values(KEYS).forEach((key) => { try { localStorage.removeItem(key); } catch { /* best effort */ } }); if (journal) journal.value = ''; $$('.feelings button').forEach((button) => { button.classList.remove('selected'); button.setAttribute('aria-pressed', 'false'); }); detail.textContent = 'There’s no right answer. Notice without needing to fix anything.'; renderPeople(); $$('.consent input[type="checkbox"]').forEach((input) => { input.checked = input.defaultChecked; }); if (insight) insight.hidden = false; $('#saveState').textContent = 'Only stored on this device'; showToast('Local prototype data deleted'); });

  // Bounded companion: no diagnosis, risk assessment, or therapeutic claim.
  const modal = $('#companionModal'); let triggerBeforeModal;
  function closeCompanion() { modal?.classList.remove('open'); modal?.setAttribute('aria-hidden', 'true'); triggerBeforeModal?.focus(); }
  $('#openCompanion')?.addEventListener('click', (event) => { triggerBeforeModal = event.currentTarget; modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); $('#companionInput')?.focus(); });
  $('#closeCompanion')?.addEventListener('click', closeCompanion);
  modal?.addEventListener('click', (event) => { if (event.target === modal) closeCompanion(); });
  function companionReply(text) { const normalized = text.toLowerCase(); if (/kill myself|suicide|hurt myself|self harm|end my life|harm someone/.test(normalized)) return 'I’m really glad you said something. I can’t provide crisis support. If you may act on these thoughts or are in immediate danger, call or text 988 in the U.S. and Canada now, call local emergency services, or contact someone you trust who can stay with you.'; if (/overwhelm|overwhelmed|stress|anxious|panic/.test(normalized)) return 'That sounds like a lot to carry. Could the next two minutes be smaller—feel your feet on the floor, then name one thing that can wait?'; if (/reset|breathe|breath/.test(normalized)) return 'Try a gentle reset: breathe in naturally, then make the exhale a little longer. Repeat three times without forcing it.'; return 'Thank you for putting that into words. What feels most important to understand or care for in this moment?'; }
  function respond(text) { const conversation = $('#conversation'); if (!conversation || !text.trim()) return; const user = document.createElement('div'); user.className = 'user-message'; user.textContent = text.trim(); conversation.append(user); const reply = document.createElement('div'); reply.className = 'bot-message'; reply.setAttribute('aria-live', 'polite'); reply.textContent = companionReply(text); window.setTimeout(() => { conversation.append(reply); conversation.scrollTop = conversation.scrollHeight; }, 250); conversation.scrollTop = conversation.scrollHeight; }
  $('#companionForm')?.addEventListener('submit', (event) => { event.preventDefault(); const input = $('#companionInput'); respond(input.value); input.value = ''; });
  $$('.quick-replies button').forEach((button) => button.addEventListener('click', () => respond(button.textContent)));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && modal?.classList.contains('open')) closeCompanion(); });
})();
