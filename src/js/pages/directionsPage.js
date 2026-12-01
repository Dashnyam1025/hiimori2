import { renderPageLayout } from '../layouts/pageLayout.js';

export function mountDirectionsPage() {
  document.getElementById('directions-page').innerHTML = renderPageLayout({
    title: 'Үйлчлэх чиглэл',
    content: `<div class="intro"><h2>Зүүн бүсээс бусад 18 аймгийн бүх сум</h2>
      <p>Ачаа бүртгэхдээ очих аймаг, сумыг тодорхой бичүүлнэ. Гарах өдөр болон төлбөрийг ачаагаа өгөхдөө ажилтнаас лавлана.</p></div>
      <table><thead><tr><th>Чиглэл</th><th>Үйлчилгээ</th><th>Төлөв</th></tr></thead><tbody>
      <tr><td>Улаанбаатар → Орон нутаг</td><td>Ачаа хүлээн авч унаанд тавих</td><td>Унаанд тавьсан / Тавиагүй</td></tr>
      <tr><td>Орон нутаг → Улаанбаатар</td><td>Ирсэн ачааг бүртгэх</td><td>Ирсэн / Ирээгүй</td></tr>
      </tbody></table>`
  });
}
