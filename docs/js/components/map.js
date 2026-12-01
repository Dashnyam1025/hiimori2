import { t } from '../i18n/i18n.js';

export const serviceRegions = {
  'Баруун бүс': { 'Bayan-Ulgii': 'Баян-Өлгий', 'Govi-Altai': 'Говь-Алтай', Zavkhan: 'Завхан', Uvs: 'Увс', Khovd: 'Ховд' },
  'Хангайн бүс': { Arkhangai: 'Архангай', Bayankhongor: 'Баянхонгор', Bulgan: 'Булган', Orkhon: 'Орхон', Uvurkhangai: 'Өвөрхангай', Khuvsgul: 'Хөвсгөл' },
  'Төвийн бүс': { 'Govi-Sumber': 'Говьсүмбэр', 'Darkhan-Uul': 'Дархан-Уул', Dornogovi: 'Дорноговь', Dundgovi: 'Дундговь', Umnugovi: 'Өмнөговь', Selenge: 'Сэлэнгэ', Tuv: 'Төв' }
};
export async function mountServiceMap(root) {
  const response = await fetch('./img/map.svg');
  if (!response.ok) throw new Error('Газрын зураг ачаалахад алдаа гарлаа.');
  root.innerHTML = await response.text();
  const svg = root.querySelector('svg');
  const names = Object.assign({}, ...Object.values(serviceRegions));
  const ns = 'http://www.w3.org/2000/svg';
  for (const path of svg.querySelectorAll('path[name]')) {
    const key = path.getAttribute('name');
    path.style.fill = names[key] ? '#2bac73' : '#dbe8e1';
    if (!names[key]) continue;
    const bounds = path.getBBox();
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    const marker = document.createElementNS(ns, 'use');
    marker.setAttribute('href', '#map-pin');
    marker.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(.7)');
    marker.setAttribute('tabindex', '0');
    marker.setAttribute('role', 'button');
    marker.setAttribute('aria-label', names[key]);
    marker.style.cursor = 'pointer';
    const title = document.createElementNS(ns, 'title');
    title.textContent = names[key];
    marker.append(title);
    const select = () => {
      document.getElementById('map-selection').textContent = t(names[key]) + ' — ' + t('Бүх сум руу ачаа илгээнэ');
    };
    marker.addEventListener('click', select);
    marker.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); }
    });
    svg.append(marker);
  }
}
