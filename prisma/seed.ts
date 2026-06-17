import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter, log: ['info', 'query', 'warn', 'error'] });

async function main() {
  console.log('Seeding database...');

  // 1. Create categories
  const categories = ['Local News', 'Political', 'Sports', 'Weather', 'Technology'];
  const createdCategories = [];
  for (const name of categories) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    createdCategories.push(category);
  }

  // 2. Create users
  const adminPasswordHash = await bcrypt.hash('password', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@newspress.os' },
    update: { passwordHash: adminPasswordHash },
    create: {
      email: 'admin@newspress.os',
      name: 'Admin User',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  const editorPasswordHash = await bcrypt.hash('password', 10);
  const editor = await prisma.user.upsert({
    where: { email: 'editor@newspress.os' },
    update: { passwordHash: editorPasswordHash },
    create: {
      email: 'editor@newspress.os',
      name: 'Editor User',
      passwordHash: editorPasswordHash,
      role: 'EDITOR',
    },
  });

  // 3. Create basic articles
  const articlesData = [
    {
      title: 'City Council Approves New Budget',
      subheadline: 'Focus on infrastructure and local transit',
      content: 'The city council today voted unanimously to approve the new fiscal budget. The new budget will bring massive overhauls to the local transportation infrastructure.',
      authorId: editor.id,
      categoryId: createdCategories.find(c => c.name === 'Local News')?.id,
      status: 'REVIEW',
      priority: 'HIGH',
    },
    {
      title: 'State Elections Heat Up in Final Week',
      subheadline: 'Candidates make their final push',
      content: 'With only one week left until voting day, candidates are rallying their supporters in key battleground counties. Polls suggest a historically close race.',
      authorId: admin.id,
      categoryId: createdCategories.find(c => c.name === 'Political')?.id,
      status: 'APPROVED',
      priority: 'NORMAL',
    },
    {
      title: 'Local Sports Team Makes it to Finals',
      subheadline: 'A dramatic victory in overtime',
      content: 'In a stunning upset, the local underdogs have secured their spot in the national finals after a thrilling overtime victory against the defending champions.',
      authorId: editor.id,
      categoryId: createdCategories.find(c => c.name === 'Sports')?.id,
      status: 'DRAFT',
      priority: 'NORMAL',
    },
  ];

  for (const data of articlesData) {
    await prisma.article.create({
      data: data as any,
    });
  }

  // 4. Create an edition and template
  const template = await prisma.template.create({
    data: {
      name: 'Standard Front Page',
      type: 'FRONT_PAGE',
      defaultLayout: { layoutType: 'three-column', headerHeight: 120 },
    },
  });

  const edition = await prisma.edition.create({
    data: {
      name: 'Morning Edition (City)',
      date: new Date(),
      status: 'DRAFT',
    },
  });

  await prisma.page.create({
    data: {
      editionId: edition.id,
      pageNumber: 1,
      templateId: template.id,
      layoutData: { layoutType: 'three-column' },
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
