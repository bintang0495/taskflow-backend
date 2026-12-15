
import type { OrganizationMembership } from '../domain/organization-membership.js';

export const AUTH_REPOSITORY = 'AUTH_REPOSITORY';

export interface AuthUser {
    id: string;
    email: string;
    passwordHash: string;
}

export interface IAuthRepository {
    findUserByEmail(email: string): Promise<AuthUser | null>;
    findMembership(userId: string, organizationId: string): Promise<OrganizationMembership | null>;
}