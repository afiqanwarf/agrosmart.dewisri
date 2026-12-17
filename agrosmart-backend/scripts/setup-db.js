// Membuat database + tabel + data awal. Jalankan: npm run db:setup
import "dotenv/config";
import { readFileSync } from "node:fs";
import mysql from "mysql2/promise";

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  multipleStatements: true, // hanya untuk skrip setup ini
});

for (const file of ["schema.sql", "seed.sql"]) {
  await conn.query(readFileSync(new URL(`../database/${file}`, import.meta.url), "utf8"));
  console.log(`✅ ${file} selesai`);
}
await conn.end();
console.log("Database siap dipakai.");
