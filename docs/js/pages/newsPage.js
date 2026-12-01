import { renderPageLayout } from '../layouts/pageLayout.js';

const articles = [
  {
    title: 'Орон нутаг руу ачаа илгээхдээ',
    text: 'Ачаан дээр хүлээн авагчийн нэр, утасны дугаар, очих аймаг болон сумыг тодорхой тэмдэглэнэ. Савлагааг замын хөдөлгөөн, өргөж буулгах үед задрахгүйгээр бэлтгэнэ.'
  },
  {
    title: 'Унааны мэдээллээ хэрхэн шалгах вэ',
    text: 'Ачаа унаанд тавигдсаны дараа хайлтын хэсэгт улсын дугаар, жолоочийн утас болон унаанд тавьсан цаг харагдана. Явах өдөр болон хүрэх хугацааг тухайн чиглэлийн ажилтнаас лавлана.'
  },
  {
    title: 'Орон нутгаас ирсэн ачаагаа авахдаа',
    text: 'Ачааны төлөв Ирсэн болсон үед авах хаяг, ажиллах цагийг ажилтнаас тодруулна. Ачаагаа авахдаа бүртгүүлсэн утасны дугаар болон ачааныхаа мэдээллийг хэлнэ.'
  },
  {
    title: 'Тээврийн төлбөрийн мэдээлэл',
    text: 'Тээврийн төлбөрийг ачааны бүртгэлд тусгана. Ажилтан төлбөрийг баталгаажуулсны дараа хайлтын хэсэгт Төлөгдсөн гэж харагдана. Тариф болон төлбөрийн нөхцөлийг ачаа өгөхдөө лавлаарай.'
  }
];

export function mountNewsPage() {
  document.getElementById('news-page').innerHTML = renderPageLayout({
    title: 'Тээврийн мэдээ',
    content: `<p class="mb-5 has-text-grey">Орон нутгийн тээврийн үйлчилгээний мэдээлэл, ачаа илгээх зөвлөмж</p>
      <div class="columns is-multiline">${articles.map((article) => `
        <div class="column is-6-tablet is-4-desktop"><article class="card hiimori-news">
          <div class="card-content"><p class="has-text-primary mb-3"><i class="fas fa-truck"></i> Хийморь</p>
          <h2 class="title is-5">${article.title}</h2><p class="content">${article.text}</p>
          <a href="#/search">Ачаагаа шалгах →</a></div></article></div>`).join('')}</div>`
  });
}
