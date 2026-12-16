'use client';

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $createParagraphNode, $getRoot } from 'lexical';
import { useTransition } from 'react';

import { createComment, createPost, publishPost, updatePost } from '@/actions/auth/post';
import { GhostBttn, PrimaryBttn } from '@/components/forms/buttons';

export function PostButton({ withLinkCard }: { withLinkCard: boolean }) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();

  return (
    <PrimaryBttn
      type="button"
      label={pending ? 'Posting…' : 'Post'}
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
    />
  );
}

export function SaveButton({ withLinkCard }: { withLinkCard: boolean }) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();

  return (
    <GhostBttn
      type="button"
      label={pending ? 'Saving…' : 'Save'}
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
    />
  );
}

export function CommentButton({ postId }: { postId: string }) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();

  return (
    <PrimaryBttn
      type="button"
      label={pending ? 'Saving…' : 'Reply'}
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
    />
  );
}

export function UpdateButton({ postId, withLinkCard }: { postId: string; withLinkCard: boolean }) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();

  return (
    <GhostBttn
      type="button"
      label={pending ? 'Saving...' : 'Save'}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          if (editor.getEditorState().read(() => $getRoot().getTextContent().trim() === '')) return;

          await updatePost(postId, JSON.stringify(editor.getEditorState().toJSON()), withLinkCard);
        })
      }
    />
  );
}

export function PostDraftButton({
  postId,
  withLinkCard,
}: {
  postId: string;
  withLinkCard: boolean;
}) {
  const [editor] = useLexicalComposerContext();
  const [pending, startTransition] = useTransition();

  return (
    <PrimaryBttn
      type="button"
      label={pending ? 'Posting…' : 'Post'}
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
    />
  );
}
