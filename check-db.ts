import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  try {
    const studentCount = await prisma.student.count();
    console.log(`Student count: ${studentCount}`);
    
    const students = await prisma.student.findMany({ take: 5 });
    console.log('Sample students:', JSON.stringify(students, null, 2));
  } catch (error) {
    console.error('Error checking database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
