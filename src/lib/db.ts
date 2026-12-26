import { PrismaClient } from "@prisma/client";
const globalDb = globalThis as unknown as {
    petsDb?: PrismaClient;
};
export const db = globalDb.petsDb ?? new PrismaClient();
if (process.env.NODE_ENV !== "production")
    globalDb.petsDb = db;
