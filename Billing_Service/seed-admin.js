const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: 'c:\\Users\\arbas\\OneDrive\\Desktop\\UPS Hackathon\\Billing_Service\\.env' });

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function seed() {
  try {
    const hashedPassword = await bcrypt.hash('adminpassword', 10);
    await prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        name: 'Admin User',
        email: 'admin@example.com',
        passwordHash: hashedPassword,
        role: 'ADMIN'
      }
    });
    console.log('Admin seeded successfully!');
  } catch (error) {
    console.error('Failed to seed admin:', error);
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

seed();
