import { translations } from './translations.js';

const originalText = new WeakMap();
export function getCurrentLanguage() {
  return localStorage.getItem('hiimori-language') === 'en' ? 'en' : 'mn';
}
export function t(text) {
  if (getCurrentLanguage() === 'mn') return text;
  if (translations[text]) return translations[text];
  return text.replace(/^Олдсон ачаа · (\d+)$/, 'Cargo found · $1')
    .replace(/^(\d+) ачаа олдлоо\.$/, '$1 cargo records found.')
    .replace(/^(HM-\d+) дугаартай ачаа бүртгэгдлээ\.$/, 'Cargo $1 registered.');
}
export function toggleLanguage() {
  localStorage.setItem('hiimori-language', getCurrentLanguage() === 'mn' ? 'en' : 'mn');
  window.dispatchEvent(new Event('languagechange'));
}
export function translatePage() {
  document.documentElement.lang = getCurrentLanguage();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement.closest('script,style')) continue;
    const source = originalText.get(node) ?? node.nodeValue;
    originalText.set(node, source);
    const trimmed = source.trim();
    const translated = source.replace(trimmed, t(trimmed));
    if (node.nodeValue !== translated) node.nodeValue = translated;
  }
  const toggle = document.getElementById('langToggle');
  if (toggle) {
    const label = getCurrentLanguage() === 'mn' ? 'EN' : 'MN';
    if (toggle.textContent !== label) toggle.textContent = label;
  }
}
export function observeTranslations() {
  const observer = new MutationObserver(() => {
    observer.disconnect();
    translatePage();
    observer.observe(document.getElementById('app'), { childList: true, subtree: true });
  });
  observer.observe(document.getElementById('app'), { childList: true, subtree: true });
}
