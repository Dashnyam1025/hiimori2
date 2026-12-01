export function mountFooter(root) {
  root.innerHTML = `<footer class="footer app-footer"><div class="container">
    <div class="columns is-multiline is-centered">
      <div class="column is-12-mobile is-6-tablet is-4-desktop"><div class="content">
        <h3 class="title is-5">Хийморь орон нутгийн ачаа тээш</h3>
        <p>Зүүн бүсийн Дорнод, Сүхбаатар, Хэнтий аймгаас бусад бүх аймаг, сум руу ачаа илгээнэ.</p>
        <a href="#/search">Ачаагаа шалгах →</a>
      </div></div>
      <div class="column is-12-mobile is-6-tablet is-4-desktop"><div class="content">
        <h3 class="title is-5">Үйлчилгээ</h3>
        <ul><li><a href="#/overview">Тойм</a></li><li><a href="#/calculation">Тооцоолуур</a></li>
        <li><a href="#/news">Тээврийн мэдээ</a></li></ul>
      </div></div>
      <div class="column is-12-mobile is-6-tablet is-4-desktop"><div class="content">
        <h3 class="title is-5">Холбоо барих</h3><ul>
        <li><i class="fas fa-map-marker-alt fa-fw"></i> Драгон Имартийн зүүн талд, Айлчийн хуушуурын хойно — Хийморь орон нутгийн ачаа тээш.</li>
        <li><i class="fas fa-phone fa-fw"></i> <a href="tel:+97690804799">90804799</a></li>
        <li><i class="fas fa-envelope fa-fw"></i> <a href="mailto:hiimori@gmail.com">hiimori@gmail.com</a></li>
        </ul>
      </div></div>
    </div></div></footer>`;
}
