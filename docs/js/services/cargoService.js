async function api(path, body) {
  const options = body === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  };
  const response = await fetch(`/api/${path}`, options);
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status });
  return result;
}

export const cargoService = {
  contact: () => api('contact'),
  track: (input) => api('track', input),
  login: (input) => api('admin/login', input),
  logout: () => api('admin/logout', {}),
  list: () => api('admin/cargo'),
  register: (input) => api('admin/cargo', input),
  update: (id, action, input) => api('admin/cargo/' + id + '/' + action, input)
};
