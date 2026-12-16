import { HashtagNode } from '@lexical/hashtag';
import { HistoryExtension } from '@lexical/history';
import { AutoLinkExtension, createLinkMatcherWithRegExp, LinkExtension } from '@lexical/link';
import { RichTextExtension } from '@lexical/rich-text';
import {
  $applyNodeReplacement,
  configExtension,
  defineExtension,
  TextNode,
  type EditorConfig,
  type NodeKey,
  type SerializedTextNode,
  type Spread,
} from 'lexical';

import { URL_REGEX } from '@/utils/regex';

const HashtagNodeOnly = defineExtension({
  name: '@plankton-community/hashtag-node',
  nodes: [HashtagNode],
});

const LinksExtension = defineExtension({
  name: '@plankton-community/links',
  dependencies: [
    LinkExtension,
    configExtension(AutoLinkExtension, {
      matchers: [createLinkMatcherWithRegExp(URL_REGEX)],
    }),
  ],
});

const richInputTheme = {
  firstUrl: 'text-bold',
  hashtag: 'rounded-sm bg-teal-100 px-1 text-teal-900 dark:bg-teal-200 dark:text-teal-950',
  mention:
    'rounded-sm bg-blue-100 px-1 font-semibold text-blue-900 dark:bg-blue-800 dark:text-white',
  paragraph: 'm-0 font-serif text-slate-800 dark:text-slate-200',
  text: {
    bold: 'font-bold',
    italic: 'italic',
    underline: 'underline',
  },
};

export type SerializedMentionNode = Spread<
  { userId: string; username: string },
  SerializedTextNode
>;

/**
 * An immutable "@username" token that carries the user's ID.
 * Storing the ID (not just the text) means renames don't break old mentions,
 * and the server can extract mentions reliably from the saved JSON.
 */
export class MentionNode extends TextNode {
  __userId: string;
  __username: string;

  static getType() {
    return 'mention';
  }

  static clone(node: MentionNode) {
    return new MentionNode(node.__userId, node.__username, node.__text, node.__key);
  }

  constructor(userId: string, username: string, text?: string, key?: NodeKey) {
    super(text ?? `@${username}`, key);
    this.__userId = userId;
    this.__username = username;
  }

  static importJSON(json: SerializedMentionNode) {
    return $createMentionNode(json.userId, json.username).updateFromJSON(json);
  }

  exportJSON(): SerializedMentionNode {
    return { ...super.exportJSON(), userId: this.__userId, username: this.__username };
  }

  createDOM(config: EditorConfig) {
    const dom = super.createDOM(config);
    dom.className = config.theme.mention ?? '';
    dom.dataset.userId = this.__userId;
    return dom;
  }

  getUserId() {
    return this.getLatest().__userId;
  }

  // Behave as a single unit: no typing inside or glued onto the token.
  isTextEntity(): true {
    return true;
  }
  canInsertTextBefore() {
    return false;
  }
  canInsertTextAfter() {
    return false;
  }
}

export function $createMentionNode(userId: string, username: string) {
  const node = new MentionNode(userId, username);
  node.setMode('segmented'); // backspace deletes the whole mention
  return $applyNodeReplacement(node);
}

export const MentionExtension = defineExtension({
  name: '@plankton-community/mention',
  nodes: [MentionNode],
});

// Static, module-level: extensions must be stable references, so no useMemo needed.
export const EditorExtension = defineExtension({
  name: '@plankton-community/editor',
  namespace: '@plankton-community/editor',
  dependencies: [
    RichTextExtension,
    HistoryExtension,
    HashtagNodeOnly,
    MentionExtension,
    LinksExtension,
  ],
  theme: richInputTheme,
  onError: (error: Error) => {
    console.error(error);
  },
});
