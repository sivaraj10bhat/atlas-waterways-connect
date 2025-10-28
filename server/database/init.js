import db from "./connection.js";
import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { seedDatabase } from "./seed.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function initializeDatabase() {
  try {
    // Read and execute schema
    const schema = readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
    db.exec(schema);
    console.log("✓ Database schema initialized");

    // Seed database with initial data
    seedDatabase();
    console.log("✓ Database seeded with initial data");

    return true;
  } catch (error) {
    console.error("Failed to initialize database:", error);
    throw error;
  }
}

export default initializeDatabase;
