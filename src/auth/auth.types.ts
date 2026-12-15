import type { Request } from 'express';
import type { OrganizationMembership } from './domain/organization-membership.js';

// Tipe khusus lapisan HTTP: "papan tulis" yang dibawa satu request dari guard ke controller.
export interface AuthenticatedRequest extends Request {
  cookies: Record<string, string | undefined>;
  authenticatedUser?: { userId: string };
  organizationMembership?: OrganizationMembership;
}
