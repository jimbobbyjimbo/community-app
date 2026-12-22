'use client';

import { useState } from 'react';

import { ShowEditorBttn } from '@/components/feed/text-editor/buttons';
import { EditorCard } from '@/components/feed/text-editor/editor-card';
import { getColour, type Colour } from '@/utils/colours';

export function MainPost({ colour, children }: { colour: Colour; children: React.ReactNode }) {
  const [showEditor, setShowEditor] = useState<boolean>(true);

  const { gradient, button } = getColour(colour);

  return (
    <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-md border border-white/60 bg-black/10 px-2 shadow-lg/50 lg:rounded-lg lg:border-2">
      <main
        onScroll={(e) => setShowEditor(e.currentTarget.scrollTop < 40 && showEditor)}
        className="min-h-0 flex-1 scrollbar-thin scrollbar-thumb-white/60 scrollbar-track-transparent scrollbar-gutter-stable overflow-y-auto"
      >
        <div className="mx-auto min-h-full max-w-3xl pr-3">{children}</div>
      </main>
      <div className="shrink-0">
        <div className="absolute bottom-2 left-2 w-80 sm:w-lg md:bottom-4 md:left-4 md:w-2xl lg:w-3xl">
          <EditorCard
            gradient={gradient}
            button={button}
            showEditor={showEditor}
            onClickAction={() => setShowEditor(false)}
          />
          <ShowEditorBttn
            button={button}
            showEditor={showEditor}
            onClickAction={() => setShowEditor(true)}
          />
        </div>
      </div>
    </div>
  );
}
