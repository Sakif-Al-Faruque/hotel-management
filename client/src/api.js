async function request(path, { method = 'GET', body } = {}) {
  const isFile = body instanceof Blob;
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': isFile ? body.type : 'application/json' } : {},
    body: body && !isFile ? JSON.stringify(body) : body,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status });
  return data;
}

export const api = {
  getSite: () => request('/site'),
  subscribe: (values) => request('/subscribers', { method: 'POST', body: values }),

  authStatus: () => request('/auth/status'),
  register: (values) => request('/auth/register', { method: 'POST', body: values }),
  login: (values) => request('/auth/login', { method: 'POST', body: values }),
  logout: () => request('/auth/logout', { method: 'POST' }),

  // Admin only. Collections: rooms, services, posts, gallery
  getAdminSite: () => request('/admin/site'),
  saveHotelInfo: (values) => request('/admin/hotel', { method: 'PUT', body: values }),
  uploadPhoto: (file) => request('/admin/photos', { method: 'POST', body: file }),
  saveContent: (collection, { id, ...values }) =>
    request(`/admin/${collection}${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', body: values }),
  deleteContent: (collection, id) => request(`/admin/${collection}/${id}`, { method: 'DELETE' }),
};
