// Koneksi ke MySQL (pool = kumpulan koneksi yang dipakai bergantian).
import mysql from "mysql2/promise";
import { env } from "./env.js";

export const pool = mysql.createPool({
  ...env.db,
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4",
});
