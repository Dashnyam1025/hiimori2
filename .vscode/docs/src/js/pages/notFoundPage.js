import { renderPageLayout } from '../layouts/pageLayout.js';

export function mountNotFoundPage() {
  document.getElementById('not-found-page').innerHTML = renderPageLayout({
    title: 'Хуудас олдсонгүй',
    content: '<a href="#/overview">Нүүр хуудас руу буцах</a>'
  });
}
