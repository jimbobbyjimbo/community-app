'use client';

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import cx from 'classix';
import { $createParagraphNode, $getRoot } from 'lexical';
import { unstable_rethrow } from 'next/navigation';
import { useTransition } from 'react';

import { createComment } from '@/actions/auth/comments';
import { createPost, publishPost, updatePost } from '@/actions/auth/post';
import { MessageDots } from '@/components/icons';
import { useToastActions } from '@/lib/hooks/toast-hook';
import type { MediaCtx } from '@/lib/hooks/use-attachments';
import { getColour, type Colour } from '@/utils/colours';

import { useOptimisticPosts } from '../timeline/optimistic-posts';

function useSubmit(
  action: (content: string) => Promise<void>,
  clearAfter = true,
  media?: MediaCtx,
) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();
  const toast = useToastActions();

  function submit() {
    if (media?.busy) return;
    const state = editor.getEditorState();
    const hasText = state.read(() => $getRoot().getTextContent().trim() !== '');
    if (!hasText && !media?.items.length) return;

    startTransition(async () => {
      try {
        await action(JSON.stringify(state.toJSON()));
      } catch (err) {
        unstable_rethrow(err);
        console.error(err);
        toast.current.add({
          type: 'error',
          title: "That didn't save",
          description: 'Your text is still here, so please try again.',
        });
        return;
      }

      if (clearAfter) {
        editor.update(() => $getRoot().clear().append($createParagraphNode()));
        media?.reset();
      }
    });
  }

  return { pending, submit };
}

export function PostButton({
  withLinkCard,
  button,
  media,
}: {
  withLinkCard: boolean;
  button: string;
  media: MediaCtx;
}) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();
  const optimistic = useOptimisticPosts();
  const toast = useToastActions();

  function submit() {
    if (media?.busy) return;
    const state = editor.getEditorState();
    const hasText = state.read(() => $getRoot().getTextContent().trim() !== '');
    if (!hasText && !media?.items.length) return;
    const content = state.toJSON();

    // Outside the transition, so these happen straight away.
    // Locked while saving, so restoring the text can't overwrite anything new.
    editor.setEditable(false);
    editor.update(() => $getRoot().clear().append($createParagraphNode()));

    startTransition(async () => {
      optimistic?.addPending({ id: crypto.randomUUID(), content });
      try {
        await createPost(JSON.stringify(content), withLinkCard, 'published', media.items);
        media.reset();
      } catch (err) {
        unstable_rethrow(err);
        console.error(err);
        editor.setEditorState(state);
        toast.current.add({
          type: 'error',
          title: "That didn't post",
          description: 'Your text is back in the editor, so please try again.',
        });
      } finally {
        editor.setEditable(true);
      }
    });
  }

  return (
    <button
      type="button"
      disabled={pending || media.busy}
      onClick={submit}
      className={cx(
        'inline-flex cursor-pointer items-center rounded-md border px-2 py-1 text-xs font-medium transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm',
        button,
      )}
    >
      {media.busy ? 'Uploading…' : pending ? 'Posting…' : 'Post'}
    </button>
  );
}

export function SaveButton({ withLinkCard, media }: { withLinkCard: boolean; media: MediaCtx }) {
  const { pending, submit } = useSubmit(
    (content) => createPost(content, withLinkCard, 'draft', media.items),
    true,
    media,
  );
  return (
    <button
      type="button"
      disabled={pending || media.busy}
      onClick={submit}
      className="inline-flex cursor-pointer items-center rounded-md border border-white/60 px-2 py-1 text-xs font-medium text-white/60 transition-colors duration-200 ease-in-out hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm"
    >
      {pending ? 'Saving…' : 'Save'}
    </button>
  );
}

export function CommentButton({ postId, colour }: { postId: string; colour?: Colour }) {
  const { pending, submit } = useSubmit((content) => createComment(postId, content));

  const { button } = getColour(colour ?? 'slate');

  return (
    <button
      type="button"
      disabled={pending}
      onClick={submit}
      className={cx(
        'inline-flex cursor-pointer items-center rounded-md border px-2 py-1 text-xs font-medium transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm',
        button,
      )}
    >
      {pending ? 'Saving…' : 'Reply'}
    </button>
  );
}

export function UpdateButton({
  postId,
  withLinkCard,
  media,
}: {
  postId: string;
  withLinkCard: boolean;
  media: MediaCtx;
}) {
  const { pending, submit } = useSubmit(
    (content) => updatePost(postId, content, withLinkCard, media.items),
    false,
    media,
  );
  return (
    <button
      type="button"
      disabled={pending || media.busy}
      onClick={submit}
      className="inline-flex cursor-pointer items-center rounded-md border border-white/60 px-2 py-1 text-xs font-medium text-white/60 transition-colors duration-200 ease-in-out hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm"
    >
      {pending ? 'Saving…' : 'Save'}
    </button>
  );
}

export function PostDraftButton({
  postId,
  withLinkCard,
  media,
  colour,
}: {
  postId: string;
  withLinkCard: boolean;
  media: MediaCtx;
  colour?: Colour;
}) {
  const { pending, submit } = useSubmit(
    (content) => publishPost(postId, content, withLinkCard, media.items),
    true,
    media,
  );

  const { button } = getColour(colour ?? 'slate');

  return (
    <button
      type="button"
      disabled={pending || media.busy}
      onClick={submit}
      className={cx(
        'inline-flex cursor-pointer items-center rounded-md border px-2 py-1 text-xs font-medium transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm',
        button,
      )}
    >
      {media.busy ? 'Uploading…' : pending ? 'Posting…' : 'Post'}
    </button>
  );
}

export function ShowEditorBttn({
  button,
  showEditor,
  onClickAction,
}: {
  button: string;
  showEditor: boolean;
  onClickAction: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      onClick={onClickAction}
      className={cx(
        'flex size-12 items-center justify-center rounded-full border-2 border-white/80 shadow-lg/50 transition-colors duration-200 ease-out',
        button,
        showEditor ? 'hidden' : 'flex',
      )}
    >
      <span className="sr-only">Close editor</span>
      <MessageDots ariaHidden className="size-6" />
    </button>
  );
}
