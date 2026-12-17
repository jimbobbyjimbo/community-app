import type { SerializedEditorState } from 'lexical';
import * as v from 'valibot';

const EditorStateSchema = v.looseObject({
  root: v.looseObject({
    type: v.literal('root'),
    version: v.number(),
    direction: v.nullable(v.picklist(['ltr', 'rtl'])),
    format: v.string(),
    indent: v.number(),
    children: v.array(v.unknown()),
  }),
});

export function parseEditorState(serialized: string): SerializedEditorState {
  if (serialized.length > 100_000) throw new Error('Content too long');

  let json: unknown;
  try {
    json = JSON.parse(serialized);
  } catch {
    throw new Error('Invalid post content');
  }

  if (!v.is(EditorStateSchema, json)) throw new Error('Invalid post content');
  return json as SerializedEditorState;
}

export const UuidSchema = v.pipe(v.string(), v.uuid());
