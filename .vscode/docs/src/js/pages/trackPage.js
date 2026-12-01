import { renderPageLayout } from '../layouts/pageLayout.js';
import { renderSidebarPageLayout } from '../layouts/sidebarPageLayout.js';
import { $, bind, el, feedback, link } from '../components/dom.js';
import { renderCargoTables } from '../components/cargoTables.js';
import { bindSidebar } from '../fn/sidebarEvents.js';
import { cargoService } from '../services/cargoService.js';

export function mountTrackPage() {
  $('#track-page').innerHTML = renderSidebarPageLayout({
    sidebar: `<p class="menu-label app-menu-label">🔍︎ Утсаар ачаа хайх</p>
      <form id="track"><div class="field"><p class="control has-icons-left">
      <input class="input is-primary" id="track-phone" name="phone" type="tel" inputmode="numeric" placeholder="Утасны дугаар" aria-label="Утасны дугаар" maxlength="20" required>
      <span class="icon is-small is-left"><i class="fas fa-phone"></i></span></p></div>
      <button class="button is-primary is-fullwidth" type="submit">Хайх</button></form>
      <p id="track-feedback" class="feedback" aria-live="polite"></p>
      <p class="menu-label app-menu-label">🛠 Хайх тохиргоо</p>
      <div class="cargo-options"><details open><summary>Ачааны мэдээлэл</summary>
      <label><input name="columns" value="cargo" type="checkbox" checked><span>Ачаа ба чиглэл</span></label>
      <label><input name="columns" value="payment" type="checkbox" checked><span>Төлбөрийн мэдээлэл</span></label>
      <label><input name="columns" value="vehicle" type="checkbox" checked><span>Унааны мэдээлэл</span></label></details></div>
      <p class="menu-label app-menu-label">☷ Ачааны төлөв</p>
      <ul class="menu-list"><li><a>Унаанд тавьсан / Унаанд тавиагүй</a></li>
      <li><a>Төлөгдсөн / Төлөгдөөгүй</a></li><li><a>Ирсэн / Ирээгүй</a></li></ul>
      <p class="sidebar-note">Ачаа өгөхдөө бүртгүүлсэн утасны дугаараа энд бичиж хайна уу.</p>`,
    pageTitle: 'Ачаа хайх',
    content: '<p class="search-intro">Хайлтын үр дүнд таны ачааны төлөв, төлбөр болон унааны мэдээлэл харагдана.</p><section id="results" aria-label="Хайлтын үр дүн"><div class="notification is-light">Зүүн талд утасны дугаараа оруулаад Хайх товч дарна уу.</div></section>'
  });
  bindSidebar();
  let foundRows = [];
  function renderResults() {
    const selected = [...document.querySelectorAll('input[name="columns"]:checked')].map((input) => input.value);
    const results = $('#results');
    results.replaceChildren();
    if (!selected.length) {
      results.append(el('p', 'Харуулах мэдээллээ сонгоно уу.', 'notification is-warning'));
    } else if (foundRows.length) {
      results.append(renderCargoTables(foundRows, selected));
    }
  }
  document.querySelectorAll('input[name="columns"]').forEach((input) => input.addEventListener('change', renderResults));
  const form = $('#track');
  const output = $('#track-feedback');
  const results = $('#results');


  bind(form, output, async (input) => {
    results.hidden = true;
    foundRows = [];
    results.replaceChildren();
    const rows = await cargoService.track(input);
    if (!rows.length) {
      feedback(output, 'Энэ дугаарт бүртгэлтэй ачаа олдсонгүй. Утасны дугаараа шалгаад дахин хайна уу.');
      return;
    }
    foundRows = rows;
    renderResults();
    results.hidden = false;
    feedback(output, `${rows.length} ачаа олдлоо.`);
    results.scrollIntoView({ block: 'nearest' });
  });
}
