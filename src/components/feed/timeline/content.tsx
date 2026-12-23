import Link from 'next/link';
import type { ReactNode } from 'react';

import { readEditorContent, type LexNode } from '@/lib/definitions/editor';

// From lexical's LexicalConstants: IS_BOLD = 1, IS_ITALIC = 2, IS_STRIKETHROUGH = 4, IS_UNDERLINE = 8, IS_CODE = 16
export function formatText(text: string, format = 0): ReactNode {
  let out: ReactNode = text;
  if (format & 16) out = <code>{out}</code>;
  if (format & 1) out = <strong>{out}</strong>;
  if (format & 2) out = <em>{out}</em>;
  if (format & 8) out = <u>{out}</u>;
  if (format & 4) out = <s>{out}</s>;
  return out;
}

export function renderNode(node: LexNode, key: number): ReactNode {
  const kids = node.children?.map(renderNode);

  switch (node.type) {
    case 'paragraph':
      return (
        <p key={key} className="m-0 font-serif text-sm leading-5 text-zinc-50 sm:text-base">
          {kids}
        </p>
      );
    case 'heading': {
      return (
        <p key={key} className="m-0 font-serif text-xs/5 font-bold text-white sm:text-sm/relaxed">
          {kids}
        </p>
      );
    }
    case 'quote':
      return <blockquote key={key}>{kids}</blockquote>;
    case 'linebreak':
      return <br key={key} />;
    case 'text':
      return <span key={key}>{formatText(node.text ?? '', Number(node.format) || 0)}</span>;
    case 'hashtag': {
      const tag = (node.text ?? '').replace(/^#/, '');
      return (
        /* REPLACE WHEN TAGS ARE FIXED
          <Link
            key={key}
            href={`/feed?tag=${encodeURIComponent(tag.toLowerCase())}`}
            className="px-0.5 font-medium text-teal-600 dark:text-teal-400"
          >
            #{tag}
          </Link>
        */
        <span key={key} className="px-0.5 font-medium text-teal-400">
          #{tag}
        </span>
      );
    }
    case 'autolink':
      return (
        <Link key={key} href={node.url ?? ''} className="font-sans font-semibold">
          {node.url}
        </Link>
      );
    case 'mention':
      return (
        <Link
          key={key}
          href={`/feed/members/${encodeURIComponent(node.username ?? '')}`}
          className="px-0.5 font-medium text-pink-500"
        >
          @{node.username}
        </Link>
      );
    default:
      // Unknown node type: keep its text/children rather than dropping content
      return kids ?? (node.text ? <span key={key}>{node.text}</span> : null);
  }
}

export function renderNodeSmall(node: LexNode, key: number): ReactNode {
  const kids = node.children?.map(renderNodeSmall);

  switch (node.type) {
    case 'paragraph':
      return (
        <p
          key={key}
          className="m-0 font-serif text-xs/5 text-zinc-800 sm:text-sm/relaxed dark:text-zinc-50"
        >
          {kids}
        </p>
      );
    case 'heading': {
      return (
        <p
          key={key}
          className="text-bold m-0 font-serif text-xs/5 text-zinc-800 sm:text-sm/relaxed dark:text-zinc-50"
        >
          {kids}
        </p>
      );
    }
    case 'quote':
      return <blockquote key={key}>{kids}</blockquote>;
    case 'linebreak':
      return <br key={key} />;
    case 'text':
      return <span key={key}>{formatText(node.text ?? '', Number(node.format) || 0)}</span>;
    case 'hashtag': {
      const tag = (node.text ?? '').replace(/^#/, '');
      return (
        /* REPLACE WHEN TAGS ARE FIXED
          <Link
            key={key}
            href={`/feed?tag=${encodeURIComponent(tag.toLowerCase())}`}
            className="px-0.5 font-medium text-teal-600 dark:text-teal-400"
          >
            #{tag}
          </Link>
        */
        <span key={key} className="px-0.5 font-medium text-teal-600 dark:text-teal-400">
          #{tag}
        </span>
      );
    }
    case 'mention':
      return (
        <Link
          key={key}
          href={`/feed/members/${encodeURIComponent(node.username ?? '')}`}
          className="px-0.5 font-medium text-pink-600 dark:text-pink-400"
        >
          @{node.username}
        </Link>
      );
    default:
      // Unknown node type: keep its text/children rather than dropping content
      return kids ?? (node.text ? <span key={key}>{node.text}</span> : null);
  }
}

function Unreadable() {
  return <p className="m-0 font-serif text-sm text-zinc-400 italic">This content can’t be shown.</p>;
}

export function CommentContent({ content }: { content: unknown }) {
  const parsed = readEditorContent(content);
  if (!parsed) return <Unreadable />;
  return <div className="space-y-2">{parsed.root.children.map(renderNodeSmall)}</div>;
}

export function PostContent({ content }: { content: unknown }) {
  const parsed = readEditorContent(content);
  if (!parsed) return <Unreadable />;
  return <div className="space-y-2">{parsed.root.children.map(renderNode)}</div>;
}
