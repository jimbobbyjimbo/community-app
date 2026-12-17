'use client';

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import cx from 'classix';
import { $createParagraphNode, $getRoot } from 'lexical';
import { useTransition } from 'react';

import { createComment } from '@/actions/auth/comments';
import { createPost, publishPost, updatePost } from '@/actions/auth/post';
import { MessageDots } from '@/components/icons';
import { getColour, type Colour } from '@/utils/colours';

export function PostButton({ withLinkCard, button }: { withLinkCard: boolean; button: string }) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          if (editor.getEditorState().read(() => $getRoot().getTextContent().trim() === '')) return;

          await createPost(
            JSON.stringify(editor.getEditorState().toJSON()),
            withLinkCard,
            'published',
          );

          editor.update(() => {
            $getRoot().clear().append($createParagraphNode());
          });
        })
      }
      className={cx(
        'inline-flex cursor-pointer items-center rounded-md border px-2 py-1 text-xs font-medium transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm',
        button,
      )}
    >
      {pending ? 'Posting…' : 'Post'}
    </button>
  );
}

export function SaveButton({ withLinkCard }: { withLinkCard: boolean }) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          if (editor.getEditorState().read(() => $getRoot().getTextContent().trim() === '')) return;

          await createPost(JSON.stringify(editor.getEditorState().toJSON()), withLinkCard, 'draft');

          editor.update(() => {
            $getRoot().clear().append($createParagraphNode());
          });
        })
      }
      className="inline-flex cursor-pointer items-center rounded-md border border-white/60 px-2 py-1 text-xs font-medium text-white/60 transition-colors duration-200 ease-in-out hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm"
    >
      {pending ? 'Saving…' : 'Save'}
    </button>
  );
}

export function CommentButton({ postId, colour }: { postId: string; colour?: Colour }) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();

  const { button } = getColour(colour ?? 'slate');

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          if (editor.getEditorState().read(() => $getRoot().getTextContent().trim() === '')) return;

          const comment = JSON.stringify(editor.getEditorState().toJSON());

          await createComment(postId, comment);

          editor.update(() => {
            $getRoot().clear().append($createParagraphNode());
          });
        })
      }
      className={cx(
        'inline-flex cursor-pointer items-center rounded-md border px-2 py-1 text-xs font-medium transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm',
        button,
      )}
    >
      {pending ? 'Saving…' : 'Reply'}
    </button>
  );
}

export function UpdateButton({ postId, withLinkCard }: { postId: string; withLinkCard: boolean }) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          if (editor.getEditorState().read(() => $getRoot().getTextContent().trim() === '')) return;

          await updatePost(postId, JSON.stringify(editor.getEditorState().toJSON()), withLinkCard);
        })
      }
      className="inline-flex cursor-pointer items-center rounded-md border border-white/60 px-2 py-1 text-xs font-medium text-white/60 transition-colors duration-200 ease-in-out hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm"
    >
      {pending ? 'Saving...' : 'Save'}
    </button>
  );
}

export function PostDraftButton({
  postId,
  withLinkCard,
  colour,
}: {
  postId: string;
  withLinkCard: boolean;
  colour?: Colour;
}) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();

  const { button } = getColour(colour ?? 'slate');

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          if (editor.getEditorState().read(() => $getRoot().getTextContent().trim() === '')) return;

          await publishPost(postId, JSON.stringify(editor.getEditorState().toJSON()), withLinkCard);

          editor.update(() => {
            $getRoot().clear().append($createParagraphNode());
          });
        })
      }
      className={cx(
        'inline-flex cursor-pointer items-center rounded-md border px-2 py-1 text-xs font-medium transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm',
        button,
      )}
    >
      {pending ? 'Posting…' : 'Post'}
    </button>
  );
}

export function ShowEditorBttn({
  button,
  onClickAction,
}: {
  button: string;
  onClickAction: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      onClick={onClickAction}
      className={cx(
        'flex size-12 items-center justify-center rounded-full shadow-xl transition-colors duration-200 ease-out',
        button,
      )}
    >
      <span className="sr-only">Close editor</span>
      <MessageDots ariaHidden className="size-6" />
    </button>
  );
}
