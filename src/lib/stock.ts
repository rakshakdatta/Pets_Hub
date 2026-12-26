import type { Prisma } from "@prisma/client";
export async function consumeStock(tx: Prisma.TransactionClient, petId: string, stockId: string | null, quantity: number | null) {
    if (!stockId)
        return;
    if (quantity == null)
        throw new Error("Enter the actual food quantity before deducting stock.");
    const result = await tx.foodStock.updateMany({ where: { id: stockId, petId, remainingGrams: { gte: quantity } }, data: { remainingGrams: { decrement: quantity } } });
    if (!result.count)
        throw new Error("This pet's food stock was not found or has insufficient quantity.");
}
