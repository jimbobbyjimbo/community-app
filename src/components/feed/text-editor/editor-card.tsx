'use client';

import cx from 'classix';
import { useState } from 'react';

import { MessageDots, XMark } from '@/components/icons';
import { getColour, type Colour } from '@/utils/colours';

import { PostButton, SaveButton } from './buttons';
import { Editor } from './editor';

export function EditorCard({ colour }: { colour: Colour }) {
  const [showEditor, setShowEditor] = useState<boolean>(true);
  const { gradient, button } = getColour(colour);
  if (showEditor) {
    return (
      <div className={cx('relative rounded-lg border border-white/60 bg-linear-to-br', gradient)}>
        <div className="absolute top-2 right-2 z-10">
          <button
            type="button"
            onClick={() => setShowEditor(false)}
            className="flex size-3.5 items-center justify-center rounded-full border border-white text-white md:size-4"
          >
            <span className="sr-only">Close editor</span>
            <XMark ariaHidden className="size-2.5 md:size-3" />
          </button>
        </div>
        <Editor
          action={({ withLinkCard }) => (
            <>
              <SaveButton withLinkCard={withLinkCard} colour={colour} />
              <PostButton withLinkCard={withLinkCard} colour={colour} />
            </>
          )}
        />
      </div>
    );
  } else {
    return (
      <div className="fixed bottom-12 left-4 mx-auto w-full max-w-3xl md:bottom-16 md:left-8 lg:bottom-24 lg:left-50">
        <button
          type="button"
          onClick={() => setShowEditor(true)}
          className={cx(
            'flex size-12 items-center justify-center rounded-full shadow-xl transition-colors duration-200 ease-out',
            button,
          )}
        >
          <span className="sr-only">Close editor</span>
          <MessageDots ariaHidden className="size-6" />
        </button>
      </div>
    );
  }
}
