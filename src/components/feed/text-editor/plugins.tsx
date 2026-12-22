'use client';

import { $isAutoLinkNode, AutoLinkNode } from '@lexical/link';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  LexicalTypeaheadMenuPlugin,
  MenuOption,
  useBasicTypeaheadTriggerMatch,
} from '@lexical/react/LexicalTypeaheadMenuPlugin';
import type { TextNode } from 'lexical';
import { $getNodeByKey } from 'lexical';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

export type Suggestion = { id: string; label: string; isNew?: boolean };

class SuggestionOption extends MenuOption {
  constructor(
    public id: string,
    public label: string,
    public isNew = false,
  ) {
    super(isNew ? `new:${id}` : id);
  }
}

type Props = {
  trigger: '@' | '#';
  searchAction: (query: string, signal: AbortSignal) => Promise<Suggestion[]>;
  createNodeAction: (option: SuggestionOption) => TextNode;
};

/** One component handles both @mentions and #hashtags — only the trigger, fetcher and node differ. */
export function TypeaheadPlugin({ trigger, searchAction, createNodeAction }: Props) {
  const [editor] = useLexicalComposerContext();
  const [query, setQuery] = useState<string | null>(null);
  const [results, setResults] = useState<Suggestion[]>([]);

  const triggerFn = useBasicTypeaheadTriggerMatch(trigger, { minLength: 1 });

  // Debounced fetch; AbortController drops stale responses.
  useEffect(() => {
    const resetResults = async () => {
      setResults([]);
    };
    if (!query) {
      resetResults().catch(() => {});
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchAction(query, controller.signal)
        .then(setResults)
        .catch(() => {});
    }, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchAction]);

  const options = useMemo(
    () => results.map((r) => new SuggestionOption(r.id, r.label, r.isNew)),
    [results],
  );

  return (
    <LexicalTypeaheadMenuPlugin<SuggestionOption>
      triggerFn={triggerFn}
      onQueryChange={setQuery}
      options={options}
      onSelectOption={(option, nodeToReplace, closeMenu) => {
        editor.update(() => {
          const node = createNodeAction(option);
          if (nodeToReplace) nodeToReplace.replace(node);
          node.select();
          closeMenu();
        });
      }}
      menuRenderFn={(
        anchorElementRef,
        { selectedIndex, selectOptionAndCleanUp, setHighlightedIndex },
      ) =>
        anchorElementRef.current && options.length
          ? createPortal(
              <div className="absolute z-20 mt-6 overflow-hidden rounded-md bg-white px-1 py-1 text-sm text-nowrap shadow-lg outline-1 outline-slate-200 dark:bg-slate-800 dark:outline-slate-600">
                {options.map((option, i) => (
                  <div
                    role="listitem"
                    key={option.key}
                    id={`typeahead-item-${i}`}
                    ref={option.setRefElement}
                    tabIndex={i - 1}
                    aria-selected={selectedIndex === i}
                    onMouseEnter={() => setHighlightedIndex(i)}
                    onClick={() => {
                      setHighlightedIndex(i);
                      selectOptionAndCleanUp(option);
                    }}
                    className={`cursor-pointer px-4 py-1.5 ${
                      selectedIndex === i ? 'rounded-sm bg-zinc-200 dark:bg-zinc-800' : ''
                    }`}
                  >
                    {trigger}
                    {option.label}
                    {option.isNew && (
                      <span className="ml-2 font-bold text-teal-800 dark:text-teal-200">
                        &mdash; new tag
                      </span>
                    )}
                  </div>
                ))}
              </div>,
              anchorElementRef.current,
            )
          : null
      }
    />
  );
}

export function FirstLinkPlugin({
  onChangeAction,
}: {
  onChangeAction: (url: string | null) => void;
}) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const urls = new Map<string, string>(); // key → url (destroyed nodes can't be read)

    return editor.registerMutationListener(AutoLinkNode, (mutations) => {
      editor.getEditorState().read(() => {
        for (const [key, type] of mutations) {
          if (type === 'destroyed') urls.delete(key);
          else {
            const node = $getNodeByKey(key);
            if ($isAutoLinkNode(node)) urls.set(key, node.getURL());
          }
        }
      });
      onChangeAction(urls.values().next().value ?? null); // first link wins
    });
  }, [editor, onChangeAction]);

  return null;
}
