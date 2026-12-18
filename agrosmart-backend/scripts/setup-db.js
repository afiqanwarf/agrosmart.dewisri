// Membuat database (jika diizinkan) + tabel + data awal. Jalankan: npm run db:setup
import "dotenv/config";
import { readFileSync } from "node:fs";
import mysql from "mysql2/promise";

const dbName = process.env.DB_NAME || "agrosmart";
const baseCfg = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  multipleStatements: true,
};

// Di localhost/VPS, buat database otomatis bila belum ada. Di shared hosting (cPanel), DB dibuat lewat panel sehingga dilewati jika tidak punya izin.
try {
  const admin = await mysql.createConnection(baseCfg);
  await admin.query(`CREATE DATABASE IF NOT EXISTS \`${dbName.replace(/`/g, "")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await admin.end();
} catch (err) {
  if (!["ER_DBACCESS_DENIED_ERROR", "ER_ACCESS_DENIED_ERROR"].includes(err?.code)) throw err;
}

const conn = await mysql.createConnection({ ...baseCfg, database: dbName });
for (const file of ["schema.sql", "seed.sql"]) {
  await conn.query(readFileSync(new URL(`../database/${file}`, import.meta.url), "utf8"));
  console.log(`✅ ${file} selesai`);
}
await conn.end();
console.log(`Database "${dbName}" siap dipakai.`);
