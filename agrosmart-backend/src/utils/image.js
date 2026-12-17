import { HttpError } from "./HttpError.js";

// Menerima foto dalam bentuk data URL JPEG (frontend selalu mengompres ke JPEG).
// Diperiksa isinya (bukan hanya tulisannya): harus benar-benar JPEG dan tidak terlalu besar.
export function parseJpegDataUrl(value, maxBytes, label = "Foto") {
  const m = typeof value === "string" ? /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(value) : null;
  if (!m) throw new HttpError(400, `${label} tidak valid. Gunakan foto JPG atau PNG.`);
  const buffer = Buffer.from(m[1], "base64");
  if (buffer.length === 0 || buffer.length > maxBytes) throw new HttpError(400, `${label} terlalu besar. Coba foto lain.`);
  if (!(buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)) throw new HttpError(400, `${label} tidak valid. Gunakan foto JPG atau PNG.`);
  return { base64: m[1], dataUrl: value, bytes: buffer.length };
}
