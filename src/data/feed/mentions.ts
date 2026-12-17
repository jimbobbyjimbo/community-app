import {
  $applyNodeReplacement,
  defineExtension,
  TextNode,
  type EditorConfig,
  type NodeKey,
  type SerializedTextNode,
  type Spread,
} from 'lexical';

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
