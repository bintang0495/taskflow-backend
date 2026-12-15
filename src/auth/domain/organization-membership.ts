import type { OrgRoleType } from '../../shared/domain/org-role.js';

// Fakta domain: peran seorang user di SATU organisasi tertentu.
export interface OrganizationMembership {
  organizationId: string;
  role: OrgRoleType;
}
