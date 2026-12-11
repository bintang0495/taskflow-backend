import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

import { seedOrganizations } from './seeds/organizations.seed.js';
import { seedUsers } from './seeds/users.seed.js';
import { seedTasks } from './seeds/tasks.seed.js';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Guard: akun dummy dengan password di repo publik = pintu belakang di produksi.
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed data dev tidak boleh dijalankan di production');
  }

  // Urutan penting: tabel induk dulu, baru yang bergantung padanya (foreign key).
  await seedOrganizations(prisma);
  await seedUsers(prisma);
  await seedTasks(prisma);

  console.log('Seed berhasil dijalankan');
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