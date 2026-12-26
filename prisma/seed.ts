import { readFile } from "node:fs/promises";
import type { Prisma, Species } from "@prisma/client";
import { db } from "../src/lib/db.ts";
try {
    let count = 0;
    for (const file of ["dog", "cat", "bird", "fish", "hamster", "rabbit"]) {
        const rows = JSON.parse(await readFile(new URL(`../data/${file}.json`, import.meta.url), "utf8")) as {
            species: Species;
            name: string;
            source: string;
            traits: Prisma.InputJsonValue;
        }[];
        count += rows.length;
        for (const row of rows)
            await db.breed.upsert({ where: { species_name: { species: row.species, name: row.name } }, create: row, update: {} });
    }
    console.log(`Seed complete: ${count} starter breeds/species across all six species. No demo users, pets, passwords or vaccine schedules created.`);
}
finally {
    await db.$disconnect();
}
