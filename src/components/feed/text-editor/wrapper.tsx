'use client';

import { buildEditorFromExtensions } from '@lexical/extension';
import { LexicalExtensionEditorComposer } from '@lexical/react/LexicalExtensionEditorComposer';
import { ReactExtension } from '@lexical/react/ReactExtension';
import { ReactProviderExtension } from '@lexical/react/ReactProviderExtension';
import { configExtension, type AnyLexicalExtensionArgument } from 'lexical';
import { useState, type ReactNode } from 'react';

export function PersistentComposer({
  extension,
  children,
}: {
  extension: AnyLexicalExtensionArgument;
  children: ReactNode;
}) {
  const [editor] = useState(() =>
    buildEditorFromExtensions(
      ReactProviderExtension,
      configExtension(ReactExtension, { contentEditable: null }),
      extension,
    ),
  );

  return (
    <LexicalExtensionEditorComposer initialEditor={editor}>
      {children}
    </LexicalExtensionEditorComposer>
  );
}
