// ── Helpers ────────────────────────────────────────
const $ = id => document.getElementById(id);

function grade(score) {
  const s = parseFloat(score);
  if (s >= 90) return { label: 'A', cls: 'grade-A' };
  if (s >= 75) return { label: 'B', cls: 'grade-B' };
  if (s >= 60) return { label: 'C', cls: 'grade-C' };
  return { label: 'D', cls: 'grade-D' };
}

function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.hidden = true; }, 2500);
}

// ── Load & Render ───────────────────────────────────
async function loadGrades() {
  const q = $('search').value.trim();
  const url = '/api/grades' + (q ? `?q=${encodeURIComponent(q)}` : '');
  const rows = await fetch(url).then(r => r.json());

  const tbody = $('tbody');
  const empty = $('empty-msg');
  const summary = $('summary');

  if (!rows.length) {
    tbody.innerHTML = '';
    empty.hidden = false;
    summary.hidden = true;
    return;
  }

  empty.hidden = true;
  tbody.innerHTML = rows.map(r => {
    const g = grade(r.score);
    return `<tr>
      <td><code style="font-size:12px;color:#718096">${r.id}</code></td>
      <td><b>${esc(r.name)}</b></td>
      <td>${esc(r.subject)}</td>
      <td>${parseFloat(r.score).toFixed(1)}</td>
      <td><span class="grade-badge ${g.cls}">${g.label}</span></td>
      <td>${r.date}</td>
      <td>
        <div class="action-btns">
          <button class="btn-edit" onclick='editRow(${JSON.stringify(r)})'>編輯</button>
          <button class="btn-del"  onclick="deleteRow('${r.id}','${esc(r.name)}')">刪除</button>
        </div>
      </td>
    </tr>`;
  }).join('');

  // Summary
  const scores = rows.map(r => parseFloat(r.score));
  const avg = (scores.reduce((a,b) => a+b, 0) / scores.length).toFixed(1);
  const max = Math.max(...scores).toFixed(1);
  const min = Math.min(...scores).toFixed(1);
  summary.hidden = false;
  summary.innerHTML = `
    <span>共 <b>${rows.length}</b> 筆</span>
    <span>平均 <b>${avg}</b></span>
    <span>最高 <b>${max}</b></span>
    <span>最低 <b>${min}</b></span>`;
}

function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Create / Update ─────────────────────────────────
$('grade-form').addEventListener('submit', async e => {
  e.preventDefault();
  const id = $('edit-id').value;
  const payload = {
    name:    $('f-name').value,
    subject: $('f-subject').value,
    score:   $('f-score').value,
    date:    $('f-date').value,
  };

  const method = id ? 'PUT' : 'POST';
  const url    = id ? `/api/grades/${id}` : '/api/grades';

  const res  = await fetch(url, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) });
  const data = await res.json();

  if (!res.ok) {
    const errEl = $('form-error');
    errEl.textContent = data.error;
    errEl.hidden = false;
    return;
  }

  showToast(id ? '✅ 已更新成績' : '✅ 已新增成績');
  resetForm();
  loadGrades();
});

// ── Edit ────────────────────────────────────────────
function editRow(r) {
  $('edit-id').value   = r.id;
  $('f-name').value    = r.name;
  $('f-subject').value = r.subject;
  $('f-score').value   = r.score;
  $('f-date').value    = r.date;
  $('form-title').textContent = '✏️ 編輯成績';
  $('submit-btn').textContent = '儲存修改';
  $('cancel-btn').hidden = false;
  $('form-error').hidden = true;
  $('form-card').scrollIntoView({ behavior: 'smooth' });
}

// ── Delete ──────────────────────────────────────────
async function deleteRow(id, name) {
  if (!confirm(`確定刪除「${name}」的這筆成績？`)) return;
  const res = await fetch(`/api/grades/${id}`, { method: 'DELETE' });
  if (res.ok) { showToast('🗑️ 已刪除'); loadGrades(); }
}

// ── Reset ────────────────────────────────────────────
function resetForm() {
  $('grade-form').reset();
  $('edit-id').value = '';
  $('form-title').textContent = '新增成績';
  $('submit-btn').textContent = '新增';
  $('cancel-btn').hidden = true;
  $('form-error').hidden = true;
}

// ── Init ─────────────────────────────────────────────
$('f-date').value = new Date().toISOString().slice(0,10);
loadGrades();
