/**
 * Server-Side Role-Based Access Control (RBAC) Middleware
 * Production Backend / Next.js Route Handler Guard
 */

import { Role } from '@prisma/client';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

/**
 * Validates that the active request contains a valid authenticated session.
 * Throws 401 Unauthorized if missing.
 */
export async function requireAuth(sessionUser: AuthenticatedUser | null): Promise<AuthenticatedUser> {
  if (!sessionUser) {
    throw new Error('401_UNAUTHORIZED: Authentication required to access this resource.');
  }
  return sessionUser;
}

/**
 * Enforces that the session user possesses one of the permitted roles.
 * Throws 403 Forbidden if the user's role is insufficient.
 */
export async function requireRole(
  sessionUser: AuthenticatedUser | null,
  allowedRoles: Role[]
): Promise<AuthenticatedUser> {
  const user = await requireAuth(sessionUser);

  if (!allowedRoles.includes(user.role)) {
    throw new Error(
      `403_FORBIDDEN: User role '${user.role}' lacks permission. Required roles: ${allowedRoles.join(', ')}`
    );
  }

  return user;
}

/**
 * Convenient route guards:
 */
export const requireStudent = (user: AuthenticatedUser | null) =>
  requireRole(user, [Role.STUDENT, Role.ADMIN]);

export const requireTeacher = (user: AuthenticatedUser | null) =>
  requireRole(user, [Role.TEACHER, Role.ADMIN]);

export const requireAdmin = (user: AuthenticatedUser | null) =>
  requireRole(user, [Role.ADMIN]);
