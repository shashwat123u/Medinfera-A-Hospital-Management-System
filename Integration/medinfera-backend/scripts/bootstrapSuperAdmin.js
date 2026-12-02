require('dotenv').config();

const bcrypt = require('bcryptjs');
const prisma = require('../src/config/database');
const config = require('../src/config');

const bootstrapSuperAdmin = async () => {
  const email = config.superAdmin.email.trim().toLowerCase();
  const password = config.superAdmin.password;
  if (!email || !password) {
    throw new Error('Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in .env first');
  }

  const accounts = await prisma.user.findMany({
    where: { role: 'SUPER_ADMIN' },
    select: { id: true, email: true, hospitalId: true, isActive: true, deletedAt: true },
  });

  const existing = accounts.find((account) =>
    account.email.toLowerCase() === email && account.hospitalId === null && !account.deletedAt
  ) || accounts.find((account) =>
    account.email.toLowerCase() === email && !account.deletedAt
  ) || accounts.find((account) =>
    account.email.toLowerCase() === email
  ) || accounts.find((account) =>
    account.isActive && !account.deletedAt
  ) || accounts[0];
  const emailCollision = await prisma.user.findFirst({
    where: {
      email,
      isActive: true,
      deletedAt: null,
      ...(existing ? { id: { not: existing.id } } : {}),
    },
    select: { id: true },
  });
  if (emailCollision) {
    throw new Error('The configured superadmin email is already used by another active account');
  }

  const passwordHash = await bcrypt.hash(password, config.bcrypt.rounds);
  const otherIds = accounts.filter((account) => account.id !== existing?.id).map((account) => account.id);
  if (existing) {
    await prisma.$transaction(async (transaction) => {
      await transaction.user.update({
        where: { id: existing.id },
        data: {
          email,
          passwordHash,
          role: 'SUPER_ADMIN',
          firstName: config.superAdmin.firstName,
          lastName: config.superAdmin.lastName,
          hospitalId: null,
          isActive: true,
          isEmailVerified: true,
          mustResetPassword: false,
          deletedAt: null,
        },
      });
      await transaction.refreshToken.updateMany({
        where: { userId: existing.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (otherIds.length) {
        await transaction.user.updateMany({
          where: { id: { in: otherIds } },
          data: { isActive: false },
        });
        await transaction.refreshToken.updateMany({
          where: { userId: { in: otherIds }, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
    });
  } else {
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: 'SUPER_ADMIN',
        firstName: config.superAdmin.firstName,
        lastName: config.superAdmin.lastName,
        hospitalId: null,
        isActive: true,
        isEmailVerified: true,
        mustResetPassword: false,
      },
    });
  }

  console.log(`Superadmin credentials configured for ${email}; deactivated ${otherIds.length} other account(s)`);
};

bootstrapSuperAdmin()
  .catch((error) => {
    console.error('Could not configure the superadmin account:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
