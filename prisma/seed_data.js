const { PrismaClient, Role, Status, StudentStatus, CourseLevel, GroupStatus } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting clear database...');
  try {
    await prisma.studentGroup.deleteMany();
    await prisma.video.deleteMany();
    await prisma.homeworkResult.deleteMany();
    await prisma.homeworkAnswerStudent.deleteMany();
    await prisma.homework.deleteMany();
    await prisma.attendance.deleteMany();
    await prisma.lesson.deleteMany();
    await prisma.group.deleteMany();
    await prisma.room.deleteMany();
    await prisma.course.deleteMany();
    await prisma.teacher.deleteMany();
    await prisma.student.deleteMany();

    console.log('Seeding teachers...');
    const password = await bcrypt.hash('benazir99', 10);
    
    const teacher1 = await prisma.teacher.create({
      data: {
        first_name: 'Jasur',
        last_name: 'Rashidov',
        phone: '998901234567',
        email: 'jasur@example.com',
        address: 'Tashkent',
        password,
        status: Status.active
      }
    });

    const teacher2 = await prisma.teacher.create({
      data: {
        first_name: 'Malika',
        last_name: 'Anvarova',
        phone: '998909876543',
        email: 'malika@example.com',
        address: 'Samarqand',
        password,
        status: Status.active
      }
    });

    console.log('Seeding courses...');
    const course1 = await prisma.course.create({
      data: {
        name: 'Fullstack Development',
        description: 'React + Node.js course',
        price: 1500000,
        duration_month: 6,
        duration_hours: 144,
        level: CourseLevel.intermediate,
        status: Status.active
      }
    });

    const course2 = await prisma.course.create({
      data: {
        name: 'Frontend Development',
        description: 'React + Next.js course',
        price: 1200000,
        duration_month: 4,
        duration_hours: 96,
        level: CourseLevel.beginner,
        status: Status.active
      }
    });

    console.log('Seeding rooms...');
    const room1 = await prisma.room.create({ data: { name: 'Room 101' } });
    const room2 = await prisma.room.create({ data: { name: 'Room 202' } });

    console.log('Seeding groups...');
    const group1 = await prisma.group.create({
      data: {
        name: 'FS-001',
        description: 'Night group',
        course_id: course1.id,
        teacher_id: teacher1.id,
        room_id: room1.id,
        start_date: new Date('2026-05-01'),
        week_day: ["MONDAY", "WEDNESDAY", "FRIDAY"],
        start_time: '18:30',
        max_student: 20,
        status: GroupStatus.active
      }
    });

    const group2 = await prisma.group.create({
      data: {
        name: 'FE-002',
        description: 'Morning group',
        course_id: course2.id,
        teacher_id: teacher2.id,
        room_id: room2.id,
        start_date: new Date('2026-05-15'),
        week_day: ["TUESDAY", "THURSDAY", "SATURDAY"],
        start_time: '09:00',
        max_student: 15,
        status: GroupStatus.active
      }
    });

    console.log('Seeding students...');
    const studentData = [
      { first_name: 'Ali', last_name: 'Valiyev', phone: '998991112233', email: 'ali@example.com', birth_date: new Date('2005-01-10'), address: 'Tashkent', coin: 50 },
      { first_name: 'Olim', last_name: 'Soliyev', phone: '998994445566', email: 'olim@example.com', birth_date: new Date('2006-05-20'), address: 'Chirchiq', coin: 30 },
      { first_name: 'Zuhra', last_name: 'Karimova', phone: '998997778899', email: 'zuhra@example.com', birth_date: new Date('2007-08-15'), address: 'Tashkent', coin: 100 },
      { first_name: 'Aziz', last_name: 'Rustamov', phone: '998990001122', email: 'aziz@example.com', birth_date: new Date('2004-12-05'), address: 'G\'azalkent', coin: 20 },
      { first_name: 'Guli', last_name: 'Nazarova', phone: '998993334455', email: 'guli@example.com', birth_date: new Date('2005-03-30'), address: 'Tashkent', coin: 75 }
    ];

    for (const data of studentData) {
      const student = await prisma.student.create({
        data: {
          ...data,
          password,
          status: StudentStatus.active
        }
      });

      await prisma.studentGroup.create({
        data: {
          student_id: student.id,
          group_id: Math.random() > 0.5 ? group1.id : group2.id,
          status: Status.active
        }
      });
    }

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
