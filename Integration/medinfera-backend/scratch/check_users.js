require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // List all users
  const users = await prisma.user.findMany({
    select: { id: true, email: true, role: true, firstName: true, lastName: true, isActive: true, deletedAt: true },
  });
  
  console.log('=== ALL USERS ===');
  console.table(users);
  
  // Try to find super admin
  const sa = await prisma.user.findFirst({ where: { role: 'SUPER_ADMIN' } });
  if (sa) {
    console.log('\n=== SUPER ADMIN FOUND ===');
    console.log('Email:', sa.email);
    console.log('isActive:', sa.isActive);
    console.log('deletedAt:', sa.deletedAt);
    
    // Test password
    const testPw1 = await bcrypt.compare('SuperAdmin@123', sa.passwordHash);
    const testPw2 = await bcrypt.compare('Password@123', sa.passwordHash);
    console.log('Password "SuperAdmin@123" matches:', testPw1);
    console.log('Password "Password@123" matches:', testPw2);
  } else {
    console.log('\nNo SUPER_ADMIN user found!');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
