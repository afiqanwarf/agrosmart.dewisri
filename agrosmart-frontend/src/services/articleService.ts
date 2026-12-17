import type { Article, ArticleDetail } from "../types";
import { api } from "./api";

interface ListParams { tag?: string; q?: string; sort?: "popular" | "new"; favorites?: boolean; limit?: number }

export async function listArticles(p: ListParams = {}): Promise<Article[]> {
  const qs = new URLSearchParams();
  if (p.tag) qs.set("tag", p.tag);
  if (p.q) qs.set("q", p.q);
  if (p.sort) qs.set("sort", p.sort);
  if (p.favorites) qs.set("favorites", "1");
  if (p.limit) qs.set("limit", String(p.limit));
  return (await api<{ items: Article[] }>(`/articles?${qs}`)).items;
}

export async function getArticle(id: number): Promise<ArticleDetail> {
  return (await api<{ article: ArticleDetail }>(`/articles/${id}`)).article;
}

export const toggleFavorite = (id: number) => api<{ favorited: boolean }>(`/articles/${id}/favorite`, { method: "POST" });