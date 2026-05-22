const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  try {
    const counts = {
      users: await prisma.user.count(),
      students: await prisma.student.count(),
      teachers: await prisma.teacher.count(),
      courses: await prisma.course.count(),
      rooms: await prisma.room.count(),
      groups: await prisma.group.count(),
    };
    console.log('Database counts:', JSON.stringify(counts, null, 2));
  } catch (error) {
    console.error('Error checking database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
