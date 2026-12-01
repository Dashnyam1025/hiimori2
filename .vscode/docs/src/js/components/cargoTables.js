import { el } from './dom.js';
import { cargoCode } from './cargoCard.js';

export function renderCargoTables(rows, selected) {
  const root = el('div');
  const date = (value) => value ? new Date(value).toLocaleString('mn-MN', { timeZone: 'Asia/Ulaanbaatar' }) : '—';
  const groups = {
    cargo: {
      title: 'Ачааны мэдээлэл',
      columns: ['Ачааны дугаар', 'Ачааны нэр', 'Чиглэл', 'Төлөв'],
      values: (row) => [cargoCode(row.id), row.description,
        row.direction === 'outgoing' ? 'Улаанбаатар → ' + row.province + ', ' + row.district : row.province + ', ' + row.district + ' → Улаанбаатар',
        row.direction === 'outgoing' ? (row.dispatched_at ? 'Унаанд тавьсан' : 'Унаанд тавиагүй') : (row.arrived_at ? 'Ирсэн' : 'Ирээгүй')]
    },
    payment: {
      title: 'Төлбөрийн мэдээлэл',
      columns: ['Ачааны дугаар', 'Тээврийн төлбөр', 'Төлбөрийн төлөв'],
      values: (row) => [cargoCode(row.id), row.fee.toLocaleString('mn-MN') + ' ₮', row.paid_at ? 'Төлөгдсөн' : 'Төлөгдөөгүй']
    },
    vehicle: {
      title: 'Унааны мэдээлэл',
      columns: ['Ачааны дугаар', 'Унаа', 'Улсын дугаар', 'Жолоочийн утас', 'Унаанд тавьсан цаг'],
      values: (row) => [cargoCode(row.id), row.vehicle || '—', row.plate || '—', row.driver || '—', date(row.dispatched_at)]
    }
  };
  for (const key of selected) {
    const group = groups[key];
    const wrapper = el('div', '', 'table-container app-tbl');
    const table = el('table', '', 'table is-striped is-bordered is-hoverable is-fullwidth');
    const head = el('thead');
    const headRow = el('tr');
    group.columns.forEach((label) => headRow.append(el('th', label)));
    head.append(headRow);
    const body = el('tbody');
    rows.forEach((row) => {
      const line = el('tr');
      group.values(row).forEach((value) => line.append(el('td', value)));
      body.append(line);
    });
    table.append(head, body);
    wrapper.append(el('h2', group.title, 'subtitle app-subtitle'), table);
    root.append(wrapper);
  }
  return root;
}
