import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ALLOWED_ROLES_KEY } from '../decorators/roles.decorator.js';
import type { OrgRoleType } from '../../shared/domain/org-role.js';
import type { AuthenticatedRequest } from '../auth.types.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(executionContext: ExecutionContext): boolean {
    const allowedRoles = this.reflector.getAllAndOverride<OrgRoleType[] | undefined>(ALLOWED_ROLES_KEY, [
      executionContext.getHandler(),
      executionContext.getClass(),
    ]);

    // Tidak ada @Roles: endpoint terbuka untuk semua anggota (keanggotaan sudah dijamin guard sebelumnya).
    if (!allowedRoles || allowedRoles.length === 0) return true;

    const request = executionContext.switchToHttp().getRequest<AuthenticatedRequest>();
    const memberRole = request.organizationMembership?.role;

    if (!memberRole || !allowedRoles.includes(memberRole)) {
      throw new ForbiddenException('Role tidak memiliki akses');
    }
    return true;
  }
}
