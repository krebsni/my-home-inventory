import { PrismaClient } from "../app/generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({ url: "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

const defaultCategories = [
  { name: "Dairy", icon: "🥛" },
  { name: "Meat", icon: "🥩" },
  { name: "Fish", icon: "🐟" },
  { name: "Produce", icon: "🥬" },
  { name: "Bread", icon: "🍞" },
  { name: "Frozen", icon: "🧊" },
  { name: "Canned", icon: "🥫" },
  { name: "Beverages", icon: "🥤" },
  { name: "Snacks", icon: "🍿" },
  { name: "Condiments", icon: "🧂" },
  { name: "Grains", icon: "🌾" },
  { name: "Pasta", icon: "🍝" },
  { name: "Sweets", icon: "🍫" },
  { name: "Cleaning", icon: "🧹" },
  { name: "Personal Care", icon: "🧴" },
  { name: "Other", icon: "📦" },
];

async function main() {
  console.log("Seeding default categories...");

  for (const category of defaultCategories) {
    await prisma.category.upsert({
      where: { id: category.name.toLowerCase().replace(/\s+/g, "-") },
      update: {},
      create: {
        id: category.name.toLowerCase().replace(/\s+/g, "-"),
        name: category.name,
        icon: category.icon,
      },
    });
    console.log(`  ✓ ${category.icon} ${category.name}`);
  }

  console.log("\nSeeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
