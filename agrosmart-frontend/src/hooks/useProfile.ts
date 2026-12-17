import { useState } from "react";
import { user as defaults } from "../data/mock";

const KEY = "profile";

export function useProfile() {
  const [profile, setProfile] = useState(() => {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; }
    catch { return { ...defaults }; }
  });
  const update = (name: string, role: string) => {
    try { localStorage.setItem(KEY, JSON.stringify({ name, role })); } catch { /* abaikan */ }
    setProfile({ ...profile, name, role });
  };
  return { profile, update };
}