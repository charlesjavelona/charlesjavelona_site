'use client';

import { useActionState } from 'react';
import { login } from '../actions';

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);

  return (
    <form action={action} className="max-w-xs space-y-4">
      <h1 className="text-2xl font-normal">Sign in</h1>
      <input
        type="password"
        name="password"
        autoFocus
        required
        autoComplete="current-password"
        placeholder="Password"
        className="w-full border border-border rounded px-3 py-2 bg-transparent"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="border border-border rounded px-4 py-2 hover:bg-muted disabled:opacity-50"
      >
        {pending ? 'Checking…' : 'Sign in'}
      </button>
    </form>
  );
}
