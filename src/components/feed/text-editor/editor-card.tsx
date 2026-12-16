'use client';

import { useState } from 'react';

import { MessageDots, XMark } from '@/components/icons';

import { PostButton, SaveButton } from './buttons';
import { Editor } from './editor';

export function EditorCard() {
  const [showEditor, setShowEditor] = useState<boolean>(true);
  if (showEditor) {
    return (
      <div className="fixed bottom-0 mx-auto w-full max-w-5xl">
        <div className="absolute top-0 right-4 z-10 sm:right-2">
          <button
            type="button"
            onClick={() => setShowEditor(false)}
            className="flex size-5 items-center justify-center rounded-full bg-zinc-50 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          >
            <span className="sr-only">Close editor</span>
            <XMark ariaHidden className="size-3" />
          </button>
        </div>
        <Editor
          action={({ withLinkCard }) => (
            <>
              <SaveButton withLinkCard={withLinkCard} />
              <PostButton withLinkCard={withLinkCard} />
            </>
          )}
        />
      </div>
    );
  } else {
    return (
      <div className="fixed bottom-2 left-2 mx-auto w-full max-w-5xl md:bottom-6 md:left-auto">
        <button
          type="button"
          onClick={() => setShowEditor(true)}
          className="flex size-12 items-center justify-center rounded-full bg-zinc-50 text-zinc-700 shadow-xl dark:bg-zinc-900 dark:text-zinc-50"
        >
          <span className="sr-only">Close editor</span>
          <MessageDots ariaHidden className="size-6" />
        </button>
      </div>
    );
  }
}
