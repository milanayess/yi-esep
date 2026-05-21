const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export async function apiFetch(path, { method = 'GET', token, body } = {}) {
  const headers = {
    Accept: 'application/json',
  };

  const options = {
    method,
    headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_URL}${path}`, options);
  const raw = await response.text();
  const data = raw ? safeParse(raw) : {};

  if (!response.ok) {
    const message = data?.message || extractValidationMessage(data) || 'Ошибка запроса к серверу.';
    const error = new Error(message);
    error.status = response.status;
    error.payload = data;
    throw error;
  }

  return data;
}

export async function apiUpload(path, { token, file, extraFields = {} } = {}) {
  const formData = new FormData();
  formData.append('file', file);

  Object.entries(extraFields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, String(value));
    }
  });

  const headers = {
    Accept: 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const raw = await response.text();
  const data = raw ? safeParse(raw) : {};

  if (!response.ok) {
    const message = data?.message || extractValidationMessage(data) || 'Ошибка загрузки файла.';
    const error = new Error(message);
    error.status = response.status;
    error.payload = data;
    throw error;
  }

  return data;
}

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch (error) {
    return { message: raw };
  }
}

function extractValidationMessage(payload) {
  if (!payload?.errors) {
    return null;
  }

  const firstKey = Object.keys(payload.errors)[0];

  if (!firstKey) {
    return null;
  }

  return Array.isArray(payload.errors[firstKey])
    ? payload.errors[firstKey][0]
    : String(payload.errors[firstKey]);
}
