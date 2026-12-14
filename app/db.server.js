import { PrismaClient } from "@prisma/client";

function createPrismaClient() {
  const directPostgresUrl =
    process.env.POSTGRES_URL ||
    (process.env.DATABASE_URL?.startsWith("postgresql://") ||
    process.env.DATABASE_URL?.startsWith("postgres://")
      ? process.env.DATABASE_URL
      : undefined);

  if (directPostgresUrl) {
    return new PrismaClient({
      datasources: {
        db: { url: directPostgresUrl },
      },
    });
  }

  return new PrismaClient();
}

if (process.env.NODE_ENV !== "production") {
  if (!global.prismaGlobal) {
    global.prismaGlobal = createPrismaClient();
  }
}

const prisma = global.prismaGlobal ?? createPrismaClient();

export default prisma;
