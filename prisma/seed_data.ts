import { PrismaClient, Role, Status, StudentStatus, CourseLevel, GroupStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting clear database...');
  // We clear existing data to ensure a clean state for the demo
  // Order matters due to relations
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
  // await prisma.user.deleteMany(); // Keep users to avoid logging out the admin

  console.log('Seeding teachers...');
  const password = await bcrypt.hash('benazir99', 10);
  
  const teachers = await Promise.all([
    prisma.teacher.create({
      data: {
        first_name: 'Jasur',
        last_name: 'Rashidov',
        phone: '998901234567',
        email: 'jasur@example.com',
        address: 'Tashkent',
        password,
        status: Status.active
      }
    }),
    prisma.teacher.create({
      data: {
        first_name: 'Malika',
        last_name: 'Anvarova',
        phone: '998909876543',
        email: 'malika@example.com',
        address: 'Samarqand',
        password,
        status: Status.active
      }
    })
  ]);

  console.log('Seeding courses...');
  const courses = await Promise.all([
    prisma.course.create({
      data: {
        name: 'Fullstack Development',
        description: 'React + Node.js course',
        price: 1500000,
        duration_month: 6,
        duration_hours: 144,
        level: CourseLevel.intermediate,
        status: Status.active
      }
    }),
    prisma.course.create({
      data: {
        name: 'Frontend Development',
        description: 'React + Next.js course',
        price: 1200000,
        duration_month: 4,
        duration_hours: 96,
        level: CourseLevel.beginner,
        status: Status.active
      }
    })
  ]);

  console.log('Seeding rooms...');
  const rooms = await Promise.all([
    prisma.room.create({ data: { name: 'Room 101' } }),
    prisma.room.create({ data: { name: 'Room 202' } })
  ]);

  console.log('Seeding groups...');
  const groups = await Promise.all([
    prisma.group.create({
      data: {
        name: 'FS-001',
        description: 'Night group',
        course_id: courses[0].id,
        teachers: {
          connect: [{ id: teachers[0].id }]
        },
        room_id: rooms[0].id,
        start_date: new Date('2026-05-01'),
        week_day: ["MONDAY", "WEDNESDAY", "FRIDAY"],
        start_time: '18:30',
        max_student: 20,
        status: GroupStatus.active
      }
    }),
    prisma.group.create({
      data: {
        name: 'FE-002',
        description: 'Morning group',
        course_id: courses[1].id,
        teachers: {
          connect: [{ id: teachers[1].id }]
        },
        room_id: rooms[1].id,
        start_date: new Date('2026-05-15'),
        week_day: ["TUESDAY", "THURSDAY", "SATURDAY"],
        start_time: '09:00',
        max_student: 15,
        status: GroupStatus.active
      }
    })
  ]);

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

    // Assign to groups
    await prisma.studentGroup.create({
      data: {
        student_id: student.id,
        group_id: Math.random() > 0.5 ? groups[0].id : groups[1].id,
        status: Status.active
      }
    });
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
