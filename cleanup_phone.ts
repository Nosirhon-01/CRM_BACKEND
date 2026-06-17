import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanup() {
  const phone = '998976111330';
  const phoneWithPlus = '+998976111330';
  
  console.log('--- CLEANUP START ---');
  
  try {
    // Delete from Student
    const deletedStudents = await prisma.student.deleteMany({
      where: {
        OR: [
          { phone: phone },
          { phone: phoneWithPlus }
        ]
      }
    });
    console.log(`Deleted ${deletedStudents.count} records from Student table.`);

    // Delete from Teacher
    const deletedTeachers = await prisma.teacher.deleteMany({
      where: {
        OR: [
          { phone: phone },
          { phone: phoneWithPlus }
        ]
      }
    });
    console.log(`Deleted ${deletedTeachers.count} records from Teacher table.`);

    // Delete from User
    const deletedUsers = await prisma.user.deleteMany({
      where: {
        OR: [
          { phone: phone },
          { phone: phoneWithPlus }
        ]
      }
    });
    console.log(`Deleted ${deletedUsers.count} records from User table.`);

    // Also check for any OTPs left
    await prisma.otp.deleteMany({
        where: {
            OR: [
                { phone: phone },
                { phone: phoneWithPlus }
            ]
        }
    });

  } catch (error) {
    console.error('An error occurred during cleanup:', error);
  } finally {
    await prisma.$disconnect();
    console.log('--- CLEANUP FINISHED ---');
  }
}

cleanup();
