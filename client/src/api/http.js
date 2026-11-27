let inMemoryCsrfToken = null;

export function setCsrfTokenState(token) {
  inMemoryCsrfToken = token;
  if (typeof sessionStorage !== 'undefined') {
    if (token) {
      sessionStorage.setItem('adminCsrfToken', token);
    } else {
      sessionStorage.removeItem('adminCsrfToken');
    }
  }
}

export default async function fetchApi(path, options = {}) {
  const csrfToken = inMemoryCsrfToken || (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('adminCsrfToken') : null);

  const requestHeaders = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  // Attach CSRF token on mutating HTTP methods
  const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  if (csrfToken && mutatingMethods.includes(options.method?.toUpperCase()) && !requestHeaders['X-CSRF-Token']) {
    requestHeaders['X-CSRF-Token'] = csrfToken;
  }

  const res = await fetch(`/api/v1${path}`, {
    credentials: 'include',
    headers: requestHeaders,
    ...options
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body?.error?.message || `HTTP ${res.status}`);
    err.code = body?.error?.code;
    err.fields = body?.error?.fields;
    err.status = res.status;
    throw err;
  }
  return body.data;
}

export async function getConfig() {
  return fetchApi('/config');
}

export async function submitApplication(formData, idempotencyKey) {
  const res = await fetch('/api/v1/applications', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: formData
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body?.error?.message || `HTTP ${res.status}`);
    err.code = body?.error?.code;
    err.fields = body?.error?.fields;
    err.status = res.status;
    throw err;
  }
  return body.data;
}

export async function getCsrfToken() {
  const data = await fetchApi('/auth/csrf');
  if (data?.csrfToken) {
    setCsrfTokenState(data.csrfToken);
  }
  return data?.csrfToken;
}

export async function loginAdmin(email, password) {
  const data = await fetchApi('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  if (data?.csrfToken) {
    setCsrfTokenState(data.csrfToken);
  }
  return data;
}

export async function logoutAdmin() {
  try {
    return await fetchApi('/auth/logout', { method: 'POST' });
  } finally {
    setCsrfTokenState(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminCsrfToken');
    }
  }
}

export async function getMe() {
  const data = await fetchApi('/auth/me');
  if (data?.csrfToken) {
    setCsrfTokenState(data.csrfToken);
  }
  return data;
}

export async function fetchApplications({ name = '', page = 1, limit = 20 }) {
  const params = new URLSearchParams();
  if (name) params.set('name', name);
  if (page) params.set('page', page);
  if (limit) params.set('limit', limit);
  return fetchApi(`/admin/applications?${params.toString()}`);
}

export async function fetchApplicationDetail(id) {
  return fetchApi(`/admin/applications/${id}`);
}

export async function revealApplicationPan(id, csrfToken) {
  const headers = {};
  if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
  return fetchApi(`/admin/applications/${id}/pan-reveal`, {
    method: 'POST',
    headers
  });
}

export async function deleteApplication(id, csrfToken) {
  const headers = {};
  if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
  return fetchApi(`/admin/applications/${id}`, {
    method: 'DELETE',
    headers
  });
}
