import Link from 'next/link';
import { marked } from 'marked';
import { THINKING_GUIDE } from '@/lib/guides/thinking';

// Private thinking guide (behind the admin sign-in). Source: lib/guides/thinking.ts

export default async function GuidePage() {
  const html = await marked(THINKING_GUIDE);
  return (
    <div>
      <Link href="/admin" className="font-sans text-sm text-muted-foreground hover:text-foreground">
        ← Editor
      </Link>
      <article className="prose prose-lg prose-gray max-w-none mt-6" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
