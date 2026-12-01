import { $, bind, el, feedback } from '../components/dom.js';
import { cargoCard, cargoCode } from '../components/cargoCard.js';
import { cargoService } from '../services/cargoService.js';

export function mountAdminPage() {
  const dashboard = $('#dashboard');
  const loginPanel = $('#login-panel');
  const logout = $('#logout');
  const list = $('#cargo-list');
  const filter = $('#filter');
  const output = $('#list-feedback');
  let rows = [];

  function showDashboard(active) {
    dashboard.hidden = !active;
    logout.hidden = !active;
    loginPanel.hidden = active;
    if (!active) {
      rows = [];
      list.replaceChildren();
    }
  }

  async function refresh() {
    rows = await cargoService.list();
    render();
  }

  async function update(cargo, action, values = {}) {
    try {
      await cargoService.update(cargo.id, action, values);
      await refresh();
    } catch (error) {
      if (error.status === 401) showDashboard(false);
      throw error;
    }
  }

  function actionButton(parent, label, cargo, action) {
    const button = el('button', label);
    button.addEventListener('click', async () => {
      button.disabled = true;
      feedback(output);
      try {
        await update(cargo, action);
      } catch (error) {
        feedback(output, error.message, true);
        button.disabled = false;
      }
    });
    parent.append(button);
  }

  function dispatchForm(cargo) {
    const container = el('details', '', 'dispatch');
    const form = el('form');
    for (const [name, title, max] of [
      ['vehicle', 'Унааны нэр', 80], ['plate', 'Улсын дугаар', 20], ['driver', 'Жолоочийн утас', 20]
    ]) {
      const label = el('label', title);
      const input = el('input');
      input.name = name;
      input.required = true;
      input.maxLength = max;
      if (name === 'driver') input.type = 'tel';
      label.append(input);
      form.append(label);
    }
    const button = el('button', 'Унаанд тавьсан');
    const message = el('p', '', 'feedback');
    message.setAttribute('aria-live', 'polite');
    button.type = 'submit';
    form.append(button, message);
    container.append(el('summary', 'Унаанд тавих'), form);
    bind(form, message, (input) => update(cargo, 'dispatch', input));
    return container;
  }

  function render() {
    const search = filter.value.replace(/[\s-]/g, '').replace(/^\+976/, '');
    const matches = rows.filter((row) => row.phone.includes(search));
    list.replaceChildren();
    for (const cargo of matches) {
      const item = cargoCard(cargo, { admin: true });
      const actions = el('div', '', 'actions');
      if (!cargo.paid_at) actionButton(actions, 'Төлөгдсөн', cargo, 'paid');
      if (cargo.direction === 'incoming' && !cargo.arrived_at) actionButton(actions, 'Ирсэн', cargo, 'arrive');
      if (actions.childElementCount) item.append(actions);
      if (cargo.direction === 'outgoing' && !cargo.dispatched_at) item.append(dispatchForm(cargo));
      list.append(item);
    }
    if (!matches.length) list.append(el('p', 'Бүртгэлтэй ачаа олдсонгүй.'));
  }

  bind($('#login'), $('#login-feedback'), async (input) => {
    await cargoService.login(input);
    await refresh();
    $('#login').reset();
    showDashboard(true);
  });

  bind($('#register'), $('#register-feedback'), async (input) => {
    const result = await cargoService.register({ ...input, fee: Number(input.fee) });
    $('#register').reset();
    filter.value = '';
    feedback($('#register-feedback'), `${cargoCode(result.id)} дугаартай ачаа бүртгэгдлээ.`);
    try {
      await refresh();
    } catch (error) {
      feedback(output, error.message, true);
      if (error.status === 401) showDashboard(false);
    }
  });

  logout.addEventListener('click', async () => {
    try {
      await cargoService.logout();
      showDashboard(false);
    } catch (error) {
      if (error.status === 401) showDashboard(false);
      else feedback(output, error.message, true);
    }
  });
  filter.addEventListener('input', render);
  refresh().then(() => showDashboard(true)).catch((error) => {
    showDashboard(false);
    if (error.status !== 401) feedback($('#login-feedback'), error.message, true);
  });
}
