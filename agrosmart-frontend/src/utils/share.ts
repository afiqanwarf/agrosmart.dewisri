import type { ShowToast } from "../components/ui/Toast";

// Bagikan tautan halaman. Kalau browser tidak mendukung, salin tautannya.
export async function shareLink(title: string, toast: ShowToast) {
  const url = window.location.href;
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ title, url });
      return;
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      toast("Tautan disalin");
      return;
    }
    toast("Salin tautan dari bilah alamat browser", "info");
  } catch {
    /* pengguna membatalkan, abaikan */
  }
}