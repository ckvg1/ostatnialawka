// Moduł admina: ładowany tylko po zalogowaniu na konto z listy "admins".
const N = 9, $ = id => document.getElementById(id);
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
let sb, toast, esc, onChange, built = false, editingId = null, cache = [];

export function init(ctx) {
  ({ supabase: sb, toast, esc, onChange } = ctx);
  if (!document.getElementById('view-admin')) built = false;
  if (!built) { build(); built = true; reset(); }
  load();
}

function build() {
  const s = document.createElement('section');
  s.id = 'view-admin'; s.className = 'tab-view hidden stack';
  s.innerHTML = `
  <form id="pz-form" class="card">
    <h2 id="pz-head">Nowa krzyżówka</h2>
    <p class="muted">Siatka 9×9. Rząd 0 to góra, kolumna 0 to lewa strona. Podgląd pokazuje błędy na bieżąco.</p>
    <div class="row" style="align-items:flex-start">
      <div style="flex:2;min-width:200px"><label for="f-title">Tytuł</label><input id="f-title" type="text" required></div>
      <div style="flex:1;min-width:130px"><label for="f-day">Etykieta</label><input id="f-day" type="text" placeholder="np. Zestaw 4"></div>
      <div style="flex:1;min-width:150px"><label for="f-date">Data publikacji</label><input id="f-date" type="date" required></div>
    </div>
    <label for="f-sum">Krótki opis</label><input id="f-sum" type="text">
    <label>Hasła</label><div id="words"></div>
    <button type="button" id="add" class="btn alt">+ Hasło</button>
    <label>Podgląd</label><div id="pv" class="pv-grid"></div><div id="errs" class="errs"></div>
    <div class="actions" style="justify-content:flex-start;margin-top:8px">
      <button class="btn pri" type="submit" id="pz-save">Zapisz</button>
      <button type="button" id="pz-cancel" class="btn hidden">Anuluj edycję</button>
    </div>
  </form>
  <div class="card"><h3>Krzyżówki</h3><div id="list"></div></div>`;
  document.querySelector('main').appendChild(s);
  $('add').onclick = () => addRow();
  $('pz-cancel').onclick = reset;
  $('pz-form').onsubmit = save;
}

function addRow(v = {}) {
  const d = document.createElement('div'); d.className = 'wrow';
  d.innerHTML = `<input class="a" placeholder="HASŁO" value="${esc(v.answer)}"><input class="c" placeholder="Podpowiedź" value="${esc(v.clue)}"><input class="r" type="number" min="0" max="8" value="${v.row ?? 0}" title="Rząd"><input class="k" type="number" min="0" max="8" value="${v.col ?? 0}" title="Kolumna"><select class="d"><option value="across">Poziomo</option><option value="down"${v.dir === 'down' ? ' selected' : ''}>Pionowo</option></select><button type="button" class="btn" title="Usuń">X</button>`;
  d.querySelector('button').onclick = () => { d.remove(); preview(); };
  d.oninput = preview; $('words').appendChild(d);
}
const collect = () => [...document.querySelectorAll('.wrow')].map(r => ({
  answer: r.querySelector('.a').value.trim().toUpperCase().replace(/\s+/g, ''), clue: r.querySelector('.c').value.trim(),
  row: parseInt(r.querySelector('.r').value, 10) || 0, col: parseInt(r.querySelector('.k').value, 10) || 0, dir: r.querySelector('.d').value
})).filter(w => w.answer);

function preview() {
  const g = Array.from({ length: N }, () => Array(N).fill(null)), bad = new Set(), errs = [], words = collect();
  words.forEach((w, i) => {
    if (!/^[A-ZĄĆĘŁŃÓŚŹŻ]+$/.test(w.answer)) errs.push(`Hasło ${i + 1}: tylko litery, bez spacji i cyfr.`);
    if (!w.clue) errs.push(`Hasło ${i + 1}: brak podpowiedzi.`);
    let out = false;
    [...w.answer].forEach((ch, k) => {
      const r = w.dir === 'down' ? w.row + k : w.row, c = w.dir === 'across' ? w.col + k : w.col;
      if (r < 0 || c < 0 || r >= N || c >= N) { out = true; return; }
      if (g[r][c] && g[r][c] !== ch) { bad.add(r + '-' + c); errs.push(`Hasło ${i + 1}: kolizja liter (rząd ${r}, kolumna ${c}).`); }
      g[r][c] = ch;
    });
    if (out) errs.push(`Hasło ${i + 1}: wychodzi poza siatkę.`);
  });
  $('pv').innerHTML = g.map((row, r) => row.map((ch, c) => `<div class="pv ${ch ? '' : 'o'} ${bad.has(r + '-' + c) ? 'bad' : ''}">${esc(ch || '')}</div>`).join('')).join('');
  $('errs').innerHTML = errs.map(esc).join('<br>');
  return { words, errs };
}

function reset() {
  editingId = null;
  $('pz-form').reset(); $('f-date').value = today();
  $('pz-head').textContent = 'Nowa krzyżówka'; $('pz-save').textContent = 'Zapisz';
  $('pz-cancel').classList.add('hidden');
  $('words').innerHTML = ''; addRow(); addRow(); preview();
}

function edit(p) {
  editingId = p.id;
  $('f-title').value = p.title || ''; $('f-day').value = p.day_label || ''; $('f-sum').value = p.summary || '';
  $('f-date').value = p.publish_date || today();
  $('words').innerHTML = ''; (p.words || []).forEach(addRow); preview();
  $('pz-head').textContent = 'Edycja: ' + p.title; $('pz-save').textContent = 'Zapisz zmiany';
  $('pz-cancel').classList.remove('hidden');
  $('pz-form').scrollIntoView({ behavior: 'smooth' });
}

async function save(e) {
  e.preventDefault();
  const { words, errs } = preview();
  if (errs.length) return toast('Popraw błędy w podglądzie.');
  if (words.length < 2) return toast('Dodaj co najmniej 2 hasła.');
  const row = { title: $('f-title').value.trim(), theme: 'Język polski', day_label: $('f-day').value.trim() || 'Codzienny',
    publish_date: $('f-date').value || today(), summary: $('f-sum').value.trim(), rows: N, cols: N, words };
  const { error } = editingId ? await sb.from('puzzles').update(row).eq('id', editingId) : await sb.from('puzzles').insert(row);
  if (error) return toast('Nie zapisano: ' + error.message);
  toast(editingId ? 'Zapisano zmiany.' : (row.publish_date > today() ? 'Zaplanowano na ' + row.publish_date : 'Krzyżówka opublikowana.'));
  reset(); load(); onChange?.();
}

async function load() {
  const { data, error } = await sb.from('puzzles').select('id,title,day_label,publish_date,summary,words').order('publish_date', { ascending: false, nullsFirst: false });
  if (error) return toast('Błąd listy: ' + error.message);
  cache = data || [];
  $('list').innerHTML = (cache.length ? '' : '<p class="muted">Pusto.</p>') + cache.map(p => `<div class="item"><div><b>${esc(p.title)}</b>${p.publish_date > today() ? `<span class="sched">zaplanowana ${esc(p.publish_date)}</span>` : ''}<div class="muted">${esc(p.day_label || '')} / ${(p.words || []).length} haseł / ${esc(p.publish_date || 'bez daty')}</div></div><div class="btns"><button class="btn" data-a="e" data-id="${esc(p.id)}">Edytuj</button><button class="btn" data-a="d" data-id="${esc(p.id)}">Usuń</button></div></div>`).join('');
  $('list').querySelectorAll('button').forEach(b => b.onclick = async () => {
    const p = cache.find(x => String(x.id) === b.dataset.id);
    if (b.dataset.a === 'e') return edit(p);
    if (!confirm('Usunąć „' + p.title + '”?')) return;
    const { error } = await sb.from('puzzles').delete().eq('id', p.id);
    if (error) return toast('Błąd: ' + error.message);
    toast('Usunięto.'); if (editingId === p.id) reset(); load(); onChange?.();
  });
}
