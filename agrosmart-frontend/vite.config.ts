import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// host: true -> bisa dibuka dari HP (WiFi yang sama)
// proxy -> semua alamat "/api/..." diteruskan ke backend (jalan di laptop, port 4000)
export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173, proxy: { "/api": "http://localhost:4000" } },
});