import type { Suggestion } from '@/components/feed/text-editor/plugins';

async function fetchSuggestions(kind: 'user' | 'tag', q: string, signal: AbortSignal) {
  const res = await fetch(`/api/v1/suggest?kind=${kind}&q=${encodeURIComponent(q)}`, {
    signal,
  });
  if (!res.ok) return [];
  return (await res.json()) as Suggestion[];
}

export const searchUsers = (q: string, signal: AbortSignal) => fetchSuggestions('user', q, signal);

export async function searchTags(q: string, signal: AbortSignal) {
  const results = await fetchSuggestions('tag', q, signal);
  // Let people create a brand-new tag if there's no exact match.
  const exists = results.some((r) => r.label.toLowerCase() === q.toLowerCase());
  return exists ? results : [...results, { id: q, label: q, isNew: true }];
}
