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
