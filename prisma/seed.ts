import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CategoryData {
  name: string;
  color: string;
  icon: string;
}

const defaultCategories: CategoryData[] = [
  { name: 'Food', color: '#22c55e', icon: 'Utensils' },
  { name: 'Transport', color: '#3b82f6', icon: 'Car' },
  { name: 'Entertainment', color: '#a855f7', icon: 'Film' },
  { name: 'Bills', color: '#ef4444', icon: 'Receipt' },
  { name: 'Shopping', color: '#f97316', icon: 'ShoppingBag' },
  { name: 'Health', color: '#ec4899', icon: 'Heart' },
  { name: 'Other', color: '#6b7280', icon: 'MoreHorizontal' },
];

export async function main(): Promise<void> {
  console.log('Seeding database with default categories...');

  for (const category of defaultCategories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {
        color: category.color,
        icon: category.icon,
      },
      create: {
        name: category.name,
        color: category.color,
        icon: category.icon,
      },
    });
    console.log(`Upserted category: ${category.name}`);
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
