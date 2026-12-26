import { db } from "./db.ts";
/** Atomic persistent cooldown shared by all Next.js/worker processes. No Redis. */
export async function takeSlot(key: string, milliseconds: number): Promise<boolean> {
    const now = new Date();
    await db.rateBucket.upsert({ where: { key }, create: { key, nextAllowedAt: new Date(0) }, update: {} });
    const result = await db.rateBucket.updateMany({ where: { key, nextAllowedAt: { lte: now } }, data: { nextAllowedAt: new Date(now.getTime() + milliseconds) } });
    return result.count === 1;
}
