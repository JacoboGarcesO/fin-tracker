'use strict';

// ─── Constants ────────────────────────────────────────────────────────────────

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const SUELDO = 5_300_000;
const NOW_M = new Date().getMonth();

const CAT_ROW = {
  'Entrada': 'row-in',
  'Gasto Fijo': 'row-fi',
  'Gasto Variable': 'row-va',
  'Ahorro': 'row-ah',
  'Entretenimiento': 'row-en',
};

const CAT_BX = {
  'Entrada': ['bx-in', 'Entrada'],
  'Gasto Fijo': ['bx-fi', 'Fijo'],
  'Gasto Variable': ['bx-va', 'Variable'],
  'Ahorro': ['bx-ah', 'Ahorro'],
  'Entretenimiento': ['bx-en', 'Entret.'],
};

const TITLES = {
  'all': 'Todas las entradas y salidas',
  'Entrada': 'Entradas',
  'Gasto Fijo': 'Gastos fijos',
  'Gasto Variable': 'Gastos variables',
  'Ahorro': 'Ahorro',
  'Entretenimiento': 'Entretenimiento',
};

const CAT_LABEL_SHORT = {
  'Gasto Fijo': 'Fijos',
  'Gasto Variable': 'Variable',
  'Ahorro': 'Ahorro',
  'Entretenimiento': 'Entret.',
};

// ─── Default data ─────────────────────────────────────────────────────────────

const DEFAULT_ITEMS = () => [
  { id: 1, cat: 'Entrada', desc: 'Sueldo mensual', asig: 5_300_000, real: 5_300_000, freq: 'Mensual', status: 'Sí' },
  { id: 2, cat: 'Gasto Fijo', desc: 'Arriendo', asig: 990_000, real: 0, freq: 'Mensual', status: 'Sí' },
  { id: 3, cat: 'Gasto Fijo', desc: 'Servicios', asig: 145_000, real: 0, freq: 'Mensual', status: 'Sí' },
  { id: 4, cat: 'Gasto Fijo', desc: 'Suscripciones', asig: 65_000, real: 0, freq: 'Mensual', status: 'Sí' },
  { id: 5, cat: 'Gasto Fijo', desc: 'Internet', asig: 120_000, real: 0, freq: 'Mensual', status: 'Sí' },
  { id: 6, cat: 'Gasto Fijo', desc: 'Tarjeta Crédito', asig: 550_000, real: 0, freq: 'Mensual', status: 'Sí' },
  { id: 7, cat: 'Gasto Fijo', desc: 'Préstamos', asig: 250_000, real: 0, freq: 'Mensual', status: 'No' },
  { id: 8, cat: 'Gasto Fijo', desc: 'Mascotas', asig: 142_000, real: 0, freq: 'Mensual', status: 'Sí' },
  { id: 9, cat: 'Gasto Fijo', desc: 'Parqueadero', asig: 150_000, real: 0, freq: 'Mensual', status: 'Sí' },
  { id: 10, cat: 'Gasto Variable', desc: 'Alimentación', asig: 1_000_000, real: 0, freq: 'Mensual', status: 'Sí' },
  { id: 11, cat: 'Ahorro', desc: 'Objetivo', asig: 1_400_000, real: 0, freq: 'Mensual', status: 'Sí' },
  { id: 12, cat: 'Entretenimiento', desc: 'Salidas', asig: 500_000, real: 0, freq: 'Mensual', status: 'Sí' },
];

// ─── State ────────────────────────────────────────────────────────────────────

const store = Object.fromEntries(
  Array.from({ length: 12 }, (_, i) => [
    i,
    { items: i === NOW_M ? DEFAULT_ITEMS() : [], nextId: 20 },
  ])
);

let curMonth = NOW_M;
let curFilter = 'all';
let editId = null;

// ─── Formatters ───────────────────────────────────────────────────────────────

const fmt = n => '$' + Math.round(n).toLocaleString('es-CO');
const fmtS = n => {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n}`;
};

// ─── Stats helpers ────────────────────────────────────────────────────────────

function mStats(mi) {
  const items = store[mi].items;
  const nonEntry = items.filter(r => r.cat !== 'Entrada');
  return {
    income: items.filter(r => r.cat === 'Entrada').reduce((s, r) => s + r.real, 0),
    budget: nonEntry.reduce((s, r) => s + r.asig, 0),
    spent: nonEntry.reduce((s, r) => s + r.real, 0),
    saved: items.filter(r => r.cat === 'Ahorro').reduce((s, r) => s + r.real, 0),
    hasData: items.length > 0,
  };
}

// ─── Year view ────────────────────────────────────────────────────────────────

function renderYear() {
  let tBudget = 0, tSpent = 0, tSaved = 0;

  const html = MONTHS.map((name, i) => {
    const { budget, spent, saved, hasData } = mStats(i);
    tBudget += budget;
    tSpent += spent;
    tSaved += saved;

    const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
    const over = spent > budget && budget > 0;
    const isCur = i === NOW_M;
    const barCls = over ? 'mc-bar--over' : 'mc-bar--ok';

    return `
      <div class="month-card${isCur ? ' current' : ''}" data-month="${i}">
        <div class="mc-header">
          <div class="mc-name">${name}<span class="mc-dot"></span></div>
          <div class="mc-num">${String(i + 1).padStart(2, '0')}</div>
        </div>
        <div class="mc-meta">${isCur ? 'Mes actual' : '2025'}</div>
        ${hasData ? `
          <div class="mc-bar-wrap">
            <div class="mc-bar ${barCls}" style="width:${pct}%"></div>
          </div>
          <div class="mc-nums">
            <span class="mc-dim">${fmtS(spent)}</span>
            <span class="${over ? 'mc-over' : 'mc-ok'}">${over ? '↑ excedido' : '✓'}</span>
          </div>
        ` : '<div class="mc-empty">Sin datos · click para abrir</div>'}
      </div>`;
  }).join('');

  document.getElementById('months-grid').innerHTML = html;
  document.getElementById('yt-budget').textContent = fmt(tBudget);
  document.getElementById('yt-spent').textContent = fmt(tSpent);
  document.getElementById('yt-saved').textContent = fmt(tSaved);
}

// ─── Navigation ───────────────────────────────────────────────────────────────

function goMonth(mi) {
  curMonth = mi;
  curFilter = 'all';

  document.querySelectorAll('.fb').forEach(b => (b.className = 'fb'));
  document.getElementById('fb-all').className = 'fb on-all';
  document.getElementById('year-view').classList.add('is-hidden');
  document.getElementById('month-view').classList.remove('is-hidden');
  document.getElementById('mv-title').innerHTML = `${MONTHS[mi]} <span>2025</span>`;

  renderMonth();
}

function goYear() {
  document.getElementById('month-view').classList.add('is-hidden');
  document.getElementById('year-view').classList.remove('is-hidden');
  renderYear();
}

// ─── Filter ───────────────────────────────────────────────────────────────────

function setF(filter, btn, activeCls) {
  curFilter = filter;
  document.querySelectorAll('.fb').forEach(b => (b.className = 'fb'));
  btn.className = `fb ${activeCls}`;
  renderMonth();
}

// ─── Month view ───────────────────────────────────────────────────────────────

function renderMonth() {
  const items = store[curMonth].items;
  const filtered = curFilter === 'all' ? items : items.filter(r => r.cat === curFilter);

  document.getElementById('tbl-ttl').textContent = TITLES[curFilter] ?? curFilter;
  document.getElementById('tbl-count').textContent = filtered.length;

  // KPIs
  const { income, budget, spent } = mStats(curMonth);
  const remain = SUELDO - spent;

  document.getElementById('kpi-inc').textContent = fmt(income || SUELDO);
  document.getElementById('kpi-bud').textContent = fmt(budget);

  const kpiSpe = document.getElementById('kpi-spe');
  kpiSpe.textContent = fmt(spent);
  kpiSpe.className = `kpi-val ${spent > budget ? 'r' : 'a'}`;

  const kpiRem = document.getElementById('kpi-rem');
  kpiRem.textContent = fmt(remain);
  kpiRem.className = `kpi-val ${remain < 0 ? 'r' : 'g'}`;

  // Flow strip
  const totalIn = income || SUELDO;
  const totalOut = spent;
  const net = totalIn - totalOut;
  const outCats = [...new Set(
    items.filter(r => r.cat !== 'Entrada' && r.real > 0).map(r => r.cat)
  )];

  document.getElementById('fl-in').textContent = fmt(totalIn);
  document.getElementById('fl-out').textContent = fmt(totalOut);
  document.getElementById('fl-out-cats').textContent = outCats.length
    ? outCats.map(c => CAT_LABEL_SHORT[c] ?? c).join(' · ')
    : 'sin gastos reales aún';

  const netEl = document.getElementById('fl-net');
  netEl.textContent = fmt(Math.abs(net));
  netEl.className = `flow-net-val ${net >= 0 ? 'g' : 'r'}`;

  // Rows
  const tbody = document.getElementById('tbody');

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-msg">Sin items en esta categoría</td></tr>';
    return;
  }

  const rows = filtered.map(r => {
    const isIn = r.cat === 'Entrada';
    const [bc, bl] = CAT_BX[r.cat] ?? ['bx-fi', r.cat];
    const diff = r.asig - r.real;

    const diffHtml = (!isIn && r.real > 0)
      ? `<span class="mono ${diff >= 0 ? 'c-green' : 'c-red'}">${diff >= 0 ? '+' : ''}${fmt(diff)}</span>`
      : '<span class="mono dim">—</span>';

    const realCell = isIn
      ? `<span class="mono c-green">${fmt(r.real)}</span>`
      : `<input type="number" value="${r.real}" data-id="${r.id}">`;

    const dirIcon = isIn
      ? '<span class="dir dir-in">↑</span>'
      : '<span class="dir dir-out">↓</span>';

    return `
      <tr class="${CAT_ROW[r.cat] ?? ''}">
        <td class="td-cat">${dirIcon}<span class="bx ${bc}">${bl}</span></td>
        <td class="td-desc">${r.desc}</td>
        <td class="mono dim td-freq">${r.freq}</td>
        <td class="mono dim">${fmt(r.asig)}</td>
        <td>${realCell}</td>
        <td>${diffHtml}</td>
        <td>
          <button type="button" class="tag ${r.status === 'Sí' ? 'tag-y' : 'tag-n'}"
                  data-action="toggle" data-id="${r.id}">
            ${r.status === 'Sí' ? 'Pagado' : 'Pendiente'}
          </button>
        </td>
        <td class="td-actions">
          <button type="button" class="btn-xs" data-action="edit" data-id="${r.id}" title="Editar">
            <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M8 1.5l2.5 2.5-6 6H2V7.5l6-6z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>
              <path d="M7 2.5l2 2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
            </svg>
          </button>
          <button type="button" class="btn-xs del" data-action="del" data-id="${r.id}" title="Eliminar">
            <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2 3h8M4.5 3V2h3v1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M3 3l.7 7h4.6L9 3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </td>
      </tr>`;
  });

  const nonEntry = filtered.filter(r => r.cat !== 'Entrada');
  const tAsig = nonEntry.reduce((s, r) => s + r.asig, 0);
  const tReal = nonEntry.reduce((s, r) => s + r.real, 0);
  const tRow = curFilter !== 'Entrada'
    ? `<tr class="total-row">
         <td>Total</td>
         <td colspan="2"></td>
         <td class="mono">${fmt(tAsig)}</td>
         <td class="mono">${fmt(tReal)}</td>
         <td></td><td></td><td></td>
       </tr>`
    : '';

  tbody.innerHTML = rows.join('') + tRow;
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

function updReal(id, value) {
  const item = store[curMonth].items.find(x => x.id === id);
  if (item) {
    item.real = Number(value) || 0;
    renderMonth();
  }
}

function toggleS(id) {
  const item = store[curMonth].items.find(x => x.id === id);
  if (item) {
    item.status = item.status === 'Sí' ? 'No' : 'Sí';
    renderMonth();
  }
}

function delItem(id) {
  if (!confirm('¿Eliminar?')) return;
  store[curMonth].items = store[curMonth].items.filter(x => x.id !== id);
  renderMonth();
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function openModal(id = null) {
  editId = id;
  const item = id ? store[curMonth].items.find(x => x.id === id) : null;

  document.getElementById('modal-ttl').textContent = id ? 'Editar item' : 'Nuevo item';
  document.getElementById('m-cat').value = item?.cat ?? 'Gasto Fijo';
  document.getElementById('m-desc').value = item?.desc ?? '';
  document.getElementById('m-asig').value = item?.asig ?? '';
  document.getElementById('m-real').value = item?.real ?? '';
  document.getElementById('m-freq').value = item?.freq ?? 'Mensual';
  document.getElementById('m-status').value = item?.status ?? 'Sí';

  document.getElementById('overlay').classList.add('is-open');
  document.getElementById('m-desc').focus();
}

function closeModal() {
  document.getElementById('overlay').classList.remove('is-open');
  editId = null;
}

function saveItem() {
  const desc = document.getElementById('m-desc').value.trim();
  if (!desc) {
    alert('Ingresa una descripción');
    return;
  }

  const obj = {
    cat: document.getElementById('m-cat').value,
    desc,
    asig: Number(document.getElementById('m-asig').value) || 0,
    real: Number(document.getElementById('m-real').value) || 0,
    freq: document.getElementById('m-freq').value,
    status: document.getElementById('m-status').value,
  };

  const s = store[curMonth];
  if (editId) {
    Object.assign(s.items.find(x => x.id === editId), obj);
  } else {
    s.items.push({ id: s.nextId++, ...obj });
  }

  closeModal();
  renderMonth();
}

// ─── Bootstrap ────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {

  // Navigation
  document.getElementById('btn-back').addEventListener('click', goYear);

  // Month grid: event delegation
  document.getElementById('months-grid').addEventListener('click', e => {
    const card = e.target.closest('.month-card[data-month]');
    if (card) goMonth(Number(card.dataset.month));
  });

  // Filter buttons: event delegation
  document.getElementById('filter-row').addEventListener('click', e => {
    const btn = e.target.closest('.fb[data-filter]');
    if (!btn) return;
    setF(btn.dataset.filter, btn, btn.dataset.cls);
  });

  // Table: event delegation for inputs and action buttons
  document.getElementById('tbody').addEventListener('change', e => {
    const input = e.target.closest('input[type="number"][data-id]');
    if (input) updReal(Number(input.dataset.id), input.value);
  });

  document.getElementById('tbody').addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    switch (btn.dataset.action) {
      case 'toggle': toggleS(id); break;
      case 'edit': openModal(id); break;
      case 'del': delItem(id); break;
    }
  });

  // Modal controls
  document.getElementById('btn-add').addEventListener('click', () => openModal());
  document.getElementById('btn-cancel').addEventListener('click', closeModal);
  document.getElementById('btn-save').addEventListener('click', saveItem);

  document.getElementById('overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('overlay')) closeModal();
  });

  // Close modal with Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });

  // Initial render
  renderYear();
});
