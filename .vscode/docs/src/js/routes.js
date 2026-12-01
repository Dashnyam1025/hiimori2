import { mountCalculationPage } from './pages/calculationPage.js';
import { mountNewsPage } from './pages/newsPage.js';
import { mountOverviewPage } from './pages/overviewPage.js';
import { mountTrackPage } from './pages/trackPage.js';
import { mountAdminPage } from './pages/adminPage.js';
import { mountDirectionsPage } from './pages/directionsPage.js';
import { mountContactPage } from './pages/contactPage.js';
import { mountNotFoundPage } from './pages/notFoundPage.js';

export const routes = {
  '/overview': { view: 'overview-page', title: 'Танилцуулга', mount: mountOverviewPage },
  '/search': { view: 'track-page', title: 'Ачаа хайх', mount: mountTrackPage },
  '/calculation': { view: 'calculation-page', title: 'Тооцоолуур', mount: mountCalculationPage },
  '/directions': { view: 'directions-page', title: 'Чиглэл', mount: mountDirectionsPage },
  '/admin': { view: 'admin-page', title: 'Бүртгэл', mount: mountAdminPage },
  '/news': { view: 'news-page', title: 'Тээврийн мэдээ', mount: mountNewsPage },
  '/contact': { view: 'contact-page', title: 'Холбоо барих', mount: mountContactPage },
  '*': { view: 'not-found-page', title: 'Хуудас олдсонгүй', mount: mountNotFoundPage }
};
