import { SetMetadata } from '@nestjs/common';
import type { OrgRoleType } from '../../shared/domain/org-role.js';

export const ALLOWED_ROLES_KEY = 'allowed_roles';

export const Roles = (...allowedRoles: OrgRoleType[]) => SetMetadata(ALLOWED_ROLES_KEY, allowedRoles);
