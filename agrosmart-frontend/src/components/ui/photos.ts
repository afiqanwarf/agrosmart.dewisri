// Mencari foto di src/assets/images/photos berdasarkan nama file (contoh: chili.jpg)
const files = import.meta.glob("../../assets/images/photos/*.{jpg,jpeg,png,webp}", {
  eager: true, query: "?url", import: "default",
}) as Record<string, string>;

export function getPhoto(name: string): string | undefined {
  const key = Object.keys(files).find((k) => k.split("/").pop()!.split(".")[0] === name);
  return key ? files[key] : undefined;
}
