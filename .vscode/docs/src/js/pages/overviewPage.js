import { renderPageLayout } from '../layouts/pageLayout.js';
import { mountServiceMap, serviceRegions } from '../components/map.js';

export function mountOverviewPage() {
  document.getElementById('overview-page').innerHTML = renderPageLayout({
    title: 'Хийморь орон нутгийн ачаа тээш',
    content: `<div class="columns is-vcentered">
      <div class="column is-7"><div class="map-wrap" id="service-map"></div>
        <p id="map-selection" class="has-text-grey is-size-7 mt-3">Газрын зураг дээр тэмдэглэсэн аймгаа сонгоно уу.</p></div>
      <div class="column is-5"><div class="content">
        <h2 class="title is-4 has-text-primary">Зүүн бүсийн Дорнод, Сүхбаатар, Хэнтий аймгаас бусад бүх аймаг, сум руу ачаа илгээнэ</h2>
        <p>Та ачаагаа манайд өгнө. Бид тухайн чиглэлийн орон нутгийн унаанд тавьж өгнө. Утасны дугаараараа ачааны төлөв, төлбөр болон унааны мэдээллээ шалгаарай.</p>
        ${Object.entries(serviceRegions).map(([region, provinces]) => `<h3 class="title is-6 mt-5">${region}</h3><p>${Object.values(provinces).join(', ')}.</p>`).join('')}
        <a class="button is-primary mt-5" href="#/search">Ачаагаа шалгах →</a>
      </div></div></div>`
  });
  mountServiceMap(document.getElementById('service-map')).catch((error) => {
    document.getElementById('service-map').textContent = error.message;
  });
}
