import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export default function Page() {
  const html = readFileSync(join(process.cwd(), 'src', 'content', 'tos-text.html'), 'utf8');

  return (
    <div className="mx-auto mt-4 mb-12 w-full max-w-3xl space-y-4 lg:mb-36">
      <h1 className="font-headline text-4xl font-black text-yellow-400 lg:text-6xl">
        Terms of Service
      </h1>
      <aside>Last updated: 22nd December 2026</aside>
      <article
        className="prose prose-zinc prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
