// Entry point CommonJS untuk cPanel (Setup Node.js App / Passenger) agar bisa memuat src/server.js yang bertipe ES Module.
import("./src/server.js").catch((err) => {
  console.error("Gagal menjalankan server AgroSmart:", err);
  process.exit(1);
});
