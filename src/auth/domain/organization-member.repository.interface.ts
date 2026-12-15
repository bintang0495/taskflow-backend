import type { OrganizationMembership } from './organization-membership.js';

export const ORGANIZATION_MEMBER_REPOSITORY = 'ORGANIZATION_MEMBER_REPOSITORY';

export interface IOrganizationMemberRepository {
  findMembership(userId: string, organizationId: string): Promise<OrganizationMembership | null>;
}
