import type { PrismaClient } from '@prisma/client';
import { IDS } from './constants.js';

export async function seedOrganizations(prisma: PrismaClient) {
  await prisma.organization.upsert({
    where: { id: IDS.org },
    update: {},
    create: {
      id: IDS.org,
      name: 'PT Maju Jaya Tech',
    },
  });
}