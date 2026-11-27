import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { email: "admin@lab.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@lab.com",
      password: await bcrypt.hash("Admin@123", 10),
      role: "ADMIN",
    },
  });
}
main().finally(() => prisma.$disconnect());