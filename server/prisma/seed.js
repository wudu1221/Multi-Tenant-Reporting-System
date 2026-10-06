// server/prisma/seed.js
const { PrismaClient, Role } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Hash default password
  const defaultPassword = 'Password123!';
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  // 2. Create Super Admin
const superAdmin = await prisma.user.upsert({
  where: { email: 'superadmin@addismesob.gov.et' },

  update: {
    passwordHash,
    fullName: 'System Super Admin',
    role: Role.SUPER_ADMIN,
    isActive: true,
  },

  create: {
    email: 'superadmin@addismesob.gov.et',
    fullName: 'System Super Admin',
    passwordHash,
    role: Role.SUPER_ADMIN,
    centerId: null,
    organizationId: null,
  },
});
  console.log('✅ Super Admin created:', superAdmin.email);
  

  // 3. Create Super Manager
 const superManager = await prisma.user.upsert({
  where: { email: 'supermanager@addismesob.gov.et' },

  update: {
    passwordHash,
    fullName: 'System Super Manager',
    role: Role.SUPER_MANAGER,
    isActive: true,
  },

  create: {
    email: 'supermanager@addismesob.gov.et',
    fullName: 'System Super Manager',
    passwordHash,
    role: Role.SUPER_MANAGER,
    centerId: null,
    organizationId: null,
  },
});
  console.log('✅ Super Manager created:', superManager.email);
const testUser = await prisma.user.findUnique({
  where: {
    email: 'superadmin@addismesob.gov.et',
  },
});

console.log('--------------------------------');
console.log('EMAIL:', testUser?.email);
console.log('ACTIVE:', testUser?.isActive);
console.log('HASH:', testUser?.passwordHash);

const passwordWorks = await bcrypt.compare(
  'Password123!',
  testUser?.passwordHash || ''
);

console.log('PASSWORD MATCH:', passwordWorks);
console.log('--------------------------------');

  // 4. Create 11 Initial Centers
  const centerNames = Array.from({ length: 11 }, (_, i) => `Center ${i + 1}`);
  for (let i = 0; i < centerNames.length; i++) {
    const code = `CTR-${String(i + 1).padStart(2, '0')}`;
    await prisma.center.upsert({
      where: { code },
      update: { name: centerNames[i] },
      create: {
        name: centerNames[i],
        code,
        isActive: true,
      },
    });
  }
  console.log('✅ Created 11 centers.');

  // 5. Create Master Global Taxonomy Data
  await prisma.globalOrganization.upsert({
    where: { code: 'G-CBE' },
    update: {},
    create: {
      name: 'CBE Bank',
      code: 'G-CBE',
      globalServices: {
        create: [
          { name: 'Deposit Transaction', code: 'G-CBE-DEP' },
          { name: 'Withdrawal Transaction', code: 'G-CBE-WTH' },
          { name: 'Loan Application', code: 'G-CBE-LN' },
        ],
      },
    },
  });

  await prisma.globalOrganization.upsert({
    where: { code: 'G-ETHIOTEL' },
    update: {},
    create: {
      name: 'Ethio Telecom',
      code: 'G-ETHIOTEL',
      globalServices: {
        create: [
          { name: 'SIM Registration', code: 'G-ETH-SIM' },
          { name: 'Bill Payment', code: 'G-ETH-PAY' },
        ],
      },
    },
  });

  console.log('✅ Master Global Taxonomy created.');
  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });