'use client';

import { useEffect, useState, useTransition } from 'react';
import { sendNote } from '@/app/posts/actions';

export default function NoteBox({ slug }: { slug: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [startedAt, setStartedAt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => setStartedAt(Date.now()), []);

  if (sent) {
    return (
      <section className="mt-16 border-t border-border pt-8">
        <p>Thanks, your note was sent. {email ? 'I’ll reply by email if I can.' : ''}</p>
      </section>
    );
  }

  return (
    <section className="mt-16 border-t border-border pt-8">
      <h2 className="text-lg font-normal mb-1">Send me a note</h2>
      <p className="text-sm text-muted-foreground mb-4">
        Thoughts, disagreements or questions about this post. It comes to me privately and isn’t published.
      </p>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          startTransition(async () => {
            const res = await sendNote({ slug, name, email, message, website, startedAt });
            if (res.ok) setSent(true);
            else setError(res.error);
          });
        }}
      >
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          maxLength={5000}
          rows={5}
          placeholder="Your note"
          className="w-full border border-border rounded px-3 py-2 bg-transparent"
        />
        <div className="flex flex-wrap gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            placeholder="Name (optional)"
            className="flex-1 min-w-[12rem] border border-border rounded px-3 py-2 bg-transparent"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={200}
            placeholder="Email, if you’d like a reply (optional)"
            className="flex-1 min-w-[12rem] border border-border rounded px-3 py-2 bg-transparent"
          />
        </div>
        {/* Hidden from people; bots tend to fill it in. */}
        <input
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={pending || !message.trim()}
            className="rounded px-4 py-2 bg-foreground text-background disabled:opacity-40"
          >
            {pending ? 'Sending…' : 'Send note'}
          </button>
          {error && <span className="text-sm text-red-700">{error}</span>}
        </div>
      </form>
    </section>
  );
}
