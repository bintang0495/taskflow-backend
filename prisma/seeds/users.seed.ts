import bcrypt from 'bcrypt';
import type { PrismaClient } from '@prisma/client';
import { IDS, DEV_PASSWORD } from './constants.js';

export async function seedUsers(prisma: PrismaClient) {
  const passwordHash = await bcrypt.hash(DEV_PASSWORD, 12);

  const users = [
    { id: IDS.users.owner,  email: 'owner@majujaya.com',  role: 'OWNER'  as const, memberId: IDS.members.owner },
    { id: IDS.users.admin,  email: 'admin@majujaya.com',  role: 'ADMIN'  as const, memberId: IDS.members.admin },
    { id: IDS.users.member, email: 'member@majujaya.com', role: 'MEMBER' as const, memberId: IDS.members.member },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { id: u.id },
      update: {},
      create: { id: u.id, email: u.email, passwordHash },
    });

    await prisma.organizationMember.upsert({
      where: { userId_organizationId: { userId: u.id, organizationId: IDS.org } },
      update: { role: u.role },
      create: { id: u.memberId, userId: u.id, organizationId: IDS.org, role: u.role },
    });
  }
}