import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  try {
    const password = await bcrypt.hash('benazir99', 10);
    
    // Admin user
    const superadmin = await prisma.user.upsert({
      where: { email: 'yeezyss13@gmail.com' },
      update: {
        password,
      },
      create: {
        first_name: 'Admin',
        last_name: 'Super',
        password,
        phone: '998991234567',
        email: 'yeezyss13@gmail.com',
        address: 'Tashkent',
        role: 'SUPERADMIN',
      },
    });
    console.log('Admin created:', superadmin.id);
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
