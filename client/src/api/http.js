export default async function fetchApi(path, options = {}) {
  const res = await fetch(`/api/v1${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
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
