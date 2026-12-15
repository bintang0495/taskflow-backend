import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { IOrganizationMemberRepository } from '../domain/organization-member.repository.interface.js';
import type { OrganizationMembership } from '../domain/organization-membership.js';
import type { OrgRoleType } from '../../shared/domain/org-role.js';

@Injectable()
export class PrismaOrganizationMemberRepository implements IOrganizationMemberRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async findMembership(userId: string, organizationId: string): Promise<OrganizationMembership | null> {
    const membershipRecord = await this.prismaService.organizationMember.findUnique({
      where: { userId_organizationId: { userId, organizationId } },
      select: { organizationId: true, role: true },
    });

    if (!membershipRecord) return null;

    return {
      organizationId: membershipRecord.organizationId,
      role: membershipRecord.role as OrgRoleType,
    };
  }
}
