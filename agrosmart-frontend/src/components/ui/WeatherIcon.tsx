import { Cloud, CloudRain, Sun } from "lucide-react";
export default function WeatherIcon({ type, size = 22 }: { type: "rain" | "cloud" | "sun"; size?: number }) {
  if (type === "sun") return <Sun size={size} color="#f5a623" />;
  if (type === "cloud") return <Cloud size={size} color="#8aa8c8" />;
  return <CloudRain size={size} color="#5b8fc7" />;
}
