import { PrismaPg } from '@prisma/adapter-pg';
import "dotenv/config";
import { PrismaClient } from "../../generated/prisma/client";
import { envVars } from '../config/env';

const globalForPrisma = globalThis as unknown as {
    prisma?: PrismaClient;
};

const connectionString = envVars.DATABASE_URL;

const adapter = new PrismaPg({ connectionString })
const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })

if (envVars.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}

export { prisma };
