import { renderPageLayout } from '../layouts/pageLayout.js';
import { t } from '../i18n/i18n.js';

export function estimateCargo({ weight, length, width, height, quantity, kgRate, volumeRate, handling }) {
  const values = [weight, length, width, height, quantity, kgRate, volumeRate, handling];
  if (!values.every(Number.isFinite) || values.some((value) => value < 0) ||
      weight <= 0 || length <= 0 || width <= 0 || height <= 0 ||
      !Number.isInteger(quantity) || quantity < 1 || quantity > 10000) {
    throw new Error('Утгуудыг зөв оруулна уу.');
  }
  const volume = length * width * height / 1000000 * quantity;
  const totalWeight = weight * quantity;
  const weightPrice = totalWeight * kgRate;
  const volumePrice = volume * volumeRate;
  const fee = Math.ceil(Math.max(weightPrice, volumePrice) + handling);
  if (![volume, totalWeight, fee].every(Number.isFinite)) throw new Error('Утгууд хэт их байна.');
  return { volume, totalWeight, weightPrice, volumePrice, fee };
}

export function mountCalculationPage() {
  document.getElementById('calculation-page').innerHTML = renderPageLayout({
    title: 'Ачааны төлбөрийн тооцоолуур',
    content: `<div class="columns"><div class="column is-5">
      <div class="box"><h2 class="title is-5">Ачааны хэмжээ</h2>
      <form id="estimate"><label>Нэг ачааны жин (кг)<input name="weight" type="number" min=".01" max="100000" step="any" value="10" required></label>
      <div class="columns is-mobile"><label class="column">Урт (см)<input name="length" type="number" min=".01" max="10000" step="any" value="50" required></label>
      <label class="column">Өргөн (см)<input name="width" type="number" min=".01" max="10000" step="any" value="40" required></label>
      <label class="column">Өндөр (см)<input name="height" type="number" min=".01" max="10000" step="any" value="30" required></label></div>
      <label>Ижил хэмжээтэй ачааны тоо<input name="quantity" type="number" min="1" max="10000" step="1" value="1" required></label>
      <h3 class="title is-6 mt-4">Засаж болох жишиг тариф</h3>
      <label>Нэг кг үнэ (₮)<input name="kgRate" type="number" min="0" max="100000000" step="any" value="1500" required></label>
      <label>Нэг м³ үнэ (₮)<input name="volumeRate" type="number" min="0" max="100000000" step="any" value="150000" required></label>
      <label>Нэмэлт хураамж (₮)<input name="handling" type="number" min="0" max="100000000" step="any" value="0" required></label>
      <button type="submit" class="button is-primary">Тооцоолох</button>
      </form></div></div><div class="column is-7"><div id="estimate-result" aria-live="polite"></div>
      <div class="content mt-5"><h2 class="title is-5">Тооцоолох арга</h2>
      <p>Эзлэхүүн = урт × өргөн × өндөр × тоо ÷ 1,000,000.</p>
      <p>Жингээр болон эзлэхүүнээр бодсон төлбөрийн их дүн дээр нэмэлт хураамжийг нэмнэ.</p>
      <p>Жишиг тарифыг ажилтнаас авсан тарифаар засаж тооцоолоорой. Эцсийн төлбөрийг ачаа бүртгэхэд баталгаажуулна.</p>
      </div></div></div>`
  });
  const form = document.getElementById('estimate');
  const output = document.getElementById('estimate-result');
  const showResult = () => {
    try {
      const input = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, Number(value)]));
      const result = estimateCargo(input);
      const rows = [
        ['Нийт жин', result.totalWeight.toLocaleString('mn-MN') + ' кг'],
        ['Нийт эзлэхүүн', result.volume.toLocaleString('mn-MN', { maximumFractionDigits: 6 }) + ' м³'],
        ['Жингээр бодсон', result.weightPrice.toLocaleString('mn-MN') + ' ₮'],
        ['Эзлэхүүнээр бодсон', result.volumePrice.toLocaleString('mn-MN') + ' ₮'],
        ['Төлбөрийн баримжаа', result.fee.toLocaleString('mn-MN') + ' ₮']
      ];
      output.replaceChildren();
      const title = document.createElement('h2');
      title.className = 'title is-4 has-text-primary';
      title.textContent = t('Тооцооллын үр дүн');
      const table = document.createElement('table');
      table.className = 'table is-bordered is-striped is-fullwidth';
      const body = document.createElement('tbody');
      rows.forEach(([label, value]) => {
        const row = document.createElement('tr');
        for (const [tag, text] of [['th', t(label)], ['td', value]]) {
          const cell = document.createElement(tag);
          cell.textContent = text;
          row.append(cell);
        }
        body.append(row);
      });
      table.append(body);
      output.append(title, table);
    } catch (error) {
      output.textContent = t(error.message);
    }
  };
  form.addEventListener('submit', (event) => { event.preventDefault(); showResult(); });
  showResult();
}
