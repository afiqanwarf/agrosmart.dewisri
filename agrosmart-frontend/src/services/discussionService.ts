import type { Discussion, DiscussionComment, DiscussionDetail } from "../types";
import { api } from "./api";

interface ListParams { tag?: string; q?: string; sort?: "new" | "popular"; limit?: number }

export async function listDiscussions(p: ListParams = {}): Promise<Discussion[]> {
  const qs = new URLSearchParams();
  if (p.tag) qs.set("tag", p.tag);
  if (p.q) qs.set("q", p.q);
  if (p.sort) qs.set("sort", p.sort);
  if (p.limit) qs.set("limit", String(p.limit));
  const r = await api<{ items: Discussion[] }>(`/discussions?${qs}`);
  return r.items;
}

export async function getDiscussion(id: number): Promise<DiscussionDetail> {
  return (await api<{ discussion: DiscussionDetail }>(`/discussions/${id}`)).discussion;
}

export async function createDiscussion(text: string, tag?: string, photo?: string | null): Promise<Discussion> {
  return (await api<{ discussion: Discussion }>("/discussions", {
    method: "POST",
    body: { text, tag, ...(photo ? { photo } : {}) },
  })).discussion;
}

export const deleteDiscussion = (id: number) => api<{ ok: true }>(`/discussions/${id}`, { method: "DELETE" });
export const toggleLike = (id: number) => api<{ liked: boolean; likes: number }>(`/discussions/${id}/like`, { method: "POST" });
export const toggleSave = (id: number) => api<{ saved: boolean }>(`/discussions/${id}/save`, { method: "POST" });

export async function addComment(id: number, text: string): Promise<DiscussionComment> {
  return (await api<{ comment: DiscussionComment }>(`/discussions/${id}/comments`, { method: "POST", body: { text } })).comment;
}
export const deleteComment = (id: number, commentId: number) =>
  api<{ ok: true }>(`/discussions/${id}/comments/${commentId}`, { method: "DELETE" });