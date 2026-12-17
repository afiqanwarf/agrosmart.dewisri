import type { PlantInfo } from "../../data/plants";

function PlantSvg({ id, fallback }: { id: string; fallback: string }) {
  switch (id) {
    case "cabai":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M27 9c1-3 3.5-4.5 6-4" stroke="#2f8f4e" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M22 14c2-3 7-3 9.5 0 .8 1 .4 2.2-.8 2.4-2.5.4-5.5.4-8-.1-1-.2-1.4-1.3-.7-2.3Z" fill="#2f8f4e" />
          <path d="M23.5 15.5c5.2-.3 8.8 2.3 8.3 7.4-.6 6.2-5.4 13.8-13.8 18.6-1.8 1-3.3-.6-2.4-2.4 2.7-5.4 3.4-10.3 3.1-15.4-.2-4.6 1.5-8 4.8-8.2Z" fill="#e53935" />
          <path d="M25.5 19c1.5 1.8 1.3 5.2-.8 9.2" stroke="#ff8a80" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "tomat":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 9c0-2.5 1.5-4 3.5-4.5" stroke="#2f8f4e" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="24" cy="27" r="14" fill="#e53935" />
          <path d="M16 21c1.8-2.4 4.2-3.4 6.5-3.4" stroke="#ff8a80" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 11.5l2.3 3.6 4.2-.8-2.3 3.5 2.7 3-4.1-.4L24 23l-2.8-2.6-4.1.4 2.7-3-2.3-3.5 4.2.8L24 11.5Z" fill="#2f8f4e" />
        </svg>
      );

    case "terong":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M27 7c1-2 2.8-3 4.5-2.8" stroke="#2f8f4e" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M21 15.5c2.2-3.2 5.4-4 8.5-2.8 4.4 1.7 5.5 6.8 3.2 13.2-2.6 7.3-8.6 15.2-15.6 14.8-5.1-.3-7-4.7-4.9-9.5 2.2-5 5.6-11 8.8-15.7Z" fill="#6b3fa0" />
          <path d="M19.2 14.8c2-2.7 6.8-4 10-2 1.2.8 2 2.4 1.5 4l-2.6-1.4-2.2 2.4-2.2-2.1-3.1 1.6c-.9-.6-1.8-1.6-1.4-2.5Z" fill="#2f8f4e" />
          <path d="M16 32.5c1-2.8 2.8-6.2 5-9.5" stroke="#b388ff" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    case "kangkung":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M19 41c1-8 3-15 6-22M28 41c-.5-7-1.2-13-2.5-18" stroke="#53a653" strokeWidth="2.5" strokeLinecap="round" />
          {/* Daun meruncing khas kangkung */}
          <path d="M25 6c4.2 5.5 6.2 10.5 4.2 14-1.4 2.4-4.2 1.5-4.2 1.5s-2.8.9-4.2-1.5C18.8 16.5 20.8 11.5 25 6Z" fill="#258547" />
          <path d="M10.5 16c5.5 1 9.5 3.6 10.2 7.1.5 2.4-2.1 3.3-2.1 3.3s-1.2 2.1-3.6 1.5c-3.4-.8-5.4-5.2-4.5-11.9Z" fill="#2f9e56" />
          <path d="M38.5 17c-5.4.8-9.2 3.3-9.8 6.7-.4 2.3 2 3.1 2 3.1s1.2 2 3.5 1.4c3.3-.8 5.2-5 4.3-11.2Z" fill="#3ab564" />
          <path d="M25 11v8.5" stroke="#a6e3b5" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case "sawi":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          {/* Daun sawi / pakcoy hijau lebar */}
          <ellipse cx="16.5" cy="18" rx="6.8" ry="10" transform="rotate(-14 16.5 18)" fill="#4caf50" />
          <ellipse cx="31.5" cy="18" rx="6.8" ry="10" transform="rotate(14 31.5 18)" fill="#43a047" />
          <ellipse cx="24" cy="15.5" rx="7.5" ry="10.5" fill="#5cb85c" />
          {/* Pangkal batang pucat khas sawi */}
          <path d="M15.5 24c1.2 8.5 3.6 15.5 8.5 15.5s7.3-7 8.5-15.5c-2.8 1.4-5.6 2-8.5 2s-5.7-.6-8.5-2Z" fill="#dcefc9" />
          <path d="M24 14v23M19 25c1 4 2 7 3.2 10M29 25c-1 4-2 7-3.2 10" stroke="#9fd37f" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case "selada":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          {/* Lapisan daun selada keriting */}
          <path d="M24 9c5.5 0 9.5 3 11.5 7 3.5 1.5 5 5.2 4 9.5-1 4.2-4.2 6.8-7.5 8-.8 3.5-4 5.5-8 5.5s-7.2-2-8-5.5c-3.3-1.2-6.5-3.8-7.5-8-1-4.3.5-8 4-9.5C14.5 12 18.5 9 24 9Z" fill="#66bb6a" />
          <path d="M24 14c4 0 7.2 2.4 8.5 5.5 2.4 1.2 3.2 4 2.2 7-1 2.8-3.2 4.5-5.7 5.2-.6 2.3-2.6 3.8-5 3.8s-4.4-1.5-5-3.8c-2.5-.7-4.7-2.4-5.7-5.2-1-3-.2-5.8 2.2-7 1.3-3.1 4.5-5.5 8.5-5.5Z" fill="#81c784" />
          <path d="M18 22c2-2 4.5-2.5 6.5-1.2 1.8-1.3 4.2-.8 5.8 1.2" stroke="#c8e6c9" strokeWidth="2" strokeLinecap="round" />
          <path d="M21 29c1.8 1.3 4.2 1.3 6 0" stroke="#c8e6c9" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "bayam":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 41V21M24 34l-7-6M24 31l7-5" stroke="#388e3c" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M15.5 18.5c-4.5 0-8.5 3.5-8.5 8s4 7.5 8.5 7.5 7.5-3.2 7.5-7.5-3-8-7.5-8Z" fill="#2e7d32" />
          <path d="M32.5 19.5c4.3 0 8 3.2 8 7.5s-3.7 7-8 7-7-3-7-7 2.8-7.5 7-7.5Z" fill="#388e3c" />
          <path d="M24 7c-5.2 0-9 4.5-9 10s3.8 9 9 9 9-3.5 9-9-3.8-10-9-10Z" fill="#1b6e35" />
          <path d="M24 11v13M24 16l-3.5-2.5M24 20l3.5-2.5" stroke="#81c784" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case "wortel":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M29 14c2-4 5.5-6.5 9-7M27 12c0-4 1.5-7 4-9M31 16c4-.5 7.5 1 10 3.5" stroke="#2f9e44" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24 12.5c3.5-2.8 8.2-2 10.7.5 2.5 2.5 3.3 7.2.5 10.7l-17 15.8c-1.8 1.6-4.5-.1-3.3-2.2l9.1-24.8Z" fill="#f76707" />
          <path d="M25.5 18l3.5 3.5M20.5 24l3 3M16.5 30l2.2 2.2" stroke="#ffa94d" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "kacang":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          {/* Dua polong kacang panjang menjuntai */}
          <path d="M23 7v4" stroke="#5c940d" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M22.5 11c-6 4.5-9.5 13-6.5 24.5.5 2 2 3 3.2 2.2 1.2-.8 1.4-2.4.9-4.2-2.2-8.2-.2-14.8 4.4-19.2" fill="#74b816" />
          <path d="M24.5 11c6.8 4.5 10.5 13.5 7 26.5-.5 2-2.1 3-3.3 2.2-1.2-.8-1.3-2.4-.7-4.3 2.6-8.8.4-16-4.8-21" fill="#82c91e" />
          <circle cx="17.3" cy="23" r="1.4" fill="#d8f5a2" />
          <circle cx="17.5" cy="28.5" r="1.4" fill="#d8f5a2" />
          <circle cx="30.8" cy="24" r="1.4" fill="#d8f5a2" />
          <circle cx="30.5" cy="29.5" r="1.4" fill="#d8f5a2" />
        </svg>
      );

    case "jagung":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          {/* Tongkol jagung kuning */}
          <path d="M24 7c5 0 8.5 5 8.5 13.5S29 36 24 36s-8.5-7-8.5-15.5S19 7 24 7Z" fill="#fab005" />
          <path d="M19 14h10M18 19h12M18 24h12M24 9v20M20.5 11v17M27.5 11v17" stroke="#f08c00" strokeWidth="1.2" opacity=".6" />
          {/* Kelopak daun jagung */}
          <path d="M11 20c1.5 9.5 6 18 13 21-3.5-6-4-12.5-3.2-17.5C17.2 21 13.8 19.8 11 20Z" fill="#2f9e44" />
          <path d="M37 20c-1.5 9.5-6 18-13 21 3.5-6 4-12.5 3.2-17.5 3.6-2.5 7-3.7 9.8-3.5Z" fill="#40c057" />
          <path d="M15 34c2.8 4.2 5.8 6.5 9 7 3.2-.5 6.2-2.8 9-7-3 1.2-6 1.8-9 1.8s-6-.6-9-1.8Z" fill="#2b8a3e" />
        </svg>
      );

    case "timun":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M33 11c2-2 4.5-2.5 6.5-1.5" stroke="#2f9e44" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="19" y="6" width="12" height="34" rx="6" transform="rotate(35 24 24)" fill="#2b8a3e" />
          <path d="M17 31l13-15" stroke="#69db7c" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="21" r="1.2" fill="#b2f2bb" />
          <circle cx="28" cy="24" r="1.2" fill="#b2f2bb" />
          <circle cx="20" cy="26" r="1.2" fill="#b2f2bb" />
          <circle cx="17" cy="30" r="1.2" fill="#b2f2bb" />
        </svg>
      );

    case "pisang":
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M31 8l2 3.5" stroke="#5c940d" strokeWidth="3" strokeLinecap="round" />
          <path d="M32.5 11.5c3.5 8 1.5 18-5.5 24-5.5 4.7-13 5-17.5 2.5-1-.5-.8-2 .3-2.3 5.5-1.5 11-5 14.5-10.2 3.2-4.7 4.2-9.5 4.7-13.5.1-1 2.9-1.6 3.5-.5Z" fill="#fcc419" />
          <path d="M30 14c1 5-.5 11-4.5 16.5-3.2 4.3-8 7-12.5 8" stroke="#ffe066" strokeWidth="2" strokeLinecap="round" />
          <circle cx="9.5" cy="36.8" r="1.3" fill="#795000" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 40V20" stroke="#2f8f4e" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M24 22c-6.5 0-11-4.5-11-10.5 6 0 11 4.2 11 10.5Z" fill="#40c057" />
          <path d="M24 26c6.5 0 11-4.5 11-10.5-6 0-11 4.2-11 10.5Z" fill="#2f8f4e" />
          <text x="24" y="46" fontSize="1" fill="transparent">{fallback}</text>
        </svg>
      );
  }
}

export default function PlantIcon({ plant, size = 48 }: { plant: PlantInfo; size?: number }) {
  const iconSize = Math.round(size * 0.68);
  return (
    <span className="plant-icon" style={{ width: size, height: size, background: `${plant.color}1c` }}>
      <span style={{ width: iconSize, height: iconSize, display: "inline-flex" }}>
        <PlantSvg id={plant.id} fallback={plant.icon} />
      </span>
    </span>
  );
}
