// SHARED FILE: shob page ekhan theke backend call kore.
// Stub e x-user-id pathay, real login e token (Authorization) pathay. Ekhane change lagbe na.
export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  const stubId = localStorage.getItem('stubUserId');
  if (token) headers.Authorization = 'Bearer ' + token;
  if (stubId) headers['x-user-id'] = stubId;

  const res = await fetch('/api' + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event('auth-expired'));
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}
