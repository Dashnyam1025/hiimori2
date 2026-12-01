import { renderPageLayout } from '../layouts/pageLayout.js';

export function mountContactPage() {
  document.getElementById('contact-page').innerHTML = renderPageLayout({
    title: 'Холбоо барих',
    content: `<div class="columns is-variable is-6">
      <div class="column is-6"><div class="box content">
        <h2 class="title is-4 has-text-primary">Хийморь орон нутгийн ачаа тээш</h2>
        <p>Зүүн бүсийн Дорнод, Сүхбаатар, Хэнтий аймгаас бусад бүх аймаг, сум руу ачаа илгээнэ.</p>
        <p><strong>Нэр</strong><br>Хийморь</p>
        <p><strong>Утас</strong><br><a href="tel:+97690804799">90804799</a></p>
        <p><strong>И-мэйл</strong><br><a href="mailto:hiimori@gmail.com">hiimori@gmail.com</a></p>
      </div></div>
      <div class="column is-6"><div class="box content">
        <h2 class="title is-5">Ачаа хүлээн авах хаяг</h2>
        <p>Драгон Имартийн зүүн талд, Айлчийн хуушуурын хойно — Хийморь орон нутгийн ачаа тээш.</p>
        <a class="button is-primary is-light mt-4" href="tel:+97690804799"><span class="icon"><i class="fas fa-phone"></i></span><span>Утасдах</span></a>
      </div></div>
    </div>`
  });
}
