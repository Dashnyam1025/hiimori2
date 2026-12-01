export const $ = (selector) => document.querySelector(selector);

export function el(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function link(text, href) {
  const node = el('a', text);
  node.href = href;
  return node;
}

export function feedback(node, message = '', error = false) {
  node.textContent = message;
  node.toggleAttribute('data-error', error);
}

export function bind(form, output, handler) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    feedback(output);
    try {
      await handler(Object.fromEntries(new FormData(form)));
    } catch (error) {
      feedback(output, error.message, true);
    } finally {
      button.disabled = false;
    }
  });
}
