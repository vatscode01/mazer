// Point this at a real endpoint that returns the same shape as data.json.
const DATA_URL = 'assets/static/data/data.json';

const $ = (selector) => document.querySelector(selector);
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const formats = {
  currency: (v) => money.format(v),
  number: (v) => v.toLocaleString('en-IN'),
  percent: (v) => `${v}%`,
};
const badges = { Paid: 'success', Pending: 'warning', Refunded: 'danger' };
const state = { orders: [], query: '', status: '', key: 'date', direction: -1 };
let charts = [];

// Builds elements with textContent, so data is never parsed as HTML.
function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function renderKpis(kpis) {
  $('#kpis').replaceChildren(...kpis.map((k) => {
    const col = el('div', 'col-12 col-sm-6 col-xl-3');
    const card = el('div', 'card kpi');
    const body = el('div', 'card-body');
    const good = k.lowerIsBetter ? k.change < 0 : k.change > 0;
    body.append(
      el('i', `bi bi-${k.icon}`),
      el('h6', 'text-muted mt-2', k.label),
      el('h4', '', formats[k.format](k.value)),
      el('small', good ? 'text-success' : 'text-danger', `${k.change > 0 ? '+' : ''}${k.change}${k.format === 'percent' ? ' points' : '%'} vs last month`),
    );
    card.append(body);
    col.append(card);
    return col;
  }));
}

function renderCharts({ revenue, categories }) {
  charts.forEach((chart) => chart.destroy());
  const dark = document.documentElement.getAttribute('data-bs-theme') === 'dark';
  const base = { theme: { mode: dark ? 'dark' : 'light' } };
  charts = [
    new ApexCharts($('#revenue-chart'), {
      ...base,
      chart: { type: 'area', height: 300, toolbar: { show: false }, background: 'transparent' },
      series: [{ name: 'Revenue', data: revenue.values }],
      xaxis: { categories: revenue.months },
      yaxis: { labels: { formatter: (v) => `₹${(v / 100000).toFixed(1)}L` } },
      colors: ['#0f766e'],
      dataLabels: { enabled: false },
    }),
    new ApexCharts($('#category-chart'), {
      ...base,
      chart: { type: 'donut', height: 300, background: 'transparent' },
      series: categories.values,
      labels: categories.labels,
      colors: ['#0f766e', '#d97706', '#2563eb', '#be185d'],
      legend: { position: 'bottom' },
    }),
  ];
  charts.forEach((chart) => chart.render());
}

function renderOrders() {
  const { orders, query, status, key, direction } = state;
  const rows = orders
    .filter((o) => (!status || o.status === status) && `${o.id} ${o.customer}`.toLowerCase().includes(query))
    .sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * direction)
    .map((o) => {
      const tr = el('tr');
      const badge = el('td');
      badge.append(el('span', `badge bg-light-${badges[o.status] ?? 'secondary'}`, o.status));
      tr.append(el('td', '', o.id), el('td', '', o.customer), el('td', 'text-nowrap', o.date), el('td', 'text-end', money.format(o.amount)), badge);
      return tr;
    });
  if (!rows.length) {
    const tr = el('tr');
    const td = el('td', 'text-center text-muted', 'No orders match. Clear the search or filter.');
    td.colSpan = 5;
    tr.append(td);
    rows.push(tr);
  }
  $('#orders').replaceChildren(...rows);
}

async function load() {
  const message = $('#load-status');
  message.className = 'alert alert-light-primary';
  message.textContent = 'Loading data…';
  $('#refresh').disabled = true;
  try {
    const response = await fetch(DATA_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    $('#dashboard').classList.remove('d-none');
    renderKpis(data.kpis);
    renderCharts(data);
    state.orders = data.orders;
    renderOrders();
    message.classList.add('d-none');
  } catch (error) {
    message.className = 'alert alert-danger';
    message.textContent = `Couldn’t load data (${error.message}). Check the data source, then select Refresh data.`;
  } finally {
    $('#refresh').disabled = false;
  }
}

$('#refresh').addEventListener('click', load);
$('#search').addEventListener('input', (e) => { state.query = e.target.value.trim().toLowerCase(); renderOrders(); });
$('#status').addEventListener('change', (e) => { state.status = e.target.value; renderOrders(); });
document.querySelectorAll('.sort').forEach((button) => button.addEventListener('click', () => {
  state.direction = state.key === button.dataset.key ? -state.direction : -1;
  state.key = button.dataset.key;
  document.querySelectorAll('th[aria-sort]').forEach((th) => th.removeAttribute('aria-sort'));
  button.parentElement.setAttribute('aria-sort', state.direction === 1 ? 'ascending' : 'descending');
  renderOrders();
}));
$('#toggle-dark').addEventListener('change', () => setTimeout(load, 100));

load();
