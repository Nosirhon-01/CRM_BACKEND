import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  try {
    const search = '976111330';
    console.log('--- SEARCHING FOR:', search, '---');
    
    const students = await prisma.student.findMany({ where: { phone: { contains: search } } });
    console.log('Found in Student:', students.length);
    if (students.length > 0) console.log(students.map(s => ({ id: s.id, phone: s.phone, email: s.email })));

    const teachers = await prisma.teacher.findMany({ where: { phone: { contains: search } } });
    console.log('Found in Teacher:', teachers.length);
    if (teachers.length > 0) console.log(teachers.map(t => ({ id: t.id, phone: t.phone, email: t.email })));

    const users = await prisma.user.findMany({ where: { phone: { contains: search } } });
    console.log('Found in User:', users.length);
    if (users.length > 0) console.log(users.map(u => ({ id: u.id, phone: u.phone, email: u.email })));

  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}
main();
