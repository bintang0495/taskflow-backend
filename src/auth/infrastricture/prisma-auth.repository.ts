import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AuthUser, IAuthRepository } from '../domain/auth.repository.interface.js';
import type { OrgMembership } from '../auth.types.js';
import type { OrgRoleType } from '../../shared/domain/org-role.js';

@Injectable()
export class PrismaAuthRepository implements IAuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findUserByEmail(email: string): Promise<AuthUser | null> {
    return this.prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, passwordHash: true },
    });
  }

  async findMembership(userId: string, organizationId: string): Promise<OrgMembership | null> {
    const member = await this.prisma.organizationMember.findUnique({
      where: { userId_organizationId: { userId, organizationId } },
      select: { organizationId: true, role: true },
    });
    return member ? { organizationId: member.organizationId, role: member.role as OrgRoleType } : null;
  }
}