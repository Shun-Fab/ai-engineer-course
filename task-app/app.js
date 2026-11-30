// ===== 六曜計算 =====
function getRokuyo(date) {
  const names = ['大安', '赤口', '先勝', '友引', '先負', '仏滅'];
  // ユリウス通日を使ってシンプルな近似（新月ベースで多少ズレあり）
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const a = Math.floor((14 - m) / 12);
  const yr = y + 4800 - a;
  const mo = m + 12 * a - 3;
  const jdn = d + Math.floor((153 * mo + 2) / 5) + 365 * yr
            + Math.floor(yr / 4) - Math.floor(yr / 100)
            + Math.floor(yr / 400) - 32045;
  return names[((jdn % 6) + 6) % 6];
}

// ===== ヘッダー日付表示 =====
function renderDate() {
  const now = new Date();
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const dow = days[now.getDay()];
  const rokuyo = getRokuyo(now);
  document.getElementById('today-date').textContent =
    `📅 ${y}-${m}-${d}（${dow}）${rokuyo}`;
}

// ===== タブ切り替え =====
function switchTab(tab) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`view-${tab}`).classList.add('active');
  event.currentTarget.classList.add('active');
}

// ===== XSS対策 =====
function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ===== ユニークID =====
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ===== カンバン =====
let cards = JSON.parse(localStorage.getItem('trello-cards')) || [
  { id: uid(), title: 'デザインを決める', desc: 'ワイヤーフレームを作成する', column: 'todo', priority: 'medium', createdAt: new Date().toISOString() },
  { id: uid(), title: '要件定義書を書く', desc: '', column: 'done', priority: 'high', createdAt: new Date().toISOString(), completedAt: new Date().toISOString() },
];

let currentColumn = '';
let dragCardId = '';
let insertTarget = null; // { id, position: 'before'|'after', column }
let selectedPriority = 'medium';
const SORT_OPTIONS = [
  { key: 'priority', label: '🔴 優先度順' },
  { key: 'new',      label: '🕐 新しい順' },
  { key: 'old',      label: '🕐 古い順' },
];

// ソートを配列に直接適用（一度だけ実行するアクション型）
function applySort(col, mode) {
  const colCards = cards.filter(c => c.column === col);
  let sorted;
  if (mode === 'priority') {
    const order = { high: 0, medium: 1, low: 2 };
    sorted = [...colCards].sort((a, b) => (order[a.priority || 'medium']) - (order[b.priority || 'medium']));
  } else if (mode === 'new') {
    sorted = [...colCards].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  } else {
    sorted = [...colCards].sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
  }
  // cards配列内でそのカラムの並び順だけ置き換える
  let idx = 0;
  cards = cards.map(c => c.column === col ? sorted[idx++] : c);
  saveCards();
  renderBoard();
}

function renderColSort(col) {
  const el = document.getElementById(`col-sort-${col}`);
  if (!el) return;
  el.innerHTML = SORT_OPTIONS.map(o =>
    `<button class="col-sort-btn" onclick="applySort('${col}','${o.key}')">${o.label}</button>`
  ).join('');
}

function formatCardDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;
}

function selectPriority(p) {
  selectedPriority = p;
  document.querySelectorAll('.priority-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.priority === p);
  });
}

function saveCards() {
  localStorage.setItem('trello-cards', JSON.stringify(cards));
}

function renderBoard() {
  ['todo', 'in-progress', 'done'].forEach(col => {
    const container = document.getElementById(`cards-${col}`);
    const colCards = cards.filter(c => c.column === col);
    container.innerHTML = '';
    colCards.forEach(card => container.appendChild(createCardEl(card)));
    document.getElementById(`count-${col}`).textContent = colCards.length;
    renderColSort(col);
  });
}

function getNextColumn(col) {
  const order = ['todo', 'in-progress', 'done'];
  const idx = order.indexOf(col);
  return idx < order.length - 1 ? order[idx + 1] : null;
}

const PRIORITY_LABEL = { high: '🔴 高', medium: '🟡 中', low: '🟢 低' };

function createCardEl(card) {
  const el = document.createElement('div');
  el.className = 'card';
  el.setAttribute('draggable', 'true');
  el.dataset.id = card.id;

  const next = getNextColumn(card.column);
  const moveBtn = next
    ? `<button class="btn-move" onclick="moveCard('${card.id}','${next}')" title="次へ">→</button>`
    : '';
  const priority = card.priority || 'medium';

  el.innerHTML = `
    <span class="priority-badge ${priority}">${PRIORITY_LABEL[priority]}</span>
    <div class="card-title">${esc(card.title)}</div>
    ${card.desc ? `<div class="card-desc">${esc(card.desc)}</div>` : ''}
    <div class="card-dates">
      ${card.createdAt ? `<span class="card-date">📅 追加：${formatCardDate(card.createdAt)}</span>` : ''}
      ${card.completedAt ? `<span class="card-date-done">✅ 完了：${formatCardDate(card.completedAt)}</span>` : ''}
    </div>
    <div class="card-footer">
      ${moveBtn}
      <button class="btn-delete" onclick="deleteCard('${card.id}')" title="削除">✕</button>
    </div>
  `;

  el.addEventListener('dragstart', e => {
    dragCardId = card.id;
    el.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });

  el.addEventListener('dragend', () => {
    el.classList.remove('dragging');
    document.querySelectorAll('.column').forEach(c => c.classList.remove('drag-over'));
    document.querySelectorAll('.card').forEach(c => c.classList.remove('drag-insert-before', 'drag-insert-after'));
    insertTarget = null;
  });

  el.addEventListener('dragover', e => {
    e.preventDefault();
    e.stopPropagation();
    document.querySelectorAll('.card').forEach(c => c.classList.remove('drag-insert-before', 'drag-insert-after'));
    const rect = el.getBoundingClientRect();
    if (e.clientY < rect.top + rect.height / 2) {
      el.classList.add('drag-insert-before');
      insertTarget = { id: card.id, position: 'before', column: card.column };
    } else {
      el.classList.add('drag-insert-after');
      insertTarget = { id: card.id, position: 'after', column: card.column };
    }
  });

  el.addEventListener('drop', e => {
    e.preventDefault();
    e.stopPropagation();
    el.classList.remove('drag-insert-before', 'drag-insert-after');
    if (!dragCardId || dragCardId === card.id) { insertTarget = null; dragCardId = ''; return; }
    const src = cards.find(c => c.id === dragCardId);
    if (!src) return;
    cards = cards.filter(c => c.id !== dragCardId);
    const targetIdx = cards.findIndex(c => c.id === card.id);
    const insertIdx = insertTarget?.position === 'after' ? targetIdx + 1 : targetIdx;
    src.column = card.column;
    if (card.column === 'done') {
      src.completedAt = new Date().toISOString();
      showCelebration();
    } else {
      delete src.completedAt;
    }
    cards.splice(insertIdx, 0, src);
    saveCards();
    renderBoard();
    dragCardId = '';
    insertTarget = null;
  });

  return el;
}

function moveCard(id, targetColumn) {
  const card = cards.find(c => c.id === id);
  if (!card) return;
  card.column = targetColumn;
  if (targetColumn === 'done') {
    card.completedAt = new Date().toISOString();
    showCelebration();
  } else {
    delete card.completedAt;
  }
  saveCards();
  renderBoard();
}

function deleteCard(id) {
  if (!confirm('このカードを削除しますか？')) return;
  cards = cards.filter(c => c.id !== id);
  saveCards();
  renderBoard();
}

function openModal(column) {
  currentColumn = column;
  document.getElementById('card-title').value = '';
  document.getElementById('card-desc').value = '';
  selectPriority('medium');
  document.getElementById('modal').classList.add('open');
  setTimeout(() => document.getElementById('card-title').focus(), 50);
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  currentColumn = '';
}

function closeModalOnOverlay(e) {
  if (e.target.id === 'modal') closeModal();
}

function addCard() {
  const title = document.getElementById('card-title').value.trim();
  if (!title) { document.getElementById('card-title').focus(); return; }
  const desc = document.getElementById('card-desc').value.trim();
  cards.push({ id: uid(), title, desc, column: currentColumn, priority: selectedPriority, createdAt: new Date().toISOString() });
  saveCards();
  renderBoard();
  closeModal();
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.currentTarget.classList.add('drag-over');
}

function onDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function onDrop(e, targetColumn) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');
  if (!dragCardId) return;
  // カード上でのdropはcard側で処理済み
  if (insertTarget) { insertTarget = null; dragCardId = ''; return; }
  const card = cards.find(c => c.id === dragCardId);
  if (card && card.column !== targetColumn) {
    card.column = targetColumn;
    if (targetColumn === 'done') {
      card.completedAt = new Date().toISOString();
      showCelebration();
    } else {
      delete card.completedAt;
    }
    saveCards();
    renderBoard();
  }
  dragCardId = '';
}

// ===== 🎉 達成アニメーション =====
function showCelebration() {
  const el = document.getElementById('celebration');
  el.classList.remove('show');
  void el.offsetWidth; // reflow
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2300);
}

// ===== 家計簿 =====
let kakeibo = JSON.parse(localStorage.getItem('kakeibo-records')) || [];
let editingId = null;

const today = new Date();
let viewYear  = today.getFullYear();
let viewMonth = today.getMonth() + 1;

function saveKakeibo() {
  localStorage.setItem('kakeibo-records', JSON.stringify(kakeibo));
}

function changeMonth(delta) {
  viewMonth += delta;
  if (viewMonth > 12) { viewMonth = 1;  viewYear++; }
  if (viewMonth < 1)  { viewMonth = 12; viewYear--; }
  renderKakeibo();
}

function submitKakeibo(e) {
  e.preventDefault();
  const dateVal     = document.getElementById('k-date').value;
  const typeVal     = document.getElementById('k-type').value;
  const amountVal   = parseInt(document.getElementById('k-amount').value, 10);
  const categoryVal = document.getElementById('k-category').value;
  const memoVal     = document.getElementById('k-memo').value.trim();

  if (!dateVal || isNaN(amountVal) || amountVal <= 0) return;

  if (editingId) {
    const rec = kakeibo.find(r => r.id === editingId);
    if (rec) {
      rec.date = dateVal; rec.type = typeVal;
      rec.amount = amountVal; rec.category = categoryVal; rec.memo = memoVal;
    }
    editingId = null;
    document.getElementById('k-submit-btn').textContent = '登録する';
    document.getElementById('k-cancel-btn').style.display = 'none';
  } else {
    kakeibo.push({ id: uid(), date: dateVal, type: typeVal,
                   amount: amountVal, category: categoryVal, memo: memoVal });
  }

  saveKakeibo();
  renderKakeibo();
  e.target.reset();
  document.getElementById('k-date').value = formatDate(new Date());
}

function cancelEdit() {
  editingId = null;
  document.getElementById('k-submit-btn').textContent = '登録する';
  document.getElementById('k-cancel-btn').style.display = 'none';
  document.getElementById('k-date').value = formatDate(new Date());
  document.getElementById('k-type').value = 'expense';
  document.getElementById('k-amount').value = '';
  document.getElementById('k-category').value = '食費';
  document.getElementById('k-memo').value = '';
}

function editRecord(id) {
  const rec = kakeibo.find(r => r.id === id);
  if (!rec) return;
  editingId = id;
  document.getElementById('k-date').value     = rec.date;
  document.getElementById('k-type').value     = rec.type;
  document.getElementById('k-amount').value   = rec.amount;
  document.getElementById('k-category').value = rec.category;
  document.getElementById('k-memo').value     = rec.memo;
  document.getElementById('k-submit-btn').textContent = '保存する';
  document.getElementById('k-cancel-btn').style.display = 'inline-block';
  document.getElementById('k-date').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function deleteRecord(id) {
  if (!confirm('この記録を削除しますか？')) return;
  kakeibo = kakeibo.filter(r => r.id !== id);
  saveKakeibo();
  renderKakeibo();
}

function formatDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function formatYen(n) {
  return '¥' + n.toLocaleString('ja-JP');
}

function renderKakeibo() {
  const label = `${viewYear}年${viewMonth}月`;
  document.getElementById('current-month-label').textContent = label;

  const prefix = `${viewYear}-${String(viewMonth).padStart(2,'0')}`;
  const monthly = kakeibo.filter(r => r.date.startsWith(prefix));

  // 集計
  let income = 0, expense = 0;
  monthly.forEach(r => {
    if (r.type === 'income') income += r.amount;
    else expense += r.amount;
  });
  document.getElementById('summary-income').textContent  = formatYen(income);
  document.getElementById('summary-expense').textContent = formatYen(expense);
  const balance = income - expense;
  const balEl = document.getElementById('summary-balance');
  balEl.textContent = formatYen(balance);
  balEl.style.color = balance < 0 ? '#eb5a46' : '#172b4d';

  // カテゴリ別グラフ
  const expRecords = monthly.filter(r => r.type === 'expense');
  const catMap = {};
  expRecords.forEach(r => { catMap[r.category] = (catMap[r.category] || 0) + r.amount; });
  const catEntries = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
  const chartEl = document.getElementById('category-chart');
  if (catEntries.length === 0) {
    chartEl.innerHTML = '<p class="chart-empty">支出記録がありません</p>';
  } else {
    const maxAmt = catEntries[0][1];
    chartEl.innerHTML = catEntries.map(([cat, amt], i) => {
      const pct = Math.round((amt / expense) * 100);
      const barW = Math.round((amt / maxAmt) * 100);
      return `
        <div class="chart-row">
          <span class="chart-label">${esc(cat)}</span>
          <div class="chart-bar-wrap">
            <div class="chart-bar bar-color-${i % 6}" style="width:${barW}%"></div>
          </div>
          <span class="chart-pct">${pct}%</span>
        </div>`;
    }).join('');
  }

  // 一覧
  const tbody = document.getElementById('kakeibo-tbody');
  const sorted = [...monthly].sort((a, b) => b.date.localeCompare(a.date));
  if (sorted.length === 0) {
    tbody.innerHTML = '';
    document.getElementById('kakeibo-empty').style.display = 'block';
    document.getElementById('kakeibo-table').style.display = 'none';
  } else {
    document.getElementById('kakeibo-empty').style.display = 'none';
    document.getElementById('kakeibo-table').style.display = '';
    tbody.innerHTML = sorted.map(r => `
      <tr>
        <td>${esc(r.date)}</td>
        <td><span class="badge-${r.type}">${r.type === 'income' ? '収入' : '支出'}</span></td>
        <td>${formatYen(r.amount)}</td>
        <td>${esc(r.category)}</td>
        <td>${esc(r.memo)}</td>
        <td style="white-space:nowrap">
          <button class="btn-edit" onclick="editRecord('${r.id}')">編集</button>
          <button class="btn-del"  onclick="deleteRecord('${r.id}')">✕</button>
        </td>
      </tr>`).join('');
  }
}

// ===== キーボードショートカット =====
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Enter' && e.ctrlKey &&
      document.getElementById('modal').classList.contains('open')) {
    addCard();
  }
});

// ===== 初期化 =====
renderDate();
renderBoard();
document.getElementById('k-date').value = formatDate(new Date());
renderKakeibo();
