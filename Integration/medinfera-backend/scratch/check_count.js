const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.medicine.count()
  .then(c => console.log('Count:', c))
  .catch(e => console.error(e))
  .finally(() => p.$disconnect());
