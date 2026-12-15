import { createParamDecorator, ExecutionContext, ForbiddenException } from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth.types.js';
import type { OrganizationMembership } from '../domain/organization-membership.js';

export const CurrentOrganizationMembership = createParamDecorator(
  (_decoratorData: unknown, executionContext: ExecutionContext): OrganizationMembership => {
    const request = executionContext.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.organizationMembership) throw new ForbiddenException();
    return request.organizationMembership;
  },
);
