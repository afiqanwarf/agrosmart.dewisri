import { Bird, Droplets, Flame, Gauge, Leaf, Plane, Play, Sprout, Wheat } from "lucide-react";
import type { Kind } from "../../types";
import { getPhoto } from "./photos";

const map: Record<Kind, { icon: JSX.Element; from: string; to: string }> = {
  chili: { icon: <Flame />, from: "#e0523a", to: "#2f7d3c" },
  rice: { icon: <Wheat />, from: "#a8c94f", to: "#3f8a3f" },
  leaf: { icon: <Leaf />, from: "#7fb544", to: "#256b2e" },
  drone: { icon: <Plane />, from: "#8fc3e8", to: "#4c9a4a" },
  hydro: { icon: <Droplets />, from: "#a9d98a", to: "#2d7a3a" },
  pest: { icon: <Bird />, from: "#8ec25a", to: "#2c6e34" },
  soil: { icon: <Gauge />, from: "#6c8a5a", to: "#2a4d2f" },
  tomato: { icon: <Sprout />, from: "#d9663f", to: "#3b8240" },
};

export default function Thumb({
  kind,
  className = "",
  src,
  isVideo = false,
}: {
  kind: Kind;
  className?: string;
  src?: string | null;
  isVideo?: boolean;
}) {
  const t = map[kind];
  const photo = src || getPhoto(kind);
  return (
    <div className={`thumb ${className}`} style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}>
      {photo ? <img src={photo} alt="" className="thumb-img" /> : t.icon}
      {isVideo && (
        <span className="video-badge" aria-hidden="true">
          <Play size={16} fill="currentColor" />
        </span>
      )}
    </div>
  );
}
