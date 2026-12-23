import type { SerializedEditorState } from 'lexical';
import * as v from 'valibot';

/* LIMITS ----------------------------------------------------------------------------------------- */
const MAX_CHARS = 100_000; // raw JSON
const MAX_DEPTH = 8; // root > paragraph > link > text is 4; Lexical rarely goes deeper
const MAX_NODES = 2_000;
const MAX_TEXT = 10_000; // per text node

/* SHARED PIECES ---------------------------------------------------------------------------------- */
export const UuidSchema = v.pipe(v.string(), v.uuid());

const isProtocol = (allowed: string[]) => (value: string) => {
  try {
    return allowed.includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

// Autolinks come from URL_REGEX, which always starts with http(s)://
const WebUrlSchema = v.pipe(
  v.string(),
  v.maxLength(2048),
  v.check(isProtocol(['http:', 'https:']), 'Links must start with http:// or https://'),
);
// Pasted rich text can carry mailto: links; never javascript:, data: etc.
const LinkUrlSchema = v.pipe(
  v.string(),
  v.maxLength(2048),
  v.check(isProtocol(['http:', 'https:', 'mailto:']), 'That link type is not allowed'),
);

const textFields = {
  version: v.number(),
  text: v.pipe(v.string(), v.maxLength(MAX_TEXT)),
  format: v.number(), // bit flags: bold, italic…
  detail: v.optional(v.number()),
  mode: v.optional(v.picklist(['normal', 'token', 'segmented'])),
  style: v.optional(v.string()),
};

const elementFields = {
  version: v.number(),
  direction: v.nullish(v.picklist(['ltr', 'rtl'])),
  format: v.optional(v.union([v.string(), v.number()])), // alignment
  indent: v.optional(v.number()),
};

/* NODE TYPES -------------------------------------------------------------------------------------- */
// Only the nodes the editor registers. Anything else is rejected.
// Flat shape for the renderers; the schema below is what enforces the details.
export type LexNode = {
  type: string;
  text?: string;
  format?: number | string; // number on text nodes, alignment on elements
  tag?: string;
  url?: string;
  userId?: string;
  username?: string;
  children?: LexNode[];
};

const children = () => v.array(v.lazy(() => NodeSchema));

const NodeSchema: v.GenericSchema<LexNode> = v.variant('type', [
  v.looseObject({ type: v.picklist(['text', 'hashtag', 'tab']), ...textFields }),
  v.looseObject({
    type: v.literal('mention'),
    ...textFields,
    userId: UuidSchema,
    username: v.pipe(v.string(), v.maxLength(30)),
  }),
  v.looseObject({ type: v.literal('linebreak'), version: v.number() }),
  v.looseObject({
    type: v.picklist(['paragraph', 'quote']),
    ...elementFields,
    children: children(),
  }),
  v.looseObject({
    type: v.literal('heading'),
    ...elementFields,
    tag: v.picklist(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']),
    children: children(),
  }),
  v.looseObject({
    type: v.literal('autolink'),
    ...elementFields,
    url: WebUrlSchema,
    children: children(),
  }),
  v.looseObject({
    type: v.literal('link'),
    ...elementFields,
    url: LinkUrlSchema,
    children: children(),
  }),
]);

export const EditorStateSchema = v.object({
  root: v.looseObject({
    type: v.literal('root'),
    ...elementFields,
    children: v.pipe(children(), v.minLength(1)),
  }),
});

export type EditorContent = { root: { type: 'root'; children: LexNode[] } };

/* SIZE GUARD -------------------------------------------------------------------------------------- */
// Runs before Valibot, without recursion, so deeply nested JSON can't exhaust the stack.
function withinLimits(json: unknown): boolean {
  const stack: { node: unknown; depth: number }[] = [{ node: json, depth: 0 }];
  let count = 0;
  while (stack.length) {
    const { node, depth } = stack.pop()!;
    if (++count > MAX_NODES || depth > MAX_DEPTH) return false;
    if (typeof node !== 'object' || node === null) continue;
    const next = 'root' in node ? [node.root] : 'children' in node ? node.children : [];
    if (!Array.isArray(next)) continue; // the schema will reject it
    for (const child of next) stack.push({ node: child, depth: depth + 1 });
  }
  return true;
}

/* PUBLIC API -------------------------------------------------------------------------------------- */
/** Writes: throws on anything invalid. Use in Server Actions. */
export function parseEditorState(serialized: string): SerializedEditorState {
  if (serialized.length > MAX_CHARS) throw new Error('Content too long');

  let json: unknown;
  try {
    json = JSON.parse(serialized);
  } catch {
    throw new Error('Invalid post content');
  }

  if (!withinLimits(json) || !v.is(EditorStateSchema, json)) {
    throw new Error('Invalid post content');
  }
  return json as unknown as SerializedEditorState;
}

/** Reads: returns null instead of throwing, so one bad row can't break the feed. */
export function readEditorContent(content: unknown): EditorContent | null {
  if (!withinLimits(content)) return null;
  const result = v.safeParse(EditorStateSchema, content);
  return result.success ? (result.output as EditorContent) : null;
}
