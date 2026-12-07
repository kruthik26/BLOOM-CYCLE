import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const customerRole = await prisma.role.upsert({
    where: { name: 'CUSTOMER' },
    update: {},
    create: { name: 'CUSTOMER' },
  });

  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { name: 'ADMIN' },
  });

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'kruthikd836@gmail.com';
  const adminPhone = process.env.SEED_ADMIN_PHONE || '9686331480';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'BMSCE';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      phone: adminPhone,
      passwordHash,
      roleId: adminRole.id,
      emailVerified: true,
    },
    create: {
      name: 'Kruthik D (Admin)',
      email: adminEmail,
      phone: adminPhone,
      passwordHash,
      emailVerified: true,
      roleId: adminRole.id,
    },
  });

  console.log(`Seeded roles (${customerRole.name}, ${adminRole.name}) and admin account (${adminEmail}).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
