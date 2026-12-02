const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const hospital = await prisma.hospital.findFirst();
  if (!hospital) {
    console.log('No hospital found. Please run seed.js first.');
    return;
  }

  const medicines = [
    { name: 'Paracetamol', genericName: 'Acetaminophen', category: 'TABLET', unitOfMeasure: 'strip', reorderLevel: 50, sellingPrice: 20 },
    { name: 'Amoxicillin', genericName: 'Amoxicillin', category: 'CAPSULE', unitOfMeasure: 'strip', reorderLevel: 30, sellingPrice: 45 },
    { name: 'Cough Syrup', genericName: 'Dextromethorphan', category: 'SYRUP', unitOfMeasure: 'bottle', reorderLevel: 20, sellingPrice: 85 },
    { name: 'Insulin', genericName: 'Insulin Glargine', category: 'INJECTION', unitOfMeasure: 'vial', reorderLevel: 10, sellingPrice: 450 },
  ];

  for (const m of medicines) {
    await prisma.medicine.upsert({
      where: { 
        name_genericName_hospitalId: { 
          name: m.name, 
          genericName: m.genericName,
          hospitalId: hospital.id 
        } 
      },
      update: {},
      create: {
        ...m,
        hospitalId: hospital.id,
        isActive: true,
      }
    });
  }

  console.log('Medicines seeded successfully!');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
