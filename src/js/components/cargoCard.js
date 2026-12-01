import { el, link } from './dom.js';

const money = new Intl.NumberFormat('mn-MN');
const date = new Intl.DateTimeFormat('mn-MN', {
  timeZone: 'Asia/Ulaanbaatar', dateStyle: 'medium', timeStyle: 'short'
});
export const cargoCode = (id) => `HM-${String(id).padStart(4, '0')}`;


function detail(list, label, content) {
  const row = el('div');
  const value = el('dd');
  value.append(content);
  row.append(el('dt', label), value);
  list.append(row);
}

export function cargoCard(cargo, { admin = false, contact = {} } = {}) {
  const item = el('article', '', 'cargo');
  const header = el('header');
  const badges = el('div', '', 'badges');
  const outgoing = cargo.direction === 'outgoing';
  const moving = cargo.dispatched_at || cargo.arrived_at;
  const status = outgoing ? (moving ? 'Унаанд тавьсан' : 'Унаанд тавиагүй') :
    (moving ? 'Ирсэн · Авахад бэлэн' : 'Ирээгүй');
  badges.append(el('span', status, moving ? 'badge good' : 'badge'));
  badges.append(el('span', cargo.paid_at ? 'Төлөгдсөн' : 'Төлөгдөөгүй', cargo.paid_at ? 'badge good' : 'badge'));
  header.append(el('span', cargoCode(cargo.id), 'code'), badges);

  const region = `${cargo.province}, ${cargo.district}`;
  const route = outgoing ? `Улаанбаатар → ${region}` : `${region} → Улаанбаатар`;
  const details = el('dl');
  detail(details, 'Тээврийн төлбөр', `${money.format(cargo.fee)} ₮`);
  detail(details, 'Бүртгэсэн', date.format(new Date(cargo.created_at)));
  if (admin) {
    detail(details, 'Үйлчлүүлэгчийн утас', cargo.phone);
    if (cargo.tracking_code) detail(details, 'Хайлтын код', cargo.tracking_code);
    if (cargo.paid_at) detail(details, 'Төлбөр баталгаажуулсан', date.format(new Date(cargo.paid_at)));
  }
  if (cargo.dispatched_at) {
    detail(details, 'Унаанд тавьсан цаг', date.format(new Date(cargo.dispatched_at)));
    detail(details, 'Унаа', cargo.vehicle);
    detail(details, 'Улсын дугаар', cargo.plate);
    detail(details, 'Жолоочийн утас', link(cargo.driver, `tel:+976${cargo.driver}`));
  }
  if (cargo.arrived_at) {
    detail(details, 'Ирсэн цаг', date.format(new Date(cargo.arrived_at)));
    if (contact.address) detail(details, 'Авах хаяг', contact.address);
    if (contact.map) detail(details, 'Газрын зураг', link('Байршил харах ↗', contact.map));
  }
  item.append(header, el('h3', cargo.description), el('p', route), details);
  return item;
}
