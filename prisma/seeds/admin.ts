import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const adminUsers = [
  {
    name: 'Super Admin',
    email: 'admin@adnetwork.com',
    password: 'admin123', // This will be hashed
    role: 'ADMIN' as const
  },
  {
    name: 'Admin Manager',
    email: 'manager@adnetwork.com',
    password: 'manager123', // This will be hashed
    role: 'ADMIN' as const
  },
  {
    name: 'Support Admin',
    email: 'support@adnetwork.com',
    password: 'support123', // This will be hashed
    role: 'ADMIN' as const
  }
];

export async function seedAdmin() {
  console.log('👑 Seeding admin users...');

  const createdAdmins = await Promise.all(
    adminUsers.map(async (admin) => {
      // Hash the password
      const hashedPassword = await bcrypt.hash(admin.password, 12);
      
      return prisma.user.upsert({
        where: { email: admin.email },
        update: {
          name: admin.name,
          role: admin.role,
          isOnboarded: true,
          emailVerified: new Date()
        },
        create: {
          name: admin.name,
          email: admin.email,
          password: hashedPassword,
          role: admin.role,
          isOnboarded: true,
          emailVerified: new Date()
        }
      });
    })
  );

  console.log(`✅ Created ${createdAdmins.length} admin users`);
  console.log('Admin credentials:');
  adminUsers.forEach((admin) => {
    console.log(`📧 ${admin.email} | 🔑 ${admin.password}`);
  });

  console.log('🎉 Admin seeding completed!');
}

if (require.main === module) {
  seedAdmin()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
}