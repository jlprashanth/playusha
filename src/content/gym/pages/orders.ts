import type { MockPage } from '../../types';

/**
 * Orders table: filter chips, a header row, five data rows with a checkbox
 * and per-row View / Cancel buttons. This is where row scoping and
 * filter({ hasText }) get practised.
 *
 * Traps on purpose:
 * - "Cancel" is a substring of the "Cancelled" chip and status, so
 *   getByRole('button', { name: 'Cancel' }) resolves to 6, not 5
 * - "Ravi" is in two rows (Ravi Kumar, Ravi Teja)
 * - "Pending" is a chip AND a status in two rows
 * - Cancel is disabled on every row that cannot be cancelled
 * - #1043's checkbox is already ticked
 */

interface Row {
  id: string;
  customer: string;
  status: 'Shipped' | 'Pending' | 'Delivered' | 'Cancelled';
  total: string;
  canCancel: boolean;
  ticked?: boolean;
}

const rows: Row[] = [
  { id: '1041', customer: 'Anjali Rao', status: 'Shipped', total: '₹2,499', canCancel: false },
  { id: '1042', customer: 'Ravi Kumar', status: 'Pending', total: '₹1,799', canCancel: true },
  { id: '1043', customer: 'Meera Iyer', status: 'Delivered', total: '₹8,999', canCancel: false, ticked: true },
  { id: '1044', customer: 'Ravi Teja', status: 'Pending', total: '₹299', canCancel: true },
  { id: '1045', customer: 'Sana Shaikh', status: 'Cancelled', total: '₹1,999', canCancel: false },
];

const row = (r: Row) => `
      <tr>
        <td><input type="checkbox" aria-label="Select order #${r.id}"${r.ticked ? ' checked' : ''}${['1043', '1044', '1045'].includes(r.id) ? ` data-gym="tick-${r.id}"` : ''}></td>
        <td class="mono">#${r.id}</td>
        <td>${r.customer}</td>
        <td><span class="status ${r.status.toLowerCase()}">${r.status}</span></td>
        <td class="num">${r.total}</td>
        <td><div class="actions"><button type="button" class="btn small">View</button> <button type="button" class="btn small"${r.canCancel ? '' : ' disabled'}${r.id === '1042' ? ' data-gym="cancel-1042"' : ''}>Cancel</button></div></td>
      </tr>`;

export const orders: MockPage = {
  id: 'orders',
  title: { en: 'Shopwise Admin · Orders', te: 'Shopwise Admin · Orders' },
  html: `
<header class="admin">
  <span class="logo">Shopwise Admin</span>
  <nav class="tabs">
    <a href="#orders" class="tab current">Orders</a>
    <a href="#products" class="tab">Products</a>
    <a href="#customers" class="tab">Customers</a>
  </nav>
</header>
<main class="content">
  <h1>Orders</h1>
  <div class="toolbar">
    <div class="chips">
      <button type="button" class="chip on">All</button>
      <button type="button" class="chip" data-gym="chip-pending">Pending</button>
      <button type="button" class="chip">Shipped</button>
      <button type="button" class="chip">Delivered</button>
      <button type="button" class="chip">Cancelled</button>
    </div>
    <button type="button" class="btn">Export CSV</button>
  </div>
  <div class="table-wrap">
    <table class="orders">
      <thead>
        <tr>
          <th>Select</th>
          <th>Order</th>
          <th>Customer</th>
          <th>Status</th>
          <th class="num">Total</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>${rows.map(row).join('')}
      </tbody>
    </table>
  </div>
</main>
`,
  css: `
:host { font: 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1e1b2e; background: #f7f6fb; min-width: 600px; }
.admin { display: flex; align-items: center; gap: 16px; padding: 10px 14px; background: #1e1b4b; }
.logo { font-weight: 800; color: #e0e7ff; }
.tabs { display: flex; gap: 4px; }
.tab { color: #c7d2fe; text-decoration: none; padding: 4px 9px; border-radius: 6px; font-size: 13px; }
.tab.current { background: #312e81; color: #fff; }
.content { padding: 14px; }
h1 { margin: 0 0 10px; font-size: 21px; }
.toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { font: inherit; font-size: 13px; padding: 4px 11px; border-radius: 999px; border: 1px solid #c4b5fd; background: #fff; color: #4c1d95; cursor: pointer; }
.chip.on { background: #4c1d95; color: #fff; border-color: #4c1d95; }
.btn { font: inherit; font-weight: 600; font-size: 13px; padding: 5px 11px; border-radius: 7px; border: 1px solid #c7c3d9; background: #fff; color: #1e1b2e; cursor: pointer; }
.btn[disabled] { color: #a8a3b8; background: #f3f2f7; cursor: not-allowed; }
.small { padding: 3px 9px; font-size: 12px; }
.table-wrap { background: #fff; border: 1px solid #e4e2ee; border-radius: 10px; }
.orders { border-collapse: collapse; width: 100%; min-width: 560px; }
th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #eeedf4; white-space: nowrap; }
th { font-size: 12px; text-transform: uppercase; letter-spacing: .4px; color: #6b6785; background: #faf9fd; }
.num { text-align: right; }
.mono { font-family: ui-monospace, Menlo, Consolas, monospace; }
.actions { display: flex; gap: 6px; }
.status { font-size: 12px; font-weight: 600; padding: 2px 8px; border-radius: 999px; }
.shipped { background: #dbeafe; color: #1e40af; }
.pending { background: #fef3c7; color: #92400e; }
.delivered { background: #dcfce7; color: #166534; }
.cancelled { background: #fee2e2; color: #991b1b; }
`,
};
