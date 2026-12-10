const API_BASE_URL = 'http://localhost:3000';

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
}

export interface CloudProject {
  id: string;
  name: string;
  description: string | null;
  storageKey: string | null;
  updatedAt: string;
}

interface ApiError {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

function getToken() {
  return localStorage.getItem('claudio.accessToken');
}

async function request<T>(path: string, init: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof Blob)) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = getToken();
    if (!token) throw new Error('Sign in is required');
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (!response.ok) {
    let body: ApiError = {};
    try {
      body = await response.json();
    } catch {
      // Keep the HTTP status fallback below.
    }
    const message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    throw new Error(message || body.error || `Request failed (${response.status})`);
  }
  return response.json();
}

export async function register(email: string, password: string, name?: string) {
  const result = await request<{ accessToken: string; user: AuthUser }>(
    '/auth/register',
    { method: 'POST', body: JSON.stringify({ email, password, name }) },
  );
  localStorage.setItem('claudio.accessToken', result.accessToken);
  return result.user;
}

export async function login(email: string, password: string) {
  const result = await request<{ accessToken: string; user: AuthUser }>(
    '/auth/login',
    { method: 'POST', body: JSON.stringify({ email, password }) },
  );
  localStorage.setItem('claudio.accessToken', result.accessToken);
  return result.user;
}

export async function getCurrentUser() {
  return request<AuthUser>('/auth/me', {}, true);
}

export function signOut() {
  localStorage.removeItem('claudio.accessToken');
}

export function hasSession() {
  return Boolean(getToken());
}

export async function listCloudProjects() {
  return request<CloudProject[]>('/projects', {}, true);
}

export async function createCloudProject(name: string, description: string) {
  return request<CloudProject>(
    '/projects',
    { method: 'POST', body: JSON.stringify({ name, description }) },
    true,
  );
}

export async function removeCloudProject(projectId: string) {
  return request<{ id: string }>(
    `/projects/${projectId}`,
    {
      method: 'DELETE',
    },
    true,
  );
}

export async function getCloudUploadUrl(projectId: string, fileName: string) {
  return request<{ uploadUrl: string }>(
    `/projects/${projectId}/storage/upload-url`,
    {
      method: 'POST',
      body: JSON.stringify({ fileName, contentType: 'application/vnd.claudio+json' }),
    },
    true,
  );
}

export async function getCloudDownloadUrl(projectId: string) {
  return request<{ downloadUrl: string }>(
    `/projects/${projectId}/storage/download-url`,
    { method: 'POST' },
    true,
  );
}
