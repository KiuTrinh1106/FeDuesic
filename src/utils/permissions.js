import { USER_ROLES } from './constants';

const STAFF_MODULES = new Set([
  '/dashboard',
  '/partners',
  '/agreements',
  '/documents',
  '/projects',
  '/reports',
]);

export function canAccessPath(role, path = '/') {
  if (role === USER_ROLES.ADMIN) return true;
  if (role !== USER_ROLES.STAFF) return false;
  const basePath = `/${String(path).split('?')[0].split('/').filter(Boolean)[0] || 'dashboard'}`;
  return STAFF_MODULES.has(basePath);
}

export function defaultPathForRole() {
  return '/dashboard';
}
