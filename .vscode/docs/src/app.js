import { mountFooter } from './js/components/footer.js';
import { mountNavbar } from './js/components/navbar.js';
import { startRouter } from './js/router.js';
import { routes } from './js/routes.js';
import { observeTranslations } from './js/i18n/i18n.js';

mountNavbar(document.getElementById('navbar'));
mountFooter(document.getElementById('footer'));
startRouter(routes);
observeTranslations();
