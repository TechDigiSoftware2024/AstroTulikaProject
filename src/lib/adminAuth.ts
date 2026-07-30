export const ADMIN_AUTH_KEY = 'admin-auth';
export const ADMIN_AUTH_EVENT = 'admin-auth-change';

export function isAdminAuthed(): boolean {
  return sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
}

export function setAdminAuthed(value: boolean): void {
  if (value) sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
  else sessionStorage.removeItem(ADMIN_AUTH_KEY);
  window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
}
