import { api } from "./api";

export interface Stats { articlesRead: number; discussions: number; plants: number }
export const getStats = () => api<Stats>("/stats");