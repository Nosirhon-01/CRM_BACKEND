import { PrismaClient, Role, StudentStatus, Gender, CourseLevel, Status, GroupStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash('benazir99', 10);
    
    // Admin user
    const superadmin = await prisma.user.upsert({
        where: { email: 'yeezyss13@gmail.com' },
        update: {
            password,
            role: Role.SUPERADMIN,
        },
        create: {
            first_name: 'Admin',
            last_name: 'Super',
            password,
            role: Role.SUPERADMIN,
            phone: '998991234567',
            email: 'yeezyss13@gmail.com',
            address: 'Tashkent'
        },
    });
    console.log('Superadmin user created/updated successfully:');
    console.log({ id: superadmin.id, email: superadmin.email, role: superadmin.role });

    // Test course
    const course = await prisma.course.upsert({
        where: { name: 'TypeScript Fundamentals' },
        update: {},
        create: {
            name: 'TypeScript Fundamentals',
            description: 'Learn TypeScript basics',
            price: 100,
            duration_month: 3,
            duration_hours: 60,
            level: CourseLevel.beginner,
            status: Status.active,
        },
    });

    // Test room
    const room = await prisma.room.upsert({
        where: { name: 'Room 101' },
        update: {},
        create: {
            name: 'Room 101',
        },
    });

    // Test teacher
    const teacher = await prisma.teacher.create({
        data: {
            first_name: 'John',
            last_name: 'Doe',
            password: await bcrypt.hash('teacher123', 10),
            email: `teacher${Date.now()}@test.com`,
            phone: `9989912345${Math.floor(Math.random() * 100)}`,
            address: 'Tashkent',
        },
    });

    // Test group
    const group = await prisma.group.create({
        data: {
            name: `Group ${Date.now()}`,
            course_id: course.id,
            teachers: {
                connect: [{ id: teacher.id }]
            },
            room_id: room.id,
            start_date: new Date(),
            week_day: ['Monday', 'Wednesday', 'Friday'],
            start_time: '09:00',
            max_student: 30,
            status: GroupStatus.active,
        },
    });

    // Test students
    const students: any = [];
    for (let i = 1; i <= 5; i++) {
        const student = await prisma.student.create({
            data: {
                first_name: `Student${i}`,
                last_name: `Test${i}`,
                password: await bcrypt.hash('student123', 10),
                email: `student${i}${Date.now()}@test.com`,
                phone: `9989911111${i}`,
                birth_date: new Date('2000-01-01'),
                address: 'Tashkent',
                gender: Gender.male,
                status: StudentStatus.active,
            },
        });
        students.push(student);

        // Add student to group
        await prisma.studentGroup.create({
            data: {
                student_id: student.id,
                group_id: group.id,
                status: Status.active,
            },
        });
    }

    // Create test exam
    const exam = await prisma.exam.create({
        data: {
            group_id: group.id,
            title: '2-oqim imtihon',
            exam_date: new Date('2026-05-23T14:05:00'),
            duration_minutes: 60,
            max_score: 100,
            status: 'ACTIVE',
        },
    });

    console.log('Test data created successfully!');
    console.log({ exam: exam.id, group: group.id, students: students.length });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
