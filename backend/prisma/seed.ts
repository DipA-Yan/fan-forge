/// <reference types="node" />
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing old data...');
  await prisma.tip.deleteMany();
  await prisma.report.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.like.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.post.deleteMany();
  await prisma.creatorCategory.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log('Seeding categories...');
  await prisma.category.create({ data: { name: 'Digital Art' } });
  await prisma.category.create({ data: { name: 'Music' } });
  await prisma.category.create({ data: { name: 'Fitness' } });
  await prisma.category.create({ data: { name: 'Gaming' } });

  console.log('Categories seeded properly. Seed complete! Ready for real users.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
