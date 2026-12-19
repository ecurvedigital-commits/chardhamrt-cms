const API_BASE = import.meta.env.VITE_API_URL || '';

export async function apiRequest(path, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const isFormData = body instanceof FormData;

  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body && !isFormData && typeof body !== 'string' ? JSON.stringify(body) : body,
    ...rest,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || (data && data.success === false)) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.errors = data?.errors;
    throw err;
  }

  return data?.data ?? data;
}

export async function uploadMediaFile(file, oldUrl = '') {
  const formData = new FormData();
  formData.append('file', file);
  if (oldUrl) {
    formData.append('oldUrl', oldUrl);
  }
  return apiRequest('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });
}

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/')) {
    return `${API_BASE}${url}`;
  }
  return url;
}
