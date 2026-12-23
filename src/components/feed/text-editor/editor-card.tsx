'use client';

import cx from 'classix';

import { XMark } from '@/components/icons';

import { PostButton, SaveButton } from './buttons';
import { Editor } from './editor';

export function EditorCard({
  gradient,
  button,
  showEditor,
  onClickAction,
}: {
  gradient: string;
  button: string;
  showEditor: boolean;
  onClickAction: (e: React.MouseEvent) => void;
}) {
  return (
    <div
      className={cx(
        'w-full rounded-lg border border-white/60 bg-linear-to-br',
        gradient,
        showEditor ? 'flex' : 'hidden',
      )}
    >
      <div className="absolute top-2 right-2 z-10">
        <button
          type="button"
          onClick={onClickAction}
          className="flex size-3.5 items-center justify-center rounded-full border border-white text-white md:size-4"
        >
          <span className="sr-only">Close editor</span>
          <XMark ariaHidden className="size-2.5 md:size-3" />
        </button>
      </div>
      <Editor
        action={({ withLinkCard, media }) => (
          <>
            <SaveButton withLinkCard={withLinkCard} media={media} />
            <PostButton withLinkCard={withLinkCard} media={media} button={button} />
          </>
        )}
      />
    </div>
  );
}
