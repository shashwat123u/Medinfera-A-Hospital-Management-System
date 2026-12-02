require("dotenv").config();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    where: {
      OR: [
        { firstName: { contains: "Aditya", mode: "insensitive" } },
        { lastName: { contains: "Singh", mode: "insensitive" } },
      ],
    },
    include: { doctorProfile: true },
  });

  console.log(JSON.stringify(users, null, 2));

  for (const user of users) {
    if (!user.doctorProfile) continue;
    const appointments = await prisma.appointment.findMany({
      where: { doctorId: user.doctorProfile.id },
      include: { patient: true, doctor: { include: { user: true } } },
    });
    console.log(`APPOINTMENTS_FOR_${user.id}`, JSON.stringify(appointments, null, 2));
  }
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
