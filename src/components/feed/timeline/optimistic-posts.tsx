'use client';

import type { SerializedEditorState } from 'lexical';
import { createContext, useContext, useOptimistic, type ReactNode } from 'react';

type PendingPost = { id: string; content: SerializedEditorState };
export type PostAuthor = { username: string; avatarSrc: string | null };

type OptimisticPosts = {
  author: PostAuthor;
  pending: PendingPost[];
  addPending: (post: PendingPost) => void;
};

const NONE: PendingPost[] = [];
const OptimisticPostsContext = createContext<OptimisticPosts | null>(null);

export function OptimisticPostsProvider({
  author,
  children,
}: {
  author: PostAuthor;
  children: ReactNode;
}) {
  // Empties itself when the transition finishes, whether the save worked or not
  const [pending, addPending] = useOptimistic(NONE, (current, post: PendingPost) => [
    post,
    ...current,
  ]);

  return (
    <OptimisticPostsContext.Provider value={{ author, pending, addPending }}>
      {children}
    </OptimisticPostsContext.Provider>
  );
}

export function useOptimisticPosts() {
  return useContext(OptimisticPostsContext);
}
