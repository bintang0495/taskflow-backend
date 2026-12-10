import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Menggunakan UUID statis untuk data seed agar mudah diuji di REST Client
  const orgId = '11111111-1111-1111-1111-111111111111';
  const taskId = '22222222-2222-2222-2222-222222222222';

  const org = await prisma.organization.upsert({
    where: { id: orgId },
    update: {},
    create: {
      id: orgId,
      name: 'PT Maju Jaya Tech',
    },
  });

  const task = await prisma.task.upsert({
    where: { id: taskId },
    update: {
      status: 'DONE', // Reset kembali ke DONE setiap kali seed dijalankan
    },
    create: {
      id: taskId,
      organizationId: org.id,
      title: 'Setup Production Database & Architecture',
      status: 'DONE',
    },
  });

  console.log('Seed berhasil dijalankan:', { org, task });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });