import type { PrismaClient } from '@prisma/client';
import { IDS } from './constants.js';

export async function seedTasks(prisma: PrismaClient) {
  await prisma.task.upsert({
    where: { id: IDS.task },
    update: {
      status: 'DONE', // Reset kembali ke DONE setiap kali seed dijalankan
    },
    create: {
      id: IDS.task,
      organizationId: IDS.org,
      title: 'Setup Production Database & Architecture',
      status: 'DONE',
    },
  });
}